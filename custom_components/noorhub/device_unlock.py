"""Per-connection WebAuthn for an already paired Connect device.

A fresh PIN authorizes adding a public key. WebAuthn assertions are single use,
bound to the specific action and never substitute for changing credentials.
"""
import base64
import hashlib
import json
import re
import secrets
from time import monotonic

from cryptography.exceptions import InvalidSignature, UnsupportedAlgorithm
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec

from . import profile_access
from .connect import shared_device

_PURPOSES = {"admin": "admin", "private": "personal", "screen": "personal"}


def encode(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def decode(value, limit):
    if not isinstance(value, str) or not 0 < len(value) <= limit or not re.fullmatch(r"[a-zA-Z0-9_-]+", value):
        raise ValueError("Invalid credential field")
    data = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
    if encode(data) != value:
        raise ValueError("Invalid encoding")
    return data


def site(api):
    """Derive both RP ID and origin locally, including for relayed phone sessions."""
    channel = api.channel
    device = channel.manager.devices.get(channel.key, {})
    if not device or shared_device(device):
        return None
    if device.get("web"):
        return "connect.noorhubhome.com", "https://connect.noorhubhome.com"
    host = getattr(getattr(api.rt, "home_app", None), "host", "")
    if host and re.fullmatch(r"nh-[0-9a-f]{32}\.lan\.noorhubhome\.com", host):
        return host, "https://" + host + ":18443"
    return None


def credential(api, scope, record):
    device = api.channel.manager.devices.get(api.channel.key, {})
    saved = device.get("passkey_" + scope)
    target = site(api)
    if (target and isinstance(saved, dict) and isinstance(record, dict) and record.get("salt")
            and saved.get("salt") == record["salt"] and saved.get("origin") == target[1]):
        return saved
    return None


def modes(api):
    if not site(api):
        return {}
    return {scope: bool(credential(api, scope, api.proof(scope))) for scope in api.trust_state()}


def begin(api, scope, record, purpose, saved):
    target = site(api)
    if not target or not isinstance(record, dict) or not record.get("salt"):
        raise PermissionError
    rp, origin = target
    challenge = encode(secrets.token_bytes(32))
    handle = saved["handle"] if saved else encode(secrets.token_bytes(32))
    api.unlock_request = (monotonic() + 90, purpose, scope, record["salt"], target,
                          challenge, handle, saved, api.channel.key)
    result = {"rp": rp, "origin": origin, "challenge": challenge}
    if saved:
        result["id"] = saved["id"]
    else:
        result["handle"] = handle
    return result


def consume(api, scope, purpose, record, response):
    pending, api.unlock_request = api.unlock_request, None
    if not pending or not isinstance(response, dict) or not isinstance(record, dict):
        raise PermissionError
    until, action, field, salt, target, challenge, handle, saved, device = pending
    if (monotonic() >= until or (purpose, scope) != (action, field) or api.channel.key != device
            or record.get("salt") != salt or site(api) != target or api.proof(scope) != record):
        raise PermissionError
    rp, origin = target
    enrolling = purpose == "register"
    fields = {"id", "client", "auth"} | ({"publicKey"} if enrolling else {"signature", "handle"})
    if set(response) != fields:
        raise PermissionError
    client = decode(response["client"], 8192)
    info = json.loads(client.decode("utf-8"))
    data = decode(response["auth"], 8192)
    raw_id = decode(response["id"], 1364)
    if (not isinstance(info, dict) or info.get("challenge") != challenge or info.get("origin") != origin
            or info.get("type") != ("webauthn.create" if enrolling else "webauthn.get")
            or info.get("crossOrigin", False) is not False or "topOrigin" in info
            or len(data) < 37 or data[:32] != hashlib.sha256(rp.encode()).digest()):
        raise PermissionError
    flags = data[32]
    if flags & 5 != 5 or bool(flags & 64) != enrolling or (flags & 16 and not flags & 8):
        raise PermissionError  # require both user presence and user verification
    if enrolling:
        # WebAuthn L2 getPublicKey() returns SubjectPublicKeyInfo. We request
        # attestation "none" and make no claim about hardware provenance.
        if (len(data) <= 55 + len(raw_id) or int.from_bytes(data[53:55], "big") != len(raw_id)
                or data[55:55 + len(raw_id)] != raw_id):
            raise PermissionError
        public = response["publicKey"]
    else:
        if (not saved or credential(api, scope, record) != saved or saved["id"] != response["id"]
                or response["handle"] not in (None, handle)):
            raise PermissionError
        public = saved["publicKey"]
    try:
        key = serialization.load_der_public_key(decode(public, 256))
        if not isinstance(key, ec.EllipticCurvePublicKey) or not isinstance(key.curve, ec.SECP256R1):
            raise PermissionError
        if not enrolling:
            key.verify(decode(response["signature"], 128), data + hashlib.sha256(client).digest(),
                       ec.ECDSA(hashes.SHA256()))
            return True
    except (InvalidSignature, UnsupportedAlgorithm) as err:
        raise PermissionError from err
    return {"id": response["id"], "handle": handle, "publicKey": public, "origin": origin, "salt": salt}


async def request(api, msg):
    """Connect only. No HA authentication tokens, PINs or keys are returned."""
    scope = msg.get("scope")
    if scope not in ("personal", "admin") or not site(api):
        raise PermissionError
    async with api.rt.lock:
        record = api.proof(scope)
        if not isinstance(record, dict) or not record.get("salt"):
            raise PermissionError
        base = {"type", "id", "scope", "op"}
        op = msg.get("op")
        if op == "enrol" and set(msg) == base | {"pin"}:
            await profile_access.verify_pin(api.rt, record, msg["pin"])
            if api.proof(scope) != record:
                raise PermissionError
            return begin(api, scope, record, "register", None)
        if op == "save" and set(msg) == base | {"response"}:
            value = consume(api, scope, "register", record, msg["response"])
            await api.set_unlock_mode(scope, record, credential=value)
            return True
        if (op == "challenge" and set(msg) == base | {"purpose"}
                and _PURPOSES.get(msg["purpose"]) == scope):
            saved = credential(api, scope, record)
            if saved:
                return begin(api, scope, record, msg["purpose"], saved)
        raise PermissionError


def verify(api, scope, purpose, data):
    if _PURPOSES.get(purpose) != scope:
        return False
    try:
        return consume(api, scope, purpose, api.proof(scope), data) is True
    except (ValueError, KeyError, TypeError, PermissionError, RecursionError):
        return False

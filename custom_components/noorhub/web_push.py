"""RFC 8291 Web Push payloads and RFC 8292 VAPID, with no external relay."""
import base64
import hashlib
import json
import os
import re
import time
from urllib.parse import urlsplit

from aiohttp import ClientTimeout, DummyCookieJar, ClientSession, TCPConnector
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, utils
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF


def encode(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def decode(value, length):
    if not isinstance(value, str) or len(value) > 128 or not re.fullmatch(r"[a-zA-Z0-9_-]+", value):
        raise ValueError("Invalid Web Push key")
    data = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
    if len(data) != length or encode(data) != value:
        raise ValueError("Invalid Web Push field")
    return data


def server_key(saved=None):
    if saved:
        return ec.derive_private_key(int.from_bytes(decode(saved, 32), "big"), ec.SECP256R1())
    return ec.generate_private_key(ec.SECP256R1())


def private(key):
    return encode(key.private_numbers().private_value.to_bytes(32, "big"))


def point(key):
    return key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)


def subscription(value):
    """Client-supplied delivery URLs must never select an arbitrary origin."""
    if not isinstance(value, dict) or set(value) != {"endpoint", "keys"}:
        raise ValueError
    endpoint, keys = value["endpoint"], value["keys"]
    if (not isinstance(endpoint, str) or len(endpoint) > 3000 or not re.fullmatch(r"https://[a-z0-9.-]+/[!-~]+", endpoint)
            or "#" in endpoint or "\\" in endpoint or not isinstance(keys, dict) or set(keys) != {"auth", "p256dh"}):
        raise ValueError
    url = urlsplit(endpoint)
    host = url.netloc
    if not ((host == "fcm.googleapis.com" and url.path.startswith(("/fcm/send/", "/wp/")))
            or (host == "updates.push.services.mozilla.com" and url.path.startswith("/wpush/"))
            or re.fullmatch(r"(?:[a-z0-9-]+\.)+push\.apple\.com", host)
            or re.fullmatch(r"(?:[a-z0-9-]+\.)+notify\.windows\.com", host)):
        raise ValueError("Unsupported push service")
    raw = decode(keys["p256dh"], 65)
    ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), raw)
    decode(keys["auth"], 16)
    return {"endpoint": endpoint, "keys": dict(keys)}


def derive(secret, salt, label, size):
    return HKDF(algorithm=hashes.SHA256(), length=size, salt=salt, info=label).derive(secret)


def seal(payload, receiver, auth, ephemeral, salt):
    remote = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), receiver)
    sender = point(ephemeral)
    secret = ephemeral.exchange(ec.ECDH(), remote)
    ikm = derive(secret, auth, b"WebPush: info\x00" + receiver + sender, 32)
    key = derive(ikm, salt, b"Content-Encoding: aes128gcm\x00", 16)
    nonce = derive(ikm, salt, b"Content-Encoding: nonce\x00", 12)
    header = salt + (4096).to_bytes(4, "big") + bytes([len(sender)]) + sender
    if len(payload) > 3993:
        raise ValueError
    return header + AESGCM(key).encrypt(nonce, payload + b"\x02", None)


def message(key, target, payload, topic, ttl, urgent):
    sub = subscription(target)
    host = urlsplit(sub["endpoint"]).netloc
    claims = {"aud": "https://" + host, "exp": int(time.time()) + 3600, "sub": "mailto:support@noorhubhome.com"}
    unsigned = encode(b'{"typ":"JWT","alg":"ES256"}') + "." + encode(json.dumps(claims).encode())
    r, s = utils.decode_dss_signature(key.sign(unsigned.encode(), ec.ECDSA(hashes.SHA256())))
    token = unsigned + "." + encode(r.to_bytes(32, "big") + s.to_bytes(32, "big"))
    headers = {"Authorization": "vapid t=" + token + ", k=" + encode(point(key)),
               "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
               "TTL": str(max(0, min(86400, int(ttl)))), "Urgency": "high" if urgent else "normal",
               "Topic": encode(hashlib.sha256(topic.encode()).digest()[:18])}
    keys = sub["keys"]
    body = seal(json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode(),
                decode(keys["p256dh"], 65), decode(keys["auth"], 16), server_key(), os.urandom(16))
    return headers, body


async def deliver(key, target, payload, topic, ttl, urgent):
    # No cookies, proxy, redirects, authorization reuse or response bodies.
    headers, body = message(key, target, payload, topic, ttl, urgent)
    async with ClientSession(cookie_jar=DummyCookieJar(), timeout=ClientTimeout(total=10),
                             connector=TCPConnector(force_close=True)) as session:
        async with session.post(target["endpoint"], data=body, headers=headers,
                                allow_redirects=False) as response:
            return response.status

"""Issue a short-lived lobby ticket. Never send the local profile or license to the browser."""
import asyncio
import hashlib
import json
import re

SERVICE = "https://quiz.noorhubhome.com/v1/ticket"
EDITION = "kennisreis-2500-1"


async def authorize(rt, account, profile):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    if not rt.license_token or rt.license_info().get("plan") != "family":
        raise ValueError("Voor de open lobby is een actieve Family-licentie nodig.")
    # Bind to this household and member without sending names or HA account IDs.
    identity = json.dumps([rt.installation_id, account, profile], separators=(",", ":"))
    member = hashlib.sha256(identity.encode()).hexdigest()
    data = {"edition": EDITION, "member": member, "installation": rt.installation_id}
    headers = {"Authorization": "Bearer " + rt.license_token}
    try:
        async with asyncio.timeout(9):
            async with async_get_clientsession(rt.hass).post(
                    SERVICE, json=data, headers=headers, allow_redirects=False) as res:
                if res.status != 200:
                    raise RuntimeError
                result = await res.json()
                token = result.get("ticket", "")
                if not isinstance(token, str) or not re.fullmatch(r"[a-zA-Z0-9_-]{1,800}\.[a-zA-Z0-9_-]{43}", token):
                    raise RuntimeError
                return {"ticket": token}
    except Exception:
        raise ValueError("De online lobby is niet beschikbaar. Thuis kun je gewoon samen spelen.") from None

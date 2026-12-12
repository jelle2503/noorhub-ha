"""One private household wake recording in Home Assistant's local media directory."""
import base64
import hashlib
import os
from pathlib import Path
import re
import struct
import tempfile

RATE = 16000
MAX_SECONDS = 60
MAX_BYTES = 44 + 2 * RATE * MAX_SECONDS
PREFIX = "media-source://media_source/local/noorhub-voice/"

def managed_name(url):
    if isinstance(url, str) and url.startswith(PREFIX):
        name = url[len(PREFIX):]
        if re.fullmatch(r"(?:suhoor|wake)-[a-f0-9]{64}\.wav", name):
            return name
    return None

def decode_recording(encoded):
    if not isinstance(encoded, str) or not 1 <= len(encoded) <= (MAX_BYTES + 2) // 3 * 4:
        raise ValueError("Kies een opname van maximaal 60 seconden")
    try:
        data = base64.b64decode(encoded, validate=True)
    except ValueError as exc:
        raise ValueError("Ongeldige audio") from exc
    if not 44 < len(data) <= MAX_BYTES or len(data)%2:
        raise ValueError("Ongeldige audiolengte")
    header = struct.unpack("<4sI4s4sIHHIIHH4sI", data[:44])
    if header != (b"RIFF",len(data)-8,b"WAVE",b"fmt ",16,1,1,RATE,2*RATE,2,16,b"data",len(data)-44):
        raise ValueError("Ongeldig audioformaat")
    return data

def folder(media_dirs):
    if not media_dirs.get("local"):
        raise ValueError("Geen lokale HA-mediamap beschikbaar")
    root=Path(media_dirs["local"]).resolve()
    directory=root/"noorhub-voice"
    if directory.is_symlink() or directory.resolve().parent!=root:
        raise ValueError("Ongeldige lokale mediamap")
    return directory

def store_recording(media_dirs, encoded, prefix="suhoor"):
    if prefix not in ("suhoor","wake"): raise ValueError("Ongeldige opname")
    data=decode_recording(encoded)
    directory=folder(media_dirs)
    directory.mkdir(exist_ok=True,parents=True)
    name=prefix+"-"+hashlib.sha256(data).hexdigest()+".wav"
    temp=None
    try:
        with tempfile.NamedTemporaryFile(dir=directory,delete=False) as handle:
            temp=Path(handle.name)
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        temp.replace(directory/name)
    finally:
        if temp is not None:
            temp.unlink(missing_ok=True)
    return {"url":PREFIX+name,"seconds":(len(data)-44)/(RATE*2)}

def read_recording(media_dirs,recording):
    name=managed_name(recording.get("url"))
    if not name:
        raise ValueError("Geen opgeslagen opname")
    path=folder(media_dirs)/name
    if path.is_symlink() or not path.is_file() or path.stat().st_size>MAX_BYTES:
        raise ValueError("Opname niet beschikbaar")
    data=path.read_bytes()
    if name.split("-",1)[1]!=hashlib.sha256(data).hexdigest()+".wav":
        raise ValueError("Opname is buiten NoorHub gewijzigd")
    return base64.b64encode(data).decode("ascii")

def remove_recording(media_dirs,recording):
    name=managed_name(recording.get("url"))
    if name:
        (folder(media_dirs)/name).unlink(missing_ok=True)

def clean_unused(media_dirs, recording, others=()):
    """Prune only content-addressed wake recordings left by an interrupted save."""
    if not media_dirs.get("local"):
        return
    directory=folder(media_dirs)
    keep={managed_name(r.get("url")) for r in (recording,*others)}
    if directory.is_dir():
        for path in directory.glob("*.wav"):
            if path.name not in keep and managed_name(PREFIX+path.name) and not path.is_dir():
                path.unlink(missing_ok=True)

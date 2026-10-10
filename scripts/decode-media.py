"""Decode the CBT's stored pictures and sounds into ordinary PNG/JPEG/MP3 files.

Usage: python3 -I scripts/decode-media.py "<path>/TOEIC CBT/iDTebooks" [project root]

Pictures: a picture is split over up to three stored fields, read in this order and joined
byte for byte: MSTQUEST.PREPICTURE, MSTGAMBAR.GAMBAR, MSTGAMBAR.ADDPCT (records matched on the
raw BOOKTYPE + MSTQNO). The joined bytes go through a fixed 65-character substitution.
  -> public/data/gambar/<screen>.png|jpg   (every PNG chunk CRC is checked)

Sounds: each clip is an MP3 whose bytes went through another fixed 65-character substitution.
  TBLSOUND clips missing from public/assets/audio_pool are written there; MSTSUARA/DETSUARA
  and the clips already shipped are compared with the decoded bytes.
The device-readiness check (READINESS) stores a plain MP3 and JPEG -> public/data/kesiapan/.
"""

from __future__ import annotations

import os
import re
import struct
import sys
import zlib
from pathlib import Path

SRC = Path(sys.argv[1])
ROOT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent

IMAGE_TABLE = bytes.maketrans(
    b",-.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
    b"QVFd7TSzIbJBfXtpY6c94vZRP0.K-a2xDNECA1OHLm,kMwuqesoGUh3rjiWl8gn5y",
)
AUDIO_TABLE = bytes.maketrans(
    b"X0Q1P8W.9O2E3IR6UT4Y5L,A7KSJDHFG-ZMCNVBxqpwoeirutylaksjdhfgzmcnvb",
    b"Ada7-BCFfKT6Sv2bNDz1IPQXJRxZY4c9VO0p.Etnr3ghkqjlW5oHsie,uMwyGmU8L",
)


def screen_code(raw: str) -> str:
    out = "".join(chr(ord(c) - d) for c, d in zip(raw, (4, 11, 5)))
    return out if len(raw) == 3 and out.isdecimal() else raw


def read_table(name: str):
    data = (SRC / f"{name}.DBF").read_bytes()
    count = struct.unpack("<I", data[4:8])[0]
    head, size = struct.unpack("<HH", data[8:12])
    fields, pos = [], 32
    while data[pos] != 0x0D:
        fname = data[pos:pos + 11].split(b"\0")[0].decode("latin1")
        fields.append((fname, chr(data[pos + 11]), struct.unpack("<I", data[pos + 12:pos + 16])[0], data[pos + 16]))
        pos += 32
    memo_file = SRC / f"{name}.FPT"
    memo_data = memo_file.read_bytes() if memo_file.exists() else b""
    block = struct.unpack(">H", memo_data[6:8])[0] if memo_data else 0

    def memo(pointer: int) -> bytes:
        if not pointer:
            return b""
        start = pointer * block
        length = struct.unpack(">I", memo_data[start + 4:start + 8])[0]
        return memo_data[start + 8:start + 8 + length]

    rows = []
    for i in range(count):
        rec = data[head + i * size: head + (i + 1) * size]
        if not rec or rec[:1] == b"*":
            continue
        row = {}
        for fname, ftype, off, ln in fields:
            raw = rec[off:off + ln]
            row[fname] = struct.unpack("<I", raw)[0] if ftype == "M" else raw.decode("latin1").rstrip()
        rows.append(row)
    return rows, memo


def png_chunks(data: bytes) -> int:
    pos, chunks = 8, 0
    while pos + 12 <= len(data):
        length = int.from_bytes(data[pos:pos + 4], "big")
        end = pos + 12 + length
        if zlib.crc32(data[pos + 4:end - 4]) != int.from_bytes(data[end - 4:end], "big"):
            raise ValueError(f"CRC mismatch at {pos}")
        chunks += 1
        pos = end
        if data[pos - length - 8:pos - length - 4] == b"IEND":
            if pos != len(data):
                raise ValueError("bytes after IEND")
            return chunks
    raise ValueError("no IEND")


def is_mp3(data: bytes) -> bool:
    return data[:3] == b"ID3" or (len(data) > 1 and data[0] == 0xFF and data[1] & 0xE0 == 0xE0)


# ---- pictures ---------------------------------------------------------------------------
pictures = ROOT / "public/data/gambar"
pictures.mkdir(parents=True, exist_ok=True)
quest, quest_memo = read_table("MSTQUEST")
gambar, gambar_memo = read_table("MSTGAMBAR")
by_key = {(r["BOOKTYPE"], r["MSTQNO"]): r for r in quest}
crc_total = 0
for r in gambar:
    master = by_key.get((r["BOOKTYPE"], r["MSTQNO"]), {})
    joined = quest_memo(master.get("PREPICTURE", 0)) + gambar_memo(r["GAMBAR"]) + gambar_memo(r["ADDPCT"])
    if not joined:
        continue
    image = joined.translate(IMAGE_TABLE)
    code = screen_code(r["MSTQNO"])
    if image.startswith(b"\x89PNG\r\n\x1a\n"):
        crc_total += png_chunks(image)
        ext = "png"
    elif image.startswith(b"\xff\xd8") and image.rstrip(b"\0").endswith(b"\xff\xd9"):
        ext = "jpg"
    else:
        raise SystemExit(f"picture {code}: not a PNG/JPEG after decoding")
    (pictures / f"{code}.{ext}").write_bytes(image)
print(f"pictures: {len(list(pictures.iterdir()))} files, {crc_total} PNG chunks with a valid CRC")

# ---- sounds -----------------------------------------------------------------------------
pool = ROOT / "public/assets/audio_pool"
sounds, sound_memo = read_table("TBLSOUND")
written = same = differ = 0
for r in sounds:
    clip = sound_memo(r["SNDSTR"]).translate(AUDIO_TABLE)
    if not clip:
        continue
    if not is_mp3(clip):
        raise SystemExit(f"pool {r['GRPCD']}_{r['SNDCD']}: not an MP3 after decoding")
    target = pool / f"pool_{r['GRPCD']}_{r['SNDCD']}.mp3"
    if target.exists():
        same += target.read_bytes() == clip
        differ += target.read_bytes() != clip
    else:
        target.write_bytes(clip)
        written += 1
print(f"narration clips: {written} written, {same} identical to the shipped copy, {differ} different")

checked = matched = 0
audio = ROOT / "public/assets/audio"
for table, pattern in (("MSTSUARA", "listening_{SEQNO}_{field}"), ("DETSUARA", "detail_{SEQNO}_{ABCD}_{field}")):
    rows, memo = read_table(table)
    for r in rows:
        for field in [f for f in r if re.fullmatch(r"SND\dA?", f)]:
            clip = memo(r[field]).translate(AUDIO_TABLE)
            if not clip:
                continue
            target = audio / (pattern.format(field=field.lower(), **r) + ".mp3")
            if target.exists():
                checked += 1
                matched += target.read_bytes() == clip
print(f"screen and item audio: {matched}/{checked} shipped files identical to the decoded bytes")

# ---- device-readiness check ---------------------------------------------------------------
ready = ROOT / "public/data/kesiapan"
ready.mkdir(parents=True, exist_ok=True)
rows, memo = read_table("READINESS")
for r in rows:
    data = memo(r["ISIAN"])
    ext = "mp3" if is_mp3(data) else "jpg" if data[:2] == b"\xff\xd8" else None
    if ext:
        (ready / f"{r['URUTAN']}.{ext}").write_bytes(data)
print("readiness files:", sorted(os.listdir(ready)))

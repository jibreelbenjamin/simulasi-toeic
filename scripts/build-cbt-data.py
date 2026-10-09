#!/usr/bin/env python3
"""Extract the CBT program's own layout, timing, randomisation and form data.

Usage: python3 -I scripts/build-cbt-data.py "<path>/TOEIC CBT/iDTebooks" src/data/cbt.json

The Visual FoxPro tables of the ITC TOEIC CBT drive how the program behaves:
  MSTQUEST   screen type, header texts, navigation flags, auto-advance delay
  MSTGAMBAR  picture box per screen (pictures are stretched into this box)
  MSTXTADI   text boxes per screen (passage overlays, directions) + "refer to" label
  DETQUEST   positions of question number, question text and options
  MSTRANDOM  10 screen-order variants (A-J)
  DETRANDOM  10 option-order variants (0-9)
  DETSUARA   pause after each listening item
  QUESTIONER0/1, CUSTCD1/2, GROUPCD   pre-test questionnaire and identity lists
Some fields are obfuscated with a per-position character shift; see dec().
"""
import json
import os
import re
import struct
import sys

SRC, OUT = sys.argv[1], sys.argv[2]
KEY = [4, 11, 5, 10, 9, 3, 7, 9, 5, 7]


def dec(s):
    return "".join(c if c == " " else chr(ord(c) - KEY[i % 10]) for i, c in enumerate(s))


def read_dbf(name):
    path = os.path.join(SRC, name)
    data = open(path, "rb").read()
    n = struct.unpack("<I", data[4:8])[0]
    hlen, rlen = struct.unpack("<HH", data[8:12])
    fields, pos = [], 32
    while data[pos] != 0x0D:
        fname = data[pos:pos + 11].split(b"\0")[0].decode("latin1")
        ftype = chr(data[pos + 11])
        off = struct.unpack("<I", data[pos + 12:pos + 16])[0]
        fields.append((fname, ftype, off, data[pos + 16]))
        pos += 32
    fpt = os.path.splitext(path)[0] + ".FPT"
    recs = []
    for i in range(n):
        r = data[hlen + i * rlen: hlen + (i + 1) * rlen]
        if not r or r[:1] == b"*":
            continue
        rec = {}
        for fname, ftype, off, ln in fields:
            raw = r[off:off + ln]
            if ftype in "CV":
                rec[fname] = raw.decode("latin1").rstrip()
            elif ftype in "NF":
                v = raw.decode("latin1").strip()
                rec[fname] = int(v) if re.fullmatch(r"-?\d+", v) else 0
            elif ftype == "L":
                rec[fname] = raw.decode("latin1") == "T"
            elif ftype in "MGW":
                rec[fname] = struct.unpack("<I", raw)[0]
            else:
                rec[fname] = None
        recs.append(rec)

    def memo(block):
        if not block or not os.path.exists(fpt):
            return b""
        with open(fpt, "rb") as f:
            bs = struct.unpack(">H", f.read(8)[6:8])[0]
            f.seek(block * bs)
            _, ln = struct.unpack(">II", f.read(8))
            return f.read(ln)

    return recs, memo


def rtf_text(b):
    s = b.decode("cp1252")
    s = re.sub(r"\{\\fonttbl.*?\}\}", "", s, flags=re.S)
    s = re.sub(r"\\par[d]?\b", "\n", s)
    s = re.sub(r"\\'([0-9a-f]{2})", lambda m: bytes.fromhex(m.group(1)).decode("cp1252"), s)
    s = re.sub(r"\\[a-z]+-?\d* ?", "", s).replace("{", "").replace("}", "")
    return [ln.strip() for ln in s.splitlines() if ln.strip()]


out = {"adminNo": open(os.path.join(SRC, "Admin.TXT"), "rb").read()[:6].decode("latin1")}

# --- screens --------------------------------------------------------------
recs, memo = read_dbf("MSTQUEST.DBF")
out["screens"] = {}
for r in recs:
    sid = dec(r["MSTQNO"])
    out["screens"][sid] = {
        "form": r["FORMTYPE"],
        "part": int(r["PARTNO"]),
        "hdr1": dec(memo(r["HDR1"]).decode("latin1")).strip(),
        "hdr2": dec(memo(r["HDR2"]).decode("latin1")).strip(),
        "leftWind": r["LEFTWIND"],
        "skipBefore": r["SKIPB4"],
        "skipAfter": r["SKIPAFTER"],
        "mark": r["CHKMARK"],
        "delay": r["DTKDELAY"],
        "setTime": r["SETTIME"],
    }

# --- picture boxes --------------------------------------------------------
recs, _ = read_dbf("MSTGAMBAR.DBF")
out["pictures"] = {
    dec(r["MSTQNO"]): {"t": r["PICTTOP"], "l": r["PICTLEFT"], "w": r["PICTWIDTH"], "h": r["PICTHIGH"]} for r in recs
}

# --- text boxes and "refer to the following ___" labels -------------------
labels_src, _ = read_dbf("TBLQUESTION.DBF")
label_text = {r["GRPCD"] + r["CODE"]: (r["KATA2"] + " " + r["KATA3"]).strip() for r in labels_src}
D3 = {"M": "0", "Y": "1", "R": "2", "p": "3"}
D4 = {"M": "0", "Y": "1", "R": "2", "E": "6", "1": "7", "v": "8", "G": "9"}
recs, memo = read_dbf("MSTXTADI.DBF")
out["texts"], out["labels"] = {}, {}
for r in recs:
    sid = r["MSTQNO"]  # stored in plain text in this table
    if r["SEQNO"] == "L":
        code = memo(r["TEXTMEMO"]).decode("latin1")
        key = "010" + D3[code[3]] + D4[code[4]]
        out["labels"][sid] = label_text[key].replace("refer to the following ", "").rstrip(".")
        continue
    out["texts"].setdefault(sid, []).append(
        {"seq": r["SEQNO"], "t": r["TEXTT"], "l": r["TEXTL"], "w": r["TEXTW"], "h": r["TEXTH"]}
    )

# --- question layout ------------------------------------------------------
recs, _ = read_dbf("DETQUEST.DBF")
out["qlayout"] = {}
for r in recs:
    if not r["NOSOAL"]:
        continue
    out["qlayout"][str(r["NOSOAL"])] = {
        "no": [r["NOSOALX"], r["NOSOALY"]],
        "ms": [r["MSOALX"], r["MSOALY"], r["MSOALW"], r["MSOALZ"]],
        "ht": [r["MHTANYAX"], r["MHTANYAY"], r["MHWIDTH"]],
        "lines": [r["HLINE1"], r["HLINE2"], r["HLINE3"], r["HLINE4"]],
        "showNo": r["NOAPPEAR"],
    }

# --- randomisation --------------------------------------------------------
recs, _ = read_dbf("MSTRANDOM.DBF")
out["screenVariants"] = {}
for r in recs:
    v = out["screenVariants"].setdefault(r["RNDNO"], {})
    if r["ORISEQNO"] != r["SEQNO"]:
        v[r["ORISEQNO"]] = r["SEQNO"]  # position -> screen shown there
recs, _ = read_dbf("DETRANDOM.DBF")
out["optionVariants"] = {}
for r in recs:
    out["optionVariants"].setdefault(r["DETSHF"], {})[str(r["NOSOALORI"])] = r["SHFCODE"]

# --- listening pauses -----------------------------------------------------
recs, _ = read_dbf("DETSUARA.DBF")
out["pauseAfter"] = {str(r["SOALNO"]): r["JEDAH2A"] for r in recs if r["EOQUEST"] or r["PARTNO"] in "34"}

# --- pre-test forms ------------------------------------------------------
q0, memo0 = read_dbf("QUESTIONER0.DBF")
q1, memo1 = read_dbf("QUESTIONER1.DBF")
out["questionnaire"] = []
for r in q0:
    desc = rtf_text(memo0(r["DESC"]))
    out["questionnaire"].append({
        "no": r["QUESNO"],
        "section": desc[0] if desc else "",
        "desc": desc[1] if len(desc) > 1 else "",
        "question": memo0(r["QUESTION"]).decode("cp1252").strip().replace("`", "\u2019"),
        "options": [
            {"key": o["OPTKEY"].strip(), "text": memo1(o["ANSWERS"]).decode("cp1252").strip().replace("`", "\u2019")}
            for o in q1 if o["SEQNO"] == r["SEQNO"]
        ],
    })

lists = {}
for name, code, label in (("CUSTCD1.DBF", "CUST1CD", "CUST1NM"), ("CUSTCD2.DBF", "CUST2CD", "CUST2NM"), ("GROUPCD.DBF", "GROUPCD", "GROUPNM")):
    recs, _ = read_dbf(name)
    lists[name.split(".")[0].lower()] = [{"code": r[code], "name": r[label]} for r in recs]
out["lists"] = lists

json.dump(out, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
print("screens", len(out["screens"]), "qlayout", len(out["qlayout"]), "labels", len(out["labels"]),
      "variants", len(out["screenVariants"]), len(out["optionVariants"]), "questionnaire", len(out["questionnaire"]))

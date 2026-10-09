"""Build public/data/pusat-data.json, the data behind the /data inspection page.

Usage: python3 -I scripts/build-data-index.py <record index .html> [project root]

The input is the exported index of every record in the CBT's data tables (one JSON blob in a
<script id="database"> tag). This script keeps the test-content tables, drops the tables
holding candidates' personal data, shows stored codes decoded, maps audio and pictures to the
files the simulation ships, and adds the reconstructed text the simulation uses where the
stored text only decodes partially.
"""

from __future__ import annotations

import html as htmllib
import json
import re
import sys
from pathlib import Path

src_html = Path(sys.argv[1])
root = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent
out = root / "public/data/pusat-data.json"

match = re.search(r'<script[^>]*id="database"[^>]*>(.*?)</script>', src_html.read_text(encoding="utf-8"), re.S)
if not match:
    raise SystemExit("no database script in the input")
source = json.loads(match.group(1))["tables"]

# Candidates' personal data and test sessions: never published.
EXCLUDED = {
    "TESTTAKERS": "Identitas peserta (nama, NIK/paspor, tanggal lahir, email, no. HP, foto)",
    "ACCESSCD": "Kode akses dan sesi peserta (alamat IP/MAC, nama komputer, pengguna)",
    "ANSWERS": "Jawaban peserta yang terhubung ke kode akses",
    "REGISTER": "Formulir registrasi peserta",
}

TABLES = {
    "MSTQUEST": ("Layar tes", "115 layar berurutan: petunjuk, soal, dan penutup, beserta judul, timer, dan tata letaknya."),
    "DETQUEST": ("Soal per nomor", "Teks soal, pilihan jawaban, dan posisi tiap elemen di layar untuk nomor 1–200."),
    "MSTGAMBAR": ("Gambar layar", "Foto, grafik, dan bingkai bacaan beserta kotak posisinya di layar."),
    "MSTXTADI": ("Kotak teks layar", "Teks petunjuk dan bacaan yang ditulis di atas layar, beserta posisinya."),
    "MSTSUARA": ("Audio layar", "Audio petunjuk dan percakapan/monolog per layar, beserta jedanya."),
    "DETSUARA": ("Audio per nomor", "Audio pilihan Part 1–2 dan audio pertanyaan Part 3–4, beserta jeda menjawab."),
    "TBLSOUND": ("Klip narasi", "Klip suara pendek: nomor soal, huruf pilihan, dan kalimat “Questions … refer to …”."),
    "TBLQUESTION": ("Label pengantar bacaan", "Kalimat “Questions X-Y refer to the following …” untuk Part 6 dan 7."),
    "MSTRANDOM": ("Variasi urutan layar", "10 variasi urutan layar (A–J) yang dipilih acak per peserta."),
    "DETRANDOM": ("Variasi urutan pilihan", "10 variasi urutan pilihan jawaban (0–9) per nomor soal."),
    "TBLTIMER": ("Batas waktu", "Durasi bagian Listening dan Reading."),
    "QUESTIONER0": ("Kuesioner: pertanyaan", "14 pertanyaan kuesioner sebelum tes."),
    "QUESTIONER1": ("Kuesioner: pilihan", "Pilihan jawaban tiap pertanyaan kuesioner."),
    "READINESS": ("Uji kesiapan", "Materi pemeriksaan perangkat sebelum tes (teks, audio, gambar)."),
    "GROUPCD": ("Kode grup", "Daftar kode grup (wilayah) pada formulir identitas."),
    "CUSTCD1": ("Kode kustom 1", "Pilihan isian Custom 1 pada formulir identitas."),
    "CUSTCD2": ("Kode kustom 2", "Pilihan isian Custom 2 pada formulir identitas."),
    "CUSTCD3": ("Kode kustom 3", "Pilihan isian Custom 3 pada formulir identitas."),
    "WARNLIST": ("Aplikasi terlarang", "Aplikasi yang tidak boleh berjalan selama tes."),
    "VMACHINE": ("Mesin virtual", "Daftar mesin virtual yang diblokir."),
    "MYREVIEW": ("Templat review", "Templat ringkasan review jawaban."),
    "TBLFILES": ("Berkas pendukung", "Berkas pendukung program."),
}

LABELS = {
    "BOOKTYPE": "Jenis buku soal", "MSTQNO": "Kode layar", "PARTNO": "Part", "LRTYPE": "Bagian (1 = Listening, 2 = Reading)",
    "FORMTYPE": "Jenis layar", "FORMNO": "Nomor formulir", "HDR1": "Judul pita biru", "HDR2": "Judul pita cyan",
    "BODY": "Isi", "SETTIME": "Mulai timer", "TIMERON": "Timer aktif", "DTKDELAY": "Jeda otomatis (detik)",
    "SKIPB4": "Lewati sebelum", "SKIPAFTER": "Lewati sesudah", "CHKMARK": "Tanda Mark for Review",
    "LEFTWIND": "Lebar panel kiri (%)", "GETSND": "Memakai audio", "GETPCT": "Memakai gambar",
    "NOSOAL": "Nomor soal", "NOSOALX": "Nomor: atas", "NOSOALY": "Nomor: kiri", "NOSOALZ": "Nomor: tinggi",
    "NOSOALW": "Nomor: lebar", "MSOAL": "Teks soal", "MSOALX": "Soal: atas", "MSOALY": "Soal: kiri",
    "MSOALW": "Soal: lebar", "MSOALZ": "Soal: tinggi", "MHTANYAX": "Pilihan: atas", "MHTANYAY": "Pilihan: kiri",
    "MHWIDTH": "Pilihan: lebar", "HTANYA1": "Pilihan A", "HTANYA2": "Pilihan B", "HTANYA3": "Pilihan C",
    "HTANYA4": "Pilihan D", "HLINE1": "Tinggi baris A", "HLINE2": "Tinggi baris B", "HLINE3": "Tinggi baris C",
    "HLINE4": "Tinggi baris D", "NEEDANSWER": "Perlu dijawab", "ANSWERKEY": "Kunci (tersimpan)",
    "NOAPPEAR": "Nomor tampil", "SHFCODE": "Kode urutan pilihan", "PICTTOP": "Gambar: atas",
    "PICTLEFT": "Gambar: kiri", "PICTWIDTH": "Gambar: lebar", "PICTHIGH": "Gambar: tinggi", "GAMBAR": "Gambar",
    "ADDPCT": "Gambar tambahan", "PREPICTURE": "Gambar pembuka", "TEXTMEMO": "Teks", "TEXTT": "Teks: atas",
    "TEXTL": "Teks: kiri", "TEXTW": "Teks: lebar", "TEXTH": "Teks: tinggi", "SEQNO": "Urutan",
    "SEQTYPE": "Jenis urutan", "SOALNO": "Nomor soal", "ABCD": "Pilihan / urutan", "GRPCD": "Grup",
    "SNDCD": "Kode suara", "SNDSTR": "Audio", "INTTIMER": "Durasi", "RNDNO": "Variasi layar",
    "ORISEQNO": "Urutan asli", "DETSHF": "Variasi pilihan", "NOSOALORI": "Nomor asli", "KATA1": "Kata 1",
    "KATA2": "Kata 2", "KATA3": "Kata 3", "TIMING": "Durasi", "DESCR": "Keterangan", "NOFANSW": "Jumlah soal",
    "QUESTION": "Pertanyaan", "DESC": "Bagian", "QUESNO": "Nomor pertanyaan", "ANSWERS": "Pilihan",
    "OPTKEY": "Kunci opsi", "GROUPNM": "Nama grup", "CUST1NM": "Nama", "CUST2NM": "Nama", "CUST3NM": "Nama",
    "EXENAME": "Nama aplikasi", "ISIAN": "Isi", "URUTAN": "Urutan",
    **{f"SND{i}": f"Audio {i}" for i in range(1, 6)}, **{f"JEDAH{i}": f"Jeda {i} (detik)" for i in range(1, 6)},
    "SND1A": "Audio 1", "SND2A": "Audio 2", "JEDAH1A": "Jeda 1 (detik)", "JEDAH2A": "Jeda 2 (detik)",
    "KUNCI_REKONSTRUKSI": "Kunci (rekonstruksi)", "TEKS_REKONSTRUKSI": "Teks (rekonstruksi)",
}

# ---- simulation data used for asset mapping and reconstruction ---------------------------

exam = json.loads((root / "src/data/exam.json").read_text())
key = {int(n): l for n, l in re.findall(r"(\d+):\s*\"([A-D])\"", (root / "src/data/answer-key.ts").read_text())}
assets = root / "public/assets"


def asset(rel: str) -> str | None:
    return f"/assets/{rel}" if (assets / rel).exists() else None


def html_text(h: str) -> str:
    h = re.sub(r"\$\{pos\((\d)\)\}", r"—[\1]—", h)
    h = re.sub(r"\s*<br>\s*", "\n", h)
    h = re.sub(r"<li>", "• ", h)
    h = re.sub(r"</(p|li|tr)>", "\n", h)
    h = re.sub(r"</t[hd]>", "\t", h)
    h = re.sub(r"<[^>]+>", "", h)
    lines = [re.sub(r"[ \t]+", " ", l).strip() for l in htmllib.unescape(h).split("\n")]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()


passages_src = (root / "src/data/passages.ts").read_text()
cbt_passages_src = (root / "src/data/cbt-passages.ts").read_text()


def passage_regions(step: str) -> list[str]:
    m = re.search(r'\n  "%s": \{(.*?)\n  \},' % step, passages_src, re.S)
    return re.findall(r"html: `(.*?)`", m.group(1), re.S) if m else []


recon: dict[tuple[str, str], str] = {}
for step, seqs in re.findall(r'"(\d{3})": \[([^\]]*)\]', cbt_passages_src.split("const COLUMNS")[0]):
    for seq, region in zip(re.findall(r'"(\d)"', seqs), passage_regions(step)):
        recon[(step, seq)] = html_text(region)
for step, body in re.findall(r'"(\d{3})": \{\n(.*?)\n  \},', cbt_passages_src.split("const COLUMNS")[1], re.S):
    for seq, region in re.findall(r'"(\d)": `(.*?)`', body, re.S):
        recon[(step, seq)] = html_text(region)


def blocks_text(blocks: list[dict]) -> str:
    return "\n\n".join(b["text"] for b in blocks)


for s in exam["steps"]:
    if not s.get("blocks"):
        continue
    if s["id"] == "002":
        recon[("002", "3")] = blocks_text([b for b in s["blocks"] if b["type"] != "small"])
        recon[("002", "2")] = blocks_text([b for b in s["blocks"] if b["type"] == "small"])
    else:
        recon.setdefault((s["id"], "1"), blocks_text(s["blocks"]))
# The first Part 6 screen repeats the Part 6 directions in a box of its own.
recon[("094", "1")] = recon[("093", "1")]

# Box "L" holds the "Questions X-Y refer to the following ..." label of a passage screen.
labels = json.loads((root / "src/data/cbt.json").read_text())["labels"]
for s in exam["steps"]:
    if s["id"] in labels and s.get("questions"):
        q = s["questions"]
        recon[(s["id"], "L")] = f"Questions {q[0]}-{q[-1]} refer to the following {labels[s['id']]}."

# ---- conversion -------------------------------------------------------------------------

TYPE = {"C": "Teks", "N": "Angka", "L": "Ya/Tidak", "D": "Tanggal", "T": "Tanggal & waktu", "I": "Angka", "Y": "Angka", "B": "Angka", "F": "Angka"}
FILE_KIND = {"audio": "audio", "jpeg": "gambar", "png": "gambar", "binary": "gambar", "obfuscated_image": "gambar"}


def file_for(table: str, field: str, row: dict, values: dict) -> str | None:
    if table == "DETSUARA":
        return asset(f"audio/detail_{values['SEQNO']}_{values['ABCD']}_{field.lower()}.mp3")
    if table == "MSTSUARA":
        return asset(f"audio/listening_{values['SEQNO']}_{field.lower()}.mp3")
    if table == "TBLSOUND":
        return asset(f"audio_pool/pool_{values['GRPCD']}_{values['SNDCD']}.mp3")
    if table == "MSTGAMBAR" and field == "GAMBAR":
        return asset(f"img/{values['MSTQNO']}.jpg") or asset(f"img/{values['MSTQNO']}.png")
    return None


tables = []
summary = {"tables": 0, "records": 0, "texts": 0, "audio": 0, "images": 0, "files_shipped": 0}
for name, t in source.items():
    if name in EXCLUDED:
        continue
    label, desc = TABLES.get(name, (name, ""))
    fields = [f for f in t["fields"] if not f["name"].startswith("_")]
    memo_kinds: dict[str, set] = {}
    for r in t["rows"]:
        for f, m in r.get("__memo", {}).items():
            memo_kinds.setdefault(f, set()).add(FILE_KIND.get(m.get("kind"), "teks"))

    cols = []
    for f in fields:
        ftype = f["type"]
        if ftype == "M":
            kinds = memo_kinds.get(f["name"], {"teks"})
            typ = "Audio" if kinds == {"audio"} else "Gambar" if kinds == {"gambar"} else "Teks panjang" if kinds == {"teks"} else "Teks / berkas"
            size = None
        else:
            typ, size = TYPE.get(ftype, "Teks"), f.get("size") if ftype in "CN" else None
        cols.append({"name": f["name"], "label": LABELS.get(f["name"], ""), "type": typ, **({"size": size} if size else {})})

    derived = []
    if name == "DETQUEST":
        derived.append("KUNCI_REKONSTRUKSI")
    if name == "MSTXTADI":
        derived.append("TEKS_REKONSTRUKSI")
    for d in derived:
        cols.append({"name": d, "label": LABELS[d], "type": "Teks", "derived": True})

    rows = []
    for r in t["rows"]:
        values: dict[str, str] = {}
        extra: dict[str, dict] = {}
        for f in fields:
            k, v, m = f["name"], r.get(f["name"]), r.get("__memo", {}).get(f["name"])
            decoded = r.get(f"{k}__decoded")
            if m is not None:
                kind = FILE_KIND.get(m.get("kind"), "teks")
                if kind == "teks":
                    text = (m.get("text") or "").strip()
                    values[k] = text
                    if text:
                        summary["texts"] += 1
                else:
                    values[k] = ""  # filled after the codes are known
                    extra[k] = {"file": kind, "bytes": m.get("length")}
            elif f["type"] == "M":
                values[k] = ""
            elif f["type"] == "L":
                values[k] = {"T": "Ya", "F": "Tidak"}.get(str(v), "")
            else:
                values[k] = str(v if v is not None else "").strip()
            if decoded and decoded != v:
                values[k] = decoded
                extra.setdefault(k, {})["stored"] = v
        for k, x in extra.items():
            if "file" not in x:
                continue
            src = file_for(name, k, r, values)
            x["src"] = src
            summary["audio" if x["file"] == "audio" else "images"] += 1
            if src:
                summary["files_shipped"] += 1
            values[k] = "Audio" if x["file"] == "audio" else "Gambar"

        if name == "DETQUEST":
            n = int(values["NOSOAL"]) if values.get("NOSOAL", "").isdigit() else 0
            values["KUNCI_REKONSTRUKSI"] = key.get(n, "")
        if name == "MSTXTADI":
            rec = recon.get((values["MSTQNO"], values["SEQNO"]), "")
            values["TEKS_REKONSTRUKSI"] = rec

        row = {"n": r["__record_number"], "v": [values[c["name"]] for c in cols]}
        if r.get("__deleted"):
            row["deleted"] = True
        if extra:
            row["x"] = extra
        rows.append(row)

    summary["tables"] += 1
    summary["records"] += len(rows)
    tables.append({"name": name, "label": label, "desc": desc, "fields": cols, "rows": rows})

ORDER = list(TABLES)
tables.sort(key=lambda t: ORDER.index(t["name"]) if t["name"] in ORDER else len(ORDER))
excluded = [
    {"name": n, "label": reason, "rows": len(source[n]["rows"])} for n, reason in EXCLUDED.items() if n in source
]

out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"summary": summary, "excluded": excluded, "tables": tables}, ensure_ascii=False, separators=(",", ":")))
print(out, f"{out.stat().st_size / 1024:.0f} KB", json.dumps(summary))
missing = [(t["name"], r["n"], k) for t in tables for r in t["rows"] for k, x in r.get("x", {}).items() if "file" in x and not x["src"]]
print("files without a shipped copy:", len(missing), sorted({(a, c) for a, _, c in missing}))
mx = [r["n"] for t in tables if t["name"] == "MSTXTADI" for r in t["rows"] if not r["v"][-1]]
print("MSTXTADI rows without reconstruction:", mx)

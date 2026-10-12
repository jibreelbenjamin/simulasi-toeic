# Simulasi TOEIC Listening & Reading

Aplikasi Next.js untuk simulasi tes TOEIC Listening & Reading berbasis komputer: 200 soal lengkap
dengan audio, foto, grafik, dan teks bacaan, plus estimasi skor dan pembahasan per soal.

## Fitur

- **Onboarding** (`/`) — pilih Simulasi Asli atau Mode Latihan (simulasi disarankan di desktop).
- **Simulasi Asli** (`/simulasi`) — tiruan program ITC "TOEIC CBT", logika dan tampilannya
  diambil dari tabel `iDTebooks` program aslinya:
  - Alur: Login (Admin No. dan Authorization Key 10 digit diisi acak otomatis) → Regulation → Test Taker Identity →
    Questionnaire (14 soal, dengan aturan lompat) → About: TOEIC → Confidentiality Agreement → tes.
  - Layar 1024 px dengan posisi soal, pilihan, gambar, dan kotak teks persis dari `DETQUEST`,
    `MSTGAMBAR`, `MSTXTADI`; Part 1 dan Part 7 memakai jendela kiri/kanan (`LEFTWIND` 65%).
  - 10 urutan layar (A–J, `MSTRANDOM`) × 10 urutan pilihan (0–9, `DETRANDOM`) dipilih acak per
    peserta; nomor soal mengikuti urutan tampil.
  - Listening berjalan otomatis (narasi + jeda dari `MSTSUARA`/`DETSUARA`), timer 45 menit tersembunyi;
    Reading timer 75 menit, petunjuk pindah otomatis setelah 30 detik, Back hanya ke layar soal
    sebelumnya dalam Part yang sama, Mark for Review, layar Stop dengan Review Options dan Finish.
  - Bila ada tes yang belum selesai, login terisi kredensial tes itu sehingga tes dilanjutkan.
- **Latihan per Part** (`/latihan`) — dua tipe:
  - **Soal**: putar ulang/jeda audio (jeda 1 detik sebelum tiap pilihan dibacakan), pindah soal bebas, tombol
    **Cek Jawaban** dengan kunci dan transkrip. Toggle **Acak soal** dan **Acak pilihan jawaban** memakai sistem
    acak simulasi (urutan layar A–J, urutan pilihan 0–9, nomor mengikuti urutan tampil).
  - **Flashcard**: kartu per soal (opsional acak), balik untuk melihat kunci dan transkrip, tandai sudah/belum hafal.
- **Daftar Soal & Jawaban** (`/daftar-soal`) — 200 soal dengan kunci dan transkrip, saring per Part, cari kata.
- **Pusat Data** (`/data`) — inspeksi seluruh tabel data soal program CBT, record per record: kode
  terenkode ditampilkan terdekode, audio dan gambar bisa diputar/dilihat, teks yang rusak di sumber disertai
  teks rekonstruksi, kunci rekonstruksi diberi tanda, unduh CSV per tabel. Kolom identitas peserta
  disamarkan bila terisi.
- **Riwayat** (di beranda) — Score Report, rincian per Part, Answer Sheet, dan review per soal. Ekspor/impor
  sebagai kode base64 (tumpuk atau ganti), hapus dengan konfirmasi.
- Progres tersimpan otomatis di `localStorage`.

## Pemetaan data

Sumber: ekspor data program CBT (`data_soal.json`, `gambar/`, `audio/`, `audio_pool/`).

| Bagian | Soal | Isi yang dipetakan |
| --- | --- | --- |
| Part 1 | 1–6 | foto + 4 audio pilihan (A–D) |
| Part 2 | 7–31 | audio pertanyaan + 3 audio tanggapan (A–C) |
| Part 3 | 32–70 | 13 percakapan, teks soal & pilihan, audio soal; 2 set bergrafik |
| Part 4 | 71–100 | 10 monolog, teks soal & pilihan, audio soal; 3 set bergrafik |
| Part 5 | 101–130 | kalimat rumpang + 4 pilihan |
| Part 6 | 131–146 | 4 teks (gambar) + pilihan |
| Part 7 | 147–200 | 15 set bacaan (tunggal, ganda, tripel) |

Catatan pemetaan:

- **Narasi Listening** dirangkai ulang seperti CBT aslinya dari klip `audio_pool` (diidentifikasi
  dengan transkripsi): "Number N. Look at the picture…", huruf "A/B/C/D", "Number N",
  "Questions 32 through 34" + "…refer to the following conversation/talk/…".
- **Part 6**: teks soal di database berasal dari formulir tes lain (tidak cocok dengan pilihan jawaban),
  jadi yang dipakai adalah gambar teksnya.
- **Part 7**: gambar sumber hanyalah bingkai kosong (email, halaman web, memo); teks bacaan
  ditempatkan di atas bingkai sesuai koordinatnya (`src/data/passages.ts`). Baris yang dirujuk soal
  ("paragraph X, line Y") dijaga tetap sama.
- Teks rusak hasil ekstraksi (apostrof hilang, tanda kutip tertukar, baris ganda) sudah dibetulkan.

## Kunci jawaban

Database sumber **tidak berisi kunci jawaban** (`ANSWERKEY = 0`). Kunci di
`src/data/answer-key.ts` disusun per soal — Part 1–4 dari transkrip audio, Part 5–7 dari teks
soal — dan **bukan kunci resmi ETS**. Jika punya kunci resmi, cukup ubah file tersebut.
Estimasi skor memakai tabel konversi skor latihan TOEIC dan hanya muncul bila seluruh 100 soal
satu section dikerjakan.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Membangun ulang data dari sumber

```bash
node scripts/build-exam-data.mjs "/path/ke/TOEIC_200_Soal_HTML_dan_Semua_Aset_Offline"
```

Skrip ini menulis `src/data/exam.json` dan menyalin aset yang dipakai ke `public/assets`
(foto dikompres ke JPEG). Perubahan manual pada `exam.json` akan tertimpa — simpan koreksi di skrip.

Tata letak dan logika CBT dibaca dari folder data program aslinya:

```bash
python3 -I scripts/build-cbt-data.py "/path/ke/TOEIC CBT/iDTebooks" src/data/cbt.json
```

Data halaman Pusat Data dibangun dari berkas indeks record (HTML berisi satu blob JSON):

```bash
python3 -I scripts/build-data-index.py "/path/ke/index.html"
```

Hasilnya `public/data/pusat-data.json`, dimuat hanya saat halaman `/data` dibuka.

Gambar dan audio yang tersimpan terenkode didekode langsung dari tabel program (jalankan setelah
`build-exam-data.mjs`, lalu bangun ulang data Pusat Data):

```bash
python3 -I scripts/decode-media.py "/path/ke/TOEIC CBT/iDTebooks"
```

Gambar = tiga bagian (`PREPICTURE` + `GAMBAR` + `ADDPCT`) digabung lalu disubstitusi byte → `public/data/gambar/`;
klip narasi disubstitusi byte → `public/assets/audio_pool/`; materi uji kesiapan → `public/data/kesiapan/`.

## Struktur

```
src/app/                 halaman: / (onboarding + riwayat), /simulasi (CBT), /latihan, /daftar-soal, /data, /hasil
src/components/cbt/      program CBT: login, layar pra-tes, layar soal, review, score report
src/components/exam/     mode latihan: layar soal, navigasi, pemutar audio, pembahasan
src/data/                exam.json, cbt.json (tata letak CBT), passages, answer-key.ts, transcripts.json
src/lib/                 form CBT (urutan acak), narasi audio, skor, penyimpanan
scripts/                 konversi data sumber
public/assets/, public/cbt/   gambar & audio soal, artwork program CBT
```

# Simulasi TOEIC Listening & Reading

Aplikasi Next.js untuk simulasi tes TOEIC Listening & Reading berbasis komputer: 200 soal lengkap
dengan audio, foto, grafik, dan teks bacaan, plus estimasi skor dan pembahasan per soal.

## Fitur

- **Simulasi Ujian Penuh** (`/simulasi`) — alur seperti CBT: pernyataan kerahasiaan, petunjuk umum,
  Listening Part 1–4 yang diputar sekali dan berpindah soal otomatis (lengkap dengan waktu menjawab
  5/8/12 detik), lalu Reading Part 5–7 dengan timer 75 menit, daftar soal, dan tanda "tinjau".
- **Latihan per Part** (`/latihan`) — pilih Part, putar ulang/jeda audio, pindah soal bebas,
  tombol **Cek Jawaban** yang menampilkan kunci dan transkrip audio.
- **Hasil** — estimasi skor Listening/Reading/Total (10–990), rincian per Part, grid jawaban benar/salah,
  dialog pembahasan (soal, kunci, audio, transkrip), ekspor CSV dan cetak.
- Progres tersimpan otomatis di `localStorage`; sesi bisa dilanjutkan setelah halaman tertutup.
- Tampilan responsif; teks bacaan di ponsel bisa digeser menyamping.

## Pemetaan data

Sumber: ekspor CBT Visual FoxPro (`data_soal.json`, `gambar/`, `audio/`, `audio_pool/`).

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

## Struktur

```
src/app/                 halaman: beranda, /simulasi, /latihan, /hasil
src/components/exam/     layar ujian, navigasi soal, pemutar audio, hasil & pembahasan
src/data/                exam.json, passages.ts (teks Part 7), answer-key.ts, transcripts.json
src/lib/                 alur tes, susunan narasi audio, skor, penyimpanan
scripts/                 konversi data sumber
public/assets/           gambar & audio
```

## Hak cipta

Materi tes TOEIC® adalah hak cipta Educational Testing Service (ETS). Pastikan penggunaan dan
penyebarannya sesuai lisensi yang Anda miliki. Situs ini disetel `noindex` agar tidak muncul di
mesin pencari.

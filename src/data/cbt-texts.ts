// Texts shown by the CBT before the test: regulations.rtf and INTRODUCTION.RTF from the
// program folder (converted from RTF), plus the agreement line of the Regulation form.

export const REGULATION_HTML = `
<p>Program TOEIC<sup>®</sup> bertujuan untuk melakukan penilaian kompetensi Bahasa Inggris di dunia global sesuai kemampuan peserta tes. Untuk alasan ini, TOEIC<sup>®</sup> menerapkan standar pelaksanaan dan keamanan tes. Silahkan lihat peraturan di bawah ini, mohon Anda baca dan pahami dengan baik:</p>
<ol>
<li>Dilarang memberi atau menerima jawaban dari orang lain</li>
<li>Dilarang melakukan tes atas nama orang lain</li>
<li>Dilarang mengakibatkan segala bentuk gangguan dalam tes</li>
<li>Dilarang merokok, makan atau minum selama pelaksanaan tes</li>
<li>Dilarang menggunakan alat-alat seperti telepon seluler, jam tangan, kertas coret-coretan, kamus, penerjemah atau alat elektronik apapun untuk membantu menjawab soal</li>
<li>Dilarang membuka aplikasi di laptop/komputer Anda seperti <b>Zoom, Teamviewer, Anydesk, Ultraviewer</b> atau <b>aplikasi remote dan video conference</b> lainnya sebelum dan selama tes berlangsung</li>
<li>Peserta wajib fokus melihat ke layar laptop saja selama tes berlangsung</li>
</ol>
<br>
<p><b>Poin peraturan nomor 8 – 11, hanya berlaku untuk peserta dengan metode:<br>TOEIC From Home.</b></p>
<ol start="8">
<li>Peserta wajib memastikan baterai handphone yang digunakan untuk pemantauan dan laptop yang digunakan untuk tes dalam kondisi terisi penuh dan daya tahan baterai handphone mampu untuk tetap aktif selama tes berlangsung.</li>
<li>Peserta wajib menggunakan ruangan pribadi yang terkunci dan tidak ada orang lain di dalamnya selama tes berlangsung</li>
<li>Dilarang meninggalkan ruangan <b>Zoom/Google Meet</b> lebih dari 1 menit dengan alasan apapun</li>
<li>Dilarang melakukan gerakan yang tidak wajar atau menoleh terlalu sering ke arah yang sama selain ke arah laptop/layar monitor</li>
</ol>
<br>
<p>Setiap pelanggaran yang dilakukan, akan berakibat terhadap dibatalkannya nilai peserta tes</p>
<br>
<p>ETS dan PT. International Test Center memiliki hak penuh untuk melakukan verifikasi, membatalkan ataupun melarang peserta untuk mengikuti tes dalam kurun waktu tertentu apabila pada penilaian kami, terjadi pelanggaran, adanya perbedaan yang signifikan pada kartu identitas peserta tes atau skor dinyatakan tidak valid atas alasan tertentu.</p>`;

export const AGREEMENT =
  "I hereby agree to the conditions set forth online at www.ets.org/toeic and/or Examinee Handbook and certify that I am the person whose name appears on this screen.";

export const INTRO_HTML = `
<p>TOEIC<sup>®</sup> (Test of English for International Communication) adalah tes yang mengukur kemampuan berbahasa Inggris untuk mereka yang bahasa sehari-harinya bukan bahasa Inggris. Tes TOEIC<sup>®</sup> mengukur kemampuan bahasa Inggris individu yang sedang belajar atau bekerja di lingkungan global. Skor TOEIC<sup>®</sup> menunjukkan seberapa baik seseorang dapat berkomunikasi menggunakan bahasa Inggris dalam dunia pendidikan, bisnis, perdagangan dan industri. Tes ini tidak memerlukan pengetahuan atau istilah khusus selain dari bahasa Inggris yang dipergunakan sehari-hari.</p>
<br>
<p>TOEIC<sup>®</sup> mengukur secara objektif dan akurat kemampuan berkomunikasi seseorang dalam bahasa Inggris. Tes ini dirancang berdasarkan kondisi sehari-hari yang dijalani setiap orang. Sehingga tes ini sangat mudah dipahami dan dirasakan langsung manfaatnya karena berkaitan langsung dengan kehidupan sehari-hari yang dialami setiap orang di lingkungannya.</p>
<br>
<p>Tes TOEIC<sup>®</sup> terbagi dalam 2 bagian:</p>
<ol>
<li>Bagian pertama adalah ‘Listening Section’ yang terdiri dari:
<ol type="a"><li>‘Photographs’ 6 soal</li><li>‘Question and Response’ 25 soal</li><li>‘Conversations’ 39 soal</li><li>‘Talks’ 30 soal</li><li>Total waktu pengerjaan 45 menit.</li></ol></li>
<li>Bagian kedua adalah ‘Reading Section’ yang terdiri dari:
<ol type="a"><li>‘Incomplete Sentences’ 30 soal</li><li>‘Text Completion’ 16 soal</li><li>‘Single Passages’ 29 soal</li><li>‘Double Passages’ 25 soal</li><li>Total waktu pengerjaan 75 menit.</li></ol></li>
</ol>
<br>
<p>Sehingga Anda akan menjawab total 200 pertanyaan dalam total waktu 120 menit. Tidak ada pengurangan nilai apabila jawaban Anda salah.<br>Nilai tertinggi adalah 990 dan nilai terendah adalah 10.</p>
<br><br>
<p class="center"><b>Penjelasan Fitur – Fitur Program TOEIC<sup>®</sup> CBT</b></p>
<br>
<p>Selama tes berlangsung, Anda akan melihat dan menggunakan tombol-tombol yang berada di bagian bawah layar Anda untuk mengerjakan tes. Setiap tombol memiliki bentuk dan fungsi yang berbeda, di bawah adalah penjelasannya :</p>`;

/** Rows of the button table in INTRODUCTION.RTF (picture, explanation). */
export const INTRO_FEATURES: { img: string; w: number; h: number; html: string }[] = [
  { img: "/cbt/intro-volume.png", w: 344, h: 47, html: "<b>Pengaturan Volume</b> berada di bagian bawah tengah layar Anda sebelum masuk ke dalam bagian Listening" },
  { img: "/cbt/intro-mark.png", w: 169, h: 50, html: "Centang <b>Mark for Review</b> jika Anda belum yakin dengan jawaban yang Anda pilih, tombol ini berada di bagian bawah tengah layar selama sesi Reading." },
  { img: "/cbt/intro-review.png", w: 154, h: 123, html: "Anda bisa memeriksa kembali soal yang sebelumnya Anda sudah jawab atau belum Anda jawab atau ditandai Marked for Review. Tombol ini berada di sudut kanan atas layar Anda pada saat bagian Reading." },
  { img: "/cbt/intro-next.png", w: 141, h: 43, html: "Klik <b>Next</b> untuk menuju ke soal selanjutnya." },
  { img: "/cbt/intro-back.png", w: 138, h: 43, html: "Klik <b>Back</b> untuk kembali ke soal sebelumnya, tombol ini hanya tersedia pada bagian Reading dan hanya bisa digunakan selama soal tersebut berada dalam bagian yang sama." },
  { img: "/cbt/intro-timer.png", w: 169, h: 62, html: "<b>Waktu Tes</b> berada di sudut kanan atas layar dan akan terlihat pada bagian Reading." },
];

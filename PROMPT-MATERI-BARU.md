# Prompt untuk menambah materi baru ke PintarKu (v1.5)

**Yang dikirim ke Claude:**
- Foto/PDF halaman buku. Cukup halaman **materi** (Ayo Memahami, bacaan, cerita), **Rangkuman**, dan **Evaluasi/Asesmen/TKA/HOTS**. Halaman mewarnai, tabel kosong, Refleksi, Pengayaan, dan Tugas Proyek boleh dilewati. Foto miring atau dua halaman sekaligus tidak apa-apa, asal terbaca.
- File `packs.js` dari repo PintarKu (supaya Claude tahu id mapel dan bab yang sudah ada).
- Prompt di bawah ini. Ganti bagian [dalam kurung siku].

**Hasilnya:** satu file `.json`. Buka di HP Orang Tua → tab Paket → Impor paket baru → pilih file. HP anak menerima soalnya otomatis. Tidak perlu GitHub.

---

Tolong buatkan paket soal baru untuk aplikasi PintarKu v1.5 (packs.js terlampir sebagai acuan format dan id).

ANAK & PAKET
- Untuk: [Ken / Seira], Level [6 / 4]. Id paket: [asas1-l6 / asas1-l4]. Judul paket: [ASAS Semester 1 · Level X].
- Mapel: [nama mapel], id mapel di packs.js: [mis. pai4 / pancasila4 / islamic / ppkn]. Kalau mapel baru, buat id baru dengan ikon dan warna seperti mapel lain.
- Materi yang dilampirkan: [mis. Pelajaran 5, hlm. 71–90].
- Bab lama yang diganti: [id bab, atau "tidak ada, tambahkan bab baru"].

CARA MEMBACA
- Baca semua halaman. Untuk scan/foto, pakai OCR, lalu lihat langsung gambar halaman yang OCR-nya rusak, terutama tabel dan teks Arab.
- ABAIKAN tulisan tangan/coretan pensil (itu jawaban anak dan bisa salah).
- Beri tahu saya halaman mana yang sepertinya hilang.

MENGEMBANGKAN SOAL
- Buat soal dari isi buku. Bagian yang tidak difoto atau terlalu sedikit isinya boleh dikembangkan sendiri, asalkan masih satu topik dengan materi itu, sesuai pelajaran SD kelas tersebut, dan faktanya benar.
- Soal dari buku diberi penjelasan berakhiran "(Buku hlm. X)". Soal pengembangan berakhiran "(Pengembangan dari materi hlm. X)".
- Jangan mengarang isi cerita, nama tokoh, atau angka yang tidak ada di buku.

ISI SETIAP BAB (1 subbab buku = 1 bab di aplikasi)
1. Kartu materi: 5–6 kartu, maksimal ±60 kata, bahasa anak SD, dengan nomor halaman. Kartu terakhir "Ingat ya!" berisi 4–6 poin hafalan.
2. Pilihan ganda: ±30 soal (±40% ingatan, ±40% pemahaman, ±20% soal cerita/HOTS dengan nama Ken, Seira, atau nama karakter lain di aplikasi).
   - 1 jawaban benar + 3 pengecoh yang masuk akal. Panjang pilihan dibuat mirip; jawaban benar jangan cenderung yang terpanjang.
   - Penjelasan 1–2 kalimat + sumber (buku/pengembangan).
3. Essay: 10 soal, masing-masing dengan kunci singkat (maks ±25 kata), 2–4 kata kunci (sinonim dipisah "/"), penjelasan, dan sumber.
- Teks Arab: lengkap dengan harakat, diikuti cara baca latin dan artinya.

FORMAT FILE .json
{"id":"[id paket]","title":"[judul paket]","level":[4/6],"subjects":[{"id":"[id mapel]","babs":[ ...bab baru... ]}]}
- Bab: {"id","title","icon","cards":[{"t","b"}],"qs":[...],"es":[...]}
- PG: {"id","q","a","d":[3 pengecoh],"e"}. Essay: {"id","q","k","kw":[...],"e"}. Id soal unik dan tetap.
- Hanya cantumkan mapel/bab yang baru atau diganti. Mapel dan bab lain otomatis tetap.

PEMERIKSAAN SEBELUM SELESAI
- Validasi: JSON valid, 3 pengecoh unik per soal, jawaban tidak ada di pengecoh, tidak ada soal ganda, setiap soal punya penjelasan dan sumber.
- Uji di aplikasi: impor file, latihan seri (10 PG + 3 essay), dan simulasi (25 PG + 5 essay) berjalan tanpa error.

HASIL YANG SAYA TERIMA
1. File .json siap impor.
2. Tabel ringkas per bab: jumlah kartu, PG, essay, dan berapa soal pengembangan.
3. Daftar yang perlu saya cek: halaman hilang, teks Arab, atau soal yang ragu.

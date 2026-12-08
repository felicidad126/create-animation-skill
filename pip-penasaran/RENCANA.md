# Rencana seri: PIP Penasaran

Draf 1, 8 Desember 2026. Beberapa hal saya putuskan sendiri supaya rencananya utuh; semuanya terkumpul di
bagian 9 dan bisa diganti.

## 1. Seri ini dalam satu paragraf

Pip penasaran pada satu hal per episode. Jawabannya diperagakan oleh Pip dan orang di sekitarnya, tidak ditulis di
layar. Tiap episode membawa tepat satu fakta yang bisa dilacak ke sumber primer, lalu ditutup dengan pertanyaan
yang memuat benda dari episode itu.

Tiga saringan untuk setiap ide:

1. **Berangkat dari benda sehari-hari di Indonesia**: gorengan jatuh, hujan sore, HP di saku, cabai rawit.
2. **Satu fakta saja**, dan sumbernya ditulis di deskripsi.
3. **Diperagakan, tanpa kartu fakta.** Kalau satu kalimat baru dimengerti setelah ada teksnya, kalimatnya ditulis ulang.

Uji cepatnya: kalau episode itu bisa diunggah kanal lain tanpa diubah, sudutnya belum ketemu.

## 2. Format tetap

| Hal | Ketentuan |
|---|---|
| Rasio | 9:16, 1080×1920, satu file untuk YouTube Shorts, TikTok dan Reels |
| Durasi | "Bagaimana kalau…?" 15–25 detik; "Kenapa…?" dan "Benarkah…?" 25–35 detik |
| Bahasa | Indonesia lisan. Penonton disapa "kamu"; "Anda" tidak dipakai |
| Jumlah kata | sekitar 1,4 kata per detik: 20 detik ≈ 28 kata, 30 detik ≈ 42 kata |
| Suara | rekaman sendiri, lalu `voice_local.py` menghitung timing tiap kata |
| Teks di layar | hanya subtitle polos satu baris |
| Baris pertama | paling banyak 9 kata, memuat benda yang bisa digambar. Tanpa "Tahukah kamu", "Pernahkah kamu", "Bayangkan kalau" |
| Penutup | pertanyaan yang memuat benda episode itu, atau ancaman yang membuka Bagian 2 |
| Judul posting | pertanyaan episodenya sendiri, paling banyak 6 kata |

Angka 1,4 kata per detik dihitung dari satu episode saja: `contoh/freeze-time`, 21 kata dalam film 14,9 detik,
rekaman sendiri, narasinya selesai di detik 11,6. Ukur ulang setelah tiga episode. Suara TTS biasanya lebih cepat.

## 3. Pemeran dan tempat

Semuanya sudah ada di studio bawaan, jadi episode baru tidak perlu menggambar tokoh.

| Tokoh | Kostum di kit | Peran |
|---|---|---|
| Pip | `pipHood`: hoodie gelap, tali kuning mustard | tokoh utama, selalu ada |
| Mo | `mo`: rambut ikal, jaket hijau zaitun, headphone | teman yang ikut mencoba atau jadi korban |
| Adik | `sis`: digambar 0,7 ukuran Pip | yang melihat hal yang tidak dilihat Pip |
| Ibu | `mom` | sumber "kata ibu" untuk episode "Benarkah…?" |
| Kucing | prop `Cat` | saksi bisu, pengisi ruang |

Paling banyak tiga tokoh per episode. Tempat yang sudah jadi: kamar tidur (malam), dapur, kelas, ruang belajar,
tangga, atap, dan papan skema gelap untuk bagian sains.

## 4. Tiga pilar

| Pilar | Isi | Struktur naskah | Porsi |
|---|---|---|---|
| **Bagaimana kalau…?** | kekuatan sehari-hari yang biayanya datang dari sains nyata | A. What-If 7 beat, versi pembuka | ±50% (pilar utama) |
| **Kenapa…?** | hal yang semua orang alami tapi jarang tahu cara kerjanya | G. Explainer, fakta diperagakan | ±25% |
| **Benarkah…?** | kepercayaan umum yang sudah diuji studi | B. Hook, masalah, pembalik, akibat, pertanyaan | ±25% |

Struktur A, B dan G dijelaskan di `.claude/skills/create-animation/references/story-and-script.md` bagian 3.

Di luar seri untuk sekarang: nasihat medis, obat dan diet (termasuk "masuk angin"), orang atau merek nyata, dan
berita yang sedang ramai. Dua episode contoh bawaan kit (`rewind`, `copy-paste`) juga tidak dipakai ulang:
ceritanya ditulis pembuat kit dan ikut terbawa ke semua pemakai kit itu.

## 5. Bank ide awal (18 ide)

**Baca ini dulu.** Semua ide di bawah adalah usulan saya. Belum ada yang berasal dari pertanyaan penonton, karena
serinya belum tayang. Kolom fakta dan sumber saya tulis dari ingatan sebagai petunjuk awal untuk riset.
**Belum ada yang dicek.** Tidak satu pun boleh masuk naskah sebelum lewat langkah 3 dan 4 di bagian 6.

Biaya gambar: **R** = set dan prop sudah ada (paling banyak satu prop sederhana baru), **S** = satu atau dua prop
atau efek baru, **T** = gambar baru yang rumit.

### Bagaimana kalau…?

| # | Judul | Draf baris pertama | Fakta yang harus dibuktikan | Petunjuk sumber | Gambar |
|---|---|---|---|---|---|
| A1 | Bagaimana kalau kantukmu bisa dimatikan? | Jam tiga pagi. Matamu masih segar. | Terjaga 17 jam menurunkan kemampuan setara kadar alkohol darah 0,05% | Dawson & Reid, 1997, *Nature* | Kamar, ruang belajar, jam weker. R |
| A2 | Bagaimana kalau kamu mendengar pikiran orang? | Kelas hening. Kamu mendengar semuanya. | Hampir separuh waktu, pikiran orang sedang tidak pada apa yang dikerjakannya | Killingsworth & Gilbert, 2010, *Science* | Kelas; butuh satu tampilan untuk "pikiran". S |
| A3 | Bagaimana kalau kamu ingat semuanya? | Sembilan Maret tiga tahun lalu. Kamu ingat. | Ada orang sungguhan dengan ingatan seperti itu, dan ia menyebutnya beban | Parker, Cahill & McGaugh, 2006, *Neurocase* (kasus "AJ") | Kelas, kamar, kalender dinding. R |
| A4 | Bagaimana kalau uangmu dobel tiap hari? | Seribu rupiah di celenganmu. Besok dua ribu. | Dalam beberapa puluh hari jumlahnya melewati seluruh uang beredar di Indonesia | hitungan sendiri + statistik Uang Beredar (M2) Bank Indonesia | Ruang belajar, papan skema, celengan baru. S |
| A5 | Beku 5 Detik, Bagian 2 | melanjutkan "kenapa adikmu berkedip?" | dipilih saat riset, misalnya: kalau waktu berhenti, cahaya ikut berhenti | buku teks fisika | Set dan pemeran episode 1. R |
| A6 | Bagaimana kalau gravitasi mati 5 detik? | Gelas di mejamu naik pelan-pelan. | Seberapa jauh benda terangkat dalam 5 detik. Dugaan saya: jauh lebih sedikit dari bayangan orang | hitungan rotasi Bumi; buku teks fisika | Ruang belajar atau dapur. S |

A6 dibuang kalau hitungannya ternyata tidak mengejutkan.

### Kenapa…?

| # | Judul | Draf baris pertama | Fakta yang harus dibuktikan | Petunjuk sumber | Gambar |
|---|---|---|---|---|---|
| K1 | Kenapa HP terasa bergetar padahal tidak? | HP di sakumu bergetar. Layarnya kosong. | Sebagian besar responden satu survei pernah merasakan getaran palsu | Rothberg dkk., 2010, *BMJ* (survei staf satu rumah sakit) | Ruang belajar, prop HP. R |
| K2 | Kenapa cabai terasa panas? | Satu cabai rawit. Mulutmu terbakar. | Kapsaisin menyalakan sensor yang sama dengan panas sungguhan; tidak ada yang terbakar | Caterina dkk., 1997, *Nature* | Dapur, cabai dan gorengan baru. S |
| K3 | Kenapa menguap itu menular? | Satu anak di kelasmu menguap. | Melihat, mendengar, bahkan membaca tentang menguap bisa memicu menguap | Provine, 1986, *Ethology*; sebab pastinya masih diperdebatkan | Kelas. R |
| K4 | Kenapa bawang bikin nangis? | Kamu mengiris bawang merah. Matamu perih. | Bawang yang teriris membuat gas pemicu air mata lewat satu enzim khusus | Imai dkk., 2002, *Nature* | Dapur, bawang dan pisau baru. S |
| K5 | Kenapa hujan ada baunya? | Hujan pertama sore ini. Tanahnya wangi. | Baunya dari senyawa buatan bakteri tanah; tetes hujan melontarkannya ke udara | Bear & Thomas, 1964, *Nature*; Joung & Buie, 2015, *Nature Communications* | Atap atau jendela, efek hujan baru. S |
| K6 | Kenapa nyamuk lebih suka kamu? | Lima orang di kamar. Nyamuknya pilih kamu. | Orang dengan kadar asam tertentu di kulit lebih menarik nyamuk, dan itu bertahan bertahun-tahun | De Obaldia dkk., 2022, *Cell* | Kamar malam, nyamuk baru. S |
| K7 | Kenapa suaramu di rekaman terdengar aneh? | Kamu memutar rekaman suaramu. Itu siapa? | Kamu biasa mendengar suaramu lewat tulang kepala; rekaman hanya lewat udara | belum ada; dicari saat riset | Ruang belajar, prop HP. R |
| K8 | Kenapa jari keriput kalau kena air? | Sepuluh menit cuci piring. Jarimu keriput. | Keriput itu diatur saraf, tidak terjadi karena air meresap | Kareklas dkk., 2013, *Biology Letters*; ada studi lanjutan yang membantah sebagian | Dapur, jari dari dekat. T |

### Benarkah…?

| # | Judul | Draf baris pertama | Fakta yang harus dibuktikan | Petunjuk sumber | Gambar |
|---|---|---|---|---|---|
| B1 | Benarkah belum 5 menit itu aman? | Semangkamu jatuh ke lantai. | Bakteri bisa pindah dalam waktu kurang dari satu detik | Miranda & Schaffner, 2016, *Applied and Environmental Microbiology* (sudah dibaca) | Dapur, semangka dan permen jeli baru. S |
| B2 | Benarkah gula bikin anak hiperaktif? | Adikmu makan tiga permen. Ibumu panik. | Gabungan uji buta-ganda tidak menemukan pengaruh gula pada perilaku anak | Wolraich dkk., 1995, *JAMA* | Dapur, ibu, adik, permen baru. R |
| B3 | Benarkah membunyikan jari bikin rematik? | Krek. Kata ibumu, nanti rematik. | Seorang dokter membunyikan jari satu tangan saja selama puluhan tahun dan tidak menemukan beda | Unger, 1998, *Arthritis & Rheumatism* (satu orang); deWeber dkk., 2011 | Ruang belajar, ibu. R |
| B4 | Benarkah petir tak menyambar dua kali? | Petir menyambar gedung itu. Lagi. | Gedung tinggi tersambar berkali-kali dalam setahun | data badan cuaca (NOAA; cari juga BMKG) | Atap, efek petir baru. S |

Status tiap ide: baru → diriset → dinaskahkan → diproduksi → tayang. Episode 1 (Beku 5 Detik) sudah jadi. B1 sudah
**dinaskahkan**: naskah dan ledger fakta ada di `episodes/belum-5-menit/NASKAH.md`. Gorengan diganti semangka karena
semangka ikut diuji di studinya, sedangkan gorengan tidak. Sisanya masih **baru**.

## 6. Alur kerja per episode

| # | Langkah | Siapa | Skill | Selesai kalau |
|---|---|---|---|---|
| 1 | Pilih ide dari bank | Kamu | | satu ide dipilih |
| 2 | Cek keaslian: cari judul dan premisnya di YouTube dan TikTok | Claude | `create-animation` | tidak ada kanal lain dengan judul dan pembalik yang sama; kalau ada, sudutnya diganti |
| 3 | Riset sumber primer | Claude | `deep-research` untuk topik berlapis; pencarian biasa untuk satu fakta | sumber primernya sendiri terbaca, bukan artikel yang mengutipnya |
| 4 | Verifikasi klaim | Claude | `content-research-and-sourcing` | ledger terisi: klaim, kalimat sumber disalin persis, URL, tanggal akses, hitungan, dan apa yang sebenarnya diukur |
| 5 | Brief dan naskah | Claude | `create-animation` | `episode.json` terisi (`script`, `science`), `slopcheck.py` tanpa FAIL, jumlah kata sesuai durasi |
| 6 | **Persetujuan 1**: naskah dan ledger fakta | Kamu | | disetujui sebelum merekam |
| 7 | Suara | Kamu merekam; Claude menghitung timing | `create-animation` | timing tiap kata dicek |
| 8 | Daftar shot dan storyboard, lalu **Persetujuan 2** | Claude, lalu kamu | `create-animation` | `storyboard.jpg` disetujui dalam sekali lihat |
| 9 | Animasi, efek suara, master, pemeriksaan kualitas | Claude | `create-animation` | MP4 final, `.srt` dan laporan; lolos gerbang kualitas |
| 10 | **Persetujuan 3**: tonton final sekali dengan suara | Kamu | | |
| 11 | Paket posting | Claude | `create-animation` | judul, deskripsi berisi sumber; tanpa #fyp dan deretan emoji |
| 12 | Sesudah tayang: catat angka dan komentar | Kamu | | tabel di bagian 8 terisi; pertanyaan penonton masuk bank |

Kalau di langkah 3 atau 4 faktanya ternyata salah atau sumbernya tidak ketemu, idenya dibuang atau diganti
sudutnya. Naskah tidak pernah ditulis lebih dulu lalu dicarikan pembenaran.

## 7. Ritme tayang

**Lantai: 2 episode per minggu.** Ini angka yang masih bisa dipegang di minggu yang buruk, bukan target tertinggi.
Saya belum tahu berapa jam yang kamu punya per minggu, jadi anggap ini tebakan sampai tiga episode pertama selesai
dan waktunya terukur.

- **Slot A** (misalnya Selasa): "Bagaimana kalau…?", pilar utama.
- **Slot B** (misalnya Jumat): "Kenapa…?" dan "Benarkah…?" bergantian.
- **Slot A keempat dibiarkan terbuka**: Bagian 2 dari episode yang paling ramai, atau pertanyaan dari komentar.
- **Stok 3 episode** sebelum tayang perdana, supaya satu minggu yang berantakan tidak memutus seri.

Hari hanyalah patokan. Saya tidak punya data jam tayang terbaik untuk kanalmu.

### Minggu 0 (persiapan)

1. Jawab keputusan di bagian 9.
2. Riset dan naskah episode 2 dan 3 sekaligus, lalu rekam keduanya dalam satu sesi.
3. Produksi sampai stok 3 episode tercapai. Episode 1 sudah jadi.

### Empat minggu pertama

| Minggu | Slot A | Slot B |
|---|---|---|
| 1 | Ep 1: Beku 5 Detik (sudah jadi) | Ep 2: B1 Belum 5 menit |
| 2 | Ep 3: A1 Kantuk dimatikan | Ep 4: K1 HP bergetar |
| 3 | Ep 5: A2 Mendengar pikiran | Ep 6: K2 Cabai |
| 4 | Ep 7: slot terbuka (bawaan: A5 Beku 5 Detik, Bagian 2) | Ep 8: B2 Gula dan hiperaktif |

Urutan ini mendahulukan ide yang set dan propnya sudah ada: lima dari tujuh ide baru di sini berbiaya gambar R.

### Putaran mingguan

Satu putaran menghasilkan 2 episode untuk minggu berikutnya:

1. Pilih 2 ide, riset, naskah. Kamu menyetujui naskah dan faktanya.
2. Rekam 2 narasi sekaligus. Storyboard.
3. Animasi dan master. Kamu menonton final.
4. Baca komentar episode yang sudah tayang, catat angkanya, tambah ide ke bank.

Kalau stok habis, turunkan ke 1 episode per minggu. Jangan dikejar dengan episode asal jadi.

## 8. Mengukur dan belajar

Angkanya kamu ambil dari analytics bawaan tiap platform; saya tidak bisa melihatnya. Belum ada target, karena
belum ada data. Delapan episode pertama menjadi garis dasarnya.

| Ep | Judul | Pilar | Ditonton vs digeser | Rata-rata % ditonton | Dibagikan | Komentar yang menjawab pertanyaan |
|---|---|---|---|---|---|---|
| 1 | Beku 5 Detik | Bagaimana kalau | | | | |

Sesudah 8 episode:

- Buat lanjutan untuk 2 episode teratas.
- Pilar yang paling lemah kehilangan satu slot; pilar terkuat mendapatkannya.
- Pertanyaan yang ditanyakan dua penonton atau lebih naik ke urutan atas bank ide.

## 9. Keputusan yang masih terbuka

| # | Keputusan | Yang saya pakai sekarang | Kenapa perlu dijawab |
|---|---|---|---|
| 1 | Penonton sasaran | umum, remaja sampai dewasa muda, bahasa santai tanpa slang berat | menentukan pilihan kata dan topik |
| 2 | Platform utama | YouTube Shorts; file yang sama ke TikTok dan Reels | di sanalah komentar dan angka dibaca |
| 3 | Ritme | 2 episode per minggu, stok 3 | harus cocok dengan waktu yang benar-benar kamu punya |
| 4 | Suara | rekaman sendiri, seperti Beku 5 Detik | pilihan lain: Google Chirp 3 HD (gratis sampai 1 juta karakter per bulan) |
| 5 | Sapaan | "kamu"; nama Pip hanya muncul di judul dan nama kanal | satu kata ganti untuk seluruh seri |
| 6 | Ciri khas Pip | `pipHood` apa adanya | rig Pip berasal dari kit sumber terbuka yang boleh dipakai siapa pun; satu detail kostum buatanmu sendiri membuat Pip-mu dikenali |
| 7 | Nama seri | belum dicek | saya belum mencari "PIP Penasaran" di YouTube, TikTok atau Instagram |

## 10. Langkah berikutnya

1. Jawab bagian 9, atau bilang "pakai bawaan".
2. Pilih 2 ide untuk Minggu 0. Usul saya: **B1 Belum 5 menit** dan **A1 Kantuk dimatikan**.
3. Saya riset sumbernya, isi ledger fakta, lalu tulis naskahnya.

# Brief semua cerita Pip yang belum rilis

Disusun 10 Desember 2026 dari `riset/daftar-cerita-pip.md`. Satu brief untuk setiap cerita yang belum rilis (episode yang sudah ada: `rewind`, `copy-paste`, `freeze-time`). Format brief mengikuti template di `.claude/skills/create-animation/references/story-and-script.md` bagian 1.

**Cara membaca.**
- Setiap naskah sudah dimasukkan ke studio dan diperiksa `slopcheck.py`: semuanya bersih (tanpa FAIL atau WARN). Naskah di file ini sama persis dengan yang diperiksa. Masih perlu dibaca keras-keras oleh manusia.
- **Detik dan durasi adalah perkiraan** dari `voice_local.py --estimate` (2,6 kata per detik, tanpa jeda antarkalimat), ditambah 0,9 detik ekor. Suara asli dengan tempo `story` biasanya lebih panjang beberapa detik. Setelah suara dibuat, `plan.py` menghitung ulang semuanya dari kata-kata.
- **Hitungan** di buku fakta ditandai terpisah dari fakta. Fakta berasal dari sumber; hitungan adalah perkalian kita.
- Daftar shot belum dibuat untuk cerita 2-10: daftar shot dipotong di atas kata-kata suara asli, jadi dibuat setelah suara (contohnya: `produksi/dengar-pikiran/shotlist.md`).

**Berlaku untuk semua cerita.**

| | |
|---|---|
| STRUKTUR | A. What-If 7-beat, versi short: tiga demo (egois, berguna, sedikit mengganggu), kartu judul bersuara, turn dengan satu fakta dan "Itu nyata.", beat 5-7 dilipat ke baris terakhir |
| FORMAT / BAHASA | 9:16 1080x1920, Bahasa Indonesia lisan, kata ganti "kamu" |
| PENONTON | 13-25 tahun, penonton Shorts/Reels/TikTok, tanpa latar sains |
| ENGINE | studio Remotion bawaan, gaya dusk stick-figure seri Pip |
| PEMERAN TETAP | Pip (`pipHood`, hero), Mo (sahabat), adik (`sis`, skala 0,7), Ibu (`mom`), pria berjas (`suit`), kucing (`Cat`) |
| SUARA | Google Chirp 3 HD (gratis sampai 1 juta karakter per bulan) atau rekaman sendiri; ElevenLabs sekitar 0,2 kredit per karakter, hanya dengan persetujuan |
| SUBTITLE | subtitle polos satu baris, putih bergaris gelap, di luar zona UI 9:16; satu-satunya teks lain adalah satu tulisan pendek di prop bila naskah menyebutnya |
| SUARA LATAR | klip `library/sfx/` bawaan (gratis); setiap cerita punya satu bunyi kekuatan sendiri; maksimal dua hentakan (`title_boom` di kartu judul, `drone_hit` di akhir) |

## Ringkasan

| # | Cerita | Kartu judul | Kata | Durasi (perkiraan) | Akhir | Biaya produksi | Status |
|---|---|---|---|---|---|---|---|
| 1 | Bisa mendengar pikiran | BAGAIMANA KALAU / BISA DENGAR PIKIRAN? | 47 | 26,8 s | ancaman | sedang | sudah ada shot list (`produksi/dengar-pikiran/`) |
| 2 | Tumbuh 1 cm setiap detik | BAGAIMANA KALAU / TUMBUH 1 CM/DETIK? | 52 | 27,3 s | ancaman | sedang | brief |
| 3 | Mengecil 1 cm setiap detik | BAGAIMANA KALAU / MENGECIL 1 CM/DETIK? | 51 | 27,1 s | ancaman | rendah | brief |
| 4 | Otak 100 kali lebih pintar | BAGAIMANA KALAU / OTAKMU 100X PINTAR? | 51 | 27,4 s | ancaman | rendah | brief |
| 5 | Bisa teleportasi | BAGAIMANA KALAU / BISA TELEPORTASI? | 53 | 27,3 s | pertanyaan | tinggi | brief |
| 6 | Bisa tidak terlihat | BAGAIMANA KALAU / KAMU TIDAK TERLIHAT? | 51 | 27,5 s | ancaman | rendah | brief |
| 7 | Tidak bisa merasakan sakit | BAGAIMANA KALAU / TIDAK BISA SAKIT? | 43 | 24,5 s | pertanyaan | sedang | brief |
| 8 | Ingat semuanya | BAGAIMANA KALAU / KAMU INGAT SEMUANYA? | 51 | 26,7 s | ancaman | rendah | brief |
| 9 | Bisa bicara dengan kucing | BAGAIMANA KALAU / PAHAM BAHASA KUCING? | 49 | 26,7 s | pertanyaan | rendah | brief |
| 10 | Tidak perlu tidur | BAGAIMANA KALAU / TIDAK PERLU TIDUR? | 48 | 25,2 s | pertanyaan | paling rendah | brief |

Urutan produksi yang disarankan: 1, lalu 2 dan 3 sebagai pasangan Part 1 dan Part 2, lalu 4. Cerita 6, 8, 9, 10 murah dan cocok mengisi jadwal; 5 paling mahal karena butuh set baru dan fisikanya paling sulit dijelaskan.

---

## 1. Bisa mendengar pikiran

Brief lengkap, daftar shot 16 shot, rencana suara, dan aset: `produksi/dengar-pikiran/BRIEF.md`. Ringkasannya:

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / BISA DENGAR PIKIRAN? |
| LOGLINE | menguping -> dikuping |
| DURASI | sekitar 26,8 detik (perkiraan), 47 kata, 315 karakter |
| AKHIR | ancaman: "Aku tahu kamu bisa dengar." dan pria berjas di luar jendela kelas |
| HOOK | "Ulanganmu masih kosong." |
| TOKEN | kata "Dengar": diucapkan Pip tiga kali, kembali di akhir dalam pikiran orang lain |
| DETAIL KHAS | cincin amber, sewarna tali hoodie Pip, dari kepala orang ke Pip |

**Naskah**

| Beat | Baris |
|---|---|
| 1 cold open, demo 1 (kecil dan egois) | Ulanganmu masih kosong. Dengar. Pikiran juara kelas: C. |
| 1 cold open, demo 2 (berguna) | Adikmu bilang terserah. Dengar. Martabak. |
| 1 cold open, demo 3 (sedikit menyakitkan) | Mo bilang gambarmu keren. Dengar. Jelek banget. |
| 2 premis (kartu judul bersuara) | Bagaimana kalau kamu bisa mendengar pikiran orang? |
| 4 turn: harga, satu fakta nyata | Satu orang punya lebih dari enam ribu pikiran sehari. Itu nyata. Kelasmu? Tiga puluh orang. |
| 5-7 dilipat: ada yang tahu (ancaman) | Aku tahu kamu bisa dengar. |

**Fakta**: sekitar 6.200 pikiran per orang per hari, perkiraan dari perpindahan pola otak di fMRI (Tseng & Poppenk, *Nature Communications* 2020, DOI 10.1038/s41467-020-17255-9; [Queen's University](https://www.queensu.ca/gazette/stories/discovery-thought-worms-opens-window-mind)). "Lebih dari enam ribu" membulatkan ke arah yang jujur.

---

## 2. Tumbuh 1 cm setiap detik

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / TUMBUH 1 CM/DETIK? |
| LOGLINE | kecil -> terlalu besar |
| DURASI | sekitar 27,3 detik (perkiraan), 52 kata, 335 karakter (ElevenLabs sekitar 67 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | ancaman |
| HOOK (baris 1) | "Toples kue di lemari paling atas." |
| TURN | "Itu nyata." setelah fakta Robert Wadlow, lalu "Kamu melewatinya dalam dua menit." |
| TOKEN | garis tinggi badan di kusen pintu dapur: terlihat di demo 1 setinggi dada Pip, di akhir jauh di bawah lututnya |
| DETAIL KHAS | kusen pintu dengan garis-garis tinggi badan bertanggal tulisan tangan Ibu |
| TATA BAHASA KEKUATAN | kata "Tumbuh"; bunyi regangan rendah yang naik; tampilan: lengan hoodie Pip makin pendek setiap kali |

**Tiga kalimat.**
1. Dengan satu kata, "Tumbuh", Pip bertambah tinggi satu senti setiap detik: toples kue di lemari atas dan layangan adiknya di pohon jadi gampang diambil.
2. Di demo ketiga, tubuhnya tidak mau berhenti. Manusia tertinggi yang pernah tercatat, 2,72 m, sudah butuh penyangga kaki untuk berjalan.
3. Pip melewati tinggi itu dalam dua menit, dan masih terus tumbuh.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Toples kue di lemari paling atas. Tumbuh. | dapur: toples kue di rak teratas, Pip mengucap kata itu, badannya memanjang, lengan hoodie tertarik naik; ia mengambil toples; kusen pintu bergaris tinggi badan di belakangnya | 0,0-3,0 |
| 1 demo 2 (berguna) | Layangan adikmu nyangkut di pohon. Tumbuh. | halaman: adik menunjuk layangan di dahan; Pip tumbuh melewati pagar dan memetiknya | 3,3-6,5 |
| 1 demo 3 (mengganggu) | Bola Mo jatuh ke atap. Tumbuh. Kok tidak berhenti? | atap: Pip meraih bola, tapi kepalanya terus naik melewati tepi atap; wajah Mo mengecil di bawah | 6,8-10,6 |
| 2 premis | Bagaimana kalau kamu tumbuh satu senti setiap detik? | kartu judul bersuara di atap senja; kepala Pip sudah setinggi menara air | 11,1-14,7 |
| 4 turn | Manusia tertinggi yang pernah tercatat, dua koma tujuh meter. Dia butuh penyangga kaki. Itu nyata. | layar sains: siluet manusia 2,72 m dengan penyangga besi di kaki, di samping garis tinggi Pip yang terus naik melewatinya | 15,2-22,6 |
| 5-7 dilipat | Kamu melewatinya dalam dua menit. Masih tumbuh. | kusen pintu dapur dengan garis tinggi badan, kini setinggi mata kaki Pip; atap rumah terangkat oleh punggungnya | 22,9-26,4 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Manusia tertinggi yang pernah tercatat, dua koma tujuh meter. Dia butuh penyangga kaki." | Robert Wadlow, 2,72 m (diukur 27 Juni 1940); memakai penyangga kaki dan tongkat; meninggal di usia 22 karena lecet terinfeksi akibat penyangga besi. [Guinness World Records](https://guinnessworldrecords.com/records/hall-of-fame/robert-wadlow-tallest-man-ever), diambil 10 Desember 2026. "Dua koma tujuh" membulatkan 2,72 ke bawah dan ukurannya tetap. |
| "Kamu melewatinya dalam dua menit." | Hitungan: Pip mulai dari 150 cm (asumsi cerita); 272 - 150 = 122 cm, pada 1 cm per detik = 122 detik, sekitar dua menit. |

**Pemeran**: Pip, adik, Mo. **Tempat**: `Kitchen`, `Rooftop`, `Schematic`; halaman rumah (baru).

**Perlu dibuat sebelum storyboard**: set halaman dengan pagar dan pohon; prop layangan, toples kue, bola, kusen pintu bergaris; animasi skala rig yang terus naik (rig sudah punya `scale`).

**Suara**: ambience dapur lalu angin atap; bunyi kekuatan dibuat gratis dengan memperlambat `power_hum` (ffmpeg); `big_step` untuk satu langkah raksasa di akhir; `title_boom` di kartu judul dan `drone_hit` di baris terakhir.

**Bukti penonton**: "What If You Grew 1cm Every Second?" 1,4 juta views, 2,5x median terbaru ([OutlierKit](https://outlierkit.com/channel/whatifscienceshow)); "What if Earth grew 1cm every second?" 5,1 juta views ([OutlierKit](https://outlierkit.com/channel/xkcd-whatif)).

**Catatan**: Premis sudah dipakai channel lain dengan judul hampir sama: bedakan lewat aturan (demo ketiga tidak bisa dihentikan) dan turn Wadlow. Kematian Wadlow cukup disebut di ledger dan deskripsi, tidak diadegankan.

---

## 3. Mengecil 1 cm setiap detik

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / MENGECIL 1 CM/DETIK? |
| LOGLINE | aman -> diburu |
| DURASI | sekitar 27,1 detik (perkiraan), 51 kata, 335 karakter (ElevenLabs sekitar 67 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | ancaman |
| HOOK (baris 1) | "Uang jajanmu jatuh ke kolong kasur." |
| TURN | "Itu nyata." setelah fakta cerurut etruska, lalu "Mangkuk makan kucing kelihatan enak." |
| TOKEN | sepasang sepatu Pip yang tertinggal kosong di demo 1, kembali di akhir sebagai bayangan raksasa di belakang Pip |
| DETAIL KHAS | dunia dilihat dari sudut lantai: remah roti sebesar batu, benang karpet sebesar rumput |
| TATA BAHASA KEKUATAN | kata "Kecil"; bunyi `power_hum` yang dipercepat (nada naik); tampilan: sepatu tertinggal kosong |

**Tiga kalimat.**
1. Dengan kata "Kecil", Pip menyusut satu senti setiap detik: uang jajan di kolong kasur dan cincin Ibu di belakang kulkas bisa diambil.
2. Mamalia terkecil di dunia harus makan lebih dari berat badannya sendiri setiap hari; Pip yang kini sekecil itu mulai kelaparan.
3. Mangkuk makan kucing terlihat enak, dan kucingnya membuka mata.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Uang jajanmu jatuh ke kolong kasur. Kecil. | kamar: koin menggelinding ke kolong; Pip menyusut, sepatunya tertinggal kosong; ia berjalan masuk dan mengangkat koin seperti perisai | 0,0-3,1 |
| 1 demo 2 (berguna) | Cincin Ibu masuk ke belakang kulkas. Kecil. Ketemu. | dapur: Ibu berlutut di depan kulkas; Pip kecil keluar dari celah sambil mengangkat cincin seperti simpai | 3,4-7,4 |
| 1 demo 3 (mengganggu) | Kecil. Semut di lantai sebesar anjing. | sudut lantai: seekor semut sebesar anjing mengendus Pip; ia mundur pelan | 7,7-10,5 |
| 2 premis | Bagaimana kalau kamu mengecil satu senti setiap detik? | kartu judul bersuara; Pip berdiri di tepi meja yang kini seperti tebing | 10,8-14,6 |
| 4 turn | Mamalia terkecil di dunia harus makan lebih dari berat badannya. Setiap hari. Itu nyata. | Pip duduk di samping remah roti sebesar dirinya; remah itu habis, perutnya masih kempis | 15,1-21,7 |
| 5-7 dilipat | Mangkuk makan kucing kelihatan enak. Kucingmu juga lapar. | Pip memanjat tepi mangkuk makan kucing; di belakangnya satu mata kucing terbuka | 22,0-26,2 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Mamalia terkecil di dunia harus makan lebih dari berat badannya. Setiap hari." | Cerurut etruska: "The shrews must feed up to 25 times per day, with daily consumption of more than their body weight in food." Geyer dkk., *Journal of the American Association for Laboratory Animal Science* 2022 ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8786385)), diambil 10 Desember 2026. Angka internet "1,5 sampai 2 kali berat badan" tidak ada di artikel ini; jangan dipakai. |

**Pemeran**: Pip, Ibu, kucing. **Tempat**: `Bedroom`, `Kitchen` (dari sudut lantai).

**Perlu dibuat sebelum storyboard**: prop koin, cincin, semut besar, remah roti, mangkuk makan kucing; versi sudut-lantai dari kamar dan dapur; `Cat` sudah ada dengan mood `sleep`/`alert`/`peek`.

**Suara**: room tone kamar dan dapur; `power_hum` dipercepat sebagai bunyi kekuatan; `cat_chirp` rendah saat kucing membuka mata; `title_boom` dan `drone_hit`.

**Bukti penonton**: "What If You Shrunk 1cm Every Second?" 1,1 juta views, 2x median terbaru ([OutlierKit](https://outlierkit.com/channel/whatifscienceshow)).

**Catatan**: Cocok sebagai Part 2 dari cerita 2 ("tombolnya terbalik"). Kucing di akhir lucu-menegangkan, bukan sadis: tidak ada adegan diserang.

---

## 4. Otak 100 kali lebih pintar

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / OTAKMU 100X PINTAR? |
| LOGLINE | lambat -> kepanasan |
| DURASI | sekitar 27,4 detik (perkiraan), 51 kata, 336 karakter (ElevenLabs sekitar 67 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | ancaman |
| HOOK (baris 1) | "Soal fisika ini butuh satu jam." |
| TURN | "Itu nyata." setelah fakta 2% dan seperlima, lalu "Sekarang kerjanya seratus kali lipat." |
| TOKEN | uap rice cooker di demo 2, kembali sebagai uap dari tudung hoodie Pip di akhir |
| DETAIL KHAS | piring nasi makan malam: seperlimanya bergeser ke arah kepala Pip saat fakta disebut |
| TATA BAHASA KEKUATAN | kata "Pikir"; bunyi `counter_tick` yang dipercepat; tampilan: mata Pip berkedip cepat ke kiri-kanan seperti membaca |

**Tiga kalimat.**
1. Dengan kata "Pikir", otak Pip bekerja seratus kali lebih keras: soal fisika selesai sedetik, rice cooker Ibu hidup lagi.
2. Otak cuma 2% berat badan tapi memakai seperlima energi tubuh; sekarang kerjanya dilipatgandakan seratus.
3. Kepala Pip mulai mengepul seperti rice cooker tadi.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Soal fisika ini butuh satu jam. Pikir. Satu detik. | kelas: papan penuh soal; mata Pip bergerak cepat; papan langsung terisi jawaban (prop `solved`) | 0,0-3,8 |
| 1 demo 2 (berguna) | Rice cooker Ibu mati. Pikir. Nyala lagi. | dapur: Pip membuka dasar rice cooker, tangannya kabur sebentar; lampunya menyala dan uap naik | 4,1-7,3 |
| 1 demo 3 (mengganggu) | Pikir. Kamu tahu kalimat adikmu sebelum dia bicara. | adik membuka mulut, Pip mengucapkan kata yang sama setengah detik lebih dulu; adik cemberut | 7,6-11,4 |
| 2 premis | Bagaimana kalau otakmu seratus kali lebih pintar? | kartu judul bersuara di atap senja | 11,7-15,1 |
| 4 turn | Otakmu cuma dua persen berat badan. Tapi memakai seperlima energimu. Itu nyata. | makan malam: piring nasi Pip, seperlimanya bergeser pelan ke arah kepalanya | 15,6-21,5 |
| 5-7 dilipat | Sekarang kerjanya seratus kali lipat. Kepalamu mulai mengepul. | Ibu meletakkan piring demi piring di depan Pip; uap naik dari tudung hoodie-nya, bentuknya sama dengan uap rice cooker | 21,8-26,5 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Otakmu cuma dua persen berat badan. Tapi memakai seperlima energimu." | Otak 2% berat badan dan 20% metabolisme saat istirahat ([Harvard BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=108621), dari Kety 1957 dan Sokoloff 1960), diambil 10 Desember 2026. 20% = seperlima. "Energimu" berarti energi tubuh saat istirahat. |
| "Sekarang kerjanya seratus kali lipat." | Aturan premis, bukan fakta. Jangan sebut watt di naskah: 100 x 20 W = 2.000 W hanya hitungan kasar, otak tidak bekerja sesederhana itu. |

**Pemeran**: Pip, Ibu, adik. **Tempat**: `Classroom` (prop `solved`), `Kitchen`, `Rooftop`.

**Perlu dibuat sebelum storyboard**: prop rice cooker, piring nasi, tumpukan piring; uap dari tudung hoodie. Hampir semua set sudah ada.

**Suara**: dengung kelas, room tone dapur; `counter_tick` dipercepat sebagai bunyi kekuatan; desis uap (dibuat dari noise dengan ffmpeg); `title_boom` dan `drone_hit`.

**Bukti penonton**: "What If You Had 10,000 IQ?" 445 ribu views, 158,9x median channel ([OutlierKit](https://outlierkit.com/channel/whatiflevels)).

**Catatan**: Jangan pakai "IQ 10.000" (angka IQ relatif terhadap populasi, 10.000 tidak berarti). Hindari gambar stok untuk kecerdasan (`anti-slop.md` bagian 4): fakta 2% dan seperlima diperagakan dengan piring nasi. "Rice cooker" dibiarkan sebagai kata serapan karena begitulah orang menyebutnya.

---

## 5. Bisa teleportasi

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / BISA TELEPORTASI? |
| LOGLINE | terlambat -> terlempar |
| DURASI | sekitar 27,3 detik (perkiraan), 53 kata, 340 karakter (ElevenLabs sekitar 68 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | pertanyaan |
| HOOK (baris 1) | "Bel masuk tinggal lima detik." |
| TURN | "Itu nyata." setelah kecepatan putar Bumi, lalu "Di sisi lain Bumi, tanahnya bergerak ke arah sebaliknya." |
| TOKEN | bola dunia di meja belajar Pip: diputar iseng di demo 1, di akhir jarinya menempel di Kolombia |
| DETAIL KHAS | bola dunia kecil di meja dengan dua panah kapur yang berlawanan arah |
| TATA BAHASA KEKUATAN | kata "Pindah"; bunyi `pop`; tampilan: siluet Pip tertinggal sekejap sebelum hilang |

**Tiga kalimat.**
1. Dengan kata "Pindah", Pip muncul di mana pun ia mau: ke kelas tepat waktu dan mengantar bekal adiknya.
2. Bumi berputar lebih dari 1.600 km per jam, dan di sisi lain Bumi tanahnya bergerak ke arah sebaliknya.
3. Kalau Pip pindah ke Kolombia, ia mendarat lebih dari 3.000 km per jam. Jarinya sudah di atas bola dunia.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Bel masuk tinggal lima detik. Pindah. | kamar: weker berbunyi, Pip masih di kasur memutar bola dunia di meja; pop, ia duduk di bangku kelas dengan piyama | 0,0-2,8 |
| 1 demo 2 (berguna) | Bekal adikmu ketinggalan. Pindah. | kotak bekal di meja dapur; pop, Pip muncul di samping bangku adiknya dan menyerahkannya | 3,1-5,6 |
| 1 demo 3 (mengganggu) | Pindah. Ini kamar mandi Mo. | kamar mandi beruap; Mo di balik tirai mandi menjerit; Pip menutup mata | 5,9-7,9 |
| 2 premis | Bagaimana kalau kamu bisa teleportasi? | kartu judul bersuara di atap senja | 8,2-10,9 |
| 4 turn | Bumi berputar lebih dari seribu enam ratus kilometer per jam. Itu nyata. | bola dunia di meja Pip diputar pelan oleh jarinya; stiker kecil di Jakarta ikut terbawa | 11,4-16,6 |
| 4 turn, lanjutan | Di sisi lain Bumi, tanahnya bergerak ke arah sebaliknya. | Pip menggambar dua panah kapur di sisi bola dunia yang berseberangan, menunjuk arah berlawanan | 16,9-20,9 |
| 5-7 dilipat | Kamu mendarat lebih dari tiga ribu kilometer per jam. Masih mau pindah? | jari Pip menempel di Kolombia pada bola dunia meja, gemetar | 21,2-26,4 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Bumi berputar lebih dari seribu enam ratus kilometer per jam." | Di khatulistiwa sekitar 1.670 km/jam: keliling 40.075 km dibagi 23,93 jam ([Sky at Night Magazine](https://www.skyatnightmagazine.com/space-science/how-fast-does-earth-spin), [Universe Today](https://www.universetoday.com/26623/how-fast-does-the-earth-rotate/)), diambil 10 Desember 2026. Di Jakarta (6,2° LS): 1.670 x cos 6,2° = sekitar 1.660 km/jam, tetap "lebih dari seribu enam ratus". |
| "Di sisi lain Bumi, tanahnya bergerak ke arah sebaliknya." | Titik yang tepat berseberangan dengan Jakarta ada di 6,2° LU, 73,2° BB (Kolombia). Kedua titik bergerak ke timur, tapi karena berseberangan, arahnya berlawanan jika dilihat dari luar Bumi. |
| "Kamu mendarat lebih dari tiga ribu kilometer per jam." | Hitungan dari aturan premis (gerakanmu ikut terbawa, sesuai kekekalan momentum): 1.660 + 1.660 = sekitar 3.320 km/jam relatif terhadap tanah di Kolombia. Bukan fakta terukur; di deskripsi tulis sebagai hitungan. |

**Pemeran**: Pip, adik, Mo. **Tempat**: `Bedroom`, `Classroom`, `Kitchen`; kamar mandi (baru).

**Perlu dibuat sebelum storyboard**: set kamar mandi dengan tirai; prop bola dunia meja, kotak bekal, weker (`AlarmClock` sudah ada).

**Suara**: weker, dengung kelas, room tone; `pop` sebagai bunyi kekuatan; air pancuran di kamar mandi (dibuat dari noise); `title_boom` dan `drone_hit`.

**Bukti penonton**: Tidak ada data langsung. Premis tetangga "What if Earth suddenly stopped spinning?" 3,2 juta views ([OutlierKit](https://outlierkit.com/channel/xkcd-whatif)).

**Catatan**: Fisikanya paling sulit dipahami dalam 20 detik: uji naskah ke satu orang awam sebelum produksi. Tirai kamar mandi menutup Mo sepenuhnya.

---

## 6. Bisa tidak terlihat

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / KAMU TIDAK TERLIHAT? |
| LOGLINE | tak terlihat -> tak bisa melihat |
| DURASI | sekitar 27,5 detik (perkiraan), 51 kata, 337 karakter (ElevenLabs sekitar 67 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | ancaman |
| HOOK (baris 1) | "Kue terakhir di piring adikmu." |
| TURN | "Hilang. Sampai ke matamu." lalu fakta tentang cahaya dan "Itu nyata." |
| TOKEN | dua mata melayang: lucu di demo 1, memalukan di demo 3, dan hilangnya membuat Pip buta di akhir |
| DETAIL KHAS | dua mata putih melayang tanpa kepala |
| TATA BAHASA KEKUATAN | kata "Hilang"; bunyi `power_down`; tampilan: tubuh memudar dari kaki ke atas, mata terakhir |

**Tiga kalimat.**
1. Dengan kata "Hilang", tubuh Pip tembus pandang, kecuali matanya: kue adiknya dan bola Mo yang disita bisa diambil diam-diam.
2. Mo melihat dua mata melayang, jadi Pip menghilangkan matanya juga. Untuk melihat, mata harus menangkap cahaya; mata tembus pandang tidak bisa.
3. Semuanya gelap, lalu ada langkah mendekat.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Kue terakhir di piring adikmu. Hilang. | dapur: satu kue di piring adik; Pip memudar, kue terangkat dan melayang pergi | 0,0-2,8 |
| 1 demo 1, lanjutan | Tinggal matamu yang kelihatan. | close-up: dua mata melayang di atas meja dapur; adik menatap, mulutnya penuh tanya | 3,1-5,3 |
| 1 demo 2 (berguna) | Bola Mo disita di ruang guru. Hilang. | dua mata melayang melewati meja guru; bola mengambang keluar pintu | 5,6-8,3 |
| 1 demo 3 (mengganggu) | Mo menatap dua mata yang melayang. | Mo membeku, menatap dua mata di depannya; canggung | 8,6-10,9 |
| 2 premis | Bagaimana kalau kamu tidak terlihat? | kartu judul bersuara di atap senja; angin menggerakkan tali hoodie yang tidak kelihatan pemiliknya | 11,2-13,8 |
| 4 turn | Hilang. Sampai ke matamu. Untuk melihat, matamu harus menangkap cahaya. Mata tembus pandang tidak bisa. Itu nyata. | mata Pip memudar; layar sains: cahaya menembus mata bening tanpa berhenti di belakangnya | 14,2-23,2 |
| 5-7 dilipat | Semuanya gelap. Lalu ada langkah mendekat. | layar hitam penuh; hanya suara langkah sepatu yang makin dekat | 23,5-26,6 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Untuk melihat, matamu harus menangkap cahaya. Mata tembus pandang tidak bisa." | Melihat berarti retina menyerap cahaya; tubuh yang benar-benar tembus pandang membiarkannya lewat. Prinsip resiprositas: kalau cahaya tidak bisa keluar dari tempatmu, cahaya juga tidak bisa masuk ([Atlas Obscura](https://atlasobscura.com/articles/the-problem-with-invisibility-is-the-blindness)). Riset jubah tak kasat mata menghadapi masalah yang sama ([Tokyo Tech 2015](https://www.titech.ac.jp/english/news/2015/031895)). Diambil 10 Desember 2026. |

**Pemeran**: Pip, adik, Mo. **Tempat**: `Kitchen`, `Classroom` (dipakai sebagai ruang guru), `Rooftop`, `Schematic`.

**Perlu dibuat sebelum storyboard**: mata melayang (bagian rig yang tetap terlihat saat opacity tubuh 0); bola; meja guru.

**Suara**: room tone, dengung sekolah; `power_down` sebagai bunyi kekuatan; langkah (`step`) yang makin keras di layar hitam; `title_boom` dan `drone_hit`.

**Bukti penonton**: Belum ada data di riset ini.

**Catatan**: Tidak ada angka untuk "Itu nyata."; turn-nya kuat karena logis. Layar hitam di akhir harus tetap bersuara (langkah) supaya tidak dikira video rusak.

---

## 7. Tidak bisa merasakan sakit

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / TIDAK BISA SAKIT? |
| LOGLINE | kebal -> tidak sadar terluka |
| DURASI | sekitar 24,5 detik (perkiraan), 43 kata, 297 karakter (ElevenLabs sekitar 59 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | pertanyaan |
| HOOK (baris 1) | "Hari vaksin di sekolah." |
| TURN | "Itu nyata." setelah fakta kondisi CIP, lalu "Mereka sering terluka tanpa sadar." |
| TOKEN | pergelangan kaki: terkilir di demo 2 tanpa Pip sadari, kembali bengkak di akhir |
| DETAIL KHAS | kaus kaki bergaris Pip yang makin menggembung di pergelangan |
| TATA BAHASA KEKUATAN | kata "Kebal"; bunyi teredam (suara sekitar jadi tumpul); tampilan: ekspresi Pip tetap datar saat semua orang meringis |

**Tiga kalimat.**
1. Dengan kata "Kebal", Pip tidak merasakan sakit: tersenyum saat divaksin dan terus main bola walau kakinya terkilir.
2. Ada orang yang benar-benar lahir tanpa rasa sakit, dan mereka sering terluka tanpa sadar.
3. Ibu menunjuk pergelangan kaki Pip yang bengkak; Pip tidak tahu sejak kapan.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Hari vaksin di sekolah. Kebal. | antrean murid; hanya lengan baju petugas yang masuk bingkai; anak-anak meringis, Pip tersenyum | 0,0-2,3 |
| 1 demo 2 (berguna) | Pergelangan kakimu terkilir. Kebal. Gol. | lapangan: Pip tersandung, bangkit tanpa ekspresi, menendang; bola masuk, tim bersorak | 2,6-5,8 |
| 1 demo 3 (mengganggu) | Kepalamu terbentur pintu lemari. Semua meringis, kecuali kamu. | dapur: pintu lemari menghantam kepala Pip; Ibu dan adik meringis, Pip terus bercerita | 6,1-10,8 |
| 2 premis | Bagaimana kalau kamu tidak bisa merasakan sakit? | kartu judul bersuara di atap senja | 11,1-14,5 |
| 4 turn | Ada orang yang lahir tanpa rasa sakit. Itu nyata. Mereka sering terluka tanpa sadar. | Pip berjalan pulang, langkahnya makin pincang tanpa ia sadari | 14,9-21,2 |
| 5-7 dilipat | Kakimu bengkak. Sejak kapan? | Ibu menunjuk pergelangan kaki Pip, menggembung di balik kaus kaki; Pip menatapnya bingung | 21,5-23,6 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Ada orang yang lahir tanpa rasa sakit. Mereka sering terluka tanpa sadar." | Congenital insensitivity to pain, akibat mutasi gen SCN9A; anak-anak dengan kondisi ini sering menggigit lidah atau jari dan terbakar tanpa sadar, dan cedera berulang sering memperpendek harapan hidup ([MedlinePlus Genetics, NIH](https://medlineplus.gov/genetics/condition/congenital-insensitivity-to-pain)), diambil 10 Desember 2026. Tidak ada angka resmi harapan hidup: jangan sebut angka. |

**Pemeran**: Pip, Ibu, adik; petugas kesehatan hanya lengan. **Tempat**: `Classroom`, `Kitchen`, `Rooftop`; lapangan sekolah (baru).

**Perlu dibuat sebelum storyboard**: set lapangan dengan gawang; lengan petugas; pintu lemari dapur yang bisa membuka; pergelangan kaki bengkak.

**Suara**: dengung sekolah, sorak lapangan (dibuat dari `laugh` yang dipotong atau rekaman sendiri); bunyi kekuatan: suara sekitar diredam dengan low-pass; `title_boom` dan `drone_hit`.

**Bukti penonton**: Belum ada data di riset ini.

**Catatan**: Sensitif: tidak ada jarum suntik close-up, darah, luka bakar, atau aksi yang bisa ditiru anak-anak. Jangan jadikan orang yang hidup dengan kondisi ini lelucon; leluconnya ada di reaksi orang di sekitar Pip.

---

## 8. Ingat semuanya

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / KAMU INGAT SEMUANYA? |
| LOGLINE | pelupa -> tidak bisa lupa |
| DURASI | sekitar 26,7 detik (perkiraan), 51 kata, 329 karakter (ElevenLabs sekitar 66 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | ancaman |
| HOOK (baris 1) | "Ulangan sejarah besok. Kamu belum baca." |
| TURN | "Itu nyata." setelah fakta HSAM, lalu "Kamu juga tidak bisa lupa hari terburukmu." |
| TOKEN | satu tanggal dilingkari merah di kalender kamar: terlihat sekilas di demo 1, diputar ulang di akhir |
| DETAIL KHAS | putar ulang ingatan tampil sebagai pantulan kecil di mata Pip, warnanya sedikit pudar |
| TATA BAHASA KEKUATAN | kata "Ingat"; bunyi kertas dibalik cepat (dibuat); tampilan: pantulan adegan lama di mata Pip |

**Tiga kalimat.**
1. Dengan kata "Ingat", Pip bisa memutar ulang hari mana pun: buku sejarah hafal sekali baca, kunci motor Ibu ketemu.
2. Ia juga ingat persis wajah Mo saat ia menertawakannya di kelas tiga. Baru sekitar enam puluh orang seperti ini yang ditemukan di dunia.
3. Pip juga tidak bisa lupa hari terburuknya, yang dilingkari merah di kalender.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Ulangan sejarah besok. Kamu belum baca. Ingat. | kamar malam: Pip membalik buku sejarah sekali (`OpenBook`), halaman berkibar; kalender di dinding dengan satu tanggal dilingkari merah | 0,0-3,6 |
| 1 demo 2 (berguna) | Kunci motor Ibu hilang. Ingat. Saku jaket, kemarin sore. | pantulan di mata Pip: Ibu memasukkan kunci ke saku jaket; Pip mengambilnya dari jaket di gantungan | 3,9-8,3 |
| 1 demo 3 (mengganggu) | Ingat. Wajah Mo, waktu kamu menertawakannya di kelas tiga. | pantulan: Pip kecil tertawa, Mo kecil menunduk; Mo yang sekarang duduk di sebelah Pip, tidak tahu | 8,6-12,9 |
| 2 premis | Bagaimana kalau kamu ingat semuanya? | kartu judul bersuara di atap senja | 13,2-15,8 |
| 4 turn | Di seluruh dunia, baru sekitar enam puluh orang seperti ini yang ditemukan. Itu nyata. | kota malam dari atap: hanya segelintir jendela yang menyala | 16,2-22,6 |
| 5-7 dilipat | Kamu juga tidak bisa lupa hari terburukmu. | kalender: tanggal yang dilingkari merah; pantulan di mata Pip mulai memutar hari itu sendiri | 22,9-25,8 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Di seluruh dunia, baru sekitar enam puluh orang seperti ini yang ditemukan." | HSAM (memori autobiografis sangat unggul) pertama didokumentasikan pada Jill Price, 2006. Peneliti yang dikutip British Psychological Society (2018): sekitar 60 orang berhasil diidentifikasi; sumber lain menyebut hampir 100 ([BPS](https://bps.org.uk/psychologist/shes-afflicted-these-memories-they-flood-her)), diambil 10 Desember 2026. Angka ini dari 2018 dan bukan hitungan resmi: "sekitar" wajib, tahun ditulis di deskripsi. |

**Pemeran**: Pip, Ibu, Mo (dan versi kecil Pip dan Mo di ingatan). **Tempat**: `Bedroom` (malam, kalender), `Kitchen` (gantungan jaket), `Classroom`, `Rooftop`.

**Perlu dibuat sebelum storyboard**: versi kelas tiga Pip dan Mo (rig yang sama, skala lebih kecil); pantulan adegan di mata; `WallCalendar` dan `OpenBook` sudah ada.

**Suara**: room tone malam; bunyi kekuatan: kertas dibalik cepat (dibuat, bukan bunyi rewind supaya tidak tertukar dengan episode rewind); `title_boom` dan `drone_hit`.

**Bukti penonton**: Belum ada data di riset ini.

**Catatan**: "Hari terburuk" tidak dijelaskan di episode ini; itu bahan Part 2. Adegan kelas tiga cukup ringan (menertawakan), tanpa perundungan berat.

---

## 9. Bisa bicara dengan kucing

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / PAHAM BAHASA KUCING? |
| LOGLINE | majikan -> diawasi |
| DURASI | sekitar 26,7 detik (perkiraan), 49 kata, 327 karakter (ElevenLabs sekitar 65 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | pertanyaan |
| HOOK (baris 1) | "Kucingmu mengeong jam tiga pagi." |
| TURN | "Itu nyata." setelah fakta meongan kucing, lalu "Meongnya untukmu." |
| TOKEN | meongan jam tiga pagi di pembuka, dijawab di akhir oleh kucing tetangga yang menatap lewat jendela |
| DETAIL KHAS | kucing Pip selalu duduk di tempat yang lebih tinggi dari Pip, menatap ke bawah |
| TATA BAHASA KEKUATAN | kata "Meong" diucapkan Pip; bunyi `cat_chirp`; tampilan: telinga kucing berputar ke arah Pip |

**Tiga kalimat.**
1. Dengan kata "Meong", Pip mengerti kucingnya: tempat Ibu menyembunyikan cokelat, dan kompor yang lupa dimatikan adik.
2. Kucing dewasa jarang mengeong ke kucing lain; selama ini meongnya ditujukan ke Pip.
3. Kucing tetangga di jendela juga menatap Pip.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 pembuka | Kucingmu mengeong jam tiga pagi. Meong? | kamar malam: kucing duduk di dada Pip yang tidur; Pip membuka satu mata dan mengeong balik | 0,0-2,9 |
| 1 demo 1 (egois) | Katanya, cokelat Ibu ada di kaleng biskuit. | dapur: Pip membuka kaleng biskuit polos; cokelat di dalamnya; kucing di lemari atas menatap | 3,4-6,5 |
| 1 demo 2 (berguna) | Meong. Katanya, kompor masih menyala. | kucing di meja dapur menatap api biru; Pip memutar kenop sampai mati | 6,8-9,7 |
| 1 demo 3 (mengganggu) | Meong. Dia tahu semua yang kamu lakukan di kamar. | kucing di atas lemari pakaian menatap ke bawah; Pip buru-buru menutup laptop | 10,0-13,5 |
| 2 premis | Bagaimana kalau kamu paham bahasa kucing? | kartu judul bersuara di atap senja; kucing duduk di pagar pembatas di samping Pip | 13,8-16,7 |
| 4 turn | Kucing dewasa jarang mengeong ke kucing lain. Itu nyata. Meongnya untukmu. | dua kucing di pagar saling menatap tanpa suara; lalu kucing Pip menoleh dan mengeong ke Pip | 17,2-22,8 |
| 5-7 dilipat | Lalu kenapa kucing tetangga menatapmu? | jendela kamar: kucing tetangga duduk di luar kaca, menatap Pip lurus | 23,1-25,8 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Kucing dewasa jarang mengeong ke kucing lain. Meongnya untukmu." | Kucing dewasa jarang mengeong ke sesama kucing; meongan ke manusia kemungkinan kelanjutan meongan anak kucing ke induknya ([Discover Magazine](https://www.discovermagazine.com/cats-rarely-meow-at-other-cats-do-they-save-their-voices-for-us-here-s-what-we-know-48602)), diambil 10 Desember 2026. Bukti sedang: peneliti yang dikutip menyebut sebagian besar riset berdasarkan laporan pemilik kucing. Pakai "jarang", jangan "tidak pernah". |

**Pemeran**: Pip, kucing, kucing tetangga (adik hanya disebut). **Tempat**: `Bedroom`, `Kitchen`, `Rooftop`.

**Perlu dibuat sebelum storyboard**: kucing kedua dengan warna bulu berbeda; prop kaleng biskuit polos tanpa merek, kompor dengan api, laptop (`LaptopBack` sudah ada).

**Suara**: room tone malam dan dapur; `cat_chirp` sebagai bunyi kekuatan; desis kompor (dibuat); `title_boom` dan `drone_hit`.

**Bukti penonton**: Belum ada data di riset ini.

**Catatan**: Murah: `Cat` dan sebagian besar set sudah ada. Kaleng biskuit harus polos, jangan mirip kemasan merek terkenal.

---

## 10. Tidak perlu tidur

| | |
|---|---|
| KARTU JUDUL | BAGAIMANA KALAU / TIDAK PERLU TIDUR? |
| LOGLINE | waktu ekstra -> kehilangan ingatan |
| DURASI | sekitar 25,2 detik (perkiraan), 48 kata, 306 karakter (ElevenLabs sekitar 61 kredit; Chirp atau rekaman sendiri gratis) |
| AKHIR | pertanyaan |
| HOOK (baris 1) | "Jam tiga pagi. Game-nya tamat." |
| TURN | "Itu nyata." setelah fakta Randy Gardner, lalu "Hari ketiga." |
| TOKEN | kalender dinding: satu, dua, tiga hari dicoret, terlihat di setiap malam |
| DETAIL KHAS | rumah malam yang sunyi, semua pintu kamar tertutup kecuali kamar Pip |
| TATA BAHASA KEKUATAN | kata "Melek"; bunyi detak jam (`counter_tick`); tampilan: jam weker dan cahaya jendela yang berganti dari hitam ke biru subuh |

**Tiga kalimat.**
1. Dengan kata "Melek", Pip tidak pernah mengantuk: game tamat jam tiga pagi, PR satu kelas selesai sebelum subuh.
2. Seorang remaja pernah bertahan sebelas hari tanpa tidur, dan di hari ketiga ia mulai sulit mengingat.
3. Hari ketiga, adiknya menyapa, dan Pip ragu siapa namanya.

**Naskah.** Hasil `slopcheck.py`: bersih.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Jam tiga pagi. Melek. Game-nya tamat. | kamar: weker menunjuk jam tiga; Pip di depan layar game, matanya segar; layar menampilkan bendera finis | 0,0-2,5 |
| 1 demo 2 (berguna) | Melek. PR satu kelas selesai sebelum subuh. | meja belajar: tumpukan buku tulis teman-teman (`PaperStack`), jendela berubah biru subuh | 2,5-6,0 |
| 1 demo 3 (mengganggu) | Melek. Rumah sunyi. Cuma kamu dan detak jam. | wide rumah gelap: semua pintu tertutup, Pip sendirian di dapur, jam dinding berdetak | 6,0-9,9 |
| 2 premis | Bagaimana kalau kamu tidak perlu tidur? | kartu judul bersuara di atap, langit malam | 9,9-12,7 |
| 4 turn | Seorang remaja pernah bertahan sebelas hari tanpa tidur. Hari ketiga, dia mulai sulit mengingat. Itu nyata. | kalender dinding: satu, dua, tiga hari dicoret satu per satu | 12,8-21,2 |
| 5-7 dilipat | Hari ketiga. Siapa nama adikmu? | adik menyapa dari pintu; mulut Pip terbuka, tidak ada kata yang keluar | 21,3-23,8 |

**Buku fakta.**

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Seorang remaja pernah bertahan sebelas hari tanpa tidur. Hari ketiga, dia mulai sulit mengingat." | Randy Gardner, 17 tahun, 1964: 11 hari 24 menit tanpa tidur; di hari ketiga ia mual dan sulit mengingat ([NPR, 2024](https://www.npr.org/2024/01/28/1227217274/sleep-deprivation-record)), diambil 10 Desember 2026. Jangan sebut "rekor": rekornya dipecahkan pada 1986, dan Guinness berhenti mencatat rekor ini karena berbahaya. |
| "Hari ketiga. Siapa nama adikmu?" | Adegan cerita, bukan klaim: Gardner sulit mengingat, bukan lupa nama keluarga. Jangan sajikan sebagai fakta. |

**Pemeran**: Pip, adik. **Tempat**: `Bedroom` (malam, `AlarmClock`, `WallCalendar` dengan tanggal dicoret), `Kitchen`, `Rooftop`.

**Perlu dibuat sebelum storyboard**: layar game (tanpa teks, hanya bendera finis); hampir semua set dan prop sudah ada, jadi cerita termurah.

**Suara**: room tone malam; `counter_tick` sebagai bunyi kekuatan dan detak jam; musik keluar di demo 3 supaya sunyinya terasa; `title_boom` dan `drone_hit`.

**Bukti penonton**: Lemah: "What If You Were the Only One Who Never Needed Sleep?" 0,4x median channel ([OutlierKit](https://outlierkit.com/channel/whatiflevels)). Twist pribadi di akhir adalah pembedanya.

**Catatan**: Jangan menyiratkan begadang itu aman atau keren. "PR satu kelas" adalah lelucon, bukan ajakan.

---

## Langkah berikutnya untuk setiap cerita

1. Cari judulnya di YouTube; kalau ada episode yang sama persis, ubah aturan atau turn (`story-and-script.md` bagian 9).
2. Baca naskah keras-keras. Buat kerangka episode: `python <engine>/scripts/new_episode.py <slug> --format 9x16 --lang id`, salin naskah dan buku fakta ke `episode.json`, jalankan `slopcheck.py`.
3. Suara: `voice_cloud.py <slug> --samples` untuk memilih suara (gratis), atau rekam sendiri lalu `voice_local.py`. Persetujuan 1 dari 3: sampel suara 8 detik.
4. Daftar shot di atas kata-kata suara asli (`plan.py`), lalu storyboard. Persetujuan 2: storyboard.
5. Animasi, suara latar, master. Persetujuan 3: film final.

Slug yang disarankan: `tumbuh`, `mengecil`, `otak-seratus`, `teleportasi`, `tak-terlihat`, `kebal-sakit`, `ingat-semua`, `bicara-kucing`, `tidak-tidur`.

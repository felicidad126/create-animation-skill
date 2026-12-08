# Ep 2 · Benarkah belum 5 menit itu aman?

Naskah dan ledger fakta, menunggu persetujuan 1. Riset 8 Desember 2026. Data mesin ada di `episode.json`
(`script` dan `science`); berkas ini versi yang enak dibaca.

## Brief

| | |
|---|---|
| Judul | Benarkah belum 5 menit itu aman? (6 kata, hanya di metadata, tanpa kartu judul) |
| Perubahan | "belum lima menit" → "belum juga satu detik" |
| Struktur | B. Hook, masalah, pembalik, akibat, pertanyaan |
| Durasi, bentuk | ±26 detik, 9:16, Bahasa Indonesia |
| Penonton | umum, remaja sampai dewasa muda |
| Akhir | pertanyaan ke penonton |
| Hook | "Semangkamu jatuh ke lantai." (4 kata, ada bendanya) |
| Tiga kalimat | **Awal**: semangkamu jatuh dan kamu memungutnya karena belum lima menit. **Pembalik**: peneliti menguji sampai lima menit penuh, dan sebagian bakteri sudah pindah sebelum satu detik. **Akhir**: hitungan lima menit tidak menyelamatkan semangkanya; sekarang giliran permen. |
| Titik balik | "belum juga satu detik", sekitar detik ke-11 |
| Penanda (token) | jari adik: lima jari di "belum lima menit", tinggal satu jari di "belum juga satu detik", naik satu per satu di "makin lama", lalu dua jari menjepit permen di akhir |
| Pemeran | Pip (`pipHood`), Adik (`sis`, 0,7 skala). Narator menyapa "kamu" |
| Tempat | Dapur (set yang sudah ada), lalu dapur yang sama dalam "mode lab": gelap kebiruan, bakteri tampil sebagai titik-titik bercahaya |
| Ciri khas episode | mode lab. Titik bercahaya itu konvensi gambar, bukan alat sungguhan; tidak ada senter UV di adegan, supaya penonton tidak mengira bakteri bisa dilihat begitu |
| Prop baru | potongan semangka, permen jeli (dua prop sederhana) |
| Suara | rekaman sendiri, lalu `voice_local.py`; subtitle polos |
| Biaya | gratis |

## Naskah

38 kata. Perkiraan bicara 18,7 detik dengan tempo rekaman Beku 5 Detik; film sekitar 26 detik termasuk jeda akting.

| # | Narasi | Gambarnya |
|---|---|---|
| 1 | Semangkamu jatuh ke lantai. | Dari dekat, sudut rendah: potongan semangka basah tergelincir dari tepi piring dan menghantam ubin datar; setetes air semangka terlonjak. |
| 2 | Kamu pungut. Belum lima menit, kan? | Pip langsung menyambarnya dan mengangkatnya ke arah adik. Adik mengacungkan lima jari sambil mengangguk. |
| 3 | Peneliti sudah mengujinya, sampai lima menit penuh. | Lampu dapur padam ke mode lab. Di ubin tampak satu petak titik bercahaya: bakteri yang sengaja ditaruh di lab. |
| 4 | Sebagian bakteri lantai sudah pindah... belum juga satu detik. | Ulangan gerak lambat setinggi lantai: semangka mendarat di petak itu dan langsung terangkat, sisi bawahnya sudah membawa titik bercahaya. Di sudut, adik baru mengacungkan satu jari. |
| 5 | Biasanya, makin lama makin banyak. | Jari adik naik satu per satu; titik di sisi bawah semangka bertambah di setiap jari. |
| (jeda) | | Lampu menyala lagi. Pip memegang semangka sejauh lengan, menatapnya. |
| 6 | Kalau yang jatuh permen, masih kamu pungut? | Adik menjepit sebutir permen jeli dengan dua jari di atas lantai. Kamera tetap pada wajah Pip yang menatap permen itu. |

`slopcheck.py` bersih (tanpa FAIL dan WARN). Uji tukar subjek juga lolos: "belum lima menit" dan "belum juga satu
detik" hanya cocok untuk film ini.

## Ledger fakta

Sumber utama: **Miranda RC, Schaffner DW (2016).** *Longer contact times increase cross-contamination of
Enterobacter aerogenes from surfaces to food.* Applied and Environmental Microbiology 82(21): 6490–6496.
doi:10.1128/AEM.01838-16. Teks lengkap dibaca di https://pmc.ncbi.nlm.nih.gov/articles/PMC5066366/. Rilis Rutgers
University 8 September 2016 juga dibaca:
https://www.rutgers.edu/news/rutgers-researchers-debunk-five-second-rule-eating-food-floor-isnt-safe

**Yang sebenarnya diukur.** Di lab, 1 ml bakteri tak berbahaya (*Enterobacter aerogenes*, yang menempel seperti
*Salmonella*) diteteskan ke petak uji 5×5 cm, sekitar 10 juta sel per petak, lalu dikeringkan 5 jam. Makanan
dijatuhkan dari ketinggian 12,5 cm dan dibiarkan kurang dari 1, 5, 30 atau 300 detik. Yang dihitung adalah persen
bakteri yang pindah ke makanan. Ada 4 makanan (semangka, roti, roti mentega, permen jeli) dan 4 permukaan (baja
tahan karat, ubin keramik, kayu, karpet). Totalnya 2.560 pengukuran. Studi ini tanpa dana hibah.

| Kalimat di film | Kalimat sumber (dikutip persis) | Catatan |
|---|---|---|
| "Peneliti sudah mengujinya, sampai lima menit penuh." | Rilis: "less than one second, five, 30 and 300 seconds" | 300 detik = tepat 5 menit. Semangka dan ubin termasuk yang diuji. |
| "Sebagian bakteri lantai sudah pindah... belum juga satu detik." | Abstrak: "Some transfer takes place "instantaneously," at times of <1 s, disproving the five-second rule." Schaffner: "Bacteria can contaminate instantaneously." | "Bakteri lantai" = bakteri yang ditaruh peneliti di petak uji. Film tidak menyebut seberapa kotor lantai sungguhan, dan tidak bilang kamu akan sakit. |
| "Biasanya, makin lama makin banyak." | Makalah: "Our data clearly show that contact time does influence bacterial transfer, with more bacteria transferred at longer times." Rilis: "longer food contact times usually result in the transfer of more bacteria" | Kata "biasanya" sengaja dipakai. Untuk semangka di salah satu dari dua cara persiapan, lama sentuh tidak memberi beda yang bermakna. |
| (tidak diucapkan) permen di pertanyaan akhir | Abstrak: "the least bacteria transferred to gummy candy (∼0.1 to 62%)"; semangka yang terbanyak "(∼0.2 to 97%)" | Film tidak boleh menyiratkan permen aman: di baja tahan karat selama 300 detik, permen tetap kena 63%. Bahan untuk Bagian 2. |

**Yang disederhanakan.** Film menyebut "bakteri", padahal yang diuji adalah satu jenis bakteri pengganti yang tidak
berbahaya. Film juga tidak menyebut tiga hal: kelembapan makanan dan jenis permukaan ternyata sama atau lebih
menentukan daripada waktu; karpet paling sedikit memindahkan bakteri; dan studinya memakai lantai yang sengaja
dibuat sangat kotor.

**Yang tidak dipakai.** Dawson dkk. 2007 (*Journal of Applied Microbiology*), studi pertama tentang aturan ini,
tidak bisa saya buka (PubMed memblokir pembacaan otomatis). Tidak ada kalimat film yang bergantung padanya.

## Cek keaslian

Topik ini sudah banyak ditulis media Indonesia (Tirto, Liputan6, HelloSehat, Halodoc), tetapi saya tidak menemukan
animasi "belum 5 menit". Ada blog sains anak (Eureka!Lab, Science News Explores) berjudul "Microbes can't count",
jadi kalimat semacam "bakteri tidak menunggu hitungan" sengaja tidak dipakai. Pencarian saya hanya lewat mesin
pencari web, bukan langsung di TikTok atau YouTube. Cek sekilas di dua aplikasi itu sebelum tayang tetap berguna.

## Baris sumber untuk deskripsi (dipakai di langkah paket posting)

> Sumber: Miranda & Schaffner (2016), Applied and Environmental Microbiology 82(21): 6490–6496, Rutgers
> University. Uji lab: 4 makanan, 4 permukaan, kurang dari 1 detik sampai 5 menit, 2.560 pengukuran.

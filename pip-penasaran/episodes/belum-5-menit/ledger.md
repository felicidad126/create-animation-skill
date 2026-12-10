# Ledger perbaikan · Ep 2 Benarkah belum 5 menit itu aman?

## Putaran 0 · cek sendiri (pembuat, bukan kritikus independen)

Storyboard, dua putaran pada gambar ukuran penuh:

| # | Masalah | Perbaikan | Sebelum | Sesudah | Status |
|---|---|---|---|---|---|
| 1 | S1: semangka terlalu kecil, piring di tepi meja terbaca sebagai lampu | piring dihapus, semangka 1,5×, kamera lebih dekat | semangka ±8 % lebar frame | ±30 % | beres |
| 2 | S3/S9: tangan adik dan semangka masuk zona tombol kanan | adik digeser (u 0,61 → 0,57), kamera dibingkai ulang | tangan di 91 % lebar | 80–85 % | beres |
| 3 | S4: garis putus-putus hijau terbaca sebagai grafis layar | diganti selotip lantai pucat | — | — | beres |
| 4 | S7: jari satu adik hampir tak terlihat (blur) | digambar tajam, terpisah dari semangka | — | — | beres |
| 5 | S8: bintik di seluruh lantai seperti langit malam | bintik hanya di petak uji berselotip | — | — | beres |
| 6 | S11: "close-up" masih setengah badan | zoom 4,4 → 6,2, latar di-blur | kepala 30 % tinggi frame | ±45 % | beres |
| 7 | Frame 0 (thumbnail) memotong semangka di tepi atas | kamera mulai di tepi meja lalu ikut turun | semangka terpotong | utuh di 18–32 % tinggi | beres |

Film, empat render:

| # | Masalah | Perbaikan | Sebelum | Sesudah | Status |
|---|---|---|---|---|---|
| 8 | Klik saklar dan bunyi mendarat menumpuk di atas kata | lampu padam di jeda setelah "kan?", mendarat setelah "pindah", semangka mendarat setelah "lantai" | klik 80 ms sebelum "Peneliti" | klik 0,1 s setelah "kan?" | beres |
| 9 | Detak jam di bawah "penuh" hampir sekeras suara | gain 0,22 → 0,12 | -0,5 dB dari suara | tidak ditandai | beres |
| 10 | S4 kilat terang satu frame lalu meredup | lampu padam seperti saklar di frame 4 | pop di frame 136 | tidak ada pop | beres |
| 11 | S4 semangka tergeletak di lantai padahal Pip memegangnya di S3 | semangka tetap di tangan Pip | putus kesinambungan | — | beres |
| 12 | S4 subtitle menutupi petak bercahaya | kamera diturunkan | petak di 67–72 % tinggi | 60–65 % | beres |
| 13 | Gambar diam (jendela 0,5 s di bawah 0,5 % perubahan) | gerak hidup di S4, jarum detik tebal + jejak di S5, turun lebih cepat di S6, ayunan di S8/S10, bintik berkedip | 7 jendela, total ±5,7 s | 3 jendela, total ±1,8 s (S4 akhir, S5) | sebagian: jarum detik S5 terus bergerak tapi terlalu tipis untuk pemindai |
| 14 | Audio 0,1 s lebih panjang dari video | dipotong ke panjang video | 21,2 vs 21,1 s | 21,114 vs 21,100 s | beres |

Sisa tanda pemindai yang memang dirancang: benturan semangka (frame 51, 53), potongan ke S7 (341) dan S10 (498),
kedipan Pip (576).

## Putaran 1 · kritikus 1 · file b2f0222d5001d881 · verdict: one more pass

Skor kritikus: Point 3, First second 3, Drawing 3, Style 4, Motion 3, Seams 3, Pacing 4, Sound 4, Specific 3,
Finish 3. Setiap P0 dan P1 dicek dulu oleh pembuat sebelum diperbaiki.

| # | Masalah (waktu) | Cek | Perbaikan | Status |
|---|---|---|---|---|
| 1 | P0 · Jam di S5 menunjukkan ±30 menit, bukan 5 (6,80–8,87 s) | benar: bug, jarum menit +30 menit | jarum menit +5 menit (30°), jarum detik tetap 5 putaran | diperbaiki, menunggu cek kritikus 2 |
| 2 | P1 · Kilat terang 4 frame sebelum lampu padam; tangan adik hilang, lengan Pip melompat (f136–139) | benar | S4 langsung gelap dari frame 0; pose Pip dan adik melanjutkan akhir S3 lalu turun pelan | diperbaiki, menunggu cek |
| 3 | P1 · Lengan adik di S3 berayun ke belakang kepala, lalu tangan berlengan teal muncul tak tersambung; jempol terpisah (f98–106) | benar | satu angkatan lengan yang bersih; tangan tanpa lengan teal menempel di ujung lengan rig dan berputar mengikutinya; jempol tumbuh dari telapak | diperbaiki, menunggu cek |
| 4 | P1 · Semangka di S6 melambat sampai diam sebelum menyentuh lantai; bunyi mendarat 6–9 frame terlambat; jejak bintik seperti lolipop | benar | jatuh makin cepat sampai menyentuh lantai di frame 64, tepat dengan bunyinya; jejak diganti titik pudar; selotip petak dari S4 ikut digambar | diperbaiki, menunggu cek |
| 5 | P1 · Permen di S10 tidak pernah jatuh; berbentuk hati tanpa garis tepi | benar | permen jeli beruang bergaris tepi, dilepas di "permen", jatuh dan memantul di jeda setelahnya dengan bunyi ketuk | diperbaiki, menunggu cek |
| 6 | P1 · Wajah akhir berganti dalam 1 frame ke wajah netral; frame terakhir tidak bertanya | benar: bug kedipan ditimpa | tetap ragu, mendongak menatap penonton dengan kepala miring, tanpa ganti ekspresi | diperbaiki, menunggu cek |
| 7 | P2 · Adik hilang di S9; semangka tampak diletakkan | benar | adik di samping Pip, mundur kaget; semangka diangkat lebih tinggi | diperbaiki |
| 8 | P2 · Detak jam di bawah kalimat kunci | benar | gain 0,12 → 0,07 | diperbaiki |
| 9 | P2 · Audio turun 110 ms sebelum klik pertama | benar | klik di frame pertama S4, suara dapur dipotong 2 frame sesudahnya | diperbaiki |
| 10 | P2 · Subtitle tepat di garis 75 %; "Semangkamu jatuh ke / lantai."; "makin banyak." menggantung di jeda | benar | posisi 71 %, maksimal 28 huruf; engine: subtitle hilang kalau jeda lebih dari tahan + 0,4 s (juga di `.srt`) | diperbaiki |
| 11 | P2 · Kalimat terakhir 6 dB lebih pelan | benar (rekaman) | kalimat terakhir dinaikkan 4 dB | diperbaiki |
| 12 | P2 · Ekor klik saklar ±250 ms | itu peluruhan alami klip | dipotong 6 frame setelah klik | diperbaiki |
| 13 | P2 · Tetesan jus membeku 3 frame sebelum potongan | benar | tetesan selesai dalam 8 frame | diperbaiki |
| 14 | P2 · Akhir audio tanpa fade (sambungan loop) | benar | fade 0,4 s di akhir saat pemotongan | diperbaiki |
| 15 | Default: cahaya tepi oranye + vignette, satu tetes keringat, sisipan jam | — | dipertahankan: tampilan seri; satu-satunya tanda reaksi; jam memang ada di dinding dapur | tidak diubah |

## Putaran 2 · kritikus 2 · file 1dff9a14f02c3f91 · verdict: one more pass

Skor kritikus: Point 4, First second 3, Drawing 3, Style 4, Motion 3, Seams 3, Pacing 3, Sound 4, Specific 4,
Finish 3. Cek ulang daftar putaran 1: jam **beres** (jarum menit +29,5° ≈ 4,9 menit); semangka S6 **beres**; permen
**beres**; subtitle, kalimat terakhir, tetesan jus, fade akhir **beres**; kilat terang sebelum lampu padam
**sebagian**; lengan adik di S3 **sebagian**; akhir film **sebagian**; adik di S9 **sebagian**.

| # | Masalah (waktu) | Cek pembuat | Perbaikan | Status |
|---|---|---|---|---|
| 1 | Kerasnya suara -17 LUFS (P2) | **salah**: ebur128 dan loudnorm sama-sama -14,0 LUFS, -1,4 dBTP | tidak ada | dibantah |
| 2 | Lengan adik berayun 150° dalam 4 frame, tangan duduk di atas kepala tanpa lengan (f97–135); kepalan di sanggul saat potongan ke S4 | benar: lengan lurus ke atas tersembunyi di balik kepala | lengan naik ke samping dengan antisipasi (a 140, b 22), tangan menempel di ujungnya; S4 mulai dari pose yang sama | diperbaiki |
| 3 | Adik di S9 di zona tombol kanan, wajah terpotong; tetes keringat kedua | benar | kamera digeser; adik pakai wajah cemas (tanpa keringat) | diperbaiki |
| 4 | Subtitle panjang masuk zona tombol kanan (sampai x 981) | benar | opsi engine baru `x` (pusat horizontal); film ini 0,45 dan ukuran 58 px | diperbaiki |
| 5 | "sudah pindah" terucap saat semangka masih di udara; melayang 2,2 s | benar sebagian: "pindah" sebenarnya 10,56–10,94 s | semangka diam lalu jatuh selama "sudah pindah", menyentuh lantai saat kata selesai (bunyi tetap di jeda) | diperbaiki |
| 6 | "Biasanya," cuma 0,6 s dan diganti saat masih diucapkan | benar: whisper menaruh "makin" 0,28 s terlalu awal (energi suara: "Biasanya," 13,06–13,82, "makin" 13,94) | timing kata dibetulkan manual; hitungan jari S8 dipindah ke kata yang benar | diperbaiki |
| 7 | Celah sunyi 20–30 ms sebelum klik kedua | benar: musik gelap habis sebelum musik terang masuk | keduanya bersilang; suara dapur kembali di frame pertama S9 | diperbaiki |
| 8 | Akhir film hanya wajah diam 1,7 s, tidak bertanya | benar | medium close-up: Pip menatap penonton lalu mengangkat bahu dengan telapak terbuka | diperbaiki |
| 9 | Detak jam masih terdengar di bawah kalimat 3 | benar | gain 0,07 → 0,05 | diperbaiki |
| 10 | Jari satu masuk lurus; semangka S4 tampak diletakkan di meja | benar | jari masuk melengkung; semangka tetap di udara | diperbaiki |
| 11 | Jam S5 dan awal S6 lambat | sebagian | dorongan kamera S5 lebih kuat (1,0 → 1,36); S6 kini bergerak saat jatuh | diperbaiki |
| 12 | S8: semangka yang sudah diangkat tergeletak lagi di petak | pilihan cerita: S8 memperagakan "kalau dibiarkan lebih lama" | tidak diubah | tidak diubah |
| 13 | Jarum jam (jam) diam | benar, tak terlihat penonton | tidak diubah | tidak diubah |

## Putaran 3 · kritikus 3 · file eec73959e96d0ab6 · verdict: one more pass (putaran terakhir)

Skor kritikus: Point 4, First second 3, Drawing 4, Style 4, Motion 3, Seams 3, Pacing 4, Sound 4, Specific 4,
Finish 3. Cek ulang daftar putaran 2: S9, subtitle, "Biasanya," dan hitungan jari, celah audio **beres**; lengan adik,
semangka melayang, akhir film **sebagian**; detak jam dan jari satu **masih ada**. Tidak ada P0.

Sesuai skill, putaran kritikus berhenti di sini. Perbaikan di bawah dibuat **sesudah** putaran 3 dan hanya dicek oleh
pembuat (frame dan pengukuran), **tidak** oleh kritikus independen.

| # | Masalah (waktu) | Cek pembuat | Perbaikan | Status |
|---|---|---|---|---|
| 1 | P1 · Lima jari adik di bawah kolom tombol kanan (3,47–4,53 s); terbaca seperti melambai | benar: tangan yang jauh dari kamera, x 925–1005 | adik mengangkat tangan yang dekat kamera (kiri), di antara dia dan Pip; jempol menyatu dengan telapak | diperbaiki, cek sendiri |
| 2 | Tangan jadi kepalan di sanggul saat potongan ke S4 | benar | S4 mulai dari pose tangan kiri yang sama | diperbaiki, cek sendiri |
| 3 | Detak jam masih di bawah kalimat 3 | benar | detak dimulai 12 frame setelah "penuh", di jeda | diperbaiki |
| 4 | Semangka S1 berganti bentuk dalam 1 frame saat mendarat | benar | pipih dan berputar bertahap selama jatuh | diperbaiki, cek sendiri |
| 5 | Kamera S6 naik sehingga semangka yang jatuh tampak naik | benar | kamera tidak naik-turun lagi | diperbaiki |
| 6 | Jepitan tidak membuka saat permen dilepas | benar | jari membuka saat dilepas | diperbaiki, cek sendiri |
| 7 | Di mode lab Pip seolah menyuapi adik | benar | Pip menurunkan semangka ke sisinya | diperbaiki, cek sendiri |
| 8 | Lengan teal di shot dekat, lengan navy di rig | benar | lengan di shot dekat jadi navy | diperbaiki |
| 9 | Angkat bahu tanpa antisipasi; tangan kanan di zona tombol | benar | bahu turun dulu, terbuka dalam 9 frame; kamera digeser | diperbaiki, cek sendiri |
| 10 | Ketukan permen sekeras "plak" semangka | benar | gain 0,35 → 0,2 | diperbaiki |
| 11 | Satu jari saat "belum juga satu detik" bisa dibaca sebagai detik | pilihan: penanda jari adik (lima, satu, naik lagi) | tidak diubah | dibiarkan, disebut ke pemilik |
| 12 | Mix dual-mono; akhir memudar ke hening | pilihan: aman untuk speaker HP; akhir yang "bernapas" | tidak diubah | dibiarkan |
| 13 | Detik pertama: semangka di tepi meja tanpa wajah, jatuh mulai 1,2 s | sebagian benar | tidak diubah | dibiarkan, disebut ke pemilik |

## Putaran 4 · kritikus 4 (atas permintaan pemilik) · file 53fa75141920aa66 · verdict: one more pass

Pemilik meminta perbaikan pasca-putaran 3 dicek kritikus independen. Skor: Point 4, First second 3, Drawing 3,
Style 4, Motion 3, Seams 3, Pacing 4, Sound 4, Specific 4, Finish 3. Tidak ada P0.

Cek ulang 10 perbaikan pasca-putaran 3: **beres** 5 (pendaratan semangka, detak jam di jeda, jepitan membuka, lengan
navy, ketukan lebih pelan); **sebagian** 4 (lima jari, tangan saat potongan ke S4, kamera S6, angkat bahu);
**hampir masih ada** 1 (Pip menurunkan semangka). Cek pembuat sesudah putaran 3 melewatkan regresi: tangan lima jari
menempel di semangka, dan semangka melintas di wajah adik.

| # | Masalah (waktu) | Cek pembuat | Perbaikan | Status |
|---|---|---|---|---|
| 1 | P1 · Tangan "lima" kecil, jari rapat, menempel di kulit semangka (3,47–4,50 s) | benar (f110, f130) | Pip memegang semangka lebih tinggi di sisinya; tangan adik di samping wajahnya, lebih besar, jari merenggang | diperbaiki, menunggu kritikus 5 |
| 2 | P1 · Semangka melintas di wajah adik saat Pip menurunkannya; lengan adik menjulur ke Pip (4,87–4,97 s) | benar (f145, f148) | di mode lab Pip tetap memegang semangka di atas; adik melipat siku dulu baru menurunkan tangan | diperbaiki, menunggu kritikus 5 |
| 3 | Tangan terbuka jadi kepalan di sanggul saat potongan ke S4 | benar | tangan lima jari tetap terbuka 8 frame pertama S4 | diperbaiki, menunggu kritikus 5 |
| 4 | Semangka S6 naik 39 px sebelum jatuh, walau kamera tak naik-turun | benar: dorongan zoom ke tengah frame mengangkat benda di atas tengah | zoom S6 dibuat tetap | diperbaiki, menunggu kritikus 5 |
| 5 | Lengan angkat bahu melewati tepi frame dan zona tombol | benar | kamera sedikit lebih lebar dan di tengah | diperbaiki, menunggu kritikus 5 |
| 6 | Jari satu masuk lewat zona tombol | benar | naik dari bawah di x 1180 | diperbaiki, menunggu kritikus 5 |
| 7 | Jarum detik kurang kontras | benar | digambar terang (#FF6A50) di atas gelapnya mode lab | diperbaiki, menunggu kritikus 5 |
| 8 | Tangan adik yang menjatuhkan permen sama dengan tangan Pip | benar (efek samping lengan navy) | tangan adik lebih kecil, ikat rambut koral (warna aksennya) di pergelangan | diperbaiki, menunggu kritikus 5 |
| 9 | Subtitle "kan?" muncul sesudah kata diucapkan | **salah**: energi suara menunjukkan "kan?" di 4,28–4,52 s, subtitle muncul 4,20 s | tidak ada | dibantah |
| 10 | S9 dibuka dengan semangka di wajah adik | benar (f460–462) | pose awal sudah tinggi | diperbaiki, menunggu kritikus 5 |

## Putaran 5 · kritikus 5 · file f88ed73b9dd7e9a6 · verdict: ship

Skor kritikus: Point 4, First second 3, Drawing 4, Style 4, Motion 3, Seams 4, Pacing 4, Sound 4, Specific 4,
Finish 3. Tidak ada P0 dan P1.

Cek ulang putaran 4: tangan lima jari **beres** (jarak ke semangka 35–40 px, jari merenggang, terbaca di 360 px);
semangka S6 **beres** (melayang 15 px, tidak naik 39 px lagi); jari satu **beres**; jarum detik **beres** (29° per
frame tetap, tanpa strobo); semangka di wajah adik saat di mode lab **beres**. **Sebagian**: lengan adik saat turun
(tangan berganti jadi kepalan di f144, lalu menjulur ke Pip), angkat bahu (satu frame pose-T, tangan kanan akhir
masih menyentuh garis x 929), tangan adik vs Pip (ikat rambut koral terlalu kecil di layar HP), S9 (semangka
bersinggungan dengan sanggul adik).

Gerbang ship di skill (setiap aspek ≥ 3, Finish 5, rata-rata ≥ 4) **belum terpenuhi**: Finish 3, rata-rata 3,7.
Sisa masalah P2 (terlihat saat dijeda atau kecil):

| # | Masalah (waktu) | Penyebab |
|---|---|---|
| 1 | Tangan adik jadi kepalan setengah ukuran dalam 1 frame, lalu menjulur ke Pip (4,80–4,97 s) | tangan berjari hanya digambar 8 frame pertama S4 |
| 2 | Angkat bahu lewat pose-T satu frame; tangan kanan akhir di x 847–956 (19,5 s sampai akhir) | pose simetris di tengah frame |
| 3 | Semangka bersinggungan dengan sanggul adik; wajah adik sampai x ±965–1000 (15,3–16,5 s) | adik terlalu dekat dan terlalu kanan |
| 4 | Tangan penjatuh permen terbaca "sebuah tangan", belum jelas milik adik (16,5–17,9 s) | ikat rambut koral ±4 px di layar HP |
| 5 | Genggaman Pip pada semangka tak terlihat (3,1–6,8 s) | lengan gelap menyatu dengan hoodie |
| 6 | Subtitle hilang saat angkat bahu, 1,7 s terakhir tanpa teks | aturan subtitle hilang di jeda panjang |
| 7 | Detik pertama: semangka baru jatuh di 1,2 s; ujungnya masuk pita atas 14 % (f34–43) | kamera mulai di tepi meja |

### Perbaikan sisa P2 putaran 5 (atas permintaan pemilik), menunggu kritikus 6

| # | Masalah | Perbaikan |
|---|---|---|
| 1 | Tangan adik berganti kepalan, lalu menjulur ke Pip (f144–149) | adik tetap mengangkat lima jarinya sepanjang mode lab; tangan dinaikkan sedikit agar berjarak dari wajah Pip |
| 2 | Angkat bahu: pose-T satu frame, tangan kanan di garis x 929 | Pip dibingkai di kiri tengah; lengan naik lebih cepat (7 frame, easeOut) |
| 3 | S9: semangka bersinggungan dengan sanggul adik, adik masuk zona tombol | semangka tinggi di sisi Pip; adik bergeser ke kiri; kamera sedikit lebih lebar |
| 4 | Tangan penjatuh permen tak jelas milik adik | ikat rambut koral lebih besar; sanggul adik yang buram mengintip dari sudut; tangan datang dari atas |
| 5 | Genggaman Pip tak terlihat | semangka digambar di belakang Pip, kulitnya di dalam sarung tangannya sendiri (percobaan pertama, lingkaran di atas semangka, terlihat seperti bola mata dan dibuang) |
| 6 | Subtitle hilang saat angkat bahu | opsi engine baru `holdLast`: kalimat terakhir bertahan sampai akhir (juga di `.srt`) |
| 7 | Detik pertama lambat; ujung semangka masuk pita atas | semangka bergeser di tepi meja sejak frame 0, jatuh mulai frame 20; kamera mengikuti dengan easeIn |

## Putaran 6 · kritikus 6 · file 21d9fe7d10e16013 · verdict: ship

Skor kritikus: Point 4, First second 3, Drawing 4, Style 4, Motion 3, Seams 4, Pacing 4, Sound 3, Specific 4,
Finish 4 (rata-rata 3,7). Tidak ada P0 dan P1.

Cek ulang tujuh sisa P2 putaran 5: **beres** 4 (lima jari sepanjang mode lab tanpa ganti kepalan; genggaman Pip
terlihat; subtitle terakhir bertahan sampai akhir; semangka tak masuk pita atas di pembuka); **sebagian** 3 (angkat
bahu: tangan kanan aman, tapi pose-T masih satu frame dan tangan kiri terpotong tepi kiri 2 frame; S9: semangka dan
wajah adik aman, sanggul jauhnya masih di x 962–993; tangan penjatuh permen: ikat koral terbaca sebagai manset oranye,
sanggul di sudut tertutup tombol platform).

Sisa P2 (hanya terlihat saat dijeda), sebagian akibat perbaikan putaran ini:

| # | Masalah (waktu) | Penyebab |
|---|---|---|
| 1 | Lengan adik memanjang dan mendatar sebentar saat mulai mengangkat tangan, lalu tangan "pop" jadi lima jari (3,30–3,47 s) | interpolasi sudut lengan; tangan berjari baru muncul di frame 10 |
| 2 | Ujung jari adik menyentuh kulit semangka di akhir mode lab (6,20–6,77 s) | Pip condong dan tangannya turun, tangan adik tetap |
| 3 | Ujung lengan penjatuh permen kotak, tak tersambung ke tubuh, di depan sanggul yang buram | lengan digambar sebagai persegi |
| 4 | Pose-T satu frame dan tangan kiri terpotong di angkat bahu (19,43–19,47 s) | interpolasi lengan lewat horizontal |
| 5 | Semangka di pembuka tampak melayang di depan tepi meja; geserannya berhenti mendadak di frame 20 | tanpa bayangan kontak; geser linear |
| 6 | Sanggul adik di zona tombol kanan (15,4–16,5 s) | sisa item 3 |
| 7 | Bunyi "plak" dan bunyi mendarat hampir seluruhnya di bawah 200 Hz, lemah di speaker HP | klip pustaka berfrekuensi rendah |
| 8 | Semangka naik 14 px sebelum jatuh di S6 | goyangan melayang |

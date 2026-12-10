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

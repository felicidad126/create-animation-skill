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

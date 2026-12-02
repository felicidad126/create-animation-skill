# Ledger: jangan-telepon

## Catatan orang (verbatim)

> kalau saya cek dari story board, masih butuh penyesuain pada design character, karna tidak konnsisten secara anatomi character

Tindakan: lembar model (`model.tsx`, `out/jangan-telepon/model-sheet.png`) dengan semua pose film pada skala kepala yang sama.
v1 -> v2: lengan/kaki terang bergaris tinta (dulu gelap, hilang di set gelap); tangan insert dibangun dari mitten rig; tali
hoodie menggantung (rig: tanda kemiringan terbalik); pinggul tetap di lantai saat membungkuk; siku IK memakai sisi tetap.

## Round 1 · critic 1 · file 5331ec77 (sha256 prefix) · verdict: one more pass

| # | Problem (time) | Fix | Before | After | Status |
|---|---|---|---|---|---|
| 1 | P0 kaki hilang saat membungkuk (11.8 s, 14.2 s, 27.0 s) | paha, sepatu dan lengan dekat digambar di atas badan (`Sitter`); patch dudukan tanpa garis atas | badan menutup paha pada tilt 32-40 | paha dekat terlihat di S3/S6/S7/S12/S13 (stills) | fixed di stills; cek video v3 |
| 2 | P0 tangan insert beda tokoh/skala (16-26 s) | `InsertHand` = mitten rig pada skala ponsel/komidi putar sebenarnya (S8 k=13.7, S10 k=7.9, S11 k=8.9); dipegang dari bawah | tangan 0.3x lebar ponsel | tangan ~0.58x lebar ponsel, sama dengan S7 | fixed di stills; cek video v3 |
| 3 | P1 kaki menyilang X (4.3 s, 29.0 s) | sudut kaki kiri/kanan sejajar (131/-119, 135/-123; akhir 117/-90, 121/-95) | selisih 12°/16° | selisih 4° | fixed di stills |
| 4 | P1 ponsel muncul di tangan dalam 1 frame (14.6 s) | `HandPhone` sx/sy: diangkat dalam posisi tergeletak (1 x 0.48), lalu diputar tegak | lompatan 7.0 vs ~2 | cek video v3 | open |
| 5 | P1 kepala terpotong tepi kanan S6 (11.8 s) | kamera mengikuti kepala dengan jeda 5 frame | kepala di zona kanan 14% | cek video v3 | open |
| 6 | P1 ekspresi lompat di potongan 13.9 s; senyum terlalu dini (12.9 s, 18.8 s) | ekspresi baru `resolve` (mulut datar) di S6/S7/S9/S12 awal; senyum hanya setelah lampu pohon; kantung mata (`rings`) konsisten sampai lampu menyala | neutral -> tired | resolve -> resolve | fixed di stills |
| 7 | P1 flip ponsel 2 frame, bunyi telat 8 frame (23.3 s) | putaran rata 18 frame yang berakhir tepat di kontak; knock di frame kontak | flip selesai 8 f sebelum bunyi | cek video v3 | open |
| 8 | P1 pembuka terlalu panjang; S5 mengulang S2 | S5 dibuang; film 60 ketukan (32.1 s); aksi pertama 10.7 s (dulu 13.9 s), tolak panggilan 13.1 s (dulu 16.3 s) | 34.3 s | 32.1 s | fixed |
| 10 | P2 komidi putar tak terjangkau dari posisi duduk | dipindah ke dudukan sofa di samping bahu tokoh; insert berlatar dudukan sofa | di meja pojok belakang | di samping bahu | fixed |
| 12 | P2 kedip lampu jalan 1 frame | dua celup 4 frame per ledakan, maks. 2 per detik | 1 frame | 4 frame | fixed |
| 13 | P2 frame terakhir hitam | fade-out dihapus; film berakhir di kamar hangat | hitam | kamar | fixed |
| 14 | P2 tali hoodie di atas tangan | lengan dekat digambar ulang di atas | tali di atas tangan | tangan di atas | fixed di stills |
| 9 | P2 rotasi komidi putar "lompat" 25.4 s | benturan tangan diperkecil (6 -> 3 px); kecepatan sudut kontinu (tak diubah) | 37.6 | cek video v3 | open |

Open after this round: 4, 5, 7, 9 (perlu dicek di video). Rounds used: 1 of 3.

## Round 2 · critic 2 (baru) · file 6a80ce32 (sha256 prefix) · verdict: one more pass

Ronde 1 diperiksa ulang oleh kritikus baru: a (kaki hilang) partly; b (tangan insert) still there; c, e, f, g, i, j, k, l
fixed; d (ponsel muncul di tangan) still there; h (pembuka panjang) partly. P0: tidak ada.

| # | Problem (time) | Fix | Before | After | Status |
|---|---|---|---|---|---|
| 1 | P1 tangan insert: batang tanpa siku dari sudut; rasio tangan:ponsel 0.45-0.5 vs 1.2 di S7 | `InsertHand` dengan bahu di luar frame: lengan rig dua segmen (62/58 x k) dengan siku terlihat, masuk dari arah tubuh; S8 lengan bawah dari bawah frame; ponsel di S7 kini menghadap kamera 0.85 (bukan 0.6) sehingga bentuk 1 : 2.05 sama dengan insert | batang lurus, ponsel ramping 1 : 2.5 | siku terlihat di S10/S11 (f590-663); ponsel S7 1 : 2.05 | fixed di stills; cek video ronde 3 |
| 2 | P1 ponsel muncul di tangan f336->337 | `GrabPhone`: satu lempeng kaku yang sudutnya berpindah dari quad lantai (ikut tangan) ke posisi tegak; digambar di bawah tangan dekat (slot `held` di `Sitter`) | lantai -> tegak dalam 1 frame | f335-352 kontinu | fixed di stills |
| 3 | P1 penolakan tak terlihat f388-395 | panggilan 12 frame dulu; ibu jari menekan tepi kanan-bawah tombol merah; layar "panggilan diakhiri" merah 10 frame dengan tombol tutup besar; baru chat | layar panggilan -> chat kosong | f392 panggilan, f398 tekan, f403 kartu merah | fixed di stills |
| 4 | P2 siku menekuk ke belakang saat meraih saklar f723-728 | target istirahat di lutut lewat `ahead()` (selalu di depan bahu) | "<" di belakang punggung | f724 siku menggantung | fixed di stills |
| 5 | P2 pinggul cakram terpisah; sendi bertumpuk di bawah kepala | `Sitter`: satu kontur dari sudut bawah badan (ikut condong) ke dudukan di lantai; pelukan S6 sedikit lebih terbuka (tilt 28) | dua bentuk | satu bentuk | fixed di stills |
| 6 | P2 kamera S6 tersentak di f277 | kamera pada kurva easeInOut sendiri (t 12-36), setengah gerak kepala | lompat 13 -> 22 | cek video ronde 3 | open |
| 7 | P2 grid tempo seragam | pembuka 4-5-3-4 ketukan (S3 di ketukan 9) | 4-4-4-4 | 4-5-3-4 | fixed |
| 8 | P2 pohon di zona UI kanan saat reveal | S12 pusat 955 zoom 1.45; S2/S13 pusat 925, akhir zoom 1.3 | tepi kanan pohon ~98% | ~90% | fixed di stills |
| 9 | P2 dengung akhir lebih keras dari tengah; -16 LUFS kurang "pelan" | master -18 LUFS; ambience turun 6 dB di 4 s terakhir | -16.3 LUFS | cek file ronde 3 | open |

Open after this round: 6, 9 (cek di video). Rounds used: 2 of 3.

# BRIEF: "Malam Natal, Jangan Telepon"

Animasi pendek yang menafsirkan lagu Bleachers "Merry Christmas, Please Don't Call" (2024) secara visual, untuk
Reels Instagram dan TikTok. Lagu tidak ditanam di video: pengguna menambahkannya dari pustaka musik berlisensi di
aplikasi. Tidak ada lirik di layar.

```
TITLE (<= 6 kata):     Malam Natal, Jangan Telepon
LOGLINE:               terkurung -> lepas (dingin, berputar, berkedip -> hangat, diam, tenang)
STRUCTURE:             F (setup, transformasi, payoff + token yang kembali berubah), tanpa narasi
LENGTH: 32.1 s (15 bar @ 112 BPM, 964 frame @ 30 fps)   SHAPE: 9:16 1080x1920   LANGUAGE: tanpa narasi;
                       satu teks di properti (pesan di ponsel) memakai judul lagu dalam bahasa Inggris
AUDIENCE:              pengguna Reels/TikTok, 16-35, penggemar lagu dan siapa pun yang "lelah" saat liburan
ENDING:                resolve, lalu ruang (kamar yang sama, kini hangat)
HOOK (frame 0):        ponsel menyala, bergetar di lantai gelap, cahaya biru dingin
THREE SENTENCES:
  setup:      Malam Natal, sendirian di lantai apartemen; ponsel terus bergetar, lampu jalan berkedip,
              komidi putar kecil berputar sendiri dan bayangan kudanya mengelilingi dinding.
  transform:  Ia mengangkat kepala, menolak panggilan, mengetik "Merry Christmas. Please don't call.",
              lalu menelungkupkan ponsel dan menghentikan komidi putar dengan satu sentuhan.
  payoff:     Ia menyalakan lampu pohon Natal; kamar yang sama kini hangat, diam, dan tenang.
TURN:                  S6, detik ~9.1-9.6: kepala yang tertunduk di lutut terangkat, napas, mata terbuka (ekspresi tekad, bukan senyum)
TOKEN:                 ponsel: menyala menghadap atas (S1-S9) -> telungkup gelap (S10, S13);
                       komidi putar di dudukan sofa: berputar (S2-S6) -> diam (S11, S13)
CAST (1):              tokoh sendiri: hoodie gelap, tali hoodie mustard, lengan/kaki terang bergaris tinta (model sheet v2);
                       kantung mata sampai lampu pohon menyala; tidak ada tokoh lain di layar
SETTINGS:              satu apartemen kecil malam hari: sofa (komidi putar di dudukannya), jendela bersalju dengan
                       lampu jalan, pohon Natal di sudut, karpet, kabel + saklar lampu pohon di lantai
SCRIPT (gambar per baris): lihat "shots" di episode.json
FACTS:                 tidak ada angka/klaim di layar
VOICE:                 tidak ada (diam)         CAPTIONS: tidak ada (tidak ada narasi; lirik tidak ditulis)
SOUND:                 dua versi: (1) tanpa audio, untuk menambah lagu di aplikasi; (2) suara diegetik pelan
                       (ruang, angin, getar ponsel, ketikan, klik saklar) yang bisa dikecilkan di bawah lagu
COST:                  gratis (semua dibuat dengan kode, efek dari pustaka bawaan + sintesis ffmpeg)
ENGINE:                Remotion studio bawaan, set baru "flat" (apartemen malam Natal)
PACE:                  potongan di grid ketukan 112 BPM (setiap 2-10 ketukan), 22 potongan/menit (film cerita, lagu mid-tempo);
                       S5 (wide kedua) dibuang setelah review ronde 1: aksi pertama di 10.7 s, tolak panggilan 13.1 s
```

## Kartu gerak (hand of moves)

- Pembuka: mulai di tengah gerak (ponsel bergetar di frame 0). Kept.
- Seam: cut on beat (workhorse); "token carries" (ponsel/komidi putar muncul lintas shot). Kept.
- Kamera: slow push di tiap shot; satu pull-back reveal di akhir (CU wajah -> wide kamar yang berubah). Kept.
- Reveal: by light (lampu pohon menyala dari bawah ke atas). Kept.
- Penutup: kembali ke komposisi S2, kini dimengerti (dingin -> hangat); berakhir di kamar, tanpa fade hitam. Adapted.
- Akting: anticipate sebelum meraih ponsel; settle saat komidi putar berhenti. Kept.
- Dibuang: shake, flash, whip (tidak ada benturan; film tenang).

## Grid ketukan

1 ketukan = 60 x 30 / 112 = 16.07 frame; 1 bar = 64.3 frame (2.14 s); 15 bar = 964 frame (32.1 s).
Tempo 112 BPM dan kunci D mayor diambil dari TheoryTab Hooktheory (estimasi transkripsi, bukan angka resmi).

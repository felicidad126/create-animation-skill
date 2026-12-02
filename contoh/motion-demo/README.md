# Contoh: motion-demo

Proyek Remotion mandiri berisi satu video 9:16 (1080×1920, 30 fps, 365 frame ≈ 12 detik) yang memperagakan dasar-dasar
motion graphic. Semua gerak digerakkan oleh `interpolate()` + `Easing`, tanpa CSS animation.

| Adegan | Durasi | Isi |
| --- | --- | --- |
| `Pembuka` | 90 frame | Tiga titik meletup (`scale` + spring memantul), judul "Motion" naik, garis aksen memanjang |
| `TigaGerak` | 120 frame | Tiga kartu masuk bergiliran; tiap kartu memperagakan `translate`, `scale`, `rotate` |
| `BandingEasing` | 120 frame | Tiga bola, jarak dan waktu sama, easing berbeda: linear, bezier, spring (melewati target lalu kembali) |
| `Penutup` | 90 frame | Titik berkumpul lagi dari tiga arah, lalu ajakan dan perintah `npx create-video@latest` |

Antar-adegan memakai `@remotion/transitions`: slide dari bawah, wipe dari kanan, dan fade. Transisi saling tumpang, jadi
total durasinya 90 + 120 + 120 + 90 − 20 − 20 − 15 = 365 frame. Font: Plus Jakarta Sans dan JetBrains Mono dari
`@remotion/google-fonts`.

## Video lirik: `LirikSlowDancing`

Komposisi kedua di proyek ini: video lirik 9:16 (1215 frame, 40,5 detik) untuk reff pertama "SLOW DANCING IN THE DARK"
(Joji) bergaya terminal PowerShell, dibuat dengan skill `ps1-lyric` (`.claude/skills/ps1-lyric`). Setiap baris lirik
diketik sebagai keluaran sebuah perintah yang jadi metaforanya, dan tiap kata diketik tepat saat dinyanyikan. Kamera
POV mengikuti kata yang sedang dinyanyikan: mendekat di awal baris, melebar seiring baris terisi, menghentak di kata
kunci, bergetar saat error muncul, dan mundur saat baris selesai.

| Lirik | Perintah | Jawaban terminal |
| --- | --- | --- |
| give me reasons we should be complete | `Get-Reason -Complete $us` | layar galat: lirik terselip di pesan error merah, disorot kata demi kata |
| you should be with him, i can't compete | `Compare-Object $me $him` | |
| you looked at me like i was someone else | `whoami` | `pc\someone-else`, lalu `# oh well` |
| can't you see? | `Test-Path .\us` | `False` |
| i don't wanna slow dance | `Stop-Process -Name slow-dance` | layar galat: `Cannot find a process with the name ...` |
| in the dark | `$Host.UI.RawUI.BackgroundColor = 'Black'` | latar terminal benar-benar menjadi hitam |
| dark | | kata redup dan kursor berkedip, lalu layar padam |

### Audio

Video ini memutar `public/slow-dancing-reff.mp3`, yaitu potongan lagu dari detik 65,0 sampai 105,5. Lagunya berhak cipta,
jadi file ini tidak di-commit (`public/*.mp3` ada di `.gitignore`). Buat sendiri dari salinan lagu milik Anda:

```bash
ffmpeg -ss 65.0 -t 40.5 -i "Joji - SLOW DANCING IN THE DARK.mp3" -af "afade=t=in:d=0.15,afade=t=out:st=39.3:d=1.2" -b:a 256k public/slow-dancing-reff.mp3
```

Render dengan lagu:

```bash
npx remotion render LirikSlowDancing out/lirik-slow-dancing.mp4
```

Untuk TikTok atau Reels, lebih aman mengunggah video tanpa suara lalu memilih lagunya dari pustaka musik aplikasi.
Potongan lagunya harus mulai di 1:05 supaya liriknya pas:

```bash
npx remotion render LirikSlowDancing out/lirik-slow-dancing-tanpa-suara.mp4 --muted
```

### Menggeser waktu lirik

Semua lirik, perintah, dan waktu ada di `src/lirik/lagu.ts`, ditulis dalam detik di lagu asli (hasil deteksi vokal):
`masuk` untuk kapan tiap layar masuk, dan `kata` untuk kapan tiap kata mulai dinyanyikan, plus kapan barisnya selesai.
Ubah angkanya saja; durasi tiap layar, total video, dan gerak kamera ikut dihitung ulang. Kalau potongan lagu dimulai
dari detik lain, ubah `mulaiKlip` dan `akhirKlip`. Kode di folder ini sama dengan `template/src` skill `ps1-lyric`.

## Menjalankan

```bash
cd contoh/motion-demo && npm i
```

Pratinjau di Remotion Studio:

```bash
npm run dev
```

Render ke MP4:

```bash
npx remotion render MotionDemo out/motion-demo.mp4
```

## Struktur

```
src/
  Root.tsx              komposisi MotionDemo + tiap adegan di folder "MotionDemo-Adegan"
  MotionDemo.tsx        urutan adegan dan transisi (TransitionSeries)
  fonts.ts              memuat font sekali
  scenes/
    Pembuka.tsx
    TigaGerak.tsx
    BandingEasing.tsx
    Penutup.tsx
```

## Mengedit

- Setiap elemen adalah `Interactive.Div` bernama dengan style inline, jadi di Studio bisa diklik, digeser, dan keyframe
  serta easing-nya bisa diubah langsung, lalu tersimpan kembali ke kode.
- Tiap adegan juga terdaftar sebagai komposisi sendiri (connected composition): klik dua kali adegan di timeline
  `MotionDemo` untuk membukanya di timeline-nya sendiri.
- Kalau durasi adegan atau transisi di `MotionDemo.tsx` diubah, samakan `durationInFrames` komposisi `MotionDemo` di
  `Root.tsx`.

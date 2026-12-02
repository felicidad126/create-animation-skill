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

Komposisi kedua di proyek ini: video lirik 9:16 (864 frame, 28,8 detik) untuk reff "SLOW DANCING IN THE DARK" (Joji)
bergaya terminal PowerShell. Setiap baris lirik diketik sebagai keluaran sebuah perintah yang jadi metaforanya:

| Lirik | Perintah | Jawaban terminal |
| --- | --- | --- |
| give me reasons we should be complete | `Get-Reason -Complete $us` | `No reasons found.` (galat merah) |
| you should be with him, i can't compete | `Compare-Object $me $him` | |
| you looked at me like i was someone else | `whoami` | `pc\someone-else`, lalu `# oh well` |
| can't you see? | `Test-Path .\us` | `False` |
| i don't wanna slow dance | `Stop-Process -Name slow-dance` | |
| in the dark | `$Host.UI.RawUI.BackgroundColor = 'Black'` | latar terminal benar-benar menjadi hitam |
| dark | | kata redup dan kursor berkedip, lalu layar padam |

Lagunya tidak disertakan. Tambahkan audio di aplikasi tempat video diunggah (misalnya dari pustaka musik TikTok, Reels
atau CapCut), lalu cocokkan waktunya di `src/lirik/LirikSlowDancing.tsx`:

- `durationInFrames` tiap `TransitionSeries.Sequence` = lama satu layar (30 frame = 1 detik). Kalau diubah, samakan
  total `durationInFrames` komposisi `LirikSlowDancing` di `Root.tsx` (jumlah layar dikurangi panjang transisi).
- `mulaiLirik` dan `lamaLirik` di tiap `<Baris>` = kapan lirik mulai diketik dan berapa frame lamanya, dihitung dari
  awal layar itu.

Render:

```bash
npx remotion render LirikSlowDancing out/lirik-slow-dancing.mp4
```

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

# ps1-lyric

Skill Claude Code untuk membuat video lirik ("motion lirik") 9:16 bergaya terminal PowerShell. Setiap baris lirik
diketik sebagai keluaran sebuah perintah yang jadi metaforanya, dan setiap kata diketik tepat saat dinyanyikan.

## Cara pakai

Ketik `/ps1-lyric`, lalu tempel liriknya dan lampirkan file lagunya (dari salinan lagu milik Anda). Claude akan:

1. memilih bagian yang paling bermakna (bawaannya reff pertama, 5-8 baris),
2. membuat pasangan lirik, perintah, dan jawaban terminal, lalu menunjukkannya dulu ke Anda,
3. mendeteksi waktu tiap kata dari vokal dan memotong lagunya,
4. me-render dua MP4: dengan lagu, dan tanpa suara untuk diunggah dengan musik dari pustaka TikTok atau Reels.

Tanpa file lagu, video tetap bisa dibuat dengan waktu perkiraan.

## Isi folder

| Path | Isi |
| --- | --- |
| `SKILL.md` | alur kerja untuk Claude |
| `references/metafora.md` | aturan menulis perintah, peran warna, contoh pasangan lirik-perintah |
| `template/` | proyek Remotion; untuk lagu baru cukup ubah `src/lagu.ts` |
| `scripts/setup_whisper.sh`, `scripts/transcribe.py` | deteksi waktu tiap kata dengan faster-whisper |
| `scripts/vocal_energy.py` | perkiraan waktu baris yang tidak tertangkap whisper (analisis stereo mid/side) |
| `scripts/new_project.sh` | salin template dan pasang dependensinya |
| `scripts/sync_sheet.py` | lembar cek sinkron dari frame-frame video |

Butuh Node.js 20+, Python 3, dan ffmpeg. Potongan lagu tidak pernah di-commit (`new_project.sh` menulis `.gitignore`
yang mengecualikan audio di `public/`). Font JetBrains Mono sudah dibundel di `template/public/fonts` (lisensi OFL),
jadi render tidak butuh internet. Lagu berbahasa Indonesia ditranskripsi dengan `--model medium --bahasa id`.

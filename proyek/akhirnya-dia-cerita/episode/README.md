# Sumber episode: akhirnya-dia-cerita

Sumber animasi "Akhirnya Dia Cerita" (9:16, 1080×1920, 30 fps, 60,0 detik, 22 shot) untuk studio Remotion di skill
`create-animation`. Naskah, storyboard teks, riset, dan catatan kepekaan ada di `../naskah-storyboard.md`.

| File | Isi |
|---|---|
| `episode.json` | ringkasan naskah, 22 shot, edit (cut di detik storyboard), rencana suara (efek, ambience, musik) |
| `words.json`, `timeline.json` | waktu tiap kata dialog dari rekaman, dan cut yang dihitung `plan.py` |
| `cast.tsx` | Arga (rig bawaan + kemeja biru pudar, rambut, kerah, wajah sendiri yang bisa senyum paksa, datar, menangis, bicara), Laras, perawat, bos (siluet), rekan kerja; lengan dan mitten yang digambar di atas kepala |
| `battery.tsx` | baterai di atas kepala: 100 → 70 → 40 → 10 (merah, berkedip) → 0 (abu-abu) → 1 % (garis hijau + petir) |
| `phone.tsx` | HP Arga: chat dengan Laras (gelembung, keyboard, saran "aku baik", centang dua), layar kunci, layar panggilan; baterai status bar selalu 100 % |
| `textwidth.ts` | lebar huruf Bricolage Grotesque (diukur dari font di `public/fonts`), supaya gelembung chat pas dengan teksnya |
| `sets.tsx` | kamar + cermin, koridor RS + pintu kamar rawat, meja kantor, ruang rapat, parkiran malam (satu komposisi untuk S12, S15, S22), kabin mobil; hujan, tetes di kaca, teks pembuka/penutup |
| `shots.tsx` | 22 shot, masing-masing fungsi murni dari waktunya sendiri |
| `index.tsx` | `defineEpisode('AkhirnyaDiaCerita', …)` dan subtitle sendiri di 72 % tinggi: tiap baris hilang 0,5 detik sesudah kata terakhirnya, atau di cut berikutnya |
| `subs.py` | menulis `.srt` dengan potongan dan waktu yang sama persis dengan subtitle di layar |
| `build_voice.py` | memotong lima baris dari rekaman dialog lengkap, filter telepon untuk Laras, napas gemetar sebelum "Aku nggak baik", menaruh tiap baris di detiknya; menulis `public/<slug>/voice.wav` dan `words.json` |
| `synth.py` | semua efek suara, ambience (hujan di parkiran, hujan di atap mobil, kamar, koridor, kantor), dan musik 60 detik yang "teredam" mengikuti baterai lalu hening total 31,65–47,3 detik; gratis, seeded |

## Memasang ke studio

Dari dalam folder studio (`animation-studio`, salinan `.claude/skills/create-animation/engines/remotion-studio/studio`):

```bash
mkdir -p src/episodes/akhirnya-dia-cerita && cp <repo>/proyek/akhirnya-dia-cerita/episode/*.{json,tsx,ts} src/episodes/akhirnya-dia-cerita/
```

Daftarkan di `src/episodes/index.ts`:

```ts
import { akhirnyaDiaCerita } from './akhirnya-dia-cerita';
export const EPISODES = [rewind, copyPaste, akhirnyaDiaCerita];
```

## Suara

```bash
python3 <repo>/proyek/akhirnya-dia-cerita/episode/synth.py library/sfx
```

```bash
ffmpeg -v error -y -i library/sfx/rain_lot.wav -af "atrim=0:8,afade=t=out:st=1.5:d=6.5" library/sfx/rain_lot_fade.wav
```

Dialog adalah rekaman tim (`Dialog_lengkap_Akhirnya_Dia_Cerita.mp3`, tidak disimpan di repo):

```bash
python3 <repo>/proyek/akhirnya-dia-cerita/episode/build_voice.py <Dialog_lengkap_Akhirnya_Dia_Cerita.mp3>
```

```bash
python <engine>/scripts/plan.py akhirnya-dia-cerita && python <engine>/scripts/sfx.py akhirnya-dia-cerita && python <engine>/scripts/master.py akhirnya-dia-cerita
```

Sesudah `master.py`, potong audio tepat 60 detik dan tulis `.srt` yang sama dengan subtitle di layar (`master.py`
menulis versi tanpa jeda, yang tidak cocok dengan gambar):

```bash
ffmpeg -v error -y -i out/akhirnya-dia-cerita/akhirnya-dia-cerita-final.mp4 -t 60 -c copy -movflags +faststart out/akhirnya-dia-cerita/trim.mp4 && mv out/akhirnya-dia-cerita/trim.mp4 out/akhirnya-dia-cerita/akhirnya-dia-cerita-final.mp4
```

```bash
python3 <repo>/proyek/akhirnya-dia-cerita/episode/subs.py
```

Kalau rekamannya diganti, waktu tiap baris di `build_voice.py` (`LINES`) harus diukur ulang (whisper + silencedetect),
dan konstanta `START` di `shots.tsx` tetap (itu awal shot, bukan awal kata).

## Yang berbeda dari storyboard teks, dan alasannya

- **Waktu dialog mengikuti rekaman.** "Halo? Kamu di mana?" panjangnya 1,7 detik, jadi "Kamu baik-baik aja?" mulai di
  43,3 (bukan 43,0). Cut S18→S19 pindah ke 44,5, supaya ECU dimulai tepat setelah pertanyaan selesai. "Nggak
  apa-apa… aku dengerin" panjangnya 3 detik, jadi "Ayah… masuk rumah sakit lagi" mulai di 52,3 (bukan 51,8), dan cut
  S21→S22 pindah ke 53,0: "Ayah," terdengar di dalam mobil, sisanya di wide, sesuai niat naskah (suaranya melewati
  potongan). Cut S20→S21 di 48,8 supaya suara Laras mulai di S21. Teks penutup pindah ke 55,0 dan 56,5 supaya tidak
  bertumpuk dengan subtitle; layar gelap tetap 59,4–60,0.
- **Rekaman tidak punya napas di sela baris**, jadi napas gemetar sebelum "Aku nggak baik" dibuat dengan noise yang
  difilter (`build_voice.py`).
- **Emoji di chat digambar sebagai ikon garis** sewarna teks (senyum, memelas, mangkuk), sesuai catatan storyboard.
- **S10: satu ketukan di saran "aku baik" langsung terkirim** (tanpa ketukan tombol kirim), supaya terasa otomatis.
- **S6: kartu notifikasi hanya tagihan pinjaman**; pesan Laras baru muncul sebagai gelembung di S7.
- **S9**: kamera di belakang bos, jendela di sisi kamera: punggung bos gelap dengan pinggiran terang dari jendela,
  cahayanya jatuh ke Arga.
- **S21**: dari kursi belakang, sandaran kursi Arga menutupi badannya; HP di telinga yang jauh, cahayanya hangat di pipi.
- **Musik**: lo-fi dibuat dengan kode (`synth.py`), F mayor di 47,3 detik sebagai nada balik dari D di awal.
- **Perawat dan rekan rapat berkerudung**, perawat dengan topi perawat dan papan nama, supaya tidak tertukar dengan
  Laras (yang berambut bob di foto panggilan).
- **Telepon selalu di telinga kiri Arga** selama panggilan (S18–S21); cincin kawin hanya di tangan kiri.

Riwayat review (tiga putaran kritikus baru, temuan, perbaikan, dan yang masih terbuka) ada di `../ledger.md`.

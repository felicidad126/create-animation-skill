# Contoh: cicak-komodo ("Bagaimana kalau cicak di rumahmu sebesar komodo?", v2)

Sumber episode 9:16 (±23,6 detik, 16 shot) dari skrip "Cicak Sebesar Komodo, Versi 2". Pertanyaannya muncul di frame
pertama: cicak raksasa sudah menempel di plafon, tepat di atas stickman yang berdiri di depan kulkas terbuka. Setelah
itu sains (bulu halus di telapak kaki, 3 g, 40% kulit harus lengket), lalu jatuh, "tepat di belakangmu", ekor putus,
dan loop kembali ke frame 0.

`words.json` dan `timeline.json` di sini mengikuti **suara sementara** (gTTS bahasa Indonesia, dipercepat 1,7×),
bukan narator v1. Semua potongan, aksi, teks atas, efek, dan musik dipasang pada kata (bukan detik), jadi setelah
rekaman narator dimasukkan semuanya ikut bergeser sendiri.

## Isi folder

| File | Isi |
|---|---|
| `episode.json` | skrip per beat (kata per kata dari skrip v2), ledger fakta (`science`), 16 shot, edit per kata, efek suara |
| `shots.tsx` | 16 shot. Setiap shot adalah fungsi murni dari jamnya sendiri. Cue di dalam shot membaca waktu kata (`cueIn`) |
| `cicak.tsx` | rig cicak: satu gambar tampak atas (perut untuk plafon, punggung untuk lantai), diproyeksikan ke bidang plafon/lantai |
| `dapur.tsx` | dapur malam yang digambar asli untuk 9:16. Ada dua tinggi kamera: `LOW` (plafon mendominasi) dan `EYE` (setinggi mata, untuk aksi di lantai) |
| `hud.tsx` | teks besar di sepertiga atas per beat (wajib dari skrip), dipasang pada kata. Juga berisi helper waktu kata |
| `sound.py` | membuat musik (bed tegang yang berhenti saat BUK, music box yang naik di loop), dengung kulkas, "krek", dan "slap" dari kode + klip library gratis |

## Memasang ke studio

Dari dalam folder studio (`animation-studio`):

```bash
cp -r <repo>/contoh/cicak-komodo src/episodes/cicak-komodo && rm src/episodes/cicak-komodo/README.md
```

Lalu daftarkan di `src/episodes/index.ts`:

```ts
import { cicakKomodo } from './cicak-komodo';
export const EPISODES = [rewind, copyPaste, cicakKomodo];
```

## Mengganti suara sementara dengan narator v1

1. Rekam narator membaca teks `script` di `episode.json` (sama persis dengan skrip v2). Beri jeda ±0,7 detik setelah
   "Jadi dia jatuh." (ruang untuk BUK dan hening) dan ±0,4 detik setelah "Tepat di belakangmu." (ruang untuk jeritan).
   Jeda yang lebih panjang akan dipotong otomatis, tapi jeda yang terlalu pendek tidak bisa ditambah.
2. Timing ulang per kata (gratis, pakai whisper):

```bash
python <engine>/scripts/voice_local.py cicak-komodo --audio narasi.wav --lang id --model small
```

3. Susun ulang edit, musik, efek, lalu render dan master:

```bash
python <engine>/scripts/plan.py cicak-komodo && python src/episodes/cicak-komodo/sound.py && python <engine>/scripts/sfx.py cicak-komodo && python <engine>/scripts/master.py cicak-komodo
```

Hasilnya `out/cicak-komodo/cicak-komodo-final.mp4` (-14 LUFS) dan `cicak-komodo.srt`. Cek panjangnya di
`report.json`: target ±21 detik. Kalau narator membaca lebih cepat dari suara sementara, film ikut memendek.

## Catatan

- Ekor digambar ±1,4 m (setengah dari cicak ±2,8–3 m), sedikit lebih pendek dari stickman (±1,7 m), supaya angka
  "semeter lebih" tetap jujur. Skrip menulis "lebih panjang dari si stickman", dan itu tidak cocok dengan 1 meter lebih.
- Klip efek suara semuanya dari `library/sfx` (gratis). `sound.py` menulis `cicak_score.wav`, `fridge_hum.wav`,
  `creak.wav`, `slap.wav` dan `buk.wav` ke `library/sfx/`, jadi jalankan dulu sebelum `sfx.py`.
- BUK sengaja dibuat sebagai momen paling keras. Selain bass, ada harmonik 150–700 Hz supaya tetap terdengar keras di
  speaker HP.

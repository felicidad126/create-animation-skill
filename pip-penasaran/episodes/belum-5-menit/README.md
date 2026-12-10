# Ep 2 · Benarkah belum 5 menit itu aman? (sumber episode)

| Berkas | Isi |
|---|---|
| `NASKAH.md` | brief, naskah, dan ledger fakta (sudah disetujui) |
| `storyboard.jpg` | satu gambar kunci per shot, 11 shot |
| `episode.json` | naskah, ledger (`science`), daftar shot, potongan (`edit`) |
| `shots.tsx` | gambar tiap shot dan prop baru episode ini: `Slice` (semangka), `Gummy` (permen jeli), `CountHand` (tangan adik yang menghitung), `PinchHand`, `PipArm`, lantai sisipan, dan `LabDark` (mode lab) |
| `index.tsx`, `timeline.json`, `words.json` | registrasi episode dan timing |

**Status:** film final selesai, menunggu ditonton pemilik dengan suara (persetujuan 3). 21,1 detik, 1080×1920,
30 fps, H.264 + AAC 48 kHz, -14,0 LUFS, puncak -1,4 dBFS, 633 frame, tanpa layar hitam, sha256 `21d9fe7d10e16013…`.
Enam putaran kritikus independen; dua terakhir verdict **ship**, tanpa P0 dan P1. Gerbang skor skill belum penuh
(Finish 4, rata-rata 3,7); sisa masalah kecil tercatat di `ledger.md`. File MP4 (±17,7 MB) tidak disimpan di repo.

Narasi: rekaman pemilik (`Narasi_semangka_jatuh.mp3`), timing dengan whisper `small`. Lalu tiga ubahan pada
`public/<slug>/voice.wav` dan `words.json`: jeda 0,85 detik sebelum "Kalau", kalimat terakhir dinaikkan 4 dB, dan
timing "Biasanya", "makin", "pindah" dibetulkan dari energi suara karena whisper meleset 0,16–0,28 detik. Menjalankan
ulang `voice_local.py` membatalkan ketiganya. Rekaman suara tidak disimpan di repo (repo publik).

`belum-5-menit.srt` adalah subtitle untuk diunggah ke platform. `audio/` berisi tiga klip buatan episode ini (bunyi
"plak", ketukan permen, dan musik latar dari `bgm.py`); salin ke `library/sfx/` studio sebelum `sfx.py`.
`POSTING.md` berisi judul, caption, deskripsi dengan sumber, dan tagar.

## Memasang ke studio

Dari dalam folder studio (`animation-studio`):

```bash
cp -r <repo>/pip-penasaran/episodes/belum-5-menit src/episodes/belum-5-menit
```

```bash
rm src/episodes/belum-5-menit/{README.md,NASKAH.md,storyboard.jpg}
```

Lalu daftarkan di `src/episodes/index.ts`:

```ts
import { belum5Menit } from './belum-5-menit';
export const EPISODES = [rewind, copyPaste, belum5Menit];
```

## Langkah berikutnya

```bash
python <engine>/scripts/voice_local.py belum-5-menit --audio narasi.m4a --lang id --model small
```

```bash
python <engine>/scripts/plan.py belum-5-menit
```

Setelah itu cek ulang storyboard pada timing asli, lalu lanjut ke animasi, suara, dan master.

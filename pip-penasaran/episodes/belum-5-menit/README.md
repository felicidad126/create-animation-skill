# Ep 2 · Benarkah belum 5 menit itu aman? (sumber episode)

| Berkas | Isi |
|---|---|
| `NASKAH.md` | brief, naskah, dan ledger fakta (sudah disetujui) |
| `storyboard.jpg` | satu gambar kunci per shot, 11 shot |
| `episode.json` | naskah, ledger (`science`), daftar shot, potongan (`edit`) |
| `shots.tsx` | gambar tiap shot dan prop baru episode ini: `Slice` (semangka), `Gummy` (permen jeli), `CountHand` (tangan adik yang menghitung), `PinchHand`, `PipArm`, lantai sisipan, dan `LabDark` (mode lab) |
| `index.tsx`, `timeline.json`, `words.json` | registrasi episode dan timing |

**Status:** storyboard menunggu persetujuan. `words.json` dan `timeline.json` masih **timing perkiraan** (2,91 kata
per detik, dikalibrasi dari rekaman Beku 5 Detik, ditambah jeda 1,3 detik sebelum "Kalau"). Begitu narasi asli
direkam, keduanya ditulis ulang oleh `voice_local.py` dan `plan.py`.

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

# Ep 2 · Benarkah belum 5 menit itu aman? (sumber episode)

| Berkas | Isi |
|---|---|
| `NASKAH.md` | brief, naskah, dan ledger fakta (sudah disetujui) |
| `storyboard.jpg` | satu gambar kunci per shot, 11 shot |
| `episode.json` | naskah, ledger (`science`), daftar shot, potongan (`edit`) |
| `shots.tsx` | gambar tiap shot dan prop baru episode ini: `Slice` (semangka), `Gummy` (permen jeli), `CountHand` (tangan adik yang menghitung), `PinchHand`, `PipArm`, lantai sisipan, dan `LabDark` (mode lab) |
| `index.tsx`, `timeline.json`, `words.json` | registrasi episode dan timing |

**Status:** narasi asli sudah masuk (rekaman `Narasi_semangka_jatuh.mp3`, timing dengan whisper `small`, 36 dari 38
kata cocok langsung; dua "lima" yang terdengar sebagai "5" dihitung dari kata di sekitarnya). Jeda sebelum "Kalau"
ditambah 0,85 detik hening untuk adegan S9; isi rekaman tidak diubah. Film 21,1 detik, -14,1 LUFS, puncak -1,48 dBTP.
`belum-5-menit.srt` adalah subtitle untuk diunggah ke platform. `audio/` berisi dua klip buatan episode ini (bunyi
"plak" dan musik latar dari `bgm.py`); salin ke `library/sfx/` studio sebelum `sfx.py`.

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

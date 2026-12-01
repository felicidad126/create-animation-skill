# Contoh: cowok-menyendiri ("Kenapa cowok suka menyendiri?")

Episode 9:16 (sekitar 80 detik, 33 shot) tentang kenapa cowok yang punya masalah sering menyendiri dan tetap terlihat
baik-baik saja di depan orang lain, dengan lima sumber ilmiah. Status: **storyboard dan naskah selesai, menunggu
rekaman narasi**. Belum ada animasi gerak, efek suara, atau musik.

| File | Isi |
|---|---|
| `NASKAH.md` | teks narasi siap rekam, tabel 33 shot, referensi ilmiah, usulan teks posting |
| `storyboard.jpg` | satu still per shot di frame kuncinya |
| `episode.json` | naskah, ledger fakta (`science`), daftar shot, potongan per kata |
| `shots.tsx`, `kit.tsx` | 33 shot dan awan hujan (simbol yang berulang), dalam engine Remotion + SVG |
| `index.tsx` | `defineEpisode(...)` format 9x16 dengan subtitle |
| `timeline.json`, `words.json` | timing **perkiraan** dari naskah (`voice_local.py --estimate`), diganti saat rekaman masuk |

Episode ini memakai ekspresi `sad`, `angry`, `smile`, `talk` serta tampilan `crop` (rambut pendek) dan `uniform`
(seragam SD) yang ditambahkan ke `engine/rig.tsx` di skill ini, jadi salin studio dari versi skill yang sama.

## Memasang ke studio

Dari dalam folder studio (`animation-studio`, salinan `engines/remotion-studio/studio`):

```bash
mkdir -p src/episodes/cowok-menyendiri && cp <repo>/contoh/cowok-menyendiri/{episode.json,index.tsx,shots.tsx,kit.tsx,timeline.json,words.json} src/episodes/cowok-menyendiri/
```

Lalu daftarkan di `src/episodes/index.ts`:

```ts
import { cowokMenyendiri } from './cowok-menyendiri';
export const EPISODES = [rewind, copyPaste, cowokMenyendiri];
```

Storyboard:

```bash
node <engine>/scripts/stills.mjs cowok-menyendiri && python <engine>/scripts/board.py cowok-menyendiri --cols 4
```

## Setelah narasi direkam

```bash
python <engine>/scripts/voice_local.py cowok-menyendiri --audio narasi.m4a --lang id --model small
```

```bash
python <engine>/scripts/plan.py cowok-menyendiri
```

Lalu animasikan setiap shot dari pose kuncinya, tambahkan `sound` di `episode.json`, dan jalankan `sfx.py`,
`mixcheck.py`, `master.py` (lihat `references/engine-remotion.md`).

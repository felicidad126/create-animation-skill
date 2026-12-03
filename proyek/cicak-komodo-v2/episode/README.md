# Sumber episode: cicak-komodo-v2

Sumber animasi "Cicak Sebesar Komodo v2" (9:16, 25,3 detik) untuk studio Remotion di skill `create-animation`.
Naskah tim dan waktu nyata tiap baris ada di `../naskah-dan-storyboard.md`; catatan pemeriksaan di `../ledger.md`.

| File | Isi |
|---|---|
| `episode.json` | naskah, ledger fakta (`science`), 15 shot, edit (cut di kata), batas jeda (`gaps`), rencana suara |
| `words.json`, `timeline.json` | waktu tiap kata dari rekaman narasi v2 (jeda sudah dipangkas), dan cut yang dihitung `plan.py` |
| `gecko.tsx` | rig cicak dari v1, ditambah `sideFootLocal` (letak telapak, untuk cicak yang bergantung di S6) dan ekor lepas berkulit komodo |
| `set.tsx` | dapur malam di Bekasi dari v1 (tampak depan dan tampak samping) |
| `shots.tsx` | 15 shot, masing-masing fungsi murni dari waktunya sendiri |
| `index.tsx` | teks di layar sesuai kolom "Teks di layar" naskah: judul hook di sepertiga atas, satu baris per kalimat narasi, tanya penutup di tempat judul hook (jadi sambungan loop menukar satu judul dengan yang lain) |
| `remaster.py` | langkah terakhir setelah `master.py`: audio dinormalkan ulang ke −14 LUFS dengan satu gain tetap dan limiter puncak (−1,5 dBTP), supaya dinamika (BUK keras, hening setelahnya) tidak diratakan, dan audio dipotong tepat sepanjang video (loop tanpa ekor) |
| `synth_v2.py` | musik tegang dan efek baru (gratis, seeded): `v2_score`, `creak`, `crumble`, `gecko_ck`, `gecko_startle`, `tail_slap`, `buk_sub`, `crickets_v2`, `fridge_v2`. Waktunya dibaca dari `timeline.json` |

## Memasang ke studio

Dari dalam folder studio (`animation-studio`, salinan `.claude/skills/create-animation/engines/remotion-studio/studio`):

```bash
mkdir -p src/episodes/cicak-komodo-v2 && cp <repo>/proyek/cicak-komodo-v2/episode/*.{json,tsx,py} src/episodes/cicak-komodo-v2/
```

Daftarkan di `src/episodes/index.ts`:

```ts
import { cicakKomodoV2 } from './cicak-komodo-v2';
export const EPISODES = [rewind, copyPaste, cicakKomodoV2];
```

## Suara

```bash
python3 src/episodes/cicak-komodo-v2/synth_v2.py library/sfx src/episodes/cicak-komodo-v2/timeline.json
```

Narasi adalah rekaman tim (`Cicak_v2___Brave_Cloud_speed_100.mp3`, tidak disimpan di repo). Untuk menghitung ulang
waktu kata dari rekaman itu atau rekaman baru:

```bash
python <engine>/scripts/voice_local.py cicak-komodo-v2 --audio <narasi.mp3> --lang id --model small
```

```bash
python <engine>/scripts/plan.py cicak-komodo-v2 && python3 src/episodes/cicak-komodo-v2/synth_v2.py library/sfx src/episodes/cicak-komodo-v2/timeline.json && python <engine>/scripts/sfx.py cicak-komodo-v2 && python <engine>/scripts/master.py cicak-komodo-v2
```

```bash
python3 src/episodes/cicak-komodo-v2/remaster.py out/cicak-komodo-v2
```

`master.py` meminta loudnorm memakai gain linear, tetapi puncak campuran ini (BUK) ±21 dB di atas kenyaringannya, lebih
dari 12,5 dB yang diizinkan −14 LUFS / −1,5 dBTP, sehingga loudnorm beralih ke mode dinamis: rentang film tinggal ±2 LU
dan hening setelah benturan ikut dinaikkan. `remaster.py` menggantinya dengan gain tetap + limiter, video disalin apa
adanya. File `.srt` yang dipakai adalah satu kalimat per baris (lihat `../cicak-komodo-v2.srt`).

Teks di layar menempel pada kata pembuka tiap kalimat (`at('Kabar', 2)` dan seterusnya di `index.tsx`), jadi ikut
bergeser bila narasi diganti. Konstanta aksi di `shots.tsx` (`S2_SLIP`, `S7_FILL0/1`, `S8_SLIP`, `S9_HIT`,
`S10_RISE`, `S10_LOOK`, `S12_JERK`, `S13_SNAP`, `S15_TURN`) dan cue suara di `episode.json` diukur dari rekaman ini:
kalau narasi diganti, cek lagi bahwa retakan, benturan, ekor lepas, dan tolehan kepala tetap jatuh di jeda setelah
katanya.

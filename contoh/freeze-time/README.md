# Contoh: freeze-time ("Bagaimana kalau waktu beku 5 detik?")

Sumber episode contoh 9:16 (15 detik) yang videonya bernama `beku-5-detik.mp4`. Dipulihkan dari transkrip sesi yang
membuatnya, lalu disesuaikan dengan narasi rekaman sendiri: pace `story`, urutan kedipan di S8 digeser 13 frame
(konstanta `D` di `shots.tsx`) supaya jatuh tepat di kata "berkedip", dan subtitle `maxChars: 30`. `words.json` dan
`timeline.json` adalah timing narasi itu; suara lain menulis ulang keduanya, dan `D` mungkin perlu disetel lagi.

## Memasang ke studio

Dari dalam folder studio (`animation-studio`):

```bash
cp -r <repo>/contoh/freeze-time src/episodes/freeze-time && rm src/episodes/freeze-time/README.md
```

Lalu daftarkan di `src/episodes/index.ts`:

```ts
import { freezeTime } from './freeze-time';
export const EPISODES = [rewind, copyPaste, freezeTime];
```

## Dua klip suara yang dibuat dengan ffmpeg

`episode.json` memakai `library/sfx/frozen_pad.wav` dan `library/sfx/freeze_score.wav`, yang tidak ada di library:

```bash
D=13; ffmpeg -v error -y -f lavfi -i "sine=f=110:d=$D" -f lavfi -i "sine=f=164.81:d=$D" -f lavfi -i "sine=f=1318.5:d=$D" -f lavfi -i "anoisesrc=color=pink:d=$D:amplitude=0.05:seed=3" -filter_complex "[2]volume=0.08[hi];[0][1][hi][3]amix=inputs=4:normalize=0,lowpass=f=2500,aecho=0.8:0.6:80|160:0.3|0.2,afade=t=in:d=0.25,afade=t=out:st=$((D-2)):d=2,loudnorm=I=-24:TP=-3" -ar 48000 -ac 2 library/sfx/frozen_pad.wav
```

```bash
ffmpeg -v error -y -i library/sfx/music-4cdabe20.mp3 -i library/sfx/frozen_pad.wav -filter_complex "[0]atrim=0:2.27,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st=2.21:d=0.06,loudnorm=I=-24:TP=-2[a];[1]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:12.6,afade=t=out:st=11.0:d=1.6,volume=-2dB[b];[a][b]concat=n=2:v=0:a=1" library/sfx/freeze_score.wav
```

## Suara dan render

```bash
python <engine>/scripts/voice_cloud.py freeze-time --samples
```

```bash
python <engine>/scripts/voice_cloud.py freeze-time --voice <nama suara>
```

Atau tanpa Google, dengan model Hugging Face yang jalan di komputer sendiri (lihat README skill):

```bash
python <engine>/scripts/voice_hf.py freeze-time --samples
```

```bash
python <engine>/scripts/voice_hf.py freeze-time --voice <nama suara>
```

```bash
python <engine>/scripts/plan.py freeze-time && python <engine>/scripts/sfx.py freeze-time && python <engine>/scripts/master.py freeze-time
```

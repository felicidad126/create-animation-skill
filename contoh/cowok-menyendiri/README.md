# Contoh: cowok-menyendiri ("Kenapa cowok suka menyendiri?")

Episode 9:16 (71,9 detik, 33 shot) tentang kenapa cowok yang punya masalah sering menyendiri dan tetap terlihat
baik-baik saja di depan orang lain, dengan lima sumber ilmiah. Status: **selesai**: animasi, narasi rekaman,
efek suara, musik, dan mastering (−14 LUFS). Rekaman narasinya sendiri dan file audio hasil sintesis tidak ikut
di-commit (lihat "Suara" di bawah).

| File | Isi |
|---|---|
| `NASKAH.md` | teks narasi siap rekam, tabel 33 shot, referensi ilmiah, usulan teks posting |
| `storyboard.jpg` | satu still per shot di frame kuncinya |
| `episode.json` | naskah, ledger fakta (`science`), daftar shot, potongan per kata |
| `shots.tsx`, `kit.tsx` | 33 shot dan awan hujan (simbol yang berulang), dalam engine Remotion + SVG |
| `index.tsx` | `defineEpisode(...)` format 9x16 dengan subtitle |
| `timeline.json`, `words.json` | timing dari rekaman narasi (whisper, 156 dari 163 kata cocok; sisanya angka) |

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

## Suara

- **Narasi:** rekaman pengguna, ditaruh di `public/cowok-menyendiri/` lewat
  `voice_local.py cowok-menyendiri --audio narasi.mp3 --lang id --model small`. Sesudahnya, angka yang diucapkan
  digabung jadi satu kata di `words.json` supaya subtitle menulis "21.000" dan "84%" dalam satu kartu:

```bash
python3 - <<'PY'
import json
q = 'src/episodes/cowok-menyendiri/words.json'
w = json.load(open(q))
def merge(seq, text):
    for i in range(len(w) - len(seq) + 1):
        if [x['w'].lower() for x in w[i:i + len(seq)]] == seq:
            w[i:i + len(seq)] = [{'w': text, 's': w[i]['s'], 'e': w[i + len(seq) - 1]['e'], 'p': w[i + len(seq) - 1].get('p', '')}]
            return
merge(['dua', 'puluh', 'satu', 'ribu'], '21.000')
merge(['delapan', 'puluh', 'empat', 'persen'], '84%')
for i, x in enumerate(w):
    if x['w'] == 'anak' and x.get('p') == ':' and w[i - 1]['w'] == '21.000':
        x['p'] = ''
json.dump(w, open(q, 'w'), indent=1, ensure_ascii=False)
PY
```
- **Efek** dari `library/sfx/` (laugh, ding, pop, clink, drone_hit, crack, big_step, paper_land, fall_whoosh, sparkle,
  catch) plus beberapa yang disintesis dengan ffmpeg. `episode.json` → `sound.clips` menyebut nama filenya. Buat ulang
  dari folder studio:

```bash
L=library/sfx D=73; ffmpeg -v error -y -f lavfi -i "anoisesrc=color=brown:duration=$D:amplitude=0.4:seed=21" -af "highpass=f=60,lowpass=f=250,loudnorm=I=-38:TP=-6" -ar 48000 -ac 2 $L/amb_room.wav; ffmpeg -v error -y -f lavfi -i "anoisesrc=color=pink:duration=$D:amplitude=0.5:seed=25" -af "lowpass=f=600,highpass=f=80,tremolo=f=0.15:d=0.6,loudnorm=I=-32:TP=-6" -ar 48000 -ac 2 $L/amb_wind.wav; ffmpeg -v error -y -f lavfi -i "anoisesrc=color=white:duration=$D:amplitude=0.3:seed=23" -f lavfi -i "anoisesrc=color=pink:duration=$D:amplitude=0.3:seed=24" -filter_complex "[0]highpass=f=500,lowpass=f=7000[hi];[1]lowpass=f=400,volume=0.6[lo];[hi][lo]amix=inputs=2:normalize=0,loudnorm=I=-30:TP=-6" -ar 48000 -ac 2 $L/amb_rain.wav
```

```bash
L=library/sfx; ffmpeg -v error -y -f lavfi -i "aevalsrc='0.6*(sin(2*PI*160*t)+0.5*sin(2*PI*320*t)+0.3*sin(2*PI*480*t))*(lt(mod(t,0.6),0.36))*(1-exp(-60*mod(t,0.6)))':d=1.2:s=48000" -af "highpass=f=120,afade=t=out:st=1.05:d=0.15" -ar 48000 $L/phone_buzz.wav; ffmpeg -v error -y -f lavfi -i "aevalsrc='0.7*sin(2*PI*1320*t)*exp(-9*t)':d=0.9:s=48000" -af "aecho=0.8:0.5:120:0.35" -ar 48000 $L/radar_ping.wav; ffmpeg -v error -y -f lavfi -i "aevalsrc='0.22*sgn(sin(2*PI*(if(lt(mod(t,0.5),0.25),523,if(lt(mod(t,1),0.75),659,784)))*t))*exp(-6*mod(t,0.25))':d=6:s=48000" -af "lowpass=f=3000,afade=t=in:d=0.2,afade=t=out:st=5.4:d=0.6" -ar 48000 $L/game_bleeps.wav
```

- **Musik:** `bgm.py` dari skill, D minor lalu berbalik ke F mayor di kata "Jadi" (51,9 detik):

```bash
python3 <skill>/scripts/bgm.py bgm_raw.wav 72.5 51.9 72 && ffmpeg -v error -y -i bgm_raw.wav -af loudnorm=I=-21:TP=-3 -ar 48000 library/sfx/bgm_menyendiri.wav
```

Lalu dari folder studio:

```bash
python <engine>/scripts/plan.py cowok-menyendiri && python <engine>/scripts/sfx.py cowok-menyendiri && python <engine>/scripts/mixcheck.py cowok-menyendiri && python <engine>/scripts/master.py cowok-menyendiri
```

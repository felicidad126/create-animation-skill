# Produksi: dengar-pikiran ("Bagaimana kalau kamu bisa mendengar pikiran orang?")

Bahan pra-produksi episode Pip berikutnya. Mulai dari `BRIEF.md`.

| File | Isi |
|---|---|
| `BRIEF.md` | brief, naskah, buku fakta, pemeran, daftar shot, rencana suara, aset yang perlu dibuat |
| `episode.json` | spesifikasi untuk studio: naskah, `science`, `gaps`, 16 shot, edit yang dipotong di kata, rencana suara |
| `words.json` | timing kata **perkiraan** (`voice_local.py --estimate`, 2,6 kata per detik); diganti saat suara asli dibuat |
| `timeline.json`, `shotlist.md` | keluaran `plan.py` dari timing perkiraan itu |

## Memasang ke studio

Dari dalam folder studio (`animation-studio`), buat kerangka episode, lalu timpa dengan bahan ini:

```bash
python <engine>/scripts/new_episode.py dengar-pikiran --format 9x16 --lang id
```

```bash
cp <repo>/produksi/dengar-pikiran/{episode.json,words.json,timeline.json} src/episodes/dengar-pikiran/
```

```bash
python <engine>/scripts/plan.py dengar-pikiran
```

`shots.tsx` dari kerangka masih berisi tiga shot contoh (S1-S3); S4-S16 dan look `dengar` ditulis di langkah
storyboard (lihat `BRIEF.md` bagian 7).

## Klip `whisper_wall.wav` (dibuat dengan ffmpeg)

`episode.json` memakai `library/sfx/whisper_wall.wav`, yang tidak ada di library: empat salinan `class_murmur` yang
digeser waktunya dan nadanya, dipotong ke rentang bisikan, dan naik pelan selama 2,5 detik (panjang 3,5 detik).
Dijalankan dari folder studio:

```bash
ffmpeg -v error -y -stream_loop 3 -i library/sfx/class_murmur-9d579e51.mp3 -filter_complex "[0]aformat=sample_rates=48000:channel_layouts=stereo,asplit=4[a][b][c][d];[a]atrim=0:3.5,asetpts=PTS-STARTPTS[a1];[b]atrim=0.7:4.2,asetpts=PTS-STARTPTS,asetrate=53760,aresample=48000[b1];[c]atrim=1.3:4.8,asetpts=PTS-STARTPTS,asetrate=43200,aresample=48000[c1];[d]atrim=0.3:3.8,asetpts=PTS-STARTPTS,asetrate=60000,aresample=48000[d1];[a1][b1][c1][d1]amix=inputs=4:normalize=0,highpass=f=900,lowpass=f=6000,atrim=0:3.5,afade=t=in:d=2.5:curve=exp,loudnorm=I=-20:TP=-3" -ar 48000 -ac 2 library/sfx/whisper_wall.wav
```

Resep ini sudah dijalankan dan menghasilkan klip 3,47 detik. Bunyinya belum didengar manusia: cek sekali dengan
telinga sebelum dipakai.

## Suara dan langkah berikutnya

```bash
python <engine>/scripts/voice_cloud.py dengar-pikiran --samples
```

```bash
python <engine>/scripts/voice_cloud.py dengar-pikiran --voice <nama suara>
```

```bash
python <engine>/scripts/plan.py dengar-pikiran && python3 <skill>/scripts/slopcheck.py src/episodes/dengar-pikiran
```

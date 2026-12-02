# Contoh: jangan-telepon ("Malam Natal, Jangan Telepon")

Animasi 9:16 tanpa narasi (32,1 detik, 30 fps) yang menafsirkan lagu Bleachers "Merry Christmas, Please Don't Call"
untuk Reels/TikTok. Lagu tidak ditanam di file: tambahkan dari pustaka musik aplikasi. Brief lengkap: `BRIEF.md`;
catatan review (kritikus independen, sebelum/sesudah): `ledger.md`; lembar model tokoh: `model-sheet.jpg`.

Isi folder:

| File | Isi |
|---|---|
| `episode.json` | brief singkat, daftar shot, edit (potongan di grid 112 BPM), bagian `sound` |
| `story.ts` | jam film: ketukan, potongan, kejadian (ponsel berdering, mengetik, komidi putar berhenti, pohon menyala) sebagai fungsi frame global |
| `flat.tsx` | set baru: apartemen malam Natal (sofa, jendela bersalju + lampu jalan berkedip, komidi putar kotak musik dan bayangan kudanya di dinding, pohon Natal dengan lampu yang menyala dari bawah ke atas, ponsel di lantai, kabel + saklar) |
| `cast.tsx` | tokoh yang dibangun sekali: tampilan v2 (lengan/kaki terang), IK dua-tulang dengan sisi siku tetap, `Sitter` (paha dan lengan dekat di depan badan, dudukan tetap di lantai), `HandPhone`, `InsertHand` dan `TopFeet` (tangan/kaki rig pada skala insert sebenarnya) |
| `shots.tsx` | 12 shot (S1-S4, S6-S13; S8 dipakai dua kali; S5 dibuang setelah review ronde 1 tetapi kodenya masih ada) |
| `model.tsx` | lembar model: semua pose film v1 vs v2 pada skala kepala sama, plus tangan insert vs tangan rig |
| `rig.patch`, `root.patch` | perubahan engine: ekspresi `resolve`, `rings` (kantung mata), tali hoodie menggantung saat membungkuk; komposisi `JanganTeleponModel` |
| `master_jt.sh` | dua file kirim: tanpa audio, dan dengan suara di -16 LUFS |
| `sound_plan.py` | menulis event suara dari angka yang sama dengan `story.ts` |
| `BRIEF.md` | brief, kartu gerak, grid ketukan |

## Memasang ke studio

Dari dalam folder studio (`animation-studio`):

```bash
cp -r <repo>/contoh/jangan-telepon src/episodes/jangan-telepon && rm src/episodes/jangan-telepon/{README.md,*.patch,*.jpg}
```

Terapkan patch engine (ekspresi `resolve`, kantung mata, tali hoodie) dan, opsional, lembar model:

```bash
patch -p0 < <repo>/contoh/jangan-telepon/rig.patch && patch -p0 < <repo>/contoh/jangan-telepon/root.patch
```

Daftarkan di `src/episodes/index.ts`:

```ts
import { janganTelepon } from './jangan-telepon';
export const EPISODES = [rewind, copyPaste, janganTelepon];
```

## Klip suara buatan ffmpeg

`sound_plan.py` memakai tujuh klip `library/sfx/jt_*.wav` yang tidak ada di pustaka; buat dari folder studio:

```bash
cd library/sfx && ffmpeg -v error -y -f lavfi -i "anoisesrc=d=36:c=brown:a=0.4:seed=5" -af "highpass=f=40,lowpass=f=380,afade=t=in:d=0.02,loudnorm=I=-30:TP=-6" -ar 48000 -ac 2 jt_room.wav && ffmpeg -v error -y -f lavfi -i "anoisesrc=d=36:c=pink:a=0.5:seed=7" -af "bandpass=f=520:width_type=h:w=520,tremolo=f=0.13:d=0.55,lowpass=f=1400,afade=t=in:d=0.02,loudnorm=I=-30:TP=-6" -ar 48000 -ac 2 jt_wind.wav && ffmpeg -v error -y -f lavfi -i "aevalsrc='(0.55*sin(2*PI*158*t)+0.3*sin(2*PI*316*t+1)+0.18*sin(2*PI*474*t+2))*(0.62+0.38*sin(2*PI*31*t))':d=0.8:s=48000" -f lavfi -i "anoisesrc=d=0.8:c=white:a=0.08:seed=3" -filter_complex "[1]bandpass=f=2400:width_type=h:w=1800[n];[0][n]amix=inputs=2:normalize=0,lowpass=f=2600,afade=t=in:d=0.015,afade=t=out:st=0.72:d=0.08" -ac 2 jt_buzz.wav && ffmpeg -v error -y -i jt_buzz.wav -af "atrim=0:0.4,afade=t=out:st=0.32:d=0.08,lowpass=f=700,volume=1.4" jt_buzz_down.wav && ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.05:c=white:a=0.6:seed=11" -af "bandpass=f=3200:width_type=h:w=2400,afade=t=out:st=0.004:d=0.04" -ar 48000 -ac 2 jt_tap.wav && ffmpeg -v error -y -f lavfi -i "aevalsrc='0.9*sin(2*PI*(140-60*t)*t)*exp(-t*38)':d=0.25:s=48000" -f lavfi -i "anoisesrc=d=0.25:c=pink:a=0.5:seed=13" -filter_complex "[1]bandpass=f=900:width_type=h:w=900,afade=t=out:st=0.0:d=0.06[n];[0][n]amix=inputs=2:normalize=0,afade=t=out:st=0.18:d=0.07" -ac 2 jt_knock.wav && ffmpeg -v error -y -f lavfi -i "aevalsrc='(0.6*sin(2*PI*4200*t)+0.5*sin(2*PI*1250*t))*exp(-t*160)':d=0.06:s=48000" -ac 2 jt_tick.wav && cd ../..
```

## Render

```bash
python <engine>/scripts/plan.py jangan-telepon && python src/episodes/jangan-telepon/sound_plan.py && python <engine>/scripts/sfx.py jangan-telepon
```

```bash
npx remotion render src/index.ts JanganTelepon out/jangan-telepon/jangan-telepon-raw.mp4 --concurrency 4
```

```bash
bash src/episodes/jangan-telepon/master_jt.sh
```

Menghasilkan `out/jangan-telepon/jangan-telepon-tanpa-audio.mp4` dan `jangan-telepon-dengan-suara.mp4` (-16 LUFS, true peak -1,5 dBTP).
Lembar model: `npx remotion still src/index.ts JanganTeleponModel out/jangan-telepon/model-sheet.png`.

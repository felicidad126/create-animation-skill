# Contoh: cicak-komodo ("Bagaimana kalau cicak di rumahmu sebesar komodo?", v2)

Sumber episode 9:16 (±30,1 detik, 16 shot) dari skrip "Cicak Sebesar Komodo, Versi 2". Pertanyaannya muncul di frame
pertama: cicak raksasa sudah menempel di plafon, tepat di atas stickman yang berdiri di depan kulkas terbuka. Setelah
itu sains (bulu halus di telapak kaki, 3 g, 40% kulit harus lengket), lalu jatuh, "tepat di belakangmu", ekor putus,
dan loop kembali ke frame 0.

Narasinya take final **"Persistent Pencil"** v2.1 (TTS bawaan Muse, 32,5 detik mentah): skrip v2 dengan candaan
("tunggu dulu", "jadi… selotip berjalan? Mustahil!", "sendirian"). `episode.json` (`script`) mengikuti persis apa yang
diucapkan. Jedanya **dirapatkan** seperti aturan seri: Muse memberi ±0,43 detik di setiap tanda baca; jeda antar kalimat
dipotong jadi 0,2 detik (`DEFAULT` di `humanize_voice.py`), jeda dramatis dibiarkan apa adanya (`KEEP`: "Kabar
buruknya… | tunggu dulu", "masih gerak… | sendirian", setelah "Tepat di belakangmu."), dan dua jeda yang dibutuhkan film
dipasang (`PAIR`: hening BUK 0,85 detik, "kecil… | kan?" 0,4 detik). Napas dan desis tipis di dalam jeda ikut terpotong.
Perapatan hanya memendekkan; jeda yang sudah pendek tidak ditambah. Selain itu "komodo?" dan "kan?" dibuat naik,
"Tepat di belakangmu." direndahkan, dan ekor suara dikeringkan. Hasil: narasi 30,0 detik, film 30,1 detik.

## Isi folder

| File | Isi |
|---|---|
| `episode.json` | skrip per beat (kata per kata dari skrip v2), ledger fakta (`science`), 16 shot, edit per kata, efek suara |
| `shots.tsx` | 16 shot. Setiap shot adalah fungsi murni dari jamnya sendiri. Cue di dalam shot membaca waktu kata (`cueIn`) |
| `cicak.tsx` | rig cicak: satu gambar tampak atas (perut untuk plafon, punggung untuk lantai), diproyeksikan ke bidang plafon/lantai |
| `dapur.tsx` | dapur malam yang digambar asli untuk 9:16. Ada dua tinggi kamera: `LOW` (plafon mendominasi) dan `EYE` (setinggi mata, untuk aksi di lantai) |
| `hud.tsx` | teks besar di sepertiga atas per beat (wajib dari skrip), dipasang pada kata. Juga berisi helper waktu kata |
| `voicetext.py` | skrip sebagai kata dan kalimat (dipecah di . ? … : !), dicocokkan dengan timing take; pengaturan per kalimat diberi kunci teks kalimatnya |
| `prosody.py` | membentuk ulang intonasi narasi TTS (Praat/PSOLA): puncak nada di kata kunci, pertanyaan naik, "Tepat di belakangmu." rendah dan datar |
| `humanize_voice.py` | mengolah narasi TTS: jeda per kalimat sesuai makna, tempo dan level per kalimat, warna mic, ruang kecil, noise floor tipis |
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

## Narasi

Narasi TTS terdengar kaku karena setiap kalimat memakai lagu yang sama: kata pertama paling tinggi, lalu turun rata
dan jatuh di kata terakhir, termasuk pertanyaan ("…sebesar komodo?" turun 5,8 semitone). `prosody.py` (perlu
`pip install praat-parselmouth`) menurunkan awal kalimat yang selalu tinggi, memberi aksen nada pada kata kunci
("jatuh", "super halus", "Empat puluh persen", "Mustahil", "semeter") dan sedikit memanjangkannya, membuat pertanyaan
benar-benar naik ("komodo?", "kan?"), membiarkan "Kabar buruknya…" dan "kecil…" menggantung, dan membuat "Tepat di
belakangmu." rendah, datar, dan lebih pelan.

Selain itu, narasi TTS mudah dikenali dari jeda yang selalu sama (±0,45 detik di setiap akhir kalimat), tempo dan level yang datar,
dan suara kering di atas hening digital. `humanize_voice.py` mengatasinya tanpa mengubah suara atau kata:

- jeda diatur satu per satu (`PAUSES`): cepat di rentetan payoff, menggantung di "Kabar buruknya…", hening ±0,7 detik
  setelah "Jadi dia jatuh." untuk BUK, jeda komedi sebelum "kan?";
- tempo dan level per kalimat (`LINES`): payoff sedikit lebih cepat dan keras, "Tepat di belakangmu." lebih pelan dan
  lirih, "Mustahil." lebih tegas (rubberband, formant dipertahankan);
- warna mic (low cut, ujung tajam 3 kHz diturunkan, de-esser) dan noise floor sangat tipis di sela kata. Tanpa reverb
  dan tanpa kompresor: keduanya memperpanjang ekor kata sehingga terdengar bergema (ekor 250 -> 680 ms). Expander halus
  justru merapatkan ekornya (±190 ms, lebih kering dari aslinya).

Dari folder studio (`<take>` = file narasi; `words_raw.json` ditulis ulang oleh setiap `voice_local.py`):

```bash
python <engine>/scripts/voice_local.py cicak-komodo --audio <take> --lang id --model small --no-tighten && cp out/cicak-komodo/words_raw.json w-take.json
```

```bash
python src/episodes/cicak-komodo/prosody.py <take> w-take.json pros.wav
```

```bash
python <engine>/scripts/voice_local.py cicak-komodo --audio pros.wav --lang id --model small --no-tighten && cp out/cicak-komodo/words_raw.json w-pros.json
```

```bash
python src/episodes/cicak-komodo/humanize_voice.py pros.wav w-pros.json narasi-final.wav
```

```bash
python <engine>/scripts/voice_local.py cicak-komodo --audio narasi-final.wav --lang id --model small --no-tighten
```

```bash
python <engine>/scripts/plan.py cicak-komodo && python src/episodes/cicak-komodo/sound.py && python <engine>/scripts/sfx.py cicak-komodo && python <engine>/scripts/master.py cicak-komodo
```

`--no-tighten` penting: jedanya sudah diatur, jangan dipotong rata lagi. Pengaturan intonasi, jeda, tempo, dan level ada
di bagian atas `prosody.py` dan `humanize_voice.py`, diberi kunci teks kalimat atau pasangan kata, jadi take lain dari
skrip yang sama langsung memakainya. `sound.py` juga menulis efek yang harus jatuh di jeda setelah kata
(`sound.word_end_events`) ke `sound.events`.

## Catatan

- Ekor digambar ±1,4 m (setengah dari cicak ±2,8–3 m), sedikit lebih pendek dari stickman (±1,7 m), supaya angka
  "semeter lebih" tetap jujur. Skrip menulis "lebih panjang dari si stickman", dan itu tidak cocok dengan 1 meter lebih.
- Klip efek suara semuanya dari `library/sfx` (gratis). `sound.py` menulis `cicak_score.wav`, `fridge_hum.wav`,
  `creak.wav`, `slap.wav` dan `buk.wav` ke `library/sfx/`, jadi jalankan dulu sebelum `sfx.py`.
- BUK sengaja dibuat sebagai momen paling keras. Selain bass, ada harmonik 150–700 Hz supaya tetap terdengar keras di
  speaker HP.

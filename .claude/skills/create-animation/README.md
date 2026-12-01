# create-animation

Skill Claude Code untuk membuat **animasi pendek** dari satu kalimat ide atau naskah sampai jadi MP4 siap unggah:
cerita, suara, daftar shot yang diselaraskan dengan kata, storyboard, animasi yang digambar dengan kode, efek suara,
musik, dan pemeriksaan kualitas. Skill ini menggabungkan delapan skill referensi menjadi satu (lihat `NOTICE.md`).

## Isinya

- **Engine siap pakai (bawaan):** studio Remotion + SVG untuk video explainer, cerita "Bagaimana kalau...?", video
  stickman, dan konten faceless. Format 16:9, 9:16 (Shorts/Reels/TikTok), 1:1, 4:5. Subtitle polos, font offline,
  pustaka ~40 efek suara, dua episode contoh.
- **Suara:** Google Cloud TTS Chirp 3 HD (`voice_cloud.py`, suara Indonesia natural, gratis sampai 1 juta karakter per
  bulan, boleh komersial), model terbuka dari Hugging Face yang jalan di komputer sendiri (`voice_hf.py`, tanpa API key,
  tanpa biaya per karakter), ElevenLabs (berbayar), atau rekam sendiri lalu `voice_local.py` memberi timing tiap kata
  dengan whisper.
- **Panduan engine lain** (diambil dari repo aslinya saat dibutuhkan): anidoodle (32 gaya gambar, loop, motion
  graphic 3D), Blender (karakter 3D kotak-kotak), model video AI (Veo, Kling, Runway, Sora) dengan karakter yang
  dikunci, dan cara meniru gerak animasi referensi frame demi frame.
- **Ilmu kerajinan:** struktur cerita (7 beat What-If, hook-problem-twist-payoff, viral 5 beat, dll.), tata visual,
  prinsip gerak (12 prinsip Disney, easing, koreografi), suara dan mixing, serta gerbang kualitas dan daftar
  "anti-slop" supaya hasil tidak terlihat seperti buatan AI.

## Pasang

```bash
cp -r create-animation ~/.claude/skills/
```

Atau taruh di `.claude/skills/create-animation/` di dalam repo proyek supaya seluruh tim mendapatkannya. Setelah itu
Claude memakai skill ini otomatis setiap kali diminta membuat animasi.

Kebutuhan untuk engine bawaan: Node 18+, ffmpeg, Python 3.9+ dengan `numpy` dan `Pillow`. Opsional:
`ELEVENLABS_API_KEY` (di environment atau file `.env`), `pip install faster-whisper` untuk jalur suara gratis, dan
`pip install voxcpm` untuk TTS Hugging Face (lihat di bawah).

## Contoh perintah ke Claude

```text
Buat animasi pendek 9:16 sekitar 25 detik: "Bagaimana kalau kamu bisa membekukan waktu 5 detik?"
Bikin video stickman 16:9 tentang kenapa kita susah bangun pagi, narasi bahasa Indonesia, pakai suara saya (file rekaman terlampir).
Buat explainer 30 detik untuk produk kami, gaya woodcut, tanpa narasi, hanya musik.
Animasikan tombol "Bayar" ini supaya terasa responsif, jangan berlebihan.
Tiru gerakan hero section di situs ini, tapi pakai konten kami.
```

## Alur kerja singkat (engine bawaan)

```bash
cp -r ~/.claude/skills/create-animation/engines/remotion-studio/studio ./animation-studio
cd animation-studio && npm install
python ~/.claude/skills/create-animation/engines/remotion-studio/scripts/new_episode.py bekukan-waktu --format 9x16 --lang id
```

Lalu Claude menulis naskah → suara → `plan.py` (daftar shot) → `stills.mjs` + `board.py` (storyboard) → animasi →
`sfx.py` (suara) → `master.py` (MP4 final -14 LUFS + laporan). Rincian lengkap ada di `SKILL.md` dan
`references/engine-remotion.md`.

## TTS Bahasa Indonesia dari Hugging Face (`voice_hf.py`)

Model diunduh sekali dari huggingface.co lalu berjalan di komputer sendiri: tanpa akun, tanpa API key, naskah tidak
dikirim ke mana pun.

| Model | Lisensi | Kapan dipakai |
|---|---|---|
| `openbmb/VoxCPM2` (default) | Apache-2.0, **boleh komersial** | suara final yang natural; 6 suara preset, suara dari deskripsi, atau kloning suara dari klip. Unduhan 5 GB, butuh RAM ~8 GB; di CPU 4 core sekitar 3,5 detik kerja per 1 detik suara, di GPU jauh lebih cepat |
| `grandhigh/Chatterbox-TTS-Indonesian` (`--model chatterbox`) | Apache-2.0, **boleh komersial** | kloning suara dari klip (`--ref`); tidak bisa membuat suara dari deskripsi. Unduhan 5 GB; pasang di virtualenv sendiri (`pip install chatterbox-tts faster-whisper`, karena mengunci torch 2.6). Hasilnya diberi watermark Perth yang tidak terdengar |
| `facebook/mms-tts-ind` (`--model mms`) | CC-BY-NC 4.0, **tidak boleh komersial** | draf cepat untuk timing potongan gambar; 145 MB, jalan cepat di CPU apa pun; satu suara datar. Ada juga Jawa, Sunda, Melayu, Minang, Bali |

Dari folder studio:

```bash
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
```

```bash
pip install voxcpm faster-whisper
```

```bash
python <skill>/engines/remotion-studio/scripts/voice_hf.py <slug> --samples
```

Dengarkan `out/<slug>/voice-samples/hf-*.wav` (pria-hangat, wanita-ceria, pria-misteri, wanita-lembut, pemuda-santai,
kakek-bijak), lalu pilih satu:

```bash
python <skill>/engines/remotion-studio/scripts/voice_hf.py <slug> --voice pria-hangat
```

Seluruh naskah dikloning dari sampel yang dipilih, jadi suaranya sama persis dengan yang didengar. Hasilnya
`public/<slug>/voice_hf.wav`, lalu skrip otomatis menjalankan `voice_local.py` (timing tiap kata) dan menyebut kata
naskah yang tidak terdengar kembali. Opsi lain: `--voice "A calm old woman, slow and warm"` (suara baru dari
deskripsi, tulis dalam bahasa Inggris), `--ref suaraku.wav --ref-text "isi klip"` (kloning suara sendiri), `--seed 8`
(take lain), `--speed 1.1`, `--model mms` (draf cepat). Angka tulis sebagai kata ("lima detik", bukan "5 detik").
Pengaturan bisa disimpan di `episode.json`:
`"voice": {"provider": "hf", "model": "voxcpm2", "id": "pria-hangat", "seed": 7}`.

### Kecepatan dan pelafalan

- **Kecepatan:** `--speed 1.1` (lebih cepat) atau `--speed 0.9` (lebih lambat) meregangkan hasil akhir tanpa mengubah
  nada suara. Prosesnya instan karena potongan suara diambil dari cache. Panjang jeda diatur dengan `"pace"` dan
  `"gaps"` di `episode.json`. Jangan menulis instruksi seperti "(speaking faster)" di naskah: efeknya hampir tidak
  ada, dan saat kloning dengan teks referensi instruksi itu malah ikut dibacakan.
- **Pelafalan:** VoxCPM2 tidak menerima fonem, jadi kata yang salah ucap ditulis ulang khusus untuk suara.
  Subtitle tetap memakai ejaan asli:

  ```json
  "pronounce": {"Mug": "Mag", "AI": "e-ai", "YouTube": "yutub", "upload": "aplod", "weekend": "wiken"}
  ```

  Kunci ditulis persis seperti di naskah (huruf besar-kecil berpengaruh). Whisper selalu menulis kata serapan dengan
  ejaan kamus, jadi hasil pelafalannya harus dicek dengan telinga.
- **E pepet:** VoxCPM2 kadang membaca e pepet sebagai é ("halte" jadi "haltE"), dan ejaan pengganti tidak bisa
  memperbaikinya ("haltə" malah jadi "halta"). Secara keseluruhan VoxCPM2 tetap dinilai paling wajar oleh pendengar
  asli, jadi tetap menjadi default. Untuk kata yang salah ucap, ubah kalimatnya ("tempat tunggu bus" untuk "halte").
  Pembanding yang bisa dicoba: `--model chatterbox --ref klip.wav` (e pepet benar, suara kloning yang sama) atau
  Google Chirp 3 HD (`voice_cloud.py`, suara Indonesia asli, tanpa kloning).

### Kloning suara dari klip

Pakai hanya suara yang boleh Anda pakai: suara sendiri, atau suara orang yang sudah memberi izin.

1. **Buang musik latarnya dulu.** Klip dari video jadi biasanya ada musik di bawah suara, dan musik itu ikut
   terkloning:

   ```bash
   pip install "audio-separator[cpu]"
   ```

   ```bash
   audio-separator klip.mp3 --model_filename Kim_Vocal_2.onnx --output_format WAV
   ```

2. **Potong 8-15 detik kalimat utuh** dari file `(Vocals)`, satu pembicara (`-ss` ditaruh sebelum `-i`):

   ```bash
   ffmpeg -ss 39.2 -to 50.45 -i "klip_(Vocals)_Kim_Vocal_2.wav" -ac 1 -ar 24000 ref.wav
   ```

3. **Kloning** dengan VoxCPM2 (sertakan isi ucapan klip supaya paling mirip):

   ```bash
   python <skill>/engines/remotion-studio/scripts/voice_hf.py <slug> --ref ref.wav --ref-text "isi ucapan di klip"
   ```

   atau dengan Chatterbox Indonesia (di virtualenv-nya sendiri):

   ```bash
   python <skill>/engines/remotion-studio/scripts/voice_hf.py <slug> --model chatterbox --ref ref.wav
   ```

Hasil uji pada narasi cerita 63 detik bermusik (skor kemiripan suara 0-1; dua bagian berbeda dari suara asli = 0,939):
VoxCPM2 0,887 dan semua kata benar; Chatterbox 0,870 dengan satu suku kata hilang; Chatterbox tanpa membuang musik
0,845 dengan dua kata berubah.

## Biaya

| Bagian | Biaya |
|---|---|
| Menggambar, animasi, render, efek suara dari pustaka | gratis (berjalan di komputer sendiri) |
| Suara dari rekaman sendiri / TTS gratis + whisper | gratis |
| Suara Hugging Face (`voice_hf.py`) | gratis, jalan di komputer sendiri (VoxCPM2 dan Chatterbox boleh komersial; MMS hanya non-komersial) |
| Suara Google Chirp 3 HD | gratis sampai 1 juta karakter per bulan (billing project harus aktif), sesudahnya berbayar |
| Suara ElevenLabs | sekitar 0,2 kredit per karakter (naskah 356 karakter ≈ 78 kredit) |
| Model video AI | sesuai tarif penyedianya; skill mewajibkan storyboard disetujui dulu supaya kredit tidak terbuang |

Catatan lisensi: paket gratis ElevenLabs tidak untuk komersial; Remotion gratis untuk individu dan perusahaan sampai
3 orang (di atas itu perlu lisensi perusahaan).

## Struktur folder

| Path | Isi |
|---|---|
| `SKILL.md` | instruksi utama untuk Claude: intake, pemilihan engine, hukum-hukum, pipeline, serah terima |
| `references/` | panduan rinci: cerita, visual, gaya, gerak, suara, kualitas, dan tiap engine |
| `engines/remotion-studio/studio/` | proyek Remotion yang disalin per proyek |
| `engines/remotion-studio/scripts/` | skrip pipeline (scaffold, suara, plan, storyboard, sfx, mixcheck, motion grid, master) |
| `scripts/` | alat bantu lintas engine: `motionscan.py` (deteksi bagian diam/frame meloncat), `stemcheck.py` (cek musik/efek menutupi suara), `bgm.py` (musik latar gratis), `capture_html.js` (halaman HTML jadi MP4 frame demi frame) |
| `evals/` | tiga kasus uji untuk `claude plugin eval` |
| `NOTICE.md` | sumber dan lisensi tiap bagian |

# create-animation

Skill Claude Code untuk membuat **animasi pendek** dari satu kalimat ide atau naskah sampai jadi MP4 siap unggah:
cerita, suara, daftar shot yang diselaraskan dengan kata, storyboard, animasi yang digambar dengan kode, efek suara,
musik, dan pemeriksaan kualitas. Skill ini menggabungkan delapan skill referensi menjadi satu (lihat `NOTICE.md`).

## Isinya

- **Engine siap pakai (bawaan):** studio Remotion + SVG untuk video explainer, cerita "Bagaimana kalau...?", video
  stickman, dan konten faceless. Format 16:9, 9:16 (Shorts/Reels/TikTok), 1:1, 4:5. Subtitle polos, font offline,
  pustaka ~40 efek suara, dua episode contoh.
- **Suara:** Google Cloud TTS Chirp 3 HD (`voice_cloud.py`, suara Indonesia natural, gratis sampai 1 juta karakter per
  bulan, boleh komersial), ElevenLabs (berbayar), atau rekam sendiri lalu `voice_local.py` memberi timing tiap kata
  dengan whisper.
- **Panduan engine lain** (diambil dari repo aslinya saat dibutuhkan): anidoodle (32 gaya gambar, loop, motion
  graphic 3D), Blender (karakter 3D kotak-kotak), model video AI (Veo, Kling, Runway, Sora) dengan karakter yang
  dikunci, dan cara meniru gerak animasi referensi frame demi frame.
- **Ilmu kerajinan:** struktur cerita (7 beat What-If, hook-problem-twist-payoff, viral 5 beat, dll.), tata visual,
  prinsip gerak (12 prinsip Disney, easing, koreografi), suara dan mixing, serta gerbang kualitas.
- **Anti-slop** (`references/anti-slop.md`): supaya hasil tidak terasa "dibuat AI". Mencakup naskah (pembuka klise
  seperti "Tahukah kamu" atau "Bayangkan jika", "bukan sekadar X, melainkan Y", "Pelajarannya?", "tulis di kolom
  komentar", bahasa laporan seperti "hal tersebut" dan "merupakan"), metafora visual pasaran (bola lampu di atas
  kepala, roda gigi di otak, panah naik), suara (whoosh di setiap potongan, musik korporat), prompt video AI
  ("cinematic, 8k, masterpiece"), sampai caption posting (#fyp, deretan emoji). Alat `scripts/slopcheck.py`
  menghitung ciri-ciri itu secara otomatis dalam bahasa Indonesia dan Inggris, sebelum kredit suara terpakai.

## Pasang

```bash
cp -r create-animation ~/.claude/skills/
```

Atau taruh di `.claude/skills/create-animation/` di dalam repo proyek supaya seluruh tim mendapatkannya. Setelah itu
Claude memakai skill ini otomatis setiap kali diminta membuat animasi.

Kebutuhan untuk engine bawaan: Node 18+, ffmpeg, Python 3.9+ dengan `numpy` dan `Pillow`. Opsional:
`ELEVENLABS_API_KEY` (di environment atau file `.env`), dan `pip install faster-whisper` untuk jalur suara gratis.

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

Lalu Claude menulis naskah → `slopcheck.py` (cek slop sebelum suara dibuat) → suara → `plan.py` (daftar shot) → `stills.mjs` + `board.py` (storyboard) → animasi →
`sfx.py` (suara) → `master.py` (MP4 final -14 LUFS + laporan). Rincian lengkap ada di `SKILL.md` dan
`references/engine-remotion.md`.

## Biaya

| Bagian | Biaya |
|---|---|
| Menggambar, animasi, render, efek suara dari pustaka | gratis (berjalan di komputer sendiri) |
| Suara dari rekaman sendiri / TTS gratis + whisper | gratis |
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
| `scripts/` | alat bantu lintas engine: `slopcheck.py` (cek ciri "buatan AI" di naskah, `.srt`, prompt, caption, rencana suara, dan kode UI), `motionscan.py` (deteksi bagian diam/frame meloncat), `stemcheck.py` (cek musik/efek menutupi suara), `bgm.py` (musik latar gratis), `capture_html.js` (halaman HTML jadi MP4 frame demi frame) |
| `evals/` | empat kasus uji untuk `claude plugin eval` (termasuk naskah bahasa Indonesia tanpa slop) |
| `NOTICE.md` | sumber dan lisensi tiap bagian |

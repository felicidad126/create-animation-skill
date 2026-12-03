# create-animation (Claude Code skill)

Skill Claude Code untuk membuat animasi pendek dari satu kalimat ide sampai MP4 siap unggah: naskah, suara, daftar shot,
storyboard, animasi yang digambar dengan kode (Remotion + SVG), efek suara, musik, dan pemeriksaan kualitas,
termasuk pemeriksaan anti-slop supaya naskah, gambar, dan suaranya tidak terasa dibuat AI.
Gabungan delapan skill referensi; sumber dan lisensi ada di `.claude/skills/create-animation/NOTICE.md`.

## Pasang

Untuk diri sendiri:

```bash
git clone https://github.com/felicidad126/create-animation-skill
cp -r create-animation-skill/.claude/skills/create-animation ~/.claude/skills/
```

Untuk satu proyek/tim: salin folder `.claude/skills/create-animation/` ke repo proyek. Claude Code memakainya otomatis
setiap kali diminta membuat animasi ("buat animasi pendek 9:16 tentang ...").

Panduan lengkap (Bahasa Indonesia): `.claude/skills/create-animation/README.md`.

## ps1-lyric

`.claude/skills/ps1-lyric/` adalah skill video lirik 9:16 bergaya terminal PowerShell ("motion lirik"): tiap baris
lirik diketik sebagai keluaran perintah yang jadi metaforanya, tepat saat kata itu dinyanyikan. Pasang dengan cara
yang sama (`cp -r create-animation-skill/.claude/skills/ps1-lyric ~/.claude/skills/`), lalu ketik `/ps1-lyric` dan
tempel liriknya. Panduan: `.claude/skills/ps1-lyric/README.md`.

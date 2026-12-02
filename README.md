# create-animation (Claude Code skill)

Skill Claude Code untuk membuat animasi pendek dari satu kalimat ide sampai MP4 siap unggah: naskah, suara, daftar shot,
storyboard, animasi yang digambar dengan kode (Remotion + SVG), efek suara, musik, dan pemeriksaan kualitas.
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

## Skill kedua: ps1-lyric

`/ps1-lyric` membuat video lirik 9:16 bergaya terminal PowerShell dari lirik dan file lagu Anda: setiap baris diketik
sebagai keluaran perintah yang jadi metaforanya, dan setiap kata diketik tepat saat dinyanyikan. Pasang dengan cara
yang sama:

```bash
cp -r create-animation-skill/.claude/skills/ps1-lyric ~/.claude/skills/
```

Panduan: `.claude/skills/ps1-lyric/README.md`. Contoh hasilnya ada di `contoh/motion-demo` (komposisi
`LirikSlowDancing`).

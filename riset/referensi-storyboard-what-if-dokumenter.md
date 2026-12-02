# Referensi storyboard: "Bagaimana kalau…?" absurd, gaya dokumenter serius

Tahap: sebelum storyboard. Premis belum dipilih. Isi dokumen ini: referensi format, bahasa visual, dan narasi, lalu
semuanya diterjemahkan ke template shot 15–25 detik (9:16) yang tinggal diisi begitu premis dipilih. Aturan yang
dirujuk ada di `.claude/skills/create-animation/` (struktur What-If 7 bagian di `references/story-and-script.md` §3A,
kode shot di `references/visual-grammar.md` §9–10, checklist storyboard di §13).

## 1. Cek klaim tren

- **OpusClip**, "17 Viral AI Video Styles of 2026" (terbit 12 Mei 2026, diperbarui 24 Nov 2026), gaya #15 "Surreal
  'what if' scenarios". Contohnya lumba-lumba yang bekerja di kantor dan bulan dari keju. Soal tren, mereka hanya
  menulis "Still climbing on TikTok." **Tidak ada angka.** Template prompt mereka: *"Photorealistic scene of [absurd
  counterfactual] treated as if completely normal"*, ditambah sinematografi dokumenter dan detail waktu atau lokasi.
- **Revid**, "Funny AI Videos: 8 Comedy Formats" (diperbarui 6 Nov 2026), menyebut format "what if" sebagai *logic
  ladder*. Contoh prompt mereka memakai *"serious news-report narration"*. Data 176.367 TikTok milik mereka tidak
  dikaitkan ke format ini. Risiko yang mereka catat: konsekuensi karangan bisa dibaca orang sebagai berita.
- **Kesimpulan:** "masih naik" adalah penilaian vendor dan belum ada data independen. Jangan tulis "lagi trending"
  sebagai fakta di caption atau pitch.

## 2. Referensi format (karya yang sudah ada)

| Karya | Kenapa relevan | Yang kita ambil | Yang tidak kita ambil |
|---|---|---|---|
| **xkcd *What If?*** (Randall Munroe; blog sejak 2012, buku 2014 dan 2022, channel YouTube animasi sejak Nov 2023) | Definisi format ini: *"serious scientific answers to absurd hypothetical questions"*. Pertanyaan diambil sangat harfiah, lalu dijawab serius | Jawaban serius dengan hitungan nyata; satu diagram sederhana untuk momen sains | Pertanyaan mereka, gaya gambar stick figure khas xkcd, dan karakter mereka. Cek dulu premis kita belum pernah dijawab di arsip what-if.xkcd.com |
| ***Doomed: a biological cartoon!*** (El Señor Studio, sutradara Guillermo García Carsi, 2013, 10 menit, 3D) | Narator dokumenter yang *"dulcet, unimpressed"* dan serius, berlawanan dengan visual yang jenaka. Tiap makhluk punah karena instingnya sendiri | Kontras nada: narator tidak pernah ikut tertawa. Leluconnya ada di jarak antara narasi yang yakin dan nasib makhluknya | Desain makhluk dan struktur episodenya |
| ***Our Wonderful Nature*** (film pendek animasi ±5 menit, diulas Film Threat 2009) | Animasinya sangat realistis dan dimainkan lurus seperti program alam biasa sampai twist. Kamera mengitari pertarungan dalam slow motion | "Main lurus dulu": 2–3 shot pertama harus terasa seperti dokumenter sungguhan sebelum absurditasnya terlihat. Satu slow motion untuk puncak | Slow motion berputar ala *Matrix*, yang oleh pengulasnya pun disebut klise |
| **Genre "wildlife commentary spoof"** (parodi narasi dokumenter alam; contoh live action: *In Nature's Planet*) | Narasi khidmat atau berbisik untuk hal remeh adalah konvensi yang langsung dikenali penonton | Pola kalimat narasi (lihat §4) | **Meniru suara narator nyata** (misalnya David Attenborough). Itu orang nyata; cukup deskripsikan kualitas suaranya |
| **Revid "logic ladder"** | Hook: pertanyaan dalam satu kalimat dan konsekuensi visual pertamanya langsung muncul. Naik: perubahan fisik → masalah rumah tangga → masalah publik. Payoff: dorong ke hasil absurd, lalu tahan gambar terakhir | Tangga eskalasi ini cocok untuk beat 1–3 What-If (demo kecil → berguna → sedikit ganjil) | Label tahap di caption, karena melanggar aturan teks skill (hukum 4) |
| **Template OpusClip** | "Absurd treated as completely normal" plus detail waktu dan lokasi | Tiap shot punya penanda waktu atau lokasi, tetapi lewat suara atau benda di dunia cerita, bukan teks melayang | Gaya fotorealistis AI (kita pakai studio SVG kecuali diputuskan lain) |
| **Video "dokumenter alam" palsu buatan AI** (era Veo 3: klip kelinci di trampolin yang ditonton 200 juta kali lebih di TikTok) | Bukti penonton menikmati bahasa visual dokumenter alam untuk hal absurd | — | Peringatan: peneliti (jurnal *Conservation Biology*) khawatir video semacam ini menyesatkan orang soal satwa nyata. Karena itu fiksi kita harus jelas fiksi (gaya gambar stylized, premis jelas mustahil), dan fakta sainsnya harus benar |

## 3. Bahasa visual dokumenter → shot di studio

| Ciri dokumenter | Asal | Terjemahan ke studio (kode shot `visual-grammar.md` §9) |
|---|---|---|
| Lensa tele panjang, mengamati dari jauh seperti kamera yang bersembunyi | Juru kamera satwa (ASC \*): lensa Canon 50–1000 mm jadi pilihan tetap | `ws` atau `mls` dengan foreground gelap yang blur (daun, tepi meja, kusen pintu) mengisi ±⅓ frame (`Foreground`, `Bokeh` di `engine/kit.tsx`). Kamera `drift` (handheld kecil, ±5–8 px) ditambah `creep` |
| Close-up mata memenuhi frame membangun empati | Juru kamera *Planet Earth III* (British Cinematographer \*) | `ecu` mata subjek tepat sebelum atau sesudah belokan |
| Slow motion dipakai hemat, "tiap shot harus membantu cerita" | Neil Rettig, juru kamera satwa \* | Satu *speed ramp* saja per film, di momen paling indah sekaligus absurd |
| Establishing: subjek ditempatkan di lanskapnya (drone, gimbal) | Praktik umum film satwa (drone dan gimbal) \* | `ews`, `high`, atau `top` di shot pertama |
| Editing lambat (*Planet Earth* memakai separuh jumlah cut biasa) | Alastair Fothergill, produser *Planet Earth* \* | **Bertentangan dengan tempo Shorts** (≥27 cut per menit). Keputusan: tiap shot *terlihat* dokumenter (tele, pelan, mengamati), tetapi cut tetap bertempo Shorts di cold open. Boleh satu hold 3–4 detik di shot slow motion, asal ada aksi di dalamnya |
| Mockumentary: handheld, kamera bereaksi sedikit telat, framing agak di luar tengah | Soundstripe, PremiumBeat, tesis tentang mockumentary | `drift`. Di momen kejutan kamera "terlambat": subjek keluar frame dulu, kamera menyusul 4–6 frame kemudian. `crash_in` sekali untuk reaksi |
| Lower third, judul bab, peta berlabel, overlay data | Konvensi dokumenter | **Dilarang oleh hukum 4 skill.** Gantinya: tulisan pada benda di dunia cerita (papan klip peneliti, label spesimen di toples, papan museum, layar TV di dalam adegan), satu saja dan muncul tepat di katanya. Momen sains memakai set `schematic`: diagram dengan garis yang sama dengan film |

\* Ditemukan lewat hasil pencarian atas artikel ASC ("Documenting Nature") dan British Cinematographer (*Planet Earth III*). Halaman aslinya kosong atau menolak akses (403) dari sini, jadi kutipannya belum dibaca langsung. Isinya praktik umum film satwa; atribusi nama perlu dicek sebelum dikutip ke luar.

## 4. Narasi dan suara

**Gaya kalimat.** Kalimat masa kini, tenang, khidmat; angka spesifik; tanpa tanda seru. Narator tidak pernah
menunjukkan bahwa ia tahu ini lucu. Pola kalimat:

- Pembuka observasi, berisi waktu dan lokasi: *"Pukul enam pagi. Sebuah dapur di Bekasi."*
- Hal absurd diperlakukan sebagai kebiasaan: *"Seperti setiap pagi, ia…"*, *"Tidak ada yang menyadarinya."*
- Pujian berlebihan untuk hal remeh: *"Sebuah keajaiban evolusi."*
- Nama ilmiah karangan boleh dipakai sebagai lelucon asal jelas bercanda. Fakta di belokan tetap harus nyata.
- Belokan: *"Tapi…"* + satu fakta nyata dengan angka + *"Ini nyata."* (pola beat 4 dari skill).
- Akhir: pertanyaan atau ancaman, bukan penyelesaian.

**Suara narator.** Ini menyimpang dari default skill (What-If biasanya memakai narator ceria). Untuk format ini:
suara rendah, pelan (±2,3–2,5 kata per detik), deadpan. Dengan Chirp 3 HD, dengarkan dulu
`voice_cloud.py --samples` dan pilih suara yang berat dan tenang. Anggaran kata untuk 20 detik: ±45–50 kata.

**Musik.** Bukan pizzicato ceria 110 bpm. Pakai bed orkestra atau ambient megah ala dokumenter alam, yang terlalu
serius untuk subjeknya. Musik dipotong mati di kata belokan (aturan skill tetap berlaku), lalu tinggal ambience.

**Ambience dan efek.** Terdengar seperti rekaman lapangan: jangkrik, kipas angin, motor lewat. Efek minimal dan
realistis, bukan efek kartun, kecuali satu hit di payoff.

## 5. Template storyboard 15–25 detik (What-If 7 bagian × dokumenter)

Detik berikut hanya patokan. Waktu sebenarnya mengikuti kata di rekaman suara (cut jatuh tepat di katanya).

| # | Detik | Beat | Shot dan kamera | Yang terlihat | Narasi (pola) | Suara |
|---|---|---|---|---|---|---|
| S1 | 0,0–2,0 | 1 cold open | `ews` tinggi seperti dari drone, `creep` | Tempat biasa (kompleks rumah, kantor, sawah) dalam cahaya pagi. Subjek absurd sudah ada di frame, kecil | "Pukul 06.12. [lokasi]." | Ambience dan musik dokumenter mulai di frame 0 |
| S2 | 2,0–3,5 | 1 | `mls` tele, foreground blur, `drift` | Subjek absurd melakukan kegiatan sehari-hari dan diperlakukan normal | "[Subjek] memulai harinya." | |
| S3 | 3,5–5,0 | 1, demo 1 (kecil) | `ins` | Detail kecil yang membuktikan absurditasnya, berupa benda di dunia cerita | Satu kata atau diam | Satu efek realistis |
| S4 | 5,0–7,0 | 1, demo 2 (rumah tangga) | `ms`, kamera telat menyusul | Manusia biasa bereaksi datar atau terganggu | Kalimat "seperti biasa" | |
| S5 | 7,0–9,0 | 1, demo 3 (publik, mulai ganjil) | `ws` sudut rendah | Eskalasi ke ruang publik | Pujian berlebihan | |
| S6 | 9,0–12,0 | 2 premis | `cu` atau `two`, ada benda di dunia cerita | Wajah atau benda yang menjadi inti pertanyaan | "Bagaimana kalau …?" dan satu aturan | |
| S7 | 12,0–14,5 | 3 fun, puncak | `ws` dengan *speed ramp* slow motion | Momen paling indah sekaligus absurd, frame yang bakal di-screenshot orang | Narator terpukau | Musik di puncaknya |
| S8 | 14,5–17,0 | 4 belokan sains | `schematic` | Angka nyata diperagakan sebagai diagram | "Tapi… [fakta dan angka]. Ini nyata." | Musik mati di "Tapi" |
| S9 | 17,0–19,0 | 4 konsekuensi | `ecu` mata subjek | Momen sadar | | Sunyi, hanya ambience |
| S10 | 19,0–22,0 | 5–7 dilipat | `ws` statis (`lock`), lalu `crash_in` atau ditahan | Ancaman atau pertanyaan; ditahan ±1 detik setelah kata terakhir | "[pertanyaan untuk penonton]?" | Ambience dan satu hit |

Rotasinya: `ews → mls → ins → ms → ws rendah → cu → ws slow-mo → schematic → ecu → ws`. Tidak ada dua shot
bersebelahan dengan ukuran dan sudut yang sama (sesuai `visual-grammar.md` §10).

## 6. Checklist saat menggambar board (tambahan khusus format ini)

- [ ] Dua shot pertama, dengan suara dimatikan, terbaca sebagai "dokumenter sungguhan" kecuali satu detail absurd.
- [ ] Satu elemen terang per frame, yaitu subjek absurdnya.
- [ ] Fiksi jelas fiksi; fakta sains benar dan tercatat di `science` pada `episode.json` beserta sumbernya.
- [ ] Tidak ada lower third, judul bab, atau label melayang. Teks hanya subtitle polos dan paling banyak satu tulisan
      pada benda di dunia cerita.
- [ ] Tidak meniru suara narator nyata, tidak memakai pertanyaan dari xkcd, tidak ada merek atau orang nyata.
- [ ] Akhir berupa pertanyaan atau ancaman.
- [ ] Ditambah checklist umum di `visual-grammar.md` §13.

## 7. Calon premis

Angka di tabel ini belum masuk ledger. Wajib dicek ke sumber primer sebelum naskah dikunci.

| Premis | Kenapa cocok untuk dokumenter | Belokan sains | Biaya produksi di studio |
|---|---|---|---|
| **"Bagaimana kalau cicak di rumahmu sebesar komodo?"** | Cicak adalah "satwa liar" yang sangat Indonesia; dokumenter alam di langit-langit dapur | Labonte dkk. 2016 (*PNAS*), 225 spesies: makin besar hewannya, makin besar porsi tubuh yang harus berupa bantalan lengket. Tokek dan cicak sudah mendekati batas ukuran. Hewan seberat manusia butuh ±40% permukaan tubuhnya berupa bantalan (ekstrapolasi, bukan pengukuran). Payoff: cicak raksasa jatuh dari plafon | Perlu rig hewan baru (cicak), belum ada di studio |
| **"Bagaimana kalau manusia bisa berfotosintesis?"** | Perilaku manusia diamati seperti satwa: "kawanan pegawai kantor bermigrasi ke trotoar untuk berjemur" | Lindsay Turnbull (Oxford) lewat *Live Science*: kulit ±1,6 m² hanya memenuhi ±1% kebutuhan energi harian; untuk kenyang butuh kulit seluas lapangan tenis | Paling murah: memakai cast stick figure dan set yang sudah ada (`rooftop`, `kitchen`, `classroom`) |
| Premis dari tim | | | |

## Sumber

- [OpusClip: 17 Viral AI Video Styles of 2026](https://www.opus.pro/blog/viral-ai-video-styles-2026)
- [Revid: Funny AI Videos, 8 Comedy Formats](https://www.revid.ai/blog/funny-ai-videos)
- [Wikipedia: What If? (book)](https://en.wikipedia.org/wiki/What_If%3F_(book))
- [xkcd: what if? the book(s)](https://www.xkcd.com/what-if/)
- [Plugged In: ulasan channel xkcd's What If?](https://www.pluggedin.com/youtube-reviews/xkcds-what-if/)
- [TheTVDB: xkcd's What If?](https://www.thetvdb.com/dereferrer/series/443317)
- [Short of the Week: Doomed, a biological cartoon!](https://www.shortoftheweek.com/2013/02/27/doomed-a-biological-cartoon/)
- [Film Threat: Our Wonderful Nature](https://filmthreat.com/uncategorized/our-wonderful-nature/)
- [TV Tropes: Wildlife Commentary Spoof](https://www.tvtropes.org/pmwiki/pmwiki.php/Main/WildlifeCommentarySpoof)
- [Boing Boing: In Nature's Planet](https://boingboing.net/2020/10/13/in-nature-planet-kevin-james-spoofs-overwrought-documentaries.html)
- [ASC: Documenting Nature](https://theasc.com/articles/documenting-nature) (tidak bisa dibuka dari sini)
- [British Cinematographer: Planet Earth III](https://britishcinematographer.co.uk/supplement_posts/planet-earth-iii/) (tidak bisa dibuka dari sini)
- [Soundstripe: How to Make a Mockumentary](https://www.soundstripe.com/blogs/how-to-make-a-mockumentary)
- [PremiumBeat: 11 tips for making a mockumentary](https://www.premiumbeat.com/blog/11-tips-making-mockumentary/)
- [Notebookcheck: AI-generated nature documentaries on Instagram and TikTok](https://www.notebookcheck.net/Instagram-and-TikTok-AI-generated-nature-documentaries-are-becoming-an-issue.1294910.0.html)
- [PetaPixel: AI video of bunnies on a trampoline](https://petapixel.com/2025/07/31/people-are-falling-for-an-ai-video-of-bunnies-bouncing-on-a-trampoline)
- [Fstoppers: researchers warn about AI animal videos](https://fstoppers.com/animal/researchers-warn-ai-animal-videos-are-harming-real-wildlife-science-and-903699)
- [Labonte dkk. 2016, PNAS (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4747726)
- [University of Cambridge: why Spider-Man can't exist](https://www.cam.ac.uk/research/news/why-spider-man-cant-exist-geckos-are-size-limit-for-sticking-to-walls)
- [Live Science: What if humans had photosynthetic skin?](https://www.livescience.com/what-if-humans-had-green-skin-photosynthesis.html)

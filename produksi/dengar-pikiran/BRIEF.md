# Brief: "Bagaimana kalau kamu bisa mendengar pikiran orang?"

Episode Pip berikutnya, dari riset `riset/pip-tema-berikutnya.md` (kandidat 1). Ini bahan pra-produksi: brief, naskah,
buku fakta, daftar shot, rencana suara, dan daftar aset yang perlu dibuat. Belum ada suara, gambar, atau render.
Spesifikasi yang dibaca studio ada di `episode.json`. Durasi dan potongan di bawah dihitung dari **perkiraan** timing
(2,6 kata per detik, tanpa jeda); setelah suara asli dibuat, `plan.py` menghitung ulang semuanya dari kata-kata.

## 1. Brief

| | |
|---|---|
| JUDUL | BAGAIMANA KALAU / BISA DENGAR PIKIRAN? |
| LOGLINE | menguping -> dikuping (Pip mendengar semua orang, lalu ada yang mendengar Pip) |
| STRUKTUR | A. What-If 7-beat, versi short (beat 1-4 penuh, beat 5-7 dilipat ke baris terakhir) |
| DURASI / FORMAT / BAHASA | sekitar 27 detik (perkiraan) / 9:16 1080x1920 / Bahasa Indonesia |
| PENONTON | 13-25 tahun, penonton Shorts/Reels/TikTok, tidak perlu latar sains |
| AKHIR | ancaman: pikiran asing "Aku tahu kamu bisa dengar." dan pria berjas di luar jendela |
| HOOK (baris 1) | "Ulanganmu masih kosong." (benda konkret: kertas ulangan kosong) |
| TURN | "Itu nyata." di sekitar detik 20, lalu "Kelasmu? Tiga puluh orang." |
| TOKEN | kata kekuatan "Dengar". Ditanam tiga kali di mulut Pip, kembali di akhir dalam pikiran orang lain |
| ENGINE | studio Remotion bawaan, gaya dusk stick-figure seri Pip |

**Tiga kalimat.**
1. Dengan satu kata, "Dengar", Pip bisa mendengar pikiran orang: jawaban ulangan, martabak yang sebenarnya diinginkan
   adiknya, dan pujian Mo yang ternyata bohong.
2. Satu orang punya lebih dari enam ribu pikiran sehari, dan kelas Pip berisi tiga puluh orang: semua pikiran itu
   menyerbu kepalanya sekaligus.
3. Lalu semuanya sunyi, dan satu pikiran masuk: "Aku tahu kamu bisa dengar." Seorang pria berjas berdiri di luar
   jendela.

**Detail khas film ini** (supaya tidak terlihat seperti episode lain yang diisi ulang): cincin tipis warna amber,
sewarna tali hoodie Pip, yang bergerak dari kepala orang ke Pip setiap kali sebuah pikiran terdengar. Kekuatannya
punya satu kata ("Dengar"), satu bunyi (`power_hum`), dan satu tampilan (cincin amber + dunia sedikit meredup).

## 2. Naskah

47 kata, 315 karakter (biaya suara: gratis lewat Chirp 3 HD atau rekaman sendiri; ElevenLabs sekitar 63 kredit).
Lolos `slopcheck.py` tanpa temuan. Masih perlu dibaca keras-keras oleh manusia.

| Beat | Baris | Gambar | Detik (perkiraan) |
|---|---|---|---|
| 1 demo 1 (egois) | Ulanganmu masih kosong. Dengar. Pikiran juara kelas: C. | kertas kosong; mata Pip menyala amber; cincin dari kepala anak di depan; pensil menulis C | 0,0-4,7 |
| 1 demo 2 (berguna) | Adikmu bilang terserah. Dengar. Martabak. | adik mengangkat bahu; cincin dari kepalanya; kotak martabak terbuka | 4,7-8,3 |
| 1 demo 3 (menyakitkan) | Mo bilang gambarmu keren. Dengar. Jelek banget. | Mo mengacungkan gambar kucing buatan Pip; senyumnya tetap, cincin keluar; wajah Pip jatuh | 8,3-12,3 |
| 2 premis | Bagaimana kalau kamu bisa mendengar pikiran orang? | kartu judul bersuara di atas kota senja; jendela-jendela berkedip cincin amber satu per satu | 12,3-16,3 |
| 4 turn | Satu orang punya lebih dari enam ribu pikiran sehari. Itu nyata. Kelasmu? Tiga puluh orang. | satu kepala mengirim cincin makin cepat; Pip menghitung lalu berhenti; semua kepala di kelas menyala | 16,3-23,0 |
| 5-7 dilipat | Aku tahu kamu bisa dengar. | Pip menutup telinga, lalu sunyi total; pria berjas di luar jendela | 23,0-26,8 |

**Catatan suara untuk pembaca/TTS.**
- "C" dibaca nama huruf Indonesia ("ce"). Cek di transkrip whisper (`out/dengar-pikiran/heard.json`) bahwa hurufnya
  tidak hilang.
- Tiga kata "Dengar." dibaca pendek dan datar, sama persis setiap kali: itu tata bahasa kekuatannya.
- "Jelek banget." dan "Martabak." adalah isi pikiran orang lain: lebih pelan, lebih dekat ke mikrofon.
- Jeda terpanjang di film ada sebelum "Aku tahu kamu bisa dengar." (diatur 1,2 detik di `gaps`). Baris itu lebih
  rendah dan lebih lambat dari semua baris lain.
- Opsional, kalau ingin lebih kuat: baris terakhir direkam dengan suara lain (pria dewasa) sebagai klip terpisah.
  Itu menambah satu langkah di mixing; untuk versi pertama cukup satu narator.

## 3. Buku fakta

| Klaim di naskah | Sumber dan hitungan |
|---|---|
| "Satu orang punya lebih dari enam ribu pikiran sehari." | Tseng & Poppenk, Queen's University, *Nature Communications* 2020 (DOI 10.1038/s41467-020-17255-9). Mereka melacak perpindahan "keadaan otak" dengan fMRI dan memperkirakan rata-rata sekitar 6.200 pikiran per hari. 6.200 lebih dari 6.000, jadi "lebih dari enam ribu" dibulatkan ke arah yang jujur. Ringkasan resmi: https://www.queensu.ca/gazette/stories/discovery-thought-worms-opens-window-mind (diambil 10 Desember 2026). |
| "Kelasmu? Tiga puluh orang." | Bukan klaim fakta: jumlah murid adalah latar cerita. Gambar tidak boleh membantahnya: jangan tampilkan kelas utuh dengan jumlah anak yang bisa dihitung; deretan bangku keluar dari bingkai. |

Yang disederhanakan: angka 6.200 adalah perkiraan dari perpindahan pola otak, bukan hitungan langsung isi pikiran.
Tulis "perkiraan studi Queen's University, 2020" di deskripsi video, bukan di layar.

## 4. Pemeran dan tempat

| Siapa | Kostum di kit | Muncul di |
|---|---|---|
| Pip (hero) | `LOOKS.pipHood`: hoodie gelap, tali mustard | semua shot |
| Adik | `LOOKS.sis`, skala sekitar 0,7 dari Pip | S5-S7 |
| Mo (sahabat) | `LOOKS.mo`: rambut ikal, jaket zaitun, headphone di leher | S8-S9 |
| Pria berjas | `LOOKS.suit`, sekali saja, diam | S16 |
| Juara kelas | `Kid` dari set `Classroom`, terlihat dari belakang | S3, S12 |

Aturan "maksimal tiga pemeran" dilonggarkan dengan sadar: pemeran utama Pip, adik, dan Mo; pria berjas muncul satu
shot sebagai pemicu Part 2; juara kelas adalah figuran set.

Tempat: `Classroom` (dibuka dan ditutup di sini, kertas ulangan dengan huruf C kembali di S15), `Kitchen` (S5-S7),
`Study` (S8-S10), `Rooftop` senja (kartu judul S11).

## 5. Daftar shot

16 shot, 34 potongan per menit (42 di 10 detik pertama), shot terpanjang 4,0 detik. `plan.py` tidak memberi
peringatan tempo. Detail per shot dan timing ada di `shotlist.md`; catatan gambar lengkap (bahasa Inggris, sesuai
konvensi studio) ada di `episode.json`.

| Shot | Ukuran dan sudut | Tempat | Isi |
|---|---|---|---|
| S1 | insert, dari atas | kelas | kertas ulangan kosong, pensil di tangan Pip mengetuk dua kali |
| S2 | close-up, dari bawah | kelas | "Dengar": mata Pip menyala amber, kelas di belakang meredup dan dengungnya teredam |
| S3 | over-the-shoulder, medium | kelas | melewati tudung Pip ke juara kelas di bangku depan; cincin amber dari kepalanya ke Pip |
| S4 | insert, dari atas | kelas | pensil menulis C besar di soal nomor 1, tepat di kata "C" (satu-satunya teks di dalam adegan) |
| S5 | two-shot, medium, sejajar mata | dapur | Pip menyodorkan ponsel, adiknya mengangkat bahu: "terserah" |
| S6 | close-up, dari atas (garis mata Pip) | dapur | cincin dari kepala adik; matanya melirik, menjilat bibir sedikit |
| S7 | insert, dari atas | dapur | kotak martabak polos terbuka di meja, uap, tangan kecil adik mengambil potongan pertama |
| S8 | medium two-shot | kamar | Mo mengangkat gambar kucing buatan Pip (kucing aslinya tidur di belakang), senyum lebar, jempol |
| S9 | close-up, dari bawah | kamar | senyum Mo tidak berubah sementara cincin keluar dari kepalanya |
| S10 | extreme close-up, sejajar mata | kamar | wajah Pip turun dari berharap ke sakit hati, lewat satu kedipan |
| S11 | wide rapat, senja | atap | kartu judul bersuara; jendela-jendela kota berkedip cincin amber satu per satu |
| S12 | wide dari atas | kelas | satu kepala murid mengirim cincin makin cepat, satu cincin satu pikiran |
| S13 | close-up, profil | kelas | "Itu nyata": Pip menghitung dengan lirikan kecil, lalu berhenti |
| S14 | medium-wide, dari depan kelas | kelas | semua kepala menyala, deretan bangku keluar bingkai, semua cincin menuju Pip |
| S15 | close-up | kelas | Pip menutup telinga, cincin bertabrakan; lalu semuanya berhenti; tangannya turun |
| S16 | medium-long, lewat jendela kelas | kelas | di kata "dengar": pria berjas di luar jendela senja menatap Pip; satu cincin pelan keluar dari kepalanya; tahan |

## 6. Rencana suara

Semua klip dari `library/sfx/` bawaan (gratis), kecuali `whisper_wall.wav` yang dibuat dengan ffmpeg (resep di
`README.md`).

- **Ambience** (di `beds`): dengung kelas di S1-S4, room tone di dapur dan kamar, angin atap di kartu judul, dengung
  kelas lagi dari S12.
- **Bunyi kekuatan**: `power_hum` yang sama di setiap "Dengar" (S2, S6, S9) dan di S12-S15.
- **Satu bunyi per aksi**: kertas (S1), pensil menulis (S4), tutup kotak martabak (S7).
- **Musik**: bed kartun bawaan dari awal sampai kartu judul, lalu keluar saat fakta dimulai (S12). Turn tanpa musik.
- **Dinding bisikan**: `whisper_wall` naik dari S14 sampai S15, lalu `switch_off` dan sunyi total.
- **Hentakan**: `title_boom` di kartu judul (konvensi seri) dan `drone_hit` saat pria berjas terlihat. Dua hentakan,
  batas yang diizinkan.
- Cek setelah suara asli ada: `mixcheck.py` (efek atau musik tidak boleh menimpa kata) dan `slopcheck.py` lagi.

## 7. Aset yang perlu dibuat sebelum storyboard

| Aset | Dasar dari kit | Catatan |
|---|---|---|
| look `dengar` | `FocusRings` di `ui.tsx` | definisikan di `index.tsx` episode: grade sedikit redup + cincin amber (#F2B33D, sewarna tali hoodie) dari sumber ke Pip. Sampai look ini ada, edit dengan `look: "dengar"` tidak menampilkan apa-apa |
| kotak martabak | `PizzaBox` (`lid`) | kardus cokelat polos tanpa logo; isi martabak manis potong, bukan pizza |
| gambar kucing buatan Pip | `Paper` | coretan kucing sederhana; kucing aslinya (`Cat`, mood `sleep`) di kasur belakang |
| tangan menutup telinga | gambar lengan manual | rig tidak bisa menyentuh kepala; gambar lengan setelah karakter seperti di insert copy-paste |
| pria berjas di luar jendela | `LOOKS.suit` + jendela kiri set `Classroom` | dilihat dari dalam kelas lewat kaca; cahaya senja dari belakangnya |
| `whisper_wall.wav` | `class_murmur` | resep ffmpeg di `README.md` |

## 8. Orisinalitas

Premis baca pikiran sudah umum di genre "what if" (misalnya What If Levels, "What If You Could Read Minds… and Heard
Your Wife's First?"). Formatnya bebas; yang membuat film ini milik Pip: aturan dan turn-nya sendiri (enam ribu
pikiran kali tiga puluh orang), adegan Indonesia yang spesifik ("terserah" lalu martabak), dan pria berjas sebagai
pemicu Part 2. Tidak ada orang nyata, merek, atau tokoh terkenal.

## 9. Versi panjang (Part 1, 45-60 detik), garis besar

Kalau short ini bagus, versi Part 1 menambah beat 5-7 setelah S16 (sekitar 120-160 kata total):
- **Beat 5, orang berkuasa memperhatikan**: pria berjas menunggu di gerbang sekolah. Ia tidak bicara; Pip mendengar
  pikirannya: ia mencari anak yang bisa mendengar, dan sudah menemukan satu.
- **Beat 6, pilihan moral dengan keluarga**: di rumah, adik Pip menatap kotak martabak sebelum Pip sempat bicara.
  Pip sadar: di S6, adiknya mungkin bukan sedang ingin martabak, tapi mendengar pikiran Pip.
- **Beat 7, cliffhanger**: pria berjas berdiri di depan rumah. Baris terakhir sebuah pertanyaan dengan benda dari
  film ini, ditutup "Part 1".

Ini baru garis besar; naskah dan fakta tambahannya perlu ditulis dan dicek sebelum dipakai.

## 10. Langkah berikutnya dan persetujuan

1. **Suara**: pilih suara Chirp 3 HD dengan `voice_cloud.py dengar-pikiran --samples` (gratis), atau rekam sendiri
   lalu `voice_local.py`. Persetujuan 1 dari 3: sampel suara 8 detik.
2. `plan.py` lagi di atas suara asli, lalu tulis `shots.tsx` dan buat storyboard (`stills.mjs`, `board.py`).
   Persetujuan 2: storyboard.
3. Animasi, suara, master. Persetujuan 3: film final.

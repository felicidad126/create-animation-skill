# Ledger produksi: Cicak Sebesar Komodo v2

Catatan pemeriksaan dan putaran review untuk film `cicak-komodo-v2.mp4` (9:16, 25,27 detik; sha256 cf1c63f99950). Setiap
baris menyebut siapa yang menilai: **alat** (pengukuran), **mata** (pembuat, dari still dan grid gerak), **kritikus**
(subagent baru yang tidak ikut membangun), **manusia** (belum: perlu ditonton sekali dengan suara).

## Gerbang

| Gerbang | Status | Penilai | Bukti |
|---|---|---|---|
| (a) Brief dan cerita | lulus | mata | naskah tim v2 (hook di frame 0, open loop "Kabar buruknya…", sains, jatuh, twist, ekor lepas, loop); laron dan kucing dihapus sesuai naskah |
| Fakta | lulus | mata | `episode.json` `science`: setae (Autumn 2000), 40% (Labonte dkk. PNAS 2016), autotomi ekor, komodo 2,6 m → ekor ±1,3 m ("semeter lebih" benar; bukan "lebih panjang dari si stickman", Pip 1,7 m) |
| Durasi | disesuaikan | alat | narasi 27,3 detik mentah; jeda dipangkas ke ≤0,3 detik kecuali 1,0 detik setelah "Jadi dia jatuh." → 25,27 detik (target naskah ±21 detik tidak tercapai tanpa merekam ulang atau memendekkan naskah) |
| Tempo | lulus | alat | `plan.py`: 15 shot, 33 cut per menit, shot terpanjang 3,5 detik (S7, diagram yang terisi) |
| (b) Still storyboard | lulus | mata | `storyboard.jpg`; perbaikan: cicak S1 menimpa judul, emoji turun ke baris ketiga, cicak S6 melayang, cicak kecil S15 tak terlihat, serpih S3 jatuh di wajah, cicak S11 terlalu rendah |
| (d) Gerak | lulus | alat + mata | `motionscan.py`: tidak ada frame kembar atau jendela setengah detik tanpa gerak; pop satu-frame hanya di aksi yang disengaja (benturan, jeritan dan putaran Pip, kaget, ekor lepas, crane dan tarik mundur S15, remah kue S10); grid gerak S1, S6, S9, S11, S13, S15 |
| (f) Suara | lulus, perlu didengar | alat | cek per kata: efek dan musik ≥5,8 dB di bawah suara pada setiap kata; sisa tanda `mixcheck.py` hanya jendela 0,4 detik yang memuat efek di jeda setelah kata; BUK +4,2 dB di atas median ucapan (momentary 400 ms); musik berhenti 2–3 frame sebelum benturan; hening setelah benturan 12,6 dB lebih pelan dari jeda biasa (hanya dengung kulkas) |
| (g) Pengiriman | lulus | alat | 1080×1920, 30 fps, H.264 + AAC 48 kHz; −14,1 LUFS; true peak −1,5 dBTP; audio dan video sama-sama 25,267 detik (loop tanpa ekor); `.srt` satu kalimat per baris, tiap baris ≥0,84 detik |
| Teks di layar | lulus | alat + kritikus | judul hook x 35–926 (batas kanan 14%: x 929), teks di 15,5–25% dan 66,5–73% tinggi layar; setiap teks muncul ±2 frame sebelum katanya |
| (e) Kritikus | ship (putaran 2) | kritikus | lihat di bawah |
| Tonton dengan suara | belum | manusia | — |

## Putaran kritikus

**Putaran 1 · file 5a67c878b927 · one more pass.** Temuan:
- **Staging:** cicak jatuh *di depan* Pip (menutupi wajah, mendarat di atas sepatunya), bertentangan dengan "Tepat di belakangmu".
- **Gambar:** lengan Pip hilang di S11/S13 (terangkat lurus, tertutup kepala); kepala S12 melayang dengan leher tertutup; kaki depan cicak S11 menggantung di udara; jeritan Pip tidak terbaca (mulut "o" kecil).
- **Hook dan loop:** hook terlalu diam; retakan S2 hanya garis rambut; loop terasa seperti mulai ulang (kecerahan 95,6 → 68,9, bingkai melompat).
- **Suara:** berhentinya musik tak terdengar (dengung kulkas mendominasi trek musik; loudnorm beralih ke mode dinamis dan meratakan rentang).
- **Teks:** bertabrakan (tiang jungkat-jungkit, ujung ekor, emoji di margin kanan).
- **Lainnya:** salinan blur di S6 tampak seperti glitch; audio 0,13 detik lebih panjang dari video.

Semua dikerjakan:
- **S9:** cicak digambar di belakang Pip.
- **S11:** lengan "tangan ke atas" yang terlihat, mulut menjerit lebar, cicak berdiri di kaki belakang dengan cakar depan terangkat.
- **S12:** tubuh penuh, leher keluar tepi frame.
- **S2:** retakan tebal dari keempat kaki.
- **Hook:** dua langkah pelan dan semburan debu.
- **S15:** tarik mundur ke bingkai hook, jadi loop menjadi match cut.
- **Suara:** dengung kulkas rendah di bawah musik sampai benturan; `remaster.py` (gain tetap + limiter) menggantikan loudnorm dinamis dan memotong audio tepat sepanjang video.

**Putaran 2 · file 0d80e9722ed7 · ship.** Kritikus baru memeriksa ke-10 temuan putaran 1:
- **Terbukti beres:** 1, 2, 3, 5, 6, 10.
- **Sebagian:** 4, 7, 8, 9.

Saran polesan:
- **Hook:** butuh ketukan kedua setelah f24.
- **S13:** ekor lepas terlalu singkat, dan cicak melompat ±300 px.
- **BUK:** kurang bertenaga (limiter memotong 9–12 dB).
- **Tarik mundur S15:** terlalu cepat (6 frame).
- **S6:** moncong cicak menembus plafon.
- **Teks:** emoji hook masih di margin kanan.

**Polesan setelah putaran 2 · file cf1c63f99950 · cek sendiri (bukan kritikus).** Dikerjakan:
- **Hook:** bongkahan plaster lepas di bawah kaki depan dan jatuh ke tudung Pip (f44–74); kepala menoleh penuh ke kamera pada "komodo".
- **BUK:** diberi "badan" rendah (`buk_sub`, 75→38 Hz); musik dan dengung berhenti 2–3 frame sebelum benturan; dengung setelah benturan lebih pelan.
- **Musik:** diberi lekukan di bawah "jatuh", dan crescendo akhir diturunkan, supaya setiap kata tetap ≥5,8 dB di atas musik.
- **S15:** tarik mundur 11 frame mulai "kan?".
- **S6:** kepala cicak menunduk ke samping di bawah plafon.
- **S13:** cicak melesat keluar frame tanpa lompatan, cahaya di bawah ekor lebih terang.
- **Judul hook:** 78 px, digeser ke kiri, emoji berakhir di x 926.

Dicek dari still tiap perubahan, `motionscan.py`, `mixcheck.py`, dan pengukuran tingkat suara.

Yang sengaja tidak diubah:
- jam yang lewat di belakang teks selama 0,3 detik di S15;
- teks S2 di atas kaki belakang;
- teks S6 di atas ekor tipis cicak.

## Biaya

Gratis: narasi rekaman tim, musik dan efek baru dibuat dengan kode (`episode/synth_v2.py`), sisanya klip pustaka studio.
Tidak ada kredit ElevenLabs atau model video.

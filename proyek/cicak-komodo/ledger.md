# Ledger produksi: Cicak Sebesar Komodo

Catatan pemeriksaan dan putaran review untuk film `cicak-komodo.mp4` (9:16, 25,0 detik; sha256 f4d5665630a7…). Setiap baris
menyebut siapa yang menilai: **alat** (pengukuran), **mata** (pembuat, dari still dan grid gerak), **kritikus**
(subagent baru yang tidak ikut membangun), **manusia** (belum: perlu ditonton sekali dengan suara).

## Gerbang

| Gerbang | Status | Penilai | Bukti |
|---|---|---|---|
| (a) Brief dan cerita | lulus | mata | naskah dan storyboard teks dari tim; struktur What-If 7 bagian; token bunyi "ck" (S2 → S14) dan cahaya kulkas |
| Fakta | lulus | mata | ledger F1–F7 di `naskah-dan-storyboard.md` §3, disalin ke `episode.json` `science` |
| Tempo | lulus | alat | `plan.py`: 31 cut per menit, 36 di 10 detik pertama, shot terpanjang 3,9 detik (S11, ada aksi di dalamnya) |
| (b) Still storyboard | lulus setelah 3 putaran | mata | `storyboard.jpg`; perbaikan: rig cicak (jari, kaki), S2 vs S4, S5, S6, S9, S11, S14 |
| (d) Gerak | lulus | alat + mata | `motionscan.py`: tidak ada frame beku selain hitam akhir yang disengaja; pop satu-frame hanya di aksi yang disengaja (lidah, ekor mendarat, benturan); grid gerak S1, S4, S6, S13, S14 |
| Determinisme | lulus | alat | frame 100, 500, 650 dirender dua kali dengan urutan berbeda: identik byte demi byte |
| (f) Suara | lulus, perlu didengar | alat | `mixcheck.py`: sisa tanda hanya efek di jeda setelah kata ("laron", "ekornya", "jatuh", "belakangmu"); cek 50 ms: tidak ada efek di atas kata; musik ±11–12 dB di bawah suara di semua bagian (megah, bed penjelasan, membesar saat jatuh), tidak ada jendela 0,2 detik dengan kata dan musik berselisih kurang dari 6 dB; musik berhenti pada benturan |
| (g) Pengiriman | lulus | alat | 1080×1920, 30 fps, H.264 + AAC 48 kHz; −14,0 LUFS; true peak ≤ −1,4 dBTP; subtitle di dalam zona aman (x 167–912, y 1352–1397, diukur kritikus) |
| (e) Kritikus | ship (putaran 3) | kritikus | lihat di bawah |
| Tonton dengan suara | belum | manusia | — |

## Putaran kritikus

**Putaran 1 · file b17f0f70dd0d · one more pass.** Temuan terbesar: tangkapan laron tidak terlihat; akhir tidak kena
(Pip kaget sebelum sebabnya, kepala di samping, tidak ada potong ke hitam); skala komodo tidak terasa; cicak jatuh
menutupi kepala Pip; subtitle masuk zona kanan 14%; kucing tidak melihat ke atas; kotak terang di sekitar kepala
(glow terpotong), strip hitam di bawah diagram; diagram 40% memakai ekor utuh; terlalu banyak titik terang; hook
diam. Semua dikerjakan.

**Putaran 2 · file 2d429c55eef4 · one more pass.** Sebagian besar perbaikan putaran 1 terbukti. Sisa: label "40%"
terpotong tepi kiri; pembanding cicak kecil tidak terbaca; mata yang naik melewati subtitle; subtitle satu frame di
atas hitam; ujung lidah muncul sendiri; lirikan mata terlalu kecil; ujung ekor tidak terlihat; adegan kucing pendek.
Semua dikerjakan (cut S6 dipindah ke "ekornya", cicak kecil pindah ke plafon).

**Putaran 3 · file 5d6e7224fc8e · ship.** Sisa polesan: cicak kecil lebih besar dan berlari lebih jauh di samping
kaki si raksasa; subtitle S13 tidak lagi melintasi cicak yang mendarat; "40%" dinaikkan di atas garis putus;
lirikan mata diperkuat. Dikerjakan pada render akhir dan dicek dari still.

**Revisi tim · file f4d5665630a7 · cek sendiri (bukan kritikus).** Dua permintaan tim: (1) cicak harus kecil dulu dan
baru menjadi sebesar komodo di S7, dengan kulit berganti warna kulit komodo sejak itu; (2) musik tidak boleh berhenti
tiba-tiba saat penjelasan. Dikerjakan: S1–S6 cicak biasa berskala nyata (bohlam, laron, dan kaki kucing tampak besar),
S7 tumbuh dan berganti kulit sambil kamera mundur, S8–S14 berkulit komodo; musik turun menjadi bed pelan di "Tapi",
berlanjut di bawah penjelasan, membesar saat jatuh, berhenti pada benturan. Dicek dari still, grid gerak S7,
`motionscan.py`, `mixcheck.py`, dan pengukuran jarak suara-musik. Batas tiga putaran kritikus sudah terpakai, jadi
revisi ini belum dibaca kritikus baru.

## Biaya

Gratis: narasi rekaman tim, musik dan efek baru dibuat dengan kode (`episode/synth.py`), sisanya klip pustaka studio.
Tidak ada kredit ElevenLabs atau model video.

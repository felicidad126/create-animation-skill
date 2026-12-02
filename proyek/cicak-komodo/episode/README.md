# Sumber episode: cicak-komodo

Sumber animasi "Cicak Sebesar Komodo" (9:16, ±24,5 detik) untuk studio Remotion di skill `create-animation`.
Naskah dan storyboard teksnya ada di `../naskah-dan-storyboard.md`.

| File | Isi |
|---|---|
| `episode.json` | naskah, ledger fakta (`science`), 14 shot, edit (cut di kata), rencana suara |
| `words.json`, `timeline.json` | waktu tiap kata dari rekaman narasi, dan cut yang sudah dihitung `plan.py` |
| `gecko.tsx` | rig cicak raksasa: tampak bawah (`GeckoPlan`), samping (`GeckoSide`), mata (`GeckoEye`), kaki makro (`FootMacro`), ekor lepas, laron |
| `set.tsx` | dapur malam di Bekasi untuk frame tegak: bohlam yang bisa berayun dan pecah, plafon, kulkas terbuka, pintu ke lorong |
| `shots.tsx` | 14 shot, masing-masing fungsi murni dari waktunya sendiri |
| `synth.py` | membuat musik dan efek suara baru (gratis, seeded): `doc_score`, `gecko_ck`, `gecko_call`, `crickets`, `tail_slap`, `fridge_room`. Waktu musik (Tapi, Ini nyata, Jadi, benturan) mengikuti rekaman ini; untuk narasi lain berikan sebagai argumen |

## Memasang ke studio

Dari dalam folder studio (`animation-studio`, salinan `.claude/skills/create-animation/engines/remotion-studio/studio`):

```bash
mkdir -p src/episodes/cicak-komodo && cp <repo>/proyek/cicak-komodo/episode/*.{json,tsx} src/episodes/cicak-komodo/
```

Daftarkan di `src/episodes/index.ts`:

```ts
import { cicakKomodo } from './cicak-komodo';
export const EPISODES = [rewind, copyPaste, cicakKomodo];
```

Lalu buat `index.tsx` episode bila belum ada (isi `defineEpisode('CicakKomodo', { ..., format: '9x16', captions: { words, maxChars: 30 } })`,
sudah ikut tersalin di atas).

## Suara

Klip baru dibuat ulang dengan:

```bash
python3 <repo>/proyek/cicak-komodo/episode/synth.py library/sfx
```

Narasi adalah rekaman tim (`Narasi_Cicak_Sebesar_Komodo_-_Persistent_Pencil.mp3`, tidak disimpan di repo). Untuk
menghitung ulang waktu kata dari rekaman itu atau rekaman baru:

```bash
python <engine>/scripts/voice_local.py cicak-komodo --audio <narasi.mp3> --lang id --model small
```

Lalu pasang lagi pemenggalan baris subtitle (penanda tak terlihat di `words.json`, sesuai §8 naskah):

```bash
python3 <repo>/proyek/cicak-komodo/episode/breaks.py src/episodes/cicak-komodo/words.json
```

```bash
python <engine>/scripts/plan.py cicak-komodo && python <engine>/scripts/sfx.py cicak-komodo && python <engine>/scripts/master.py cicak-komodo
```

Konstanta waktu aksi di `shots.tsx` (`S4_TONGUE`, `TAIL_LAND`, `S7_GROW`, `S13_HIT`, `SLIP` di S12) dan cue suara di
`episode.json` diukur dari rekaman ini. Kalau narasi diganti, cek lagi bahwa lidah, ekor jatuh, retakan, dan benturan
tetap jatuh di jeda setelah katanya.

## Yang berbeda dari storyboard teks, dan alasannya

- **Cicak kecil dulu, baru jadi komodo (permintaan tim).** S1–S6 adalah dokumenter cicak biasa (±12 cm, kulit pasir
  pucat): bohlam dan laron tampak besar di sebelahnya, kaki kucing raksasa di sebelah ekornya yang lepas. Di S7, pada
  "sebesar komodo", cicak itu tumbuh di plafon sampai melintang di atas kepala Pip, kulitnya berganti warna kulit komodo
  (abu-cokelat, berbintik dan berbutir), dan kamera mundur memperlihatkan Pip. Badannya yang membesar menyenggol kabel
  bohlam, jadi bohlam berayun sejak S7 (bukan sejak lidah di S4). Mulai S8 cicak selalu sebesar komodo dengan kulit
  komodo (`kom={1}` di rig).
- **Musik tidak mati di "Tapi" (permintaan tim).** Bed dokumenter megah sampai "Tapi", lalu turun sesaat menjadi bed
  yang pelan dan tegang di bawah penjelasan (gesek rendah, petikan pelan, tremolo tinggi di "Ini nyata"), membesar
  saat cicak jatuh, dan berhenti tepat pada benturan saat bohlam pecah: musik mati bersama lampu. Shot terakhir hanya
  dengung kulkas, jangkrik, dan "ck-ck-ck".
- **S8 memperlihatkan punggung, bukan perut.** Cicak yang menempel terbalik di plafon menghadapkan perutnya ke plafon;
  dari bawah yang terlihat punggungnya.
- **S2 dilihat dari bawah, bukan dari samping**, supaya tidak sama dengan S4 (profil). Tenggorokan tidak terlihat dari
  bawah, jadi "denyut tenggorokan" diganti tubuh yang menegang sekali; ketukan "ck" tetap di jeda setelah "berburu".
- **S1 sudut rendah, bukan sudut tinggi**, supaya plafon terlihat; kamera mendorong pelan ke arah bohlam dan cicak.
- **S9 memperlihatkan kaki dari bawah dengan lamela di bantalan jarinya** (stilisasi supaya "bulu halus" punya tempat),
  retakan menjalar dari bawah bantalan.
- **S12: jari yang terlepas diganti cengkeraman yang tergelincir.** Dalam ECU mata, kaki tidak mungkin ikut masuk
  frame; kepala tersentak turun dan serpih plaster berjatuhan melewati mata.
- **S13 benar-benar dari samping** (dapur tampak samping), supaya cicak jatuh tepat di belakang Pip dan tidak
  tertutup island.
- **Cut S6 pindah ke "ekornya"** (bukan "ia"), supaya kucing yang mendongak tampil ±1,4 detik dan ekor langsung jatuh;
  **cut S14 pindah ke "di"**, supaya cicak yang mendarat di belakang Pip tertahan lebih lama dalam satu frame dengan Pip.
- **Akhir**: Pip membeku sejak benturan di S13 (tersentak, lalu diam), matanya saja yang melirik ke kiri pada "ck"
  pertama; potong keras ke hitam tepat setelah "ck" terakhir, lalu ±0,8 detik hitam (gema ketukan terakhir habis di
  dalam hitam).
- **Subtitle "40 persen" tertulis "empat puluh persen"**, mengikuti kata yang diucapkan; "40%" tetap ditulis di diagram
  S11. "Tapi…" tampil sendiri selama jedanya.

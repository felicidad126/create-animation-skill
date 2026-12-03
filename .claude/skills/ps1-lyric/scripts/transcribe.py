"""Waktu tiap kata dari vokal sebuah lagu (faster-whisper).

Pemakaian (pakai python dari venv setup_whisper.sh):
  python transcribe.py LAGU.mp3 --model small --bahasa id             # seluruh lagu: cari letak bagian
  python transcribe.py LAGU.mp3 --dari 59.5 --sampai 93 --model medium --bahasa id \
      --prompt "baris lirik yang dipilih, persis seperti dinyanyikan"   # bagian itu saja, lebih akurat
  ... --json kata.json                                                 # simpan hasil per kata

Model berakhiran .en (small.en, medium.en) hanya mendengar bahasa Inggris; untuk lagu berbahasa Inggris hasilnya
sedikit lebih baik. Lagu berbahasa lain butuh model multibahasa (small, medium) dan --bahasa (kode ISO 639-1: id,
ms, ja, ...). --bahasa wajib untuk model multibahasa: tebakan otomatis whisper pada musik tidak bisa dipercaya
(sebuah lagu berbahasa Indonesia ditebak bahasa Jawa dengan yakin 0,81, dan transkripsinya jadi kacau).

Semua waktu yang dicetak sudah dalam detik di lagu asli. Kata yang patut dicurigai diberi tanda di ujung barisnya,
dan teks yang biasa dihalusinasikan whisper di bagian instrumental ("Terima kasih telah menonton!") diberi
peringatan. Audio didekode dengan ffmpeg (bukan PyAV) karena beberapa versi PyAV tidak cocok dengan faster-whisper.
"""
import argparse
import json
import re
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument("audio")
ap.add_argument("--dari", type=float, default=0.0)
ap.add_argument("--sampai", type=float, default=None)
ap.add_argument("--model", default="small", help="small/medium (multibahasa) atau small.en/medium.en (Inggris saja)")
ap.add_argument("--bahasa", default=None, help="kode bahasa lagu (id, en, ...); wajib untuk model multibahasa")
ap.add_argument("--prompt", default=None, help="lirik yang diharapkan; membantu ejaan, bisa memicu halusinasi")
ap.add_argument("--longgar", action="store_true", help="matikan ambang no-speech untuk vokal yang tertutup musik")
ap.add_argument("--json", default=None)
a = ap.parse_args()

hanya_inggris = a.model.endswith(".en")
if hanya_inggris and a.bahasa not in (None, "en"):
    sys.exit(f"Model {a.model} hanya untuk bahasa Inggris; untuk --bahasa {a.bahasa} pakai --model "
             f"{a.model[:-3]} (multibahasa).")
if not hanya_inggris and a.bahasa is None:
    sys.exit(f"Isi --bahasa dengan kode bahasa lagunya (misalnya --bahasa id). Model {a.model} bisa menebak sendiri, "
             "tapi tebakannya pada musik sering salah dan transkripsinya jadi kacau.")
bahasa = "en" if hanya_inggris else a.bahasa

# Teks penutup video dari data latih whisper; muncul di bagian instrumental, hampir tidak pernah lirik sungguhan.
HALUSINASI = [
    "terima kasih telah menonton", "terima kasih sudah menonton", "terima kasih kerana menonton",
    "terima kasih karena menonton", "jangan lupa subscribe", "thanks for watching", "thank you for watching",
    "please subscribe", "subtitles by", "subscribe",
]
KATA_PANJANG = 2.5  # detik; nada ditahan, atau whisper sedang membacakan prompt


def normal(teks: str) -> str:
    return re.sub(r"[^\w\s]", "", teks.lower()).strip()


cmd = ["ffmpeg", "-v", "error", "-ss", str(a.dari)]
if a.sampai is not None:
    cmd += ["-t", str(a.sampai - a.dari)]
cmd += ["-i", a.audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"]
pcm = subprocess.run(cmd, check=True, capture_output=True).stdout
audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0

model = WhisperModel(a.model, device="cpu", compute_type="int8")
extra = dict(no_speech_threshold=None, log_prob_threshold=None, compression_ratio_threshold=None) if a.longgar else {}
segs, _ = model.transcribe(
    audio, language=bahasa, word_timestamps=True, beam_size=5, vad_filter=False,
    condition_on_previous_text=False, initial_prompt=a.prompt, **extra,
)

kata = []
peringatan = []
for s in segs:
    print(f"[{s.start + a.dari:7.2f} - {s.end + a.dari:7.2f}] {s.text.strip()}", flush=True)
    if any(h in normal(s.text) for h in HALUSINASI):
        peringatan.append(f"{s.start + a.dari:.2f}-{s.end + a.dari:.2f} \"{s.text.strip()}\" hampir pasti halusinasi "
                          "whisper, bukan lirik. Geser --dari 1-2 detik, ganti model, atau pakai vocal_energy.py.")
    for w in s.words or []:
        kata.append({"kata": w.word.strip(), "mulai": round(w.start + a.dari, 2),
                     "selesai": round(w.end + a.dari, 2), "yakin": round(w.probability, 2)})
print()
for i, k in enumerate(kata):
    tanda = []
    if i == 0 and a.dari > 0 and k["mulai"] - a.dari < 0.05:
        tanda.append("mulai tepat di awal jendela, waktu aslinya mungkin lebih lambat")
    if k["selesai"] - k["mulai"] >= KATA_PANJANG:
        tanda.append("terlalu panjang: nada ditahan, atau whisper membaca prompt")
    if k["selesai"] - k["mulai"] < 0.02:
        tanda.append("durasi nol: kemungkinan tebakan")
    akhir = f"  <- {'; '.join(tanda)}" if tanda else ""
    print(f"  {k['mulai']:7.2f} {k['selesai']:7.2f}  yakin {k['yakin']:.2f}  {k['kata']}{akhir}")
for p in peringatan:
    print(f"\nPERINGATAN: {p}")
if a.json:
    json.dump(kata, open(a.json, "w"), indent=1)

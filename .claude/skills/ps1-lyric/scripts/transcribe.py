"""Waktu tiap kata dari vokal sebuah lagu (faster-whisper).

Pemakaian (pakai python dari venv setup_whisper.sh):
  python transcribe.py LAGU.mp3 --model small.en                      # seluruh lagu: cari letak bagian
  python transcribe.py LAGU.mp3 --dari 63 --sampai 109 --model medium.en \
      --prompt "baris lirik yang dipilih, persis seperti dinyanyikan"   # bagian itu saja, lebih akurat
  ... --json kata.json                                                 # simpan hasil per kata

Semua waktu yang dicetak sudah dalam detik di lagu asli. Audio didekode dengan ffmpeg (bukan PyAV) karena beberapa
versi PyAV tidak cocok dengan faster-whisper.
"""
import argparse
import json
import subprocess

import numpy as np
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument("audio")
ap.add_argument("--dari", type=float, default=0.0)
ap.add_argument("--sampai", type=float, default=None)
ap.add_argument("--model", default="small.en")
ap.add_argument("--prompt", default=None, help="lirik yang diharapkan; membantu ejaan, bisa memicu halusinasi")
ap.add_argument("--longgar", action="store_true", help="matikan ambang no-speech untuk vokal yang tertutup musik")
ap.add_argument("--json", default=None)
a = ap.parse_args()

cmd = ["ffmpeg", "-v", "error", "-ss", str(a.dari)]
if a.sampai is not None:
    cmd += ["-t", str(a.sampai - a.dari)]
cmd += ["-i", a.audio, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"]
pcm = subprocess.run(cmd, check=True, capture_output=True).stdout
audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0

model = WhisperModel(a.model, device="cpu", compute_type="int8")
extra = dict(no_speech_threshold=None, log_prob_threshold=None, compression_ratio_threshold=None) if a.longgar else {}
segs, _ = model.transcribe(
    audio, language="en", word_timestamps=True, beam_size=5, vad_filter=False,
    condition_on_previous_text=False, initial_prompt=a.prompt, **extra,
)

kata = []
for s in segs:
    print(f"[{s.start + a.dari:7.2f} - {s.end + a.dari:7.2f}] {s.text.strip()}", flush=True)
    for w in s.words or []:
        kata.append({"kata": w.word.strip(), "mulai": round(w.start + a.dari, 2),
                     "selesai": round(w.end + a.dari, 2), "yakin": round(w.probability, 2)})
print()
for k in kata:
    print(f"  {k['mulai']:7.2f} {k['selesai']:7.2f}  yakin {k['yakin']:.2f}  {k['kata']}")
if a.json:
    json.dump(kata, open(a.json, "w"), indent=1)

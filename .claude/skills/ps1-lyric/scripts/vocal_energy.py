"""Kapan vokal terdengar, untuk baris yang tidak tertangkap whisper.

Vokal utama biasanya di tengah stereo, instrumen lebih melebar. Rasio energi mid/side di pita 300-3400 Hz naik saat
vokal masuk. Lonjakan rasio yang bertahan >= 1 detik setelah jeda biasanya awal sebuah baris.

Pemakaian: python3 vocal_energy.py LAGU.mp3 --dari 86 --sampai 96 [--langkah 0.25]
Butuh numpy dan ffmpeg. Lagu mono tidak bisa dianalisis dengan cara ini.
"""
import argparse
import subprocess

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("audio")
ap.add_argument("--dari", type=float, required=True)
ap.add_argument("--sampai", type=float, required=True)
ap.add_argument("--langkah", type=float, default=0.25)
a = ap.parse_args()

sr = 22050
pcm = subprocess.run(
    ["ffmpeg", "-v", "error", "-ss", str(a.dari), "-t", str(a.sampai - a.dari), "-i", a.audio,
     "-ac", "2", "-ar", str(sr), "-f", "s16le", "-"], check=True, capture_output=True).stdout
x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768
mid, side = (x[:, 0] + x[:, 1]) / 2, (x[:, 0] - x[:, 1]) / 2
hop = int(sr * a.langkah)
frek = np.fft.rfftfreq(hop, 1 / sr)
pita = (frek > 300) & (frek < 3400)
win = np.hanning(hop)


def energi(sig, i):
    return (np.abs(np.fft.rfft(sig[i * hop:(i + 1) * hop] * win)) ** 2)[pita].sum() + 1e-9


n = len(mid) // hop
rasio = np.array([10 * np.log10(energi(mid, i) / energi(side, i)) for i in range(n)])
keras = np.array([10 * np.log10(energi(mid, i)) for i in range(n)])
dasar = np.median(rasio)
print(f"median rasio {dasar:.1f} dB; '#' = rasio di atas median (kemungkinan vokal), '.' = sangat sunyi")
for i in range(n):
    t = a.dari + i * a.langkah
    tanda = "." if keras[i] < keras.max() - 12 else "#" * int(max(0, rasio[i] - dasar) * 2)
    print(f"{t:7.2f}  rasio {rasio[i]:5.1f}  {tanda}")

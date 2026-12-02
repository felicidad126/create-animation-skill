"""Lembar cek sinkron: ambil frame video di detik-detik lagu tertentu dan susun jadi satu gambar berlabel.

Pemakaian: python3 sync_sheet.py VIDEO.mp4 --mulai-klip 65.0 --detik 69.4 74.75 80.9 --keluar cek.png
Pilih detik tepat setelah sebuah kata mulai dinyanyikan; di frame itu kata tersebut harus sedang diketik.
Butuh ffmpeg dan Pillow.
"""
import argparse
import os
import subprocess
import tempfile

from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("--mulai-klip", type=float, required=True)
ap.add_argument("--detik", type=float, nargs="+", required=True)
ap.add_argument("--keluar", default="cek-sinkron.png")
a = ap.parse_args()

tmp = tempfile.mkdtemp()
ims = []
for t in a.detik:
    p = os.path.join(tmp, f"{t}.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t - a.mulai_klip:.3f}", "-i", a.video,
                    "-frames:v", "1", "-vf", "scale=360:-1", p], check=True)
    ims.append((t, Image.open(p)))
w, h = ims[0][1].size
lembar = Image.new("RGB", (len(ims) * (w + 10) - 10, h + 36), "white")
d = ImageDraw.Draw(lembar)
for i, (t, im) in enumerate(ims):
    lembar.paste(im, (i * (w + 10), 36))
    d.text((i * (w + 10) + 8, 10), f"lagu {t:.2f}s", fill="black")
lembar.save(a.keluar)
print(a.keluar)

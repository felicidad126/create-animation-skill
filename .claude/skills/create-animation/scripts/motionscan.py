# Dead air and one-frame pops on a rendered file: python3 motionscan.py film.mp4 [fps]
import subprocess, sys
import numpy as np

path, fps = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
N, G, TH = 144, 8, 8  # analysis size (square, any ratio), tile grid, grey change that counts
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={N}:{N}", "-f", "rawvideo",
                      "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, N, N).astype(np.int16)
d = np.abs(np.diff(fr, axis=0))
changed = (d > TH).mean(axis=(1, 2))                      # share of the frame changed, k -> k+1
same = [k + 1 for k in range(len(d)) if d[k].max() == 0]  # frame k+1 repeats frame k exactly
win = max(2, round(fps / 2))                              # half-second windows
dead = sorted({k + 1 + j for k in range(len(changed) - win + 1) if changed[k:k + win].max() < 0.005 for j in range(win)})

def tiles(a, b):
    return (np.abs(a - b) > TH).reshape(G, N // G, G, N // G).mean(axis=(1, 3))

pops = []  # a frame that differs from both neighbours while the neighbours agree
for f in range(1, len(fr) - 1):
    i, o, x = tiles(fr[f - 1], fr[f]), tiles(fr[f], fr[f + 1]), tiles(fr[f - 1], fr[f + 1])
    if ((i > 0.04) & (o > 0.04) & (x <= 0.35 * np.minimum(i, o))).any():
        pops.append(f)

def spans(fs):
    if not fs:
        return "none"
    out, a = [], fs[0]
    for p, q in zip(fs, fs[1:] + [None]):
        if q is None or q - p > 1:
            out.append(f"{a}-{p} ({a / fps:.2f}-{p / fps:.2f} s)")
            a = q
    return ", ".join(out)

print(f"{len(fr)} frames at {fps:g} fps")
print("identical consecutive frames:", spans(same))
print("frames in half-second windows under 0.5 % change:", spans(dead))
print("one-frame pops:", spans(pops))

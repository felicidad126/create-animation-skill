# stemcheck.py voice.wav other.wav [margin_db] [window_s]: spoken moments where `other` comes within margin dB
import subprocess, sys
import numpy as np
SR = 48000
def load(p):  # any audio file -> mono float at 48 kHz, through ffmpeg
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
v, o = load(sys.argv[1]), load(sys.argv[2])
margin = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
W = int((float(sys.argv[4]) if len(sys.argv) > 4 else 0.2) * SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
n = min(len(v), len(o)); starts = range(0, n - W, W // 2)
lv = np.array([db(v[i:i + W]) for i in starts])
speaking = np.percentile(lv[lv > -60], 70) - 8             # windows this loud are words, not pauses
for i, a in zip(starts, lv):
    b = db(o[i:i + W])
    if a >= speaking and b > a - margin:
        print(f'{i / SR:6.2f} s  other {b - a:+.1f} dB against the voice')

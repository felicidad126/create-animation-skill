# bgm.py out.wav <length_s> <turn_s> [bpm]: D-minor drone and sparse line, then an F-major music box from the turn
import sys, wave
import numpy as np
out, L, turn = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
bpm = float(sys.argv[4]) if len(sys.argv) > 4 else 72.0
SR, beat = 48000, 60.0 / bpm
rng = np.random.default_rng(7)                       # seeded: the same command gives the same file
n = int(L * SR); t = np.arange(n) / SR; y = np.zeros(n)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)          # MIDI note number to Hz

def tone(m, at, amp, decay, dur=4.0):                # a struck tone: three partials, fast attack, exponential decay
    i = int(at * SR); k = min(int(dur * SR), n - i)
    if k <= 0: return
    s = np.arange(k) / SR; f = hz(m)
    env = np.exp(-s * decay) * np.minimum(1.0, s / 0.004)
    y[i:i + k] += amp * env * (np.sin(2*np.pi*f*s) + 0.35*np.sin(4*np.pi*f*s) + 0.12*np.sin(6*np.pi*f*s))

y += 0.06 * np.clip(turn - t, 0, 1) * (np.sin(2*np.pi*hz(38)*t) + 0.6*np.sin(2*np.pi*hz(45)*t))  # D2+A2 drone
at = 0.0
while at < turn - beat:
    tone(int(rng.choice([62, 64, 65, 69, 70, 72])), at, 0.10, 1.2); at += 2 * beat
k, at = 0, turn
while at < L - 1.5:                                  # chords every 4 beats, an arpeggio on every half beat
    if k % 8 == 0:
        for m in ([53, 57, 60] if (k // 8) % 2 == 0 else [55, 58, 62]): tone(m, at, 0.05, 0.8)
    tone([77, 81, 84, 81, 79, 82, 86, 82][k % 8], at, 0.06, 4.0, 1.5); k += 1; at += beat / 2
y *= np.clip((L - t) / 1.5, 0, 1)                    # 1.5 s fade at the end
y = y / max(1e-9, np.abs(y).max()) * 0.5             # peak -6 dBFS; set loudness with ffmpeg afterwards
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.repeat(y[:, None], 2, 1) * 32767).astype('<i2').tobytes())

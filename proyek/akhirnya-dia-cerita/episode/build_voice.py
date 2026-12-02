"""The dialogue track for "Akhirnya Dia Cerita": five lines cut from the team's full recording, each placed at its
moment in the 60 s film, Laras through a phone filter, Arga dry with a shaky in-breath before "Aku nggak baik".
Writes public/<slug>/voice.wav (48 kHz) and src/episodes/<slug>/words.json (the script's words, the recording's times).

Run from the studio folder:
  python3 <repo>/proyek/akhirnya-dia-cerita/episode/build_voice.py <Dialog_lengkap.mp3>

Source times come from whisper (small, Indonesian, every word matched) with each line's first word snapped to where
the sound starts (ffmpeg silencedetect at -38 dB): whisper puts a first word early after a long pause.
"""
import json, pathlib, subprocess, sys, wave

import numpy as np

SLUG = 'akhirnya-dia-cerita'
SR = 48000
FILM = 60.0
src = sys.argv[1]
studio = pathlib.Path('.').resolve()

# who, source segment [a, b), film time of the segment start, words: (text, punctuation, start, end) in source seconds
LINES = [
    ('laras', 0.10, 1.80, 41.20, [('Halo', '?', 0.17, 0.46), ('Kamu', '', 1.06, 1.28), ('di', '', 1.28, 1.40), ('mana', '?', 1.40, 1.70)]),
    ('laras', 2.85, 4.10, 43.30, [('Kamu', '', 2.90, 3.14), ('baik-baik', '', 3.14, 3.58), ('aja', '?', 3.58, 3.98)]),
    ('arga', 6.22, 7.06, 45.55, [('Aku', '', 6.25, 6.48), ('nggak', '', 6.48, 6.68), ('baik', '.', 6.68, 7.00)]),
    ('laras', 8.62, 11.62, 48.92, [('Nggak', '', 8.66, 8.82), ('apa-apa', '.', 8.82, 9.30), ('Cerita', '', 9.79, 10.04), ('aja', ',', 10.04, 10.40), ('aku', '', 10.91, 11.06), ('dengerin', '.', 11.06, 11.54)]),
    ('arga', 12.92, 14.98, 52.30, [('Ayah', '...', 12.96, 13.34), ('masuk', '', 13.78, 13.96), ('rumah', '', 13.96, 14.24), ('sakit', '', 14.24, 14.58), ('lagi', '.', 14.58, 14.88)]),
]


def decode(path, filt=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path)]
    if filt:
        cmd += ['-af', filt]
    cmd += ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(np.float64)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


dry = decode(src)
# a phone call: band-limited, a little compressed and gritty, a touch quieter
phone = decode(src, 'highpass=f=320:p=2,lowpass=f=3300:p=2,acompressor=threshold=-24dB:ratio=3:attack=5:release=60,volume=1.6')

track = np.zeros(int(FILM * SR))
words = []
for who, a, b, at, ws in LINES:
    seg = (phone if who == 'laras' else dry)[int(a * SR):int(b * SR)].copy()
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f)
    seg[-f:] *= np.linspace(1, 0, f)
    target = -25.0 if who == 'laras' else (-18.0 if a < 7 else -19.5)  # speech RMS; master.py sets the final loudness
    seg *= 10 ** ((target - rms_db(seg[np.abs(seg) > 0.01])) / 20)
    if who == 'arga' and a < 7:
        # a shaky in-breath before he finally says it: band-passed noise, swelling, with a tremble
        n = int(0.62 * SR)
        r = np.random.default_rng(5)
        tt = np.arange(n) / SR
        br = np.convolve(r.standard_normal(n), np.ones(9) / 9, mode='same')
        br = np.fft.irfft(np.fft.rfft(br) * np.clip(1 - np.abs(np.fft.rfftfreq(n, 1 / SR) - 1700) / 1500, 0, 1), n)
        env = np.sin(np.pi * np.clip(tt / 0.62, 0, 1)) ** 1.5 * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * tt))
        br = br * env
        br *= 10 ** ((-36.0 - rms_db(br[env > 0.3])) / 20)
        i = int((at - 0.78) * SR)
        track[i:i + n] += br
    if who == 'arga' and a > 12:
        seg *= np.linspace(1.0, 0.7, len(seg))  # his voice starts to sink under the returning music
    i = int(at * SR)
    track[i:i + len(seg)] += seg
    for text, p, s, e in ws:
        words.append({'w': text, 's': round(at + s - a, 3), 'e': round(at + e - a, 3), 'p': p})

pub = studio / 'public' / SLUG
pub.mkdir(parents=True, exist_ok=True)
pk = np.abs(track).max()
if pk > 0.89:
    track *= 0.89 / pk
with wave.open(str(pub / 'voice.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(track, -1, 1) * 32767).astype('<i2').tobytes())
(studio / 'src' / 'episodes' / SLUG / 'words.json').write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'voice.wav {FILM:.1f} s, {len(words)} words')
for who, a, b, at, ws in LINES:
    print(f'  {who:5s} {at:6.2f}-{at + b - a:6.2f} s  ' + ' '.join(t + p for t, p, _, _ in ws))

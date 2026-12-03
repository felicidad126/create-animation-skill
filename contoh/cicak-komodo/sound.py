"""The episode's own sounds, made from code and the free library clips (no API, no credits).

python src/episodes/cicak-komodo/sound.py        (from the studio folder; run after plan.py, before sfx.py)

Writes into library/sfx/:
  cicak_score.wav   the music: silent under the hook, a tense bed (drone, a heartbeat that speeds up, a thin high
                    tone that creeps upward) from the open loop until the cicak lands, where it stops dead; silence
                    for the twist and the payoff; then a music-box line that climbs through the last shot and is cut
                    hard on the final frame, so the loop restarts on the hook. Timed from timeline.json + words.json,
                    so a new narration re-times it.
  fridge_hum.wav    the fridge's hum, looped from power_hum, low-passed (the only sound in the silence)
  creak.wav         the ceiling creak at frame 0: the crack clip slowed and low-passed
  slap.wav          a wet slap for the tail hitting the tiles: a filtered noise burst on a low thump
  buk.wav           the BUK: a driven low thump (its harmonics carry it on a phone speaker) and a plaster crunch
"""
import json, pathlib, subprocess, wave

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
STUDIO = HERE.parents[2]
LIB = STUDIO / 'library' / 'sfx'
SR = 48000
tl = json.loads((HERE / 'timeline.json').read_text())
words = json.loads((HERE / 'words.json').read_text())
FPS = tl['fps']
seg = {s['shot']: s['a'] / FPS for s in reversed(tl['segments'])}  # first start of each shot


def word(w, n=1):
    k = 0
    for x in words:
        if x['w'].lower() == w.lower():
            k += 1
            if k == n:
                return x
    raise SystemExit(f'no word {w} #{n}')


T_TENSE = seg['S3']
T_LAND = word('jatuh', 2)['e'] + 2 / FPS  # matches s10Land() in shots.tsx
T_LOOP = seg['S16']
T_END = tl['total'] / FPS
L = T_END + 0.4
n = int(L * SR)
t = np.arange(n) / SR
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def write(name, y, stereo=True):
    y = y / max(1e-9, np.abs(y).max()) * 0.6
    with wave.open(str(LIB / name), 'wb') as w:
        w.setnchannels(2 if stereo else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        data = np.repeat(y[:, None], 2, 1) if stereo else y
        w.writeframes((data * 32767).astype('<i2').tobytes())
    print('wrote', LIB / name)


def env(a, b, fade_in=0.0, fade_out=0.005):
    """1 between a and b seconds with linear fades, 0 elsewhere."""
    e = np.clip((t - a) / max(1e-6, fade_in), 0, 1) if fade_in else (t >= a).astype(float)
    e *= np.clip((b - t) / max(1e-6, fade_out), 0, 1)
    return e


# ---------------------------------------------------------------- the score
y = np.zeros(n)
rng = np.random.default_rng(11)
# 1. tense bed: D2 + A2 drone with a slow swell, a low rumble
k = env(T_TENSE, T_LAND, fade_in=1.4)
grow = np.clip((t - T_TENSE) / (T_LAND - T_TENSE), 0, 1)
y += k * (0.05 + 0.03 * grow) * (np.sin(2 * np.pi * hz(38) * t) + 0.55 * np.sin(2 * np.pi * hz(45) * t + 0.3)) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.3 * t))
noise = rng.standard_normal(n)
rumble = np.convolve(noise, np.ones(400) / 400, mode='same')
y += k * 0.6 * rumble * (0.4 + 0.6 * grow)
# 2. a heartbeat that speeds up from 84 to 128 bpm: lub-dub low thumps
at = T_TENSE + 0.6
while at < T_LAND - 0.15:
    g = np.clip((at - T_TENSE) / (T_LAND - T_TENSE), 0, 1)
    bpm = 84 + 44 * g
    for off, amp in ((0.0, 1.0), (0.16, 0.6)):
        i = int((at + off) * SR)
        m = min(int(0.25 * SR), n - i)
        if m > 0:
            s = np.arange(m) / SR
            y[i:i + m] += amp * (0.10 + 0.06 * g) * np.sin(2 * np.pi * (58 - 20 * s) * s) * np.exp(-s * 18) * np.minimum(1, s / 0.003)
    at += 60.0 / bpm
# 3. a thin high tone from the science beat that creeps up a whole tone to the fall
T_HI = seg['S7']
khi = env(T_HI, T_LAND, fade_in=1.0)
gl = np.clip((t - T_HI) / max(1e-6, T_LAND - T_HI), 0, 1)
f_hi = hz(74) * 2 ** (2 * gl / 12)
ph = 2 * np.pi * np.cumsum(f_hi) / SR
y += khi * 0.017 * (np.sin(ph + 0.004 * np.sin(2 * np.pi * 5.5 * t) * 200) + 0.4 * np.sin(2 * ph * 1.003))
# hard stop at the landing
stop = int(T_LAND * SR)
y[stop - int(0.004 * SR):stop] *= np.linspace(1, 0, int(0.004 * SR))
y[stop:] = 0


def tone(m, at, amp, decay, dur=2.5):
    i = int(at * SR)
    kk = min(int(dur * SR), n - i)
    if kk <= 0:
        return
    s = np.arange(kk) / SR
    f = hz(m)
    e = np.exp(-s * decay) * np.minimum(1.0, s / 0.003)
    y[i:i + kk] += amp * e * (np.sin(2 * np.pi * f * s) + 0.3 * np.sin(4 * np.pi * f * s) + 0.1 * np.sin(6 * np.pi * f * s))


# 4. the loop: a music box that climbs, faster and higher, cut hard on the last frame
notes = [65, 69, 72, 77, 76, 72, 69, 72, 74, 77, 81, 79, 77, 81, 84, 89, 88, 84, 81, 84, 86, 89, 93, 96]
at = T_LOOP + 0.05
i = 0
while at < T_END:
    g = np.clip((at - T_LOOP) / (T_END - T_LOOP), 0, 1)
    tone(notes[i % len(notes)] + 12 * (i // len(notes)), at, 0.05 + 0.035 * g, 3.5)
    if i % 4 == 0:
        tone(53 + (5 if (i // 4) % 2 else 0), at, 0.04 + 0.04 * g, 1.5)
    i += 1
    at += 0.2 - 0.07 * g
cut = int(T_END * SR)
y[cut - int(0.012 * SR):cut] *= np.linspace(1, 0, int(0.012 * SR))
y[cut:] = 0
write('cicak_score.wav', y)


# ---------------------------------------------------------------- fridge hum, creak, slap (ffmpeg from library clips)
def ff(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


ff('-stream_loop', '9', '-i', str(LIB / 'power_hum-ae629acb.mp3'), '-t', f'{L:.2f}', '-af', 'atrim=start=0.08,asetpts=PTS-STARTPTS,lowpass=f=900,highpass=f=60', '-ar', str(SR), '-ac', '2', str(LIB / 'fridge_hum.wav'))
ff('-i', str(LIB / 'crack-3cbd3c57.mp3'), '-af', 'asetrate=44100*0.62,aresample=48000,lowpass=f=1600,aecho=0.6:0.4:40:0.25', '-ac', '2', str(LIB / 'creak.wav'))
s = np.arange(int(0.22 * SR)) / SR
burst = np.random.default_rng(5).standard_normal(len(s))
burst = np.convolve(burst, np.array([1, -0.6]), mode='same')  # brighten
slap = burst * np.exp(-s * 38) * 0.6 + np.sin(2 * np.pi * (110 - 60 * s) * s) * np.exp(-s * 25)
slap *= np.minimum(1, s / 0.001)
write('slap.wav', slap)

# the BUK: a falling sine driven through tanh (odd harmonics 150-700 Hz, so a phone speaker plays it loud), a short
# body knock, and a crunch of plaster (band-passed noise), all at once
s = np.arange(int(0.9 * SR)) / SR
ph = 2 * np.pi * np.cumsum(115 * np.exp(-s * 4) + 45) / SR
thump = np.tanh(3.5 * np.sin(ph)) * np.exp(-s * 6)
knock = np.sin(2 * np.pi * 210 * s) * np.exp(-s * 30)
crunch = np.random.default_rng(9).standard_normal(len(s))
crunch = np.convolve(crunch, np.hanning(9) / 4.5, mode='same') - np.convolve(crunch, np.hanning(60) / 30, mode='same')
# a body slam in the speaker's range: a 330 Hz knock and band-passed noise (300-2000 Hz) that decay over ~150 ms
slam = np.random.default_rng(13).standard_normal(len(s))
slam = np.convolve(slam, np.hanning(24) / 12, mode='same') - np.convolve(slam, np.hanning(160) / 80, mode='same')
mid = np.sin(2 * np.pi * 330 * s) * np.exp(-s * 14) + 0.6 * np.sin(2 * np.pi * 520 * s) * np.exp(-s * 20)
buk = thump * 0.45 + knock * 0.7 + crunch * np.exp(-s * 10) * 0.8 + slam * np.exp(-s * 6) * 1.6 + mid * 1.1
buk *= np.minimum(1, s / 0.002)
# make it dense, not spiky: hold the body ~250 ms and saturate, so it is loud at the same true peak (a spiky hit
# just gets pulled down by the -1.5 dBTP ceiling at mastering)
hold = np.where(s < 0.25, 1.0, np.exp(-(s - 0.25) * 9))
buk = np.tanh(3.0 * buk / np.abs(buk).max() * (0.55 + 0.45 * hold))
write('buk.wav', buk)

# ---------------------------------------------------------------- hits that belong in the pause after a word
# episode.json "sound.word_end_events": [word, occurrence, frames after the word ends, clip, gain, align, until]. sfx.py
# cues only on word starts, so these are resolved here to frames and written into "events" (after "events_base").
EP = HERE / 'episode.json'
ep = json.loads(EP.read_text())
snd = ep['sound']
resolved = []
for wd, occ, off, clip, gain, align, until in snd.get('word_end_events', []):
    f = round(word(wd, occ)['e'] * FPS) + off
    ev = [f'f:{f}', clip, gain, align]
    if until:
        ev.append(until)
    resolved.append(ev)
snd['events'] = list(snd.get('events_base', [])) + resolved
EP.write_text(json.dumps(ep, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'{len(resolved)} word-end hits written to episode.json sound.events')


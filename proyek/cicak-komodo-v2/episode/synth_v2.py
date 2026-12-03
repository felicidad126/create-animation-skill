"""Free, seeded sound for "Cicak di rumahmu sebesar komodo?" v2: a tense score timed to the cut (in on "Kabar
baiknya", a rise into the fall, cut dead on the impact, a nervy pulse under the payoff, a swell that is cut on the
loop back to frame 0), the ceiling's creak, plaster crumbling, the gecko's call and startle, the tail's wet slaps,
crickets and the fridge. numpy only. Same command, same files.

    python3 synth_v2.py <studio>/library/sfx <studio>/src/episodes/cicak-komodo-v2/timeline.json

Times come from timeline.json (shot starts), so a new narration retimes the score: re-run plan.py, then this."""
import json, sys, wave
import numpy as np

SR = 48000
OUT = sys.argv[1]
TL = json.load(open(sys.argv[2]))
FPS = TL['fps']
START = {}
for s in TL['segments']:
    START.setdefault(s['shot'], s['a'] / FPS)
END = TL['total'] / FPS
MUS0 = START['S2']          # "Kabar baiknya": the score comes in
CICAK = START['S4']         # the science
CUKUP = START['S6']
TAPI = START['S7']
MUSTAHIL = START['S8']
JADI = START['S9']          # the rise into the fall
HIT = START['S9'] + 27 / FPS  # the impact (S9_HIT in shots.tsx): the score stops dead
SUCK = HIT - 0.08            # ...a breath before it: 2-3 frames of nothing, so the hit lands in a hole
PAY = START['S11']          # "Kabar buruknya?": the nervy pulse
STABS = [START['S12'], START['S13'], START['S14']]
LOOP = START['S15']         # "Untung…": the swell, cut on the last frame
rng = np.random.default_rng(23)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def save(name, y, stereo=None):
    y = np.asarray(y, dtype=np.float64)
    st = np.stack([y, y], 1) if stereo is None else stereo
    st = st / max(1e-9, np.abs(st).max()) * 0.5  # peak -6 dBFS; levels are set by sfx.py
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype('<i2').tobytes())
    print(name, f'{len(st) / SR:.2f} s')


def lowpass(y, fc):
    Y = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    g = np.clip(1 - (f - fc) / (fc * 0.8), 0, 1)
    g = 0.5 - 0.5 * np.cos(np.pi * g)
    return np.fft.irfft(Y * g, len(y))


def bandpass(y, lo, hi):
    Y = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(Y * ((f > lo) & (f < hi)), len(y))


def reverb(y, secs=1.6, mix=0.3, seed=3):
    r = np.random.default_rng(seed)
    n = int(secs * SR)
    ir = lowpass(r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / secs)), 5000)
    L = len(y) + n
    wet = np.fft.irfft(np.fft.rfft(y, L) * np.fft.rfft(ir, L), L)[: len(y)]
    wet = wet / max(1e-9, np.abs(wet).max()) * np.abs(y).max()
    return (1 - mix) * y + mix * wet


# ---------------------------------------------------------------- the score
n = int(END * SR)
t = np.arange(n) / SR
pad = np.zeros(n)


def strings(m, a, b, amp, att=0.9, rel=0.5, trem=0.0):
    i0, i1 = int(a * SR), min(n, int((b + rel) * SR))
    if i1 <= i0:
        return
    s_ = np.arange(i1 - i0) / SR
    env = np.minimum(1, s_ / att) * np.clip((b + rel - a - s_) / rel, 0, 1)
    v = np.zeros_like(s_)
    for d in (-0.07, 0, 0.06):
        v += 2 * ((s_ * hz(m + d) + rng.random()) % 1) - 1
    am = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * s_)
    if trem:
        am = am * (1 - trem + trem * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * s_)))
    pad[i0:i1] += amp * env * v * am


# A: low and close under the open loop and the science, D minor, darkening toward "Mustahil"
chords = [
    (MUS0, CICAK, [38, 45, 50], 0.032),
    (CICAK, CUKUP, [38, 45, 50, 53], 0.032),
    (CUKUP, TAPI, [46, 50, 53, 58], 0.03),
    (TAPI, MUSTAHIL, [43, 50, 55, 58], 0.034),
    (MUSTAHIL, JADI, [45, 52, 55, 61], 0.036),
]
for a_, b_, ms, amp in chords:
    for m in ms:
        strings(m, a_, b_, amp, att=1.4 if a_ == MUS0 else 0.35, rel=0.35)
strings(81, MUSTAHIL, JADI, 0.012, att=0.15, rel=0.1, trem=0.8)  # a high tremolo on "Mustahil"
# B: "Jadi dia jatuh": everything rises until the impact cuts it
for m, amp in [(38, 0.03), (50, 0.04), (56, 0.04), (62, 0.045), (63, 0.03), (68, 0.035)]:
    strings(m, JADI - 0.05, HIT, amp, att=0.6, rel=0.01)
# C: the payoff: a nervy low pulse with a stab on each cut
for m in (38, 45):
    strings(m, PAY + 0.05, LOOP, 0.028, att=0.25, rel=0.2)
for st in STABS:
    for m in (50, 53, 57):
        strings(m, st + 0.02, st + 0.16, 0.045, att=0.01, rel=0.12)
# D: "Untung…": a rising swell toward a bright, unresolved chord, cut on the loop
for m, amp in [(38, 0.03), (50, 0.035), (54, 0.035), (57, 0.04), (62, 0.04), (66, 0.03), (69, 0.03)]:
    strings(m, LOOP + 0.05, END, amp, att=1.4, rel=0.01)
pad = lowpass(pad, 2600)
pad = pad - lowpass(pad, 55)
rise = np.ones(n)
rise = np.where((t >= JADI) & (t < HIT), 1 + 0.7 * np.clip((t - JADI) / (HIT - JADI), 0, 1) ** 2, rise)  # under "Jadi dia jatuh": kept 6 dB under the words
rise = np.where(t >= LOOP, 0.4 + 0.8 * np.clip((t - LOOP) / (END - LOOP), 0, 1) ** 1.5, rise)
rise = np.where(t < MUS0 + 2, 0.6 + 0.4 * np.clip((t - MUS0) / 2, 0, 1), rise)
pad *= rise

# plucks: a soft, curious pulse under the science (100 bpm); a nervy one (150 bpm) under the payoff
pluck = np.zeros(n)


def pizz(m, at, amp):
    i0 = int(at * SR); k = min(n - i0, int(0.45 * SR))
    if k <= 0:
        return
    s_ = np.arange(k) / SR
    f = hz(m)
    pluck[i0:i0 + k] += amp * np.exp(-s_ * 10) * np.minimum(1, s_ / 0.003) * (np.sin(2 * np.pi * f * s_) + 0.4 * np.sin(4 * np.pi * f * s_) + 0.15 * np.sin(6 * np.pi * f * s_))


line = [50, 53, 57, 53, 50, 52, 53, 57]
at, k = MUS0 + 0.5, 0
while at < JADI:
    pizz(line[k % len(line)], at, 0.045 + 0.02 * ((k % 4) == 0))
    at += 0.6; k += 1
at = JADI
while at < HIT - 0.02:
    pizz([50, 53, 56, 59][k % 4], at, 0.06)
    at += 0.15; k += 1
at = PAY + 0.1
while at < END - 0.05:
    pizz([38, 38, 45, 41][k % 4] + 12, at, 0.055 if at < LOOP else 0.04)
    at += 0.4 if at < LOOP else 0.2
    k += 1
pluck = lowpass(pluck, 2200)

# timpani: a roll into the impact and into the loop cut
timp = np.zeros(n)


def thump(at, m, amp, dec=4.0):
    i0 = int(at * SR); k = min(n - i0, int(1.4 * SR))
    if k <= 0:
        return
    s_ = np.arange(k) / SR
    f = hz(m) * (1 + 0.08 * np.exp(-s_ * 30))
    ph = 2 * np.pi * np.cumsum(f) / SR
    timp[i0:i0 + k] += amp * np.exp(-s_ * dec) * (np.sin(ph) + 0.3 * np.sin(1.5 * ph)) + amp * 0.3 * rng.standard_normal(k) * np.exp(-s_ * 40)


at = JADI
while at < HIT - 0.02:
    thump(at, 33, 0.03 + 0.09 * (at - JADI) / (HIT - JADI), 9)
    at += 0.06
at = END - 1.0
while at < END - 0.04:
    thump(at, 38, 0.02 + 0.08 * (at - (END - 1.0)), 9)
    at += 0.06
timp = lowpass(timp, 900)

mix = reverb(pad + pluck + timp, 1.8, 0.3, 5)
# the rise gives way under the last word before the impact ("jatuh", the 0.45 s before it), so the word stays clear
dip = np.ones(n)
d0, d1, rr = int((HIT - 0.47) * SR), int(SUCK * SR), int(0.04 * SR)
dip[d0:d1] = 0.5
dip[d0 - rr:d0] = np.linspace(1, 0.5, rr)
mix *= dip
# hard stops: dead on the impact (silence until "Kabar buruknya?"), and on the last frame
for a_, b_ in [(SUCK, PAY), (END - 0.01, END)]:
    i0, i1 = int(a_ * SR), int(b_ * SR)
    f = int(0.008 * SR)
    mix[i0 - f:i0] *= np.linspace(1, 0, f)
    mix[i0:i1] = 0
i = int(PAY * SR)
mix[i:i + int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
mix[: int(MUS0 * SR)] = 0
left = mix + 0.12 * np.roll(pad, 240)
right = mix + 0.12 * np.roll(pad, -240)
for ch in (left, right):
    ch[: int(MUS0 * SR)] = 0
    ch[int(SUCK * SR):int(PAY * SR)] = 0
    ch[int((END - 0.01) * SR):] = 0
save('v2_score', mix, np.stack([left, right], 1))

# ---------------------------------------------------------------- the ceiling creaks under the weight ("krek")
k = int(0.75 * SR)
s = np.arange(k) / SR
cr = np.zeros(k)
r = np.random.default_rng(51)
at = 0.02
while at < 0.62:
    i0 = int(at * SR)
    m = min(k - i0, int(0.03 * SR))
    q = np.arange(m) / SR
    a = 0.4 + 0.6 * np.sin(np.pi * at / 0.64)
    ping = np.sin(2 * np.pi * (620 + 140 * r.random()) * q) + 0.6 * np.sin(2 * np.pi * (1480 + 300 * r.random()) * q)
    cr[i0:i0 + m] += a * ping * np.exp(-q * 160)
    at += 0.012 + 0.03 * r.random() * (1.2 - np.sin(np.pi * at / 0.64))
groan = lowpass(r.standard_normal(k), 400) * np.sin(np.pi * np.clip(s / 0.7, 0, 1)) * 0.5
save('creak', reverb(cr + groan, 0.6, 0.25, 7))

# ---------------------------------------------------------------- plaster crumbling: grit trickling down
k = int(0.9 * SR)
s = np.arange(k) / SR
gr = np.zeros(k)
r = np.random.default_rng(61)
for i in range(70):
    at = r.random() ** 1.8 * 0.8
    i0 = int(at * SR); m = min(k - i0, int(0.02 * SR))
    q = np.arange(m) / SR
    gr[i0:i0 + m] += (0.3 + r.random()) * bandpass(r.standard_normal(m), 1500, 6500) * np.exp(-q * 300) * (1 - at)
save('crumble', reverb(gr, 0.4, 0.2, 8))


# ---------------------------------------------------------------- the gecko: "ck", heavy and close; a startled double
def chuck(amp=1.0, pitch=1.0, seed=0):
    r = np.random.default_rng(seed)
    k = int(0.16 * SR)
    s = np.arange(k) / SR
    click = bandpass(r.standard_normal(k) * np.exp(-s * 160), 900 * pitch, 3200 * pitch)
    f = 520 * pitch * (1 - 0.25 * np.minimum(1, s / 0.05))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-s * 38) * np.minimum(1, s / 0.002)
    body = np.sin(2 * np.pi * 150 * pitch * s) * np.exp(-s * 30) * 0.6
    return amp * (click * 1.4 + tone + body)


one = np.zeros(int(0.6 * SR))
c = chuck(1, 0.95, 1)
one[: len(c)] += c
save('gecko_ck', reverb(one, 0.5, 0.25, 9))
st = np.zeros(int(0.6 * SR))
for i, (at, p) in enumerate([(0.0, 1.25), (0.07, 1.35)]):
    c = chuck(1, p, 30 + i)
    st[int(at * SR):int(at * SR) + len(c)] += c
hs = np.arange(int(0.35 * SR)) / SR
st[int(0.05 * SR):int(0.05 * SR) + len(hs)] += 0.35 * bandpass(np.random.default_rng(33).standard_normal(len(hs)), 2500, 8000) * np.exp(-hs * 9)
save('gecko_startle', reverb(st, 0.4, 0.2, 9))

# ---------------------------------------------------------------- the tail's wet slaps on the tiles
sl = np.zeros(int(0.7 * SR))
for i, (at, a) in enumerate([(0.0, 1.0), (0.18, 0.55), (0.36, 0.3)]):
    r = np.random.default_rng(40 + i)
    k = int(0.12 * SR)
    s = np.arange(k) / SR
    v = bandpass(r.standard_normal(k) * np.exp(-s * 55) * a, 250, 1500) + 0.4 * a * np.sin(2 * np.pi * 110 * s) * np.exp(-s * 40)
    sl[int(at * SR):int(at * SR) + k] += v
save('tail_slap', reverb(sl, 0.3, 0.2, 12))

# ---------------------------------------------------------------- the body of the BUK: a short low thump under the
# library hit (75 -> 38 Hz over 0.4 s), loud without adding a sharp peak
k = int(0.5 * SR)
s = np.arange(k) / SR
f = 38 + 37 * np.exp(-s * 9)
ph = 2 * np.pi * np.cumsum(f) / SR
sub = np.sin(ph) * np.exp(-s * 7) * np.clip(s / 0.004, 0, 1)
sub += 0.25 * lowpass(rng.standard_normal(k), 180) * np.exp(-s * 25)
save('buk_sub', sub)

# ---------------------------------------------------------------- crickets outside, and the open fridge's hum
L2 = END + 1.0
n2 = int(L2 * SR)
cr = np.zeros((n2, 2))
for who, (f0, every, pan, amp) in enumerate([(4600, 0.62, 0.3, 1.0), (4150, 0.83, 0.7, 0.7), (5100, 1.1, 0.45, 0.45)]):
    r = np.random.default_rng(20 + who)
    at = r.random() * every
    while at < L2 - 0.2:
        k = int(0.09 * SR)
        s = np.arange(k) / SR
        am = (np.sin(2 * np.pi * 33 * s) > 0).astype(float) * np.sin(np.pi * s / 0.09)
        v = amp * am * np.sin(2 * np.pi * f0 * (1 + 0.01 * r.standard_normal()) * s)
        i0 = int(at * SR)
        cr[i0:i0 + k, 0] += v * (1 - pan)
        cr[i0:i0 + k, 1] += v * pan
        at += every * (0.9 + 0.2 * r.random())
cr[:, 0] = lowpass(cr[:, 0], 7000)
cr[:, 1] = lowpass(cr[:, 1], 7000)
save('crickets_v2', cr[:, 0], cr)
s3 = np.arange(n2) / SR
r3 = np.random.default_rng(31)
hum = 0.5 * np.sin(2 * np.pi * 100 * s3) + 0.3 * np.sin(2 * np.pi * 150 * s3 + 1) + 0.18 * np.sin(2 * np.pi * 200 * s3 + 2) + 0.08 * np.sin(2 * np.pi * 300 * s3)
hum *= 1 + 0.08 * np.sin(2 * np.pi * 0.31 * s3)
room = lowpass(r3.standard_normal(n2), 900) * 0.6 + lowpass(r3.standard_normal(n2), 4000) * 0.08
save('fridge_v2', 0.35 * hum + room)

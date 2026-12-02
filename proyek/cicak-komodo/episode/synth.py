"""Free, seeded sound for "Cicak sebesar komodo": a nature-documentary score (grand, then a hush under the science,
a swell into the crash), the gecko's call,
crickets, the dropped tail's wet slaps. numpy only; filtering and reverb by FFT. Same command, same files."""
import sys, wave
import numpy as np

SR = 48000
OUT = sys.argv[1]
rng = np.random.default_rng(11)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def save(name, y, stereo=None):
    y = np.asarray(y, dtype=np.float64)
    if stereo is None:
        st = np.stack([y, y], 1)
    else:
        st = stereo
    st = st / max(1e-9, np.abs(st).max()) * 0.5  # peak -6 dBFS; levels are set by sfx.py
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype('<i2').tobytes())
    print(name, f'{len(st) / SR:.2f} s')


def lowpass(y, fc):  # a gentle FFT low-pass (raised-cosine roll-off around fc)
    Y = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    g = np.clip(1 - (f - fc) / (fc * 0.8), 0, 1)
    g = 0.5 - 0.5 * np.cos(np.pi * g)
    return np.fft.irfft(Y * g, len(y))


def bandpass(y, lo, hi):
    Y = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    g = ((f > lo) & (f < hi)).astype(float)
    return np.fft.irfft(Y * g, len(y))


def reverb(y, secs=1.6, mix=0.3, seed=3):
    r = np.random.default_rng(seed)
    n = int(secs * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / secs))
    ir = lowpass(ir, 5000)
    L = len(y) + n
    wet = np.fft.irfft(np.fft.rfft(y, L) * np.fft.rfft(ir, L), L)[: len(y)]
    wet = wet / max(1e-9, np.abs(wet).max()) * np.abs(y).max()
    return (1 - mix) * y + mix * wet


# ---------------------------------------------------------------- the score
# Times in seconds on the team's narration (words.json): the grand part peaks just before "Tetap di plafon", dips on "Tapi"
# into a quiet, curious science bed under the explanation, swells as it falls and is cut on the impact by sfx.py
# ("until": the crash), so the music dies with the light. Override with: synth.py <out> turn nyata jadi hit
TURN, NYATA, JADI, HIT = (float(v) for v in (sys.argv[2:6] if len(sys.argv) >= 6 else (13.12, 20.08, 21.16, 22.33)))
PEAK = 11.45  # the peak lands in the pause between "komodo?" and "Tetap"
L = HIT + 0.5
n = int(L * SR)
t = np.arange(n) / SR
pad = np.zeros(n)


def strings(m, a, b, amp, att=0.9, rel=0.6):
    """A held string note: three detuned saws with a swell and a release."""
    i0, i1 = int(a * SR), min(n, int((b + rel) * SR))
    if i1 <= i0:
        return
    s_ = np.arange(i1 - i0) / SR
    env = np.minimum(1, s_ / att) * np.clip((b + rel - a - s_) / rel, 0, 1)
    v = np.zeros_like(s_)
    for d in (-0.07, 0, 0.06):
        f = hz(m + d)
        v += 2 * ((s_ * f + rng.random()) % 1) - 1
    pad[i0:i1] += amp * env * v * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * s_))


# A: the grand documentary bed, D major, building to the peak on "Tetap di plafon"
grand = [
    (0.0, 3.0, [38, 50, 57, 62, 66]),
    (3.0, 6.0, [38, 50, 55, 62, 67]),
    (6.0, 8.9, [35, 47, 54, 59, 62]),
    (8.9, 10.4, [31, 43, 55, 59, 62]),
    (10.4, PEAK, [33, 45, 57, 61, 64]),
    (PEAK, TURN, [38, 50, 57, 62, 66, 69, 74]),
]
for a_, b_, ms in grand:
    for m in ms:
        strings(m, a_, b_, 0.055 if m > 45 else 0.035, rel=0.6 if b_ < TURN else 0.25)
swell = 0.45 + 0.55 * np.clip((t - 1.0) / (PEAK - 1.0), 0, 1) ** 1.6
swell = np.where(t < TURN, swell, 1.0)
# B: "Tapi…": the same strings drop to a hush in D minor, low and close, under the explanation
science = [
    (TURN + 0.15, NYATA, [38, 45, 53, 57], 0.03),
    (NYATA - 0.1, JADI, [38, 45, 53, 56, 62], 0.034),
]
for a_, b_, ms, amp in science:
    for m in ms:
        strings(m, a_, b_, amp, att=0.6, rel=0.3)
# C: "Jadi ia jatuh": everything swells, rising, until the crash cuts it
for m, amp in [(38, 0.03), (50, 0.04), (56, 0.04), (62, 0.045), (63, 0.03), (68, 0.035)]:
    strings(m, JADI - 0.05, L, amp, att=1.0, rel=0.05)
pad = lowpass(pad, 2600)
pad = pad - lowpass(pad, 55)  # keep the rumble out: phones can't play it and it muddies the voice
riser = np.where(t < JADI, 1.0, 1.0 + 1.4 * np.clip((t - JADI) / (HIT - JADI), 0, 1) ** 2)
pad *= swell * riser

# a horn line, noble and a little self-important, over the grand part only
horn = np.zeros(n)
for m, a_, d in [(57, 0.8, 1.6), (62, 2.4, 0.8), (64, 3.2, 1.2), (66, 4.4, 1.4), (64, 6.1, 0.9), (62, 7.0, 1.7), (59, 8.9, 0.7), (62, 9.6, 0.8), (64, 10.4, 1.0), (69, PEAK, TURN - PEAK - 0.2)]:
    i0 = int(a_ * SR); k = min(n - i0, int((d + 0.4) * SR))
    s_ = np.arange(k) / SR
    env = np.minimum(1, s_ / 0.12) * np.clip((d + 0.4 - s_) / 0.4, 0, 1)
    f = hz(m - 12) * (1 + 0.003 * np.sin(2 * np.pi * 5 * s_))
    ph = 2 * np.pi * np.cumsum(f) / SR
    horn[i0:i0 + k] += env * (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(4 * ph))
horn = lowpass(horn, 1800) * 0.07 * swell

# plucks: a soft, curious pizzicato pulse under the science (and quicker as it falls)
pluck = np.zeros(n)
def pizz(m, at, amp):
    i0 = int(at * SR); k = min(n - i0, int(0.5 * SR))
    if k <= 0:
        return
    s_ = np.arange(k) / SR
    f = hz(m)
    pluck[i0:i0 + k] += amp * np.exp(-s_ * 9) * np.minimum(1, s_ / 0.003) * (np.sin(2 * np.pi * f * s_) + 0.4 * np.sin(4 * np.pi * f * s_) + 0.15 * np.sin(6 * np.pi * f * s_))
beat = 60 / 96
line = [50, 53, 57, 53, 50, 52, 53, 57]
at, k = TURN + 0.55, 0
while at < JADI:
    pizz(line[k % len(line)], at, 0.05 + 0.02 * ((k % 4) == 0))
    at += beat; k += 1
at = JADI
while at < HIT:
    pizz([50, 53, 56, 59][k % 4], at, 0.06)
    at += beat / 2; k += 1
pluck = lowpass(pluck, 2200)

# a high tremolo on "Ini nyata"
trem = np.zeros(n)
i0, i1 = int(NYATA * SR), int(JADI * SR)
s_ = np.arange(i1 - i0) / SR
trem[i0:i1] = 0.02 * np.sin(2 * np.pi * hz(81) * s_) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * s_)) * np.minimum(1, s_ / 0.3) * np.clip((JADI - NYATA - s_) / 0.2, 0, 1)

# timpani: a hit on frame 0 and on the peak, a roll as it falls
timp = np.zeros(n)
def thump(at, m, amp, dec=4.0):
    i0 = int(at * SR); k = min(n - i0, int(1.6 * SR))
    if k <= 0:
        return
    s_ = np.arange(k) / SR
    f = hz(m) * (1 + 0.08 * np.exp(-s_ * 30))
    ph = 2 * np.pi * np.cumsum(f) / SR
    timp[i0:i0 + k] += amp * np.exp(-s_ * dec) * (np.sin(ph) + 0.3 * np.sin(1.5 * ph)) + amp * 0.3 * rng.standard_normal(k) * np.exp(-s_ * 40)
at = 10.4
while at < PEAK - 0.05:
    thump(at, 33, 0.05 + 0.12 * (at - 10.4) / (PEAK - 10.45), 9)
    at += 0.07
thump(PEAK, 38, 0.3, 3)
thump(0.0, 38, 0.25, 3)
at = JADI
while at < HIT:
    thump(at, 33, 0.04 + 0.16 * (at - JADI) / (HIT - JADI), 9)
    at += 0.06
timp = lowpass(timp, 900)

# a celesta glint as the cicak first appears, and as it starts to grow
cel = np.zeros(n)
for m, a_ in [(81, 2.75), (86, 3.1), (85, 10.45), (88, 10.8)]:
    i0 = int(a_ * SR); k = min(n - i0, int(2.0 * SR))
    s_ = np.arange(k) / SR
    cel[i0:i0 + k] += 0.04 * np.exp(-s_ * 2.2) * np.minimum(1, s_ / 0.004) * (np.sin(2 * np.pi * hz(m) * s_) + 0.3 * np.sin(4 * np.pi * hz(m) * s_))

mix = pad + horn + timp + cel + pluck + trem
mix = reverb(mix, 2.2, 0.35, 5)
# the dip on "Tapi": the grand part's tail is pulled down fast so the hush reads as a change, not a cut
dip = np.ones(n)
j0, j1, j2 = int((TURN - 0.05) * SR), int((TURN + 0.25) * SR), int((TURN + 0.9) * SR)
dip[j0:j1] = np.linspace(1, 0.25, j1 - j0)
dip[j1:j2] = np.linspace(0.25, 1, j2 - j1)
mix *= dip
end = int((L - 0.012) * SR)
mix[end:] *= np.linspace(1, 0, n - end)
left = mix + 0.15 * np.roll(pad, 240)
right = mix + 0.15 * np.roll(pad, -240)
save('doc_score', mix, np.stack([left, right], 1))

# ---------------------------------------------------------------- the gecko's call: "ck", heavy and close
def chuck(amp=1.0, pitch=1.0, seed=0):
    r = np.random.default_rng(seed)
    k = int(0.16 * SR)
    s = np.arange(k) / SR
    # a tongue click (a short noise burst through a resonance) and a hollow throat tone under it
    click = r.standard_normal(k) * np.exp(-s * 160)
    click = bandpass(click, 900 * pitch, 3200 * pitch)
    f = 520 * pitch * (1 - 0.25 * np.minimum(1, s / 0.05))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * np.exp(-s * 38) * np.minimum(1, s / 0.002)
    body = np.sin(2 * np.pi * 150 * pitch * s) * np.exp(-s * 30) * 0.6
    return amp * (click * 1.4 + tone + body)

one = np.zeros(int(0.7 * SR))
c = chuck(1, 0.95, 1)
one[: len(c)] += c
save('gecko_ck', reverb(one, 0.5, 0.25, 9))
call = np.zeros(int(1.2 * SR))
for i, (at, p, a) in enumerate([(0.0, 1.0, 1.0), (0.15, 0.98, 0.95), (0.3, 0.96, 0.9), (0.45, 0.93, 0.85)]):
    c = chuck(a, p, 10 + i)
    i0 = int(at * SR)
    call[i0:i0 + len(c)] += c
save('gecko_call', reverb(call, 0.5, 0.25, 9))

# ---------------------------------------------------------------- crickets outside the window (a bed, 26 s)
L2 = 26.0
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
save('crickets', cr[:, 0], cr)

# ---------------------------------------------------------------- the tail's wet slaps on the tiles
sl = np.zeros(int(0.9 * SR))
for i, (at, a) in enumerate([(0.0, 1.0), (0.21, 0.6), (0.43, 0.38), (0.62, 0.22)]):
    r = np.random.default_rng(40 + i)
    k = int(0.12 * SR)
    s = np.arange(k) / SR
    v = r.standard_normal(k) * np.exp(-s * 55) * a
    v = bandpass(v, 250, 1500) + 0.4 * a * np.sin(2 * np.pi * 110 * s) * np.exp(-s * 40)
    i0 = int(at * SR)
    sl[i0:i0 + k] += v
save('tail_slap', reverb(sl, 0.3, 0.2, 12))

# ---------------------------------------------------------------- the kitchen at night: an open fridge's hum and the room
L3 = 26.0
n3 = int(L3 * SR)
s3 = np.arange(n3) / SR
r3 = np.random.default_rng(31)
hum = 0.5 * np.sin(2 * np.pi * 100 * s3) + 0.3 * np.sin(2 * np.pi * 150 * s3 + 1) + 0.18 * np.sin(2 * np.pi * 200 * s3 + 2) + 0.08 * np.sin(2 * np.pi * 300 * s3)
hum *= 1 + 0.08 * np.sin(2 * np.pi * 0.31 * s3)
room = lowpass(r3.standard_normal(n3), 900) * 0.6 + lowpass(r3.standard_normal(n3), 4000) * 0.08
save('fridge_room', 0.35 * hum + room)

"""Free, seeded sound for "Cicak sebesar komodo": a nature-documentary score that stops dead, the gecko's call,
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


# ---------------------------------------------------------------- the score: grand, too serious, stops dead
L = 13.6  # held past the turn; sfx.py cuts it dead on "Tapi"
n = int(L * SR)
t = np.arange(n) / SR
pad = np.zeros(n)


def strings(m, a, b, amp):
    """A held string chord note: three detuned saws with a slow swell and release."""
    i0, i1 = int(a * SR), min(n, int((b + 0.6) * SR))
    s = np.arange(i1 - i0) / SR
    env = np.minimum(1, s / 0.9) * np.clip((b + 0.6 - a - s) / 0.6, 0, 1)
    v = np.zeros_like(s)
    for d in (-0.07, 0, 0.06):
        f = hz(m + d)
        v += 2 * ((s * f + rng.random()) % 1) - 1
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * s)
    pad[i0:i1] += amp * env * v * vib


chords = [  # (start, end, midi notes): D, G/D, Bm, G, A, then D in full for the peak
    (0.0, 3.0, [38, 50, 57, 62, 66]),
    (3.0, 6.0, [38, 50, 55, 62, 67]),
    (6.0, 8.9, [35, 47, 54, 59, 62]),
    (8.9, 10.4, [31, 43, 55, 59, 62]),
    (10.4, 11.8, [33, 45, 57, 61, 64]),
    (11.8, 13.6, [38, 50, 57, 62, 66, 69, 74]),
]
for a, b, ms in chords:
    for m in ms:
        strings(m, a, b, 0.055 if m > 45 else 0.035)
pad = lowpass(pad, 2600)
pad = pad - lowpass(pad, 55)  # keep the rumble out: phones can't play it and it muddies the voice
# crescendo toward the peak on "Tetap di plafon"
swell = 0.45 + 0.55 * np.clip((t - 1.0) / 10.8, 0, 1) ** 1.6
pad *= swell

# a horn line: noble, a little self-important
horn = np.zeros(n)
for m, a, d in [(57, 0.8, 1.6), (62, 2.4, 0.8), (64, 3.2, 1.2), (66, 4.4, 1.4), (64, 6.1, 0.9), (62, 7.0, 1.7), (59, 8.9, 0.7), (62, 9.6, 0.8), (64, 10.4, 1.3), (69, 11.8, 1.2)]:
    i0 = int(a * SR); k = min(n - i0, int((d + 0.4) * SR))
    s = np.arange(k) / SR
    env = np.minimum(1, s / 0.12) * np.clip((d + 0.4 - s) / 0.4, 0, 1)
    f = hz(m - 12) * (1 + 0.003 * np.sin(2 * np.pi * 5 * s))
    ph = 2 * np.pi * np.cumsum(f) / SR
    horn[i0:i0 + k] += env * (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(4 * ph))
horn = lowpass(horn, 1800) * 0.07 * swell

# timpani: a soft roll under A, one hit on the peak
timp = np.zeros(n)
def thump(at, m, amp, dec=4.0):
    i0 = int(at * SR); k = min(n - i0, int(1.6 * SR))
    s = np.arange(k) / SR
    f = hz(m) * (1 + 0.08 * np.exp(-s * 30))
    ph = 2 * np.pi * np.cumsum(f) / SR
    timp[i0:i0 + k] += amp * np.exp(-s * dec) * (np.sin(ph) + 0.3 * np.sin(1.5 * ph)) + amp * 0.3 * rng.standard_normal(k) * np.exp(-s * 40)
at = 10.4
while at < 11.75:
    thump(at, 33, 0.05 + 0.12 * (at - 10.4) / 1.35, 9)
    at += 0.07
thump(11.8, 38, 0.3, 3)
thump(0.0, 38, 0.25, 3)
timp = lowpass(timp, 900)

# a celesta glint: four notes as the gecko's head appears and at the premise
cel = np.zeros(n)
for m, a in [(81, 2.75), (86, 3.1), (85, 9.13), (88, 9.6)]:
    i0 = int(a * SR); k = min(n - i0, int(2.0 * SR))
    s = np.arange(k) / SR
    cel[i0:i0 + k] += 0.04 * np.exp(-s * 2.2) * np.minimum(1, s / 0.004) * (np.sin(2 * np.pi * hz(m) * s) + 0.3 * np.sin(4 * np.pi * hz(m) * s))

mix = pad + horn + timp + cel
mix = reverb(mix, 2.2, 0.35, 5)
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

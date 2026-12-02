"""Seeded numpy sound for "Akhirnya Dia Cerita" (60 s, 9:16, Indonesian): phone and foley clips, five ambience beds
and score.wav, a lo-fi loop whose "battery" low-pass drains it to digital silence until one warm piano chord brings
the music back. All synthesised from recipes (additive, FM, filtered noise); nothing imitates a brand sound. numpy +
stdlib wave only, FFT-domain filters and reverb, fixed seeds: the same command gives the same files. Every clip is
48 kHz stereo 16-bit, peak -6 dBFS (levels are set later by the mixer).   Usage: python3 synth.py <out_dir>
"""
import os, sys, wave
import numpy as np

SR = 48000
TAU = 2 * np.pi
OUT = '.'
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)               # MIDI note -> Hz
T = lambda d: np.arange(int(round(d * SR))) / SR           # time axis of d seconds
R = np.random.default_rng                                  # R(seed)

def save(name, y, hp=True):
    st = np.asarray(y, float); st = np.stack([st, st], 1) if st.ndim == 1 else st
    if hp: st = fade(np.stack([highpass(st[:, c], 20) for c in range(2)], 1), 0.001, 0.003)  # no DC, no end steps
    st = st / max(1e-12, np.abs(st).max()) * 0.5           # peak -6 dBFS
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.round(st * 32767).astype('<i2').tobytes())
    print(f'{name:14s} {len(st) / SR:6.2f} s')

# ------------------------------------------------------------------ helpers
def lpg(f, fc, o=2): return 1 / np.sqrt(1 + (f / fc) ** (2 * o))          # Butterworth-shaped magnitudes
def hpg(f, fc, o=2): return 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * o))
def bpg(f, lo, hi, o=2): return hpg(f, lo, o) * lpg(f, hi, o)
def pk(y): return y / max(1e-12, np.abs(y).max())                          # peak 1
def unit(y): return y / max(1e-12, np.sqrt(np.mean(y ** 2)))                # RMS 1
def glide(f): return TAU * np.cumsum(f) / SR                                # phase of a moving frequency

def ffilt(y, g):
    """Zero-phase FFT filter with gain curve g(freqs); zero-padded so the ringing cannot wrap round."""
    n = len(y); m = n + 8192
    return np.fft.irfft(np.fft.rfft(y, m) * g(np.fft.rfftfreq(m, 1 / SR)), m)[:n]

def lowpass(y, fc, o=2): return ffilt(y, lambda f: lpg(f, fc, o))
def highpass(y, fc, o=2): return ffilt(y, lambda f: hpg(f, fc, o))
def bandpass(y, lo, hi, o=2): return ffilt(y, lambda f: bpg(f, lo, hi, o))

def conv(y, ir):                                           # causal FFT convolution, length of y
    m = len(y) + len(ir)
    return np.fft.irfft(np.fft.rfft(y, m) * np.fft.rfft(ir, m), m)[:len(y)]

def reverb(y, secs=1.2, mix=0.25, seed=3, lp=5000):
    """Exponentially decaying noise IR, low-passed; the wet signal is scaled to the dry peak."""
    ir = R(seed).standard_normal(int(secs * SR)) * np.exp(-T(secs) * 6.9 / secs)
    ir = lowpass(ir, lp); ir[:240] *= np.linspace(0, 1, 240)
    wet = conv(y, ir)
    return (1 - mix) * y + mix * wet * np.abs(y).max() / max(1e-12, np.abs(wet).max())

def stereo_verb(y, secs, mix, seed, lp=5000):              # two different rooms -> natural width
    return np.stack([reverb(y, secs, mix, seed, lp), reverb(y, secs, mix, seed + 1, lp)], 1)

def automate(y, fn, N=4096):
    """Time-varying FFT filter: Hann blocks at 75 % overlap, each filtered by fn(t_centre, freqs). Click-free."""
    hop, n = N // 4, len(y)
    w = np.hanning(N + 1)[:N]; f = np.fft.rfftfreq(2 * N, 1 / SR)
    x = np.concatenate([np.zeros(N), y, np.zeros(2 * N)])
    out = np.zeros(len(x) + N); buf = np.zeros(2 * N)
    for a in range(0, len(x) - N + 1, hop):
        buf[N // 2:N // 2 + N] = x[a:a + N] * w
        out[a:a + 2 * N] += np.fft.irfft(np.fft.rfft(buf) * fn((a - N // 2) / SR, f), 2 * N)
    return out[N + N // 2:N + N // 2 + n] / 2.0           # periodic Hann at hop N/4 sums to 2

def colored(n, seed, slope):                               # 0 white, 1 pink, 2 brown; circular, so it loops
    f = np.fft.rfftfreq(n, 1 / SR)
    X = np.fft.rfft(R(seed).standard_normal(n)) * np.maximum(f, 20) ** (-slope / 2) * hpg(f, 20)
    return unit(np.fft.irfft(X, n))

def fade(y, a=0.005, b=0.02):                              # raised-cosine fade in / out (seconds)
    y = np.array(y, float); sh = (-1,) + (1,) * (y.ndim - 1); ia, ib = int(a * SR), int(b * SR)
    if ia: y[:ia] *= (np.sin(np.linspace(0, np.pi / 2, ia)) ** 2).reshape(sh)
    if ib: y[-ib:] *= (np.cos(np.linspace(0, np.pi / 2, ib)) ** 2).reshape(sh)
    return y

def put(buf, x, at):                                       # mix x into buf from time `at`
    i = int(round(at * SR)); k = min(len(x), len(buf) - i)
    if k > 0: buf[i:i + k] += x[:k]

def scatter(n, rate, seed, sigma=0.7):
    """Poisson impulses (rate per second, scalar or per sample) with log-normal sizes."""
    r = R(seed); x = np.zeros(n); hit = r.random(n) < np.asarray(rate) / SR
    x[hit] = r.lognormal(0, sigma, hit.sum()); return x

# ------------------------------------------------------------------ instruments
def piano(m, dur, vel=0.6, seed=0):
    """Felt piano: stretched (inharmonic) partials, two-stage decay, two detuned strings, a soft felt thump."""
    s = T(dur); f0 = hz(m); r = R(seed * 131 + m); y = np.zeros(len(s)); tilt = 2.4 - vel
    for k in range(1, 16):
        fk = k * f0 * np.sqrt(1 + 2.5e-4 * k * k)
        if fk > 6000: break
        d = (0.45 + 0.3 * k) * (f0 / 200) ** 0.4
        env = 0.65 * np.exp(-s * d * 2.2) + 0.35 * np.exp(-s * d * 0.45)
        ph = r.random() * TAU                              # both strings start in phase, then beat slowly
        y += k ** -tilt * env * (np.sin(TAU * fk * (1 - 3.5e-4) * s + ph) + np.sin(TAU * fk * (1 + 3.5e-4) * s + ph))
    y *= 1 - np.exp(-s / (0.007 - 0.004 * vel))
    y += 0.05 * bandpass(r.standard_normal(len(s)) * np.exp(-s * 80), 30, 3 * f0)
    return vel * fade(y, 0, min(0.3, dur / 3))

def ep(m, dur, vel=0.5):
    """Soft electric piano (two-operator FM) for the lo-fi melody."""
    s = T(dur); ph = TAU * hz(m) * s
    y = np.sin(ph + 1.3 * vel * np.exp(-s * 4) * np.sin(ph)) * (0.7 * np.exp(-s * 1.8) + 0.3 * np.exp(-s * 0.5))
    return vel * fade(y * (1 - np.exp(-s / 0.002)) * (1 + 0.12 * np.sin(TAU * 4.5 * s)), 0, 0.15)

def pad(m, dur, att=1.8, seed=0):
    """Light pad: three detuned additive saws (nothing above 2.2 kHz), slow swell and release."""
    s = T(dur); r = R(seed + m); y = np.zeros(len(s))
    for det in (-0.004, 0, 0.0045):
        f = hz(m) * (1 + det)
        for k in range(1, int(2200 / f) + 1):
            y += np.sin(TAU * k * f * s + r.random() * TAU) / k ** 1.4
    return y * np.minimum(1, s / att) ** 2 * np.clip((dur - s) / 1.5, 0, 1) * (1 + 0.06 * np.sin(TAU * 0.3 * s))

def knock(amp, seed):                                      # a knuckle on the tabletop: low thump + wood
    s = T(0.25)
    body = np.sin(glide(95 * (1 + 0.4 * np.exp(-s * 60)))) * np.exp(-s * 26)
    wood = 0.5 * pk(bandpass(R(seed).standard_normal(len(s)) * np.exp(-s * 90), 150, 900))
    return amp * fade((body + wood) * (1 - np.exp(-s / 0.0015)), 0, 0.03)

def tick(amp, seed):                                       # a fingernail tick on the off-beat
    s = T(0.05)
    return amp * fade(pk(bandpass(R(seed).standard_normal(len(s)) * np.exp(-s * 320), 2000, 7000)), 0, 0.01)

def marimba(m, dur, vel=1.0):
    """Soft wooden bar: fundamental, the 4x and ~10x bar modes, a felt-mallet touch."""
    s = T(dur); f = hz(m)
    y = sum(a * np.exp(-s * d) * np.sin(TAU * f * p * s) for p, a, d in [(1, 1, 6.0), (4.0, 0.2, 16), (9.9, 0.04, 35)])
    y += 0.03 * pk(lowpass(R(m).standard_normal(len(s)) * np.exp(-s * 300), 2500))
    return vel * y * (1 - np.exp(-s / 0.0015))

VOW = [(730, 1090, 2440), (530, 1840, 2480), (300, 2200, 3000), (570, 840, 2410), (320, 900, 2250)]  # a e i o u
def babble(dur, f0, seed, pause=0.18):
    """Wordless speech: a sawtooth 'glottal' buzz through vowel formants that move syllable by syllable."""
    r = R(seed); s = T(dur); env = np.zeros(len(s)); cs, fs, t = [], [], 0.04
    while t < dur - 0.12:
        L = r.uniform(0.1, 0.25)
        put(env, np.sin(np.pi * T(L) / L) ** 0.8 * r.uniform(0.6, 1.0), t)
        cs.append(t + L / 2); fs.append(VOW[r.integers(len(VOW))])
        t += L + (r.uniform(0.18, 0.45) if r.random() < pause else r.uniform(0, 0.04))
    cs, fs = np.array(cs), np.array(fs, float)
    intonation = 1 + 0.1 * np.sin(TAU * 0.7 * s + r.random() * 6) + 0.05 * np.sin(TAU * 2.3 * s)
    ph = glide(f0 * intonation * (1.06 - 0.1 * s / dur)); src = sum(np.sin(k * ph) / k for k in range(1, int(4000 / f0)))
    def formants(t, f):
        F = [np.interp(t, cs, fs[:, j]) for j in range(3)]
        return 0.02 + sum(a / (1 + ((f - Fj) / bw) ** 2) for Fj, a, bw in zip(F, (1, 0.6, 0.3), (60, 90, 120)))
    return automate(src * env, formants, 1024)

def click(seed, dur, lo, hi, dec, body):
    """A short band-passed noise click (no tonal ring) with an optional low body."""
    s = T(dur); r = R(seed)
    y = pk(bandpass(r.standard_normal(len(s)) * np.exp(-s * dec), lo, hi))
    y += body * pk(bandpass(r.standard_normal(len(s)) * np.exp(-s * 140), 80, 450))
    return fade(y * (1 - np.exp(-s / 0.0003)), 0, 0.012)

# ------------------------------------------------------------------ phone and foley clips
def notif():
    """Two-note chime, a rising major third (G5 -> B5): sine + soft 2nd + a quick glassy partial."""
    s = T(0.4); y = np.zeros(len(s))
    for at, m, dec, a in [(0.0, 79, 13, 0.8), (0.085, 83, 10, 1.0)]:
        u = s[:len(s) - int(round(at * SR))]; f = hz(m)
        v = np.exp(-u * dec) * (np.sin(TAU * f * u) + 0.2 * np.sin(2 * TAU * f * u))
        v += 0.1 * np.exp(-u * dec * 4) * np.sin(TAU * 4.2 * f * u)
        put(y, a * v * (1 - np.exp(-u / 0.002)), at)
    return fade(reverb(y, 0.35, 0.12, 4), 0, 0.04)

def notif_muffled(y):
    """The same chime heard under a table: low-passed at 900 Hz, onset rounded off, more room than direct."""
    y = conv(lowpass(y, 900, 3), np.hanning(int(0.006 * SR)))
    return fade(reverb(y, 0.3, 0.35, 5, 1200), 0.002, 0.04)

def swush():
    """Message sent: noise through a band that sweeps up 450 Hz -> 5.5 kHz, peaking at 0.2 s, fast tail."""
    s = T(0.35); x = R(41).standard_normal(len(s))
    env = np.where(s < 0.2, (s / 0.2) ** 1.6, np.exp(-(s - 0.2) * 30))
    fc = lambda t: 450 * (5500 / 450) ** np.clip(t / 0.28, 0, 1)
    y = fade(automate(x * env, lambda t, f: bpg(f, 0.6 * fc(t), 1.7 * fc(t)), 1024), 0.002, 0.02)
    p = np.linspace(0.55, 1.0, len(s))                     # drifts a little left -> right
    return np.stack([y * np.cos(p), y * np.sin(p)], 1)

def ting():
    """Bright bell 'ting' on G6 with free-bar partials (1, 2.76, 5.40, 8.93)."""
    s = T(0.8); parts = [(1, 1, 5.5), (2.76, 0.28, 9), (5.40, 0.09, 16), (8.93, 0.03, 25)]
    y = sum(a * np.exp(-s * d) * np.sin(TAU * hz(91) * p * s) for p, a, d in parts)
    return fade(reverb(y * (1 - np.exp(-s / 0.0015)), 0.6, 0.18, 7), 0, 0.08)

def pdown(f0, f1, dur, seed):
    """Power-down: a soft tone gliding down (slow start, then falling away) and a little noise following it."""
    s = T(dur); fr = lambda t: f0 * (f1 / f0) ** (np.clip(t / dur, 0, 1) ** 1.4)
    ph = glide(fr(s)); tone = np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    hiss = automate(R(seed).standard_normal(len(s)), lambda t, f: bpg(f, 0.5 * fr(t), 2.5 * fr(t)), 1024)
    env = np.minimum(1, s / 0.015) * (1 - s / dur) ** 1.8
    return fade(reverb((tone + 0.25 * hiss) * env, 0.4, 0.12, seed), 0, 0.03)

def titit():
    """Low battery: two softened square beeps at 1.4 kHz, 80 ms each with a 0.12 s gap between them."""
    s = T(0.45); y = np.zeros(len(s)); u = T(0.08)
    edge = np.sin(np.pi / 2 * np.minimum(1, np.minimum(u, 0.08 - u) / 0.005)) ** 2
    beep = sum(np.sin(TAU * 1400 * k * u) / k for k in (1, 3, 5, 7)) * edge
    put(y, beep, 0.02); put(y, beep, 0.22)
    return fade(lowpass(y, 4000), 0, 0.02)

def vibrate(rattle, lp, seed):
    """Phone motor (~170 Hz, spins up) in two pulses; on wood every turn slaps the desk and the desk rings."""
    s = T(0.6); y = np.zeros(len(s)); r = R(seed)
    for a, b in [(0.02, 0.24), (0.34, 0.56)]:
        u = T(b - a); ph = glide(170 * (1 - 0.35 * np.exp(-u / 0.025)))
        env = np.minimum(1, u / 0.02) * np.clip((b - a - u) / 0.025, 0, 1)
        slap = pk(bandpass(r.standard_normal(len(u)), 700, 5000)) * np.maximum(0, np.sin(ph)) ** 12
        put(y, env * (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) + rattle * 1.5 * slap), a)
    d = T(0.15); desk = np.exp(-d * 40) * (np.sin(TAU * 230 * d) + 0.6 * np.sin(TAU * 520 * d))
    return fade(lowpass(pk(y) + 0.4 * rattle * pk(conv(y, desk)), lp), 0.002, 0.03)

def monitor():                                             # patient monitor: pure 980 Hz, soft attack
    s = T(0.2); e = np.clip(np.minimum(s / 0.012, (0.16 - s) / 0.03), 0, 1)
    return np.sin(np.pi * e / 2) ** 2 * (np.sin(TAU * 980 * s) + 0.03 * np.sin(TAU * 1960 * s))

def paper():
    """A slip folded quickly: crackle grains clustered in four gestures, over a soft papery swish."""
    s = T(0.5); n = len(s); r = R(61); k = T(0.003)
    gest = [(0.06, 0.03, 1.0), (0.19, 0.035, 0.7), (0.31, 0.02, 1.3), (0.4, 0.015, 0.4)]
    dens = sum(g * np.exp(-0.5 * ((s - c) / w) ** 2) for c, w, g in gest)
    grains = scatter(n, 2200 * dens, 62, 0.9) * r.choice([-1, 1], n)
    crack = pk(bandpass(conv(grains, R(63).standard_normal(len(k)) * np.exp(-k * 1500)), 1200, 7000))
    return fade(crack + 0.35 * pk(bandpass(r.standard_normal(n), 600, 4000) * dens), 0.002, 0.03)

def slam():
    """'Brak': reports slammed on a meeting table: low thump, papery slap flurry, wood ring, room reflections."""
    s = T(0.7); n = len(s); r = R(71); slap = np.zeros(n)
    thump = pk(np.sin(glide(66 * (1 + 0.5 * np.exp(-s * 40)))) * np.exp(-s * 13))
    thump += 0.8 * pk(lowpass(r.standard_normal(n) * np.exp(-s * 35), 220))
    for k in range(8):                                     # the sheets land a few ms apart
        burst = r.standard_normal(int(0.08 * SR)) * np.exp(-T(0.08) * (90 + 30 * k)) * (1 - 0.08 * k)
        put(slap, burst, 0.003 * k + r.random() * 0.003)
    wood = sum(a * np.exp(-s * d) * np.sin(TAU * f * s) for f, a, d in [(175, 1, 22), (410, 0.6, 30), (760, 0.35, 45)])
    y = (pk(thump) + 0.9 * pk(bandpass(slap, 450, 7000)) + 0.35 * pk(wood)) * (1 - np.exp(-s / 0.001))
    e = y.copy(); put(e, 0.3 * y, 0.011); put(e, 0.2 * y, 0.023)   # early reflections off the walls
    return fade(reverb(e, 0.6, 0.22, 72), 0, 0.05)

def boss_mumble():
    """A muffled male voice 'from behind water': wordless babble ~108 Hz, watery wobble, low-passed at 500 Hz."""
    y = babble(1.8, 108, 131, 0.12); s = T(1.8)
    y = np.interp(s - 0.0007 * np.sin(TAU * 3.1 * s), s, y)
    return fade(reverb(lowpass(y, 500, 3), 0.7, 0.3, 132), 0.01, 0.1)

def wet_step():
    """One step on wet asphalt: soft heel thump, a short splash and a few droplets."""
    s = T(0.3); n = len(s); r = R(81); d = T(0.004)
    thump = pk(lowpass(r.standard_normal(n) * np.exp(-s * 45), 260)) + 0.6 * np.sin(TAU * 85 * s) * np.exp(-s * 40)
    senv = np.clip((s - 0.004) / 0.01, 0, 1) * np.exp(-np.maximum(0, s - 0.014) * 22)
    drops = conv(scatter(n, 160 * np.exp(-s * 12), 82) * r.choice([-1, 1], n), np.exp(-d * 1200) * np.sin(TAU * 3200 * d))
    y = pk(thump) + 0.55 * pk(bandpass(r.standard_normal(n), 1200, 6000) * senv) + 0.3 * pk(bandpass(drops, 1800, 7000))
    return fade(y * (1 - np.exp(-s / 0.002)), 0, 0.04)

def car_door():
    """A car door shut, from outside at a distance: 80 Hz body 'buk' + latch click, dulled, one reflection."""
    s = T(0.6); n = len(s); r = R(91); u = T(0.025); latch = np.zeros(n)          # latch: a short metal click
    body = np.sin(glide(80 * (1 + 0.25 * np.exp(-s * 50)))) * np.exp(-s * 15) + 0.4 * np.sin(TAU * 145 * s) * np.exp(-s * 28)
    hit = pk(lowpass(r.standard_normal(n) * np.exp(-s * 70), 600))
    put(latch, pk(bandpass(r.standard_normal(len(u)) * np.exp(-u * 450), 1800, 6000)) + 0.4 * np.sin(TAU * 2900 * u)
        * np.exp(-u * 160), 0.004)
    y = lowpass((pk(body) + 0.5 * hit + 0.3 * latch) * (1 - np.exp(-s / 0.002)), 2500)
    e = y.copy(); put(e, 0.25 * y, 0.045)
    return fade(reverb(e, 0.8, 0.25, 92), 0, 0.06)

def car_pass():
    """A car passing at a distance, heard through a closed car: tyre-hiss swell + engine hum, doppler, pan."""
    s = T(2.0); n = len(s); x = (s - 1.0) * 5.0; d = np.sqrt(1 + x * x)
    dop = 1 - 0.05 * x / d                                 # higher coming, lower going
    band = lambda t, f: bpg(f, 250 * np.interp(t, s, dop), 1400 * np.interp(t, s, dop))
    tyre = automate(R(101).standard_normal(n), band, 2048)
    eng = sum(np.sin(k * glide(48 * dop)) / k for k in range(1, 7))
    y = lowpass((unit(tyre) + 0.5 * unit(eng)) * d ** -1.6, 700, 3)
    p = np.pi / 4 * (1 + 0.6 * x / d)
    return fade(np.stack([y * np.cos(p), y * np.sin(p)], 1), 0.05, 0.1)

def ring():
    """One cycle of an original ringtone: D5 A5 F#5 B5 on a soft marimba, then silence to 2.2 s."""
    y = np.zeros(int(2.2 * SR))
    for at, m, v in [(0.0, 74, 0.9), (0.24, 81, 0.8), (0.48, 78, 0.85), (0.82, 83, 1.0)]: put(y, marimba(m, 1.3, v), at)
    return fade(reverb(y, 0.5, 0.15, 11), 0, 0.2)

WARM = [41, 48, 57, 60, 65]                                # F major, open and low-mid: F2 C3 A3 C4 F4
def warm_chord(dur):                                       # a slight roll upward, the bass a touch firmer
    y = np.zeros(int(dur * SR))
    for j, m in enumerate(WARM): put(y, piano(m, dur - 0.03 * j, 0.7 if m < 50 else 0.6, 7), 0.018 * j)
    return y

# ------------------------------------------------------------------ beds
def rain_lot(L=30.0):
    """Light drizzle on an open-air lot: pink hiss, ticks on asphalt, puddle plips, plinks on parked cars,
    and a distant traffic rumble that swells as far cars pass."""
    n = int(L * SR); t = T(L); r = R(300); k = T(0.012)
    cars = 0.5 + sum(np.exp(-0.5 * ((t - c) / w) ** 2) for c, w in zip(r.uniform(0, L, 6), r.uniform(1.5, 3.5, 6)))
    rum = bandpass(colored(n, 301, 2), 35, 140) * cars
    kern = [pk(bandpass(R(302).standard_normal(len(k)) * np.exp(-k * 1500), 2500, 8000)),
            np.exp(-k * 400) * np.sin(glide(1800 + 100000 * k)), np.exp(-k * 120) * np.sin(TAU * 3800 * k)]
    ch = []
    for c in range(2):
        drops = sum(g * conv(scatter(n, rate, 310 + 10 * c + j, 0.45) * R(320 + 10 * c + j).choice([-1, 1], n), kern[j])
                    for j, (rate, g) in enumerate([(35, 1.0), (6, 0.5), (3, 0.25)]))
        hiss = bandpass(colored(n, 330 + c, 1), 500, 9000) * (1 + 0.15 * np.sin(TAU * 0.07 * t + c))
        far = bandpass(colored(n, 340 + c, 1), 250, 1200) * (cars - 0.5)
        ch.append(0.4 * unit(hiss) + 0.25 * unit(drops) + 0.45 * unit(rum) + 0.12 * unit(far))
    return fade(np.stack(ch, 1), 0.3, 1.5)

def rain_roof(L=30.0):
    """Drizzle heard inside a parked car: irregular drops tick (1.5-4 kHz) and ring the roof panel (~400 Hz),
    with gusts, size variety, fat drips from the edge, a faint wash and a low closed-cabin hush."""
    n = int(L * SR); t = T(L); r = R(400); k = T(0.12)
    lfo = sum(np.sin(TAU * fq * t + r.random() * TAU) for fq in (0.037, 0.071, 0.16)) / 3
    rate = 24 * (1 + 0.6 * lfo)                            # drops per second per channel, in gusts
    ticks, bodies = [], []
    for j in range(6):                                     # six drop "voices": different spots on the roof
        kr = R(410 + j); lo = kr.uniform(1500, 2200); fb = kr.uniform(360, 470)
        ticks.append(pk(bandpass(kr.standard_normal(len(k)) * np.exp(-k * kr.uniform(900, 1600)), lo, lo * 1.9)))
        bodies.append(np.exp(-k * kr.uniform(30, 55)) * (np.sin(TAU * fb * k) + 0.35 * np.sin(TAU * 1.62 * fb * k)))
    drip = np.exp(-k * 20) * (np.sin(TAU * 385 * k) + 0.6 * np.sin(TAU * 232 * k))
    drip += pk(bandpass(R(409).standard_normal(len(k)) * np.exp(-k * 600), 900, 2500))
    ch = []
    for c in range(2):
        drops = 1.6 * conv(scatter(n, 0.7, 450 + c, 0.5), drip)
        for j in range(6):
            imp = scatter(n, rate / 6, 420 + 10 * c + j, 0.6)
            drops += conv(imp, ticks[j]) + 0.35 * conv(imp ** 1.4, bodies[j])   # bigger drops ring the panel more
        hush, wash = lowpass(colored(n, 460 + c, 2), 220), bandpass(colored(n, 470 + c, 1), 1500, 5000) * (1 + 0.6 * lfo)
        ch.append(drops + np.sqrt(np.mean(drops ** 2)) * (0.5 * unit(hush) + 0.2 * unit(wash)))   # cabin hush + wash
    st = [0.8 * ch[0] + 0.2 * ch[1], 0.8 * ch[1] + 0.2 * ch[0]]
    return fade(np.stack([lowpass(reverb(st[c], 0.3, 0.18, 480 + c, 4000), 7000) for c in range(2)], 1), 0.3, 1.5)

def room_morning(L=10.0):
    """A quiet bedroom in the morning: soft room air and very faint traffic far away."""
    n = int(L * SR); t = T(L)
    cars = 0.4 + sum(np.exp(-0.5 * ((t - c) / w) ** 2) for c, w in [(2.5, 1.8), (6.8, 2.4), (9.6, 1.5)])
    rum = bandpass(colored(n, 503, 2), 35, 150) * cars
    ch = [0.5 * unit(bandpass(colored(n, 501 + c, 1), 60, 2500)) + 0.3 * unit(rum)
          + 0.07 * unit(bandpass(colored(n, 505 + c, 1), 300, 1100) * (cars - 0.4)) for c in range(2)]
    return fade(np.stack(ch, 1), 0.3, 1.0)

def corridor(L=10.0):
    """Hospital corridor: fluorescent hum (100 Hz from 50 Hz mains, harmonics, ballast buzz) and roomy air."""
    n = int(L * SR); t = T(L)
    hum = sum(a * np.sin(TAU * 100 * k * t + k) for k, a in enumerate([1, .55, .35, .22, .14, .09, .06, .04], 1))
    buzz = bandpass(colored(n, 600, 0), 1800, 4000) * (1 + np.sin(TAU * 100 * t))
    hum = unit(hum * (1 + 0.04 * np.sin(TAU * 0.23 * t))) + 0.15 * unit(buzz)
    air = [unit(reverb(bandpass(colored(n, 601 + c, 1), 80, 2500), 1.8, 0.6, 602 + 2 * c)) for c in range(2)]
    return fade(np.stack([0.3 * unit(hum) + air[c] for c in range(2)], 1), 0.3, 1.0)

def office(L=10.0):
    """Quiet office: HVAC air, faint keyboard bursts across the room, a wordless murmur far off."""
    n = int(L * SR); r = R(700); keys = np.zeros(n)
    for at in (0.8, 3.9, 6.6, 8.7):
        for _ in range(r.integers(6, 16)):
            put(keys, click(int(r.integers(1_000_000)), 0.04, 1200, 5000, 600, 0.3) * r.uniform(0.5, 1), at)
            at += r.uniform(0.07, 0.2)
    mur = lowpass(babble(L, 120, 702, 0.3) + 0.8 * babble(L, 205, 703, 0.3), 900)
    hvac = lambda c: unit(lowpass(colored(n, 710 + c, 1), 400)) + 0.15 * unit(bandpass(colored(n, 712 + c, 0), 300, 3000))
    ch = [unit(hvac(c)) + 0.12 * unit(reverb(lowpass(keys, 2500), 1.0, 0.5, 720 + c))
          + 0.15 * unit(reverb(mur, 1.2, 0.6, 730 + c)) for c in range(2)]
    return fade(np.stack(ch, 1), 0.3, 1.0)

# ------------------------------------------------------------------ the score: music is the battery you can hear
CHORDS = [(41, [53, 57, 60, 64]), (40, [52, 55, 59, 62]), (38, [50, 53, 57, 60]), (36, [52, 55, 59, 64])]  # Fmaj7 Em7 Dm7 C
MELODY = [[(0.5, 76, 1), (1.5, 79, .5), (2, 81, 1.5)], [(0.5, 79, 1), (1.5, 76, .5), (2, 74, 2)],
          [(0.5, 72, .5), (1, 74, .5), (1.5, 76, 1), (3, 81, 1)], [(0.5, 79, 1.5), (2.5, 76, .5), (3, 74, 1)]]
# battery automation: (time s, low-pass Hz, gain dB); 48 kHz = unfiltered
KEYS = np.array([(0, 48000, 0), (10.2, 48000, 0), (10.8, 4000, -2), (17.2, 4000, -2), (17.8, 1500, -5), (23.0, 1500, -5),
                 (23.6, 600, -10), (24.0, 600, -10), (24.5, 400, -16), (60, 400, -16)])

def battery(t, f):
    fc = np.exp(np.interp(t, KEYS[:, 0], np.log(KEYS[:, 1])))
    return 10 ** (np.interp(t, KEYS[:, 0], KEYS[:, 2]) / 20) * lpg(f, fc, 3)

def score():
    n = 60 * SR; t = np.arange(n) / SR; beat = 60 / 78; bar = 4 * beat; rr = R(200)
    chords, mel, perc = np.zeros(n), np.zeros(n), np.zeros(n)
    for k in range(10):                                    # 78 BPM, one chord per bar from 2.0 s
        t0 = 2.0 + k * bar; bass, up = CHORDS[k % 4]
        keep = (4, 4, 4, 4, 4, 4, 4, 3, 2, 1)[k]           # the chords fall apart as the battery dies
        for j, m in enumerate(up[:keep]): put(chords, piano(m, 3.2, 0.45, k), t0 + 0.01 + 0.012 * j)
        if keep > 1: put(chords, piano(bass, 3.2, 0.5, k), t0)
        if k < 7:                                          # a soft re-strike on the "and" of 2, a bass pick-up on 4+
            for j, m in enumerate(up[1:]): put(chords, piano(m, 1.4, 0.28, k + 20), t0 + 1.5 * beat + 0.01 * j)
            put(chords, piano(bass + 12, 1.2, 0.3, k + 40), t0 + 3.5 * beat)
        for b, m, l in MELODY[k % 4]:
            if t0 + b * beat < 23.0: put(mel, ep(m, l * beat + 0.5, 0.5), t0 + b * beat)
        for q in range(4):                                 # finger taps: knock on 1 and 3, tick on the off-beats
            at = t0 + q * beat + rr.normal(0, 0.005)
            if q in (0, 2) and at < 30.6 and not (k == 9 and q == 2):
                put(perc, knock((0.8 if q == 0 else 0.6) * (1 - 0.06 * max(0, k - 6)), 230 + 4 * k + q), at)
            if at + beat / 2 < 23.0: put(perc, tick(rr.uniform(.15, .25), 260 + 4*k + q), at + beat/2 + rr.normal(0, .004))
    w = slice(2 * SR, 23 * SR); lv = lambda y: y / np.sqrt(np.mean(y[w] ** 2))
    mel *= np.clip((23.4 - t) / 0.4, 0, 1)                 # the melody stops at 23
    lofi = lv(chords) + 0.55 * lv(mel) + 0.35 * lv(perc)
    lofi += 0.03 * colored(n, 201, 0) * np.clip((t - 2) / 0.05, 0, 1)   # a breath of tape hiss
    depth = 0.0011 * (1 + 1.5 * np.clip((t - 23) / 4, 0, 1))             # tape wow, wobblier as it dies
    lofi = np.interp(t - depth * np.sin(TAU * 0.55 * t) - 0.0003 * np.sin(TAU * 1.9 * t + 1), t, lofi)
    st = stereo_verb(lofi, 1.3, 0.2, 210)
    st = np.stack([automate(st[:, c], battery) for c in range(2)], 1)
    put(st, 0.55 * pk(stereo_verb(piano(50, 3.0, 0.55, 1), 1.6, 0.2, 140)) * np.abs(st[w]).max(), 0.15)  # cold-open D3
    st *= np.clip((31.65 - t) / 0.15, 0, 1)[:, None]      # cut to total silence at 31.5 (0.15 s fade)

    i0 = int(round(47.3 * SR)); late, pd = np.zeros(n - i0), np.zeros(n - i0); lt = lambda x: x - 47.3
    put(late, warm_chord(5.0), 0.0)                        # 47.3: the turn
    for at, ms, v in [(49, [41, 48], .4), (52.6, [43, 50], .4), (54.5, [59, 62, 67], .3), (56.2, [36, 43, 64, 67, 72], .42)]:
        for j, m in enumerate(ms): put(late, piano(m, 4.0, v, 90), lt(at) + 0.015 * j)    # F - G - C, sparse under talk
    for at, m in [(55.0, 71), (55.55, 74), (56.2, 76), (57.2, 79), (58.0, 76), (58.7, 74)]:   # hopeful, after the talk
        put(late, piano(m, 2.5, 0.38, 95), lt(at))
    for at, d, ms in [(49.0, 4.1, [53, 57, 60]), (52.6, 4.1, [55, 59, 62]), (56.2, 3.8, [55, 60, 64])]:
        for m in ms: put(pd, pad(m, d), lt(at))
    late += 0.3 * pd / np.sqrt(np.mean(pd ** 2)) * np.sqrt(np.mean(late[int(2.5 * SR):] ** 2))
    def late_fx(tt, f):                                    # dip 300 Hz-3 kHz under the dialogue, swell after 54.5
        tt = tt + 47.3
        dip = np.interp(tt, [48.9, 49.3, 54.0, 54.5], [0, 1, 1, 0]) * (1 - 10 ** (-9 / 20))
        return 10 ** (np.interp(tt, [54.5, 57.5], [0, 4]) / 20) * (1 - dip * bpg(f, 300, 3000))
    ls = stereo_verb(late, 2.4, 0.3, 220)
    ls = np.stack([automate(ls[:, c], late_fx) for c in range(2)], 1)
    st[i0:] += 1.1 * ls / np.abs(ls).max() * np.abs(st[w]).max()
    st *= (np.cos(np.pi / 2 * np.clip(t - 59.0, 0, 1)) ** 2)[:, None]   # fade to silence 59-60
    st[int(round(31.65 * SR)):i0] = 0.0                    # digital zero, no exceptions
    save('score', st, hp=False)

def measure(path):
    with wave.open(path) as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(float)
    seg = lambda a, b: x[int(round(a * SR)):int(round(b * SR))]
    print(f'score length {len(x) / SR:.4f} s')
    for a, b in [(2, 10), (10.5, 16.5), (17.5, 22.5), (23.5, 30.5), (47.3, 49), (50, 58)]:
        print(f'  RMS {a:>5}-{b:<5} s {10 * np.log10(np.mean((seg(a, b) / 32768) ** 2)):7.1f} dBFS')
    for a, b in [(31.7, 47.2), (31.65, 47.3)]: print(f'  max |sample| {a}-{b} s: {int(np.abs(seg(a, b)).max())}')
    for a, b in [(2, 10), (23.5, 30.5)]:
        X = np.abs(np.fft.rfft(seg(a, b).mean(1))); f = np.fft.rfftfreq(len(seg(a, b)), 1 / SR)
        print(f'  spectral centroid {a}-{b} s: {np.sum(f * X) / np.sum(X):.0f} Hz')

if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit('usage: python3 synth.py <out_dir>')
    OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    n = notif(); save('notif', n); save('notif_muffled', notif_muffled(n))
    save('tap', click(31, 0.06, 1800, 5500, 420, 0.35)); save('tap2', click(32, 0.06, 1450, 4600, 360, 0.4))
    save('del', click(33, 0.05, 3500, 10000, 1100, 0.08))
    for i, (f0, f1, d) in enumerate([(900, 330, 0.7), (640, 220, 0.7), (440, 130, 0.7), (300, 38, 1.0)], 1):
        save(f'pdown{i}', pdown(f0, f1, d, 50 + i))
    save('vibrate', vibrate(1.0, 6000, 70)); save('vibrate_soft', vibrate(0.08, 380, 70))
    save('piano_low', fade(reverb(piano(50, 3.0, 0.55, 1), 1.6, 0.2, 140), 0, 0.3))
    save('piano_warm', fade(reverb(warm_chord(4.0), 2.2, 0.28, 151), 0, 0.4))
    for clip in (swush, ting, titit, monitor, paper, slam, boss_mumble, wet_step, car_door, car_pass, ring,
                 rain_lot, rain_roof, room_morning, corridor, office): save(clip.__name__, clip())
    score(); measure(os.path.join(OUT, 'score.wav'))

"""Make a TTS read of the cicak-komodo script sound less machine-made, before it is timed (voice_local.py).

python src/episodes/cicak-komodo/humanize_voice.py <narration.mp3|wav> <out.wav>      (from the studio folder)

What gives a TTS read away, and what this does about each:
  * every sentence ends with the same ~0.45 s of silence  -> pauses set one by one by meaning (PAUSES): quick in the
    rapid-fire payoff, held on "Kabar buruknya...", a silent beat after "Jadi dia jatuh." for the BUK, a comic wait
    before "kan?"
  * one speed and one level for every line                 -> each sentence gets its own tempo and level (LINES):
    the payoff runs a little faster and louder, "Tepat di belakangmu." slower and quieter, "Mustahil." punchier
    (rubberband, formants preserved, so the voice itself does not change)
  * a dry, band-limited voice in digital silence            -> light mic colour (low cut, warmth, tamed 3 kHz edge,
    de-esser, gentle compression), a small-room reverb at a few percent, and a faint noise floor under the gaps
The voice's words and pitch are untouched. Sentences are found as the 18 stretches of speech between the 17 pauses
of 0.15 s or more; a different read (a new take with other pauses) needs PAUSES/LINES checked against it.
"""
import subprocess, sys, tempfile, wave, pathlib

import numpy as np

SR = 48000
src, out = sys.argv[1], sys.argv[2]

# the pause after each of the first 17 sentences (seconds of silence between the end of one and the start of the next)
PAUSES = [
    0.30,  # "...sebesar komodo?"            -> "Kabar baiknya:"
    0.14,  # "Kabar baiknya:"                 -> "dia bakal jatuh."     (quick, conspiratorial)
    0.18,  # "dia bakal jatuh."               -> "Kabar buruknya..."    (rush into the bad news)
    0.50,  # "Kabar buruknya..."              -> "Cicak nempel..."      (let it hang)
    0.16,  # "...telapak kakinya."            -> "Cukup buat badan..."
    0.30,  # "...beberapa gram."              -> "Tapi seberat manusia?"
    0.26,  # "Tapi seberat manusia?"          -> "Empat puluh persen..."
    0.36,  # "...harus lengket."              -> "Mustahil."            (a beat before the verdict)
    0.22,  # "Mustahil."                      -> "Jadi dia jatuh."
    0.72,  # "Jadi dia jatuh."                -> "Tepat di belakangmu." (room for the BUK, then silence)
    0.45,  # "Tepat di belakangmu."           -> "Kabar buruknya?"      (room for the gasp)
    0.16,  # "Kabar buruknya?"                -> "Dia kaget."
    0.12,  # "Dia kaget."                     -> "Ekornya lepas."       (rapid fire)
    0.16,  # "Ekornya lepas."                 -> "Panjangnya semeter lebih."
    0.24,  # "Panjangnya semeter lebih."      -> "Dan masih gerak."
    0.42,  # "Dan masih gerak."               -> "Untung cicak..."      (exhale)
    0.55,  # "...rumahmu kecil..."            -> "kan?"                 (the comic wait)
]
# (tempo, gain dB) per sentence
LINES = [
    (1.03, 0.0),   # Bagaimana kalau cicak di rumahmu sebesar komodo?
    (1.05, 0.0),   # Kabar baiknya:
    (1.05, 0.0),   # dia bakal jatuh.
    (0.97, -1.5),  # Kabar buruknya...            (hushed)
    (1.06, 0.0),   # Cicak nempel pakai bulu super halus di telapak kakinya.
    (1.06, 0.0),   # Cukup buat badan beberapa gram.
    (1.02, 0.0),   # Tapi seberat manusia?
    (1.04, 0.0),   # Empat puluh persen kulitnya harus lengket.
    (1.00, 1.5),   # Mustahil.                     (punch; prosody.py already lengthens it)
    (1.00, 0.0),   # Jadi dia jatuh.
    (0.97, -3.5),  # Tepat di belakangmu.          (slow, close, quiet; prosody.py slows it too)
    (1.06, 1.0),   # Kabar buruknya?
    (1.08, 1.0),   # Dia kaget.
    (1.08, 1.0),   # Ekornya lepas.
    (1.06, 1.0),   # Panjangnya semeter lebih.
    (1.04, 1.0),   # Dan masih gerak.
    (1.00, 0.0),   # Untung cicak di rumahmu kecil...
    (1.00, -1.5),  # kan?                          (prosody.py lengthens it)
]
LEAD, TAIL, PAD = 0.06, 0.25, 0.03


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def write(path, x):
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


x = decode(src)
# speech vs silence on 10 ms frames at -45 dBFS (-40 also catches the stop before a 'p'); pauses: 0.15 s or more
hop = SR // 100
lv = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x), hop)])
loud = 20 * np.log10(lv) > -45
runs, i = [], 0
while i < len(loud):
    if not loud[i]:
        j = i
        while j < len(loud) and not loud[j]:
            j += 1
        if (j - i) * hop / SR >= 0.15:
            runs.append((i * hop, min(len(x), j * hop)))
        i = j
    else:
        i += 1
inner = [r for r in runs if r[0] > 0 and r[1] < len(x)]
start = runs[0][1] if runs and runs[0][0] == 0 else 0
end = runs[-1][0] if runs and runs[-1][1] >= len(x) else len(x)
if len(inner) != len(PAUSES):
    raise SystemExit(f'found {len(inner)} pauses, expected {len(PAUSES)}: check PAUSES/LINES against this take')
bounds = [start] + [v for r in inner for v in r] + [end]
segs = [(bounds[2 * k], bounds[2 * k + 1]) for k in range(len(LINES))]

tmp = pathlib.Path(tempfile.mkdtemp())
pieces = [np.zeros(int(LEAD * SR))]
for k, ((a, b), (tempo, gain)) in enumerate(zip(segs, LINES)):
    a0, b0 = max(0, a - int(PAD * SR)), min(len(x), b + int(PAD * SR))
    seg = x[a0:b0].copy()
    if abs(tempo - 1) > 1e-3:
        write(tmp / 'in.wav', seg)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp / 'in.wav'), '-af', f'rubberband=tempo={tempo}:formant=preserved:pitchq=quality:transients=smooth', str(tmp / 'out.wav')], check=True)
        seg = decode(tmp / 'out.wav')
    seg *= 10 ** (gain / 20)
    f = int(0.006 * SR)
    seg[:f] *= np.linspace(0, 1, f)
    seg[-f:] *= np.linspace(1, 0, f)
    pieces.append(seg)
    if k < len(PAUSES):
        pieces.append(np.zeros(max(0, int((PAUSES[k] - 2 * PAD) * SR))))
pieces.append(np.zeros(int(TAIL * SR)))
y = np.concatenate(pieces)

# a small room: early reflections and a short diffuse tail (RT ~0.25 s), mixed low, so the voice sits in a space
rng = np.random.default_rng(3)
n_ir = int(0.35 * SR)
t = np.arange(n_ir) / SR
ir = rng.standard_normal(n_ir) * np.exp(-t / 0.045) * (t > 0.008)
for d, g in ((0.011, 0.5), (0.017, 0.35), (0.026, 0.28), (0.033, 0.2)):
    ir[int(d * SR)] += g
ir /= np.sqrt(np.sum(ir ** 2))
L = len(y) + n_ir
nfft = 1 << (L - 1).bit_length()
wet = np.fft.irfft(np.fft.rfft(y, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(y)]
y = y + wet * 0.06 * np.abs(y).max() / max(1e-9, np.abs(wet).max())
# a faint noise floor (pink-ish), so the gaps are not digital silence
nf = np.cumsum(rng.standard_normal(len(y))) ; nf -= np.convolve(nf, np.ones(2000) / 2000, mode='same')
y = y + nf / max(1e-9, np.abs(nf).max()) * 10 ** (-60 / 20)
write(tmp / 'mix.wav', y / max(1e-9, np.abs(y).max()) * 0.7)

# mic colour: low cut, a little warmth, the TTS edge at ~3 kHz taken down, a touch of air, de-essing, gentle compression
chain = ('highpass=f=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3100:t=q:w=1.2:g=-2,equalizer=f=6500:t=q:w=1:g=1,'
         'deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140:makeup=2')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp / 'mix.wav'), '-af', chain, '-ar', str(SR), '-ac', '1', out], check=True)
print(f'{len(x) / SR:.2f} s in -> {len(y) / SR:.2f} s out: {out}')

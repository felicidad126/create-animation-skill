"""Give a TTS read of the cicak-komodo script a human rhythm and a dry, close sound. Run after prosody.py, then time
the result with voice_local.py --no-tighten (the pauses are set here; don't let them be cut flat again).

python src/episodes/cicak-komodo/humanize_voice.py <narration> <words_raw.json> <out.wav>     (from the studio folder)

<words_raw.json>: the word timing of <narration> itself (voice_local.py --no-tighten on the take writes
out/cicak-komodo/words_raw.json; time prosody.py's output the same way before running this).

What gives a TTS read away, and what this does about each:
  * the same ~0.45 s after every sentence -> every pause set from its punctuation (DEFAULT) and, where the story
    needs it, by the word pair around it (PAIR): a held beat after "Kabar buruknya...", silence after "Jadi... dia
    jatuh." for the BUK, a comic wait before "ya kan?"; every line still gets room to breathe
  * one speed and one level for every line -> per sentence tempo and level (LINE): the payoff a touch faster and
    louder, the whispered "Tepat. Di belakang lo." slower and quieter (rubberband, formants kept)
  * a dry voice on digital silence -> light mic colour (low cut, the 3 kHz TTS edge down, a touch of air, de-esser)
    and a very faint noise floor. No reverb and no compressor: both lengthened the tails of words (250 -> 680 ms),
    which reads as echo; a soft expander tightens the tails instead.
"""
import subprocess, sys, tempfile, wave, pathlib

import numpy as np

from voicetext import load, norm

SR = 48000
src, words_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
W, SENTS = load(words_path)

# pause after a word, by the punctuation that ends it (seconds of silence). Muse puts ~0.43 s at every mark; the series
# tightens them to 0.2 s and leaves the deliberate, dramatic ones as read (KEEP). Set for the take in use: the final
# "Persistent Pencil" read of v2.1.
DEFAULT = {'…': 0.20, '.': 0.20, '?': 0.20, '!': 0.20, ':': 0.20, ',': 0.20}
# the take's own pauses that stay exactly as read (word pair "word|next", lower case)
KEEP = {
    'buruknya|tunggu',    # "Kabar buruknya... tunggu dulu."  the hang
    'gerak|sendirian',    # "masih gerak... sendirian."       the joke's beat
    'belakangmu|kabar',   # after the twist: room for the gasp
}
KEEP_TAKE_PAUSES = False  # True: keep every pause of the take except those in PAIR
# pauses the film needs at a set length
PAIR = {
    'jatuh|tepat': 0.85,  # the BUK, then silence
    'kecil|kan': 0.40,    # the comic wait before the loop line (the take ran these two together)
}
# (tempo, gain dB) per sentence, keyed by its text (see voicetext.py)
LINE = {
    'tepat di belakangmu': (1.0, -2.0),   # closer, quieter (prosody.py also takes its pitch down)
}
SECOND = {}
GLOBAL_TEMPO = 1.0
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
hop = SR // 200  # 5 ms frames
lv = 20 * np.log10(np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x), hop)]))
# a pause is everything that is not speech: below 35 dB under the peak, so the faint breaths and room hiss inside a
# pause (around -50 dB) count as pause and go with it when it is tightened
quiet = lv < lv.max() - 35


def gap_between(i):
    """The silent stretch between word i and i+1 as (start, end) samples; a zero-length cut at the quietest point
    when the words run together."""
    a = max(0, int((W[i]['e'] - 0.06) * 200))
    b = min(len(lv) - 1, int((W[i + 1]['s'] + 0.06) * 200))
    if b <= a:
        b = min(len(lv) - 1, a + 1)
    best, start = None, None
    for k in range(a, b + 1):
        if quiet[k]:
            if start is None:
                start = k
            if best is None or (k + 1 - start) > best[1] - best[0]:
                best = (start, k + 1)
        else:
            start = None
    if best and best[1] - best[0] >= 4:  # 20 ms of real silence
        return best[0] * hop, best[1] * hop
    m = a + int(np.argmin(lv[a:b + 1]))
    return m * hop, m * hop


cuts = []
for i in range(len(W) - 1):
    pair = f"{norm(W[i]['w'])}|{norm(W[i + 1]['w'])}"
    if pair in KEEP:
        continue
    p = PAIR.get(pair)
    if p is None:
        if KEEP_TAKE_PAUSES:
            continue
        ends = [DEFAULT[c] for c in W[i]['p'] if c in DEFAULT]
        if not ends:
            continue
        p = max(ends)
        g0, g1 = gap_between(i)
        if (g1 - g0) / SR <= p:  # tightening only shortens: a pause already this short (or none) is left as read
            continue
        cuts.append((i, g0, g1, p))
        continue
    g0, g1 = gap_between(i)
    cuts.append((i, g0, g1, p))

count, line_of = {}, {}
for sn in SENTS:
    count[sn['key']] = count.get(sn['key'], 0) + 1
    setting = LINE.get(sn['key'], (1.0, 0.0)) if count[sn['key']] == 1 else SECOND.get(sn['key'], LINE.get(sn['key'], (1.0, 0.0)))
    for k in range(sn['a'], sn['b'] + 1):
        line_of[k] = setting

start = int(max(0.0, W[0]['s'] - 0.05) * SR)
end = int(min(len(x) / SR, W[-1]['e'] + 0.12) * SR)
tmp = pathlib.Path(tempfile.mkdtemp())
pieces = [np.zeros(int(LEAD * SR))]
prev_end, first_word = start, 0
for i, g0, g1, p in cuts + [(len(W) - 1, end, end, 0.0)]:
    seg = x[max(0, prev_end - int(PAD * SR)):min(len(x), g0 + int(PAD * SR))].copy()
    tempo, gain = line_of.get(first_word, (1.0, 0.0))
    tempo *= GLOBAL_TEMPO
    if abs(tempo - 1) > 1e-3 and len(seg) > SR // 10:
        write(tmp / 'in.wav', seg)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp / 'in.wav'), '-af', f'rubberband=tempo={tempo}:formant=preserved:pitchq=quality:transients=smooth', str(tmp / 'out.wav')], check=True)
        seg = decode(tmp / 'out.wav')
    seg *= 10 ** (gain / 20)
    f = min(len(seg) // 2, int(0.006 * SR))
    if f:
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
    pieces.append(seg)
    if p:
        pieces.append(np.zeros(max(0, int((p - 2 * PAD) * SR))))
    prev_end, first_word = g1, i + 1
pieces.append(np.zeros(int(TAIL * SR)))
y = np.concatenate(pieces)

rng = np.random.default_rng(3)
nf = np.cumsum(rng.standard_normal(len(y)))
nf -= np.convolve(nf, np.ones(2000) / 2000, mode='same')
y = y + nf / max(1e-9, np.abs(nf).max()) * 10 ** (-68 / 20)
write(tmp / 'mix.wav', y / max(1e-9, np.abs(y).max()) * 0.7)
chain = ('highpass=f=75,equalizer=f=220:t=q:w=1:g=0.5,equalizer=f=3100:t=q:w=1.2:g=-2,equalizer=f=6500:t=q:w=1:g=1,'
         'deesser=i=0.35,agate=threshold=0.035:ratio=3:range=0.18:attack=4:release=50:knee=3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp / 'mix.wav'), '-af', chain, '-ar', str(SR), '-ac', '1', out], check=True)
print(f'{len(cuts)} pauses set; {len(x) / SR:.2f} s in -> {len(y) / SR:.2f} s out: {out}')

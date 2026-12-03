"""Re-shape the melody of a TTS read of the cicak-komodo script, so it stops sounding stiff. Run before
humanize_voice.py.

python src/episodes/cicak-komodo/prosody.py <narration> <words_raw.json> <out.wav>     (from the studio folder)

<words_raw.json> is the word timing of <narration> itself (voice_local.py --no-tighten on it writes
out/cicak-komodo/words_raw.json). Needs: pip install praat-parselmouth.

Measured on the Brave Cloud take: the range is not narrow (F0 SD ~2.9 semitones); what reads as stiff is that every
sentence has the same tune: its first word is the highest, then it steps down and falls on the last word, questions
included ("...sebesar komodo?" fell 5.8 st). People put the peak on the word that matters and end sentences in
different ways. So, with Praat's PSOLA (pitch and duration tiers, overlap-add; the voice itself is kept):
  * the automatic high start on each sentence's first word is taken down
  * a pitch accent (a smooth bump) goes on the focus words, at their stressed syllable (Indonesian: mostly the
    penultimate), and those words are slowed a little
  * questions end on a real rise; "Kabar buruknya..." hangs instead of asking; "kecil..." levels off instead of
    dropping; "Tepat di belakangmu." is low, flat and slower, almost whispered
"""
import json, sys

import numpy as np
import parselmouth
from parselmouth.praat import call

src, words_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
W = json.loads(open(words_path).read())
if len(W) != 62:
    raise SystemExit(f'{len(W)} words timed, the script has 62')

# sentences as word index ranges (inclusive), in script order
SENT = [(0, 6), (7, 8), (9, 11), (12, 13), (14, 22), (23, 27), (28, 30), (31, 36), (37, 37), (38, 40), (41, 43),
        (44, 45), (46, 47), (48, 49), (50, 52), (53, 55), (56, 60), (61, 61)]
# per sentence: register offset (st), range scale about the sentence median, first-word damp (st, negative lowers it),
# end: None (keep) | ('rise', st) | ('level', st): the last word's own contour is replaced by a ramp from its mean
S = {
    0: dict(first=-2.0, end=('rise', 5.5)),          # Bagaimana kalau cicak di rumahmu sebesar komodo?
    3: dict(off=-1.5, scale=0.8, end=('rise', 2.5)),  # Kabar buruknya...      hang, don't ask
    4: dict(first=-2.5),                              # Cicak nempel pakai bulu super halus...
    5: dict(first=-3.0, off=-0.5),                    # Cukup buat badan beberapa gram.
    6: dict(first=-1.5),                              # Tapi seberat manusia?  (its own rise is kept)
    9: dict(off=-1.0),                                # Jadi dia jatuh.
    10: dict(off=-3.0, scale=0.5),                    # Tepat di belakangmu.   low, flat, close
    11: dict(off=1.0),                                # Kabar buruknya?
    12: dict(off=0.5), 13: dict(off=0.5), 14: dict(off=0.5), 15: dict(off=0.5),   # the payoff, a little up
    16: dict(first=-1.5, off=-0.5, end=('level', -2.0)),  # Untung cicak di rumahmu kecil...
    17: dict(end=('rise', 7.5)),                      # kan?
}
# per word: pitch accent (st), where its stressed syllable sits (0..1 through the word), duration factor
ACC = {
    11: (2.0, 0.3, 1.12),   # jatuh
    18: (2.0, 0.3, 1.10),   # super
    19: (1.5, 0.3, 1.10),   # halus
    26: (2.0, 0.6, 1.10),   # beberapa
    29: (1.5, 0.5, 1.00),   # seberat
    31: (2.5, 0.3, 1.12),   # Empat
    32: (0.0, 0.5, 1.08),   # puluh
    33: (0.0, 0.5, 1.08),   # persen
    37: (3.0, 0.5, 1.15),   # Mustahil
    40: (1.5, 0.3, 1.15),   # jatuh
    41: (0.0, 0.5, 1.10), 42: (0.0, 0.5, 1.10), 43: (0.0, 0.5, 1.10),   # Tepat di belakangmu: slower
    47: (2.0, 0.3, 1.00),   # kaget
    49: (2.0, 0.3, 1.00),   # lepas
    51: (3.0, 0.5, 1.15),   # semeter
    55: (2.0, 0.3, 1.00),   # gerak
    60: (0.0, 0.5, 1.20),   # kecil
    61: (0.0, 0.5, 1.15),   # kan
}

snd = parselmouth.Sound(src)
man = call(snd, 'To Manipulation', 0.01, 60, 400)
tier = call(man, 'Extract pitch tier')
n = int(call(tier, 'Get number of points'))
pts = [(call(tier, 'Get time from index', i), call(tier, 'Get value at index', i)) for i in range(1, n + 1)]
times = np.array([p[0] for p in pts])
hz = np.array([p[1] for p in pts])
st = 12 * np.log2(hz / np.median(hz))
new = st.copy()

def in_word(k):
    return (times >= W[k]['s']) & (times <= W[k]['e'])

for si, (a, b) in enumerate(SENT):
    p = S.get(si, {})
    m = (times >= W[a]['s']) & (times <= W[b]['e'])
    if not m.any():
        continue
    med = np.median(st[m])
    new[m] = med + (st[m] - med) * p.get('scale', 1.0) + p.get('off', 0.0)
    if p.get('first'):
        fw = in_word(a)
        x = (times[fw] - W[a]['s']) / max(1e-3, W[a]['e'] - W[a]['s'])
        new[fw] += p['first'] * np.sin(np.pi * np.clip(x, 0, 1)) ** 0.5
    if p.get('end'):
        kind, amt = p['end']
        lw = in_word(b)
        if lw.any():
            x = (times[lw] - W[b]['s']) / max(1e-3, W[b]['e'] - W[b]['s'])
            base = np.mean(new[lw])
            new[lw] = base + amt * np.clip(x, 0, 1) ** 1.5
for k, (acc, pos, _) in ACC.items():
    if acc:
        d = W[k]['e'] - W[k]['s']
        c = W[k]['s'] + pos * d
        new += acc * np.exp(-0.5 * ((times - c) / (0.35 * d)) ** 2)

out_tier = call('Create PitchTier', 'new', snd.xmin, snd.xmax)
base_hz = np.median(hz)
for t, s in zip(times, new):
    call(out_tier, 'Add point', float(t), float(base_hz * 2 ** (s / 12)))
call([out_tier, man], 'Replace pitch tier')

dur = call('Create DurationTier', 'dur', snd.xmin, snd.xmax)
call(dur, 'Add point', snd.xmin, 1.0)
for k in sorted(ACC):
    f = ACC[k][2]
    if abs(f - 1) < 1e-3:
        continue
    s, e = W[k]['s'], W[k]['e']
    call(dur, 'Add point', s, 1.0)
    call(dur, 'Add point', s + 0.02, f)
    call(dur, 'Add point', e - 0.02, f)
    call(dur, 'Add point', e, 1.0)
call([dur, man], 'Replace duration tier')

res = call(man, 'Get resynthesis (overlap-add)')
res.save(out, 'WAV')
print(f'F0 SD {st.std():.2f} -> {new.std():.2f} st; {snd.xmax:.2f} s -> {res.xmax:.2f} s: {out}')

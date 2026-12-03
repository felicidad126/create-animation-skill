"""Re-shape the melody of a TTS read of the cicak-komodo script so it carries the narrator's persona instead of a
reading tone. Run before humanize_voice.py.

python src/episodes/cicak-komodo/prosody.py <narration> <words_raw.json> <out.wav>     (from the studio folder)

<words_raw.json>: the word timing of <narration> itself (voice_local.py --no-tighten on it writes
out/cicak-komodo/words_raw.json). Needs: pip install praat-parselmouth.

Why: a TTS read gives every sentence the same tune (its first word highest, a steady fall, questions falling too),
which reads as stiff and as nobody in particular. The persona here is a friend at the hangout who likes to scare you
but knows the science: casual, a little over the top, whispering at the scary bit. With Praat's PSOLA (pitch and
duration tiers, overlap-add; the voice itself is kept):
  * the automatic high start of each sentence is taken down
  * a pitch accent (a smooth bump at the stressed syllable, mostly the penultimate in Indonesian) and a little length
    go on the words the persona leans on ("segede", "pasti", "Gampang", "mustahil", "semeter", "goyang"...)
  * questions really rise; trailing lines ("rumah lo...", "Kabar buruknya...", "kecil...") hang instead of dropping
  * "Tepat. Di belakang lo." goes low, flat and slow, nearly a whisper
Settings are keyed by sentence text (see voicetext.py), so another take of this script uses them as they are.
"""
import sys

import numpy as np
import parselmouth
from parselmouth.praat import call

from voicetext import load, norm

src, words_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
W, SENTS = load(words_path)

# per sentence: off (st), scale (range about its median), first (st on its first word), end: ('rise'|'level', st)
SENT = {
    'bagaimana kalau cicak di rumah lo': dict(first=-2.0, end=('rise', 1.5)),
    'segede komodo': dict(end=('rise', 5.5)),
    'tenang': dict(off=-1.0),
    'kabar buruknya': dict(off=-1.5, scale=0.8, end=('rise', 2.0)),   # the first one, "Kabar buruknya..." (hangs);
    'cicak tuh nempel pakai bulu super halus di telapak kakinya': dict(first=-2.5),
    'buat badan beberapa gram': dict(first=-1.5, end=('rise', 3.0)),
    'gampang': dict(off=1.0),
    'tapi seberat manusia': dict(first=-1.5),
    'jadi': dict(end=('level', -1.0)),
    'dia jatuh': dict(off=-1.0),
    'tepat': dict(off=-3.0, scale=0.5),
    'di belakang lo': dict(off=-3.5, scale=0.4),
    'dia juga kaget': dict(off=0.5),
    'ekornya lepas': dict(off=0.5),
    'panjangnya semeter lebih': dict(off=0.5, end=('level', -1.0)),
    'dan masih goyang goyang': dict(off=0.5),
    'untung cicak di rumah lo kecil': dict(first=-1.5, off=-0.5, end=('level', -2.0)),
    'ya kan': dict(end=('rise', 7.5)),
}
# the second "Kabar buruknya?" is a real question asked with energy, not the hanging first one
SECOND = {'kabar buruknya': dict(off=1.0)}
# per word (text, occurrence): accent st, stressed-syllable position 0..1, duration factor
ACC = {
    ('segede', 1): (2.0, 0.5, 1.10),
    ('tenang', 1): (0.0, 0.5, 1.10),
    ('pasti', 1): (2.0, 0.3, 1.05),
    ('buruknya', 1): (0.0, 0.5, 1.10),
    ('super', 1): (2.0, 0.3, 1.10),
    ('halus', 1): (1.5, 0.3, 1.10),
    ('beberapa', 1): (1.5, 0.6, 1.05),
    ('gampang', 1): (2.5, 0.3, 1.15),
    ('seberat', 1): (1.5, 0.5, 1.00),
    ('empat', 1): (2.5, 0.3, 1.12),
    ('puluh', 1): (0.0, 0.5, 1.08),
    ('persen', 1): (0.0, 0.5, 1.08),
    ('mustahil', 1): (2.5, 0.5, 1.12),
    ('jadi', 1): (0.0, 0.5, 1.15),
    ('jatuh', 2): (1.5, 0.3, 1.15),
    ('tepat', 1): (0.0, 0.5, 1.10),
    ('di', 3): (0.0, 0.5, 1.12),
    ('belakang', 1): (0.0, 0.5, 1.12),
    ('lo', 2): (0.0, 0.5, 1.12),
    ('kaget', 1): (2.0, 0.3, 1.00),
    ('lepas', 1): (2.0, 0.3, 1.00),
    ('semeter', 1): (3.0, 0.5, 1.15),
    ('goyang', 1): (2.0, 0.3, 1.05),
    ('kecil', 1): (0.0, 0.5, 1.20),
    ('kan', 1): (0.0, 0.5, 1.15),
}

# word (text, occurrence) -> index
seen, IDX = {}, {}
for i, w in enumerate(W):
    k = norm(w['w'])
    seen[k] = seen.get(k, 0) + 1
    IDX[(k, seen[k])] = i

snd = parselmouth.Sound(src)
man = call(snd, 'To Manipulation', 0.01, 60, 400)
tier = call(man, 'Extract pitch tier')
n = int(call(tier, 'Get number of points'))
times = np.array([call(tier, 'Get time from index', i) for i in range(1, n + 1)])
hz = np.array([call(tier, 'Get value at index', i) for i in range(1, n + 1)])
st = 12 * np.log2(hz / np.median(hz))
new = st.copy()


def in_word(k):
    return (times >= W[k]['s']) & (times <= W[k]['e'])


count = {}
for sn in SENTS:
    count[sn['key']] = count.get(sn['key'], 0) + 1
    p = SENT.get(sn['key'], {}) if count[sn['key']] == 1 else SECOND.get(sn['key'], SENT.get(sn['key'], {}))
    a, b = sn['a'], sn['b']
    m = (times >= W[a]['s']) & (times <= W[b]['e'])
    if not m.any() or not p:
        continue
    med = np.median(st[m])
    new[m] = med + (st[m] - med) * p.get('scale', 1.0) + p.get('off', 0.0)
    if p.get('first') and b > a:
        fw = in_word(a)
        x = (times[fw] - W[a]['s']) / max(1e-3, W[a]['e'] - W[a]['s'])
        new[fw] += p['first'] * np.sin(np.pi * np.clip(x, 0, 1)) ** 0.5
    if p.get('end'):
        kind, amt = p['end']
        lw = in_word(b)
        if lw.any():
            x = (times[lw] - W[b]['s']) / max(1e-3, W[b]['e'] - W[b]['s'])
            new[lw] = np.mean(new[lw]) + amt * np.clip(x, 0, 1) ** 1.5
for key, (acc, pos, _) in ACC.items():
    if acc and key in IDX:
        k = IDX[key]
        d = W[k]['e'] - W[k]['s']
        new += acc * np.exp(-0.5 * ((times - (W[k]['s'] + pos * d)) / (0.35 * d)) ** 2)

out_tier = call('Create PitchTier', 'new', snd.xmin, snd.xmax)
base = np.median(hz)
for t, s in zip(times, new):
    call(out_tier, 'Add point', float(t), float(base * 2 ** (s / 12)))
call([out_tier, man], 'Replace pitch tier')

dur = call('Create DurationTier', 'dur', snd.xmin, snd.xmax)
call(dur, 'Add point', snd.xmin, 1.0)
for key, (_, _, f) in sorted(ACC.items(), key=lambda kv: IDX.get(kv[0], 0)):
    if abs(f - 1) < 1e-3 or key not in IDX:
        continue
    s, e = W[IDX[key]]['s'], W[IDX[key]]['e']
    if e - s < 0.06:
        continue
    for t, v in ((s, 1.0), (s + 0.02, f), (e - 0.02, f), (e, 1.0)):
        call(dur, 'Add point', t, v)
call([dur, man], 'Replace duration tier')

res = call(man, 'Get resynthesis (overlap-add)')
res.save(out, 'WAV')
missing = [k for k in SENT if k not in {s['key'] for s in SENTS}]
if missing:
    print('settings for lines not in this script (ignored):', missing)
print(f'{len(SENTS)} sentences; {snd.xmax:.2f} s -> {res.xmax:.2f} s: {out}')

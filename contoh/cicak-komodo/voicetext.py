"""Shared by prosody.py and humanize_voice.py: the episode's script as words and sentences, matched to a take's
word timings (out/<slug>/words_raw.json, which voice_local.py --no-tighten writes for that take).

Sentences end at . ? ! ... and : so a line like "Tepat. Di belakang lo." is two sentences, each with its own setting.
Settings are keyed by the sentence's text in lower case without punctuation ("di belakang lo"), so they survive a new
take of the same script, and a changed line simply falls back to the defaults.
"""
import json, pathlib, re

HERE = pathlib.Path(__file__).resolve().parent


def script_words():
    ep = json.loads((HERE / 'episode.json').read_text())
    text = ' '.join(b['text'].strip() for b in ep['script'])
    out = []
    for m in re.finditer(r"[\w'’]+|[^\w\s'’]+", text):  # the same split voice_local.py makes
        tok = m.group(0)
        if re.match(r"[\w'’]", tok):
            out.append({'w': tok, 'p': ''})
        elif out:
            out[-1]['p'] += tok
    return out


def load(words_path):
    """Script words with the take's times: [{'w','p','s','e','sent'}], and sentences [{'a','b','key'}]."""
    W = script_words()
    T = json.loads(pathlib.Path(words_path).read_text())
    if len(T) != len(W):
        raise SystemExit(f'{len(T)} timed words, the script has {len(W)}: time this take with voice_local.py first')
    sents, a = [], 0
    for i, (w, t) in enumerate(zip(W, T)):
        w['s'], w['e'] = float(t['s']), float(t['e'])
        w['sent'] = len(sents)
        if re.search(r'[.?!…:]', w['p']) or i == len(W) - 1:
            key = ' '.join(x['w'].lower() for x in W[a:i + 1])
            sents.append({'a': a, 'b': i, 'key': key})
            a = i + 1
    return W, sents


def norm(w):
    return re.sub(r'[^a-z0-9]', '', w.lower())

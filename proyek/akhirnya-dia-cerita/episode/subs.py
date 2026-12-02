"""The .srt for "Akhirnya Dia Cerita", with the same chunks and times as the subtitles drawn in index.tsx: a line
starts 2 frames before its first word and leaves 0.5 s after its last word, at the next line, or at the next cut,
whichever comes first. master.py's own .srt holds each line until the next one; run this after master.py:
    python3 <repo>/proyek/akhirnya-dia-cerita/episode/subs.py    (from the studio folder)
"""
import json, pathlib, re

SLUG = 'akhirnya-dia-cerita'
ep = pathlib.Path('src/episodes') / SLUG
words = json.loads((ep / 'words.json').read_text(encoding='utf-8'))
tl = json.loads((ep / 'timeline.json').read_text(encoding='utf-8'))
FPS, LEAD, MAXC = tl['fps'], 2, 24
cuts = [s['a'] for s in tl['segments'][1:]]


def chunks(ws):  # the engine's chunkWords (captions.tsx), line for line
    out, cur = [], []

    def flush():
        if cur:
            out.append({'text': ' '.join(w['w'] + re.sub(r"[^.,!?…:;'\"’)]", '', w.get('p', '')) for w in cur), 's': cur[0]['s'], 'e': cur[-1]['e']})
            cur.clear()
    for w in ws:
        n = sum(len(x['w']) + 1 for x in cur)
        if cur and n + len(w['w']) > MAXC:
            flush()
        cur.append(w)
        p = w.get('p', '')
        if re.search(r'[.!?…]', p) or (re.search(r'[,;:—]', p) and n + len(w['w']) > MAXC * 0.5):
            flush()
    flush()
    return out


cs = chunks(words)
ts = lambda f: '%02d:%02d:%02d,%03d' % (f / FPS // 3600, f / FPS % 3600 // 60, f / FPS % 60, round(f / FPS % 1 * 1000) % 1000)
lines = []
for i, c in enumerate(cs):
    a = round(c['s'] * FPS) - LEAD
    last = round(c['e'] * FPS)
    b = round((c['e'] + 0.5) * FPS)
    if i + 1 < len(cs):
        b = min(b, round(cs[i + 1]['s'] * FPS) - LEAD)
    cut = next((k for k in cuts if last < k < b), None)
    if cut:
        b = cut
    lines.append(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{c["text"]}\n')
out = pathlib.Path('out') / SLUG / f'{SLUG}.srt'
out.write_text('\n'.join(lines), encoding='utf-8')
print(out.read_text(encoding='utf-8'))

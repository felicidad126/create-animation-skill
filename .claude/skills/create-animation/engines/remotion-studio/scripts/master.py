"""Step 8: the master. Renders the episode, then brings the mix to -14 LUFS with true peaks under -1 dBTP (two-pass
loudnorm, video copied untouched), measures the result and writes the report.

python <skill>/scripts/master.py <slug> [--skip-render] [--concurrency N]   (N at most the CPU core count)
Writes out/<slug>/<slug>-raw.mp4, out/<slug>/<slug>-final.mp4, out/<slug>/report.json and, when the episode has
word timings, out/<slug>/<slug>.srt (the same chunks the on-screen captions use, for platform subtitle upload).
"""
import json, re, subprocess, sys, time

from wi import STUDIO, ep_dir, load_episode, load_json, loudness, out_dir, save_json

slug = sys.argv[1]
args = sys.argv[2:]
conc = args[args.index('--concurrency') + 1] if '--concurrency' in args else None
ep = load_episode(slug)
od = out_dir(slug)
raw = od / f'{slug}-raw.mp4'
final = od / f'{slug}-final.mp4'
npx = 'npx.cmd' if sys.platform == 'win32' else 'npx'

if '--skip-render' not in args:
    t0 = time.time()
    cmd = [npx, 'remotion', 'render', 'src/index.ts', ep['id'], str(raw), '--log', 'error']
    if conc:
        cmd += ['--concurrency', conc]
    print(' '.join(cmd))
    subprocess.run(cmd, cwd=STUDIO, check=True)
    print(f'rendered in {time.time() - t0:.0f} s')

I, TP, LRA = -14.0, -1.5, 11
first = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(raw), '-af', f'loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='ignore').stderr
m = json.loads(first[first.rfind('{'):first.rfind('}') + 1])
filt = (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(raw), '-c:v', 'copy', '-af', filt, '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(final)], check=True)
lufs, peak = loudness(final)
tp = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(final), '-af', f'loudnorm=I={I}:TP={TP}:print_format=json', '-f', 'null', '-'],
                    capture_output=True, text=True, encoding='utf-8', errors='ignore').stderr
true_peak = float(json.loads(tp[tp.rfind('{'):tp.rfind('}') + 1])['input_tp'])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)], capture_output=True, text=True).stdout.strip())
tl = load_json(ep_dir(slug) / 'timeline.json')
costs = load_json(od / 'costs.json', [])
report = {
    'episode': ep['id'], 'file': str(final), 'seconds': round(dur, 2), 'lufs': lufs, 'true_peak_dbtp': true_peak,
    'segments': len(tl['segments']), 'cuts_per_min': round((len(tl['segments']) - 1) / (tl['total'] / tl['fps']) * 60, 1),
    'elevenlabs_credits': sum(c['credits'] for c in costs), 'cost_lines': costs,
}
# ---------------------------------------------------------------- subtitles file (.srt)
words = load_json(ep_dir(slug) / 'words.json', []) or []


def join_hyphens(ws):
    """Mirror of joinHyphens in captions.tsx: "backup" + "-" + "nya" becomes one word "backup-nya"."""
    out = []
    for w in ws:
        if out and out[-1].get('p', '') == '-':
            prev = out[-1]
            out[-1] = {'w': prev['w'] + '-' + w['w'], 's': prev['s'], 'e': w['e'], 'p': w.get('p', ''), 'br': w.get('br')}
        else:
            out.append(dict(w))
    return out


SENT_END, CLAUSE = re.compile(r'[.!?…]'), re.compile(r'[,;:—]')
MIN_READ = 0.7  # seconds a line has to stay up to be read
# number words (Indonesian and English): a line should not end on one, so "tiga hari" or "seratus persen" stay together
NUM = set(('nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas seratus seribu sejuta puluh belas '
           'ratus ribu juta miliar triliun zero one two three four five six seven eight nine ten eleven twelve twenty '
           'thirty forty fifty sixty seventy eighty ninety hundred thousand million billion').split())


def is_num(w):
    return w['w'].lower() in NUM or w['w'].isdigit()


def is_name(w):
    return w['w'][:1].isupper()


def line_text(ws):
    return ' '.join(w['w'] + re.sub(r"[^.,!?…:;'\"’)]", '', w.get('p', '')) for w in ws)


def greedy_lines(sent, max_chars):
    """Mirror of greedyLines in captions.tsx: fill up to max_chars, break at the sentence end and at commas past half."""
    out, cur = [], []
    for w in sent:
        n = sum(len(x['w']) + 1 for x in cur)
        if cur and n + len(w['w']) > max_chars:
            out.append(cur)
            cur = []
        cur.append(w)
        p = w.get('p', '')
        if SENT_END.search(p) or (CLAUSE.search(p) and n + len(w['w']) > max_chars * 0.5):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def balanced_lines(s, max_chars, after, keep):
    """Mirror of balancedLines in captions.tsx: the most even breaks, a pull toward commas, a cost for ending a line on a
    number word (the heaviest inside a number), a heavy cost for lines up under MIN_READ s, a cost for splitting a name,
    and the first pass's break on a tie."""
    m = len(s)
    named = bool(SENT_END.search(s[-1].get('p', '')))  # capitals only mark a name in punctuated text
    best, back = [0.0] + [float('inf')] * m, [0] * (m + 1)
    for j in range(1, m + 1):
        for i in range(j):
            n = sum(len(w['w']) for w in s[i:j]) + j - i - 1
            if n > max_chars and j - i > 1:
                continue
            c = max(0, max_chars - n) ** 2
            if j < m and CLAUSE.search(s[j - 1].get('p', '')):
                c -= max_chars * max_chars / 8
            if j in keep:
                c -= 1
            last = s[j - 1]
            if j < m and not last.get('p', '') and is_num(last):
                c += max_chars * max_chars * (0.5 if is_num(s[j]) else 0.25)  # inside a number: worse
            if named and 1 < j < m and not last.get('p', '') and is_name(last) and is_name(s[j]):
                c += max_chars * max_chars  # inside a name (Biznet Gio)
            d = (s[j]['s'] if j < m else after) - s[i]['s']
            if d < MIN_READ:
                c += max_chars * max_chars * (MIN_READ - d) * 10
            if best[i] + c < best[j]:
                best[j], back[j] = best[i] + c, i
    lines, j = [], m
    while j > 0:
        lines.insert(0, s[back[j]:j])
        j = back[j]
    return lines


def chunks(ws, max_chars):
    """Mirror of chunkWords in src/engine/captions.tsx: per sentence, fill lines up to max_chars (breaking at commas
    past half a line); where that leaves a line up under MIN_READ s, an orphan tail or a number said across two lines,
    re-break the sentence evenly."""
    sents, cur = [], []
    for w in join_hyphens(ws):
        cur.append(w)
        if SENT_END.search(w.get('p', '')) or w.get('br'):
            sents.append(cur)
            cur = []
    if cur:
        sents.append(cur)
    out = []
    for k, s in enumerate(sents):
        after = sents[k + 1][0]['s'] if k + 1 < len(sents) else s[-1]['e'] + 0.6
        lines = greedy_lines(s, max_chars)
        starts = [l[0]['s'] for l in lines] + [after]
        tail = lines[-1]
        orphan = len(lines) > 1 and len(tail) <= 2 and sum(len(w['w']) for w in tail) + len(tail) - 1 <= max_chars / 2
        split = any(not l[-1].get('p', '') and is_num(l[-1]) and is_num(n[0]) for l, n in zip(lines, lines[1:]))
        if orphan or split or any(starts[i + 1] - starts[i] < MIN_READ for i in range(len(lines))):
            keep, n = set(), 0
            for l in lines:
                n += len(l)
                keep.add(n)
            lines = balanced_lines(s, max_chars, after, keep)
        out += [(line_text(l), l[0]['s'], l[-1]['e']) for l in lines]
    return out


def stamp(t):
    ms = max(0, int(round(t * 1000)))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


if words:
    tall = ep.get('format', '16x9') in ('9x16', '4x5')
    # the same line length the film's captions use: an explicit maxChars in index.tsx, else the engine's default
    m = re.search(r'maxChars:\s*(\d+)', (ep_dir(slug) / 'index.tsx').read_text(encoding='utf-8'))
    cs = chunks(words, int(m.group(1)) if m else (20 if tall else 28))
    lead = 2 / tl['fps']
    rows, short = [], []
    for i, (text, a, b) in enumerate(cs):
        end = cs[i + 1][1] - lead if i + 1 < len(cs) else b + 0.6
        rows.append(f'{i + 1}\n{stamp(a - lead)} --> {stamp(end)}\n{text}\n')
        if end - (a - lead) < 0.7:
            short.append(f'{text!r} ({end - (a - lead):.2f} s)')
    srt = od / f'{slug}.srt'
    srt.write_text('\n'.join(rows), encoding='utf-8')
    if short:
        print('! subtitles on screen under 0.7 s (too short to read): ' + ', '.join(short))
        print('  fix: a longer pause after them ("gaps" pairs in episode.json), or captions maxChars so they join the next line')
    report['srt'] = str(srt)
save_json(od / 'report.json', report)
print(json.dumps({k: v for k, v in report.items() if k != 'cost_lines'}, indent=1))
ok = abs(lufs + 14) <= 0.5 and true_peak <= -1.0
print('loudness OK' if ok else '! loudness off target: check the report')

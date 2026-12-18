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
            out[-1] = {'w': prev['w'] + '-' + w['w'], 's': prev['s'], 'e': w['e'], 'p': w.get('p', '')}
        else:
            out.append(dict(w))
    return out


def chunks(ws, max_chars):
    """Mirror of chunkWords in src/engine/captions.tsx: break at sentence ends, at commas past half a line, or at max."""
    ws = join_hyphens(ws)
    out, cur = [], []

    def flush():
        if cur:
            text = ' '.join(w['w'] + re.sub(r"[^.,!?…:;'\"’)]", '', w.get('p', '')) for w in cur)
            out.append((text, cur[0]['s'], cur[-1]['e']))
            cur.clear()

    for w in ws:
        n = sum(len(x['w']) + 1 for x in cur)
        if cur and n + len(w['w']) > max_chars:
            flush()
        cur.append(w)
        p = w.get('p', '')
        if re.search(r'[.!?…]', p) or (re.search(r'[,;:—]', p) and n + len(w['w']) > max_chars * 0.5):
            flush()
    flush()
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

"""Step 2 without ElevenLabs: the voice from your own recording or from any TTS tool, timed word by word.

python <skill>/scripts/voice_local.py <slug> --audio narration.wav [--lang id] [--model small] [--no-tighten]
python <skill>/scripts/voice_local.py <slug> --estimate [--wps 2.6]

--audio     Any audio file with the script read aloud (a phone recording, Kokoro, Piper, a TTS website, an ElevenLabs
            download). faster-whisper hears it and gives each word its time; the words themselves come from the
            script, never from the transcript (whisper mishears names and numbers), matched with difflib. Words it
            could not match get times interpolated from their neighbours. Then the pauses are cut to the genre's pace
            exactly as voice.py does ("gaps" in episode.json). Needs: pip install faster-whisper (the first run
            downloads the model, about 150 MB for "small").
--estimate  No audio at all (a silent film, an animatic, or the voice comes later): words.json is written from the
            script at --wps words per second with punctuation pauses, so plan.py can cut on words. No voice.wav.
--lang      The language whisper should expect ("en", "id", ...): from episode.json "lang" if not given, else
            detected.

Writes public/<slug>/voice_raw.<ext> (a copy of your file), public/<slug>/voice.wav (pauses tightened),
src/episodes/<slug>/words.json, out/<slug>/words_raw.json and out/<slug>/heard.json (what whisper actually heard:
compare it with the script to catch a dropped or garbled word). Costs nothing.
"""
import difflib, re, shutil, subprocess, sys

import numpy as np

from wi import ep_dir, load_episode, norm, out_dir, pub_dir, save_json, tighten_pauses

args = sys.argv[1:]
if not args or args[0].startswith('--'):
    raise SystemExit(__doc__)
slug = args[0]


def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default


ep = load_episode(slug)
text = ' '.join(b['text'].strip() for b in ep['script'])

# The script as words, each with the punctuation that follows it (the same split voice.py makes from ElevenLabs).
script = []
for m in re.finditer(r"[\w'’]+|[^\w\s'’]+", text):
    tok = m.group(0)
    if re.match(r"[\w'’]", tok):
        script.append({'w': tok, 's': 0.0, 'e': 0.0, 'p': ''})
    elif script:
        script[-1]['p'] += tok
if not script:
    raise SystemExit('The script has no words.')

if '--estimate' in args:
    wps = float(opt('--wps', 2.6))
    pause = {'?': 0.45, '!': 0.45, '.': 0.3, ':': 0.3, ';': 0.3, '…': 0.3, ',': 0.2, '—': 0.2}
    t = 0.0
    for w in script:
        w['s'] = round(t, 3)
        t += max(0.12, len(w['w']) / 5.0) / wps * 1.0
        w['e'] = round(t, 3)
        t += max([pause.get(ch, 0.0) for ch in w['p']] + [0.04])
    save_json(ep_dir(slug) / 'words.json', script)
    print(f'Estimated {len(script)} words over {t:.2f} s at {wps} words/s: {ep_dir(slug) / "words.json"}')
    print('No voice.wav was written: the film is silent until you add a voice (re-run with --audio).')
    sys.exit(0)

src = opt('--audio')
if not src:
    raise SystemExit('Give --audio <file> (your narration) or --estimate.')
try:
    from faster_whisper import WhisperModel
except ImportError:
    raise SystemExit('faster-whisper is not installed: pip install faster-whisper (or use --estimate for now).')

ext = src.rsplit('.', 1)[-1].lower() if '.' in src else 'wav'
raw = pub_dir(slug) / f'voice_raw.{ext}'
shutil.copyfile(src, raw)

# Decode with ffmpeg ourselves: whisper's own decoder (PyAV) breaks on some versions and builds.
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(raw), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
lang = opt('--lang', ep.get('lang'))
model = WhisperModel(opt('--model', 'small'), device='cpu', compute_type='int8')
# No initial_prompt with the script: whisper then treats it as already said and skips words. vad_filter keeps long
# pauses out of the neighbouring words' times.
segs, info = model.transcribe(audio, word_timestamps=True, language=lang, vad_filter=True)
heard = [{'w': w.word.strip(), 's': float(w.start), 'e': float(w.end)} for s in segs for w in s.words if w.word.strip()]
save_json(out_dir(slug) / 'heard.json', heard)
print(f'whisper ({info.language}): {len(heard)} words heard in {len(audio) / 16000:.2f} s; the script has {len(script)}')
print('heard: ' + ' '.join(w['w'] for w in heard))

# Text from the script, times from whisper, matched character by character, so a word heard split ("kopi" + "mu")
# or merged still lines up. Each heard character gets a time spread across its word.
a_chars, a_own = [], []
for i, w in enumerate(script):
    for ch in norm(w['w']):
        a_chars.append(ch)
        a_own.append(i)
b_chars, b_time = [], []
for w in heard:
    cs = norm(w['w'])
    for k, ch in enumerate(cs):
        b_chars.append(ch)
        b_time.append((w['s'] + (w['e'] - w['s']) * k / len(cs), w['s'] + (w['e'] - w['s']) * (k + 1) / len(cs)))
sm = difflib.SequenceMatcher(a=''.join(a_chars), b=''.join(b_chars), autojunk=False)
hits = {}
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        hits.setdefault(a_own[blk.a + k], []).append(b_time[blk.b + k])
known = [False] * len(script)
for i, w in enumerate(script):
    got = hits.get(i, [])
    if got and len(got) >= 0.5 * max(1, len(norm(w['w']))):
        w['s'], w['e'] = min(t[0] for t in got), max(t[1] for t in got)
        known[i] = True
matched = sum(known)
print(f'matched {matched}/{len(script)} script words to what whisper heard')
if matched < 0.7 * len(script):
    print('  ! under 70% matched: is it the right file and language? (--lang). Unmatched words are interpolated.')

# Snap each matched word to where its sound is: whisper often starts a word inside the silence before it.
win, hop = 320, 160  # 20 ms windows every 10 ms at 16 kHz
frames_ = np.lib.stride_tricks.sliding_window_view(audio, win)[::hop] if len(audio) > win else audio[None, :]
env = 20 * np.log10(np.sqrt((frames_.astype(np.float64) ** 2).mean(axis=1)) + 1e-9)
thr = max(-40.0, float(np.percentile(env, 10)) + 15.0)  # speech sits well above -40 dB RMS; pauses and tails below
loud = lambda t: env[min(len(env) - 1, max(0, int(t * 100)))] > thr
for i, w in enumerate(script):
    if not known[i]:
        continue
    s0, e0 = w['s'], w['e']
    while s0 < e0 - 0.06 and not loud(s0):
        s0 += 0.01
    while e0 > s0 + 0.06 and not loud(e0 - 0.01):
        e0 -= 0.01
    # A pause of 0.2 s or more that begins in the first half of the span is a gap before the word (whisper glued
    # the last word's tail on): the word starts where sound resumes after it.
    t, quiet, q0, mid = s0, 0.0, s0, (s0 + e0) / 2
    while t < e0 - 0.1:
        if not loud(t):
            if quiet == 0.0:
                q0 = t
            quiet += 0.01
        elif quiet >= 0.2 and q0 < mid:
            s0 = t
            break
        else:
            quiet = 0.0
        t += 0.01
    w['s'], w['e'] = s0, e0

# Interpolate the unmatched runs between their matched neighbours, by word length.
i = 0
n = len(script)
total = len(audio) / 16000
while i < n:
    if known[i]:
        i += 1
        continue
    j = i
    while j < n and not known[j]:
        j += 1
    t0 = script[i - 1]['e'] if i > 0 else 0.0
    t1 = script[j]['s'] if j < n else total
    # An unheard word starts where sound resumes after a real pause (>= 0.15 s quiet), not in the last word's tail.
    t, quiet = t0, 0.0
    while t < t1 - 0.1:
        if not loud(t):
            quiet += 0.01
        elif quiet >= 0.15:
            t0 = t
            break
        t += 0.01
    lens = [max(1, len(script[k]['w'])) for k in range(i, j)]
    span = max(0.0, t1 - t0)
    t = t0
    for k, L in zip(range(i, j), lens):
        d = span * L / sum(lens)
        script[k]['s'], script[k]['e'] = round(t, 3), round(t + d * 0.9, 3)
        t += d
    i = j
for w in script:
    w['s'], w['e'] = round(w['s'], 3), round(w['e'], 3)
save_json(out_dir(slug) / 'words_raw.json', script)

if '--no-tighten' in args:
    pcm16 = pub_dir(slug) / 'voice.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-ac', '1', '-ar', '44100', str(pcm16)], check=True)
    save_json(ep_dir(slug) / 'words.json', script)
    out = script
else:
    out = tighten_pauses(slug, ep, raw, script)
print(' '.join(f"{w['w']}@{w['s']}" for w in out))

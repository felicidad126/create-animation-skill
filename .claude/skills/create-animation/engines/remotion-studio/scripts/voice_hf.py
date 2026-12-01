"""Step 2 with an open text-to-speech model from Hugging Face, run on your own computer: Bahasa Indonesia with no API key
and no per-character cost, then timed word by word with voice_local.py.

python <skill>/scripts/voice_hf.py <slug> --list                    # the models, their licences, the preset voices
python <skill>/scripts/voice_hf.py <slug> --samples                 # the first line in every preset voice, to pick by ear
python <skill>/scripts/voice_hf.py <slug> --voice pria-hangat       # the whole script in the voice picked
python <skill>/scripts/voice_hf.py <slug> --voice "An old woman, slow, kind and raspy"     # describe a new voice
python <skill>/scripts/voice_hf.py <slug> --ref suaraku.wav --ref-text "what the clip says" # clone a voice from a clip
python <skill>/scripts/voice_hf.py <slug> --model chatterbox --ref suaraku.wav   # Chatterbox Indonesian, cloned
python <skill>/scripts/voice_hf.py <slug> --model mms               # the small, fast, non-commercial draft voice
Options: --seed 7 (another seed = another take), --speed 1.0, --device cpu|cuda|mps, --force (make it again),
--whisper small (the whisper model that times the words), --exaggeration 0.5 (chatterbox: more or less dramatic).
A clip to clone should be clean speech, 8-15 s of whole sentences: no music under it (separate the voice first, see
voice-and-captions.md), one speaker, and a voice the person has the right to use.

Models (weights download from huggingface.co on first use into ~/.cache/huggingface; no account or key needed):
  voxcpm2  openbmb/VoxCPM2. Apache-2.0: commercial use allowed. Natural, expressive narration in 30 languages
           (Indonesian, Malay, English, ...), 48 kHz. Preset voices (--samples), a voice described in words, or a
           clone of a clip. 2B parameters, a 5 GB download, about 8 GB of RAM. Fast on a GPU; on a 4-core CPU it took
           about 3.5 s per second of speech. Install: pip install voxcpm (on a CPU-only machine install the CPU build of
           torch first: pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu).
  chatterbox  grandhigh/Chatterbox-TTS-Indonesian on Resemble AI's Chatterbox. Apache-2.0 (base MIT; training data
           MIT, CC BY 4.0, Apache-2.0): commercial use allowed. Clones the voice of a clip (--ref, or a --voice whose
           sample was rendered with --samples); without one it uses Chatterbox's built-in voice. 24 kHz, a 5 GB
           download, about 3.7 s per second of speech on a 4-core CPU. Its output carries Resemble's inaudible Perth
           watermark. Install in its own virtualenv (it pins torch 2.6): pip install chatterbox-tts faster-whisper
  mms      facebook/mms-tts-ind (Meta MMS). CC-BY-NC 4.0: NON-COMMERCIAL ONLY (drafts, timing a cut, personal films).
           One plain voice, 16 kHz, 145 MB, faster than real time on any CPU. Also Javanese (lang jv), Sundanese (su),
           Malay (ms), Minangkabau (min), Balinese (ban). It reads no punctuation and only some digits, so the script
           is spoken clause by clause with the pauses put back, and numbers must be spelled out.
           Install: pip install torch transformers
Default: voxcpm2. episode.json "voice": {"provider": "hf", "model": "voxcpm2", "id": "pria-hangat", "seed": 7}
(or "ref" + "ref_text" for a clone, "speed" for a faster or slower read) is used when no option overrides it.

Pronunciation: none of these models takes phonemes, so a word said wrong is respelled for the voice only. episode.json
"pronounce": {"Mug": "Mag", "AI": "e-ai", "YouTube": "yutub"} replaces whole words, as written in the script (case
matters), in the text the model reads; the script, words.json and the subtitles keep the real spelling.
Speed: --speed 1.1 time-stretches the finished take with the pitch kept (instant: the chunks stay cached); the pauses
follow "pace" and "gaps" in episode.json. Do not put "(speaking faster)" in the text: VoxCPM2 barely sped up for it,
and when it clones with the clip's words (--ref-text, or a sample picked with --voice) it read the words aloud.

Long scripts are spoken in chunks of about 300 characters, every chunk cloned from the same voice (the sample picked,
the clip given, or else the first chunk), so the voice holds across the film. Each chunk is cached by a hash of its
text, the voice and the settings: re-running to retime is free and editing one line re-makes only its chunk.

Writes public/<slug>/voice_hf.wav, out/<slug>/voice_hf_meta.json and a costs.json row (local, no charge), then runs
voice_local.py on the take (whisper word timings, pause tightening, words.json). Without faster-whisper it stops after
the audio and tells you what to run.
"""
import difflib, hashlib, json, os, re, subprocess, sys, time

import numpy as np

from wi import ep_dir, load_episode, load_json, out_dir, pub_dir, save_json

args = sys.argv[1:]
if not args or args[0].startswith('--'):
    raise SystemExit(__doc__)
slug = args[0]


def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default


MODELS = {
    'voxcpm2': {'repo': 'openbmb/VoxCPM2', 'licence': 'Apache-2.0, commercial use allowed', 'size': '5 GB',
                'pip': 'voxcpm'},
    'chatterbox': {'repo': 'grandhigh/Chatterbox-TTS-Indonesian', 'licence': 'Apache-2.0, commercial use allowed',
                   'size': '5 GB', 'pip': 'chatterbox-tts (own virtualenv)'},
    'mms': {'repo': 'facebook/mms-tts-{iso}', 'licence': 'CC-BY-NC 4.0, NON-COMMERCIAL ONLY', 'size': '145 MB',
            'pip': 'torch transformers'},
}
# Voice design for voxcpm2: a description in parentheses before the text. English describes a voice most reliably.
PRESETS = {
    'pria-hangat': 'A man in his thirties with a warm, clear and friendly voice, a natural storyteller, steady pace',
    'wanita-ceria': 'A young woman with a bright, cheerful and lively voice, a friendly storyteller',
    'pria-misteri': 'A middle-aged man with a deep, low, slightly husky voice, a suspenseful narrator, measured pace',
    'wanita-lembut': 'A woman in her thirties with a soft, gentle and soothing voice, unhurried and warm',
    'pemuda-santai': 'A man in his twenties with a relaxed, casual, medium-low male voice, like a friendly vlogger',
    'kakek-bijak': 'An elderly man with a calm, wise and warm grandfatherly voice, slow and kind',
}
VOX_LANGS = {'ar', 'my', 'zh', 'da', 'nl', 'en', 'fi', 'fr', 'de', 'el', 'he', 'hi', 'id', 'it', 'ja', 'km', 'ko', 'lo',
             'ms', 'no', 'nb', 'pl', 'pt', 'ru', 'es', 'sw', 'sv', 'tl', 'fil', 'th', 'tr', 'vi'}
MMS_ISO = {'id': 'ind', 'jv': 'jav', 'su': 'sun', 'ms': 'zlm', 'min': 'min', 'ban': 'ban', 'en': 'eng'}
PAUSE = {'question': 0.55, 'sentence': 0.45, 'comma': 0.22}  # put between chunks; tighten_pauses may cut them later

ep = load_episode(slug)
V = {'provider': 'hf', 'model': 'voxcpm2', 'id': None, 'seed': 7, 'speed': 1.0}
cfg = ep.get('voice') or {}
if cfg.get('provider') == 'hf':
    V.update(cfg)
lang = ep.get('lang', 'id')
model_name = opt('--model', V['model'])
if model_name not in MODELS:
    raise SystemExit(f'--model must be one of {", ".join(MODELS)}')
seed = int(opt('--seed', V.get('seed', 7)))
speed = float(opt('--speed', V.get('speed', 1.0)))
SAMPLES = out_dir(slug) / 'voice-samples'
CACHE = out_dir(slug) / 'voice_hf'


def say(*a):
    print(*a, flush=True)


def pause_after(chunk):
    end = chunk.rstrip()[-1:] if chunk.strip() else ''
    if end in '?!':
        return PAUSE['question']
    if end in '.:;…':
        return PAUSE['sentence']
    return PAUSE['comma']


def sentences(text):
    """Split at sentence ends, keeping the punctuation (and a trailing ellipsis or quote) with its sentence."""
    return [s.strip() for s in re.split(r'(?<=[.!?…])["\'”’)]*\s+', text) if s.strip()]


def chunk_text(beats, limit=300):
    """The script as chunks of whole beats up to `limit` characters; a longer beat is split at its sentences."""
    pieces = []
    for b in beats:
        t = b.strip()
        pieces += [t] if len(t) <= limit else sentences(t)
    chunks, cur = [], ''
    for p in pieces:
        if cur and len(cur) + 1 + len(p) > limit:
            chunks.append(cur)
            cur = p
        else:
            cur = f'{cur} {p}'.strip()
    return chunks + ([cur] if cur else [])


def trim(x, sr, floor_db=-45.0):
    """Cut the silence before the first and after the last sound (keeping 30 ms of air)."""
    if not len(x):
        return x
    win = max(1, int(0.01 * sr))
    n = len(x) // win
    if n == 0:
        return x
    env = 20 * np.log10(np.sqrt((x[:n * win].reshape(n, win).astype(np.float64) ** 2).mean(axis=1)) + 1e-9)
    loud = np.where(env > max(floor_db, env.max() - 50))[0]
    if not len(loud):
        return x
    pad = int(0.03 * sr)
    return x[max(0, loud[0] * win - pad):min(len(x), (loud[-1] + 1) * win + pad)]


def join(parts, sr):
    """[(audio, pause_after_seconds)] -> one take, with 0.1 s before the first word and 0.3 s after the last."""
    out = [np.zeros(int(0.1 * sr), dtype=np.float32)]
    for i, (x, gap) in enumerate(parts):
        out.append(x.astype(np.float32))
        out.append(np.zeros(int((gap if i < len(parts) - 1 else 0.3) * sr), dtype=np.float32))
    return np.concatenate(out)


def write_wav(path, x, sr):
    import soundfile as sf
    peak = float(np.abs(x).max()) if len(x) else 0.0
    if peak > 0.98:
        x = x * (0.98 / peak)
    sf.write(str(path), x, sr, subtype='PCM_16')


def read_wav(path):
    import soundfile as sf
    x, sr = sf.read(str(path), dtype='float32', always_2d=True)
    return x.mean(axis=1), sr


def file_hash(p):
    return hashlib.sha1(open(p, 'rb').read()).hexdigest()[:12]


def device():
    import torch
    d = opt('--device')
    if d:
        return d
    if torch.cuda.is_available():
        return 'cuda'
    if getattr(torch.backends, 'mps', None) and torch.backends.mps.is_available():
        return 'mps'
    return 'cpu'


def need(mod, pip):
    try:
        __import__(mod)
    except ImportError:
        raise SystemExit(f'{mod} is not installed: pip install {pip}')


def unspoken_digits(text):
    if re.search(r'\d', text):
        say('  ! the text has digits: spell numbers as they are spoken ("lima detik", not "5 detik") in "text" and keep '
            'the figures for the screen; a model may read them in another language or skip them.')


# ---------------------------------------------------------------- voxcpm2 (openbmb/VoxCPM2)
_vox = None


def vox():
    global _vox
    if _vox is None:
        need('voxcpm', MODELS['voxcpm2']['pip'])
        import torch
        from voxcpm import VoxCPM
        dev = device()
        say(f'Loading openbmb/VoxCPM2 on {dev} (the first run downloads about 5 GB)...')
        _vox = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=dev.startswith('cuda'),
                                      device=dev)
        torch.set_grad_enabled(False)
    return _vox


def vox_say(text, design=None, ref=None, ref_text=None):
    """One chunk: designed from a description, or cloned from a clip (with its words, the closest clone)."""
    import torch
    m = vox()
    torch.manual_seed(seed)
    kw = {'cfg_value': 2.0, 'inference_timesteps': 10}
    if ref:
        kw['reference_wav_path'] = str(ref)
        if ref_text:
            kw.update(prompt_wav_path=str(ref), prompt_text=ref_text)
        wav = m.generate(text=text, **kw)
    else:
        wav = m.generate(text=f'({design.replace("(", "").replace(")", "")}){text}', **kw)
    return np.asarray(wav, dtype=np.float32), m.tts_model.sample_rate


def voice_choice():
    """(label, design description or None, reference clip or None, its words or None)."""
    ref = opt('--ref', None if '--voice' in args else V.get('ref'))  # --voice on the command line beats a saved clip
    if ref:
        if not os.path.exists(ref):
            raise SystemExit(f'No such clip: {ref}')
        return f'clone of {os.path.basename(ref)}', None, ref, opt('--ref-text', V.get('ref_text'))
    vid = opt('--voice', V.get('id')) or 'pria-hangat'
    picked = load_json(SAMPLES / 'hf-samples.json', {}).get(vid)
    if picked and (SAMPLES / picked['file']).exists():
        return f'{vid} (the sample you heard)', None, str(SAMPLES / picked['file']), picked['text']
    if vid in PRESETS:
        return vid, PRESETS[vid], None, None
    return 'described voice', vid, None, None


def run_voxcpm2(beats):
    if lang not in VOX_LANGS:
        say(f'  ! VoxCPM2 does not list the language "{lang}"; for Javanese or Sundanese use --model mms.')
    label, design, ref, ref_text = voice_choice()
    chunks = chunk_text(beats)
    CACHE.mkdir(exist_ok=True)
    anchor = {'ref': ref, 'ref_text': ref_text, 'id': file_hash(ref) if ref else None}
    parts, made, t0 = [], 0, time.time()
    for i, c in enumerate(chunks):
        key = hashlib.sha1(json.dumps(['voxcpm2', c, design, anchor['id'], anchor['ref_text'], seed]).encode()).hexdigest()[:12]
        p = CACHE / f'chunk-{key}.wav'
        if p.exists() and '--force' not in args:
            x, sr = read_wav(p)
        else:
            say(f'  chunk {i + 1}/{len(chunks)} ({len(c)} characters): {c[:70]}{"..." if len(c) > 70 else ""}')
            if anchor['ref']:
                x, sr = vox_say(c, ref=anchor['ref'], ref_text=anchor['ref_text'])
            else:
                x, sr = vox_say(c, design=design)
            x = trim(x, sr)
            write_wav(p, x, sr)
            made += 1
        if not anchor['ref'] and len(chunks) > 1:
            # Hold the voice: every later chunk is a clone of the first one, with its words.
            anchor = {'ref': str(p), 'ref_text': c, 'id': key}
        parts.append((x, pause_after(c)))
    if made:
        say(f'Made {made} of {len(chunks)} chunks in {time.time() - t0:.0f} s')
    else:
        say('Voice unchanged since the last run: reusing it.')
    return join(parts, sr), sr, label


def samples_voxcpm2(beats):
    line = ''
    for s in sentences(' '.join(beats)):  # a few seconds of speech: enough to judge the voice and to clone it
        if len(line) >= 70 or len(line) + len(s) > 200:
            break
        line = f'{line} {s}'.strip()
    line = line or ' '.join(beats)[:200]
    SAMPLES.mkdir(exist_ok=True)
    index = load_json(SAMPLES / 'hf-samples.json', {})
    say(f'Rendering "{line}" in {len(PRESETS)} voices (about 3.5 s of work per second of speech on a CPU)...')
    for vid, desc in PRESETS.items():
        f = f'hf-{vid}.wav'
        have = index.get(vid, {})
        if (have.get('text'), have.get('seed'), have.get('desc')) == (line, seed, desc) and (SAMPLES / f).exists() and '--force' not in args:
            continue
        x, sr = vox_say(line, design=desc)
        write_wav(SAMPLES / f, trim(x, sr), sr)
        index[vid] = {'file': f, 'text': line, 'seed': seed, 'desc': desc}
        save_json(SAMPLES / 'hf-samples.json', index)
        say(f'  {vid}: {SAMPLES / f}')
    say(f'Listen, then: python <scripts>/voice_hf.py {slug} --voice <name>. The whole script is then cloned from that '
        'very sample, so the film keeps the voice you heard. Another --seed gives other takes of the same voices.')


# ---------------------------------------------------------------- chatterbox (grandhigh/Chatterbox-TTS-Indonesian)
def run_chatterbox(beats):
    need('chatterbox', MODELS['chatterbox']['pip'])
    import torch
    from chatterbox.tts import ChatterboxTTS
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    if lang != 'id':
        say(f'  ! This Chatterbox checkpoint is fine-tuned for Indonesian; "{lang}" may come out with an accent.')
    label, design, ref, _ = voice_choice()
    if design is not None:
        say('  ! Chatterbox cannot design a voice from words: it clones a clip. Give --ref <clip>, or render the '
            'presets with --samples (VoxCPM2) and pick one with --voice. Using its built-in voice for now.')
        label, ref = 'Chatterbox built-in voice', None
    exag = float(opt('--exaggeration', V.get('exaggeration', 0.5)))
    chunks = chunk_text(beats)
    CACHE.mkdir(exist_ok=True)
    ref_id = file_hash(ref) if ref else None
    parts, made, t0, model, sr = [], 0, time.time(), None, 24000
    for i, c in enumerate(chunks):
        key = hashlib.sha1(json.dumps(['chatterbox', c, ref_id, seed, exag]).encode()).hexdigest()[:12]
        p = CACHE / f'chunk-{key}.wav'
        if p.exists() and '--force' not in args:
            x, sr = read_wav(p)
        else:
            if model is None:
                dev = device()
                say(f'Loading Chatterbox + grandhigh/Chatterbox-TTS-Indonesian on {dev} (the first run downloads about 5 GB)...')
                model = ChatterboxTTS.from_pretrained(device=dev)
                t3 = load_file(hf_hub_download('grandhigh/Chatterbox-TTS-Indonesian', 't3_cfg.safetensors'), device='cpu')
                model.t3.load_state_dict(t3)
                if ref:
                    model.prepare_conditionals(ref, exaggeration=exag)
                sr = model.sr
            say(f'  chunk {i + 1}/{len(chunks)} ({len(c)} characters): {c[:70]}{"..." if len(c) > 70 else ""}')
            torch.manual_seed(seed)
            x = model.generate(c, exaggeration=exag).squeeze(0).cpu().numpy().astype(np.float32)
            x = trim(x, sr)
            write_wav(p, x, sr)
            made += 1
        parts.append((x, pause_after(c)))
    say(f'Made {made} of {len(chunks)} chunks in {time.time() - t0:.0f} s' if made else
        'Voice unchanged since the last run: reusing it.')
    return join(parts, sr), sr, label


# ---------------------------------------------------------------- mms (facebook/mms-tts-<iso>)
def run_mms(beats):
    need('transformers', MODELS['mms']['pip'])
    import torch
    from transformers import AutoTokenizer, VitsModel
    iso = MMS_ISO.get(lang, lang)
    repo = f'facebook/mms-tts-{iso}'
    say(f'Loading {repo} (CC-BY-NC 4.0: non-commercial only)...')
    tok = AutoTokenizer.from_pretrained(repo)
    model = VitsModel.from_pretrained(repo).eval()
    model.speaking_rate = speed
    sr = model.config.sampling_rate
    text = ' '.join(beats)
    vocab = set(tok.get_vocab())
    lost = sorted({ch for ch in text.lower() if ch not in vocab and not ch.isspace() and not re.match(r'[^\w]', ch)})
    if lost:
        say(f'  ! {repo} cannot say these characters and skips them: {" ".join(lost)} (spell numbers and symbols out)')
    # It ignores punctuation, so speak clause by clause and put the pauses back.
    clauses = [c.strip() for c in re.findall(r'[^,.;:!?…—]+[,.;:!?…—]*', text) if re.search(r'\w', c)]
    parts = []
    for c in clauses:
        ids = tok(c, return_tensors='pt')
        if ids.input_ids.shape[1] < 2:
            continue
        torch.manual_seed(seed)
        with torch.no_grad():
            x = model(**ids).waveform[0].numpy()
        parts.append((trim(x, sr), pause_after(c)))
    return join(parts, sr), sr, repo


# ---------------------------------------------------------------- main
if '--list' in args:
    for k, m in MODELS.items():
        say(f'{k:10} {m["repo"]:36} {m["licence"]}; {m["size"]}; pip install {m["pip"]}')
    say('\nPreset voices (voxcpm2): ' + ', '.join(PRESETS))
    say('MMS languages: ' + ', '.join(f'{k} ({v})' for k, v in MMS_ISO.items()))
    sys.exit(0)

beats = [b['text'].strip() for b in ep['script'] if b.get('text', '').strip()]
if not beats:
    raise SystemExit('The script has no text.')
text = ' '.join(beats)  # as written: the hear-back check and the subtitles use this


def respell(beats, lexicon):
    """The text the model reads: each lexicon word (a whole word, case as written) swapped for its respelling."""
    used = {}
    out = []
    for b in beats:
        for k, v in lexicon.items():
            b, n = re.subn(rf"(?<![\w'’]){re.escape(k)}(?![\w'’])", v, b)
            used[k] = used.get(k, 0) + n
        out.append(b)
    said = [f'{k} -> {v} ({used[k]}x)' for k, v in lexicon.items() if used[k]]
    if said:
        say('pronounce: ' + ', '.join(said))
    missing = [k for k in lexicon if not used[k]]
    if missing:
        say(f'  ! "pronounce" words not in the script (case matters): {", ".join(missing)}')
    return out


lexicon = ep.get('pronounce') or {}
if lexicon:
    beats = respell(beats, lexicon)
for b in beats:
    if b.startswith('(') or b.startswith('['):
        say(f'  ! a line starts with brackets: "{b[:40]}". The model may read it aloud or take it as a voice instruction; '
            'keep stage directions out of "text".')

if '--samples' in args:
    if model_name != 'voxcpm2':
        raise SystemExit('--samples renders the VoxCPM2 preset voices (run it without --model); Chatterbox can then '
                         'clone the one picked with --model chatterbox --voice <name>. MMS has a single voice.')
    samples_voxcpm2(beats)
    sys.exit(0)

unspoken_digits(' '.join(beats))
say(f'{len(text)} characters with {model_name} ({MODELS[model_name]["licence"]}), seed {seed}, speed {speed}')
wav = pub_dir(slug) / 'voice_hf.wav'
x, sr, label = {'voxcpm2': run_voxcpm2, 'chatterbox': run_chatterbox, 'mms': run_mms}[model_name](beats)
if model_name != 'mms' and abs(speed - 1.0) > 1e-3:
    write_wav(wav, x, sr)
    tmp = wav.with_suffix('.tmp.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-af', f'atempo={speed}', str(tmp)], check=True)
    os.replace(tmp, wav)
else:
    write_wav(wav, x, sr)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)],
                           capture_output=True, text=True).stdout.strip())
words = len(re.findall(r"[\w'’]+", text))
say(f'{wav} ({dur:.2f} s, {words / max(dur, 0.1):.1f} words a second, voice: {label})')
meta = {'model': model_name, 'voice': label, 'seed': seed, 'speed': speed, 'chars': len(text),
        'licence': MODELS[model_name]['licence']}
save_json(out_dir(slug) / 'voice_hf_meta.json', meta)
rows = [r for r in load_json(out_dir(slug) / 'costs.json', []) if r.get('step') != 'voice (hf)']
rows.append({'step': 'voice (hf)', 'credits': 0, 'note': f'{model_name}, {label}, run locally ({MODELS[model_name]["licence"]})'})
save_json(out_dir(slug) / 'costs.json', rows)
if model_name == 'mms':
    say('  ! This take is CC-BY-NC (non-commercial). Before a monetised or client film, re-voice it with voxcpm2, '
        'Google Chirp (voice_cloud.py) or a recording.')

try:
    import faster_whisper  # noqa: F401
except ImportError:
    raise SystemExit('Now time the words (pip install faster-whisper first):\n'
                     f'  python <skill>/engines/remotion-studio/scripts/voice_local.py {slug} --audio {wav} --lang {lang}')
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(here, 'voice_local.py'), slug, '--audio', str(wav), '--lang', lang,
                '--model', opt('--whisper', 'small')], check=True)

# Hear it back: script words whisper did not hear. Either the voice dropped them or whisper missed them (short or
# foreign words); listen at those times, and if the voice dropped one, run again with another --seed.
NUM = {'0': 'nol', '1': 'satu', '2': 'dua', '3': 'tiga', '4': 'empat', '5': 'lima', '6': 'enam', '7': 'tujuh',
       '8': 'delapan', '9': 'sembilan', '10': 'sepuluh'}


def bare(w):
    w = re.sub(r"[^\w]", '', w.lower())
    return NUM.get(w, w) if lang == 'id' else w


said = [bare(w) for w in re.findall(r"[\w'’]+", text)]
heard = [bare(h['w']) for h in load_json(out_dir(slug) / 'heard.json', [])]
timed = load_json(ep_dir(slug) / 'words.json', [])
missing, differ = [], []
for op, a0, a1, b0, b1 in difflib.SequenceMatcher(a=said, b=heard, autojunk=False).get_opcodes():
    if op == 'delete' or (op == 'replace' and difflib.SequenceMatcher(a=''.join(said[a0:a1]), b=''.join(heard[b0:b1])).ratio() < 0.5):
        missing += range(a0, a1)
    elif op == 'replace':  # close: often whisper's spelling ("nggak" for "gak"), sometimes a syllable the voice lost
        at = f' ({timed[a0]["s"]:.1f} s)' if a0 < len(timed) else ''
        differ.append(f'{" ".join(said[a0:a1])} -> {" ".join(heard[b0:b1])}{at}')
if missing:
    where = ', '.join(f'{timed[i]["w"]} ({timed[i]["s"]:.1f} s)' if i < len(timed) else said[i] for i in missing)
    say(f'  ! whisper did not hear: {where}. Listen there; if the voice dropped a word, run again with another --seed.')
else:
    say('Every script word was heard back.')
if differ:
    say('  heard differently (check by ear; usually spelling): ' + ', '.join(differ[:12]) + (' ...' if len(differ) > 12 else ''))

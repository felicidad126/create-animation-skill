"""Step 2 with Google Cloud Text-to-Speech (Chirp 3 HD): a natural voice in Bahasa Indonesia and ~30 other languages,
then timed word by word with voice_local.py.

python <skill>/scripts/voice_cloud.py <slug> [--voice id-ID-Chirp3-HD-Charon] [--rate 1.0] [--force]
python <skill>/scripts/voice_cloud.py <slug> --list           # the Chirp 3 HD voices for the episode's language
python <skill>/scripts/voice_cloud.py <slug> --samples        # one short sample per voice, to pick by ear

The key: GOOGLE_TTS_API_KEY from the environment or a .env above the studio (read by name, never printed). Where a
network proxy injects the key into requests to texttospeech.googleapis.com (a cloud environment's network secret),
no variable is needed. Free tier: 1 million Chirp 3 HD characters a month (billing must be enabled on the project);
every character of the text counts, spaces included. The take is cached by a hash of text + voice + rate, so re-running
to retime is free; --force calls the API again.

episode.json "voice" (optional): {"provider": "google", "id": "id-ID-Chirp3-HD-Charon", "rate": 1.0}
Writes public/<slug>/voice_cloud.wav and out/<slug>/costs.json, then runs voice_local.py on it (whisper word timings,
pause tightening, words.json). Without faster-whisper it stops after the audio and tells you what to run.
"""
import base64, hashlib, json, os, subprocess, sys, urllib.error, urllib.request

from wi import STUDIO, load_episode, load_json, out_dir, pub_dir, read_env, save_json

args = sys.argv[1:]
if not args or args[0].startswith('--'):
    raise SystemExit(__doc__)
slug = args[0]


def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default


ep = load_episode(slug)
V = {'provider': 'google', 'id': None, 'rate': 1.0}
V.update(ep.get('voice') or {})
lang = ep.get('lang', 'id')
LOCALE = {'id': 'id-ID', 'en': 'en-US', 'ms': 'ms-MY', 'jv': 'jv-ID'}.get(lang, lang)
voice = opt('--voice', V['id'] if V.get('provider') == 'google' and V.get('id') else f'{LOCALE}-Chirp3-HD-Charon')
rate = float(opt('--rate', V.get('rate', 1.0)))
API = 'https://texttospeech.googleapis.com/v1'


def key():
    k = os.environ.get('GOOGLE_TTS_API_KEY')
    if k:
        return k
    for d in [STUDIO, *STUDIO.parents]:
        p = d / '.env'
        if p.exists():
            for line in read_env(p).splitlines():
                if line.strip().startswith('GOOGLE_TTS_API_KEY='):
                    return line.split('=', 1)[1].strip().strip('"').strip("'")
    return None  # a proxy may inject it


def call(path, body=None):
    headers = {'Content-Type': 'application/json'}
    k = key()
    if k:
        headers['X-Goog-Api-Key'] = k
    req = urllib.request.Request(API + path, headers=headers, data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors='ignore')[:400]
        hint = {401: 'no valid key reached Google: set GOOGLE_TTS_API_KEY or the environment network secret',
                403: 'the key is refused: enable "Cloud Text-to-Speech API" on its project, enable billing, and allow this API in the key restrictions',
                400: 'the request was refused: check the voice name (--list) and the text'}.get(e.code, '')
        if e.code in (401, 403) and not k:
            hint = ('no key was sent: GOOGLE_TTS_API_KEY is not set here and no proxy injected one. Set the variable '
                    '(or a .env above the studio), or add the key as a network secret for texttospeech.googleapis.com '
                    'with the header X-Goog-Api-Key')
        raise SystemExit(f'Google TTS HTTP {e.code}: {hint}\n{detail}')


def synth(text, vname, out_wav):
    res = call('/text:synthesize', {
        'input': {'text': text},
        'voice': {'languageCode': vname.split('-Chirp')[0], 'name': vname},
        'audioConfig': {'audioEncoding': 'LINEAR16', 'sampleRateHertz': 24000, 'speakingRate': rate},
    })
    out_wav.write_bytes(base64.b64decode(res['audioContent']))


if '--list' in args or '--samples' in args:
    vs = [v['name'] for v in call(f'/voices?languageCode={LOCALE}')['voices'] if 'Chirp3-HD' in v['name']]
    print(f'{len(vs)} Chirp 3 HD voices for {LOCALE}:\n  ' + '\n  '.join(vs))
    if '--samples' in args:
        line = ep['script'][0]['text'][:120]
        d = out_dir(slug) / 'voice-samples'
        d.mkdir(exist_ok=True)
        for v in vs:
            synth(line, v, d / f'{v}.wav')
        print(f'{len(vs)} samples of "{line}" in {d} ({len(line) * len(vs)} characters). Listen and set "voice" in episode.json.')
    sys.exit(0)

text = ' '.join(b['text'].strip() for b in ep['script'])
sig = hashlib.sha1(json.dumps([text, voice, rate]).encode()).hexdigest()[:12]
wav = pub_dir(slug) / 'voice_cloud.wav'
meta_p = out_dir(slug) / 'voice_cloud_meta.json'
meta = load_json(meta_p, {})
if '--force' in args or meta.get('sig') != sig or not wav.exists():
    print(f'{len(text)} characters to Google TTS ({voice}, rate {rate})')
    synth(text, voice, wav)
    save_json(meta_p, {'sig': sig, 'chars': len(text), 'voice': voice, 'rate': rate})
    rows = load_json(out_dir(slug) / 'costs.json', [])
    rows.append({'step': 'voice (google)', 'credits': 0, 'note': f'{len(text)} Google TTS characters ({voice}); free tier 1M/month'})
    save_json(out_dir(slug) / 'costs.json', rows)
else:
    print('Voice unchanged since the last call: reusing it (no characters billed).')
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)], capture_output=True, text=True).stdout.strip())
print(f'{wav} ({dur:.2f} s)')

try:
    import faster_whisper  # noqa: F401
except ImportError:
    raise SystemExit('Now time the words (pip install faster-whisper first):\n'
                     f'  python <skill>/engines/remotion-studio/scripts/voice_local.py {slug} --audio {wav} --lang {lang}')
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(here, 'voice_local.py'), slug, '--audio', str(wav), '--lang', lang, '--model', opt('--model', 'small')], check=True)

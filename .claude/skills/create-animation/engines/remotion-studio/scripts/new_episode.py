"""Step 0: scaffold a new episode in the studio, ready to typecheck and render, so you start from a working film.

python <skill>/scripts/new_episode.py <slug> [--id PascalName] [--format 16x9|9x16|1x1|4x5] [--lang en|id|...]

Creates src/episodes/<slug>/ with:
  episode.json   the spec you fill in: topic, title, script (one entry per beat), science, gaps, shots, edit, fx, sound
  shots.tsx      three starter shots (a wide in the Study, a medium push-in, a dusk rooftop) to replace with your own
  index.tsx      defineEpisode(...) with the format
  timeline.json  a placeholder so the project typechecks before plan.py writes the real one
  words.json     an empty placeholder for the word timings (the voice step fills it; captions read it)
and registers the episode in src/episodes/index.ts. Run it from the studio folder. Then: write the script, run
voice.py or voice_local.py, plan.py, and replace the starter shots (see the skill's engine-remotion.md).
"""
import json, pathlib, re, sys

args = sys.argv[1:]
if not args or args[0].startswith('--'):
    raise SystemExit(__doc__)
slug = args[0]
if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', slug):
    raise SystemExit('The slug is lowercase letters, digits and hyphens, e.g. "lost-keys".')


def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default


ident = opt('--id', ''.join(p.capitalize() for p in slug.split('-')))
if not re.fullmatch(r'[A-Z][A-Za-z0-9]*', ident):
    raise SystemExit('--id must be PascalCase letters and digits (it becomes the composition name).')
fmt = opt('--format', '16x9')
if fmt not in ('16x9', '9x16', '1x1', '4x5'):
    raise SystemExit('--format is one of 16x9, 9x16, 1x1, 4x5')
lang = opt('--lang', 'en')
var = re.sub(r'-(\w)', lambda m: m.group(1).upper(), slug)
if var[0].isdigit():
    var = 'ep' + var

studio = pathlib.Path.cwd()
eps = studio / 'src' / 'episodes'
if not eps.exists():
    raise SystemExit('Run this from the studio folder (the one with src/episodes and package.json).')
d = eps / slug
if d.exists():
    raise SystemExit(f'{d} already exists.')
d.mkdir(parents=True)

vertical = fmt in ('9x16', '4x5')
# In a tall frame the 16:9 sets only fill the picture from zoom ~1.8 up, so the starter shots frame tighter there.
z_wide, z_med, z_roof = (1.85, 2.6, 1.9) if vertical else (0.86, 1.9, 0.95)

episode = {
    'id': ident,
    'slug': slug,
    'lang': lang,
    'format': fmt,
    'topic': 'One line: the premise of the film',
    'title': ['FIRST LINE OF THE TITLE', 'SECOND LINE?'],
    'script': [
        {'beat': '1 hook', 'text': 'Replace this with the first line. Every line is a picture.'},
        {'beat': '2 the turn', 'text': 'And this with the last one.'},
    ],
    'science': [{'claim': 'Any number said in the script', 'working': 'how it was worked out', 'source': 'a primary source URL'}],
    'gaps': {'word': 0.12, 'comma': 0.2, 'sentence': 0.3, 'question': 0.45, 'pairs': {}},
    'shots': [
        {'id': 'S1', 'size': 'wide', 'set': 'study', 'key': 20, 'note': 'the hero in the room'},
        {'id': 'S2', 'size': 'medium, push in', 'set': 'study', 'key': 30, 'note': 'the idea lands on the face'},
        {'id': 'S3', 'size': 'wide, dusk', 'set': 'rooftop', 'key': 40, 'note': 'the turn'},
    ],
    'edit': [
        {'shot': 'S1', 'at': 'f:0'},
        {'shot': 'S2', 'at': 's:2.2'},
        {'shot': 'S3', 'at': 's:4.4'},
    ],
    'fx': [{'at': 'S3', 'kind': 'flash', 'color': '#FFF3DC'}],
    'sound': {
        'clips': {
            'room_tone': {'file': 'library/sfx/room_tone-e711a45f.mp3'},
            'title_boom': {'file': 'library/sfx/title_boom-91f4f23e.mp3'},
            'music': {'file': 'library/sfx/music-4cdabe20.mp3'},
        },
        'events': [['f:0', 'room_tone', 0.12, 'onset', 'S3'], ['S3', 'title_boom', 0.6, 'peak']],
        'music': {'clip': 'music'},
        'levels': {'sfx_lu': 1.5, 'music_lu': -9.5},
    },
}
(d / 'episode.json').write_text(json.dumps(episode, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

shots = f"""import React from 'react';
import {{ Hero, LOOKS, poseAt, faceAt, kf, easeOut, camT, Study, Desk, Rooftop, Foreground, ShotProps }} from '../../engine';

// Starter shots for "{slug}" ({fmt}). Each is a pure function of its own clock t (frames): draw only from t, len and f,
// never from state or Math.random (use rnd(seed, i)). Replace them with your own, one per picture in the script.
const HERO = LOOKS.pipHood;

// Life while a pose holds, so no shot goes dead: a breath, a blink every ~2.3 s, eyes that drift.
const life = (t: number, seed: number) => ({{
  y: Math.sin((t + seed) / 9) * 3,
  blink: (t + seed * 7) % 70 < 3 ? 1 : 0,
  look: Math.sin((t + seed) / 23) * 0.35,
}});

// S1: a wide of the room; the hero lifts a hand (anticipation dip, reach, overshoot, settle).
export const S1: React.FC<ShotProps> = ({{ t, len }}) => {{
  const pose = poseAt(t, [
    {{ f: 0, p: {{ x: 960, y: 712, yaw: 0.35, look: 0.4, armR: {{ a: 12, b: -6 }} }} }},
    {{ f: 10, p: {{ armR: {{ a: 6, b: -14 }} }} }},
    {{ f: 18, p: {{ armR: {{ a: 82, b: 4 }} }}, ease: easeOut }},
    {{ f: 23, p: {{ armR: {{ a: 74, b: -2 }} }} }},
    {{ f: 40, p: {{ armR: {{ a: 66, b: -10 }}, headTilt: 5, yaw: 0.2 }} }},
  ]);
  const l = life(t, 3);
  return (
    <g transform={{camT(980, 560, kf(t, [[0, {z_wide}], [len, {z_wide} * 1.06]]))}}>
      <Study t={{t + 40}} id="s1" veil={{0.28}} />
      <Hero look={{HERO}} pose={{{{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'neutral'], [20, 'happy']]), blink: Math.max(l.blink, faceAt(t, [[0, 'neutral'], [20, 'happy']]).blink) }}}} shadow={{0}} rimId="rimR" />
      <Desk x0={{560}} x1={{1360}} y={{700}} />
    </g>
  );
}};

// S2: a medium on the face with a slow push in; the expression turns through a blink.
export const S2: React.FC<ShotProps> = ({{ t, len }}) => {{
  const pose = poseAt(t, [
    {{ f: 0, p: {{ x: 960, y: 712, yaw: -0.2, look: -0.3, headTilt: 0 }} }},
    {{ f: 24, p: {{ look: 0.5, headTilt: 6 }}, ease: easeOut }},
    {{ f: 44, p: {{ look: -0.2, headTilt: -3, yaw: 0.1 }} }},
  ]);
  const l = life(t, 11);
  return (
    <g transform={{camT(960, 600, kf(t, [[0, {z_med}], [len, {z_med} * 1.12]]))}}>
      <Study t={{t + 140}} id="s2" />
      <Hero look={{HERO}} pose={{{{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'worried'], [26, 'smug']]) }}}} shadow={{0}} rimId="rimR" />
      <Foreground blur={{10}}>
        <path d="M 1180 1200 Q 1240 900 1420 860 L 1700 860 L 1700 1200 Z" fill="#140F1A" />
      </Foreground>
    </g>
  );
}};

// S3: the rooftop at dusk, the hero small against a sinking sun; he turns to it on the turn; a push in.
export const S3: React.FC<ShotProps> = ({{ t, len }}) => {{
  const pose = poseAt(t, [
    {{ f: 0, p: {{ x: 960, y: 790, scale: 0.8, yaw: 0, look: 0 }} }},
    {{ f: 18, p: {{ yaw: -0.15, armL: {{ a: 4, b: -12 }} }} }},
    {{ f: 34, p: {{ yaw: 0.55, look: 0.6, armL: {{ a: 18, b: -4 }} }}, ease: easeOut }},
    {{ f: 40, p: {{ yaw: 0.48 }} }},
  ]);
  const l = life(t, 5);
  return (
    <g transform={{camT(960, kf(t, [[0, 620], [len, 590]]), kf(t, [[0, {z_roof}], [len, {z_roof} * 1.2]]))}}>
      <Rooftop t={{t}} sunX={{960}} sunY={{kf(t, [[0, 500], [len, 590]])}} />
      <Hero look={{HERO}} pose={{{{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'neutral'], [30, 'shock']]) }}}} rimId="rimR" />
    </g>
  );
}};
"""
(d / 'shots.tsx').write_text(shots, encoding='utf-8')

index = f"""import {{ defineEpisode, Timeline }} from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import {{ S1, S2, S3 }} from './shots';

// Add each new shot to the map. A power or mood look (grade + overlay while it runs) goes in `looks`, see
// episodes/rewind/index.tsx. The format sets the frame: 16x9, 9x16, 1x1 or 4x5. Captions are plain subtitles from
// words.json (voice.py / voice_local.py write it); delete the line for a film without them.
export const {var} = defineEpisode('{ident}', {{
  timeline: timeline as Timeline,
  shots: {{ S1, S2, S3 }},
  format: '{fmt}',
  captions: {{ words }},
}});
"""
(d / 'index.tsx').write_text(index, encoding='utf-8')

fps = 30
cuts = [0, 66, 132, 210]
segs = [{'shot': s, 'a': a, 'b': b, 't0': 0, 't1': b - a, 'line': ''} for s, a, b in zip(['S1', 'S2', 'S3'], cuts, cuts[1:])]
info = [{'id': s['shot'], 'size': sh['size'], 'key': sh['key'], 'len': s['b'] - s['a'], 'first': s['a'], 'line': '', 'note': sh['note']}
        for s, sh in zip(segs, episode['shots'])]
tl = {'slug': slug, 'title': ' '.join(episode['title']), 'fps': fps, 'total': cuts[-1], 'segments': segs, 'shots': info, 'fx': [], 'audio': {}}
(d / 'timeline.json').write_text(json.dumps(tl, indent=1) + '\n', encoding='utf-8')
(d / 'words.json').write_text('[]\n', encoding='utf-8')  # placeholder until the voice step writes the real one

reg = eps / 'index.ts'
src = reg.read_text(encoding='utf-8')
src = re.sub(r'(export const EPISODES = \[)(.*?)(\];)', lambda m: m.group(1) + (m.group(2) + ', ' if m.group(2).strip() else '') + var + m.group(3), src, flags=re.S)
lines = src.split('\n')
last_import = max(i for i, l in enumerate(lines) if l.startswith('import '))
lines.insert(last_import + 1, f"import {{ {var} }} from './{slug}';")
reg.write_text('\n'.join(lines), encoding='utf-8')

print(f'Created {d} ({ident}, {fmt}) and registered it in src/episodes/index.ts.')
print('Next: fill episode.json (script, shots, edit), then voice.py / voice_local.py, plan.py, shots.tsx, stills.mjs.')
print(f'Quick check now:  npx tsc --noEmit && node <skill>/scripts/stills.mjs {slug}')

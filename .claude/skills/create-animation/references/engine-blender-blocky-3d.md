# Engine: Blender blocky 3D (Blox Studio)

```bash
git clone https://github.com/BetaVersionHQ/beta-version-blox-studio
```

Upstream: Beta Version Blox Studio, MIT for the code. The README's own quick start points at
`github.com/ezpeezee/beta-version-blox-studio`; the clone above is the URL this skill was built from.
(Unverified whether the two are the same project under two account names; prefer the one the user names.)

Contents: When to pick it · Requirements · Fetch and set up · Make a short (the run) · shots.py API ·
Places, props and things · Voice · Rules for watchable shorts · Speed · Limits · Branding and trademarks · Traps

## When to pick it

Pick it when the user wants a **vertical 9:16, 30 fps blocky-3D short** ("Roblox-style", "blox", toy-block
people) of roughly 15-40 s: code-built blocky humans acting in code-built 3D places, word-timed captions,
lip-sync, a coded music bed and sound effects. One command runs every step.

Do not pick it when:
- the story needs objects or creatures that **move and act** (a dog that runs, a robot that talks): things
  stand still, and every actor is a blocky human;
- the output must be 16:9 or square (the render is fixed at 1080x1920);
- the machine has no Blender 5.2 and no way to install it, or only a weak CPU and a tight deadline;
- the user wants a flat, drawn or SVG look (use the default engine or `engine-canvas-anidoodle.md`).

## Requirements

| | |
|---|---|
| Blender | **5.2** (README badge and SETUP). The renderer is EEVEE (`BLENDER_EEVEE`, or `BLENDER_EEVEE_NEXT` on builds that name it so) |
| Python | 3.11+, with `kit/requirements.txt` (numpy, scipy, pillow) |
| Voice | `kit/requirements-voice.txt` (Kokoro TTS + soundfile): about 2 GB with PyTorch, runs on CPU. Optional eSpeak NG improves unusual names |
| ffmpeg | on PATH (or `FFMPEG` env var) for the post step; `h264_nvenc` is used when present, else libx264 CRF 18 |
| GPU | NVIDIA renders fastest; any GPU or a CPU works, "a lot slower" |
| RAM | about **4 GB free per render process**; the kit runs at most 3 processes |
| OS | written for Windows 10/11; Linux and macOS work once the Blender path is set |

Render time (from the upstream skill): about 1 s per frame per process on an NVIDIA GPU. The 10 s test
(300 frames) takes about 3-5 minutes with an NVIDIA GPU; a 30 s short (900 frames) about 5-8 minutes on 3
processes. Give the user the estimate before the full render. CPU-only: expect many times longer (no
upstream number; measure the stills step and extrapolate).

## Fetch and set up

```bash
git clone https://github.com/BetaVersionHQ/beta-version-blox-studio
cd beta-version-blox-studio
python -m venv .venv
.venv/bin/pip install -r kit/requirements.txt -r kit/requirements-voice.txt      # Windows: .venv\Scripts\pip
```

Tell the kit where Blender is if `blender` is not on PATH: write `kit/config.json`

```json
{"blender": "/path/to/blender"}
```

or set the `BLENDER` environment variable. (The built-in fallback is the Windows install path only.)

Run the test and check it:

```bash
.venv/bin/python kit/run.py kit/projects/test10 all
ffprobe -v error -select_streams a -show_entries stream=codec_name kit/projects/test10/out/test10.mp4
```

It builds the street, two characters and five shots, speaks the lines, renders about 300 frames and writes
`kit/projects/test10/out/test10.mp4` (10 s, 1080x1920, 30 fps). Pass = the voice step printed a voice (not
`NO VOICE`) and ffprobe prints an audio codec. If there is no voice:
`.venv/bin/python -m pip install -r kit/requirements-voice.txt`, then run the test again.

Every later `python kit/run.py ...` means the venv's Python (`.venv/bin/python`, or activate the venv).
The upstream skill is meant to be copied to `~/.claude/skills/beta-version-blox-studio/`; inside this
skill you do not need it, this file replaces it.

## Make a short (the run)

1. **Script.** From a one-line idea, write 15-40 s: 4-10 short lines, one clear beat per line, a turn or
   punchline at the end. A user's own script is used word for word. Show the script and continue (wait
   only if they asked to approve it).
2. **World.** List every location the script names or implies; each gets its own place (see Places).
   The intro shot is in the story's first place, never a default street.
3. **Shots.** Copy `kit/projects/test10` to `kit/projects/<name>` and rewrite `shots.py` from scratch:
   the cast, then one shot per caption line. test10 is a storm-cloud story: delete all of its `fx`, sets
   and props. `shots.py` writes `timed.json` (the API below).
4. **Look first.**

   ```bash
   python kit/run.py kit/projects/<name>              # shots -> voice -> compile -> stills
   ```

   Open `kit/projects/<name>/stills_sheet.jpg` (one draft frame per shot, taken 40 % into the shot,
   6 per row, labelled with the shot index and caption) and check every shot: the place reads as the
   story's location, subject in frame, faces visible, nobody blocking, nothing inside a wall, every named
   object visible and not stuck in a set prop. Read the `clash frames N` line (characters overlapping,
   listed in `clash.txt`): **0 is the goal**. `compile.log` also prints `[places]` lines for furniture
   in the actors' clear zone and `MISSING anims` for animation names it does not know. Fix `shots.py`
   and rerun until clean.
5. **Render and finish.**

   ```bash
   python kit/run.py kit/projects/<name> render post  # all frames in parallel -> captions, music, SFX, mp4
   ```

   Output: `kit/projects/<name>/out/<name>.mp4` (h264, AAC 192 kb/s 48 kHz stereo; voice levelled to
   -16 LUFS, the music bed ducked under speech, master to -14 LUFS / -1 dBTP; `post.log` prints the mix
   line). Watch the start, middle and end, then give the user the path and a one-line caption for posting.

Stages (any subset, in order, e.g. `compile stills`): `shots` (runs shots.py, writes placeholder word
times) · `voice` (Kokoro reads each shot's `text`, writes `vo.wav` + `words.json`, stretches shots to fit)
· `compile` (Blender builds and keys `scene.blend`, writes `clash.txt`) · `stills` · `render` (all frames
into `frames/`) · `post` (captions, coded music, synthesized SFX, branding, encode). `all` runs the six.
`BLOX_NO_VOICE=1` skips the voice on purpose (captions and music only).

## shots.py API (it writes `timed.json`; all times in seconds)

### Top level

| Key | Meaning |
|---|---|
| `dur` | video length |
| `cast` | `{name: look}` |
| `shots` | list, back to back (`t0` of one = `t1` of the one before) |
| `music` | `[[fraction_of_video, mood], ...]`; moods in the post step: `playful`, `warm`, `triumph`, `suspense`, `dark`, `sad`, `hit`, `none` |
| `keys` | words that get a stronger caption pop |
| `places` | `{name: spec}`, the story's own places |
| `things` | `{name: parts}`, objects the catalogue lacks |
| `voice`, `voice_speed` | Kokoro voice (default `af_heart`) and speed (1.0; 1.1 a bit faster) |

### Cast look

`skin`, `shirt`, `pants`, `shoes`, `hair_color`, `cap_color`, `tie_color`, `apron_color`: RGB 0-1.
`hair`: `short`, `curly`, `spiky`, `cap`, `long`, `pigtails`, `bald`, `bun`, `grey_old`.
`height`: 1.0 adult, about 0.8 kid. `extras`: `glasses`, `collar`, `tie`, `pocket`, `apron`, `cardigan`.
`sleeves`: `short` or `long`.

### Shot

| Key | Meaning |
|---|---|
| `t0`, `t1` | start and end in the video |
| `text` | the caption line; words in brackets are neither captioned nor spoken |
| `set` | a ready place, a preset, or a name from `places` |
| `cam` | `ews` `ws` `mls` `ms` `two` `mcu` `cu` `ecu` `ots` `low` `worm` `ground` `high` `top` `pov` `ins` |
| `subject` | who the camera frames |
| `mood` | `sunny`, `storm`, `night` (light, sky, fog) |
| `move` | `creep` (slow push), `push`, `reveal_push`, `crash_in`, `drift`, `lock` |
| `side` | 1 or -1: which side of the subject the camera stands |
| `aimUp` | true frames higher (clouds above heads) |
| `flash`, `impact` | lightning flash, and a camera kick at `impact` s into the shot |
| `focus` | an anchor or prop name; with `cam='ins'` the shot is on that object (a thing is framed whole) |
| `voice` | a different Kokoro voice for this line (one per character, for dialogue) |
| `actors` | list of actors (below) |

### Actor (inside `actors`)

| Key | Meaning |
|---|---|
| `who` | a cast name |
| `at` | `[x, y]` on the set floor; the camera side is -y |
| `walkTo` | `[x, y]`: walks there during the shot, feet locked (no sliding) |
| `yaw` | degrees: 0 faces the camera side, 90 faces +x, -90 faces -x |
| `anim` | `idle` `talk` `walk` `run` `point` `shrug` `shock` `scared` `cheer` `eat` `cross_arms` `think` `sad` `angry` `wave` `sit` `facepalm` |
| `animAt` | `[[t, anim], ...]` switch at shot time t |
| `face` | `neutral` `smile` `grin` `laugh` `shock` `scared` `sad` `worried` `angry` `smug` `think` `blink` |
| `faceAt` | `[[t, face], ...]` |
| `talk` | `[t_start, t_end]` mouth moves, following `words.json`; use `[0, 99]` for the whole line |
| `look` | `[x, y]` eye direction, -1..1 |
| `fx` | `['name@t', ...]`: `drizzle`, `raincloud`, `storm`, `bigstorm` (a cloud above the head that rains), `bolt`, `smoke`, `crumbs`; `@-1` = already there when the shot starts |

Minimal pattern (test10 defines these two helpers inside its own shots.py; rewrite `S` so it takes the
set, see Traps):

```python
def A(who, at, **kw): return dict(who=who, at=at, **kw)
def S(t0, t1, text, set_, cam, subject, actors, **kw):
    return dict(t0=t0, t1=t1, text=text, set=set_, cam=cam, subject=subject,
                mood=kw.pop('mood', 'sunny'), actors=actors, **kw)

shots = [
    S(0.0, 2.2, 'This is Sam.', 'Kitchen', 'ws', 'Sam',
      [A('Sam', [-4.2, -0.4], walkTo=[-1.3, -0.4], anim='walk', face='smile', yaw=90)], move='creep'),
    S(2.2, 4.4, 'Sam never gets angry.', 'Kitchen', 'ms', 'Sam',
      [A('Sam', [-1.3, -0.4], anim='talk', face='smug', talk=[0, 99], yaw=20)], move='creep'),
]
json.dump(dict(dur=4.4, voice='am_michael', keys=['angry'], music=[[0, 'playful']],
               cast=CAST, places=PLACES, things=THINGS, shots=shots),
          open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timed.json'), 'w', encoding='utf8'), indent=1)
```

## Places, props and things

The world comes from the story; two shorts should never look the same.

- **Ready places** (full sets): `Street`, `Kitchen`, `Gym`, `MusicRow`, `TownPool`.
- **Presets** (good starting points): `Bedroom`, `Hallway`, `Classroom`, `LivingRoom`, `Store`, `Office`,
  `Bathroom`, `Park`, `Backyard`, `Playground`. Change colours and props even on a preset so it fits.
- **Your own place**: any name under top-level `places`. Only places the shots use are built.

Place spec keys: `kind` (`room` default, or `outdoor`) · `wall`, `lower` (hex) · `floor` (`wood`, `tiles`,
`carpet`, `concrete`, `checker`) + `floor_color` · `windows` (back-wall x positions) and `side_window` ·
`light` (`warm` lamps, `panel` ceiling panels) · `ground` (outdoor: `grass`, `pavers`, `asphalt`, `sand`,
`dirt`) · `backdrop` (`houses`, `trees`, `city`, `fence`, `none`) · `props` (`[type, x, y, yaw]` or
`[type, x, y, yaw, {options}]`) · `base` (build a ready place or preset and add these props to it).

```python
PLACES = {
  'DoorHall': dict(wall='#6a4a7a', lower='#2f2a3a', floor='carpet', floor_color='#8a2f3a', light='warm', props=[
      ['door', -9, 7.7, 0, {'open': True, 'beyond': '#ffcf8a'}],
      ['door',  3, 7.7, 0, {'open': True, 'beyond': '#9cc8f0', 'name': 'blue_door'}]]),
  'Beach': dict(kind='outdoor', ground='sand', backdrop='none', props=[['umbrella', 9, 4, 0], ['rock', -10, 6, 0]]),
  'LaunchStreet': dict(base='Street', props=[['rocket', 11, 6, 0]]),
}
```

**Floor plan.** Camera on the -y side, back wall at y 8, side walls at x -14 / 14. Actors stand in the
clear zone `|x| < 7, -4 < y < 3`; furniture goes along the back wall (y 4..7.5) and side walls
(|x| 9..13). Mark a prop the actors use (a table they stand at) with `{'in_clear': True}`. Prop yaw 0
faces the camera.

**Prop catalogue** (options in brackets): bed (color, bunk), bunk_bed, nightstand (lamp), desk (computer,
color), office_chair, chair, wardrobe (color), bookshelf (w, h), shelves, sofa (color, w), armchair
(color), coffee_table, table (w, d, color), tv (w), floor_lamp, lamp, rug (color, w, d), poster (color or
brand P1/P2/P3/AD, w, z), picture (color, w, z), clock (z), mirror (w, z), door (color, open, beyond,
sign), school_desk, whiteboard / chalkboard (w, board, z), lockers (n, color), counter (w, register,
color), store_shelf (w, h), cooler (w), fridge, stove, sink_unit, toilet, bathtub, plant (h), tree (s),
bush (s), rock (s), fence (w, color), swing, slide, house (color, roof, w), bench, car, lamp_post,
trash_can, wheelie_bin, hydrant, box, crate, bleachers (w, rows), hoop, umbrella (color). `name` on any
prop sets its anchor for `focus`. Built-in anchors: `Gym` bleachers, hoop, court; `MusicRow` shop, door,
window; `TownPool` pool, ladder, board, lifeguard.

**Things.** Anything the script names that the catalogue lacks is built under `things` from 3-12 chunky
parts, bright flat colours, no fine detail (a dog is a box body, a box head and four tubes). Parts:
`['block', colour, [w, d, h], [x, y, z]]`, `['tube', colour, r, h, [x, y, z]]` (upright; `{'axis': 'X'}`
or `'Y'` lays it down), `['cone', colour, r, h, [x, y, z]]` (`{'r2': r}` cut cone, `{'flip': True}` point
down), `['ball', colour, r, [x, y, z]]` (`{'scale': [1, 1, 0.6]}`). Units are studs; floor z 0; front faces
-y; a person is about 5 tall. Part options: `glow` 0-5, `metal`, `tilt` `[rx, ry, rz]`, `main` (recoloured
by the prop's `color`). A thing placed as a prop takes `s` (scale), `color`, `name`, `in_clear`. Give the
line that names it its own insert: `cam='ins', focus='<thing>'`.

```python
THINGS = {'rocket': [['tube', '#e8e8e8', 1.2, 7.0, [0, 0, 4.0]], ['cone', '#d0392b', 1.2, 2.4, [0, 0, 8.7]],
                     ['cone', '#ffb02e', 0.9, 1.2, [0, 0, 0.1], {'flip': True, 'glow': 4}]]}
```

## Voice

- **Kokoro (default).** The `voice` step speaks each shot's `text`, writes `vo.wav` (24 kHz mono) and
  `words.json` (`[[word, start, end], ...]`), and lengthens any shot shorter than its line (plus 0.08 s
  lead and 0.25 s tail), moving later shots along. So shot times in `shots.py` can be rough. Lines are
  cached per text+voice+speed in `<project>/voice/`. Voices: American `af_heart` `af_bella` `af_nicole`
  `am_michael` `am_fenrir` `am_puck`; British `bf_emma` `bf_isabella` `bm_george` `bm_fable`
  (full list: the Kokoro-82M model card). English only.
- **Own recording (any language).** Put `vo.wav` and `words.json` (`[[word, start_s, end_s], ...]`, e.g.
  from faster-whisper word timestamps) in the project folder; the voice step keeps them. Shots are then
  **not** re-timed: set `t0`/`t1` to the recording yourself.
- Never ship a short without a voice unless the user asked for that: `NO VOICE` in the log is a failure.

## Rules for watchable shorts

- **Cut every 1-2.5 s.** Vary the camera: `ews` to open, `mcu`/`cu` for lines, `two` for exchanges, `ws`
  for payoffs.
- **Keep actors 2.5+ apart**; `walkTo` for entrances; face the camera side (`yaw` -60..60) when talking;
  `talk=[0, 99]` on the speaker.
- **Act reactions** with `faceAt` / `animAt` inside the shot (a shock at 0.55 s, a point at 0.3 s).
- **Everything the script names is on screen**: a prop, a preset prop, or a thing with its own insert.
- **fx only when the story has that moment** (bad luck, a shock, a burn). Never by default, never in a
  story that does not mention it.
- **Story choices live in `shots.py`.** Do not edit `kit/blox/` for one video.

## Speed

`run.py` picks the process count as `max(1, min(3, (free_GB - 2) // 4, cpu_count // 2))`. The stills step
renders only one frame per shot, so it is the cheap place to iterate; the full render is the expensive one.

## Limits (upstream, current at the time of writing)

- **Things don't move.** Story objects are blocky models that stand still; anything that has to act is a
  blocky person (a creature is a cast member with a costume).
- **People only**: no animals, creatures or robots as actors.
- **Small fx set**: rain cloud, storm, lightning, smoke, crumbs.
- **No automatic overlap check for added objects**: a thing dropped into a ready place can land inside one
  of its props. Look at `stills_sheet.jpg` for it.
- **English voices** only from Kokoro; bring a recording for other languages.
- **Fixed format**: 1080x1920, 30 fps.

## Branding and trademarks

- The post step stamps **Beta Version branding** on every video: a wordmark watermark, a corner mark, a
  0.6 s end card ("made with Beta Version Blox Studio") and file metadata (title, artist, copyright
  "Beta Version"). Some ready places hang brand posters (`poster` with `brand` P1/P2/P3/AD).
- The MIT licence covers the code, **not** the Beta Version name, wordmark or mark (NOTICE.md). The
  upstream skill asks that its branding not be removed or covered. Tell the user their video will carry
  it; do not strip it on your own initiative. If they need an unbranded deliverable, explain that this means
  changing the kit's post step against the upstream request, and let them decide.
- Never present the video as made, endorsed or published by Beta Version.
- **"Roblox" is a trademark of Roblox Corporation.** The kit is not affiliated with Roblox; its figures are
  original code-built blocky people. Describe output as "blocky 3D", not as Roblox content; no Roblox
  logos, UI or characters in places, things or captions.
- Textures are Poly Haven CC0; the caption font is Lilita One (SIL OFL 1.1); every SFX is synthesized.

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| `TypeError: ... multiple values for keyword argument 'set'` | test10's `S()` hard-codes `set='Street'`; passing `set=` collides | rewrite `S` to take the set as an argument (pattern above) |
| Old storm cloud or lightning in a new story | test10's `fx`, `flash`, `impact` were kept | rewrite shots.py from scratch; delete every fx the story does not have |
| `Blender not found` | not on PATH, no config | `kit/config.json {"blender": "..."}` or `BLENDER=...` |
| Full render uses one process on Linux/macOS | free-RAM probe is a Windows call; elsewhere it assumes 8 GB, which allows one process | expected; if the machine has the RAM, `python kit/blox/render_par.py kit/projects/<name> 3` with `BLENDER` set renders with 3 (needs a compiled `scene.blend`) |
| `NO VOICE` / mp4 has no audio stream | Kokoro failed to install into the kit's Python | `<kit python> -m pip install -r kit/requirements-voice.txt`, rerun from `voice` |
| `clash frames` > 0 | two actors overlap, or an actor stands in a set solid | move actors 2.5+ apart, keep them in the clear zone, check `walkTo` paths cross nobody |
| `[places]` line in compile.log | furniture inside the actors' clear zone | move it to the walls, or mark `{'in_clear': True}` if actors use it |
| `MISSING anims [...]` in compile.log | an `anim` name not in the list | use one of the 17 anims |
| A named object is missing or buried in a prop | not placed, or placed inside a ready place's furniture | add it as prop/thing, check stills; there is no automatic overlap check for things |
| Your recording was replaced by Kokoro | `.voice_kokoro` from an earlier Kokoro run marks `vo.wav` as generated | delete `vo.wav`, `words.json` and `.voice_kokoro`, then add your files |
| Captions drift from your own recording | own recordings do not re-time shots | set shot `t0`/`t1` from the recording's word times |
| Edits to shots.py not in the render | ran `compile`/`render` alone, `timed.json` is stale | rerun from `shots` (the default command does) |
| Mouth still while the line plays | no `talk` on the speaker | `talk=[0, 99]` |
| Faces unreadable while talking | actor turned away | `yaw` within -60..60 for speakers |
| Render far slower than estimated | CPU or non-NVIDIA GPU | measure the stills step, tell the user the real estimate before `render` |

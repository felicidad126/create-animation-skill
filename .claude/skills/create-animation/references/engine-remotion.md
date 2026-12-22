# Engine: the bundled Remotion + SVG studio (default)

The default engine. Every frame is SVG you write in React, rendered by Remotion; the voice can come from ElevenLabs
or, for free, from any recording or TTS file timed by whisper. Native look: dusk-lit stick figures in perspective
rooms with motivated light (see `styles-catalog.md`), but the kit draws any flat-vector world you build with it.
Derived from the MIT-licensed What-If animation studio, extended here with 9:16 / 1:1 / 4:5 formats, plain
subtitles, offline fonts, a free voice path, file-based sound effects and an episode scaffold.

Contents: 1 Setup · 2 Pipeline at a glance · 3 episode.json · 4 Writing shots · 5 The kit · 6 Formats and captions ·
7 Voice paths · 8 Sound · 9 Checks and render · 10 Extending the kit · 11 Traps

`<skill>` below is the `create-animation` folder; `<engine>` is `<skill>/engines/remotion-studio`.

## 1. Setup (once per machine or project)

Needs Node 18+, ffmpeg + ffprobe on PATH, Python 3.9+ with `numpy` and `Pillow`. Optional: an `ELEVENLABS_API_KEY`
(env var or a `.env` above the studio; read by name, never printed), `pip install faster-whisper` for the free voice
path.

```bash
cp -r <engine>/studio ./animation-studio && cd animation-studio && npm install
```

Run every script from inside that studio folder: `python <engine>/scripts/<name>.py <slug>`.

**Browser.** Remotion downloads its own headless Chrome on the first render. On a machine that already has one (a
Playwright Chromium, a locked-down network), point at it instead:

```bash
export REMOTION_BROWSER_EXECUTABLE=/path/to/chrome-headless-shell   # read by remotion.config.ts and stills.mjs
```

Fonts ship in `public/fonts/` (OFL), so renders need no network. To update an existing studio to a newer engine, copy
`<engine>/studio/src/engine` over its `src/engine`.

## 2. Pipeline at a glance

| Step | Command | You look at |
|---|---|---|
| 0 Scaffold | `python <engine>/scripts/new_episode.py <slug> --format 9x16 --lang id` | `src/episodes/<slug>/` exists, `npx tsc --noEmit` passes |
| 1 Script | edit `episode.json` (`script`, `science`); `python3 <skill>/scripts/slopcheck.py src/episodes/<slug>` | read it aloud at pace; 15-25 s ≈ 45-65 words; no FAIL from the slop check before any voice |
| 2 Voice | `python <engine>/scripts/voice.py <slug>` (ElevenLabs) or `voice_local.py <slug> --audio file` / `--estimate` | printed length and word times |
| 3 Shot list | edit `shots`, `edit`, `fx`; `python <engine>/scripts/plan.py <slug>` | pace warnings, `out/<slug>/shotlist.md` |
| 4 Storyboard | write `shots.tsx`; `npx tsc --noEmit`; `node <engine>/scripts/stills.mjs <slug>`; `python <engine>/scripts/board.py <slug>` | `out/<slug>/storyboard.jpg` and every still at full size |
| 5 Self-check | fix, `stills.mjs <slug> S3 S7`, rebuild the board | storyboard checklist (`quality-gates.md`) |
| 6 Animate | keys, faces, camera, fx; `master.py <slug>` for a draft; `motiongrid.py <slug> S2 S5` | motion grids read like a flipbook |
| 7 Sound | `sound` in `episode.json`; `sfx.py <slug> --dry`, `sfx.py <slug>`, `mixcheck.py <slug>` | flags where effects or music crowd a word |
| 8 Master | `python <engine>/scripts/master.py <slug>` | `out/<slug>/<slug>-final.mp4`, `<slug>.srt`, `report.json` (length, LUFS, pace, credits) |

Timings measured on a 4-core cloud container: a storyboard still ≈ 2 s, a 6.5 s 9:16 film ≈ 90 s to render, a 23 s
16:9 episode ≈ 2.5 min. SVG filters over whole sets (an `feColorMatrix` grade on every frame) roughly triple that: a
14.8 s 9:16 film with a full-frame grade took 336 s. Prefer a look's CSS `grade` (applied once to the frame) over SVG
filters inside shots. Iterate on stills; render video only once the board passes.

## 3. episode.json (everything you write lives here)

```jsonc
{
 "id": "LostKeys",                 // PascalCase: the composition name (new_episode.py derives it from the slug)
 "slug": "lost-keys",
 "lang": "id",                     // whisper's language for voice_local.py
 "format": "9x16",                 // informational; the format that renders is the one in index.tsx
 "topic": "Bagaimana kalau ...?",
 "title": ["LINE ONE", "LINE TWO?"],
 "script": [{"beat": "1 hook", "text": "..."}],          // one entry per beat; the voice reads them joined
 "science": [{"claim": "...", "working": "...", "source": "https://..."}],   // every number in the script
 "slop_ok": {"<text or category>": "<why>"},   // optional: a slopcheck.py finding kept on purpose, with its reason
 "voice": {"id": "<elevenlabs voice id>", "model": "eleven_multilingual_v2", "settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": true}},
 "gaps": {"word": 0.12, "comma": 0.2, "sentence": 0.3, "question": 0.45, "pairs": {"desk|Rewind": 0.2}},  // max pause kept, seconds
 "shots": [{"id": "S1", "size": "wide", "set": "study", "key": 14, "note": "what we see"}],   // key: frame of the shot's own clock shown on the board
 "edit": [{"shot": "S1", "at": "f:0"}, {"shot": "S2", "at": "cookie"}, {"shot": "S2", "at": "+18", "reverse": true, "look": "rewind"}],
 "end": "f:560",                   // optional; default: last word + "tail" (0.9 s)
 "fx": [{"at": "S3+2", "kind": "flash", "color": "#FFFFFF"}, {"at": "S3+2", "kind": "shake", "len": 8, "amp": 14}],
 "sound": { "clips": {}, "events": [], "repeats": [], "music": {}, "levels": {} }   // section 8
}
```

**Cue forms** (edit `at`, fx `at`, sound events): `f:123` frame · `s:4.2` seconds · `word` (its first occurrence
after the previous cut; a word cut lands `lead` = 2 frames before the word) · `word#2` · `word+3` · `+18` frames
after the previous cut · `S3+2` frames after shot S3's first segment starts (`S3#2+2` its second segment). Cue words
can't contain `-` or `+`: cue the next word or use `s:`/`f:`.

**Edit entry options:** `reverse: true` plays the shot's clock backwards (from where it was last seen, or `from`, to
`to`, default 0); `from` sets the clock at the cut; `look` applies a named look (grade + overlay) while it runs.
Segments let you cut back to a shot, hold it, or rewind it: the shot is a pure function of its clock.

## 4. Writing shots (`shots.tsx`)

```tsx
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 900, y: 712, yaw: 0.45, look: 0.6, armR: { a: 14, b: -6 } } },
    { f: 3, p: { armR: { a: 8, b: -14 } } },                 // anticipation: a small move the other way
    { f: 9, p: { armR: { a: 70, b: 0 } }, ease: easeOut },   // the reach
    { f: 12, p: { armR: { a: 62, b: -4 } } },                // overshoot, then settle
  ]);
  const face = faceAt(t, [[0, 'neutral'], [8, 'smug']]);    // faces swap through a blink, never morph
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 960]]), 580, kf(t, [[0, 1.75], [len, 1.9]]))}>
      <Study t={t + 80} id="s4" />                            {/* offset t so dust and sways don't restart at the cut */}
      <Hero look={LOOKS.pipHood} pose={{ ...pose, ...face }} rimId="rimR" shadow={0} />
      <Desk x0={520} x1={1300} y={700} />
      <Foreground blur={10}>{/* a dark shape near camera for depth */}</Foreground>
    </g>
  );
};
```

- `t` = the shot's own clock (frames), `len` = how long it runs, `f` = global frame. Draw only from these: no state,
  no `Math.random` (use `rnd(seed, i)`), so the engine can reverse or hold any shot.
- Draw order is depth: set → things behind the character → character → things in front → `Foreground`.
- The world is 1920 × 1080 units. Camera `camT(cx, cy, zoom)` centres world point (cx, cy): wides 0.75-1.1, mediums
  1.6-2, close-ups 3-4.5 (in 9:16 use 1.8 and up, section 6). Move it with `kf`; shake inside a shot with
  `shake(t, from)`.
- Helpers (`anim.ts`): `clamp`, `lerp`, `kf(t, [[frame, value]...], ease)`, `easeInOut` (default), `easeOut`,
  `easeIn`, `backOut` (overshoot), `settle(t, amp)` (a decaying wobble), `rnd(seed, i)`.
- `index.tsx` holds `defineEpisode(id, { timeline, shots, looks, format, captions, grain, vignette, bg })` and is
  registered in `src/episodes/index.ts` (new_episode.py does both).
- A **look** is a visual state while segments with that look run: `{ grade: (lv) => cssFilter, jitter, Overlay:
  ({ f, lv, p, n }) => svg, fade }`; `p` runs 0→1 through the run, `n` counts runs; it eases on and off over `fade`
  frames (default 2; `0` = fully on from its first frame, for a line of hook text that must already be up on frame 0).
  Example: `episodes/rewind/index.tsx`. The overlay draws in the frame's own pixels offset into the world's viewBox:
  in 9:16, frame pixel (x, y) is (420 + x, -420 + y).
- `fx` from episode.json: `flash` (one frame, then 35 % the next) and `shake` (`len`, `amp`).

## 5. The kit (import everything from `'../../engine'`)

**Cast (`rig.tsx`).** One rig, a costume per character in `LOOKS`: `pip`, `pipHood` (the default hero: dark pullover
hoodie with a kangaroo pocket and ribbed hem, a mustard-lined hood that frames the face, mustard drawstrings, a
side-swept fringe under the hood, slate trousers, teal sneakers), `pipInk` (dark head), `mo` (friend: curls, olive
jacket, headphones), `sis` (little sister, draw at ~0.7 scale), `mom`, `suit`. Every character shares one outline
weight (`INK`, 7 at scale 1), catchlights in dark eyes, sneakers with a sole and, where the look sets `cheek`, soft
cheeks. What is on the clothes (pocket, hem, zip, tie, drawstrings, the hood's opening) turns with `yaw` around an
oval body, so in profile Pip shows the side of his hood and hoodie, not their front; the suit's lapels, buttons,
pockets, white cuffs and combed hair turn the same way. Optional `Look` roles: `pants` (legs, when they differ from the sleeves), `sole`, `cheek`, `lining` (hood
looks). Cast sheet: `npx remotion still src/index.ts Cast out/cast.png`; Pip's model sheet (turnaround, close-up,
every expression): `npx remotion still src/index.ts PipSheet out/pip.png` (`--props='{"look":"pip"}'` for another
look).

`<Hero look pose rimId shadow />` (alias `Actor`). Pose fields:

| Field | What |
|---|---|
| `x, y, scale` | hip point in world units; feet are `LEG_LEN * scale` below |
| `yaw` | -1 profile left, 0 front, 1 profile right (body narrows, face slides) |
| `facing` | 1 / -1: which way legs swing forward |
| `tilt`, `spin`, `headTilt` | lean at the hips, whole-body rotation about the chest, head tilt |
| `armL, armR, legL, legR` | `{ a, b }`: upper segment angle from straight down, bend of the lower segment (degrees) |
| `handL, handR` | `'open'` (mitten + thumb) or `'point'` |
| `expr` | neutral, happy, smug, shock, worried, oops, cool, dizzy, tired |
| `blink, look, glasses` | 0..1 lids, -1..1 eye direction, 0..1 shades dropping on |
| `squash` | + squash (landing), - stretch (jump), about the feet |
| `sway` | how far loose things (drawstrings, bunches) swing |
| `glint`, `glintColor` | eyes light up (set after `poseAt`, not interpolated) |

Helpers: `poseAt(t, keys)` (eased keys, values carry forward), `faceAt(t, [[f, expr]...])`, `walkPose(x, phase,
ground, scale, extra, facing)` (phase ≈ 0.6/frame; `ground` a number or a function like `hipGround`), `joints(pose)`
and `toWorld(pose, point)` (where a hand is, to attach a prop), `reachAngle(pose, target)`.

**Props (`props.tsx`).** `Cat` (moods sleep/alert/peek), `Mug` (steam), `Cookie`, `CookieTop`, `CookieStack`,
`Plate`, `PlateTop`, `Paper` (`done`, `fill`), `PaperStack`, `AlarmClock` (`text`), `WallCalendar` (`crossed`,
`drawing`), `OpenBook` (`turn`), `BookFlat`, `BookTower`, `LaptopBack`, `PizzaSlice` (`bite`, `drip`), `PizzaBox`
(`lid`), `Phone` (`on`, `caller`, `buzz`), `PaperBall`. New props: flat fills, a darker shade away from the light, a
warm rim on the lit edge, a contact shadow. Inserts: `Tabletop` (`furnish.tsx`) fills the frame with a surface from
above; bring the arm in from the side where the character stands in neighbouring shots.

**Sets (`sets/*.tsx`, each takes the shot clock `t` and a unique `id`).**

| Set | Notes |
|---|---|
| `Study` | room with window (sun at 1085, 596), bookcase, door; `night`, `shelf` (0..1 empties the bookcase), `veil`; `Desk x0 x1 y` (proof clip: 560, 1360, 700; hero hips at 960, 712) |
| `Stairwell` | side-on, 7 steps of 150 × 70 from a landing at y 420; `stepTop(x)`, `hipGround(x)`; `Banister` is the near layer; walk at scale 0.9 |
| `Classroom` | board 426-1054 × 196-524, desks with `Kid`s from behind; `SchoolDesk x`; props `board`, `solved`, `wrong`, `laugh` |
| `Rooftop` | parapet y 790, feet ~820; sun at (`sunX`, `sunY`), optional `clock`/`spin`/`crack`; `red`, `lightsOut`, `blackout`, `cityLit` (~2.5 for a visible blackout), `low` |
| `Kitchen` | room kit; counter, sink under the window, hob, fridge; characters behind `KitchenIsland` at `stand(KITCHEN, u, 0.4)`; `islandTop(u, d)` |
| `Bedroom` | night; bed (`duvet={false}`, then character at `bedSit(u)`, then `BedDuvet`), nightstand lamp, clock, calendar, moonlit window |
| `Schematic` | dark blueprint ground for the science beat: `DrawOn`, `Arrow`, `SchLabel`, `CountUp`, `PlantIcon` |

**Room kit (`room.tsx`, `furnish.tsx`), in order:** `makeRoom(vp, {x0,x1,y0,y1}, depth 3.2-3.5)` → `R.P(u, v, w)`
points (u across, v down, w toward camera) → `<RoomShell>` → light sources `<BackWindow>`, `<Pendant>`,
`<WallLight>` → furniture `<Box r u v w front top side rim />` + `<FloorShadow>` → dressing (`FloorPlant`,
`WallFrame`, `WallClock`) → `<LightVeil lights={[[x, y, r]...]} o={0.42} />` with a hole per light, `Glow` on top,
`Dust` in the brightest beam → characters at `stand(R, u, w)`.

**Light and atmosphere (`light.tsx`, `kit.tsx`).** `Glow` (warm/cool/red), `Cone`, `LightVeil`, `Dust`,
`WallTexture`, `SkyView` (`night`), `DuskSky`, `Sun`, `Rays`, `Haze`, `Bokeh`, `Shaft`, `Skyline`, `Foreground`
(blur 3/6/10/16), `NightSky`, `Moon`, `Stars`; character rim filters `rimR`, `rimL`, `rimRed`, `rimBlue`, `rimBlueL`.

**UI marks (`ui.tsx`)** exist for the What-If genre (`TitleCard`, `HudChip`, `Dial`, `Gauge`, `Tag`, `Marquee`,
`PasteIn`, `Toast`, `FloatLabel`, `FocusRings`, `DizzyStars`, `Sparkle`, `TapeLines`). Use them only where the
story's own device needs one (a power's HUD while it runs, a title over the premise wide). The text rule in
`visual-grammar.md` wins: no fact cards, floating labels or chips explaining what the picture should act out.

## 6. Formats and captions

`format` in `defineEpisode`: `'16x9'` (1920 × 1080, default), `'9x16'` (1080 × 1920), `'1x1'` (1080 × 1080), `'4x5'`
(1080 × 1350). The world stays 1920 × 1080 centred on (960, 540); the format is only the camera's window.
- 9:16 and 4:5: the sets were drawn for 16:9, so frame every shot at zoom ≥ 1.8 (mediums, close-ups, tight wides):
  below that the top and bottom of the frame show past the set. Keep the subject in the middle 60 % of the width.
- Overlays authored at 16:9 positions (a look's HUD at x 1820) fall outside a tall frame: position them from the
  centre.

**Captions.** `captions: { words }` in `defineEpisode` (import `./words.json`) draws plain subtitles: one line, white
with a dark outline, no highlight, changing with the words (chunks break at sentence ends, at commas past half a line,
or at `maxChars`: 28 wide, 20 tall, about 2-4 words; a sentence that would leave a line up under 0.7 s, end on an
orphan of one or two short words, or say a number across two lines ("tiga / ratus sehari") is re-broken into even
lines that prefer its commas, avoid ending on a number word and avoid splitting a number or a capitalised name
("Biznet / Gio"), so "seratus persen" and "jam enam empat lima" stay on one line; `"br": true` on a word in words.json ends the line
there by hand). Defaults put the line at 86 % of the height in
16:9 and 74 % in tall frames (above the Shorts/Reels/TikTok UI). Options: `maxChars`, `y`, `size`, `lead` (frames
early, default 2), `tail`, `linger` (take a line down this many seconds after its last word across a long pause),
`halo` (0..1, a soft dark glow for pale backgrounds), `color`, `outline`, `upper`. `master.py` writes the `.srt` with
the same chunks. Check on stills that no caption covers a face; move `y` for that shot range if it does.

## 7. Voice paths

| Path | Command | Cost | Notes |
|---|---|---|---|
| ElevenLabs | `voice.py <slug>` | ~0.2 credits/char (a 356-char take cost 78) | character timestamps; cached by a hash of text + voice, so re-running to retune `gaps` is free; logs credits to `out/<slug>/costs.json` |
| Own recording / any TTS file | `voice_local.py <slug> --audio narration.wav --lang id` | free | faster-whisper (with VAD) times each word; the script's text is matched to what was heard character by character (so "kopi" + "mu" still finds "kopimu"), word starts snap to where the sound actually begins, unheard words (a number heard as a digit) start where speech resumes after the pause; then the same pause tightening. `out/<slug>/heard.json` keeps what whisper heard, for the hear-it-back check |
| Google Cloud TTS, Chirp 3 HD | `voice_cloud.py <slug> [--voice id-ID-Chirp3-HD-Charon] [--rate 1.0]`; `--list` / `--samples` to choose by ear | free up to 1 M characters a month (billing enabled), commercial use allowed | natural Indonesian (and ~30 other languages); key `GOOGLE_TTS_API_KEY` or a network secret (header `X-Goog-Api-Key`); cached by hash; then runs `voice_local.py` on the take automatically |
| No voice yet | `voice_local.py <slug> --estimate [--wps 2.6]` | free | estimated word times so `plan.py` can cut on words; silent film or animatic |

**Pace.** `"pace": "genre"` keeps the clipped What-If / Shorts pauses (word 0.12, comma 0.2, sentence 0.3, question
0.45 s); `"pace": "story"` keeps calmer ones (0.15, 0.3, 0.55, 0.7 s) for narrated stories. `new_episode.py` picks
`story` for any language but English, because Indonesian sentences cut to the English genre pace sound rushed.
`gaps` overrides single values or word pairs.

The real-voice paths write `public/<slug>/voice.wav` (pauses cut to `gaps`), `src/episodes/<slug>/words.json`,
`out/<slug>/words_raw.json`. Check the printed length (15-25 s for the What-If shape) and the match count (under 70 %
means wrong file or language). Measured: whisper `base` on the bundled English rewind narration matched 52/53 words,
0.085 s mean difference from ElevenLabs' own alignment; whisper `small` on an Indonesian TTS take matched 20/21 and put
every sentence start within 0.04 s of the real onset (ffmpeg `silencedetect`). Use `--model small` (or larger) for
non-English or accented narration, and compare `heard.json` with the script for dropped words.

## 8. Sound (`sound` in episode.json, then `sfx.py`)

```jsonc
"sound": {
  "clips": {
    "shatter": ["a ceramic mug smashing on a wooden floor, shards scattering", 1.3],   // generated (ElevenLabs), cached in library/sfx/
    "step": {"file": "library/sfx/step-60144e17.mp3"}                                  // any file you have: free
  },
  "events": [["f:46", "shatter", 0.95, "onset", "f:52"], ["S3+2", "step", 0.4]],   // [cue, clip, gain, align onset|peak, until]
  "repeats": [{"at": "f:505", "clip": "bulb_pop", "n": 15, "every": 2, "gain": [0.16, 0.28], "pitch": [0.85, 1.18]}],
  "beds": [["f:0", "room_tone", 0.6, "S5"], ["S5", "roof_wind", 0.5]],   // ambience: rides in the music stem, see below
  "music": {"clip": "music", "until": "f:485", "reverse_looks": ["rewind"]},
  "levels": {"sfx_lu": 1.5, "music_lu": -9.5}      // each stem's loudness against the voice
}
```

`library/sfx/` ships ~40 clips (room tone, roof wind, whooshes, steps, pops, ding, buzzer, laugh, shatter, rewind,
title boom, drone hit, a cartoon music bed...). `sfx.py <slug> --dry` lists what would be generated; with every clip a
`file`, no key is needed. Without narration, levels are set against a nominal -20 LUFS voice. Put long ambience
(room tone, wind, rain, drones) in `beds`, never in `events`: the effects stem is levelled as a whole, so a sustained
bed placed as an event dominates it and pushes every hit up (one test run ended +9.9 dB over the voice). Beds mix into
the music stem and follow `music_lu`; a film with beds and no music still gets that stem. Then
`mixcheck.py <slug> [--margin 3]` lists moments where effects or music come within 3 dB of a spoken word (0.4 s
windows; check a flag on a word's last syllable in finer windows before moving anything). Placement rules and levels:
`sound-and-music.md`.

## 9. Checks and render

- `npx tsc --noEmit` after every edit to TSX.
- `python3 <skill>/scripts/slopcheck.py src/episodes/<slug>` after the script, after the sound plan and before
  mastering: the anti-slop tells in the script, title, shot notes, sound plan and `shots.tsx` (`anti-slop.md` 9).
  Allow a deliberate one in `episode.json` as `"slop_ok": {"<text>": "<why>"}`.
- `node <engine>/scripts/stills.mjs <slug> [S3 S7] [--scale 0.5]` → `out/<slug>/board/<shot>.png`;
  `--frames 120 240` renders moments of the main composition to `out/<slug>/frames/`.
- `python <engine>/scripts/board.py <slug> [--cols N]` → `storyboard.jpg` (cells follow the stills' shape).
- `python <engine>/scripts/motiongrid.py <slug> [S3 S5] [--step 2] [--range 120:180]` → `out/<slug>/motion/*.jpg`,
  numbered frames from the draft render, read like a flipbook.
- `python <engine>/scripts/master.py <slug> [--skip-render] [--concurrency N]` (N ≤ CPU cores) → renders `<slug>-raw.mp4`, two-pass
  loudnorm to -14 LUFS / -1.5 dBTP (video copied untouched) → `<slug>-final.mp4` + `report.json` (seconds, LUFS,
  true peak, cuts per minute, credits) + `<slug>.srt` (same chunks as the on-screen captions, for platform upload). For a -16 LUFS target, edit `I` at the top of the script.
- Preview interactively: `npm run studio` (port 3430). Shots are computed from the timeline, so retime in
  `episode.json` + `plan.py`, not by dragging.

## 10. Extending the kit

- **A set:** build it with the room kit in `src/engine/sets/<name>.tsx`, export it from `engine/index.ts`, note its
  coordinates, and copy it back into `<engine>/studio/src/engine/sets/` so the next film has it.
- **A character:** a new `Look` in `LOOKS` (colours + an `extra` piece drawn in `Hero`), checked on the cast sheet for
  contrast on dark sets and for resemblance to any famous character (change it if it drifts toward one). Changing how
  the rig draws (not its joints: `HEAD`, the limb lengths and `joints()` stay fixed so props and poses in old episodes
  still land) means re-rendering `Cast`, `PipSheet` and both example boards, and comparing them with the old ones.
- **A look:** in the episode's `index.tsx`; move it to `ui.tsx` once a second episode wants it.
- **A prop:** in `props.tsx`, drawn in the same style (flat fill, shade, rim, contact shadow).
- **A different art style** (not dusk stick figures): keep the engine (episode, timeline, captions, scripts) and write
  your own sets and characters as SVG components; the rules in `visual-grammar.md` and `styles-catalog.md` apply.

## 11. Traps

**Drawing**
- Dark limbs vanish on dark sets → light limbs with a dark outline, or a dark body that catches a rim light with the
  head the brightest thing.
- Floating furniture → legs and an ellipse of contact shadow on everything that stands.
- `LightVeil` too strong → ~0.28 in a wide that must show the floor, 0.42-0.5 elsewhere; a hole the size of the wall
  flattens the room: keep each hole the size of its pool of light.
- Something as bright as the face (a pale fridge) competes with it → props a step darker than the character.
- A raised or pointing hand lost behind the head/hood → use the arm on the side he faces (`armL` with `yaw < 0`,
  `armR` with `yaw > 0`). Turned, that arm is the far one: the rig draws its root behind the chest, but the arm
  reaches into the open space in front of him, clear of the hood; the other arm hangs over the body's side.
- A hand can't touch the head (the head draws after the arms) → in close-ups leave the rig's arms down and draw the
  arm after the character (sleeve path + mitten), as the copy-paste inserts do.
- Props near a hand read as the hand → clear space round hands; an arm entering an insert is big (sleeve 100-130 wide,
  mitten ×4.5-5).
- Front-on sitting reads as standing → seat characters in profile (thigh `a` ≈ 80, shin `b` ≈ -80).
- Over-the-shoulder with a small foreground figure reads as a mistake → about a third of the frame, dark, `blur 16`.
- Duplicate SVG ids → every set takes an `id`; unique per shot, and per copy if a set renders twice in a frame.
- A grade on a whole shot clips → filter the outer group with `filterUnits="userSpaceOnUse"` and a full-frame region.
- A colour grade lifts black → draw true black outside the graded group.
- Counted things contradict the story (nine crossed days on night one) → set counts per shot.
- Focus rings and other UI drawn in world units scale with the camera → wrap them in a counter-scale.
- A lamp in front of the face → `Desk` draws its lamp by default; pass `lamp={false}` when the hero stands behind it.
- Three hands in a close-up (the rig's two plus the arm you drew) → pose the rig's arms down and out of frame, or
  frame the close-up so they fall outside it, before adding the drawn arm.
- A blink you keyed doesn't show → closed-eye expressions (`happy`) already hide the eyes; key the blink on an
  open-eyed face.
- A 16:9 set layout overflows a 9:16 frame → at zoom 1.8 a tall frame shows only about 600 world units across;
  compress the staging (characters and props within ±300 of the camera's x) rather than zooming out.

**Motion**
- A reversed or held segment draws something different → everything derives from `t`; no `Math.random`, no state.
- Faces morphing → `faceAt` keys (they swap through a blink).
- Hips jump step by step on stairs → `hipGround`, not `stepTop`.
- A caught prop slides off the hand → compute the hand with `toWorld(pose, joints(pose).armR.end)` and attach there.
- A cut lands on an empty frame → whatever a shot builds is already on at its first frame (start pops at `t + 3`).

**Pipeline**
- A render fails on a missing file → `plan.py` lists only audio that exists; re-run it after adding stems.
- Chrome download blocked or fonts fail to load → set `REMOTION_BROWSER_EXECUTABLE`; fonts are local already (a
  headless browser that doesn't trust a proxy's certificate can't fetch web fonts, so never reintroduce font CDNs).
- whisper hears only a few words → don't pass the script as `initial_prompt` (it then skips "already said" words);
  `voice_local.py` doesn't. PyAV decode errors → decode with ffmpeg to a float array (the script does).
- A vertical board looks squashed → re-run the current `board.py` (cells follow the still's shape).
- Credits reported wrong → the voice's cost is exact (history); sound clips only move the account counter, which
  lags: re-read before reporting.

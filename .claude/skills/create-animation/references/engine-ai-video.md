# Engine: text/image-to-video models ("Engine A"), plus the hybrid code path ("Engine B")

```bash
git clone https://github.com/CryptoYuyyy02/stickman-video-director   # reference only: mostly Chinese, no runnable engine
```

Upstream: stickman-video-director (MIT), an adaptation of kaomei/stickman-video-director. The method below
is extracted, translated and made tool-agnostic: it applies to any text- or image-to-video model (Veo /
Flow, Kling, Runway, Sora and the like). The repo's style-specific scripts are not in this clone and are
not needed.

**Contents:** When a video model beats code · The loop and its gates · Split into scenes of 10 s or less ·
The four-block prompt · Character lock with reference images · Voice and per-scene timing · Assemble with
ffmpeg · Acceptance on the real footage · Cost discipline · Engine B: layered assets + code · Traps

## When a video model beats code

| Use a video model when | Use code (default engine, Engine B, anidoodle, Blender) when |
|---|---|
| the motion must be fluid and continuous: bodies, cloth, water, weather, a camera through a painted world | the same character must look identical in every shot |
| the look is painterly, cinematic or illustrated beyond what you can draw in code (hand-painted backgrounds, film lighting) | exact timing matters: lip-sync, captions on the word, a hit on the beat |
| the user accepts paying per take and some drift | there is no budget for re-rolls, or every frame must be reproducible |
| a scene is one continuous action of 10 s or less | the film needs on-screen text, diagrams, UI, numbers |

The upstream verdict after side-by-side tests: the model clips looked richer; code was cheaper, controllable
and kept characters stable, with smoothness limited only by how densely each frame is animated. Their
standing rule: model engine for finished films, code for free test runs and fallback. Expect drift
anyway: in their 5-beat test the stick body changed from thin line to filled between scenes and the model
added a hammer to a nightstand.

## The loop and its gates

1. **Brief**: topic or script, ratio (compose natively for 9:16 or 16:9; never centre-crop), length,
   look, voice, music. Ask once for what is missing.
2. **Proposal**: title, the point, the hook, a per-scene table (time, purpose, action and camera, narration
   line, music/SFX, how it hands over to the next scene), voice profile, palette. Plus a **model sheet**
   for each recurring character (front, side, back) when consistency matters. **Gate 1: approve the
   proposal and the model sheet.** Approval of the topic is not approval of the proposal.
3. **Prompt package**: one standalone prompt per scene (four blocks, below), settings, the reference
   image and its input slot. Delivering prompts is a valid stopping point if the user generates clips.
4. **Representative test** (optional): one or two hardest scenes at the model's lowest resolution. Then
   **Gate 2: confirm final resolution and the total credit budget.**
5. **Generate scene by scene**; accept each source clip on the real footage (below); repair only failed
   scenes. Keep accepted clips and audio; never regenerate them to fix something else.
6. **Voice, timing, assembly** (below).
7. **Gate 3: the full film**, watched and heard at normal speed.

Save progress to disk (proposal, exact submitted prompts, input images, accepted clips, ledger) so an
interrupted job resumes instead of re-submitting.

## Split into scenes of 10 s or less

- **One generation is only good up to about 10 s.** A whole film in one take scrambles beat order; split
  long films into scenes and stitch. Upstream: 6 scenes x 10 s for a 67 s explainer kept every beat in
  order.
- **One beat per scene**: one gag, one idea, one action with its anticipation, action, consequence and
  reaction. Overloaded scenes blur or drop beats.
- **Design the hand-over in the proposal.** End each scene on a state the next opens from: the same
  object, position or motion ("Scene 1 ends with violet lines filling the frame; Scene 2 travels through
  the same tangle"). Trim duplicated transition frames at assembly.
- **Same scene, continued action: chain the tail frame.** Watch the clip at normal speed, pick the last
  *good* frame inside the range you will keep (face, joints, grip, props, light all pass; if the very last
  frame tears or drifts, step back), cut the clip there, and give that frame to the next generation as its
  **first frame**. Write the next prompt from that frame's exact state: stance, gaze, hand contact, prop
  motion, camera direction. Review the join in motion for stalls, restarted actions, reversed direction or
  jumping props.

  ```bash
  ffmpeg -v error -y -sseof -0.5 -i clip.mp4 -update 1 tail.png    # the exact last frame
  ffmpeg -v error -y -ss 7.8 -i clip.mp4 -frames:v 1 tail.png       # the frame at 7.8 s (cut the clip there too)
  ```

- **New scene**: generate from text with the same character and style blocks (plus the character
  reference), not from a tail frame.
- **Dialogue-skit trick**: two characters, one location, lines back and forth, no scene change. It is the
  cheapest format and dodges cross-scene drift entirely. Hook with odd behaviour in the first second, add
  a new reason or demand about every 10 s, close on a small payoff.

**Script shape for 20-30 s shorts** (author's analysis of top animated Shorts, self-reported, unverified):
cold open in the middle of the conflict (0-2 s) · one place, one rule (2-6 s) · the same action three
times, bigger each time (6-18 s) · the snap reversal (18-22 s) · a last beat that loops back to second 1.
40-70 words in total, at most one line per beat; no "Did you know" or "wait for it". Write a title of six
words or fewer first ("When [character] [does something]"); if you cannot, the open is not sharp enough.

## The four-block prompt

Blocks 1 and 2 are **frozen and pasted verbatim into every prompt** of the film. Only Blocks 3 and 4
change. Never write "same character as above": every prompt stands alone.

```text
[SETTINGS] Create an approximately <8-10>-second <16:9 | 9:16> <2D hand-inked animation | ...> clip,
targeting <720p> at <24> FPS<, with synchronized audio | , silent>.

[BLOCK 1 - CHARACTER, verbatim every time] ONE original <character>: <head shape and colour>, <eyes>,
<mouth>, <hair: exactly N ...>. <Body: e.g. neck, spine, arms and legs each a single uniform thin ink
stroke>. <Hands, feet>. <Costume markers that identify them, or "no clothing">. All joints visibly
connected; head size and line width stay constant through turns and bends. <What it must NOT become:
filled torso, extra fingers, yellow face ...>.

[BLOCK 2 - STYLE AND PALETTE, verbatim every time] <Medium: e.g. original hand-inked 2D cel animation over
hand-painted gouache backgrounds>. <Palette as plain colour names: ...>. <Line, fill, texture, shading
rule>. <Lighting rule>. <What it is NOT: no CGI, no 3D render, no photoreal, no sepia, no film border, no
existing cartoon character>.

[BLOCK 3 - SCENE, short] <Location>, <2-4 drawn construction details>, <the one prop that sets up the
task>, <clear acting space around the hero>.

[BLOCK 4 - TIMED ACTION AND CAMERA]
First frame: <exact opening state>.
[0-2.5s] <shot size, angle>: <anticipation and action, with grips, releases, foot contacts>.
[2.5-5s] <cut or move>: <consequence>.
[5-7.5s] <...>: <escalation>.
[7.5-10s] <...>: <reaction / payoff>. End on <the state the next scene opens from>.
<Restate the 2-3 identity details most likely to drift.>

[TEXT] Generate no visible words, letters, numbers, captions, subtitles, logos or interface text; keep
every sign, screen and card icon-only.
[AUDIO, only if the model speaks] Audio-only dialogue, exactly once: "<line>". Do not display it. <The
full voice profile, verbatim in every scene>.
[NEGATIVE] Do not generate <photorealism, 3D rendering, extra limbs, disconnected joints, changing line
weight, unexplained colours, unintended characters, extra props, visible writing, watermarks>.
```

Rules:
- Timing follows the requested length; four beats in 10 s worked upstream but is not a quota.
- In Block 4 state every contact: who grips what and when, when it is released, where feet plant.
  Environment motion must cause or answer the character's action (the wind lifts the letter, then the
  hand reaches).
- Keep Block 3 short; the frozen style block already carries the look. Do not import a reference image's
  set or opening shot into a new location.
- Text belongs in post, never in the prompt: models misspell it and add their own (signs, labels).
- Check all four blocks for contradictions before submitting; if a tool's prompt limit cannot take the
  full frozen blocks, change tool or settings, never silently shorten them.
- No prompt slop: "cinematic, epic, stunning, 8k, masterpiece, hyper-realistic, golden hour" pull every
  model to the same glossy average. Describe the physical (medium, palette by name, the light's source,
  materials, timed action). Run `scripts/slopcheck.py prompts.md` before any paid generation
  (`anti-slop.md` 7); words inside the `[NEGATIVE]` block are skipped.

## Character lock with reference images

- Put the approved character image in the tool's **reference / asset / ingredient slot** (it binds
  identity and drawing style), **not as the first frame** (that forces the reference's composition, e.g.
  a kitchen, into every opening). The first-frame slot is for tail-frame chaining only.
- Attach the reference to **every** clip, alongside the full prompt. A reference helps; it does not
  guarantee identity. Verify the specific tool and mode accept reference images; accepting a first frame
  is not the same feature. A multi-view sheet must not become the opening shot.
- Never use code-drawn figures, SVG skeletons or pose diagrams as a character reference or first frame.
- **Re-shoots use the film's own approved frames.** To redo a drifted scene, attach frames from scenes
  of the same film that passed acceptance, and name the drift in the prompt ("not flat minimal cartoon;
  wide side-on composition"). Upstream this fixed a scene that the original external reference could not.
- Several characters: bind each reference to one named character; give supporting characters distinct
  costume markers and keep them across scenes; state who is in front through overlaps and who holds
  which prop until a visible hand-off.
- Record what was actually submitted: the exact prompt text, each image (file hash or the service's
  asset id), its slot and role. A prompt that mentions an image is not evidence the image was attached.

## Voice and per-scene timing

Use a separate TTS (or recorded) narration track rather than the model's own audio, unless the user
wants native model dialogue: it keeps the voice identical across scenes and lets you time the cut.

- **Voice starts at 0 s.** No silent title card: burn the title into the top of the first scene.
- **Write each scene's line to fill the scene**; narration back to back, no dead air between scenes.
- **Fit picture to voice, per scene**: scene length = its voice length + 0.15 s, rounded up to whole
  frames; stretch or squeeze the clip with `setpts` to exactly that; pad the voice with silence to the
  same length. The model's clip length is a suggestion; the voice is the clock.
- **Check every take's length.** A TTS take far longer than its text implies has inserted silences
  (upstream: an 8 s line came back 23 s; a 54-character line came back 22.7 s with 8.5 s of silence).
  Find them with `silencedetect`. Fix by splitting the line into sentences, generating each, and
  concatenating; re-generating the same text can return the same bad cached take.
- **Subtitles from the script, timing from the audio**: transcribe each take with word timestamps
  (faster-whisper or whisper.cpp), take only the times (the transcriber mishears names), map them onto
  the script's words (character/word alignment, e.g. Python `difflib`), then group into short semantic
  units split at punctuation. Proportional timing by word length drifts visibly; do not ship it.

```bash
ffmpeg -hide_banner -i vo01.wav -af silencedetect=noise=-40dB:d=0.5 -f null - 2>&1 | grep silence_
```

## Assemble with ffmpeg

Tested with ffmpeg 6.1. Inputs: `clipNN.mp4` (accepted model clips), `voNN.wav` (one take per scene),
`bgm.wav`, `subs.srt`. Output fps 30.

```bash
FPS=30
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
: > video.txt; : > voice.txt
for i in 01 02 03; do
  V=$(dur vo$i.wav); C=$(dur clip$i.mp4)
  N=$(python3 -c "import math; print(math.ceil(($V + 0.15) * $FPS))")      # scene length in whole frames
  T=$(python3 -c "print($N / $FPS)")
  ffmpeg -v error -y -i clip$i.mp4 -an -vf "setpts=PTS*$T/$C,fps=$FPS" -frames:v $N \
    -c:v libx264 -pix_fmt yuv420p -crf 18 fit$i.mp4                          # picture speed-fit, model audio dropped
  ffmpeg -v error -y -i vo$i.wav -af "apad=whole_dur=$T" -ar 48000 -ac 1 pad$i.wav   # voice padded to the scene
  echo "file 'fit$i.mp4'" >> video.txt; echo "file 'pad$i.wav'" >> voice.txt
done
ffmpeg -v error -y -f concat -safe 0 -i video.txt -c copy video.mp4
ffmpeg -v error -y -f concat -safe 0 -i voice.txt -c copy voice.wav
```

Music ducked under the voice, then loudness in two passes, then mux with burned-in subtitles:

```bash
ffmpeg -v error -y -i voice.wav -i bgm.wav -filter_complex \
 "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo][key];\
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.25[bg];\
[bg][key]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[duck];\
[vo][duck]amix=inputs=2:duration=first:normalize=0[mix]" -map "[mix]" -ar 48000 mix.wav

ffmpeg -hide_banner -y -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 \
  | sed -n '/^{/,/^}/p' > ln.json                                            # pass 1: measure
LN=$(python3 -c "import json; m=json.load(open('ln.json')); print(f\"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true\")")

ffmpeg -v error -y -i video.mp4 -i mix.wav -filter_complex \
 "[1:a]$LN,aresample=48000[a];[0:v]subtitles=subs.srt:force_style='Fontsize=20,MarginV=40'[v]" \
 -map "[v]" -map "[a]" -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -movflags +faststart final.mp4
```

- `volume=0.25` and the compressor settings are starting points: listen and tune.
- `subtitles=` needs an ffmpeg built with libass (`ffmpeg -version | grep libass`). Keep subtitles
  inside the platform safe area (on 9:16, out of the bottom 25 %; raise `MarginV`).
- Check the result: `ffprobe -v error -count_frames -select_streams v:0 -show_entries
  stream=nb_read_frames -of csv=p=0 final.mp4` (frames = sum of N) and
  `ffmpeg -hide_banner -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary` (about -14 LUFS).
- Contact sheet for review: `ffmpeg -v error -y -i final.mp4 -vf "fps=1,scale=320:-1,tile=5x3" -frames:v 1 contact.png`.
- A 9:16 version of a 16:9 film is a fallback only (re-compose natively when you can):

  ```bash
  ffmpeg -v error -y -i final.mp4 -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,\
crop=1080:1920,boxblur=20:2[bg];[0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2" \
    -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a copy vertical.mp4
  ```

## Acceptance on the real footage

Judge the generated clip, never the prompt: a correct prompt with the right reference attached is not a
pass. Watch each source clip at normal speed, then step through turns, bends, steps, reaches, crossings
and the planned cut points. Use only the intervals that pass every row.

| Check | Reject when |
|---|---|
| Character drift | face, head size, hair, line weight, body fill or costume markers change from the model sheet or earlier scenes; a cast member swaps |
| Anatomy and connections | head/neck gaps, detached or extra limbs or fingers, a torso that turns into a filled block |
| Beat order and meaning | beats out of order, a beat missing or replaced by a camera drift, an action with no visible cause or result |
| Contact relationships | hands that miss what they hold, props floating or teleporting, feet sliding, walking through furniture |
| Model-added content | props, signs, labels or text the prompt did not ask for (they appear: a hammer, "ELEVATOR", "FIRE EXIT") |
| Style drift | a scene going flat, glossy 3D, photoreal, washed in grey fog, or off-palette next to the others |
| Joins | at every cut: direction of motion, screen position, prop state and sound continue |
| Final file | decode it: size, ratio, duration, streams; then watch and listen start to end for sync, intelligibility, clipping, doubled model audio, abrupt ends |

Record each check as `pass`, `fail`, `not_checked` or `not_applicable` (with a reason), with clip, time and
defect. Sampled frames are labelled sampled, never "watched". If you cannot play or hear the file
continuously, say so and hand the user the smallest review task; never infer approval from silence.

Repair only the failed interval: clarify the character text and staging for drift, add trigger, weight
shift and follow-through for stiff acting, adjust costume and action size for broken joints, spell out
path, occlusion and contact points for clipping. Recheck the repaired scene and its neighbours' joins.

## Cost discipline

- Every take costs the same as the first, rejected or not. One upstream figure: about 30 credits per 10 s
  clip on one service, about 90 for a 30-35 s film before re-rolls (check the service's current pricing).
- Approve the proposal and the model sheet **before** any generation; test at the lowest resolution;
  confirm the final resolution and the total budget before production.
- Do not re-roll an unchanged prompt hoping for luck. Change the cause (shorter action, split the shot,
  a clearer contact, a better reference) or move the scene to code.
- A user's approval of a sample is not approval of new spending. Name what is being approved.
- Never make a paid call just to test configuration.

## Engine B: layered assets + code

Use it when the budget is zero, the characters must not drift, or the scene needs text, UI or exact
timing. It is the same family as the default Remotion engine; use these two routes when a scene needs
raster art (generated or painted PNG layers) the default engine does not hold.

**Production method** (from the repo's code styles):
- **Director proposal board and per-shot ledger before key poses.** One row per shot over the whole
  approved range: audio in/out and words, focus and what the viewer newly learns, assets and their
  states, depth and occlusion, camera move with motive and settle point, which hand (the body's, not the
  screen's) holds what, contacts and state links to the next shot. Approved before drawing poses.
- **Layered assets**: characters, scenery, props as separate PNG/SVG layers in one world coordinate
  system; a shared camera transform moves layers that share a plane together (feet and floor never
  slide apart). Moving the whole flattened image is not layering.
- **Whole contact poses, not code-jointed limbs**: draw the complete hand-wrist-forearm pose that grips
  the prop as one cel and swap cels; no default IK stretching of arms.
- **State from absolute time or frame**, never accumulated from the previous render: out-of-order or
  resumed renders must give the same picture.
- **Check every intermediate frame** of a camera path, not only start and end: exposed edges, mask seams,
  missing background after a foreground layer leaves.
- **One event ledger drives picture and sound**: each event's trigger time feeds both the animation and
  the SFX cue; a consequence never precedes its trigger.
- **Pixel art**: draw on a low-resolution logical canvas (e.g. 320x180) with integer coordinates, then
  nearest-neighbour upscale by a whole number (6x to 1920x1080); never smooth-resample or rotate pixels.
- At most 2.5 s with no change in the principal picture; caption changes, zoom and particles do not count.

**Route 1: PIL frames streamed to ffmpeg** (tested):

```python
# python3 pil_stream.py out.mp4 -- every frame drawn from t alone, raw RGB piped to ffmpeg
import subprocess, sys
from PIL import Image, ImageDraw
W, H, FPS, SECONDS = 1280, 720, 30, 3
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                       '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', sys.argv[1]],
                      stdin=subprocess.PIPE)
bg = Image.new('RGB', (W, H), (244, 239, 228))          # load layer PNGs once, outside the loop
for i in range(FPS * SECONDS):
    t = i / FPS
    im = bg.copy(); d = ImageDraw.Draw(im)
    x = 200 + 800 * (1 - (1 - min(1, t / 2)) ** 3)        # state from t only: ease-out walk-in over 2 s
    d.ellipse((x - 40, 300, x + 40, 380), fill='white', outline='black', width=6)
    d.line((x, 380, x, 520), fill='black', width=6)
    ff.stdin.write(im.tobytes())
ff.stdin.close()
sys.exit(ff.wait())
```

**Route 2: an HTML page seeked frame by frame** (tested: 90 frames at 1080x1920 in about 5 s; two runs
gave frame-identical output). The page exposes `window.__renderAt(t)`, which sets every visual value from
`t` alone: no `requestAnimationFrame`, no CSS animations or transitions, no `Date.now()` /
`performance.now()`, no unseeded `Math.random()`. The capturer seeks and screenshots each frame. **Never
use a CDP screencast or a screen recording, and never let the page run its own clock**: both drop or
duplicate frames and drift against the audio.

```html
<script>
  const easeOut = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  window.__renderAt = (t) => {                       // may also return a Promise (image decode, font load)
    const x = 200 + 680 * easeOut(t / 2);
    document.getElementById('hero').setAttribute('transform', `translate(${x} 800)`);
    document.getElementById('cap').textContent = t < 1.5 ? 'This is Sam.' : 'Sam is late.';
  };
  window.__renderAt(0);
</script>
```

```js
// bundled: node <skill>/scripts/capture_html.js <page.html> <out.mp4> [fps=30] [seconds=3] [width=1080] [height=1920]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const { once } = require('events');
const path = require('path');

(async () => {
  const [page_, out, fpsA = '30', secA = '3', wA = '1080', hA = '1920'] = process.argv.slice(2);
  const fps = Number(fpsA), seconds = Number(secA), W = Number(wA), H = Number(hA);
  const frames = Math.round(fps * seconds);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(page_));
  await page.evaluate(() => document.fonts.ready);
  if (!(await page.evaluate(() => typeof window.__renderAt === 'function'))) throw new Error('page has no window.__renderAt(t)');

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.__renderAt(t), i / fps);   // awaits a returned promise too
    const png = await page.screenshot({ type: 'png' });           // a fresh paint of exactly this state
    if (!ff.stdin.write(png)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  const [code] = await once(ff, 'close');
  await browser.close();
  if (code !== 0) throw new Error('ffmpeg exited ' + code);
  console.log(`wrote ${out}: ${frames} frames at ${fps} fps`);
})().catch((e) => { console.error(e); process.exit(1); });
```

Both routes write silent video; add the voice/music mix with the mux step above (`-i video.mp4 -i
mix.wav`). Prove determinism by rendering twice and diffing
`ffmpeg -v error -i a.mp4 -f framemd5 -` outputs.

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| Beats out of order or missing in a long take | one generation for more than about 10 s | split into scenes of 10 s or less, one beat each |
| Character changes between scenes (thin line becomes filled, face changes) | text-only prompts, paraphrased character block, no reference | Blocks 1-2 verbatim, reference image in the reference slot on every clip; re-shoot with the film's own approved frames |
| Every scene opens in the reference image's room | reference image put in the first-frame slot | reference/asset slot for identity; first frame only for tail-frame chaining |
| Join stutters or the action restarts | tail frame taken from a torn last frame, or the next prompt ignored its state | pick the last good frame, cut the clip there, write the next prompt from that exact state |
| Random props or signs appear (a hammer, "ELEVATOR") | the model adds content | negative list, "icon-only, no visible writing"; reject or cut the interval; add text in post |
| Narration 2-3x longer than the text | TTS inserted long silences; same text returns the cached bad take | `silencedetect`; split into sentences, generate each, concat |
| Opening feels slow | silent title card before the voice | voice at 0 s, title burned into scene 1 |
| Audio drifts from picture across scenes | scene lengths not whole frames; per-scene AAC segments concatenated | round each scene to whole frames; build one continuous voice WAV and mux once |
| Subtitles do not match the words | proportional timing by word length, or transcribed text used | script text with whisper word times, aligned, short semantic units |
| Mix is 192 kHz or the wrong rate | `loudnorm` upsamples internally | `aresample=48000` / `-ar 48000` after it |
| Two voices over each other | model-generated audio kept under the TTS track | `-an` on the model clips (or keep model audio and drop TTS, not both) |
| Frame capture drops or doubles frames | CDP screencast, screen recording, or the page's own rAF clock | `__renderAt(t)` + per-frame screenshot |
| Capture is not repeatable | page reads `Date.now()` / `performance.now()` / `Math.random()` or runs CSS animations | derive everything from `t`; seed randomness |
| Budget gone before the film is done | re-rolling unchanged prompts; full resolution before the look was approved | gates 1 and 2 first; change the cause before a re-roll |
| "Accepted" film has a broken scene | judged from prompts, inputs or a few stills | watch the real clips at normal speed; record sampled vs full checks separately |

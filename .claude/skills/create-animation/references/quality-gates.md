# Quality gates

The full QA system for an animation, in the order the work happens. Each gate ends on something you look at, and passes on evidence (a frame, a number, a file, a person's words), never on "it rendered". Motion craft itself (timing, easing, acting, seams) is in `motion-principles.md`; this file is how you prove it landed.

**Contents:** How the gates work · Approval budget · (a) Brief and story · (b) Storyboard stills · (c) The look still, then build end to end · (d) Motion · (e) Fresh-critic review loop · (f) Sound · (g) Delivery · (h) Craft bar and anti-slop · (i) AI-video-model output · (j) Honest reporting · Pre-handover checklist · Traps

## How the gates work

- **Four judges, named for every item**: a tool (durations, loudness, frame counts, dead-air floor, determinism), your eye on stills and grids, a fresh critic (a new subagent that saw none of the building), and a human (watching at speed, listening, taste, approval). Write which one judged each item.
- **Four statuses**: `pass`, `fail`, `not_checked`, `not_applicable`. A `not_applicable` needs a reason specific to this brief (no subtitles were asked for) and can never excuse missing story action, broken anatomy or an unheard final mix. Any `fail`, or any required `not_checked`, blocks the word "done".
- **A check that could not look is a fail**, never a pass. A green check is a claim until it is re-run on the exact file you will send.
- **Mechanical checks validate numbers and packaging, not the picture.** Never bulk-mark items accepted; each one names the frame or file looked at.
- **Freeze what you judge**: copy the file and note its hash (`shasum -a 256 film.mp4`) before reviewing; the builder may be re-rendering under you.
- **Each aspect ratio is its own film.** A 16:9 pass never transfers to 9:16: check framing, captions and motion in each.
- **After any fix**, re-check the changed range plus the cuts on either side, then review the whole assembled file once more before calling it finished.

The bundled scripts named below live in `engines/remotion-studio/scripts/` and run from the studio folder on an episode (`<slug>`) built the Remotion-studio way (they read its `episode.json` and `timeline.json`). For other engines, the plain ffmpeg and Python equivalents are given beside them.

## Approval budget

At most **three human approval gates**, each where being wrong is expensive:

1. **The look**: one still of the hardest frame (gate c). If the person wants to see the story, send the storyboard sheet in the same message; it is one approval, not two.
2. **The music**: one 8-second sample of the score, when there is a score.
3. **The final film**, with its check table attached.

Everything else is self-check, tools and the fresh critic. Approval is a budget: the person approving fragments of a film they cannot yet watch, round after round, is the failure this prevents. When a choice is open (a transition, a lettering style, a palette), show one still sheet of 3-6 options side by side and let them pick in one message; never a full render per option. Before showing any version, re-read the person's last three notes against it, one by one. Never infer approval from silence. If the person says "just make it", skip gates 1 and 2, not the self-checks.

## (a) Brief and story gate

Before anything is drawn. If you cannot write the first line, stop.

```md
- [ ] The story in three sentences: setup, transformation, payoff. The transformation fits "A -> B". (Structures and brief fields: `story-and-script.md`.)
- [ ] The hook lands in the first 3 s; frame 0 is composed and already moving.
- [ ] The turn is named by frame and caused by something inside the film's world.
- [ ] A token is planted early and returns changed (story films); one actor carries the film (launches, explainers).
- [ ] Every shot answers "what changed for the character?" (never "the rendering style").
- [ ] Every element in frame has a one-line reason; decoration with none is cut.
- [ ] Each storyboard row is an action that carries something in from the row before; two rows that carry nothing are two slide cuts.
- [ ] Facts: sourced, numbers exact, each acted out by characters and props rather than carded.
- [ ] Ratio(s), length, fps, sound (silent / music / narration / effects) and characters are written into the brief.
- [ ] The hand of moves for this film is dealt (motion-principles.md section 11): opening, close, seams, camera, reveals, each kept, adapted or dropped.
- [ ] Originality: no channel's characters, story, title, colours or layout; no look that drifts toward a famous character or brand.
- [ ] Slop pass on the script (`anti-slop.md` 3): `slopcheck.py` shows no FAIL, every WARN is fixed or allowed with a reason, and the script passes the swap, first-idea and noun tests. Before any voice credit.
- [ ] Pace plan checked: cuts per minute, median and longest shot (below).
```

Pace check on the Remotion studio: `python engines/remotion-studio/scripts/plan.py <slug>` resolves the cuts against the word timings, writes the timeline and the shot list, and prints the pace. It warns when the film runs slower than about 24 cuts a minute and when any shot holds over 4 s without being split or given action inside. For a 15-30 s short aim for 27 or more cuts a minute in the opening, a median shot of 0.7-3 s and nothing static over about 3 s; for a 30-90 s story film, a cut every 2.5-4 s. Fix what it flags before drawing.

## (b) Storyboard-still gate

One still per shot at its key frame (the frame that tells the shot), before any animation.

1. Render the stills: `node engines/remotion-studio/scripts/stills.mjs <slug>` writes `out/<slug>/board/<shot>.png` (`--scale`, default 0.5). After fixes, re-render only the failing shots: `stills.mjs <slug> S3 S7`.
2. Build the sheet: `python engines/remotion-studio/scripts/board.py <slug>` writes `out/<slug>/storyboard.jpg`, one captioned still per shot (shot, size, start time, words, note; `--cols 3`). Any engine: tile the key-frame PNGs with `ffmpeg -pattern_type glob -i 'board/*.png' -vf "scale=640:-1,tile=3x4" -frames:v 1 storyboard.jpg` (a grid with at least as many cells as shots).
3. Look at the sheet, then **open every still at full size**. The sheet is for flow and variety; faults live in the full-size frame.
4. Write down every failure, fix it, re-render those shots, rebuild the sheet, look again. Only a board that passes goes to animation. Check the drawing traps in `visual-grammar.md` and `engine-remotion.md` before inventing a fix.
5. A fresh critic gives the board its Director reading (gate e): it retells the story from the rows alone.
6. No row pictures an idea with its first metaphor (a lightbulb, gears, a rocket, a handshake, money raining) and the kit's example look is not reused untouched (`anti-slop.md` 4).

```md
Read
- [ ] One read in a second at phone size: subject and action clear without the voice; if it needs the voice, reframe.
- [ ] Neighbouring shots never share size and angle; the board has wides, inserts, mediums, close-ups and at least one high or low angle.
- [ ] Each shot adds information (setup, contact, change, result, reaction); no repeated framing around the same table.
- [ ] Acting says the line: expression and pose readable with the sound off.
- [ ] Hands: which of the character's own hands, entering from which side, with the elbow returning to which side of the body; the raised hand is the near one; a hand in an insert enters from where that character stands in the neighbouring shots.
Look
- [ ] Light from a visible source (window, lamp, screen, sun); the subject sits in or against its pool; nothing evenly lit unless the style is flat on purpose.
- [ ] The character pops: the face is the brightest, sharpest thing in its area; no dark limb on a dark wall; props sit a step darker than the character.
- [ ] Depth: foreground, middle, back; a dark soft foreground in some shots; soft backgrounds on close-ups (where the style has depth).
- [ ] Grounded: everything that stands has legs or support and a contact shadow; perspective and scale hold against the character.
- [ ] One style: every character at the same line weight, head size, proportions and detail level, checked side by side with the cast sheet.
- [ ] Native framing for each ratio: full-body shots show head to feet clear of the caption zone; no cut-off cel edge in frame; on 9:16 (1080x1920) the top 120 px and bottom 300 px hold no key action.
- [ ] Continuity: same costume, set layout and prop positions across shots of one place; counts (clocks, calendars, piles) match story time.
- [ ] Text only as the style allows (plain subtitles, a title, in-world readouts), spelled right, inside the frame, never on a face; over a busy picture only on a plate.
- [ ] Designed, not just collision-free: each still would pass as a poster (one focal point, hierarchy, breathing room).
- [ ] Ours: nothing resembles a famous character, a channel's hero or a brand.
```

**Detail pass** on the hardest frames, cropped at 2x: faces (mouth line, eyelids, nostrils, ear rim), hands and feet (fingers separated, knuckles, how the foot meets the ground), joins between forms (where a limb meets the body, cloth at a joint), markings that follow the surface rather than the picture plane. A silhouette filled with texture is not a drawing.

## (c) The look still, then build end to end

- **One look still**: the hardest frame in the film, hero large, in its world, in the final medium and light. Add a second only for a genuinely different look; three images is the ceiling. Render it at 2x before trusting it: a layer drawn through the wrong transform looks right at 1x and breaks at 2x.
- **Critique it yourself in writing** against the craft bar (gate h) and show it with what is still wrong. Approval 1.
- **Music sample** (8 s) when there is a score. Approval 2.
- **Then build the whole film end to end without stopping.** A rough complete film beats a perfect first act: timing, flow and whether a camera move feels motivated only exist in motion. Changed beats are shown as a still sheet before any re-render.
- **Mechanical checks run continuously and need nobody's approval**: type-check (`npx tsc --noEmit`); determinism (render a handful of probe frames twice, once in forward and once in reverse order; byte-identical, or PSNR above 45 dB); a scan of frame code for `Math.random`, `Date`, `performance.now` and module-level state; every cue frame inside the film; the dead-air scan (gate d).
- Render ranges of the film for review when only part changed; never ship a range render.

## (d) Motion gate

**Pull the evidence.**

- Draft render: `python engines/remotion-studio/scripts/master.py <slug>` (writes `out/<slug>/<slug>-raw.mp4` and the mastered file; `--skip-render` re-masters an existing render).
- Frame grids per shot: `python engines/remotion-studio/scripts/motiongrid.py <slug> S2 S5` writes `out/<slug>/motion/<shot>.jpg`, every 2nd frame labelled with its number; `--step 1` for fast moves, `--range 120:180` for any frame range, `--video <file>` for another render.
- Full-size moments: `node engines/remotion-studio/scripts/stills.mjs <slug> --frames 120 240`.
- Any engine, from the file itself:

```bash
mkdir -p frames && ffmpeg -i film.mp4 -an -vf "fps=5,scale=540:-1" frames/f-%04d.png   # a frame every 0.2 s
ffmpeg -ss 11.6 -t 1.2 -i film.mp4 -an -vf "fps=15,scale=360:-1,tile=6x3" seam.png # dense strip around a cut
ffmpeg -i film.mp4 -an -vf "fps=2,scale=360:-1,tile=6x5" sheet-%02d.png           # silent contact sheets, 2 frames a second
ffmpeg -i film.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -o "pts_time:[0-9.]*"  # where the cuts are
```

**Read grids like a flipbook**: row by row, note for each element the frame it starts and the frame it rests. Big steps then small ones mean ease-out; small then big, ease-in. Look for what should not move as hard as for what should. Every cut, wipe, camera move and reveal gets a dense strip about half a second either side (15 fps, or every frame for a very fast move).

**Scan for dead air and pops** (tested; needs ffmpeg and numpy; bundled as `<skill>/scripts/motionscan.py`, so run `python3 <skill>/scripts/motionscan.py film.mp4 30`):

```python
# Dead air and one-frame pops on a rendered file: python3 motionscan.py film.mp4 [fps]
import subprocess, sys
import numpy as np

path, fps = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
N, G, TH = 144, 8, 8  # analysis size (square, any ratio), tile grid, grey change that counts
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={N}:{N}", "-f", "rawvideo",
                      "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, N, N).astype(np.int16)
d = np.abs(np.diff(fr, axis=0))
changed = (d > TH).mean(axis=(1, 2))                      # share of the frame changed, k -> k+1
same = [k + 1 for k in range(len(d)) if d[k].max() == 0]  # frame k+1 repeats frame k exactly
win = max(2, round(fps / 2))                              # half-second windows
dead = sorted({k + 1 + j for k in range(len(changed) - win + 1) if changed[k:k + win].max() < 0.005 for j in range(win)})

def tiles(a, b):
    return (np.abs(a - b) > TH).reshape(G, N // G, G, N // G).mean(axis=(1, 3))

pops = []  # a frame that differs from both neighbours while the neighbours agree
for f in range(1, len(fr) - 1):
    i, o, x = tiles(fr[f - 1], fr[f]), tiles(fr[f], fr[f + 1]), tiles(fr[f - 1], fr[f + 1])
    if ((i > 0.04) & (o > 0.04) & (x <= 0.35 * np.minimum(i, o))).any():
        pops.append(f)

def spans(fs):
    if not fs:
        return "none"
    out, a = [], fs[0]
    for p, q in zip(fs, fs[1:] + [None]):
        if q is None or q - p > 1:
            out.append(f"{a}-{p} ({a / fps:.2f}-{p / fps:.2f} s)")
            a = q
    return ", ".join(out)

print(f"{len(fr)} frames at {fps:g} fps")
print("identical consecutive frames:", spans(same))
print("frames in half-second windows under 0.5 % change:", spans(dead))
print("one-frame pops:", spans(pops))
```

It lists frames that exactly repeat their predecessor, half-second stretches where under 0.5 % of the frame changes (the dead-air floor; a film that draws itself uses 0.02 % over a 1 s window instead), and one-frame pops (a frame unlike both neighbours while they agree). Every listed range is either a declared hold with a reason, a designed flash, or a fault. A human reviews each pop; the scan never fails a film by itself. It cannot see a creeping camera that reads as a still: the contact sheet and your eye catch that. `ffmpeg -i film.mp4 -vf "freezedetect=n=0.001:d=0.5" -map 0:v -f null - 2>&1 | grep freeze_` is a quick freeze-only alternative.

```md
Motion checklist (each ratio, each shot: first, middle, last and largest-displacement frames)
- [ ] Anticipation before big moves; overshoot and settle on landings and catches; a 2-frame hold on a realisation; nothing stops dead.
- [ ] Arcs on living motion; loose parts overlap; one side leads by a few frames, never antiphase.
- [ ] Each action lands on its word within about 3 frames; cuts sit about 2 frames before their cue word.
- [ ] Nothing static for more than about a second; every hold is declared and alive (breath, blink, ambient); the principal picture changes within about 2.5 s.
- [ ] No pops or props jumping between frames, unless designed (a flash, a paste).
- [ ] No jitter in holds (rounding to whole pixels per layer, per-frame random values, noise sampled too fast).
- [ ] Planted feet do not slide; the ground moves at the stride's speed; nobody floats or pivots around their feet.
- [ ] No rubber joints: limb lengths constant within 1-2 %, joints within their limits, hands attached, no stretched arms.
- [ ] Contacts: a held prop follows the hand exactly; grip and release on named frames; contact shadows present; supported things stay on their supports through camera moves.
- [ ] One camera for one world: a background never slides alone; layers at one depth move at one speed; nothing drifts after the camera's rest point.
- [ ] The same character in every shot: same module, same proportions, checked at similar head size.
- [ ] Seams: speed and direction match across moving cuts, or both sides rest; nothing flips on the cut frame; no ghosting dissolve; the next scene is in place before the move; no designed seam used a third time.
- [ ] On-screen speed under the ceiling (about 2.5 frame widths per second); type and faces never motion-blurred.
- [ ] Flashes at least 2 frames (full, then about 35 %), never two within 0.5 s, never more than three in a second; shakes only on real impacts, at most two a film.
- [ ] Causal reading, silent, at 1x: write the time of each trigger, first change, result and reaction. A target never reacts before its cause, no cut hides the key contact, and nothing needs the narration to explain cause and effect.
- [ ] Reversed or remapped shots read correctly (every move derives from the shot's own clock).
```

How to measure the slippery ones: **foot sliding**, compute the planted foot's world position for every frame of its contact and assert it moves under 1 px, or overlay three frames of the contact and look for a smear; **rubber joints**, assert each bone's length per frame from the rig; **character drift**, put a crop of the character from every shot on one sheet at matched head size; **jitter**, a motion grid at `--step 1` over a held pose, which should show only the breath.

**When the brief is to match a reference motion** (a site animation, a clip to recreate; workflow in `clone-reference-motion.md`), capture both at the same size and frame rate and judge each spec row (element, property, from, to, start, duration, easing, stagger): start, end and duration within 0.08 s (two frames at 25 fps); the same easing family (out, in, in-out, linear, spring), with RMSE of the reference's fitted curve on the clone 0.05 or less, or mean difference within 5 % of the travel; stagger order and gaps within 0.04 s; travel within 10 %, same direction; nothing moving in one that is still in the other. Pixel-faithful work adds mean mismatch 2 % or less, no frame above 5 %, rest frames 0.5 % or less. Stop after 5 rounds without progress on a row and report its numbers; never relax a threshold silently.

## (e) Fresh-critic review loop

The builder never judges its own work: whoever watched a film forty times sees what they meant. Reviews run **after the storyboard, after each scene, and after each full render**.

1. **Freeze**: copy the file under review, note its hash.
2. **Brief a new critic**: a fresh subagent with the frozen file, the story in three sentences, the ratios, length and sound promised, and this gate. None of the build: no chat history, no list of suspected faults. Do include the person's own earlier rejections, verbatim; they are the only record of their taste.
3. **The critic reports**: what works first (so it survives the fixes), then ranked problems with timestamps and causes, then a verdict.
4. **Check before fixing**: look at each P0 and P1 once more at full size and try to prove it wrong: it is on the frame named, it is what the finding says, a viewer would see it. Fix what survives, biggest first (and the next ones if they share a rebuild). Re-render.
5. **A new critic rechecks**: never the one who found the problems. It reads the new file cold first, then goes down the earlier list item by item and marks each **fixed**, **partly** or **still there**, with the frame it looked at. Nothing is marked fixed from the code, or by the builder.
6. **Stop** at the verdict `ship`, or after round 3. A fourth round finds new taste, not new faults. Report what remains.

**No subagents available** (some hosts can't spawn one): do a cold read yourself instead of skipping the gate. Close
everything about the build, pull the frames exactly as the brief below says, write the retelling (step 2) before
looking at the script or shot list, and run the four readings from the frames alone. Then tell the person plainly
that the review was a self-review by the builder, not an independent critic, and list what it found.

**Critic brief (copy and fill):**

```md
You are reviewing an animated film you have not seen being made. Judge only the frozen file.
File: <path>  (sha256 <hash>)   Ratio(s): <..>   Length: <..> s   Fps: <..>   Sound: <..>
Story in three sentences: <..>
The person's earlier notes, verbatim: <..>
Do this, in order:
1. Pull your own frames: a contact sheet at 2 frames a second with the sound off, a frame every 0.2 s,
   dense strips (15 fps) half a second either side of every cut, wipe, camera move and reveal,
   2x crops of faces, hands, feet and joins on the hardest frames.
2. Before reading anything else, write in plain words what the film is about, who is in it, what changes,
   and what the last frame says. Then compare with the story above; where they differ, the picture is at fault.
3. Run the four readings (Director, Illustrator, Motion and finish, Sound and sync), and list every default nobody
   chose: a line, picture, move or sound that would fit any other film unchanged (`anti-slop.md` 1).
4. Report: what works; then problems ranked P0/P1/P2, each with time (s and frame), what is wrong and the
   cause you can see; then a 1-5 score per scorecard line. Last line exactly: ship  or  one more pass.
```

| Reading | Looks at | Settles |
|---|---|---|
| Director | the silent contact sheet and the retelling; each seam as a before/after pair; the swap test | could someone who never saw the brief say what it is about and feel the payoff; could it only be this film |
| Illustrator | full-size stills of the hardest frames; 2x crops | would a proud illustrator sign it, or is it shape assembly (gate h) |
| Motion and finish | the dead-air and pop scan, dense strips over every seam and fast move | does anything pop, stall, jump or smear that was not meant to |
| Sound and sync | the mix checks (gate f), the cue list against the picture | is the sound one piece with a shape that lands on the picture (measurements only: the critic cannot hear) |

A storyboard gets the Director reading only; a scene gets Director, Illustrator and Motion on a silent range render; the full render gets all four. Evidence before opinion: "the ground travels 22 px a frame while her stride covers 60" is a finding; "the run feels slow" is not. A picture that does not read is fixed in the picture, never with a caption.

| Severity | Meaning | Examples |
|---|---|---|
| P0 | on a key moment (first second, payoff, last frame), or breaks the story, a fact or determinism | the character changes between two shots; the payoff lands 3 frames off its sound |
| P1 | noticed on a normal viewing | a one-frame pop mid-scene; two seconds where nothing changes; a seam where the travel reverses |
| P2 | seen only on pause | a stroke a pixel short for three frames inside a fast move |

**Scorecard** (1-5 per line; where two readings disagree the lower stands; a line with an open P0 scores 3 at most; a silent piece drops Sound):

| Line | 1 | 3 | 5 |
|---|---|---|---|
| Point | a tour of nice things | one idea that drops out for a stretch | one idea that reads with the sound off, set up early and paid off |
| First second | still or empty frame | moving, subject arrives late | frame 0 composed and moving, subject known within a second |
| Drawing | ellipse-built subjects, rubber joints | sound, weak hands, feet or joins | survives a 2x crop |
| Style | one look recoloured | the medium's marks used unevenly | mark, edge and order of making all belong to the medium |
| Motion | everything fades and slides at one speed | good curves with a pop or stall | weight, anticipation, settles; nothing stops dead |
| Seams | dissolves between unrelated pictures | motivated, one repeated into a preset | something carried across every seam |
| Pacing | dead holds or everything at once | even, no high point | one high point, calm either side, results held long enough |
| Sound | out of step or wandering | in step but flat or crowded | every cue on its frame, one loudest moment on the payoff, an ending that takes away |
| Specific | could be any film: a stock opener, first metaphors, a whoosh on every cut | one or two defaults left | every line, picture and sound passes the swap test; `slopcheck.py` clean or each finding allowed with a reason |
| Finish | pops, banding, renders that differ | an explained flaw or two | every mechanical check passes, every scan flag answered |

**Ship gate**: every line 3 or more, Finish 5, average 4 or more; no open P0 (a P0 still open after round 3 is told to the person as a blocker, never shipped quietly); the delivery checks pass on the delivered file; a human has listened (scored films); the last verdict is `ship`, or three rounds are used and what remains is in the ledger.

**Ledger**: each round appends one block to `ledger.md` in the project. A fix without a before and an after is a hope.

```md
## Round 2 · critic 2 · file 9f3c1a (sha256 prefix) · verdict: one more pass
| # | Problem (time) | Fix | Before | After | Status |
|---|---|---|---|---|---|
| 1 | The wipe at 8.4 s jumps (P1) | start it on the bar line, ease in and out | 41 px jump at frame 252 | 3 px at frame 252 | fixed, strip 249-256 looked at |
| 2 | "ART OUT." is up 0.5 s (P1) | hold 12 frames longer | needs 0.7 s, up 0.5 s | up 0.8 s | fixed |
| 3 | The fox's back foot slides (P2) | plant it for the stride | not measured | not measured | still there |
Open after this round: 3. Rounds used: 2 of 3.
```

After round 3 or at `ship`, the last block ends with **Left open**: each remaining problem, its severity and why it was not fixed. That list goes to the person in plain words with the scores ("a 4 on Seams, because the brush wipe is used three times").

## (f) Sound gate

- **Words stay clear**: `python engines/remotion-studio/scripts/mixcheck.py <slug>` measures the voice, effects and music stems in 0.4 s windows and lists moments, while a word is spoken, where effects or music come within 3 dB of the voice (`--margin` changes the 3). Windows are longer than most pauses: a flag on a word's last syllable may only be a fricative tail ("face", "catch"), so check that word in 0.1 s windows before moving anything. Re-run until only deliberate overlaps remain (a title hit, the turn).
- **Hits sit in the pause after their word**, never on it; a hit's tail stops at the next shot; beds (hums, drones) under a key line come down to about 0.1-0.15 gain.
- **Every effect on its picture frame**: a contact's sound on the contact frame (one that trails reads as lag); J- and L-cuts only where designed.
- **One loudest moment, on the payoff**; the ending takes away.
- **Narration takes**: a take much longer than its words should be has inserted pauses. Find them with `ffmpeg -i voice.wav -af silencedetect=n=-40dB:d=0.6 -f null - 2>&1 | grep silence_`; regenerate sentence by sentence rather than re-rolling the whole take.
- **Sound from frame 0** when the film opens on a hook (no silent lead-in), unless silence is the stated creative choice.
- **Subtitle timing**: take the words from the script and only the times from the aligner (it mishears names and numbers, so never trust its spelling). Each chunk is a single line of 2-4 words; start a new one at punctuation or wherever the voice rests longer than 0.35 s.
- **A human listens** to the final encoded mix from start to end while watching. You cannot hear: meters, correlation and a silent contact sheet never establish a listening pass. Until a person has listened, the listening item is `not_checked`.

## (g) Delivery gate

On the exact file you will send, for every ratio delivered. On the Remotion studio, `python engines/remotion-studio/scripts/master.py <slug>` renders, runs a two-pass loudness normalisation to -14 LUFS with a -1.5 dBTP ceiling (video stream copied untouched, AAC 256 kbps at 48 kHz, faststart), writes `out/<slug>/report.json` (length, loudness, true peak, cuts per minute, credits) and prints `loudness OK` when the result is within 0.5 LU of -14 and the true peak is -1 dBTP or lower. Then verify independently:

```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,profile,width,height,pix_fmt,r_frame_rate,sample_rate,channels,start_time,duration -show_entries format=duration -of compact film.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 film.mp4   # frame count
ffmpeg -hide_banner -nostats -i film.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | tail -12           # I (LUFS) and true peak (dBFS)
ffmpeg -hide_banner -nostats -i film.mp4 -vf "blackdetect=d=0.05:pix_th=0.10" -an -f null - 2>&1 | grep black_start
ffmpeg -v error -i film.mp4 -vf "select=eq(n\,0)" -frames:v 1 first.png                                      # first frame
ffmpeg -v error -sseof -0.5 -i film.mp4 -update 1 last.png                                                   # last frame
ffmpeg -v error -ss 3.45 -i film.mp4 -frames:v 1 spot-3.45.png                                               # a subtitle spot check
ffmpeg -v error -ss 7.5 -t 1 -i film.mp4 -filter_complex "[0:a]showwavespic=s=1500x120[w]" -map "[w]" -frames:v 1 wave.png
ffmpeg -v error -ss 7.5 -t 1 -i film.mp4 -an -vf "fps=15,scale=240:-1,tile=15x1" -frames:v 1 strip.png      # wave + strip: a hit against its frame
```

| Check | Target |
|---|---|
| Resolution | as briefed: 1920x1080, 1080x1920, 1080x1080 or 1080x1350; even dimensions |
| Frame rate | as authored (24, 25 or 30), constant |
| Video | H.264 (High), yuv420p, faststart for the web |
| Audio | AAC, 48 kHz; stereo unless mono was chosen |
| Duration | the planned length to within one frame; frame count = seconds x fps |
| Streams | both start at 0; audio and video durations agree to within about two frames |
| Loudness | -14 LUFS integrated within ±0.5 for social and YouTube; a gentle film or a 30 s short may master at -16; anything outside -19 to -13 is wrong |
| True peak | -1 dBTP or lower, measured on the encoded file (the encode can raise peaks) |
| A/V sync | at every designed hit (impact, press, payoff) and at 25, 50 and 75 % of the film, the sound's onset sits on its picture frame (waveform strip against frame strip) |
| Subtitles | at three or more spot-checked frames (start, middle, end, plus any fast exchange) the words on screen match the words being said; one line; never on a face; inside the safe area with descenders clear of the edge |
| First frame | composed and in motion, not black unless the brief says so; it is the thumbnail and the first impression |
| Last frame | the intended end picture; no flash of anything after it; a fade, if any, completes |
| Loop seam (loops) | frame L rendered separately equals frame 0; the last-to-first step changes no more than about twice the median step |
| Dead air, black, pops | the scan in gate d shows only declared holds and designed flashes; blackdetect shows only intended black |
| Leftovers | no placeholder images, debug overlays, watermarks or safe-area guides |

## (h) Craft bar and anti-slop

The test: would a proud human animator ship this, or is it mechanical shape assembly? These tells make work read as AI-made or template-made. This table is the picture and motion half; the script, ideas and stock metaphors, voice, sound, video-model prompts and packaging are in `anti-slop.md`, and `scripts/slopcheck.py` counts the tells that can be counted (the UI ones below included).

| Tell | What passes |
|---|---|
| Subjects built from ellipses and capsules | hand-placed control points over real anatomy and a named reference |
| One style recoloured to pass as another | the mark, the edge and the order of marks change, not only the palette |
| Things fade or scale up from nothing | marks are made in the order a hand makes them; things arrive from behind something, or are written |
| People with rubber joints, mitten hands, floating feet | a canon (heads tall for the age), joints within limits, five fingers where seen, weight over the feet |
| The same character drawn differently from shot to shot | one character module, posed by every shot, never redrawn |
| Everything moving at once | one hero motion per moment, the rest staggered or still |
| Linear easing, everything at one speed, things stopping dead | eased keys, varied timing, anticipation, overshoot and settle |
| Both sides doing the same thing at once | one side leads by a few frames |
| A hold that is a frozen frame | the camera may creep; the subject keeps breathing |
| A loop playing in place, called "alive" | real travel through a world that changes as the subject moves |
| Glows, gradients, sparkles, lens flares, light leaks, bokeh discs, glitch, light sweeps | one named light in the scene; effects with a cause in the picture |
| Particle bursts and confetti on everything | dust or splash born at a real contact |
| Fact cards, chips, stamps, meters, floating labels, full-screen type, title cards | the fact acted out by characters and props; at most one short in-world label at a time, timed to its word; plain subtitles (format exceptions, such as one launch end card: `visual-grammar.md` section 8) |
| Words over busy art, a face or the UI | type on its own frame, or on a calm area or plate |
| A row of style vignettes | one arc; the medium changes only when the story changes state |
| Boxes and arrows standing for an idea | a real machine or action that does what the idea says while you watch |
| Unmatched hard cuts, sharp swooshes, cross dissolves between unrelated pictures, the same transition every time | a gentle move or a matched cut; something carried across every seam; a different hand of moves per film |
| Even scatter, one prop stamped many times | hand-placed drifts with rests, several authored variants |
| Decoration | every element has a one-line reason or it is not drawn |
| Generic stock motion (pulsing, floating, shimmer, everything sliding in from a different side) | motion that explains something; one entrance pattern |
| Real-word filler text the eye tries to read | greeked lines, or one real line then filler |
| Counts that change for no reason | keep the count, or show why it changes |

**Template check**: swap the subject or product name for another one. If the film would still fit, push the story, the world and the one signature detail harder until it could only be this film.

UI tells inside a film or a web animation (from unslop): purple-to-blue gradients, gradient text, coloured glows, emoji as icons, sparkles for anything AI, glossy blobs and orbs, uppercase tracked labels, `animate-pulse` on things that are not live, `transition-all`, `hover:scale` on cards, bouncy springs on simple controls, parallax and floating loops, everything flying in on load. Fix by the UI rules in `motion-principles.md` section 14.

## (i) AI-video-model output

When shots come from a video-generation model rather than code, judge the real encoded footage. **A correct prompt does not count.** Neither does an attached reference, an unchanged fixed prompt or a matching palette. Generating, prompting and assembling the clips: `engine-ai-video.md`.

- **Setup**: lock the character and style descriptions as fixed blocks reused word for word in every generation; change only the scene block and the timed action and camera block. Attach the approved image as an identity and style reference (not as the first frame unless that is intended) and record which file went in which slot. A text-only generation is a diagnostic, never reported as a reference-matched result.
- **Generate per scene**: a single generation holds together for about 10 s; a longer film is split into scenes. For a redo, use this film's own accepted frames as the reference; they match better than outside art.

| Gate | Reject when |
|---|---|
| Identity and connections (every shot, turn, bend and join) | head or neck gaps, detached hands or limbs, extra joints or fingers, the face, hair, costume, body fill or head size changing, a prop appearing that nobody placed |
| Drawing and cross-scene stability (compare each scene with the reference at similar head size) | smooth 3D shading, gloss or photoreal surfaces in a flat style, a generic sepia or monochrome filter standing in for the style, a scene flatter or busier than the rest |
| Acting, contact and story meaning (watch at normal speed) | a beat without a visible cause, action and reaction; idle poses disguised by camera moves; arbitrary flailing; foot sliding; floating props; elastic bodies; beats in the wrong order |
| Camera, editing and rhythm | repetitive drifting shots, unexplained jumps, empty holds, cuts too frantic to read the gag |
| Text | any lettering, signage or numbers the model drew (models garble them); all text is added in post |
| Final sound and file | doubled model audio, abrupt cut-offs, clipping, unintended silence; plus the delivery gate |

**Repair**: fix only the offending scene or action; keep accepted shots and audio untouched; re-check the affected interval and its neighbouring cuts; then review the whole changed assembly once more. Label sampled frames as sampled; they never stand in for full playback.

## (j) Honest reporting

| You can measure | Needs a human (say so) |
|---|---|
| duration, fps, resolution, codecs, frame count | whether it is moving, funny, beautiful |
| loudness, true peak, voice-to-effects margins | whether the mix sounds right; whether music fits |
| dead-air floor, pops, freezes, cuts per minute | whether a hold feels alive or a creep reads as still |
| determinism (frame hashes), seam speed, foot drift in the rig | whether the acting reads at normal speed |
| subtitle words at spot-checked frames | the whole film watched once at 1x with sound |

You cannot hear the audio or watch the film move; every claim about them comes from a measurement or a person, and the report says which. When the tool cannot play or listen continuously, keep those items `not_checked`, state the limit, and hand over the smallest review the person can do (for example: "watch 0:18-0:24 with sound; the hit should land as her foot touches").

**Handover (copy and fill):**

```md
File: <path> (sha256 <hash>), <W>x<H>, <fps> fps, <s> s, H.264 + AAC, <LUFS> LUFS, true peak <dBTP>.
Measured: <checks that passed, with numbers>.
Reviewed by eye: <stills, grids, strips looked at>. Fresh critic: <rounds used>, last verdict <..>, scores <..>.
Not checked by me: <listening, full-speed viewing, ...>, needs you: <the smallest review>.
Left open: <P1/P2 items, why>.
What I would still change: <one or two things>.
Costs: <paid credits or API usage, if any>.
```

## Pre-handover checklist

```md
- [ ] Brief gate passed; story in three sentences written in the brief.
- [ ] Storyboard: every still opened at full size; board checklist passed for each ratio.
- [ ] Look still and (if scored) music sample approved; nothing else sent for approval.
- [ ] Motion: grids and seam strips read; dead-air and pop scan answered; motion checklist passed.
- [ ] Fresh-critic loop run on the full render; ledger written; no open P0.
- [ ] Sound: mix check clean or overlaps deliberate; hits on frames; a human has listened (or marked not_checked).
- [ ] Delivery table passed on the exact file, per ratio; subtitles spot-checked at 3+ frames.
- [ ] Craft bar and template check passed; `slopcheck.py` on the episode, the `.srt` and any changed code shows no FAIL, and every allowed finding has its reason.
- [ ] Report says what was measured, what was looked at, what was not checked.
```

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| The person approves fragments for days and still has no film | too many gates | three approvals: look, music sample, final; build end to end after the look |
| A check passed and the problem was still there | it ran on an older file, or could not look and reported success | re-run on the exact delivered file; a blind check is a fail |
| The reviewer finds what the builder meant, not what is there | self-review | a fresh critic with no build history, every round |
| Review loop never converges | open-ended rounds | stop at `ship` or after round 3; report what is left |
| The critic praises what the person already rejected | the critic was not given the person's notes | include their earlier rejections verbatim in the brief |
| "Fixed" items reappear | marked fixed from the code, by the builder | the new critic marks fixed only after looking at the named frame |
| The dead-air tool passes, the film still feels static | a slow camera creep changes every pixel | judge holds on the contact sheet by eye; give the subject life |
| Subtitles drift from the voice | timings spread by word length, or text taken from the aligner | script text, aligner times; spot-check the final file |
| Words buried under effects | hits on the word, beds too loud under key lines | hits in the pause after the word; beds down; re-run the mix check |
| The 9:16 version has cut-off heads, captions on faces | framing inherited from 16:9 | design each ratio natively and check it separately |
| An AI-generated scene looks right in stills but wrong in motion | sampled frames only | watch at normal speed; check turns, contacts and joins frame by frame |
| Characters drift between AI scenes | prompts paraphrased, or no reference attached | fixed character and style blocks word for word; attach the approved reference; redo from this film's own accepted frames |
| A long TTS take has odd gaps | the model inserted pauses | silencedetect; regenerate per sentence |
| A render differs between runs | randomness or clocks in frame code, or a cache keyed on too little | seeded random only; no `Date` or `Math.random`; cache keys name everything the pixels depend on |
| A gate failed once and passed on re-run | an intermittent fault | do not re-run until green and say nothing; investigate and report it |
| "Done" while listening was never possible | a meter treated as a listen | mark listening `not_checked`, ask the person to listen |
| The film is clean on every meter and still reads as AI-made | stock lines, first metaphors, preset sounds; nobody ran the slop pass | `anti-slop.md`: the three tests, `slopcheck.py`, the Specific line |

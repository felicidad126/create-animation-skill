---
name: create-animation
description: Make short animated videos and animations end to end, from a one-line idea or a script to a mastered MP4 (16:9, 9:16, 1:1, 4:5) - story, voice, word-timed shot list, storyboard stills, code-drawn animation, sound and QA with an anti-slop pass (no AI-sounding script, stock metaphors, whooshes or clickbait captions). Bundles a ready Remotion + SVG studio (stick-figure and "What if...?" explainers, faceless story shorts, subtitles, free or ElevenLabs voice) and runbooks for anidoodle's 32 code-drawn styles and 3D motion graphics, blocky 3D in Blender, AI video models (Veo, Kling, Runway, Sora) with locked characters, cloning a reference animation frame by frame, and motion-design rules for UI animation. Use whenever someone wants an animation, animated video, cartoon, short, Reel, TikTok, explainer, motion graphic, animated loop or logo, stickman video, or says "buat animasi", "bikin video animasi", "animasi pendek", "kartun", "video explainer", even from a single line.
---

# create-animation

One skill for short animation, merged from eight specialist skills (credits: `NOTICE.md`). It carries the craft
(story, look, motion, sound, review) and a working engine, so an idea becomes a finished, checked film instead of a
pile of fragments. Read this file fully, then only the references your job needs. `<skill>` below means this folder.

## 0. Intake: ask only what the request leaves open

Ask one question at a time, recommendation first; if the person says "you pick", pick and say why in one line.
Write the answers into the brief (`story-and-script.md` §1 has the template) before drawing anything.

| Decide | Default when unsaid |
|---|---|
| **What** it is: story short, explainer, "What if...?", product/launch film, loop or animated logo, UI micro-interaction, a clone of a reference | from the request |
| **Format** | 9:16 1080×1920 for Shorts/Reels/TikTok or "short"; 16:9 1920×1080 for YouTube or a presentation; 1:1 or 4:5 for feeds |
| **Length** | 20-30 s for shorts (the median of top animated Shorts is ~24 s), 15-25 s for a What-If episode, 30-60 s for a story |
| **Language** of script, voice and subtitles | the language the person writes to you in (Bahasa Indonesia if they write in it) |
| **Style** | `styles-catalog.md`; default: the bundled dusk stick-figure look |
| **Sound** | narration + plain subtitles + effects + a music bed; ask before spending any paid credits |
| **Ending** | a question to the viewer (engagement) or a twist (story); loops return to their first frame |

## 1. Route: pick the engine, then read only its references

| Making | Engine | Read |
|---|---|---|
| Story short, faceless channel video, explainer, "What if...?", stickman, a fact acted out | **Bundled Remotion studio** (default) | `references/engine-remotion.md` + the craft files below |
| One of 32 hand-made-looking code styles (woodcut, sumi-e, pixel art, paper craft...), stills, loops, a drawing that draws itself, 3D motion graphics with type, launch/brand films, interactive web art, composed scores | anidoodle, fetched from upstream | `references/engine-canvas-anidoodle.md` |
| Blocky 3D characters (original figures in a Roblox-like look), vertical 9:16 | Blender kit, fetched from upstream | `references/engine-blender-blocky-3d.md` |
| Painterly or fluid continuous footage from a text/image-to-video model (Veo/Flow, Kling, Runway, Sora...), or layered code compositing at zero cost | video model scene by scene ("Engine A"), or code layers ("Engine B") | `references/engine-ai-video.md` |
| "Make it move exactly like this" (a site, a video, a gif, a Lottie), or a shot that should move like a reference clip | the person's stack + capture/compare tools | `references/clone-reference-motion.md` |
| UI animation: buttons, modals, page transitions, loaders, scroll effects (CSS, Framer Motion, GSAP, Lottie) | the person's codebase; no video pipeline | `references/motion-principles.md` §14 and §4-5, `references/quality-gates.md` (h) |

Craft references, for every film whatever the engine:

| File | Read it when |
|---|---|
| `references/story-and-script.md` | the brief; premise; a structure (What-If 7-beat, hook-problem-twist-payoff, viral 5-beat, survival serial, dialogue skit, transformation with a returning token, explainer, long film); word budgets; facts; originality |
| `references/visual-grammar.md` | formats and safe zones; characters and consistency; light; staging; acting ideas out; the text rule; shot sizes, angles, moves; pace; the storyboard checklist |
| `references/styles-catalog.md` | picking or matching a style, and which engine renders it |
| `references/motion-principles.md` | animating: timing, easing, springs, the 12 principles as keyframe recipes, choreography, camera, seams, loops, UI motion, TypeScript helpers |
| `references/voice-and-captions.md` | narration (ElevenLabs, Kokoro, own recording), word timings, cue math, subtitles and `.srt` |
| `references/sound-and-music.md` | effects as events, ambience, music plans, levels, loudness, ffmpeg recipes |
| `references/quality-gates.md` | every checkpoint, the approval budget, the fresh-critic loop, delivery checks, the anti-slop craft bar, honest reporting |
| `references/anti-slop.md` | writing any script, caption or video-model prompt, and at every gate: the tells of a film made by default (AI-sounding lines in English and Indonesian, stock metaphors, voice, sound, prompts, packaging), the three tests, `slopcheck.py` |

## 2. The laws (the eight sources agree on these; details in the references)

**Story**
1. **Every film has a point.** One premise; say it in three sentences (setup, turn, payoff) and name the second it
   turns, or it isn't ready. A token or image planted early returns at the end.
2. **Every line is a picture and reads with the sound off.** Ideas and facts are *acted out* by characters, props,
   light and camera. If a line needs a caption to make sense, rewrite the line.
3. **Original and true.** Genres and formulas are free; a channel's or studio's characters, titles, costumes and look
   are not (search the premise first; no real people or brands). Describe studio-named styles by their qualities.
   Every number is worked out from a primary source and logged before it goes in the script. Never claim a creator
   made their work with these tools.

**Look**
4. **The only always-on text is plain subtitles**: one line, one colour, no karaoke highlight, never over a face,
   inside the safe zones (9:16: clear of the top 14 %, bottom 25 %, right 14 %). In-scene text at most one short
   piece on a prop, timed to its word. Never fact cards, floating labels, chips, stamps or title cards.
5. **Build each character once** (rig, model sheet, fixed prompt block) and pose it in every shot; never redraw it.
6. **One motivated light and one bright element per frame**: the face or the story object carries the colour and
   detail; everything else is quieter. A style is a way of making marks, not a palette swap.
7. **Compose each format natively**, never crop one into another. Neighbouring shots never share size and angle.

**Motion**
8. **Frames are pure functions of time.** No clock, no unseeded randomness; capture by seeking frames, never by
   screen recording. That keeps renders reproducible and lets shots reverse, hold and re-render cheaply.
9. **Motion is acted, not tweened.** Anticipate, act, overshoot, settle; never linear for movement; one motion
   personality per film; one hero motion at a time; something visibly changes every second from frame 0.
10. **Pace for the platform.** Shorts: 27+ cuts a minute in the opening, nothing static over ~3 s without action
    inside it; story films cut roughly every 2.5-4 s. Give a shot a single slow, eased push-in; save shakes for
    real impacts; every seam carries something across.

**Sound**
11. **The voice is the clock and the king of the mix.** Sound from frame 0, first word within 0.5 s, cuts and hits
    cued to words, not seconds. One sound per visible action; hits land in the pause after a word, never on it;
    music ~12 dB under the voice. Master to -14 LUFS (-16 for gentle 30 s narration), true peak ≤ -1 dBTP,
    measured on the encoded file.

**Process**
12. **Storyboard before animation.** Prove the look on one still, then one still per shot on a contact sheet,
    opened at full size, before any video render.
13. **Measure what you cannot perceive, and say so.** You can't hear the mix or watch it move: claims are
    measurements (loudness, word timings, frame grids, transcripts of the voice) or a person's judgement. A fresh
    critic that saw none of the building reviews the work: biggest problem first, at most three rounds.
14. **Spend approvals and money carefully.** At most three human gates (the look still or storyboard, an 8 s voice or
    music sample, the final film). Estimate any paid call and get a yes first; report credits spent. Keys by
    environment-variable name only; never print, paste or commit one.
15. **No default nobody chose.** Every line, picture, move and sound earns its place in *this* film: it fails the
    swap test if another subject would fit it unchanged. Run the slop pass (`anti-slop.md`) on the script before any
    voice credit, on the storyboard and on the final; `slopcheck.py` counts what can be counted. Fix slop by
    replacing it with something concrete, never by adding decoration.

## 3. The pipeline (default engine; the other runbooks map onto the same stages)

Once per project: `cp -r <skill>/engines/remotion-studio/studio ./animation-studio && cd animation-studio && npm install`
(more in `engine-remotion.md` §1). Scripts live in `<skill>/engines/remotion-studio/scripts/` and run from the
studio folder. Then, per film `<slug>`:

1. **Brief and script.** `python <scripts>/new_episode.py <slug> --format 9x16 --lang id` scaffolds an episode that
   already renders. Pick the structure (`story-and-script.md`), write `script` and `science` in
   `src/episodes/<slug>/episode.json`, and read it aloud at pace (2.5-3 words a second). Then
   `python3 <skill>/scripts/slopcheck.py src/episodes/<slug>` and fix every FAIL (and every WARN you cannot defend)
   before any voice is made (`anti-slop.md` 3). Show the script and carry on; wait only if the person asked to
   approve it.
2. **Voice.** ElevenLabs: `voice.py <slug>`. Google Chirp 3 HD (natural Indonesian, 1 M characters a month free):
   `voice_cloud.py <slug>` (`--samples` first to pick a voice). Own recording or any file:
   `voice_local.py <slug> --audio narration.wav --lang id` (whisper times every word; text stays the script's). No
   voice yet: `voice_local.py <slug> --estimate`. Check the printed length and word times.
3. **Shot list.** One shot per picture (about 9-14 for 20-30 s), varying size and angle every cut
   (`visual-grammar.md` §9-10). Fill `shots`, `edit` (each cut cued on its word) and `fx`; run `plan.py <slug>` and fix
   every pace warning before drawing.
4. **Storyboard.** Write `shots.tsx` (each shot right at its `key` frame for now); `npx tsc --noEmit`;
   `node <scripts>/stills.mjs <slug>`; `python <scripts>/board.py <slug>`.
5. **Self-check the stills** with the storyboard gate (`quality-gates.md` (b)), shot by shot at full size, including
   the stock-metaphor and kit-default tells (`anti-slop.md` 4); fix and re-render only the failing shots. If the
   person is in the loop, show `storyboard.jpg` now (approval gate 1).
6. **Animate** each shot from its key pose (`motion-principles.md` §6-7). Draft with `master.py <slug>`, read
   `motiongrid.py <slug> <shots>` sheets like a flipbook, run `python3 <skill>/scripts/motionscan.py <draft.mp4> 30`
   for dead air and one-frame pops, and fix until the motion gate (d) passes.
7. **Sound.** Events cued to picture, ambience, a music bed, levels (`sound-and-music.md`); `sfx.py <slug>` (the
   bundled library clips are free), then `mixcheck.py <slug>` until only deliberate overlaps remain; `slopcheck.py`
   on the episode again counts whooshes on cuts, risers and the music brief (`anti-slop.md` 6).
8. **Master and review.** `master.py <slug>` → `out/<slug>/<slug>-final.mp4`, `<slug>.srt`, `report.json`. Run the
   delivery gate (g) and `slopcheck.py` on the episode and `out/<slug>/<slug>.srt`, then send a fresh critic subagent
   over the storyboard and frames of the final file (e); fix the biggest problems, at most three rounds, logged in
   `ledger.md`. No subagents on this host: do gate (e)'s cold read and say it was a self-review.
9. **Hand over** (below).

## 4. Hand-over

In the person's language, give:
- the final file path (plus `storyboard.jpg` and the `.srt`), with format, length, fps and loudness from the report;
- paid credits used (ElevenLabs or video model), or "free";
- what was verified by measurement and what still needs a human: they should watch it once with sound;
- a one-line caption or title for posting in plain words, no emoji wall or #fyp (`anti-slop.md` 8), and anything you
  would still improve. The report itself is numbers and plain words, never self-praise.

## 5. Files in this skill

| Path | What |
|---|---|
| `engines/remotion-studio/studio/` | the Remotion project to copy: engine (cast, sets, props, light, captions, formats), offline fonts, ~40 sound clips, two example episodes (`rewind`, `copy-paste`) |
| `engines/remotion-studio/scripts/` | `new_episode.py`, `voice.py`, `voice_cloud.py`, `voice_local.py`, `plan.py`, `stills.mjs`, `board.py`, `sfx.py`, `mixcheck.py`, `motiongrid.py`, `master.py`, helpers in `wi.py` |
| `scripts/` | engine-independent helpers, each tested: `slopcheck.py` (counts the anti-slop tells in a script, `.srt`, brief, prompts, caption, sound plan or code; English and Indonesian), `motionscan.py` (dead air, frozen frames, one-frame pops in any video), `stemcheck.py` (where music or effects crowd the voice), `bgm.py` (a free seeded music bed that turns from minor to major), `capture_html.js` (an HTML page exposing `window.__renderAt(t)` to an MP4, frame-exact, with Playwright) |
| `references/` | the craft and engine runbooks listed in section 1 |
| `evals/` | four test cases (a free 9:16 short, a UI button, an AI-video prompt package, an Indonesian script without slop) for `claude plugin eval` |
| `README.md`, `NOTICE.md` | an overview for the team (Bahasa Indonesia); sources and licences |

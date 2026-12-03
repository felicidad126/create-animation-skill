# Sound and music

Short animation is dense with sound: every visible action has its effect, a bed fills every gap, the music marks the
sections and drops out for the turn. You cannot hear any of it, so every choice is written down as a number, every
number is measured, and a human listens once before it ships.

**Contents:** 1. The sound plan · 2. Events cued to picture · 3. Where hits land · 4. Signature, risers, silence ·
5. Ambience · 6. Music beds · 7. Music gets a plan · 8. Levels and ducking · 9. Loudness and mastering · 10. The mix
check · 11. Free fallbacks · 12. Licences · 13. ffmpeg reference · Traps

## 1. The sound plan (write it before generating anything)

| Layer | What | Rule |
|---|---|---|
| Voice | narration or dialogue | the reference level; nothing masks a word (`voice-and-captions.md`) |
| Music bed | one style, a mood per section | under the voice, up in the gaps, out for the turn |
| Ambience | one bed per location | cut with the location; never digital silence |
| Effects | action, signature, reaction | one event per visible action; hits in the pauses |

Per beat, four effect layers: the **action** (a step, a catch), the **signature** (the power's or the film's own sound
every time it happens), the **reaction** (a gasp, a laugh, a sparkle) and the **room** (the ambience). In the bundled
studio the plan is the `sound` section of `episode.json`:

```json
"sound": {
  "clips":   {"pop": ["a cartoon speech bubble pop, short and bright", 0.5],
              "room_tone": ["quiet indoor room tone in the evening, faint distant city hum, no voices", 12.5]},
  "events":  [["S1", "room_tone", 0.12, "onset", "S9"], ["S2+12", "pop", 0.5], ["S9", "title_boom", 0.35, "peak"],
              ["paste+2", "pop", 0.5]],
  "repeats": [{"at": "S15+48", "clip": "bulb_pop", "n": 10, "every": 2, "gain": [0.14, 0.26], "pitch": [0.85, 1.18]}],
  "music":   {"clip": "music", "until": "S10"},
  "levels":  {"sfx_lu": 1.5, "music_lu": -9.5}
}
```

An event is `[cue, clip, gain 0..1, align, until]`: the cue is a shot (`S3+2`), a word (`paste+2`), a frame (`f:46`) or
seconds (`s:1.5`); clips are peak-normalised first so gains compare; `align` is `onset` (the attack lands on the cue,
default) or `peak` (the loudest moment does: whooshes, booms); `until` cuts the clip with an 80 ms fade.
`repeats` plays one clip many times, each a little different in pitch and gain.

```bash
# from the studio folder
python <skill>/engines/remotion-studio/scripts/sfx.py <slug> --dry   # clips cached vs to generate, no API call
python <skill>/engines/remotion-studio/scripts/sfx.py <slug>         # generate, place, level; prints credits used
python <skill>/engines/remotion-studio/scripts/mixcheck.py <slug>    # words crowded by effects or music
python <skill>/engines/remotion-studio/scripts/master.py <slug>      # render, -14 LUFS, report.json
```

Generated clips are cached in `library/sfx/` by name, prompt and length and shared by every later film: check the
library first and reuse a clip by giving it the same name, prompt and length.

## 2. Events cued to picture

- **One event per visible action, and only for real changes**: a press, an arrival, a landing, a reveal. A cut that
  is only an edit stays silent. If you cannot say what a cue marks, cut it.
- **Cue relative to the shot or the word, not to absolute seconds**, so retiming the voice never breaks the sync.
  Better still, keep one event list that both picture and sound read: id, the spoken cue, actor or object, the
  anticipation, the contact frame, the reaction, the settled state, and its sound (or the reason it has none).
- **Land contact sounds on the contact frame.** Within a frame either side reads as one event; a soft lead-in reads
  as anticipation; a sound after its picture reads as lag, the one sync error every viewer notices. Story sounds may
  start 0-2 frames before the visual.
- **Align by the attack, not by the file start.** Generated clips arrive with leading silence or repeats: trim each to
  its first clean hit (find it with `silencedetect`, section 13) and keep the untrimmed original. A whoosh peaks on the
  frame of the fastest movement; a riser ends on its frame; a paper slide's hit is the landing.
- **Density**: at most two one-shots sounding at once (no more than two cues in any 100 ms); the lower-priority one
  yields. A sound on the kick drum merges into it: fine to start a groove, mud anywhere else.
- **Cut tails**: a short hit's tail runs into the next word; end it at the next shot (`until`).
- **No two repeats identical**: vary pitch (about 0.85-1.3x) and level (about 1 dB) per repeat, from a seed so the
  render is repeatable. Repeats of the *same UI action* are the exception: every press of a button is the same click.
- **Sound across a cut**: a place's ongoing sound may lead the picture by 0.3-0.8 s (J-cut) or trail it by 0.5-1.5 s
  (L-cut); the music can pre-lap a section by a beat. A hit never moves.

## 3. Where hits land relative to words

- **A hit that illustrates a word lands in the pause after it, never on it.** Pops placed on the word "Paste" covered
  it; moved 4-6 frames later, into the gap, the word read and the pop answered it. Move the picture with the sound:
  the thing appears with its sound, after the word.
- Time the picture's action into the pause too (a character snaps awake about 10 frames into the shot, after the word).
- Big hits only in voice pauses. Deliberate overlaps that may stay: the title boom, the drone on the turn.
- Beds under key lines (the fact, the last line) stay low: gain 0.1-0.15. A rising hum under the science line buried it.
- Whooshes on cuts: one style puts a soft whoosh 2 frames before most cuts (stick-figure); another keeps edits silent
  and never runs a constant bed of whooshes (anidoodle). Default: silent cuts; a soft whoosh (gain 0.2-0.3) only when
  something moves across the cut.

## 4. Signature sound, risers, impacts and silence

- **One signature sound per film**, the same clip every time its thing happens (the power's sound, a goat, a cash
  register), so the viewer hears the rule. Do not decorate every beat.
- **One riser and one impact per film**, for the big reveal. A second riser halves both.
- **The turn**: a low hit (drone or boom) on its first frame, the music cut on the same frame, and one detail sound
  repeated through it (bulbs dying, breakers switching off).
- **Silence is a tool.** Cut the music a beat before the title boom or the turn so the hit lands in a gap. Use one or
  two hard silences of about 0.4 s, at most, before a switch from a light section to a tense one (a tape-stop into
  the silence sells it). Declare every intended silence so the checks do not call it a hole.
- **The ending breathes**: the music settles or lets its last chord ring to the last frame. Never a cut-off, never dead
  air after the last sound.

## 5. Ambience

- One bed per location, starting on the location's first shot and cut with a short fade where the next location
  starts. Something is always audible: an effects-only film sits on room tone 22 dB under its cues, from the first
  frame to the last, nearly mono so a phone keeps it.
- Generated ambiences come back short (a "rain" request returned 2 s) and long ones cost the most (five clips including
  19 s of ambience cost 775 credits). Reuse a library bed, synthesise one (section 11), or extend a short clip by
  alternating it forward and reversed with 0.5 s crossfades over a quiet noise floor.
- Make loop beds without fades; add the fade-in and fade-out once, at the film's start and end.
- Keep everything under about 120 Hz in the centre; give every low sound some content above 150-200 Hz or a phone
  speaker loses it.

## 6. Music beds

- **What-If**: a light bed under the cold open (playful, quirky, about 110 bpm) that cuts out at the turn.
- **Mood per section, snapped to the nearest cut** (Blox): playful, warm, triumph, suspense, dark, sad, a hit, or
  none. A narrated story might run playful, then suspense at about 60%, then dark for the last 10%.
- **Write a music brief per film**, not a fixed song reused: genre and tone, tempo, the emotional turns and where they
  fall, the music's role against speech, sparse and busy sections, and the planned rests. Worked shapes: low 72 bpm
  piano with a clock and a heartbeat, building from 0:35, switching at 0:40 to 108 bpm drums, strings and a bright
  synth; or a D-minor drone with sparse piano that turns to an F-major music box on the reveal.
- **Under a voice**: leave the 1-4 kHz band to the voice; keep the lead sparse and low-mid or silent and let the
  chords carry the harmony. Music sits behind intelligible speech but stays audible.
- **Prompting a music generator**: describe the sound, never the story. Say "Instrumental only", the length, the
  genre, the mood, 2-4 instruments, the tempo (twice: in a tempo line and in the style), how the energy moves, and the
  sections with times; ask for a designed stop ("hard stop, one beat of silence") where the picture holds its
  breath. Timestamps are wishes: ask for 3-4 takes and let the person pick by ear. Examples: "playful quirky cartoon
  background music, pizzicato strings, glockenspiel and soft bass, light and curious, 110 bpm, no vocals" (What-If's
  bed); "Instrumental only, 40 seconds, tempo 84 BPM. Patient, dark suspense at 84 BPM: a low cello drone, sparse felt
  piano and a soft heartbeat kick. Thin and quiet under a narrator. 0:00-0:24 slow build; 0:24 one bar of near
  silence; 0:25-0:40 a rising string line to the end, closing on one low piano note." Effect prompts: name the
  physical source, the material and the length ("a ceramic mug smashing on a wooden
  floor, shards scattering, 1 second" beats "smash sound"); add "cartoon" for exaggerated comedy sounds, "short" for
  one-shots, "no voices" for ambiences. Lengths: hits 0.5-1.6 s, ambiences 2-12 s, beds the film's length.
- **Fit the music to the picture**: it ends on its own phrase at the last frame (never chopped, never ending more than
  0.5 s before the picture). Cut a track only at whole bars, with ~12 ms crossfades on downbeats; land key picture
  hits on downbeats.
- **Keep stems** (voice, effects, music, ambience). To change the music, replace only the music stem; never lay a new
  score over an already mixed master.
- **Under someone else's track, effects are unpitched transients** (taps, thumps, ticks, impacts). A tuned chime or
  riser out of the track's key reads as a wrong note.

## 7. Music gets a plan, never an adjective

When you compose (code-built score, a numpy bed, or a detailed generator brief), turn the feeling into numbers:

1. **Brief as numbers**: the use, the length and whether it loops, 3-5 picture beats with their times (the reveal,
   the claim, the cut to the end), and the words the person used for the feeling.
2. **One style and one mood per section.** Styles carry tempo ranges (lo-fi electronic 80-100 bpm, playful 100-150,
   cinematic 60-120, suspense 50-110, ambient 50-80, music box 100-132, chiptune 110-170, nocturne 50-76). Moods are
   rows of numbers:

   | Mood | Tempo (bpm) | Mode, harmony | Register | Articulation |
   |---|---|---|---|---|
   | playful | 120-160 | major, blues; quick changes | C4-F#6 | staccato, rests, stops |
   | curious | 80-110 | dorian, lydian, whole-tone colour | C4-C6 | light staccato, pizzicato |
   | mischief | 100-150 | blues, dorian; chromatic neighbours | G3-F#6 | staccato, slides |
   | tension | 90-130 | harmonic minor, phrygian; pedals, clusters | C3-C5 | ostinato, tremolo |
   | dread | 50-80 | phrygian, aeolian; drones, tritones | C2-C4 | long, slow attacks |
   | eerie | 50-90 | whole-tone, locrian; no cadence | C3-C7 | harmonics, glissandi |
   | hopeful | 80-110 | major; rising sequences | C4-E6 | legato to detached |
   | triumph | 100-140 | major; bVI-bVII-I | C4-F#6 | marcato, accents |
   | tender | 60-80 | major, lydian; suspensions | E4-C6 | legato, soft attacks |
   | melancholy | 50-72 | aeolian; descending bass | G3-G#5 | legato, long notes |

   Tempo and mode are the strongest cues; several cues pointing the same way make a mood unmistakable. Some blends
   never work (joy with dread, playful with grief, calm with tension): use consecutive sections instead, and land a
   big swing on a sync point.
3. **Sketch the arc before any chord**: one tension number 0..1 per section that rises, dips just before the peak (a
   breath or breakdown), peaks on the picture's key frame and releases. Name the climax bar.
4. **A motif of 2-5 notes**, heard 6-12 times and never the same way twice (repeat, vary the last interval, sequence,
   fragment in the build, augment at the climax, last word at the end).
5. **1-3 sync points**, not every cut (hitting every cut is cartoon "mickey-mousing": fine for comedy, tiring
   elsewhere). Choose the bpm so they land on downbeats: a beat is `60 * fps / bpm` frames (120 bpm at 30 fps: 15
   frames a beat, a 4/4 bar every 2 s).
6. **The shape, measured**: a soft way in (the first 2-3 s 5-12 LU under the body, but one sound with a reason from
   frame 0); one loudest moment at least 2 LU over the usual level, a third to two thirds through, on the payoff;
   for 20 s or more, 5-8 LU of loudness range; the ending 8-20 dB under the peak, never the loudest moment in the last
   fifth. A loop's seam differs by no more than 3 LU.
7. **Checks before a human hears it**: the melody's 500 Hz-4 kHz band beats every other part by 3 dB in at least 80% of
   bars; reverb tails sit 10 dB or more under the dry sound; the declared mode matches the notes; no close intervals
   below about C3; never reuse or re-rhythm a shipped or demo score (idioms like a ii-V-I are fine).
8. **The 8-second listen**: one 8-second sample containing the most important mood change goes to the person before
   the full score. If they name a different emotion from the one planned, the plan is wrong, not the listener. Passing
   meters is not an emotion claim: if nobody listened, the delivery says so.

## 8. Levels and ducking

Start here, then let the mix check decide. Sources measure differently, so their numbers disagree; the defaults
below are where they overlap.

| Layer | Starting point | Source spread |
|---|---|---|
| Voice | levelled to -16 LUFS; the reference | per-take -20 LUFS before the master (anidoodle) |
| Music under speech | **12 dB under the voice** | 9.5 LU (What-If `music_lu` -9.5), ~9 (Blox: voice -16, bed -25 LUFS), 15 (anidoodle: 6 down + 9 duck), ~17 (stick-figure: gain 0.2) |
| Music in gaps and after the last line | 4-6 dB above its ducked level | stick-figure 0.2 -> 0.34 after the voice ends, 20-frame fade in, 40-frame fade out |
| Ambience | beds at -30 to -38 LUFS, gain 0.5-0.7 | 0.12-0.16 on peak-normalised generated beds (What-If) |
| Effects (each) | gain 0.25-0.6 on peak-normalised clips | whooshes 0.2-0.3; repeats 0.05-0.26 |
| Effects stem | judged by the mix check, not its integrated loudness | What-If `sfx_lu` +1.5 LU over the voice (a sparse stem's gated loudness reads high; shipped films sat at -1.5 to +1.9); Blox keeps the bus 6 LU under the voice |

- In the studio, `sfx.py` levels each whole stem against the voice: lowering one event's gain raises the others. Lower
  events to change the balance inside the stem; lower `sfx_lu` to give the voice room overall. The loudest stem plays
  at volume 0.8.
- **Ducking**: the music dips 40-60 ms before each line, so the first syllable never lands on full music; holds across
  the gaps between words (merge speech closer than 0.6 s); recovers over about 450 ms. Under an effect: dip 40 ms
  before, back over 280 ms (1.2 s after an impact); the reveal ducks 6 dB.
- **A cue nobody hears is a bug**: each effect must come within 6 dB of the ducked music at its own moment (short
  transients -3 to -6 dB, sustained textures -3 or better). Raise the cue first; deepen the duck only where it matters.

## 9. Loudness targets and mastering

| Film | Integrated | True peak |
|---|---|---|
| Platform shorts and stories (default: YouTube's normalisation target) | **-14 LUFS** | at most -1 dBTP |
| 30 s narrated films and gentle, quiet films | -16 LUFS (stick-figure 30 s; anidoodle gentle styles) | at most -1 dBTP |

Tolerance ±0.5 LU (What-If) to ±1 LU (stick-figure). A film under -19 LUFS fails delivery and under -17 deserves a
look; keep the loudness range at or under about 9 LU. Measure on the **encoded** file: AAC can add up to ~3 dB to a
peak, which is why the ceiling is set to -1.5 dBTP. Encode AAC 192-256 kb/s at 48 kHz.

- **Two-pass loudnorm** (the studio's `master.py` does exactly this, video copied untouched): measure, then apply
  with the measured values and `linear=true`. If the peak ceiling prevents a linear gain (or the target LRA is below
  the source's), loudnorm silently falls back to dynamic mode: add `:print_format=json` to the second pass and check
  that `normalization_type` reads `linear`, and re-measure the output.
- **Measured gain plus limiter**: a one-pass loudnorm can stop short of the target when the true-peak ceiling bites.
  Measure the integrated level, apply `volume=(target - measured)dB`, then `alimiter` at about -1.5 dBFS, and
  re-measure. `alimiter` limits sample peaks, not true peaks: check the true peak afterwards.
- **One-pass loudnorm** is fine for levelling a single stem (the voice to -16 LUFS) before mixing.
- Never fix a peak with a compressor on the master of a gentle score; fix it in the notes (stagger the bass under the
  downbeat, roll the big chord, do not double the climax note).

## 10. The mix check

1. **Words stay clear.** Studio: `mixcheck.py <slug> [--margin 3]` measures the stems at their mix volumes in 0.4 s
   windows and lists each spoken moment where effects or music come within 3 dB of the voice. Fix the words that
   matter (the fact, the last line) by moving a hit into the pause after its word or lowering it. Its windows are
   longer than most pauses: when a flag sits on a word's last syllable, check that word in 0.1 s windows before moving
   anything (a fricative tail under a following hit is not a covered word). A 23 s episode shipped with 14 deliberate
   flags; the first proof clip had 30 at 0 dB. Any engine: export each stem at its mix level and run the checker
   below.
2. **Cues are heard**: every cue within 6 dB of the ducked music at its moment (section 8).
3. **Voice over bed**: a 1-second spot reading during speech should sit 6-10 dB above a music-only second after the
   voice ends (`volumedetect`, section 13).
4. **Shape**: first sound within 0.5 s, no hole over 0.25 s unless declared, the last sound within 0.5 s of the last
   frame, true peak at or under -1 dBTP on the encoded file.
5. **Transcribe the finished mix** and compare it with the script (`voice-and-captions.md`, section 8).
6. **A human watches the final file once, start to end, with sound.** Say what was measured and what was heard.

```python
# bundled: <skill>/scripts/stemcheck.py voice.wav other.wav [margin_db] [window_s]: spoken moments where `other` comes within margin dB
import subprocess, sys
import numpy as np
SR = 48000
def load(p):  # any audio file -> mono float at 48 kHz, through ffmpeg
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
v, o = load(sys.argv[1]), load(sys.argv[2])
margin = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
W = int((float(sys.argv[4]) if len(sys.argv) > 4 else 0.2) * SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
n = min(len(v), len(o)); starts = range(0, n - W, W // 2)
lv = np.array([db(v[i:i + W]) for i in starts])
speaking = np.percentile(lv[lv > -60], 70) - 8             # windows this loud are words, not pauses
for i, a in zip(starts, lv):
    b = db(o[i:i + W])
    if a >= speaking and b > a - margin:
        print(f'{i / SR:6.2f} s  other {b - a:+.1f} dB against the voice')
```

## 11. Free fallbacks (no generator, no credits)

Ambience beds, synthesised with ffmpeg (set `D` to the film's length; each is written at its bed level):

```bash
D=40
# room tone, about -38 LUFS
ffmpeg -f lavfi -i "anoisesrc=color=brown:duration=$D:amplitude=0.4:seed=21" -af "highpass=f=60,lowpass=f=250,loudnorm=I=-38:TP=-6" -ar 48000 -ac 2 amb_room.wav
# city night: low rumble with a faint electrical hum, about -32 LUFS
ffmpeg -f lavfi -i "anoisesrc=color=brown:duration=$D:amplitude=0.5:seed=22" -f lavfi -i "sine=f=100:duration=$D" -filter_complex "[0]lowpass=f=500,highpass=f=40[n];[1]volume=0.015[h];[n][h]amix=inputs=2:normalize=0,loudnorm=I=-32:TP=-6" -ar 48000 -ac 2 amb_city.wav
# rain: bright hiss over a soft low layer, about -30 LUFS
ffmpeg -f lavfi -i "anoisesrc=color=white:duration=$D:amplitude=0.3:seed=23" -f lavfi -i "anoisesrc=color=pink:duration=$D:amplitude=0.3:seed=24" -filter_complex "[0]highpass=f=500,lowpass=f=7000[hi];[1]lowpass=f=400,volume=0.6[lo];[hi][lo]amix=inputs=2:normalize=0,loudnorm=I=-30:TP=-6" -ar 48000 -ac 2 amb_rain.wav
# wind in slow gusts, about -32 LUFS
ffmpeg -f lavfi -i "anoisesrc=color=pink:duration=$D:amplitude=0.5:seed=25" -af "lowpass=f=600,highpass=f=80,tremolo=f=0.15:d=0.6,loudnorm=I=-32:TP=-6" -ar 48000 -ac 2 amb_wind.wav
```

Effects, synthesised (each peaks under -1 dBFS; layer them, then level in the mix):

```bash
ffmpeg -f lavfi -i "anoisesrc=color=pink:d=0.8:amplitude=0.8:seed=7" -af "bandpass=f=1200:width_type=q:w=0.8,afade=t=in:curve=exp:d=0.5,afade=t=out:st=0.5:d=0.3" -ar 48000 whoosh.wav
ffmpeg -f lavfi -i "aevalsrc='0.8*sin(2*PI*(900*t-2500*t*t))*exp(-25*t)':d=0.15:s=48000" pop.wav
ffmpeg -f lavfi -i "aevalsrc='0.7*sin(2*PI*2000*t)*exp(-300*t)':d=0.03:s=48000" tick.wav
ffmpeg -f lavfi -i "aevalsrc='0.7*sin(2*PI*(45*t+6.25*(1-exp(-12*t))))*exp(-3.5*t)':d=1.5:s=48000" -f lavfi -i "anoisesrc=color=brown:d=0.12:amplitude=0.4:seed=9" -filter_complex "[1]lowpass=f=800,apad=whole_dur=1.5[n];[0][n]amix=inputs=2:normalize=0,afade=t=out:st=1.2:d=0.3" -ar 48000 boom.wav
ffmpeg -f lavfi -i "aevalsrc='0.3*sin(2*PI*(200*t+150*t*t))':d=2:s=48000" -f lavfi -i "anoisesrc=color=white:d=2:amplitude=0.2:seed=11" -filter_complex "[1]highpass=f=2000[n];[0][n]amix=inputs=2:normalize=0,afade=t=in:curve=exp:d=1.9" -ar 48000 riser.wav
```

A drone pad (suspense or wonder bed), and a two-section score in numpy (minor suspense that turns major at the turn):

```bash
D=20; ffmpeg -f lavfi -i "sine=f=110:d=$D" -f lavfi -i "sine=f=130.81:d=$D" -f lavfi -i "sine=f=164.81:d=$D" -f lavfi -i "anoisesrc=color=pink:d=$D:amplitude=0.05:seed=3" -filter_complex "[0][1][2][3]amix=inputs=4:normalize=0,lowpass=f=1200,tremolo=f=0.2:d=0.3,aecho=0.8:0.6:80|160:0.3|0.2,afade=t=in:d=2,afade=t=out:st=$((D-3)):d=3,loudnorm=I=-24:TP=-3" -ar 48000 -ac 2 pad.wav
python3 <skill>/scripts/bgm.py bgm_raw.wav 30 18 72 && ffmpeg -i bgm_raw.wav -af loudnorm=I=-21:TP=-3 -ar 48000 bgm.wav   # 30 s, turn at 18 s, 72 bpm
```

```python
# bundled: <skill>/scripts/bgm.py out.wav <length_s> <turn_s> [bpm]: D-minor drone and sparse line, then an F-major music box from the turn
import sys, wave
import numpy as np
out, L, turn = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
bpm = float(sys.argv[4]) if len(sys.argv) > 4 else 72.0
SR, beat = 48000, 60.0 / bpm
rng = np.random.default_rng(7)                       # seeded: the same command gives the same file
n = int(L * SR); t = np.arange(n) / SR; y = np.zeros(n)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)          # MIDI note number to Hz

def tone(m, at, amp, decay, dur=4.0):                # a struck tone: three partials, fast attack, exponential decay
    i = int(at * SR); k = min(int(dur * SR), n - i)
    if k <= 0: return
    s = np.arange(k) / SR; f = hz(m)
    env = np.exp(-s * decay) * np.minimum(1.0, s / 0.004)
    y[i:i + k] += amp * env * (np.sin(2*np.pi*f*s) + 0.35*np.sin(4*np.pi*f*s) + 0.12*np.sin(6*np.pi*f*s))

y += 0.06 * np.clip(turn - t, 0, 1) * (np.sin(2*np.pi*hz(38)*t) + 0.6*np.sin(2*np.pi*hz(45)*t))  # D2+A2 drone
at = 0.0
while at < turn - beat:
    tone(int(rng.choice([62, 64, 65, 69, 70, 72])), at, 0.10, 1.2); at += 2 * beat
k, at = 0, turn
while at < L - 1.5:                                  # chords every 4 beats, an arpeggio on every half beat
    if k % 8 == 0:
        for m in ([53, 57, 60] if (k // 8) % 2 == 0 else [55, 58, 62]): tone(m, at, 0.05, 0.8)
    tone([77, 81, 84, 81, 79, 82, 86, 82][k % 8], at, 0.06, 4.0, 1.5); k += 1; at += beat / 2
y *= np.clip((L - t) / 1.5, 0, 1)                    # 1.5 s fade at the end
y = y / max(1e-9, np.abs(y).max()) * 0.5             # peak -6 dBFS; set loudness with ffmpeg afterwards
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.repeat(y[:, None], 2, 1) * 32767).astype('<i2').tobytes())
```

A score this simple is a bed, not a theme: say so at delivery. One shipped film used exactly this kind of numpy score
(a minor suspense bed turning to a major music box at the reveal) at -21.4 LUFS and mixed to -14.3 LUFS with the voice
clear. Engines with their own synth (a numpy effects bus, a code-composed score) need no third-party audio at all.

## 12. Licences

- **ElevenLabs** (voice, effects, music): the free plan is non-commercial and asks for credit to ElevenLabs; a
  monetised channel or client work needs a paid plan. Music beds cost about 900 credits per 35 s (price it first with
  an estimate-only call); effects about 17 credits each (stick-figure) or about 6 each for short clips (What-If: 12
  clips, 13.5 s, 74 credits).
- **Other generated music** (for example Lyria through the Gemini API, $0.08 a song when checked 2026-10-27): the
  person chooses and pays; state the price before anything runs. Pin each take: its hash, provider, cost, prompt and
  licence in a file beside the music.
- **Licensed or supplied tracks**: keep the rights and credit with the delivery (description, credits file), never
  burned over the picture. A song used in an example film is not a reusable default.
- **Recorded instrument packs**: VCSL recordings are CC0; recorded room impulse responses may require attribution
  (CC BY): carry the credit if you redistribute.
- **macOS system voices**: personal, non-commercial: drafts only. **Kokoro**: Apache-2.0, fine to ship.
- **Synthesised sound** (ffmpeg, numpy, code): yours.

## 13. ffmpeg reference (each command run on ffmpeg 6.1)

```bash
# measure: integrated loudness, LRA and true peak
ffmpeg -hide_banner -nostats -i film.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
# level one stem (one pass)
ffmpeg -i voice_raw.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 voice.wav
# mix: voice, music ducked under the voice, two placed hits (2.35 s and 6.10 s); no automatic normalisation
ffmpeg -i voice.wav -i music.wav -i hit.wav -filter_complex \
 "[0:a]aformat=channel_layouts=stereo,asplit=2[vo][key];[1:a]volume=0.25[bed];\
[bed][key]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=450[duck];\
[2:a]asplit=2[h1][h2];[h1]adelay=delays=2350:all=1,volume=0.5[s1];[h2]adelay=delays=6100:all=1,volume=0.4[s2];\
[vo][duck][s1][s2]amix=inputs=4:normalize=0:duration=first[mix]" -map "[mix]" -ar 48000 mix.wav
# mux the mix under the finished picture
ffmpeg -i picture.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart raw.mp4
```

```bash
# master, two-pass loudnorm to -14 LUFS / -1.5 dBTP, picture copied untouched
IN=raw.mp4; OUT=final.mp4; I=-14; TP=-1.5; LRA=11
ffmpeg -hide_banner -nostats -i "$IN" -af "loudnorm=I=$I:TP=$TP:LRA=$LRA:print_format=json" -f null - 2> pass1.txt
read MI MTP MLRA MTH OFF < <(python3 -c "
import json; t=open('pass1.txt').read(); m=json.loads(t[t.rfind('{'):t.rfind('}')+1])
print(m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh'], m['target_offset'])")
ffmpeg -y -i "$IN" -c:v copy -af "loudnorm=I=$I:TP=$TP:LRA=$LRA:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MTH:offset=$OFF:linear=true" -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$OUT"
# or: measured gain + limiter (when one pass stops short)
I=$(ffmpeg -hide_banner -nostats -i raw.mp4 -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}')
GAIN=$(python3 -c "print(round(-14 - $I, 2))")
ffmpeg -y -i raw.mp4 -c:v copy -af "volume=${GAIN}dB,alimiter=limit=0.84:attack=5:release=50:level=false" -ar 48000 -c:a aac -b:a 256k final.mp4
```

```bash
# find silences (bad takes, padding in generated effects)
ffmpeg -i take.mp3 -af silencedetect=n=-40dB:d=0.25 -f null - 2>&1 | grep -E "silence_(start|end)"
# trim an effect to its first hit, with a 40 ms fade out
ffmpeg -i raw_hit.mp3 -af "atrim=start=0.12:end=0.90,asetpts=PTS-STARTPTS,afade=t=out:st=0.74:d=0.04" hit.wav
# spot level of one second (voice second vs music-only second)
ffmpeg -ss 5 -t 1 -i final.mp4 -vn -af volumedetect -f null - 2>&1 | grep mean_volume
# speed the whole film 1.1x, pitch preserved
ffmpeg -i film.mp4 -filter_complex "[0:v]setpts=PTS/1.1[v];[0:a]atempo=1.1[a]" -map "[v]" -map "[a]" -c:v libx264 -pix_fmt yuv420p -c:a aac fast.mp4
# loop a fade-free bed to 45 s, fade only the end
ffmpeg -stream_loop -1 -i bed.wav -t 45 -af "afade=t=out:st=43:d=2" bed45.wav
# extend a short ambience: forward, reversed, forward, reversed with 0.5 s crossfades (separate inputs, see Traps)
ffmpeg -i short.wav -af areverse rev.wav
ffmpeg -i short.wav -i rev.wav -i short.wav -i rev.wav -filter_complex "[0][1]acrossfade=d=0.5[a];[a][2]acrossfade=d=0.5[b];[b][3]acrossfade=d=0.5[o]" -map "[o]" long.wav
```

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| A pop covers the word it illustrates | hit placed on the word | move it 4-6 frames later into the pause; move the picture with it |
| The fact line is hard to follow | a rising bed or hum under it | beds under key lines at 0.1-0.15; cut or duck them there |
| A hit's tail sounds under the next word | short hit left to ring | cut it at the next shot (`until`) with an 80 ms fade |
| Every sound is late by a few frames | clips placed by file start; generated padding | align by onset or peak; trim to the first clean hit |
| Lowering one effect made the others louder | the studio levels the whole stem | lower `sfx_lu` for room overall; adjust events for balance |
| mixcheck flags a correctly placed hit | 0.4 s windows are longer than the pause | re-check that word in 0.1-0.2 s windows |
| A cue is placed but nobody hears it | buried under the music | within 6 dB of the ducked score at its moment; raise the cue first |
| Mud, everything at once | stacked cues, effects on every cut | at most two one-shots at once; silent edits; one riser, one impact |
| The reveal does not land | music still playing into it | cut the music a beat before; low hit on the first frame of the turn |
| A chime sounds wrong under a licensed track | tuned effect out of the track's key | unpitched transients only under someone else's music |
| Ambience dips at every loop | the bed had fades baked in | make loop beds fade-free; fade once at film start and end |
| Extended ambience comes out too short | `asplit` branches chained into several `acrossfade`s in one graph | render the reversed copy first, then crossfade separate inputs |
| Generated ambience is 2 s long, or costs hundreds of credits | generators return short beds; long ones are expensive | synthesise (section 11) or reuse a library bed |
| Peaks read 3 dB lower after a mono-to-stereo step | ffmpeg's upmix puts a mono source at -3 dB in each channel | expected: the LUFS reading is unchanged; judge level by LUFS, not peaks |
| Final misses -14 LUFS after one-pass loudnorm | the true-peak ceiling stopped the gain | two-pass linear, or measured gain + limiter; re-measure |
| Peak passes -1 dBTP after export | AAC encoding adds up to ~3 dB | ceiling -1.5 dBTP; measure the encoded file |
| loudnorm "linear" output sounds pumped | target unreachable linearly, so it fell back to dynamic | lower the target or the peaks; re-measure |
| Music stops before the picture, or is chopped | track not fitted to length | cut by whole bars, end on the phrase, at most 0.5 s short |
| The score "sounds sad" when it was meant sunny | mode and tempo cues contradict the mood | align tempo, mode, register; re-listen |
| Bass vanishes on a phone | lows with nothing above 150-200 Hz | add harmonics; keep under 120 Hz mono |
| A new BGM doubled the old one | new score laid over the mixed master | replace only the music stem |
| Film delivered with no human listen | meters passed | one person hears the 8-second sample and the final file; say if not |
| The film sounds like a template | a whoosh on every cut, risers before every reveal, a stock corporate or lo-fi bed, meme sounds | `anti-slop.md` 6; `slopcheck.py` counts whooshes on cuts, risers, booms and the music brief |

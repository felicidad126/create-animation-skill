---
name: "ps1-lyric"
description: Make a "motion lirik" lyric video (9:16 MP4 for TikTok, Reels, Shorts) styled as a PowerShell terminal, where each lyric line is typed as the output of a PowerShell command that works as its metaphor (whoami answers "someone-else", Test-Path .\us returns False, the last line turns the terminal black), lyrics can hide inside red error dumps and get highlighted as sung, every word is typed exactly when it is sung, and a POV camera follows the sung word. Takes the user's lyrics and their own audio file, picks the most meaningful lines, finds word timings from the vocals, clips the song and renders with Remotion. Use whenever someone wants a lyric video, lyric motion, kinetic lyrics, a coding/terminal/hacker/PowerShell/CMD-themed lyric edit, or says "motion lirik", "video lirik", "bikin lirik lagu", "lirik ala coding", "lirik terminal", "ps1 lyric", even if they only paste lyrics and name a song.
---

# ps1-lyric

A lyric video where a PowerShell window "runs" the song. The hook is the pairing: the lyric is human, the command
around it is code, and the terminal's answer carries the emotional twist. The bundled Remotion template does the
drawing; your work is choosing lines, writing good metaphors, and getting the timings right. Talk to the user in
their language (Bahasa Indonesia if they write in it). `<skill>` below means this folder.

## What you need from the user

1. **Lyrics**: they paste them. Do not fetch lyrics from the web.
2. **The song audio**: a file they upload from their own copy. Do not download songs from YouTube, Spotify or
   anywhere else; it is their copy to supply. Without it you can still build the video on estimated timing (about
   one line per 2 bars) and say plainly that the timing is a guess until they send the audio.
3. **Which part**: default to the first chorus. It is usually the emotional core and the part people use in
   trends. Ask only if the song has no clear chorus.

## Workflow

### 1. Pick the lines

Take one continuous section of 5-8 lines, about 25-45 seconds. Good lines carry a turn of feeling on their own
(a plea, a loss, a self-image, a refusal); filler like "yeah yeah" and backing vocals in parentheses are left out,
since they play while the main line holds on screen. Write the lines in lowercase (it reads as intimate, and fits
the terminal), and mark one key phrase per line to highlight. Tell the user which part you picked and why, quoting
the line just before it so they can find it in the song.

### 2. Write a command for every line

Read `references/metafora.md` for the rules, the color roles and a worked example. In short: the command is a
PowerShell Verb-Noun call (real cmdlets when one fits), and the terminal's reply (an error, `False`, a `whoami`
result, a `# comment`) is where the meaning lands. Save the darkest or final line for the
`$Host.UI.RawUI.BackgroundColor = 'Black'` beat, or another command that changes the terminal itself.

Give the video rhythm by mixing two screen types (about one error screen for every two or three plain ones):

- **Plain screen**: the lyric types in large letters under the command, with an optional small reply.
- **Error screen** (`galat` in `lagu.ts`): on Enter a red PowerShell error dump prints (`At line:1 char:1`,
  `CategoryInfo`, `FullyQualifiedErrorId`, ...) with the lyric tucked between its lines; each word gets a
  highlighter-pen mark as it is sung (yellow for the key phrase). Use it where the line is a refusal, a failure or
  a "can't". The dump is a list of strings with exactly one `"{lirik}"` line; make the rest realistic for the
  cmdlet (see `references/metafora.md`).

Show the user the line/command/reply table (and which lines are error screens) before rendering; it is the creative
heart and cheap to change.

### 3. Find the timings

Everything in `src/lagu.ts` is in **seconds of the original song**, so first find where the section is, then where
each word starts.

```bash
bash <skill>/scripts/setup_whisper.sh ./fw
```

Pick the model by the song's language. The `.en` models (`small.en`, `medium.en`) hear only English and are a little
better at it. For any other language use the multilingual ones (`small`, `medium`) with `--bahasa` set to its ISO
639-1 code (`id` for Indonesian); a `.en` model on an Indonesian song returns English-sounding nonsense. The script
requires `--bahasa` with a multilingual model, because whisper's own guess is unreliable on music (it heard an
Indonesian chorus as Javanese and transcribed gibberish).

Locate the section with a quick pass over the whole song:

```bash
./fw/bin/python <skill>/scripts/transcribe.py SONG.mp3 --model small --bahasa id
```

Then transcribe just the section (start 3-4 s early) with the bigger model and your chosen lines as the prompt:

```bash
./fw/bin/python <skill>/scripts/transcribe.py SONG.mp3 --dari 59.5 --sampai 93 --model medium --bahasa id --prompt "namun sayang semuanya tak nyata. kau hanyalah fatamorgana. ..." --json kata.json
```

Run the same window once more **without** `--prompt`. Where both runs put a word at about the same time (within
0.2 s), trust it even if the unprompted run misspells it ("tanya" for "tak nyata"). Where they disagree, the prompted
run may be reciting rather than hearing; narrow the window to that line and decide with the energy method below.
The script marks suspect words at the end of their row (`<- ...`) and prints `PERINGATAN` under the list for a
known hallucination.

Whisper on music is good but not perfect. Expect these:

- **A line is missing.** Vocals buried under the mix often vanish. Run
  `python3 <skill>/scripts/vocal_energy.py SONG.mp3 --dari A --sampai B` over the gap; a run of `#` after a quiet
  stretch is the line. Spread its words evenly over that run and tell the user which line was estimated.
- **A prompt-forced result** (with `--prompt` or `--longgar`): if words pile onto one timestamp, or one word spans
  several seconds, whisper is reciting your prompt rather than hearing it. Discard and use the energy method.
- **First word early**: the first word of a segment can start 0.1-0.3 s early. Low `yakin` on it confirms it.
- **Held last word**: a long final word ("dark") can get a span of several seconds; the line end is where the
  next sound starts.
- **A video outro instead of lyrics**: on an instrumental or soft intro, whisper can print a whole window as
  "Terima kasih telah menonton!" or "Thanks for watching!", one word stretched over many seconds. That is
  training-data noise, not the song. Start the window 1-2 s later or switch model, and do not take any timing from
  that run.
- **First word pinned to the window start**: the first word of a window often gets the window's start time
  (`<- mulai tepat di awal jendela`). Take that word from a wider run, or from where the energy rises after a run
  of `.`.

Pick the clip: `mulaiKlip` about 2-2.5 s before the first sung word (room for the opening screen; cut in a quiet
moment so no word is chopped), and `akhirKlip` about 1 s after the last held word fades.

### 4. Build the project

```bash
bash <skill>/scripts/new_project.sh ./lirik-<song-slug>
```

Clip the audio into `public/` (the fade avoids clicks; `-t` is `akhirKlip - mulaiKlip`):

```bash
ffmpeg -ss 65.0 -t 40.5 -i SONG.mp3 -af "afade=t=in:d=0.15,afade=t=out:st=39.3:d=1.2" -b:a 256k public/reff.mp3
```

Then rewrite `src/lagu.ts`. It ships with a tested example (the first chorus of Joji's "SLOW DANCING IN THE DARK");
replace all of it. For each line:

- `kata`: one number per word (where the word starts) plus one final number (where the line ends). The word count
  is split on spaces of the joined `lirik` text, so `"can't"` is one word and `"him,"` is one word.
- `masuk`: when the screen slides in. It must leave time to type the command before the first word:
  `masuk <= first word - (4 + characters / kecepatan + 5) / 30`. When the gap between lines is short, raise
  `kecepatan` (2-3) or shorten the command rather than letting the screen arrive late.
- The previous line must finish before the next `masuk`, or its last word is cut off.
- `susulanDi`: when the small reply line appears (e.g. right as the line ends, or on an ad-lib like "oh well").
  It needs at least 0.5 s on screen before the next `masuk`. When the singer runs straight into the next line,
  there is no such gap: move the reply into `keluaran` (shown before the lyric) or drop it.

`LirikTerminal.tsx` checks these rules on every render and throws a message that names the line and the number to
change, so a wrong timing fails loudly instead of rendering out of sync. Error screens need a few more frames
before the first word (the dump prints after Enter); the message tells you the latest `masuk` that works.

**The camera needs no configuration.** `src/kamera.ts` derives a POV camera from the same timings and the computed
layout (`src/geometri.ts`): it frames the command while it types, pushes in on the first word of each lyric row and
widens as the row fills (so typed words are never cut off), punches in with a slight tilt on highlighted phrases,
shakes when an error prints, pulls back when a line ends, and drifts like a handheld shot throughout. To make it
calmer or wilder, change the `ZOOM` table at the top of `kamera.ts`. Text positions are computed, not left to the
browser, so keep the lyric font JetBrains Mono (monospace, exactly 0.6 em per character) or the camera will aim
at the wrong place.

### 5. Check, render, deliver

```bash
npm run lint
```

```bash
npx remotion render LirikTerminal out/lirik.mp4
```

Check sync before handing it over. Pick 6-8 moments just after a word starts and make a contact sheet; in each
frame that word should be mid-typing:

```bash
python3 <skill>/scripts/sync_sheet.py out/lirik.mp4 --mulai-klip 65.0 --detik 69.4 74.75 80.9 83.9 --keluar cek.png
```

Also render a silent copy, because platforms often mute or block uploads with the song baked in; the safer path is
to upload the silent video and pick the song from the app's music library, starting at `mulaiKlip`:

```bash
npx remotion render LirikTerminal out/lirik-tanpa-suara.mp4 --muted
```

Send both files and tell the user: where the clip starts in the song (so they can align the in-app sound), which
lines were estimated rather than detected, and that the audio clip is not committed anywhere.

## Things that bite

- **Fonts are bundled**, in `template/public/fonts` (JetBrains Mono, OFL), so a render downloads nothing and works
  offline or behind a proxy. If a render times out on `Loading font JetBrains Mono`, those files are missing from
  the project; copy them from the skill rather than switching back to a Google Fonts loader.
- **Copyrighted audio**: `new_project.sh` writes a `.gitignore` that excludes the audio in `public/` (it is written by
  the script because skill syncing can drop dotfiles). Keep it that way, and do not put the user's song in a repo,
  artifact or anywhere public.
- **Format**: the template is 1080x1920 at 30 fps. Key text sits in the middle of the frame, clear of the TikTok
  and Reels UI at the top and bottom.

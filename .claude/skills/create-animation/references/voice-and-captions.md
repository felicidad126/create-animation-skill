# Voice, timing and captions

A narrated film is timed by its voice. Write the script, make the take, measure every word, then cut the picture to
the words. The audio is measured first and the picture follows it, never the reverse: a picture timed to a guessed
read drifted 30-40 frames from the real voice.

**Contents:** 1. Pick the voice route · 2. Voice by genre · 3. Writing for the voice · 4. Pacing · 5. Word timings ·
6. Frame math · 7. Captions · 8. Hear every word back · 9. Catching bad takes · 10. Caching and cost · 11. Keys · Traps

## 1. Pick the voice route

Ask which voice the person wants. Never pick a paid voice for them. Before any cloud call, tell them the script's
text goes to that company and what it will cost, and get a yes. Draft with a free voice, cut the picture to it, then
make the final takes with the chosen voice.

| Route | Cost and licence | Word timings | Use when |
|---|---|---|---|
| ElevenLabs API (`engines/remotion-studio/scripts/voice.py`) | paid credits; free plan is non-commercial and asks for credit | exact, per character, from the `with-timestamps` endpoint | default for the bundled studio; best expressive narration |
| ElevenLabs connector (if attached) | same credits | none: transcribe the download | no API key in the environment |
| Kokoro (local) | free; code and weights Apache-2.0, fine to ship | per token from the model | offline, zero cost, dialogue with one voice per character |
| Google Cloud TTS Chirp 3 HD (`engines/remotion-studio/scripts/voice_cloud.py`) | 1 M characters a month free, then paid; commercial use allowed; text goes to Google | transcribe (the script runs `voice_local.py`) | **the free, licence-clean synthetic voice for Bahasa Indonesia**; also ~30 other languages |
| Open Hugging Face model, run locally (`engines/remotion-studio/scripts/voice_hf.py`) | free, no key; `openbmb/VoxCPM2` Apache-2.0 (commercial use allowed); `facebook/mms-tts-ind` CC-BY-NC (drafts only); nothing leaves the computer | transcribe (the script runs `voice_local.py`) | Bahasa Indonesia with no account or quota, voice design or cloning; needs 8 GB of RAM and patience on a CPU |
| Other cloud TTS (OpenAI, Gemini, Azure) | paid per use or free quotas; text goes to the provider | transcribe | the person already uses one |
| The person's own recording | theirs | transcribe | they want their voice; keep it untouched |
| macOS `say` | free, personal non-commercial: **drafts only** | transcribe | timing a draft cut; re-voice before publishing |
| Online read-aloud wrappers (e.g. `edge-tts`) | free to try, unofficial, terms unclear: **drafts only** | transcribe (`voice_local.py`) | a language Kokoro lacks, to time a draft cut |
| Native audio of an AI video model | per clip | transcribe the final cut | only when the engine is a video model; prefer one external voice master |
| No voice | free | none | loops and gag shorts (many viral ones have none); sound carries the film |

- **ElevenLabs API.** `POST /v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128` with
  `{"text", "model_id", "voice_settings"}` and header `xi-api-key`; the reply has `audio_base64` and an `alignment`
  (`characters`, `character_start_times_seconds`, `character_end_times_seconds`). The studio default is
  `eleven_multilingual_v2` with stability 0.4, similarity_boost 0.8, style 0.35, speaker boost on. Newer models that
  take audio tags (stick-figure used `eleven_v4`) may be refused by an account: fall back to `eleven_multilingual_v2`
  and remove the tags.
- **ElevenLabs connector.** List voices (search "narrator storytelling", use case narrative story, the language),
  generate speech with 1-2 takes, fetch the generations, and download each `full_res_url` with curl right away,
  because those signed URLs stop working two hours after they are issued. A second generate call is a second bill, so
  to recover a take, fetch the existing generation instead of generating again. Tool names change; read the
  connector's tool list.
- **Kokoro.** `pip install "kokoro>=0.9.4" soundfile` (about 2 GB with PyTorch; CPU is fine; installing eSpeak NG
  improves unusual names). 24 kHz mono. Voices: American `af_heart` (default), `af_bella`, `af_nicole`, `am_michael`,
  `am_fenrir`, `am_puck`; British `bf_emma`, `bf_isabella`, `bm_george`, `bm_fable` (the first letter picks the
  language pipeline). Speed 1.0 normal, 1.1 a bit faster.

  ```python
  from kokoro import KPipeline
  pipe = KPipeline(lang_code="a")                    # "a" American, "b" British
  for r in pipe(text, voice="af_heart", speed=1.0):  # one result per chunk
      audio = r.audio                                # tensor or array, 24 kHz
      for tk in (r.tokens or []):                    # tk.text, tk.start_ts, tk.end_ts: seconds within this chunk
          ...                                        # a chunk with no timestamps: spread its words evenly over it
  ```
- **Languages Kokoro lacks (Bahasa Indonesia among them).** The free, licence-clean route is the person's own voice:
  a phone recording in a quiet, soft-furnished room, 15-30 cm from the mouth, one take per beat or the whole script,
  then `voice_local.py <slug> --audio take.m4a --lang id` (whisper times every word; the words stay the script's).
  For a quick draft, any TTS whose output the person may use works the same way (export a file, run `voice_local.py`);
  online read-aloud wrappers are fine for timing a draft but re-voice before publishing. The free synthetic route
  with a clear licence is Google Cloud TTS Chirp 3 HD (`voice_cloud.py`: 1 M characters a month free, `--samples`
  renders the first line in every `id-ID` voice so the person can choose). The free route with no key and no cloud is
  an open model from Hugging Face run on the person's computer (`voice_hf.py`, below). Paid: ElevenLabs
  `eleven_multilingual_v2` speaks Indonesian.
- **Open models from Hugging Face (`voice_hf.py`).** Checked December 2026 for Indonesian:

  | Model | Licence | Size, speed | Notes |
  |---|---|---|---|
  | `openbmb/VoxCPM2` (default) | Apache-2.0, commercial use allowed | 2B, 5 GB, 48 kHz; ~3.5x real time on a 4-core CPU, fast on a GPU | 30 languages incl. Indonesian and Malay; voice design from a description, cloning from a clip. Every word of a 572-character Indonesian script heard back by whisper `small` (one foreign word, "Java", heard only in isolation) |
  | `grandhigh/Chatterbox-TTS-Indonesian` (`--model chatterbox`) | Apache-2.0 (base Chatterbox MIT; data MIT, CC BY 4.0, Apache-2.0), commercial use allowed | 5 GB, 24 kHz; ~3.7x real time on a 4-core CPU | clones a clip (`--ref`, or a VoxCPM2 sample via `--voice`); cannot design a voice. Pins torch 2.6, so it gets its own virtualenv (`pip install chatterbox-tts faster-whisper`). Output carries Resemble's inaudible Perth watermark |
  | `facebook/mms-tts-ind` (`--model mms`) | CC-BY-NC 4.0, non-commercial | 36M, 145 MB, 16 kHz; faster than real time on any CPU | one plain voice; ignores punctuation (the script speaks it clause by clause and restores the pauses); no digits 3, 7, 8, 9 or q, x; short words ("Beku!", "Kue") come out unclear. Drafts and timing only. Also `jav`, `sun`, `zlm`, `min`, `ban` |
  | `k2-fsa/OmniVoice` | weights CC-BY-NC (code Apache-2.0) | 0.6B base, 2.5 GB | 600+ languages; not wired in |
  | Indonesian fine-tunes of Qwen3-TTS, Piper | Apache-2.0 / MIT declared; training data undocumented | 15 MB-2.5 GB | not wired in; check the dataset card before commercial use |

  `voice_hf.py <slug> --samples` renders the first sentences in six preset voices (`pria-hangat`, `wanita-ceria`,
  `pria-misteri`, `wanita-lembut`, `pemuda-santai`, `kakek-bijak`); `--voice <name>` then clones the whole script from
  that exact sample, so the film keeps the voice the person heard. A voice design alone changes from line to line, so
  never design each chunk separately. `--voice "A calm old woman, slow and warm"` designs a new one (describe it in
  English); `--ref clip.wav --ref-text "its words"` clones a clip (the person's own voice, with their consent). The
  sample's pitch is a quick check of what a description produced (median F0 under ~180 Hz reads male); one preset
  phrased "a young man ... playful voice" came out at 224-269 Hz and was rephrased. Install `pip install voxcpm`
  (on a CPU-only machine install torch from `https://download.pytorch.org/whl/cpu` first, or pip pulls the 3 GB CUDA
  build) or `pip install torch transformers` for MMS. Behind a TLS-inspecting proxy, downloads need the proxy's CA
  bundle (`SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`); `HF_TOKEN` is optional (higher download limits).
- **Cloning a voice from a clip.** Only a voice the person may use: their own, or one they have permission for; never
  a real person's voice for content that could pass as them. The clip decides the clone, so prepare it:
  1. **Strip the music.** A narration cut from a finished video has a bed under it, and a clone copies it. Check the
     floor first: if the quietest 5% of 20 ms windows sit above about -35 dB, there is a bed. Separate the voice with
     an ONNX MDX model (no pickle to trust): `pip install "audio-separator[cpu]"`, then
     `audio-separator clip.mp3 --model_filename Kim_Vocal_2.onnx --output_format WAV` (51 s for a 63 s clip on a CPU;
     it needs a `torchvision` built for the installed `torch`). Demucs' own weight host refused downloads in
     December 2026, and its re-uploads on Hugging Face are pickles from strangers: avoid them.
  2. **Cut 8-15 s of whole sentences**, one speaker, seeking before the input so fades land on the cut
     (`ffmpeg -ss 39.2 -to 50.45 -i vocals.wav -ac 1 -ar 24000 -af "afade=t=in:d=0.02,afade=t=out:st=11.18:d=0.06" ref.wav`;
     with `-ss` after `-i` the fade times count from the file's start and the cut comes out silent).
  3. **Give its words** (`--ref-text`, from the transcript, corrected) for VoxCPM2's closest clone.

  Measured on a 63 s Indonesian story narration with a music bed (speaker similarity from Chatterbox's voice encoder,
  cosine; two parts of the original voice scored 0.939, other voices 0.59-0.72): VoxCPM2 from the separated clip with
  its words 0.887, every word right; Chatterbox-ID from the separated clip 0.870, one syllable lost ("seseorang" read
  "seorang"); Chatterbox-ID from the clip with music 0.845, two words changed. Separate first, and prefer VoxCPM2 unless
  the person prefers Chatterbox's read by ear.
- **Speed and pronunciation with these models.** Measured with the clone above (VoxCPM2, December 2026):
  - *Speed*: `--speed` time-stretches the finished take with the pitch kept (`atempo`; 1.15 took 9.12 s to 7.91 s,
    instantly, from the cached chunks), and `pace`/`gaps` cut the pauses. A style instruction in the text barely
    works: "(speaking noticeably faster)" gave 3.18 words a second against 3.15 plain; "(speaking slowly and calmly)"
    gave 2.69 with twice the pauses. With prompt continuation (`--ref-text`, or a sample picked with `--voice`) the
    model **read the instruction aloud** ("And speaking noticeably faster, ..."). Keep instructions out of the text;
    put pace words in a design description instead (`--voice "..., slow and calm"`).
  - *Pronunciation*: none of the three models takes phonemes (the `voxcpm` package has no phoneme or pinyin input),
    so a word said wrong is respelled for the voice only, with `"pronounce": {"Mug": "Mag", "AI": "e-ai"}` in
    `episode.json`: whole words, case as written; the script, `words.json` and subtitles keep the real spelling.
    Indonesian respellings for English words: "e-ai" (AI), "yutub", "aplod", "wiken", "pidio" only if the person
    wants the colloquial sound. Whisper writes loanwords in their dictionary spelling whatever was said, so the
    hear-back check cannot judge them: listen. A clone also copies the reference's register: from a casual
    narration, "pakai" came out "pake".
  - *Indonesian e pepet (ə) against e taling (é)*: the spelling does not say which, and VoxCPM2 guesses like a
    foreigner. A native listener heard its "halte" as "haltE"; the formants agree (final-vowel F2 1955 and 1765 Hz,
    a front é, where the Indonesian-trained models gave a central ə: Chatterbox-ID 1443 and 1555, Qwen3-TTS-ID 1235).
    Respelling cannot force the schwa in VoxCPM2: "haltə" came out "halta" (F1 799, an /a/), "haltë" a stronger é
    (F2 2282), "halteu" "hal tew"; Chatterbox's tokenizer drops "ə" entirely. Whisper also heard VoxCPM2's "Sore" as
    "sorry" and "Adel" as "adil": the accent is the model's. Still, on the same three-sentence paragraph the native
    listener judged VoxCPM2 more natural overall than Chatterbox-ID, so VoxCPM2 stays the default for Indonesian.
    For a word it says wrong that respelling cannot fix, reword the line around it ("tempat tunggu bus" for
    "halte"); offer Chatterbox-ID (`--model chatterbox`, clones the same clip) or Google Chirp 3 HD
    (`voice_cloud.py`, native voices, no cloning) only as alternatives to compare by ear. Qwen3-TTS-ID
    (`alkhrzmy/qwen3-tts-0.6b-indonesian`, one speaker, no cloning) also gave the schwa but dropped and garbled words
    in a three-sentence paragraph ("di halte dekat" heard "di hal terdekat", "kemeja" "kemenja"): not wired in.
    A lasting fix for VoxCPM2 is a LoRA fine-tune on 5-10 minutes of native Indonesian speech (the voxcpm repository
    has the scripts; it needs a GPU).
- **Video-model native audio.** Freeze one complete voice profile for the film (identity and age, accent, timbre,
  register, resonance, texture, delivery, pace, recording treatment) and repeat it verbatim in every clip's prompt;
  emotional change belongs to picture and music, not to the voice. For a finished film, record one external voice
  master and lay it over the assembled cut.
- **No voice.** The film still needs sound from frame 0 (ambience, effects, music; see `sound-and-music.md`) and every
  idea must read with the sound off. If a voice was planned but no voice route works, keep going on
  `voice_local.py --estimate` timings (subtitles and cuts still land), tell the person, and ask for a recording; never
  ship a planned narrated short as final without its voice.

## 2. Voice by genre

| Genre | Voice | Delivery |
|---|---|---|
| What-If, power fantasy | bright, playful narrator | quick and light; the turn line slower and lower |
| "You" story with a fact | clear, natural narrator | calm with a little suspense |
| Thriller, horror, survival | low mystery narrator | quiet at the reveal; let pauses carry the drama |
| Kids' fable | warm storyteller | soft, unhurried |
| Explainer, brand | clear mid-pace narrator, voice chosen to suit the source | conversational, steady, no character acting |
| Dialogue skit | one distinct voice per character, fixed for the series | lines generated one by one |
| Chinese narration | a native voice | 1.12x speed (stickman-director), no long pauses |

- One voice per film. Keep the chosen voice's native rate and treatment; never automatically re-voice a take the
  person already accepted.
- For a service's named voice, use it plain by default; add delivery direction only where the style calls for acting
  (secondary characters, a single whispered line).
- Compare two takes by their pauses: `ffmpeg -i take.mp3 -af silencedetect=n=-40dB:d=0.25 -f null - 2>&1 | grep
  silence_duration`. Longer pauses on the key beats usually means the better dramatic read.

## 3. Writing for the voice

- **Audio tags**, where the model supports them: use few, and place each one where a beat begins, never mid-sentence
  (for example `[warm]`, `[hushed]`, `[slightly amused]`). Strip them from the word list before timing captions.
- **Pauses**: `...` where a pause matters (ElevenLabs honours it). Everything else is cut in the edit (section 4).
- **Emphasis**: put the word in quotes, in plain case. Never capitals: a cloud voice silently dropped a capitalised
  word ("CONTEXT") from the read; the quoted plain-case form passed three takes of three.
- **Numbers, money, symbols**: spell them as spoken in the voice text and keep the figures for the screen. Keep two
  fields per line, `text` (spoken) and `display` (shown); "24" on screen takes the frames of "twenty four".
- **Names**: keep an alias list for the transcriber (a name it hears another way); install eSpeak NG for Kokoro.
  For a voice that says a name or loanword wrong, respell it for the voice only (`"pronounce"` in `voice_hf.py`).
- **Not spoken**: words in `[brackets]` or `(parentheses)` are direction, not speech; make sure the TTS step strips
  them, or the voice reads them aloud.
- **One take or one per line.** One take of the whole script (the studio's `voice.py`) flows naturally but any word
  change re-pays the whole take. One take per line (Kokoro, per-line caching) makes edits cheap and allows a voice per
  character, but joins can sound stitched: keep 0.08 s of air before and 0.25 s after each line.

## 4. Pacing

1. **Sound from frame 0, first word within 0.5 s.** A lead of 0-15 frames at 30 fps (stick-figure starts the voice at
   frame 15; What-If and the stickman-director pace rules at 0). Never a silent title card or a 2-second silent
   lead-in; burn the title into the first scene instead.
2. **No dead air.** No gap over 1 s inside a sentence, no hole over 0.25 s in the finished mix unless the silence is
   declared and meant (a held breath before the turn).
3. **Cut the pauses to the genre's pace.** Shorten every pause longer than its limit, cutting from its middle with a
   4 ms fade each side of the join, then shift every later word time by the amount removed. Defaults (What-If,
   `gaps` in `episode.json`):

   | After | Keep at most |
   |---|---|
   | a word | 0.12 s |
   | a comma or dash | 0.20 s |
   | a full stop, colon, semicolon, ellipsis | 0.30 s |
   | a question or exclamation mark | 0.45 s |
   | a named word pair, e.g. the breath before the turn | 0.6 s |

   A pair is set as `"pairs": {"anything|One": 0.6}` (last word before, first word after). Between separately
   generated lines, 0.3-0.4 s.
4. **Then speed, if it is still slow.** Native rate first. If the read is still slow for the genre, speed the whole
   film by 1.05-1.12x with pitch preserved (`atempo`), and move picture, captions, effects and music by the same
   factor. A 1.1x speed-up is a choice the person makes, not a default (the stickman-director pipeline ran its
   Chinese narration at 1.12x throughout; treat that as that pipeline's house pace).
5. **Target pace**: about 2.5-2.7 words a second finished. A take outside 1.2-4.5 words a second is a bad take.
6. **Picture follows the voice.** Cut shots on words (section 6). With per-scene takes, retime each scene's picture to
   its voice length plus 0.15 s (`setpts=<factor>*PTS`, factor = target / clip length) and butt-join the voice
   segments with no silence. With per-line takes, stretch any shot shorter than its line plus its air and move the
   later shots along.
7. **Endings.** Question or story ending: hold 3-4 s on the hero after the last word, then fade (stick-figure ends
   100-130 frames after the voice at 30 fps). What-If: 0.9 s after the last word. Loop: under 1 s, last frame matching
   frame 0. The last sound ends within 0.5 s of the last frame.

## 5. Word timings

| Source | Precision | Notes |
|---|---|---|
| ElevenLabs alignment | exact for that take | group characters into words on non-word characters; attach trailing punctuation to its word (it decides the pause class); skip characters inside `[tags]` |
| Kokoro tokens | good | `start_ts`/`end_ts` per token, offset by each chunk's start |
| faster-whisper | about 50-100 ms | `word_timestamps=True`, `vad_filter=True`; model `medium` for English accuracy, `small` for speed |
| whisper.cpp | about 50-100 ms | 16 kHz mono WAV in; `ggml-small.en` hears better than `base` |

```bash
ffmpeg -i take.mp3 -ar 16000 -ac 1 -c:a pcm_s16le take16k.wav
whisper-cli -m models/ggml-small.en.bin -f take16k.wav -ml 1 -sow -oj      # one word per segment, JSON out
```

```python
from faster_whisper import WhisperModel
model = WhisperModel("medium", device="cpu", compute_type="int8")
segments, info = model.transcribe("take.wav", word_timestamps=True, vad_filter=True, language="en")
# If PyAV fails to open the file ("unexpected keyword argument" and similar), decode with ffmpeg to float32 mono
# 16 kHz and pass the numpy array instead of the path; voice_local.py does this.
heard = [{"w": w.word.strip(), "s": w.start, "e": w.end} for s in segments for w in s.words]
```

- Transcribe with **no prompt**: it must hear what was said, not what was meant.
- Whisper splits numbers ("17" + ",000", "50" + "-50"): glue a token that starts with `,digit`, `.digit` or `-` onto
  the word before it.
- Whisper mishears names and homophones: take the **text from the script and the times from the transcript**
  (section 7, `align`). In Chinese it changes characters for same-sounding ones; the same fix applies.
- If PyAV fails to decode, decode with ffmpeg to raw float32 (`-f f32le -ac 1 -ar 16000 -`) and pass a numpy array.
- Whisper times are right for phrases and for landing a beat on a word; too coarse for lip sync (use the TTS
  alignment, or a talk window `[start, end]` that opens and closes the mouth over the whole line).
- An own recording: provide `words.json` as `[[word, start_s, end_s], ...]` beside the audio; the pipeline keeps it.
- The studio: `voice.py <slug>` writes `words.json` after cutting the pauses (times already shifted) and prints every
  word with its time; `plan.py` resolves cues against it.

## 6. Frame math

```
frame(t)        = lead + round(t * fps)                  t in seconds from the start of the voice track
cut on a word   = frame(word.start) - 2                  the studio's plan.py lands cuts 2 frames early; 2-3 is right
hit after word  = frame(word.end) + 0..3                 just past its audible end, in the pause, never on the word
caption on      = frame(first_word.start) - 2
caption off     = min(frame(last_word.end) + 0.8 * fps, next caption on)
film end        = frame(last_word.end) + tail * fps       tail 0.9 s (What-If) to 4 s (held question ending)
after cutting pauses: t' = t - (total pause removed before t)
beat            = 60 * fps / bpm frames                   bar = beats_per_bar * 60 / bpm seconds
SRT time        = frame / fps
```

Worked example at 30 fps with a 15-frame lead: "door" spoken 3.217-3.480 s starts at 15 + round(96.51) = 112 and ends
at 15 + round(104.4) = 119. Cut to the door shot at 110; the door slam lands at 119-122; the caption is up from 110.
Aligned word ends can include a little tail: in the studio's copy-paste episode the pop for "Paste" (aligned 0.5 s)
sat 10 frames after the word began, 4-6 frames later than the first placement that covered the word. Check by ear or
with the mix check (`sound-and-music.md`).

- **Compute frames once, in one language, and export them** (a `words.json`/`words.ts` holding frames). Python's
  `round()` rounds halves to even (`round(96.5) == 96`) while JavaScript's `Math.round(96.5) == 97`: the same formula
  in two places drifts by a frame.
- The **lead must match** where the audio is placed in the composition. Captions early or late by the same amount
  everywhere means the lead used for cues differs from the voice's start offset.
- Cue against shots and words, not absolute seconds (`S3+2`, `paste+3`, `f:46`, `s:1.5` in the studio), so retiming
  the voice moves everything with it.

## 7. Captions

### Mode, by genre

| Mode | Look | Use for |
|---|---|---|
| None burned in | nothing on screen but the title card and small diegetic UI | the What-If look; still deliver a `.srt` sidecar |
| Plain phrase (default) | one line of 2-4 words, white, bold sans, dark shadow, centred, no highlight, no pops | narrated stories and explainers, 16:9 and 9:16 |
| Word-pop | one word at a time, big, pops in (scale 1.28 -> 1.0 over 3 frames), key words and numbers larger in an accent colour | 9:16 dialogue skits, meme and blocky shorts |
| Drawn lettering | the style's own hand, timed to the words | explainers in a drawn style |

Captions carry speech: never duplicate a line in a speech bubble and a subtitle. No fact cards, chips, stamps,
floating labels or full-screen typography in the narrated-story styles; in-scene text only as one short piece on a
prop, timed to its word.

### Building the units

- **Text from the script, times from the voice.** Never split a line's duration across its words by word length: a
  dialogue skit timed that way was rejected because the words visibly did not match the speech. The fix that held:
  generate each sentence separately, transcribe each with faster-whisper for real word times, map the script's
  characters onto the transcript's with `difflib`, then split into short units at punctuation; four spot frames
  across the film all matched afterwards.
- **Break by meaning first**: at punctuation, at pauses over 0.35 s, then at clause words. Word and character counts
  are ceilings, not the rule: at most 4 words (2-6 allowed), 32 characters a line for 16:9 and 1:1, 22 for 9:16,
  4 characters per unit for Chinese word-pop.
- **Never split** an article from its noun, a number from its unit, a currency sign from its amount, or a name.
- **One line on screen at a time.** Split an overlong unit into successive units; never a second line, never
  shrunken text.
- **Timing**: up 2 frames before the first word; held at least `max(0.7 s, 0.3 s per word)` and 20 frames, at most
  7 s; gone when the next unit comes up or 0.8 s after its last word. If the speech is too fast to give a unit its
  reading time, it is TOO TIGHT: slow the read, cut words or add a pause; never squeeze. Word-pop: each word from its
  start to the earlier of the next word's start and start + 0.9 s.

```python
import difflib, re

def align(script, heard, cjk=False):
    """Times for the script's own words. heard: [{'w','s','e'}] from whisper. Chinese/Japanese: cjk=True."""
    hc, ht = [], []                                        # heard characters and a time span for each
    for w in heard:
        cs = [c for c in w['w'] if c.isalnum()]
        for j, c in enumerate(cs):
            d = (w['e'] - w['s']) / len(cs)
            hc.append(c.lower()); ht.append((w['s'] + j * d, w['s'] + (j + 1) * d))
    words = [c for c in script if c.isalnum()] if cjk else script.split()
    sc, owner = [], []                                     # script characters and the word each belongs to
    for i, w in enumerate(words):
        for c in w:
            if c.isalnum(): sc.append(c.lower()); owner.append(i)
    span = {}
    for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, sc, hc, autojunk=False).get_opcodes():
        if op in ('equal', 'replace') and b1 > b0:         # 'replace' = misheard: spread the heard time over it
            for k in range(a0, a1):
                t = ht[b0 + min(b1 - b0 - 1, (k - a0) * (b1 - b0) // max(1, a1 - a0))]
                s, e = span.get(owner[k], t); span[owner[k]] = (min(s, t[0]), max(e, t[1]))
    out = []
    for i, w in enumerate(words):                          # an unheard word sits between its neighbours
        s, e = span.get(i, (None, None))
        if s is None:
            prev = out[-1]['e'] if out else 0.0
            s, e = prev, max(prev, next((span[j][0] for j in range(i + 1, len(words)) if j in span), prev))
        out.append({'w': w, 's': round(s, 3), 'e': round(e, 3)})
    return out

GLUE = {'a', 'an', 'the', 'my', 'your', 'his', 'her', 'our', 'their', 'to', 'of', 'in', 'on', 'at', 'for', '$'}

def chunks(words, fps=30, lead=0, max_words=4, max_chars=32, gap=0.35, sep=' '):
    """Timed words -> [(on_frame, off_frame, text)]. Chinese: max_chars=4, sep=''."""
    F = lambda sec: lead + round(sec * fps)
    groups, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        text = sep.join(x['w'] for x in cur)
        end = (nxt is None or re.search(r'[.,!?;:]$', w['w']) or nxt['s'] - w['e'] > gap
               or len(cur) >= max_words or len(text) + len(sep) + len(nxt['w']) > max_chars)
        bare = w['w'].lower().strip('"')
        if end and nxt and len(cur) > 1 and (bare in GLUE or re.fullmatch(r'[$€£]?[\d.,]+', bare)):
            groups.append(cur[:-1]); cur = [w]; continue    # "the", "$5", "17,000" go with what follows
        if end:
            groups.append(cur); cur = []
    out = []
    for k, g in enumerate(groups):
        on, off = F(g[0]['s']) - 2, F(g[-1]['e']) + round(0.8 * fps)
        if k + 1 < len(groups): off = min(off, F(groups[k + 1][0]['s']) - 2)
        tight = off - on < max(0.7, 0.3 * len(g)) * fps
        out.append((max(0, on), off, sep.join(x['w'] for x in g) + ('  TOO TIGHT' if tight else '')))
    return out

def srt(units, fps=30):
    ts = lambda f: '%02d:%02d:%02d,%03d' % (f // fps // 3600, f // fps // 60 % 60, f // fps % 60, round(f % fps * 1000 / fps))
    return '\n'.join(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n' for i, (a, b, t) in enumerate(units, 1))
```

For Chinese and Japanese, split the script at its punctuation first and align each phrase. The reading-time flag is
for phrase captions; word-pop follows the voice.

### Style and safe zones

- White, bold sans (Inter 800 or similar), with a soft dark shadow or outline, or white on a dark plate. Never grey
  text, never a karaoke highlight in the plain mode.
- **Never over a face**, a hand at work or the joke. Give each shot one caption home in calm negative space; it moves
  only on a cut. Keep key props above the caption band.
- **16:9 at 1920x1080**: font about 52 px (70 px on a 2560x1440 canvas rendered at 0.75), centred, top of the line
  about y 970, side margins about 14% of the width.
- **9:16 at 1080x1920**: font 64-70 px for phrases (96 px, key words 118 px, for word-pop); line centre about
  y 1290-1450. Keep the top 120 px and the bottom 300 px free of captions and key action (platform UI). Target about
  60% of the frame width per line, hard maximum 65% including the shadow, at least 17.5% clear on each side. Keep the
  caption layer at least 190 px above the bottom edge at 720x1280 (about 285 px at 1920) or descenders get clipped.
- **Burn in with ffmpeg** (libass sizes are relative to a 288-unit-tall canvas: `FontSize=12` is about 80 px tall on a
  1920-tall frame and kept a 17-character line at 61% width; `MarginV=80` put it at y 1319-1370):

  ```bash
  ffmpeg -i film.mp4 -vf "subtitles=film.srt:force_style='FontName=Inter,Bold=1,FontSize=12,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=80'" -c:v libx264 -pix_fmt yuv420p -c:a copy film_captioned.mp4
  ```
- Always deliver `.srt` (and `.vtt` if asked) beside the MP4. Check: grab frames at 3-4 word times in the final file
  and confirm the caption on screen is the word being spoken; on 9:16 measure the widest line.

## 8. Hear every word back

A voice model can drop or change a word with no error and still sound fluent; a shipped film lost a word this way and
only a human ear caught it. Before cutting picture to a take:

1. **Make** the takes (cached), **time** them (word timings plus one voice stem per line, kept so a single line can be
   swapped later without re-recording the takes people liked).
2. **Check**: transcribe every take with no prompt, normalise numbers, money and times on both sides, and compare
   with the script word by word. Fail on: any dropped or changed script word; extra heard words above a 3% word error
   rate; a word under 0.05 s or over 1.5 s, or without its own timing; a gap over 1 s inside a sentence; clipping or a
   peak above -1 dBFS; too much silence at either end; a silent take; a pace outside 1.2-4.5 words a second; a caption
   unit that is TOO TIGHT.
3. **Fix the script** (rewrite the word, spell the number, quote the emphasis) and re-check; only changed lines are
   re-made. Level each take to -20 LUFS, trimmed and padded.
4. **Freeze** ("bake") the passing takes and their timing into the film. A take changed after freezing makes a stale
   film until it is frozen again.
5. **After the final mix**, transcribe the finished film once more: music or effects that bury a word fail here.
6. A human listens to the voice before anything ships. You cannot hear it; say so if nobody listened.

## 9. Catching bad takes

- **Expected length** = words / 2.5 s. A take more than ~1.5x that, or any silence over 0.6 s inside a sentence, is
  suspect: run `silencedetect` (section 2) and look at the gaps. One 8 s script came back as 23 s with 1.1-1.45 s
  pauses between sentences; a 54-character clip came back twice at 22.7 s with 8.5 s of silence after its first
  sentence.
- **Same text, same bad take.** Regenerating identical text can return the cached bad take. Changing a few characters
  sometimes breaks the cache; **splitting the passage into sentences, generating each, and joining them locally**
  fixed the 8.5 s case (a clean 9.4 s). Prefer the split.
- Join sentence takes with the concat demuxer (same sample rate and channels) or the `concat` filter:
  `ffmpeg -f concat -safe 0 -i list.txt -c copy joined.wav` (`list.txt`: one `file '/abs/path.wav'` per line).
- Retuning pauses is free (the take is cached); changing a word re-pays.

## 10. Caching and cost

- **Cache every take by a hash** of everything that made it: text, provider, voice, model, settings, speed and
  processing. The studio's `voice.py` hashes text and voice settings and reuses the take when only `gaps` change;
  per-line pipelines re-make only the edited line. `--force` re-makes (and re-pays) everything.
- **Estimate before the call**: characters x the current rate, said to the person. ElevenLabs rates move: one
  account paid about 0.22 credits a character (356 characters = 78 credits) and about 0.44 by late October 2026
  (358 = 158); an `eleven_v4` 26 s take cost about 424. Re-check the rate on the account before a run.
- **Report what was spent.** The voice's exact cost is in the account history (`GET /v1/history`, each item's
  `character_count_change_to - character_count_change_from`). Sound effects do not appear there; read the
  subscription counter (`GET /v1/user/subscription`, `character_count`) before and after, and re-read it before
  reporting because it lags by minutes. The studio logs each step to `out/<slug>/costs.json` and `master.py` totals
  them in `report.json`. Say the number when handing the film over.
- **Budgets**: a 15-25 s What-If episode cost 152-242 credits including new sound effects. The ElevenLabs free plan
  (10,000 credits a month when checked in October 2026, about 40 such episodes) is for non-commercial use and asks
  for credit to ElevenLabs; a monetised channel or client work needs a paid plan.
- Video-model generation (a separate budget) is approved once, with the total, after a test clip; failed takes cost
  the same as good ones.

## 11. Keys

- Read keys from the environment **by name only**: `ELEVENLABS_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY` or
  `GOOGLE_API_KEY`. A `.env` file above the project is acceptable; read it as UTF-8 with or without a BOM, or UTF-16
  (Windows PowerShell's `>` writes UTF-16).
- Never print, echo, log, paste or hardcode a key, never put one in a script file, a command you show or a commit, and
  never ask the person to paste one into the chat.
- A key being present proves nothing about access, model rights or quota; report those as unverified until a real
  call succeeds, but never make a paid call just to fill in a checklist.

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| A word is missing from the read, no error | the model dropped it (often a capitalised word) | round-trip check every take; emphasis in quotes, plain case |
| Take is 2-3x the expected length | silences inserted between sentences | `silencedetect`; split into sentences, generate each, concat |
| Regenerating gives the same bad take | provider or tool cache keyed on identical text | split the passage; or change a few characters |
| Tags read aloud or the call is refused | model does not support audio tags | strip tags; fall back to `eleven_multilingual_v2` |
| Stage directions spoken | brackets not stripped before TTS | strip `[...]` and `(...)` from the spoken text |
| A downloaded take is missing hours later | the connector's signed link expired (2 h) | download every `full_res_url` immediately |
| Credits burned on "retries" | generate called again instead of fetching | fetch the existing generations; never re-generate to retry |
| Captions visibly off the words | durations split by word length | script text + whisper times + `difflib` mapping |
| Captions all early or late by the same amount | cue lead differs from the voice's start offset | one lead constant, used by audio placement and cues |
| One-frame jitter between picture and captions | frames rounded in Python and in JS | compute frames once, export them |
| Names and numbers wrong in captions | whisper mishears; splits "17,000" | text from the script; glue `,000` and `-50` tails |
| Caption covers a face or prop | fixed caption band | one home per shot in negative space; props above the band |
| 9:16 caption hidden by the app's buttons | caption in the bottom 300 px or too wide | line centre y 1290-1450, width <= 65%, margins >= 17.5% |
| Captions flash too fast to read | dense, fast script | TOO TIGHT: cut words, slow the read, add a pause; never squeeze |
| Film opens on silence | silent title card or long lead | sound at frame 0, first word by 0.5 s, title burned into scene 1 |
| Pacing "slow and the pauses feel odd" | raw TTS pauses kept | cut pauses to the gap table, butt-join scenes, then consider 1.05-1.12x |
| Picture drifts from the voice over the film | picture timed to a guessed read | measure the voice first; cue everything to words or shots |
| Cost reported too low | the subscription counter lags | read the history for voice; re-read the counter before reporting |
| A published film used a drafts-only voice | macOS `say` or a free plan on a monetised channel | re-voice with a licensed route before publishing |

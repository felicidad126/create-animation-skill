# Anti-slop: catching the defaults nobody chose

Slop is what a film is made of when nobody decided: the first line any model would write, the first picture
anyone would draw for an idea, the stock sound, the preset move. Each one is small; together they make a viewer
think "AI made this" and scroll on before second 3. This file lists the tells for every layer of a film, the pass
that catches them, and what to write, draw or play instead. Picture and motion tells are in `quality-gates.md` (h);
this file adds the script, ideas, voice, sound, video-model prompts and packaging, and the checker that counts them.

**Contents:** 1. The three tests · 2. When the slop pass runs · 3. Script and narration · 4. Ideas and pictures ·
5. Voice · 6. Sound and music · 7. Video-model prompts and footage · 8. Packaging and the hand-over ·
9. `slopcheck.py` · 10. Fixing slop, in order · Traps

## 1. The three tests

1. **The swap test** (the template check of gate h): swap the subject, product or character for another. If the
   line, shot, sound or caption still fits, it was not written for this film.
2. **The first-idea test**: for the hook, the picture of each idea, the music and the last line, write down the
   first thing that comes to mind, then two more. The first is what every other film has; keep it only when it is
   also the best, and say why in the brief.
3. **The noun test**: every line names something you could draw or hear (a mug, five seconds, a sister who blinks).
   A line made of abstractions ("everything changed", "the power of time") gives the picture nothing to do.

Slop is fixed by **replacing**, never by adding: a better noun, a truer picture, a sound with a cause. A glow, a
riser or an exclamation mark added to make a weak beat land is more slop.

## 2. When the slop pass runs

| Moment | What is checked | How |
|---|---|---|
| Script written, before any voice credit | narration, title, hook, shot notes | `slopcheck.py` on the episode, then read aloud (section 3) |
| Storyboard (gate b) | the picture of each idea, the cast, the kit defaults | section 4 and gate h on the contact sheet |
| Sound plan, before `sfx.py` | events against cuts, risers, the music brief | `slopcheck.py` (it reads `sound`), section 6 |
| Video-model prompts, before any paid generation | prompt wording | `slopcheck.py prompts.md`, section 7 |
| Final review (gate e) | the whole film | the critic's **Specific** line on the scorecard; `slopcheck.py` on whatever changed, and on the `.srt` |
| Hand-over | the posting caption, the report | section 8 |

## 3. Script and narration

Scripts written by a model share a shape: a throat-clearing opener, an announced twist, a "not X, but Y" line, an
inflated adjective, a narrated feeling, a moral, then "comment below". Each spends a second of a 25 s film on
nothing. `slopcheck.py` looks for these; the last column is what to write instead.

| Tell | English | Bahasa Indonesia | Write instead |
|---|---|---|---|
| Throat-clearing opener (FAIL) | "Imagine a world where", "Have you ever wondered", "Did you know", "In today's fast-paced world", "Let's dive in", "Hey guys" | "Bayangkan kalau", "Pernahkah kamu", "Tahukah kamu", "Di era digital ini", "Seiring perkembangan zaman", "Mari kita bahas", "Yuk simak", "Halo semuanya" | line 1 is the conflict, with a concrete object: "Your mug falls." / "Mug kopimu jatuh." |
| Announced twist | "But here's the catch", "Here's the thing", "Plot twist", "Little did they know", "But wait" | "Tapi tunggu dulu", "Namun, ada satu hal", "Siapa sangka", "Ternyata oh ternyata", "Faktanya" | cut the announcement and play the twist; "One catch:" at most |
| Not X, but Y | "It's not just X, it's Y", "more than just" | "Bukan sekadar X, melainkan Y", "Lebih dari sekadar", "Tidak hanya X, tetapi juga Y" | say Y |
| Inflated words | game-changer, journey, unlock the power, testament, delve, seamless, incredible, mind-blowing, bustling | luar biasa, menakjubkan, revolusioner, memegang peranan penting, kunci sukses, mengubah segalanya, next level | the number, object or action that would make someone say it |
| Narrated feeling | "And that changed everything", "never be the same", "Let that sink in" | "Sejak itu hidupnya berubah selamanya", "Renungkan itu" | show the change: the sister blinks |
| Spelled-out moral | "The lesson?", "Moral of the story", "In the end, it's about" | "Pelajarannya?", "Pesan moralnya", "Pada akhirnya", "Kesimpulannya" | end on the turn or a question; the viewer finds the moral |
| Engagement bait (FAIL) | "Comment below", "Like and subscribe", "Follow for part 2", "Watch till the end" | "Tulis di kolom komentar", "Jangan lupa like dan subscribe", "Follow untuk part 2", "Tonton sampai habis" | a question only this film can ask, with its own noun: "Would you eat the copy?" / "Kamu mau makan kue hasil copy itu?" |
| Generic question | "What would you do?", "What do you think?" | "Kalau kamu, apa yang akan kamu lakukan?" | the same question with the film's noun in it |
| The first names every model picks | Alex, Sam, Max, Lily, Emma, Sarah | Budi, Andi, Siti, Rina, Ani, Dimas | "you", or a name with a reason (age, region, era) |

**Spoken, not written.**
- **Register (Bahasa Indonesia)**: narration is spoken Indonesian. Report connectors are the strongest tell in an
  Indonesian voice-over: "hal tersebut", "merupakan", "adapun", "yang mana", "dimana" for "which", "oleh karena
  itu", "perlu diketahui bahwa", "melakukan pengecekan" (say "mengecek"), stacked pe-an nouns. One pronoun for the
  viewer: *kamu* for shorts, *Anda* only for a formal brand film, never both. Particles (*sih, kok, kan*) and clipped
  forms (*nggak, udah*) are voice when the audience talks that way; never add slang the brief did not ask for.
  Code-mixing ("deadline-nya", "di-copy") is how people talk, not a tell.
- **Rhythm**: a model writes every sentence the same length and stacks threes ("fast, cheap and reliable"). Mix the
  lengths: a two-word line after a nine-word one lands the beat. One list of three per film at most.
- **Punctuation**: no dashes, semicolons or rows of exclamation marks in the voice text; they are written
  punctuation and a TTS voice reads them unevenly. A full stop or "..." carries the pause.
- **Read it aloud as the viewer.** A line any narrator could say about any topic is cut.

Two rewrites, the same premise:

```text
Slop  (EN): Have you ever wondered what would happen if you could freeze time? Imagine the possibilities! But
            here's the catch: it's not just about power, it's about responsibility. Let that sink in. Comment
            below what you would do!
Fixed (EN): Your mug falls. Freeze. You catch it. Five seconds, any time you want. One catch: your little sister
            just blinked. Who else can move?

Slop  (ID): Tahukah kamu? Di era serba cepat ini, waktu merupakan hal yang sangat berharga. Bayangkan jika kamu bisa
            menghentikannya! Namun, ada satu hal yang perlu kamu ketahui... Tulis jawabanmu di kolom komentar!
Fixed (ID): Mug kopimu jatuh. Beku! Kamu bisa menghentikan waktu. Lima detik saja. Mug selamat. Kue adikmu?
            Sekarang milikmu. Tapi... kenapa adikmu berkedip?
```

## 4. Ideas and pictures

An idea's picture has its own slop: the first metaphor. When the story's world really holds the object (a real bulb
that pops at the turn) it is not a metaphor and passes.

| Idea | The stock picture | Find instead |
|---|---|---|
| an idea, an insight | a lightbulb over a head | the hand that stops mid-reach; what the character now does differently |
| thinking, intelligence | a brain, gears turning in a head | the character working the problem with a prop |
| growth, success | a rocket taking off, an arrow or graph going up, a trophy | the thing itself growing in the story's world (the plant outgrows the room: `visual-grammar.md` 7) |
| money, getting rich | money raining, dollar signs in the eyes | what the money buys or costs here (the receipt, the empty fridge) |
| teamwork, a deal | a handshake, puzzle pieces clicking | two characters carrying something neither can lift alone |
| the world, "global" | a spinning globe | one recognisable street that stands for it |
| time running out | an hourglass | the story's own clock: the ice cream melting, the bus doors closing |
| confusion | question marks round the head | the character trying the wrong thing |
| AI, technology, the future | glowing brains and circuits, holograms, blue particles, binary code | the job the tool does, shown on the thing it changes |
| strategy | chess pieces | the plan carried out, one move at a time |
| sadness | rain on a window | what the character stops doing |

Picture tells the bundled kit makes easy, on top of gate h:
- **The kit's defaults left untouched.** The example episodes' palette, sets, props and cast reused as they are make
  every film from this skill look like the same film. A series keeps its cast and place (`story-and-script.md` 10);
  a new film still earns one signature detail of its own (a prop, a piece of set dressing, the light's source and
  colour), and its sets are chosen for the story, not because they exist.
- **Everything centred, everything at eye level.** Vary size and angle at every cut (`visual-grammar.md` 9-10).
- **The same push-in on every shot.** One slow creep per shot is a choice; the same creep at the same rate on all
  twelve shots is a preset.
- **A filter standing in for a hand**: one wobble, paper texture or grain laid over everything to look hand-made.
  The hand is in the marks (`styles-catalog.md` 7).
- **Stock reaction marks on every beat** (sweat drops, anger veins, heart eyes, spinning stars): one of them in a
  meme short is a style; on every reaction it replaces acting (`motion-principles.md` 7).

## 5. Voice

| Tell | Instead |
|---|---|
| The same bright "explainer" delivery whatever the genre | the voice for the genre (`voice-and-captions.md` 2); the turn line slower and lower |
| Every sentence the same length, every pause the same | vary sentence length in the script; cut pauses to the genre (`voice-and-captions.md` 4) so the breath before the turn is the longest |
| An audio tag or emphasis on every line | two or three per film, each where a beat begins |
| Loanwords, names or numbers misread by an Indonesian voice, or numbers read in English | spell numbers in Indonesian words in the voice text; check every name and loanword in the whisper transcript (`voice-and-captions.md` 8) |
| A library's most-used default voice for a film with a character | a voice chosen for the character, fixed for the series; never a paid voice without asking |

## 6. Sound and music

| Tell | Instead |
|---|---|
| A whoosh on every cut | a cut that is only an edit stays silent (`sound-and-music.md` 2); a whoosh needs something moving fast in the picture |
| A riser before every reveal, a boom on every title | one riser and one impact per film (`sound-and-music.md` 4) |
| A sparkle or chime for anything magic or "AI" | the power's own signature sound, the same clip every time |
| Meme sounds standing in for a joke (vine boom, record scratch, crickets after a joke, air horn, laugh track) | the joke lands in the picture; a meme sound only in a meme short the person asked for |
| The stock bed: upbeat corporate ukulele, "inspiring" piano and claps, lo-fi under everything, an epic trailer build under a 20 s short | a music brief in numbers (`sound-and-music.md` 7): tempo, mode, sections, the rest before the turn |
| Wall-to-wall music that never changes | a mood per section, out for the turn, an ending that breathes |
| Effect prompts made of adjectives ("epic cinematic boom") | the physical source, the material and the length |

## 7. Video-model prompts and footage

Prompt slop: "cinematic, epic, stunning, breathtaking, 8k, masterpiece, hyper-realistic, ultra-detailed,
award-winning, trending on ArtStation, Unreal Engine, octane render, golden hour". These words pull every model to
the same glossy average: golden light, a teal-and-orange grade, shallow focus on everything, plastic skin, a slow
floating camera. The four-block prompt (`engine-ai-video.md`) describes the physical instead (medium, palette by
name, the light's source, materials, timed action, contacts); keep it that way. In a `[NEGATIVE]` block these words
are fine, and the checker skips them there.

Footage slop to reject at gate (i), next to identity drift:
- a camera that drifts or orbits because it can, not to follow an action;
- golden or blue hour in every scene whatever time the story says;
- idle sway and smiles at the camera standing in for acting;
- surfaces too clean, skin too smooth, a rim light on every edge;
- an aerial establishing shot the story never asked for.

## 8. Packaging and the hand-over

- **Posting caption and title**: no emoji wall, no "You won't believe", "INSANE", "Wajib tonton!", "Auto merinding",
  "Fakta mengejutkan"; 3-5 specific hashtags at most, never #fyp, #viral or #foryou (they say nothing about the
  film). One line in the film's own voice that names its object: "What if you could freeze time for five seconds?"
  beats "MIND-BLOWING time hack #fyp". Offer it once, after the film is approved (`story-and-script.md` 7).
- **The hand-over message**: numbers and plain words, no self-praise ("stunning", "polished", "cinematic", "I'm
  excited to share"). It says what was measured and what still needs a human (`quality-gates.md` (j)). "Looks
  great" is not a finding.

## 9. `slopcheck.py`

```bash
python3 <skill>/scripts/slopcheck.py src/episodes/<slug>             # script, title, shot notes, sound plan, *.tsx
python3 <skill>/scripts/slopcheck.py BRIEF.md prompts.md caption.txt  # prose: briefs, video-model prompts, captions
python3 <skill>/scripts/slopcheck.py out/<slug>/<slug>.srt            # the delivered subtitles, read as narration
python3 <skill>/scripts/slopcheck.py src/components                   # UI or web code: gate h's UI tells
```

Options: `--lang id|en` (default: the episode's `lang`, else detected), `--voice` (read a prose file as narration),
`--strict` (warnings fail too), `--json`. Python 3.9+, no packages.

| Where | What it counts |
|---|---|
| Narration (`script` in `episode.json`, an `.srt`, or prose with `--voice`) | the section 3 lists in English and Indonesian; a hook over 9 words; sentences over 14 words; dashes, semicolons, emoji, capitals, digits and piles of exclamation marks in the voice text; *Anda* mixed with *kamu*, report connectors, repeated *tersebut*; scaffold placeholders left in |
| Titles, shot notes, prose | clickbait words; stock metaphors (section 4); in prose also prompt slop (section 7), generic hashtags, emoji walls, more than five hashtags |
| `sound` in `episode.json` | whooshes landing on cuts (read from `timeline.json` once `plan.py` has run), more than one riser, more than two booms or impacts, meme sounds, a music prompt with no tempo, the stock bed |
| Code (`.tsx .ts .jsx .js .mjs .css .scss .html .vue .svelte`) | `transition-all`, pulse, ping and bounce loops, `hover:scale`, gradient text, purple-to-blue gradients, coloured glows, emoji as icons, uppercase tracked labels, linear easing, `interpolate()` with no easing; in frame code also `Math.random`, `Date` and `performance.now` (law 8) |

**Levels.** FAIL is a tell with almost no good use (an opener, engagement bait, a leftover placeholder,
`transition-all`, randomness in a frame). WARN needs a look; it may be meant. The exit code is 1 on any FAIL, and on
any WARN with `--strict`.

**Allowing a deliberate one.** Put `slop-ok` in a comment on the line (code, prose), or name it in `episode.json`
with the reason; a key matches a finding's text or its category. Allowed findings are still counted and their
reasons printed, so the choice stays visible in the report:

```json
"slop_ok": {"One cookie, made from pure energy": "the one fact line: its numbers have to land in one breath",
            "Bayangkan": "the format's premise line, said once"}
```

**What it cannot do**: judge whether a picture is the first idea, whether a voice sounds bright, whether a joke
lands. It is a net for the tells that can be counted, cast before money or render time is spent. A clean run is
not a pass of gate h.

## 10. Fixing slop, in order

1. **Premise first.** A film that fails the swap test as a whole needs a sharper premise or signature detail
   (`story-and-script.md` 2), not better lines.
2. **Then the line**: cut the tell. If the line is empty without it, cut the line; if the beat needs a line, write
   the concrete version (a noun, a number, an action).
3. **Then the picture of the line** (section 4), then a sound with a cause (section 6).
4. Re-run `slopcheck.py`, read the script aloud once more, and log the round in `ledger.md` like any other fix.
   A script change after the voice was made means a new take: fix the script before any credits are spent.

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| The script passes the checker and still sounds generated | a clean run read as a pass | the three tests, read aloud; the critic's Specific line |
| Every tell removed and the script is now flat | tells deleted, nothing concrete put back | replace each with a noun, a number or an action |
| A rewrite trades one tell for its neighbour ("But here's the catch" becomes "Plot twist:") | swapping phrases | cut the announcement and play the twist |
| The Indonesian narration sounds like a translated report | written register, *Anda* and *kamu* mixed | spoken register, one pronoun, plain verbs |
| The format's own line is flagged (a premise said with "Bayangkan") | the format wants it | `slop_ok` with the reason, once |
| A meme short is flagged for meme sounds | the person asked for that format | `slop_ok` with the reason |
| Slop creeps back after the critic's fixes | fixes written in a hurry | re-run the checker on the changed files every round |
| A paid voice take has to be redone for one phrase | the slop pass ran after the voice | run it on the script before `voice.py` or `voice_cloud.py` |

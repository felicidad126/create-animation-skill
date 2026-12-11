# Visual grammar: canvas, characters, light, staging, shots, pace

How a frame of this skill should look and how frames follow each other. The style catalogue
(`styles-catalog.md`) says which hand draws the marks; this file holds the rules that apply under
every hand. Numbers come from measured or shipped films; where two sources disagree, both are
given and the default is marked. Timing, easing, acting and seams in depth: `motion-principles.md`;
how each engine implements these rules: the `engine-*.md` files.

## Contents

1. Canvas and formats
2. Character construction
3. Expressions and acting
4. Character consistency
5. Light and colour
6. Staging and composition
7. Acting out ideas instead of showing text
8. On-screen text and subtitles
9. Shot vocabulary: sizes, angles, moves
10. Shot rotation and pace
11. Two motion styles
12. One bright element: where the richness goes
13. Storyboard-still checklist and motion check
14. Traps

## 1. Canvas and formats

| Shape | Output px | Use | Staging notes |
|---|---|---|---|
| 16:9 | 1920x1080 | YouTube, site, story films | left / centre / right staging, lateral tracking, horizontal match cuts |
| 9:16 | 1080x1920 | Shorts, Reels, TikTok | depth (foreground / background), vertical reveals, stacked motion |
| 1:1 | 1080x1080 | feeds, square posts, stills | one centred subject group, generous margins |
| 4:5 | 1080x1350 | feeds (portrait post) | as 1:1, with room for a caption band below the subject |
| stills | 1600x900 web hero, 1200x630 social card, 2550x3300 letter at 300 dpi | animated stills, covers, cards | a still is a one-frame film: same tools, same checks |

- **Draw in world units, frame with a camera, render at a scale.** Pick one world per film and never
  draw in output pixels. Proven setups: a 1920x1080 world rendered 1:1 (dusk What-If studio); a
  2560x1440 world rendered at scale 0.75 to 1920x1080 (stick-figure shorts: the oversampling keeps
  thin ink lines clean); a 1080x1920 world rendered without scaling for 9:16; a low-resolution
  logical grid blown up by a whole number for pixel art (320x180 x6 = 1920x1080, 180x320 x6 for 9:16,
  nearest-neighbour only); canvas plates with logical `W x H` and a `--scale` multiplier (0.5 for a
  thumbnail, 1 for the page, 3 for print).
- **Frame rate.** Default 30 fps. 24 fps when matching a measured genre (the dusk What-If look was
  measured at 24). Hand-drawn cel styles animate on twos (a new drawing every 2 frames); pixel art
  holds each cel 3 frames (a 10 fps feel). UI-heavy launch films may run 60 fps with motion blur.
- **Recompose per shape, never crop.** One timeline can ship several shapes, but each shape gets
  its own staging, camera path and caption band. A 16:9 render centre-cropped to 9:16 cuts heads,
  hands and the action; it is not a 9:16 film.
- **Safe zones.**
  - 16:9: subtitle line at about 86-90% of frame height (the bundled studio defaults to 86%), side
    margins about 14% of the width (360 of 2560 world units). Feet and key props stay above the band
    or on clear floor inside it.
  - 9:16: keep text and key action out of the top 14%, the bottom 25% and the right 14% (the
    platform's button column) of the frame. One source used a gentler top 120 px / bottom 300 px;
    default to the 14 / 25 / 14% rule because platform overlays change.
  - 1:1 and 4:5: no source measured overlays; keep text and faces inside the central 90%.
  - Every line a viewer must read is at least 32 px tall at 1080 across on phone shapes, and never
    under 28 px at 1080 in any frame.
- **Ground lines.** 16:9: figures stand on a ground at 87-96% of frame height (world y 1250-1380 of
  1440); a table top sits near 65% (y 940) when figures stand behind it. 9:16: ground near 77-78% of
  height (y 1480-1500 of 1920), heads around 52-57% (y 1000-1100).
- **First frame.** Platforms use frame 0 as the thumbnail. Never open on a blank or near-blank
  frame: open on the hook picture, or fade from black over 8-10 frames into it.

## 2. Character construction

### 2a. The stick-figure family (default cast)

White round head, ink outline, stick limbs, one costume colour. Two shipped rigs agree on the head
(radius 62 world units at figure scale 1) and on the overall shape; use these numbers as the base.

| Part | Spec (world units, figure scale 1) |
|---|---|
| Height | about 380-420 from feet to top of head; the head is roughly a third of the figure (3-3.4 heads tall) |
| Origin | between the feet on the ground line (or at the hip, with legs hanging below) |
| Head | a perfect circle, r 62, off-white fill (#fbfbf8 / #F6EFE3), ink outline 7 px (#16161d / #1D2033); centre about 320-350 above the ground |
| Eyes | two ink ovals about 6.5 x 10 (taller, about 13, when surprised), about 42 apart; eyes, brows and mouth shift together toward the look direction |
| Brows | short ink strokes about 24 long and 6 wide, about 30 above the eyes. **Brows carry the mood**: raise, pinch, tilt them before touching the mouth |
| Mouth | one small stroke about 5-5.5 wide, no wider than about 28; an open "o" for surprise |
| Torso | one rounded trapezoid from shoulders to hips (about 132 tall), filled with the costume colour, 7 px outline, optional seam or pocket dashes in a darker shade |
| Arms, legs | single ink lines about 9 px, two segments each (upper arm about 62, forearm 58, thigh 72, shin 68); bend at elbow and knee only |
| Hands | mitten circles r about 15 (white), or a mitten with a thumb: `open` (palm and thumb) and `point` (index out) |
| Feet | short rounded sneakers (an ellipse about 44 x 22) in an accent colour |
| Extras | hair tuft / bun / curls / bob / none, glasses, scarf, lab coat, hood, sweat drop 0-1, head tilt, breathing bob |

- **One outline weight for every character** (7 px at scale 1) and the same weight in every shot.
- **Limbs read against the set.** Either light limbs with a dark outline (draw the outline as a
  stroke 7 px wider underneath), or a dark body that catches a rim light, with the head always the
  brightest thing. A navy limb on a navy wall disappears.
- **Readable from one colour plus one detail.** Yellow raincoat; coral jacket and a curl; purple
  suit, glasses and slick hair. Never reuse another channel's costume pairing.
- **Scale by age.** A child is about 0.7-0.8 of the adult figure; keep line weight constant.
- **Three-quarter or profile by default** (`yaw`): the body narrows and the face slides toward the
  side it faces. Front-on is for direct address and payoff close-ups.
- **Seated figures go in profile**: thighs forward (upper leg about 80 degrees), shins back down
  (about -80), hips on the seat edge. Front-on sitting reads as standing in front of the chair.
- **The raised hand is on the side the figure faces.** Turned three-quarter, that arm is the far
  one: its shoulder tucks behind the chest, but it reaches into the open space in front of the
  figure and reads clearly. The near arm hangs over the side of the body, toward the back.
- **A hand cannot touch the head** on a rig that draws the head after the arms: the mitten vanishes
  behind it and a raised arm reads as a wave. In a close-up, leave the rig's arms down and draw a
  sleeve and mitten yourself after the character; in a medium, act it with the head and a jolt.

### 2b. Other families

| Family | Construction | Keep |
|---|---|---|
| Slender line figure (minimal hand-drawn) | modest round head, long single-line torso and limbs, 4-4.5 heads tall, small oval hands and feet, fine slightly irregular pen line | no chibi heads, no mittens, no filled or triangular shirt torso; push expressions hard (wide surprise, squint, big grin, deflated frown) |
| Rubber-hose (1930s) | thin-line stick body or a bean body with hose limbs; paper-white circle face, black oval eyes, tiny brows and mouth, two curved hair tufts; one uniform ink line, no thick-thin | spine stays one thin line through every bend and stretch; joints connected; limbs follow the body about 2 frames behind on the same arc; squash on landing, stretch in the air; no costume, bow tie or gloves that drift toward a famous character |
| Painted adventure stick figure | pale ivory circle head, two tiny dot eyes, one mouth stroke, blank cheeks; torso one stroke the same weight as the limbs, arms from one shoulder point, a visible Y at the hip; compact role workwear that leaves limbs visible | no blush, nose, ears or face shadow; costume never hides the joints |
| Big-head cartoon (dialogue skits, modern story) | large round expressive head (eyes, brows, mouth from a library, swapped per line), detailed costume body, thin black stick limbs; age shown by beard or worn clothes | space characters so props and arm paths never cross the other face; camera pushes to the speaker's close-up |
| Painted cartoon (mythology) | expressive 2D faces, dark-brown contours, grouped cel shading with painterly texture, thin simplified limbs, compact round hands, naturally narrow wrists | every character shares the drawing grammar but has its own skin tone, age, hair or beard, costume; draw hand-wrist-forearm as one whole contact pose, never an IK-stretched arm |
| Pixel stick figure | white 1-logical-pixel limb core with a dark offset shadow, round head (outer r 5, inner r 4), torso 12, legs 9 + 9, arms 7.3 + 7.3 logical px; 1-2 small occupation accessories (chef hat and apron, cap and satchel) | integer grid, fixed bone lengths, accessories anchored to their body part |
| Blocky 3D (toy figure) | box head, box torso, box limbs, about 5 units tall (adult height 1.0, child about 0.8); skin, shirt, pants, shoes, hair colours; hair styles (short, curly, spiky, cap, long, pigtails, bald, bun, grey); extras (glasses, collar, tie, apron, cardigan) | flat bright colours, chunky parts, no fine detail; face the camera side (yaw -60 to 60) when speaking |
| Drawn human (storybook, pencil, painted styles) | built from a canon and a skeleton: adult 7.5 heads (heroic 8), child 4-7 by age (1 y 4, 3 y 5, 6 y 5.75, 8 y 6, 9 y 6.2, 12 y 7); adult crotch at half height, elbow at waist, wrist at crotch, hand = face, foot = forearm; joints inside real ranges (elbow 0-150, knee 0-140) | five fingers where seen, knuckles on an arc, thumb leaving the palm at its base (not the wrist), weight over the feet, interior contours (eyelids, mouth split, toes, joins between forms) |

Mitten hands are a deliberate convention inside the stick-figure, rubber-hose and blocky families.
In any style that draws anatomy, mittens and rubber joints read as mechanical shape assembly: draw
real hands there.

## 3. Expressions and acting

- **Expression set.** Minimum: neutral, happy, smug/sly, surprised/shock, worried, sad, angry,
  scared. Comedy adds oops, cool (shades drop on), dizzy, tired (heavy lids, dark rings), think.
  Extras: sweat drop for nerves, blink with a different seed per character, eyes that light up in
  a power's colour.
- **Swap faces, never morph them.** Change the expression through a blink, on the word that
  motivates it. Hold the old face until the new key lands.
- **Act with the whole body.** The emotion changes gaze, head tilt, lean, arm reach and stance
  together; a swapped mouth on the same pose is not acting. Prefer asymmetry and clear silhouettes
  over front-facing pictograms.
- **Anticipation, hold, overshoot.** A crouch before a step, a wind-up before a grab, a 2-frame hold
  on the beat of realisation, overshoot and settle on landings and catches.
- **Contact is real.** Hands touch the keyboard, the note, the parcel; feet plant and do not slide
  (no more than about 4 mm a frame at real scale); a held prop follows the hand exactly (compute the
  hand position, attach the prop there).

## 4. Character consistency

**Build each character once; every shot poses it, nothing ever redraws it.** A character drawn
per shot drifts per shot: glasses change size, the coat changes yellow, a sixth finger appears.

1. **Write the identity in one paragraph**: age, height in heads, and the 5-8 features a child would
   draw from memory (stick figures: one saturated costume colour plus one detail; pixel figures: one
   or two accessories).
2. **Fix palette roles, not colours**: `coat`, `skin`, `hair`, `accent`, each with a hue family. Each
   style maps the roles into its own medium (a riso overprint, a pencil hatch, a flat fill).
3. **Build the cast sheet / model sheet** before any shot: turnaround (front, three-quarter,
   profile, back) on a head grid, six expressions, six poses, six hands, and a scale line-up of the
   whole cast with crowns level and heads within about 10% where they should match. Look at it at
   full size. This is the one approval; any later change bumps its version and re-renders the sheet.
4. **Check every new look for resemblance** on the cast sheet, by silhouette: a teal beanie with a
   yellow pom-pom drifted toward a famous cartoon and was replaced by curls and headphones.
5. **Prove it in every style you will use**: the same pose and camera in each hand, side by side.
   If it reads as a different person, fix that style's role mapping, not the character. Grid styles
   (pixel, bricks) exaggerate small rings such as glasses to a minimum size and drop what a sprite
   cannot hold (lids, brows).
6. **In a multi-character cast**, put every character on one board: line weight, shading, face and
   hand simplification must match across the cast while skin, hair and costume stay individual.
   "Same style" never means everyone in the same robe or with the same face.
7. **AI video models**: repeat the frozen character block word for word in every prompt and attach
   an approved reference in the reference slot (full rules in `styles-catalog.md`, family c).
8. **Continuity across shots**: same costume, same set layout, the same props in the same places;
   screen direction held; prop ownership tracked (who holds it, where it rests) and never
   teleported by a cut; counters that track story time (crossed calendar days, a clock, a growing
   pile) set per shot to match.

## 5. Light and colour

### The default: dark set, one motivated light

The light, more than limb animation, makes these films feel real.

- **Dark, desaturated sets**: night navy, slate, teal-grey, or muted mid-dark interiors. A working
  room palette: wall #443A4B, side wall #362E3E, ceiling #211B28, floor #2E2228, wood #5B4038,
  practical warm #FFB46A, glow #FFD39A.
- **One motivated light per shot, from something you can see**: a streetlamp, a pendant, a desk
  lamp, a window with the sun in it, string lights, a lit doorway, a phone screen on a face,
  headlights, a spotlight cone, a glowing door. Draw it as a cone plus a pool with screen blending.
- **Pools and dark corners, never even light.** Sink the mid-tones with a darkening veil that has a
  hole at each light: about 0.28 strength in a wide that must show the floor, 0.42-0.5 elsewhere
  (0.52 lost the floor). Size each hole to its pool of light (a kitchen window: 430 units, not 720),
  then paint the glows again on top.
- **A rim light on every character edge** facing the light (warm for lamps and sun, red for the
  turn, blue for moonlight and screens).
- **The costume colour is the only saturated hue** in most frames. Props sit a step darker than
  the character; nothing outshines the face.
- **Atmosphere always moves**: rain in 2-3 layers with brighter streaks inside the light cone,
  splashes, dust in the beam, haze, steam, confetti, falling bills, soft bokeh. Offset the set's
  clock per shot so idle motion carries across cuts instead of restarting.
- **Depth**: a dark blurred foreground object in about a third of the shots (blur steps 3, 6, 10,
  16); sharp middle; soft background on close-ups (set scaled 1.5-2x and blurred, standard
  deviation 14 or less; blur the set, never the figure).
- **Finish**: a radial vignette on every shot; film grain on twos where the style allows it.
- **Dusk variant** (speculative "what if" films): purple-to-orange sky, low sun with soft rays
  behind the subject; night variant: deep blue sky, moon where the sun was, city windows lit.

### Other families, same law

- **The law under every style:** one named light direction per scene (or per film), and everything
  obeys it: core shadow, reflected light, cast shadow on whatever it touches, contact shadow where
  it meets the ground. A subject with no cast shadow looks pasted on. Translucent things let 15-20%
  of what is behind them through.
- **Exceptions that are part of a style**: rubber-hose and blueprint use even, diffuse or no light
  (no pools, glints, bloom or cast light); bright blocky 3D uses sunny / storm / night presets;
  isometric keeps a night-cool ambient on warm materials so the one warm source is the only
  saturated warmth.
- **AI-model palettes**: name colours in words (deep cobalt, dusty sage, faded brick-red), never as
  hex; at most three saturated accents, each with a meaning (danger, discovery, success).

## 6. Staging and composition

- **Hero on the left third, partner on the right facing left, the object of the scene between
  them.** 16:9 positions: hero x 18-34% of width (470-860 of 2560), second character x 66-82%
  (1700-2090). Medium: one figure at scale 2.6-2.8 on one side. Close-up: figure scale 3.2-3.4 on the
  right third, set scaled 1.5-2x and blurred behind.
- **One dominant viewing target per shot.** Know what the eye should land on; make it the
  brightest, sharpest, most saturated thing in its area.
- **Silhouettes read**: limbs clear of the torso where the pose matters, profile or three-quarter
  for actions, no limb lost against a same-value wall.
- **Nobody blocks anybody.** Keep figures apart (blocky 3D: 2.5 units or more; 2D: no overlapping
  silhouettes unless one is a deliberate foreground); props and arm paths never cross a face;
  nothing stands inside a wall or table. Furniture goes along the back and side walls so the floor
  where people stand and walk stays a clear zone.
- **Clear space round hands**: a ruler beside an entering arm read as a thin arm. In an insert,
  scale the entering arm up hard (sleeve 100-130 wide, mitten 4.5-5x) and bring it in from the side
  of frame where that character stands in the neighbouring shots.
- **Over-the-shoulder needs a big foreground figure**: dark, blurred, about a third of the frame. A
  small one reads as a mistake.
- **The world is full and grounded.** Wides show 20 or more designed objects; no empty wall, no
  floating furniture. Everything that stands has legs and a contact shadow, sits on its surface, at
  the right scale, toward the room's vanishing point (rooms are one-point perspective boxes 3.2-3.5
  deep). Spread repeating set pieces (windows, bulbs, wall lines, buildings) across the full width.
- **Everything the script names is on screen.** If the line says a rocket, a dog or a vending
  machine, build it and give its line a shot (an insert on it).
- **Mid-ground characters sit inside the crop of every shot** that uses the set, not just the wide.
- **Body-left is not screen-left.** For every key hand action note which of the character's own
  hands acts, where it enters frame, and which side the elbow returns to; never mirror an asset
  that has asymmetric identity features or props.
- **In 9:16**, compose natively: full-body shots keep crown to feet and the caption zone clear;
  close-ups never show the flat bottom edge of a half-body drawing.

## 7. Acting out ideas instead of showing text

Muted and caption-free, a viewer should still follow every idea, because the set, the props, the
gestures, the light and the camera do the explaining. Numbers become physical things that act, drawn
at their real relative size whenever size carries meaning.

| Idea | Act it out as |
|---|---|
| Odds or probability (stay 1/3 vs switch 2/3) | glowing tokens sit on the options; when information arrives a token hops from the revealed option to the other, which now holds two; the option signs flip to the new odds |
| "Feels even, but isn't" | a balance or seesaw in a thought bubble sits level, then slams down on one side |
| "Most people do X" | a faint crowd of past people appears and all do X; one does the other thing |
| Exponential growth, doubling | two stacks at true scale on a table; one doubles as copies drop onto it (or the object splits into two, then four), overtakes the other, bursts through the top of the frame; a day counter on the wall keeps score |
| "For 30 days" / time passing | a wall calendar flips its pages from 1 to 30; a button is pressed and the years flip while the feet stay planted |
| Hidden data inside a thing (a photo's time and place) | the items lift out of the object on glowing threads, then slide back inside |
| How something works | a real machine built of many small parts, each with a job, running while you watch; never boxes and arrows |
| A transformation (A becomes B) | write the mapping table first (this part becomes that part) and keep positions literally; the mapping is the shot |
| A choice between options | distinct recognisable objects (letters A/B/C on them only if needed); only one moves or glows at a time |
| A cause reaching a target | follow the prop, light or ripple along one screen direction or landmark; show the target's state before the effect arrives, then the change |
| An abstract tech idea | a physical interaction: bump an invisible glass ceiling, tap the floor to send a ripple, draw a bridge of light, push open a heavy vault door |
| Scale | the real thing beside something known, at true size; small figures and one object repeated to the horizon |
| A threat | the threat itself in the picture, not a narrated or labelled one |

- **One idea per shot.** If a shot needs a second idea, it is two shots.
- **The action lands on the word.** Start the move 2-4 frames before the key word.
- **A number the voice says does not also need writing.** Write it only when it is a prop that
  naturally carries text (a wall clock, a scoreboard, a luggage tag).
- **Avoid abstract liquid morphs** (stairs melting into a clock): they read as mush and make AI
  models flicker. Use physical, character-driven actions.
- **Skip the first metaphor.** A lightbulb over a head, gears in a brain, a rocket for growth, a
  handshake for a deal, money raining: every film has them. Find the picture in this story's world
  (`anti-slop.md` 4).

## 8. On-screen text and subtitles

**The default rule: plain subtitles are the only always-on text.** Fact cards and typography read
as machine-made filler.

- **Banned outright**: on-screen source credits (they live in the brief), opening title cards, a lone
  hovering question mark, labels floating in the air, gauges and meters, rubber stamps, stakes tags,
  chips and pills, frame-filling typography, fact cards.
- **Text inside the scene is a garnish, never the carrier.** A single short word or number at once,
  printed on something that exists in the world and rendered with the same line, light and
  perspective as its surroundings; it arrives and leaves with the action, on its word. Our own
  examples: a parking meter's display ticking to "0:00"; a luggage tag reading "LOST"; a scoreboard
  turning from 2-1 to 2-2; the actual words on a laptop the hero is typing on (an error, a search).
- **Plain subtitles**: one line of 2-4 words, broken at punctuation or at pauses over 0.35 s; white
  heavy sans (for example Inter 800) with a soft dark shadow; no karaoke highlight, no pops, no
  colour changes. Size about 4.9% of frame height in 16:9 (70 px on a 1440 world, 52 px at 1080),
  about 3.5% in 9:16 (68 px on 1920). Position: 16:9 line at 86-90% of height with 14% side
  margins; 9:16 line at about 71-74% of height with 70 px margins, just above the bottom-25% UI
  zone. Never over a face; key props stay above the band. Subtitles change exactly with the words.
- **Reading time for any other text**: on screen at least max(0.7 s, 0.3 s per word), counted from
  the frame the last word is complete; longer for children or second-language viewers. Never more
  than one text block at once in a story film.
- **Text needs a calm ground.** Never set type over a busy picture without a plate (a solid or tinted
  panel, a scrim, or an empty patch the composition left for it). Squint: if a letter disappears,
  the plate is missing.
- **AI video models generate no words at all** (no captions, signs, UI copy, numbers): models garble
  them and add stray signage. Make message bubbles, meters and notifications icon-only; add any text
  in post.

Where sources differ, and the defaults:

| Case | Allowed | Default |
|---|---|---|
| "What if" episodes | the genre opens on a premise title card (small first line, big second line) over the establishing wide, and uses small mono readouts (a timer, a chip naming the power) | no title card; put the premise in the voice and the platform title; show a power's state with an in-world prop (a stopwatch in the hand) rather than a floating chip |
| Explainer media whose lettering is part of the hand (chalkboard labels, blueprint dimensions, handwritten whiteboard words, pixel choice letters) | labels drawn in the medium, pinned to the object | allowed, one block at a time, written on (never faded in), held for reading time |
| Meme and blocky-3D shorts | one big word at a time, bold display face with outline, a stronger pop on key words | only when the person asks for that look; otherwise plain subtitles |
| Product launch or brand film | one composed end card (name, one line, the exact call to action) | allowed once, at the end, held 3 s or more; never a stack of end cards |

## 9. Shot vocabulary: sizes, angles, moves

### Sizes and angles

Camera values are the zoom of a 2D camera that centres a world point (1 = the whole world frame)
and the figure scale used in the 2560x1440 stick-figure world.

| Code | Shot | What is in frame | Camera value | Use it for |
|---|---|---|---|---|
| `ews` | extreme wide / establishing | the whole lit place, the character small in it | zoom 0.75-1.1 | opening a place, scale, a payoff that shows the changed world |
| `ws` | wide | full figures head to toe with the set | zoom about 1 | geography, entrances, the payoff |
| `mls` | medium long | knees up | between wide and medium | walking into an action, two people with a prop |
| `ms` | medium | waist up | zoom 1.6-2; figure scale 2.6-2.8 | reactions, a line with a gesture |
| `two` | two-shot | two characters, both faces readable | medium or medium-long | exchanges, dialogue |
| `mcu` | medium close-up | chest up | between medium and close-up | the line that matters |
| `cu` | close-up | the head | zoom 3-4.5; figure scale 3.2-3.4 on the right third | a decision, an emotion, the question at the end |
| `ecu` | extreme close-up | eyes, a mouth, a hand | zoom above 4.5 | a shock beat, a tiny detail |
| `ins` | insert / macro | one object huge in frame, shallow focus, often from above | object framed whole | the prop the line names; an acted-out number |
| `ots` | over the shoulder | a big dark blurred foreground figure (about a third of frame) and the other character | medium | confrontation, a relationship |
| `pov` | point of view | what the character sees | any | discovery, a screen, a door |
| `high` | high angle | looking down at a figure, a desk, a landing | any size | smallness, pressure, a tabletop |
| `top` | top-down | straight down | wide or insert | a map, a desk, a plate, a survival route |
| `low` | low angle | looking up at a figure against the sky | medium or wide | power, resolve, a rooftop |
| `worm` / `ground` | camera on the floor | feet, the floor plane, figures towering | any | a fall, a crawl, a comic reveal |
| schematic / cutaway | diagram ground | a dark grid or a cutaway of the thing, line icons, a number counting | full frame | the science beat; keep it in the film's own hand |

### Camera moves

| Code | Move | Numbers | Use it for |
|---|---|---|---|
| `lock` | static | nothing moves the frame, so something inside must | a gag that needs a still frame, a reaction |
| `creep` | slow eased push (the default on every shot) | scale 1.00 to 1.04-1.14 across the shot, around the subject | keeping holds alive |
| `push` | faster push | toward the subject during the line | emphasis |
| `reveal_push` | start behind an obstruction or on a detail, push past it | foreground clears fast, background unfolds | revealing a place or a second character |
| `crash_in` | lens punch-in | lens 1 to about 2.2 over about 12 frames, ease out | a shock, a comic realisation |
| `drift` | handheld | summed slow sines: about +/-8 px and +/-0.25 degree (frames-only); about +/-5 px under full animation | living holds, documentary voice |
| pan / follow | the camera travels with a walk | follows the action, splashes at the feet | journeys, entrances |
| dolly zoom | camera dollies while the lens holds the subject's size | needs two or more planes behind the subject | the moment of realisation (once a film) |
| shake | impact kick | jolt the frame 20-26 px on contact over about 2 frames, then let it ring down like a spring (period near 5 frames, still after about 10) on a squared decay; drive it with smooth low-frequency noise, not fresh random values each frame | a hit, a slam, a landing |
| flash | light hit | one frame full, about 35% the next; white for a photo taken | impacts, lightning, a camera |
| dip to black | 2 frames of black | before the big reveal | the reveal |
| speed ramp / freeze | slow motion at the peak, or a freeze on the telling pose | ease in and out of the ramp; a freeze keeps something moving | once each per film at most |

- **Camera mechanics.** Interpolate zoom in log2 (a push spends equal time per doubling) and ease
  each segment in-out (cubic). One camera serves every depth plane, so parallax is true; never give
  each layer its own drift. Anchor textures and grain to the world, not the screen. When the line
  ends, the camera settles; it does not keep drifting.
- **Line weight in close-ups.** A camera scale S makes a nib read S times heavier. Divide stroke
  widths by S^0.35 (a 3x close-up then reads about 2x heavier, close rather than enlarged); one
  source aims lighter, about 1.5x at 3x. Never the full 3x for textured hand-drawn styles; bold
  vector stick figures may scale fully if the outline does not turn into a cartoon border.
- **Not by default**: whip pans, spins, an orbit around flat 2D characters, random zooms, a glitch
  overlay, a light sweep nothing in the picture casts, lens flares, a cross dissolve between unrelated
  pictures, particle bursts with no force behind them. Use a cut on the beat, one shake on a real
  impact, the world's own light, dust born on a real contact.
- **Cuts that carry motion.** Cut between two shots that are both at rest or both at one speed. For a
  fast seam, accelerate out over 0.2-0.4 s, cut after the fastest frame, open the next shot at the
  same speed and direction, then settle. Past about 2.5 frame widths a second, motion reads as a
  smear; cut on the beat instead. Whatever crosses the cut keeps position, size, colour and edge.

## 10. Shot rotation and pace

### Rotation

- **No two neighbouring shots share a size and an angle.** Cuts come from changing shot size, not
  from motion: wide, then an insert, then a medium, then a close-up of a hand, then a reaction.
- **Story rotation (default)**: open on the place in a wide; cut in to the object that matters; a
  medium for how the character takes it; tight on the face as they decide; the idea acted out (wide or
  medium); widen again for the payoff; finish tight on the face that is left wondering.
- **Dialogue rotation**: `ews` to open, `mcu`/`cu` for lines, `two` for exchanges, `ws` for payoffs.
- **Contact rotation**: environment wide -> contact insert (the hand, the grip, the trigger) -> the
  result -> the reaction close-up.
- **Survival / thriller rotation**: top-down map, wide, close-up, object insert, over-the-shoulder,
  across at least three settings.
- A same-axis push with no new information is not a new shot.

### Pace

| Format | Cut rate | Shot length | Notes |
|---|---|---|---|
| Shorts, 15-30 s | about 27 cuts a minute or more; a cold open can run 40-70 | median 0.7-3 s; blocky-3D shorts cut every 1-2.5 s | the opening runs about twice as fast as the rest |
| Story films, 30-90 s | one cut per 2.5-4 s, tightening to 2-3 s during action | roughly 9-12 shots fill 30 s and 18-22 fill 60 s | keep every shot between 1 s and 6 s |
| Long holds | rare | up to about 12 s in the measured genre | only with a real action developing inside |

- **Nothing static for more than about 3 s**, and the principal picture (what the shot is about)
  changes within about 2.5 s. Subtitle changes, background particles and a whole-frame zoom do not
  count as a change. Something (dust, steam, a sway, a push-in) moves in every second, from frame 0.
- **Cut on the word**: each shot starts on, or 2-4 frames before, its key word; actions land within
  about 3 frames of the word.
- **Never cut to an empty frame**: whatever a shot builds, something is already on at its first
  frame (start a pop at shot frame 3, not -1).
- **Opening**: a cold open on the conflict, or a fade from black over 8-10 frames; no logos, no blank
  holds. **Ending**: hold on the hero about 3 s after the last word, fade over the last 15-18
  frames; no title card.

## 11. Two motion styles

Pick one per film, or cut the same story both ways and compare; sets, narration and sound stay
identical between the two.

| | Frames-only (tableaux) | Full animation |
|---|---|---|
| What moves | the picture rests on one composed pose per beat; life stays small and local (eyes close and open, the chest rises, the head turns) while weather and light keep going | the cast performs the transitions: they stride (the frame tracks the walk), spin round, recoil, reach for and lift things; props act too (a kettle rattles, a bike rolls away, a pile topples) |
| Camera | carries most of the energy: a gentle handheld sway on every shot (about +/-8 px and +/-0.25 degree), slow pushes, a kick on each impact, two black frames just ahead of the reveal, a white pop of light for a camera flash | moves only when the action asks for it, with a smaller sway (about +/-5 px) |
| Cut rate | fast, 2-3 s | 2.5-4 s, longer when an action develops |
| Cost and risk | cheap, consistent, few anatomy risks | needs anticipation, contact and planted feet checked frame by frame |
| Best for | fact stories, thrillers, daily series | physical comedy, action, rubber-hose and pixel styles |

Well-drawn held poses are a valid finished look; limb animation is not a requirement. A slideshow
of stills with only a camera wiggle is not: every beat still needs a local, meaningful change (a
prop's state, an expression, a light switching).

## 12. One bright element: where the richness goes

- **Each frame has one bright element**: the polished thing that carries the colour and the craft
  (the lit face, the glowing object, the painted sky behind the hero, the rendered product). Around
  it everything is quieter: darker, less saturated, softer. Then it reads in a second.
- **Spend detail where the eye lands.** Foreground opaque and textured, background thinner and
  calmer; the lit pool detailed, the dark corners simple. Every element has a one-line reason to be
  drawn, or it is not drawn.
- **One saturated accent family per film**: the costume colour in the stick-figure look; one warm
  source in a night-cool scene; one saturated orange kept for a single accent in a painted dream.
- **On-screen UI and motion graphics (product films, phone screens, dashboards) use quiet chrome**:
  tinted neutrals and one accent; nothing glows; no purple-to-blue gradients, gradient text, emoji
  labels, pulsing dots, glossy blobs, orbs, neon circuits, holograms or floating cubes. Show the
  real product with plausible data (one moment that proves the line, not the whole app), real
  material with weight, light and contact shadow, and type on calm space. Motion in UI explains
  something: one easing curve, a few durations, at most one entrance per screen, no looping glow.
- **The visual has one idea you can say in one sentence** ("a small lighthouse on a dark coast with
  its beam reaching into fog"). If it needs two sentences, it is not clear yet.

## 13. Storyboard-still checklist and motion check

Render one still per shot at its key frame and a contact sheet. Look at the sheet, then open every
still at full size. Fix what fails, re-render those shots, look again. Only a board that passes is
animated; a still renders in seconds, a film in minutes.

1. **One read in a second**: at phone size, sound off, the subject and the action are clear.
2. **Sizes change**: no two neighbours share size and angle; the board has wides, inserts,
   mediums, close-ups and at least one high or low angle.
3. **Light from a source**: a visible practical or sunlight in every shot; the subject in or against
   its pool; mid-tones dark; nothing evenly lit (unless the style is an even-light style).
4. **The character pops**: the face is the brightest, sharpest thing in its area; rim light on the
   lit side; no dark limb on a dark wall; the costume colour is the only saturated hue.
5. **Depth**: a blurred dark foreground in about a third of the shots; soft backgrounds on close-ups.
6. **The place reads** as the story's location; wides hold 20 or more designed objects; every object
   the script names is visible, whole, and not stuck inside a set prop.
7. **Grounded and in perspective**: furniture has legs and contact shadows; nothing floats, sinks or
   stands inside a wall; objects sit on surfaces at the right scale toward the vanishing point.
8. **Framing**: subject in frame, faces visible, nobody blocking, no prop over a face, clear space
   round hands, heads and feet not cut by accident, key action outside the subtitle band and the
   phone UI zones.
9. **Acting matches the line**: expression and pose say it without the voice; the near hand moves;
   hands really touch what they hold.
10. **Continuity**: one outline weight on every character (7 px at scale 1), heads perfect circles,
    same costume, same set layout, props in the same places, screen direction held, counts that
    match story time.
11. **Text**: only plain subtitles and at most one in-scene text on a prop, spelled right, inside the
    frame; no cards, chips, stamps or floating labels.
12. **One bright element** per frame; nothing brighter than the face.
13. **The style holds**: the marks, edges and order of marks match the chosen hand in every shot; no
    shot drifts toward a generic cartoon or a smooth 3D look.
14. **Ours**: nothing resembles a famous character, a channel's own cast or look, or a brand.
15. **Blocky 3D**: zero clash frames (characters intersecting), nothing inside a wall, the intro shot
    in the story's first place.

**Motion check** (frame grids of every action shot, read like a flipbook, then real-speed playback):
anticipation before big moves; a 2-frame hold on the realisation; overshoot and settle on landings;
nothing static over about a second and the principal picture changing within about 2.5 s; the
action within about 3 frames of its word; no pops (a prop never jumps unless meant to); planted feet
do not slide; one slow push per shot plus the chosen handheld or shake; shakes ring down; nothing
jitters by accident; reversed or held segments draw identically (every frame derives from the
shot's own clock, never from state or unseeded randomness).

## 14. Traps

| Symptom | Cause | Fix |
|---|---|---|
| Limbs vanish on the set | dark limbs on a dark wall | light limbs with a dark outline, or a dark body with a rim light and the head brightest |
| Furniture floats | no legs, no contact shadow | legs on every standing thing and a shadow ellipse where it meets the floor |
| The first wide goes black, the floor disappears | darkening veil too strong (0.52) | 0.28 in a wide that must show the floor, 0.42-0.5 elsewhere |
| The room goes flat and grey | a light hole as big as the back wall | size each hole to its pool of light |
| A prop outshines the hero | a light-grey fridge as bright as the head | props a step darker than the character |
| A thin prop reads as an arm | a ruler where the arm enters an insert | clear space round hands; scale the entering arm up hard |
| Insert hand comes from nowhere | arm enters from the wrong side | enter from the side where that character stands in the neighbouring shots |
| Over-the-shoulder looks like a mistake | foreground figure too small | about a third of the frame, dark and blurred |
| A character drifts toward a famous cartoon | a hat, ears or costume pairing too close | change the silhouette on the cast sheet; check every new look |
| Character changes shot to shot | drawn per shot | one rig or module per character, posed by every shot; a versioned model sheet |
| Subtitles cover a face or a key prop | figure or prop in the band | ground and props above the band; move the figure, never the subtitle style |
| Fact cards, chips, a title card | text used instead of staging | act the idea out (section 7); one in-scene text on a prop at most |
| A 9:16 export cuts heads and hands | a 16:9 render cropped | recompose natively for each shape |
| Captions or action hidden by platform UI | text in the top 14%, bottom 25% or right 14% of a 9:16 frame | keep them inside the safe rectangle |
| A blurred set looks blocky | blur too strong or applied to the figure | blur the set only, standard deviation 14 or less |
| A colour grade turns black screens navy | the grade lifts black | draw true black outside the graded group |
| A hold feels dead | nothing moving for over 3 s | atmosphere, a creep push, a blink, a prop's small change |
| A shake looks like a broken projector | per-frame white noise | low-frequency noise with a 2-frame attack and squared decay |
| Grain crawls over the drawing when the camera moves | texture fixed to the screen | anchor texture to the world |
| Things that count are wrong | a counter not set per shot (nine crossed days on night one) | set counts per shot from story time |
| A walk looks like a crab | front-facing legs slid sideways | walk in profile with alternating planted feet |
| Wrong hand or impossible elbow in a close-up | screen-left confused with body-left, or a mirrored asset | note the character's own hand and elbow side; redraw instead of mirroring asymmetric assets |
| A full-body 9:16 shot shows a flat cut-off at the waist | a half-body drawing used for a full shot | draw the whole figure for full shots |
| A 3D clip has characters intersecting | actors closer than 2.5 units or walking through each other | spread them, keep walks inside the clear zone, re-check clash frames |
| The script names an object that never appears | no prop for it | build it from simple parts and give its line an insert |

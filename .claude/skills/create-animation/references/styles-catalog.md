# Styles catalogue

Every look this skill can make, grouped by how it is rendered. Read `visual-grammar.md` first: its
rules on light, staging, shots, pace and text hold under every style here unless a style row says
otherwise. Pick a style with the decision table in section 7.

## Contents

1. Engines
2. Family (a): code-drawn 2D, vector and raster
3. Family (b): canvas plates, 32 hand-made media
4. Family (c): AI video model styles
5. Family (d): blocky 3D
6. Originality rules
7. How to pick a style, and the law of marks
8. Traps

---

## 1. Engines

| Engine | What it is | Renders | Strengths | Costs and limits |
|---|---|---|---|---|
| SVG studio (`engine-remotion.md`, the default) | a Remotion project: React components draw SVG, every frame a pure function of the shot clock | families (a) vector styles | identical characters every shot, frame-exact timing to words, cheap daily series | texture must be faked with filters or tiles; heavy painterly media are hard |
| Canvas engine (`engine-canvas-anidoodle.md`) | Canvas 2D plates that make marks (pens, washes, dots, cells) with seeded noise tiles, no filters | family (b); also code rubber-hose and pixel plates | hand-made texture, drawn-on process films, stills, loops, posters, deterministic | each new medium is written as code; characters need a module to stay consistent |
| PIL + ffmpeg (`engine-ai-video.md`, Engine B) | Python Pillow draws frames (or composites layered cels) and pipes them to ffmpeg | pixel theater, minimal line art, layered painted cels | integer pixel grids, simple layered illustration with micro-motion | no built-in camera or rig; build per project |
| Blender (`engine-blender-blocky-3d.md`) | a 3D kit driven by a Python shot list | family (d) | real 3D sets, cameras and light, walk cycles with locked feet | heavy install, minutes of render per 30 s |
| AI video model (`engine-ai-video.md`) | text- or image-to-video model; clips assembled with ffmpeg | family (c) | smooth continuous motion, painted worlds, cinematic light | credits per clip, retries cost, character drift, garbled text; needs review of every clip |

Default: code engines for anything that must stay consistent across a series; an AI model when the
person wants rich, continuous motion and accepts the cost and the review loop.

## 2. Family (a): code-drawn 2D, vector and raster

| Style | Engine | Look recipe | Palette and light | Best for |
|---|---|---|---|---|
| Dusk stick figure ("what if" look) | SVG studio | original cast on one rig, a costume per character; one-point perspective rooms 3.2-3.5 deep with 20-40 designed objects; characters three-quarter or profile; expressions swap through a blink; life from dust, steam, sways and push-ins | purple-to-orange dusk sky, low sun with rays; muted mid-dark walls (#443A4B), every light from a visible lamp or window, darkening veil with holes at the lights, warm rim on characters, haze, bokeh, blurred dark foregrounds, grain on twos, vignette | speculative premises, 15-25 s science-flavoured shorts at 27+ cuts a minute |
| Moody one-light stick figure | SVG studio | white round heads with 7 px ink outline, 9 px stick limbs, mitten hands, one costume colour per character; sets as components with a blur prop; facts acted out with props; plain subtitles only | dark desaturated sets (night navy, slate, teal-grey), one spotlight / streetlamp / phone light per shot as cone plus pool, costume colour the only saturated hue, rain or dust always moving, vignette | second-person dilemma stories, fact stories, thrillers, a daily faceless series (20-60 s, 16:9 default) |
| Rubber hose (code) | canvas engine or SVG studio | one-pressure India-ink line with a slight hand wobble that boils on twos; contours stop where a nearer shape starts; flat paint, never modelled; key poses on the beat (15 frames), limbs trail the body about 2 frames on the same arc, hops of about 26 px with stretch in the air and squash on landing; loops land exactly on the key pose | greys only (ink #16130f, paper whites, five greys) printed on toned film (multiply #ecdfc6); per-frame grain, lamp flicker, dust and hairs, gate weave about +/-1.7 px only while moving, rounded gate vignette. Coloured variant: see A7 in family (c) | physical comedy, music loops, retro gags, original mascots |
| Minimal line art (whiteboard explainer) | PIL + ffmpeg or SVG studio, with drawn layered assets | slender figures 4-4.5 heads tall with fine, slightly irregular pen lines, small oval hands, strongly exaggerated faces; hand-drawn coloured props, marker accents, curved arrows; large short handwritten words in the scene as the focal point; elements build in the order the viewer needs them; character shots about 60-70% of screen time | warm near-white paper #FDFDFC with a barely visible 64 px grid (rgba(76,90,105,.036), 0.8 px lines, at 1280x720) above a solid 110 px caption band; limited warm yellow, red, green plus ink and navy; captions a clean sans (600 weight, 34 px at 1280x720, baseline y 660; 64 units in 9:16) | YouTube explainers, education, psychology, product introductions |
| Pixel theater | PIL + ffmpeg | low-resolution logical canvas 320x180 (9:16: 180x320) blown up x6 nearest-neighbour; white thin-line stick figures (head outer r 5, torso 12, legs 9+9, arms 7.3+7.3 logical px) with a dark offset shadow, each with 1-2 small occupation accessories; a 7-row bitmap alphabet with a 1 px shadow; causal staging (goal, obstacle, payoff); walks in profile with planted feet | restrained dithering, a palette per location; type cream #fff0cc with teal #71c4c0 emphasis; one subtitle line at most 292 of 320 px wide (9:16: about 60% of width, never over 65%, side margins 17.5% or more); optional typewriter reflection at the end, held 2-3 s with a gentle 42-100% opacity pulse | game-like choices and resources, occupational stories, light or dark comedy, emotional fables |
| Painted mythology cartoon | layered painted cels (from an image tool or painted by hand) animated by code: PIL + ffmpeg or SVG studio with raster layers | expressive 2D faces, dark-brown contours, grouped cel shading with painterly texture, thin simplified limbs, compact round hands with narrow wrists; whole contact poses (hand, wrist, forearm drawn as one unit), no code-stretched arms; scenes in foreground / middle / background layers moved by one camera; every character its own skin, age, hair, costume | warm gold directional light; rich layered temples, courtyards, palaces; colour strong enough to separate figures, never a grey haze, never louder than the characters | myths, legends, stories of power, fate and hard choices |
| Survival stick figure | SVG studio or canvas engine | jointed stick figures in side view; flat layered backgrounds with fog; a new shot every 2-3 s mixing top-down maps, wides, close-ups, inserts and over-the-shoulders across at least three settings; well-drawn held poses are acceptable if something local changes; the threat is always visible in the picture | dark red and orange sunset palette, fog layers, simple zooms and pans | survival serials, cliffhanger part 1 / part 2 stories, horror shorts (every shot 3 s or less) |
| Big-head dialogue skit | SVG studio | large expressive cartoon heads (eyes, brows, mouth from a library, swapped per line, mouth flaps while talking), detailed costume bodies, thin black stick limbs; two characters, one location; the camera pushes to the speaker | any palette; keep the location simple and the faces brightest | dialogue gags with an absurd-behaviour hook; one location also removes character drift |
| Summaries only (specs not available to verify) | code engines | colourful hand-drawn (everyday psychology, sleep, habits, attention); retro TV (a television finish, lines and connectors bound to objects); character explainer (a presenter in the bottom-right corner with anonymous stick figures doing physical comedy on the left, up to three caption lines); dynamic meme (painted stills animated in broad layered worlds, portrait first, heavier limb strokes, one bold display caption line) | | as listed |

Key rules for family (a):

- **One rig or module per character**; shots pose it (`visual-grammar.md`, section 4).
- **Every frame derives from the shot's clock**; scatter with seeded randomness so a shot can be
  reversed, held or re-rendered identically.
- **Pixel styles**: integer alignment, nearest-neighbour scaling, a fixed palette; no smooth
  vector edges, blurred resampling, smeared rotations or mixed pixel sizes. A missing glyph in a
  bitmap font is an error, never a silent fallback to a system font.
- **Painted-cel styles**: draw the needed pose instead of bending a drawing with code; check the
  whole camera path for gaps behind moving foreground layers.

## 3. Family (b): canvas plates, 32 hand-made media

Engine: canvas engine. Each plate is a physical medium written as code: what touches the paper, the
edge it leaves, the order marks go down, the paper, the palette. In motion, **marks are made, never
faded in**: a draw-on film lays the marks in the medium's own order and its last frames are the
finished still.

| id | Style | The marks | Palette and edge | Best for |
|---|---|---|---|---|
| `balloon` | Crayon | back-and-forth scribble fills that skip the paper's valleys; a darker crayon on the shade side, a white one burnishing the highlight; a fat contour gone over twice | bright primaries on toothed paper; doubled waxy contour | kids, warm brands, playful fables |
| `blueprint` | Cyanotype blueprint | ruling pen and compass: ruled lines with a tiny bow, true compass circles, chain lines, 45-degree section lining inside parts, inclined single-stroke capitals | ground #123a63, white ink #f1f7fb, cyan #a7d8ec; thin even line with a halo, no light, no cast shadow | how-it-works, machines, engineering explainers |
| `brokenColour` | Broken colour (plein-air oil) | short opaque dabs from a loaded flat brush, unmixed colours side by side; complementary accents dropped in by rule; strokes follow the plane | high key: lead white, cadmiums, chrome yellow, cobalt; no outlines, forms end where dabs stop | travel, water and light, nostalgic moods |
| `charcoalErasure` | Charcoal, erased and redrawn | vine charcoal for structure, compressed for accents, stumped tone, a kneaded eraser lifting light; every change rubbed out and redrawn over its own residue | one warm black #1b1917 on cream #ece5d5, value only; powdery, crisp, streaky erased edges | memory, grief, change over time, serious essays |
| `colouredPencil` | Coloured pencil | short bowed hatch strokes almost all in one diagonal; hues layered for optical mixing; darks cross-hatched; a few broken darker contours last | cream paper #f3ecdc showing through every pass; edges are where hatching stops | cosy domestic stories, children's books, warm products |
| `dreamGlaze` | Dream glaze (surreal oil) | invisible-brush glazes, forms turned pixel by pixel under one low sun; impossible subjects painted carefully | ultramarine to turquoise to lemon sky, ochre plain, violet-umber shadows, one saturated orange accent; every edge hard, depth from haze and scale | surreal and philosophical ideas, "what if" stills, posters (invent your own props; never re-stage a known painting) |
| `embroidery` | Hand embroidery | stem, split, satin, fishbone, long-and-short stitches, French knots; each stitch a twisted thread with a lit and a shade side | oatmeal linen, sage and moss greens, butter, ochre, cornflower, one gold thread; the edge is the stitch ends | craft, heritage, botanical, gifts, slow loops |
| `flatVector` | Flat vector | pen-tool closed paths, a flat fill landing as each path closes, long shadows with a transparency ramp, grain brushed over shade sides | 13 swatches in one key (cream sky, lilac / sage / teal hills, coral, mustard, navy); no strokes, mathematically crisp edges | product and brand explainers, landing loops |
| `folkTale` | Folk-tale storybook | gouache and watercolour over a full HB pencil drawing; opaque, saturated, textured foreground thinning to a pale wash, then bare pencil at the horizon | cream #f4edda, sap and olive greens, ochre; depth is the medium | fables, folklore, children's stories, gentle legends |
| `fox` | Cut-paper collage | zero drawn lines: torn pieces with a white fibrous edge, scissor-crisp pieces, each lifting a soft shadow off the one below | rich flat papers; torn or cut edge plus lift shadow | warm brands, kids, posters |
| `halftone` | Newsprint halftone | only dots on an AM screen, area carrying tone; black at 45 degrees plus one orange spot at 15; ink gain in the midtones | black #1d1a17, orange #e86a2c, newsprint #e6dfcc; edges where dot size changes, an off-register orange lip | news, archive, true crime, retro editorial |
| `isometric` | Isometric cutaway | flat planes on a true 2:1 isometric grid, three tones per material by the cube rule, built in construction order | night-cool ambient on warm materials, one warm source; no contour line, tone meets tone | how a place or system works, process cutaways |
| `koi` | Marker comic | alcohol-marker flat cel fills with a hard shadow edge under one heavy contour that thickens away from the light | saturated cel colour; heavy thick-thin contour | loud social posts, launches, comedy |
| `lighthouse` | Risograph | one ink layer per drum, multiplied through its own registration offset; every other colour an overprint; tone a halftone screen per ink angle | two or three soy inks; white is bare paper | posters, launches, indie brands, music |
| `lowPoly` | Low-poly | triangle meshes projected by hand, each facet flat-shaded by its normal against one low sun, painter-sorted far to near | dawn: indigo #262c5c, violet #5b4f8a, rose #d98f98, peach #f6bf92; no lines, no gradients, no texture | landscapes, ambient loops, tech and games |
| `mellan` | Single-line engraving | one unbroken spiral line whose width follows a tone field: the whole picture is one stroke | one ink on paper | covers, one image people keep, solemn portraits |
| `midCentury` | Mid-century gouache | flat opaque shapes laid big to small with slightly ragged edges, dry brush dragged over the flats, a loose ink line printed off register | warm board, mustard, tomato, turquoise, olive, pink, cream; line offset from colour | nostalgic storybook, travel, kids, brand charm |
| `moonPhases` | Chalkboard | side-of-the-chalk scumble on slate, lit parts worked twice, strokes broken by the board's tooth with dust either side, ghosts of old lessons, written labels | coloured chalks on dark slate | lessons, science explainers, school stories |
| `paintedOil` | Oil on canvas | flat bristle strokes, lean block-in to fat impasto, each stroke streaked and dragging wet into wet; ridges where paint is shoved up | umbers, burnt sienna, ochre, terre verte on a toned linen; edges lost into shadow | serious, heritage, still life, luxury |
| `paperCraft` | Toy-theatre paper collage | a cardboard toy theatre: patterned and sugar papers cut and torn, gouache cut-outs with a white sticker margin, every piece with a card edge and a gap to the flat behind | kraft #b8905f, teal #2f6f73, gold #e1b54a, theatre red #b8302c; no drawn line | kids, fables, theatrical stories, playful brands |
| `pixelArt` | Pixel art | a 120x120 grid of cells, each one of 16 declared colours, blown up by a whole number; bucket fills and 2x2 ordered dither; light sources and glows last | 16-colour palette, zero off-palette pixels; clean staircase edges; cels held 3 frames, poses jump between authored frames | retro, games, nostalgia, loops |
| `pocketWatch` | Ballpoint sketch | one blue biro at near-constant weight; tone only from where hatching sits (one direction, cross, a third); a bead where a firm stroke stops; nothing erased | blue #23379f on cream #f6f2e6; every edge is a line | founder essays, serious reports, sketchbook explainers |
| `ranunculus` | Pencil and watercolour | washes that never quite fill their outline, form shaded toward one light, graphite drawn over the paint | soft pan watercolour on cold-press | warm, human, botanical, gentle brands |
| `rubberHose` | Rubber hose (1930s cel) | see family (a), rubber hose | greys on a warm-toned film print | comedy, music loops |
| `scrapbook` | Archival scrapbook | a foxed album page; torn cards, tape, a clothespin on twine; hand-tinted copperplate engravings; typewriter, cut letters, red pen, a rubber stamp last | parchment #e8d6b2, sepia ink #2a2019, teal #4f8f8a, dusty pink #d9a5a0 | history, investigations, field notes, nature explainers |
| `scratchboard` | Scratchboard | every mark is ink scraped away: tapered white flicks along the lie of the fur, hatching on bare surfaces | board #0c0b0a, clay #ebe5d8; no grey ink, grey is cut density; shadow edges lost into black | night scenes, wildlife, suspense, drama |
| `stipple` | Pen-and-ink stipple | one 0.25 mm pen, dots only; tone is density; darkest masses first | warm black #15120e on bristol #fbfaf5; no contours, edges lost in full light | natural history, specimens, quiet editorial |
| `storybook` | Storybook pencil and watercolour | blue-grey construction left visible, a light pencil drawing, gentle washes spreading from the lit side, a final line | soft graphite and warm washes | a recurring mascot series, kids, gentle tutorials |
| `sumiE` | Sumi-e ink painting | one loaded soft brush, five dilutions, every mark one gesture; flying white where the brush runs dry; feathered bleeds at slow points | ink only plus a cinnabar seal #b8352b | calm, nature, philosophy, meditation |
| `toyBrick` | Toy brick | moulded bricks in orthographic view, cube-rule face tones, bevel highlights, seam hairlines, real studs; built step by step like an instruction booklet | real toy-brick colours on one studio backdrop; crisp plastic edges; rigid motion, no squash | build and assembly steps, kids, product construction |
| `woodcut` | Colour woodblock (ukiyo-e manner) | a carved keyblock line with chisel-cut ends, flat colour blocks showing wood grain, bokashi gradient wipes, colour a hair off register | sumi #1f1b18, usuzumi #c6c1b0, yellow #d49c3a, heron grey #9fa4a4 | weather, nature, travel, folk legends |
| `wren` | Ink and line-wash | wet washes first, flooding past the line and pooling along each shape's bottom edge, backruns, then a flexible nib thick on the press and hair-thin on the lift; contours left open where light eats the edge | watercolour on cold-press, dark ink | nature, travel sketchbook, serious essays |

Motion notes for family (b): rubber hose and cel styles on twos; pixel art pose-to-pose with
3-frame holds; risograph moves only along the press's nip line; stipple and scratchboard
accumulate marks, never fade them; toy bricks seat rigidly with a one-frame press-fit; isometric
builds in construction order with a locked camera.

## 4. Family (c): AI video model styles

Engine: an AI video model, clips assembled with ffmpeg. The source tests used about 10 s clips at
720p (some 6 s); treat those as observed settings, not guarantees.

**Prompt and production rules for every AI style:**

1. **Four blocks per prompt.** Block 1, the fixed character, and block 2, the fixed drawing style
   and palette, are copied word for word into every prompt; never "the same character", an
   ellipsis or a reference to a previous clip. Block 3 is the scene (the setting, a few construction
   details, the key prop, clear acting space); block 4 is timed action and camera ("0-2.5 s medium
   side view: ..."), each beat with anticipation, action, consequence and reaction, naming grips,
   releases, foot contacts and prop states.
2. **Split long films into scenes.** One generation holds together for about 10 s at most; plan one
   gag or beat per clip and about 20-25 narrated words per 10 s.
3. **Reference images condition identity and drawing**, attached in the model's reference or
   material slot, not as the literal first frame. Use an approved frame from this film when repairing
   a later scene; it matches better than an outside reference. Never submit code-drawn stick figures
   or skeleton diagrams as references.
4. **Continue a scene from the last approved frame** of the clip before (step back to the nearest
   clean frame if the last one has a stretched limb or a drifting prop), then check the join at
   normal speed for restarts, reversals and prop jumps.
5. **No words in the picture**: no captions, signs, UI text or numbers; icons only. Text goes in post.
6. **Colours in words**, never hex or RGB; at most three saturated accents, each with a meaning.
7. **Physical, character-driven action**; no abstract liquid morphs (they flicker and stutter).
8. **Negative constraints per style**, appended to every prompt (examples in the table).
9. **Review the actual output**, not the prompt: watch at normal speed, then step through turns,
   bends, steps, reaches, crossings and cut points. Reject a range for face drift, broken or extra
   limbs, a thin body turning filled, a head changing size, sliding feet, floating props, invented
   props or signage, or a style shift. Repair only the failing scene.
10. **Approve the plan and the character look before generating**: every clip and every retry
    spends credits.

| Code | Style | Look and character anchor | Negative constraints | Best for |
|---|---|---|---|---|
| A1 | Classic minimalist (light or dark) | flat pure white canvas with black line art, or pitch black with white line art; hollow circular head (faceless, or occasional simple line expressions), single connected line limbs, uniform medium weight; exactly two arms and two legs, each limb only in its current pose; accent colours only on props and effects | no grey tint, paper texture, gradients, shadows, bloom, fog, 3D, detailed eyes or pupils | dense explainers, logic, mental models, fast cognitive ideas |
| A2 | Modern mascot (studio tech / cinematic story) | one stick-figure mascot defined by one hat and one shirt colour (the source used a smooth red beanie with no pom-pom and a yellow tee; design your own pairing), black stick limbs, minimal dot eyes. Studio tech: bright white high-key studio, faint grey perspective floor grid, glowing cyan and blue glass UI. Cinematic story: full-colour environments (lamplit bedroom, dusk highway, mountain ridge), volumetric light, soft depth of field | studio: no circuit boards, sci-fi wall panels, spaceship corridors, cracked concrete, grunge, photoreal skin, speech bubbles. Story: no photoreal faces, no uncanny 3D humans, no line glitches | tech tutorials, AI tools, career and method breakthroughs (studio); emotional and motivational stories (cinematic) |
| A3 | Prehistoric hand-drawn dark comedy | white filled heads with expressive cartoon faces, black stick limbs, a cast designed per story; earthy prehistoric settings, warm fire accents, subtle paper texture | not given (its full spec was not in the available source) | satire, visual analogies, ironic callbacks |
| A4 | Cozy storytelling | white filled round head, slim torso, dark stick limbs, simple expressive face, inside colourful cartoon locations (office, metro platform, cafe, park); a new recognisable location per narrative segment, with wide, insert and tracking shots | do not inherit A1's hollow-head bans | relatable life stories, emotional growth, educational stories |
| A5 | Historical cartoon | white round heads on short white necks, solid black oval eyes, thin black limbs, small solid black mitten palms with one thumb lobe and no fingers; era-specific costume and props on a fixed drawing grammar; painterly historical landscapes with clean cel shading | no individual fingers, gloves or white hands; keep invented comic scenes apart from historical fact | history explainers, daily life in past eras, historical comedy |
| A6 | Amber noir | a warm-gold and deep-shadow noir look (its full specification was not in the available source; treat as unverified) | | moody narration, mystery |
| A7 | Rubber hose, coloured | one original thin-line stick figure: flat paper-white circle face, two black oval eyes, tiny brows and mouth, exactly two short curved hair tufts, head touching a short neck, neck, spine, arms and legs each one uniform fine ink stroke with background visible beside the spine, small white outlined hands, short black curved feet, no clothing; finely inked 1930s scenery with confident pen contours, seams and hinges, flat matte paint with sparse brush and stipple texture | subdued colour (dusty sage-grey green, pearl-grey plaster, grey-taupe, pale ivory, tiny faded brick-red), not monochrome, not sepia; even diffuse light, lamps off; no yellow face, thick hair, filled or triangular chest, costume, bow tie, CGI, bevels, plastic, airbrush, heavy scratches, film border or existing cartoon character | physical comedy, music videos, period gags |
| A8 | Painted adventure (studio-anime-inspired) | hand-painted gouache backgrounds with delicate dry-brush grain and hard-edged cel shadows; flat unshaded figures; ivory circle head, two tiny dot eyes, one short mouth stroke, blank cheeks, a torso stroke the same weight as the limbs, a visible Y at the hip, compact role workwear; wind, cloth and props moving because of the action (the wind lifts the envelope, then the hand reaches) | sunny example palette: deep cobalt sky, turquoise distance, towering cumulus, buttercream sunlit surfaces, leafy greens, tiny vermilion accents, cool blue-violet cast shadows; full-bleed frame, no white margins, borders, panels or text; no blush, cheek circles, freckles, nose, ears or face shadow; no 3D plastic, no grey-green haze over everything | travel, small daily adventures, work life, whimsical fables, music videos |
| story | Modern illustrated story (big head) | large round white faces with one or two identity markers (hair, glasses, beard, a coloured sweater, a bag), detailed illustrated backgrounds, cinematic lighting (night blue with warm lamplight) | do not let one scene slide into flat minimal cartoon or a realistic face | horror that turns warm, emotional mysteries, 60 s narrative shorts |

## 5. Family (d): blocky 3D

Engine: Blender, driven by a Python shot list. Vertical 9:16 at 30 fps by default.

- **Cast**: blocky toy figures about 5 units tall (adult height 1.0, child about 0.8). Each look sets
  skin, shirt, pants, shoes, hair and cap colours; hair (short, curly, spiky, cap, long, pigtails,
  bald, bun, grey); extras (glasses, collar, tie, pocket, apron, cardigan); short or long sleeves.
- **Acting**: animation states (idle, talk, walk, run, point, shrug, shock, scared, cheer, eat,
  cross arms, think, sad, angry, wave, sit, facepalm) and faces (neutral, smile, grin, laugh, shock,
  scared, sad, worried, angry, smug, think, blink), switched at times within the shot; mouths move
  for the whole spoken line; walks keep feet locked to the floor.
- **Places come from the story**: every location the script names gets its own place, and two
  shorts never share a look. Start from a ready set or preset (street, kitchen, gym, pool, music
  shop; bedroom, hallway, classroom, living room, store, office, bathroom, park, backyard,
  playground) and still recolour it and change its props for this story; or specify walls (wall and
  lower band colours), floor (wood, tiles, carpet, concrete, checker), windows, light (warm lamps or
  ceiling panels), outdoor ground (grass, pavers, asphalt, sand, dirt) and backdrop (houses, trees,
  city, fence, none).
- **Floor plan**: camera on the near side; actors in a clear zone in the middle of the floor; props
  along the back wall and side walls; people 2.5 units apart or more.
- **Things**: any object the script names that the catalogue lacks is built from 3-12 chunky parts
  (blocks, tubes, cones, balls) in flat bright colours, no fine detail: a dog is a box body, a box
  head and four tubes. A creature that acts is a cast member in costume, not a thing.
- **Light and mood**: sunny, storm or night presets (sky, light, fog); effects such as a rain cloud
  over a head, a lightning bolt, smoke or crumbs only when the story has that moment.
- **Camera**: the shot codes in `visual-grammar.md` section 9 (`ews` to open, `mcu`/`cu` for lines,
  `two` for exchanges, `ws` for payoffs, `ins` on a named object); cut every 1-2.5 s.
- **Captions**: the source kit shows one big word at a time with a stronger pop on key words; use
  that only when the person wants the meme look, otherwise plain subtitles.
- **Look first**: render one still per shot as a sheet; check the place reads, the subject is in
  frame, faces visible, nobody blocking, nothing inside a wall, every named object visible, and zero
  clash frames.
- **Best for**: kids and teen comedy, school life, sports days, meme skits.

## 6. Originality rules

- **Original characters and stories only.** Nothing that resembles a famous cartoon character, a
  channel's own hero or cast, its titles, colours or layouts, or a brand. Check every new look's
  silhouette on the cast sheet.
- **Learn the technique, not the property**: timing, camera grammar and light can be measured from
  a genre; its characters, sets and stories stay out. Never say or imply that a viral channel's
  films are made with Claude or any particular tool.
- **Studio-named styles are described by their qualities**, never by imitation. "Ghibli-like" means
  hand-painted gouache skies with dry-brush grain, towering cumulus, cel-shaded flat figures,
  hard-edged shadows and wind-driven life; "1930s cartoon" means one-pressure ink on cel and a toned
  film print; "Pixar-like" means cinematic volumetric light and depth of field; "brick" or
  "blocky game" styles mean moulded toy parts and chunky figures. Do not reproduce a studio's or
  game platform's characters, mascots, logos, trademarks or item designs; do not name them in the
  film, in file names or style ids; never claim or imply affiliation.
- **Channel-inspired looks** (a history-cartoon channel behind the mythology style, a stick-figure
  channel behind a series format): take the craft qualities, design a new cast and new sets.
- **Adapting a style from someone's picture: borrow the hand, never the picture.** Write the medium
  recipe (mark, edge, order, paper, palette, and what it is not), then draw a different subject in a
  different composition and compare side by side. Never trace, re-lay-out or re-stage the
  reference; its subject, composition, characters, motifs and text are not material; a living
  artist's signature motifs are never reproduced. Embed a reference image only if it is the
  person's own and they ask, or it is truly public domain, with its source recorded.
- **Never re-stage a known painting**, even in a painterly style; invent the props for your subject.

## 7. How to pick a style, and the law of marks

Pick for the job before the looks.

| Goal | First pick | Also good | Engine |
|---|---|---|---|
| Explainer: science, money, how-it-works | moody one-light stick figure with facts acted out | minimal line art; chalkboard; blueprint; isometric cutaway; ballpoint; A1 classic minimalist | SVG studio, canvas, AI |
| "What if" / speculative premise | dusk stick figure | dream glaze stills; A2 cinematic story | SVG studio |
| Horror, suspense, thriller | moody one-light stick figure at night (rain, one lamp) | scratchboard; charcoal erased; survival stick figure; modern illustrated story (AI); halftone for true crime | SVG studio, canvas, AI |
| Kids fable, bedtime story | folk-tale storybook; storybook pencil and watercolour | toy-theatre paper; cut paper; crayon; mid-century gouache; A4 cozy; A8 painted adventure | canvas, AI |
| Product launch, brand film | flat vector, marker comic or risograph, with quiet UI chrome and one bright element | isometric (how it works); toy brick (build steps); low-poly; A2 studio tech | canvas, SVG studio, AI |
| Mythology, legend | painted mythology cartoon | woodcut; folk-tale storybook; sumi-e; A5 historical | layered cels by code, canvas, AI |
| History, archive | A5 historical cartoon | halftone newsprint; scrapbook; painted mythology cartoon | AI, canvas |
| Meme, comedy short | blocky 3D | big-head dialogue skit; dynamic meme; marker comic; rubber hose; dusk stick figure | Blender, SVG studio |
| Educational psychology, habits, sleep, attention | minimal line art | colourful hand-drawn; moody one-light "you" dilemma stories; coloured pencil | code engines |
| Emotional or personal-growth story | A2 cinematic story; A4 cozy | ink and line-wash; pencil and watercolour; charcoal erased | AI, canvas |
| Travel, small daily adventure | A8 painted adventure | broken colour; mid-century gouache; ink and line-wash | AI, canvas |
| Nature, natural history, specimens | stipple; ink and line-wash | scratchboard (night animals); embroidery; sumi-e; ballpoint | canvas |
| Tech tutorial, AI tools | A2 studio tech | minimal line art; blueprint; flat vector | AI, code |
| Game-like choices, retro, occupations | pixel theater | pixel art plate | PIL + ffmpeg, canvas |
| Music video, loop, sticker | rubber hose on twos | risograph; low-poly; cut paper; A7; A8 | canvas, AI |
| Poster, cover, animated still | single-line engraving; risograph | cut paper; dream glaze; woodcut | canvas |
| Satire, dark comedy | A3 prehistoric dark comedy | marker comic; halftone | AI, canvas |
| Survival serial, cliffhanger | survival stick figure | moody one-light stick figure | SVG studio |
| Calm, philosophy, meditation | sumi-e | dream glaze; low-poly; ink and line-wash | canvas |

Then choose the engine by constraint: the same character across many shots or a daily series ->
a code engine; hand-made texture, a drawing being made, stills and loops -> the canvas engine;
pixel grids or simple layered cels -> PIL + ffmpeg; a blocky 3D world -> Blender; smooth, rich,
continuous motion where cost and drift review are acceptable -> an AI video model.

### The law: a style is a way of making marks, not a palette swap

The same subject drawn by a crayon child, a collage artist and a printmaker changes shape, edge and
light, and the marks go down in a different order. Recolouring one drawing gives one drawing in nine
outfits.

- **Name the medium physically**: what touches the paper, how wet, how it lifts, what the paper does
  back. Write the recipe before any code: **mark** (the unit mark), **edge** (hard, lost, pooled,
  torn), **order** (what goes down first and last; the order is half the style), **paper** (colour,
  tooth, age), **palette** (colours and the value range they live in), and **not** (the nearest
  style and the one or two things that make this one differ).
- **Prove it on the hardest subject** in one still before using it for anything else, and check the
  marks at the closest and the widest scale the film uses; size every mark relative to what it draws.
- **Texture by hand, not by filter**: seeded tiles per material, displaced geometry instead of
  displacement filters, texture clipped to its own material and anchored to the world.
- **One hand per film, series or brand.** Every hero, spot and card in the same mark is what makes a
  set feel like a system. The medium changes only when the story changes state, never as a row of
  style vignettes.
- **The style also moves its own way**: a wash spreads from where the brush touched, misregistered
  ink lags a fast move, dots swell with speed, cels hold on twos. That is worth more than generic
  easing.

## 8. Traps

| Symptom | Cause | Fix |
|---|---|---|
| A "new style" looks like the old drawing in different colours | a palette swap | change the mark, the edge and the order of marks; write the recipe first |
| A print style on one shot reads as a filter | riso, engraving or woodcut on one image amid a plain look | use a print style for the whole film or brand, with matching type and paper |
| The film feels like a row of style samples | a different medium per act | one arc in one hand; change medium only when the story changes state |
| The subject looks like a road sign | the model drew the icon of the subject | list the anatomy part by part, open reference, prove it on one large specimen still |
| A side view looks trodden flat | profile derived by squashing the top view | author the second view with its own control points; prefer three-quarter views |
| Watercolour sits washed out behind the scene | "watercolour" treated as low opacity | thin first washes, full-strength pigment dropped in where form turns |
| A plastic, machine-made finish | one blur or filter over everything | hand-made texture tiles per material, displaced geometry |
| Grain on half the frame looks wrong | texture multiplied over a frame half in another medium | clip texture to its material |
| Marks right at one size, mush at another | fixed-size displacement or wash | size marks relative to the subject; check closest and widest scales |
| AI character changes between clips (thin line, then a filled white body, then an orange tint) | no reference, blocks paraphrased, one long generation | attach the reference, copy blocks 1 and 2 verbatim, split into scenes, review each clip |
| AI clip invents a prop or a sign | model habit | negative constraints; reject the range; text only in post |
| Bug-eyed, alien faces | detailed pupils or realistic faces requested | dot eyes or a hollow head; ban detailed pupils |
| A naked stick body or a stray pom-pom | a garment left out of the anchor, or "beanie" unqualified | name every garment every time; "smooth rounded knit, no pom-pom" |
| Rubber hose turns sepia, gains a yellow face, a bow tie, gloves or a filled chest | the model drifts toward famous 1930s characters | frozen blocks with "not sepia", "flat neutral white face", "no clothing, no bow tie"; reject drifted ranges |
| Painted adventure faces gain blush, a nose or cheek circles | a generic anime prior | "plain ivory cheeks, no blush, cheek circles, freckles, nose, ears or face shadow" |
| The last scene of an AI film goes flat and minimal | style drift late in the run | use an approved frame from this film as the reference; state "not flat minimal" and the framing |
| A checker pattern baked into a generated image | the prompt asked for film or paper grain | add grain and texture in code |
| An AI clip flickers and stutters | an abstract liquid morph | a physical, character-driven action |
| A code-drawn figure used as an AI reference ruins the clip | the model copies the diagram | references are approved model frames or hand-painted art only |
| Pixel art looks soft or has stray colours | smoothing, rotation or alpha blending | integer nearest-neighbour scaling, 2x2 ordered dither, a palette check with zero off-palette pixels |
| Pixel captions fall back to a system font | missing glyphs dropped silently | a bitmap font with the needed glyphs; a missing glyph is an error |
| Everyone in the mythology film looks like the hero | one character's design reused | a shared drawing grammar with individual skin, age, hair and costume; check the cast on one board |
| Hands look more realistic than faces; stretched arms | code-jointed limbs on painted cels | draw whole hand-wrist-forearm contact poses |
| A painted background washes to grey fog, or outshouts the cast | contrast lost or saturation pushed | grouped light and shade, figures separated from the ground |
| Blocky props look out of place | sculpted detail | 3-12 chunky parts, flat bright colours |
| Every blocky short looks the same | default sets reused | build or recolour places from the story; the intro shot in the story's first place |
| A storm cloud appears in a story about nothing stormy | effects used by default | effects only when the story has that moment |
| Low-poly picks up gradients or outlines | rendering habits | flat facets only, one colour per triangle |
| Toy bricks bounce and squash | cartoon easing applied | rigid motion; parts drop straight down and seat |
| A known painting or character creeps in | re-staging a reference | new subject, new layout, own props; never a studio's or channel's cast |

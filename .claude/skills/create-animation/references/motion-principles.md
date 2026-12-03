# Motion principles

Timing, easing, acting, choreography, camera and seams for short animated films (10-90 s) and for UI or web motion. Numbers are defaults: change them for a reason you can name. Every frame is a pure function of its frame number (or time), so everything below is written as keys and curves, never as state carried from frame to frame. Shot sizes, camera-move codes, light and subtitles: `visual-grammar.md`. Matching a reference clip's motion: `clone-reference-motion.md`. Proving any of this landed: `quality-gates.md`.

**Contents:** 1. Decide in this order · 2. Three pillars, three layers · 3. Motion personality · 4. Timing and durations · 5. Easing and springs · 6. The 12 principles for code-drawn characters · 7. Acting recipes · 8. Choreography · 9. Emotion, direction and path · 10. Camera · 11. Seams between shots · 12. Pace and no dead air · 13. Loops · 14. UI and web motion · 15. Code appendix (TypeScript) · Traps

## 1. Decide in this order

1. **Emotion**: what should the viewer feel here (joy, calm, urgency, awe, dread)?
2. **Personality**: one archetype for the whole piece (section 3).
3. **What changes**: the one action of this beat, and the hero who does it.
4. **Property**: position, scale, rotation, opacity, colour. Use the minimum: one reads as direct, two as polished, three or more as busy. Opacity alone never carries an important change.
5. **Duration** from the tables (section 4), scaled by distance and weight.
6. **Easing** by direction (section 5).
7. **Layers**: secondary and ambient motion under the primary (section 2).
8. **Choreography**: stagger, the 1/3 rules, counter-motion (section 8).
9. **Seams and camera** last: how this shot hands over to the next (sections 10-11).

## 2. Three pillars, three layers

| Pillar | Question | Drives |
|---|---|---|
| Emotional intent | What should the viewer feel? | easing, timing, amplitude |
| Visual narrative | What is the micro-story (setup, action, resolution)? | order, holds, what lands when |
| Motion craft | Why is it believable? | weight, arcs, overlap, contact |

| Layer | Role | Amplitude | Timing |
|---|---|---|---|
| Primary | the action the viewer follows | 100 % | on the beat |
| Secondary | supports it: shadow, hair, a sleeve, the prop, a sibling shifting | 30-50 % | 2-3 frames (50-100 ms) after, different easing |
| Ambient | keeps the world alive: dust, steam, rain, a sway, light flicker, a slow push | 10-20 % | continuous, slow, never demands the eye |

Primary-only motion looks flat. In films the ambient layer is mandatory (it is what keeps a hold alive). In product UI, ambient loops are slop unless the thing is live (section 14).

## 3. Motion personality

Pick one archetype per piece; use it for about 90 % of motion and borrow another only for a marked moment (a success beat). Default: Playful for illustration and character films, Corporate for UI and explainers.

| Archetype | UI duration | Signature easing | Overshoot | Squash/stretch | Paths | Film-scale feel |
|---|---|---|---|---|---|---|
| Playful | 150-300 ms | ease-out-back | 10-20 % | yes, on impacts | arcs, never straight | quick anticipation, bounce settle, wobble |
| Premium | 350-600 ms | cubic-bezier(0.4, 0, 0.2, 1) | 0 % | never | long smooth curves | slow pushes, generous holds, no bounce |
| Corporate | 200-400 ms | cubic-bezier(0.2, 0, 0, 1) | 0-3 % | no | mostly straight | clean stops, consistent timing |
| Energetic | 100-250 ms | ease-out-expo | 15-30 % | exaggerated | big diagonals | fast gathers, explosive actions, snap settles |

Fix three constants per piece: one signature curve (80 % of moves), a duration palette of three (quick / standard / slow: Playful 150/250/400 ms, Premium 350/500/800, Corporate 200/300/450, Energetic 100/180/300), and one entrance pattern. Personality mistakes: overshoot above 25 % reads broken; Premium that is too subtle is invisible; Energetic at maximum everywhere means nothing stands out.

## 4. Timing and durations

Work in frames. At 24 fps one frame is 41.7 ms; at 30 fps, 33.3 ms. Convert with `msToFrames` (appendix).

**UI-scale motion** (also type, cards, icons and props inside motion graphics):

| Element | ms | frames @24 | frames @30 |
|---|---|---|---|
| Tooltip, micro-feedback | 80-120 | 2-3 | 2-4 |
| Button press, toggle | 120-180 | 3-4 | 4-5 |
| Icon change | 150-250 | 4-6 | 5-8 |
| Card enter or exit | 200-350 | 5-8 | 6-11 |
| Modal, dialog | 300-400 | 7-10 | 9-12 |
| Page or scene-level change | 400-600 | 10-14 | 12-18 |
| Dramatic reveal | 600-1200 | 14-29 | 18-36 |
| Ambient cycle | 2000-20000 | 48-480 | 60-600 |

- **Distance scales duration**: 50 px 0.8x, 100 px 1.0x, 200 px 1.3x, 300 px 1.5x, 400 px 1.6x, full screen 1.8-2.0x.
- **Enter longer than exit**: exits take 65-75 % of the entrance.
- **Weight**: heavy (modal, big object) 300-500 ms, 0 % overshoot; medium 200-350 ms, 3-5 %; light 80-200 ms, 5-15 %.
- **Platform**: mobile 0.8x, watch 0.6x, TV or kiosk 1.3x.

**Character and film scale** (30 fps; at 24 fps multiply frames by 0.8):

| Beat | Duration | Size |
|---|---|---|
| Anticipation, small move (reach, point, glance) | 3-6 frames | 10-15 % of the action, opposite way |
| Anticipation, body move (jump, throw, start a run) | 0.15-0.3 s (5-9 f) | about a quarter of the action |
| Squash on contact | 1-2 frames | 5-6 % for a body, up to 20 % for a ball |
| Recover from squash | 2-4 frames | small overshoot back |
| Follow-through, per chain segment | 0.05-0.1 s (2-3 f) later | each segment swings wider than the one before |
| Overshoot then settle | at rest by 0.3-0.5 s | by weight and material (section 5) |
| Realisation hold ("the take") | 2 frames on the beat | then settle |
| Blink | 0.1-0.15 s (3-4 f), at uneven 2-6 s gaps | seeded, never periodic |
| Breath at rest | one rise every 3-4 s | 1-2 % scale or 2-4 px |
| Contact dust, splash, ring | born on the contact frame, gone in 0.4-0.8 s | from the contact point |
| Hold the result after the biggest change | 1-2 s, alive | not in loops under 6 s |
| A line of text on screen | at least max(0.7 s, 0.3 s per word) from the frame the last word is whole | more for children or a second language |
| Action against narration | starts 2-4 frames before its word, lands within 3 frames of it | cuts land about 2 frames before the cue word |

Structure every move and every shot as setup 20-30 %, action 30-40 %, resolution 30-40 %. Even a 6-frame move has an implied start, travel and landing.

## 5. Easing and springs

**Direction decides the family.**

| Motion | Family | Why |
|---|---|---|
| Entering, arriving, landing | ease-out (decelerate) | arrives gently |
| Leaving | ease-in (accelerate) | departs with intent |
| Moving on screen, camera moves | ease-in-out | starts and stops like a mass; `linear` reads mechanical, out-only reads interrupted, in-only reads as a fall |
| Looping ambient | sine ease-in-out, or integer-cycle sines | seamless |
| Spinners, progress, marquees, constant rotation, timers | linear | the only place linear belongs |

**Named curves** (CSS `cubic-bezier` numbers; the same numbers work in Framer Motion as arrays and map to GSAP eases):

| Name | Curve | Use | Shape check: value at 1/3 time |
|---|---|---|---|
| Standard (M3) | (0.2, 0, 0, 1) | default on-screen, Corporate | 0.73 |
| Emphasized decelerate (M3) | (0.05, 0.7, 0.1, 1) | entrances, attention | strong ease-out |
| Accelerate (M3) | (0.3, 0, 1, 1) | exits, dismissals | 0.20 |
| Legacy standard (Material) | (0.4, 0, 0.2, 1) | Premium, ambient, gentle | 0.46 |
| Apple standard | (0.25, 0.1, 0.25, 1) | iOS default (same as CSS `ease`) | |
| easeOutQuint | (0.22, 1, 0.36, 1) | one-curve UI default | 0.87 |
| easeOutExpo | (0.16, 1, 0.3, 1) | Energetic, landing-page fade-ups | |
| easeOutCubic / easeInOutCubic | (0.33, 1, 0.68, 1) / (0.65, 0, 0.35, 1) | general purpose | |
| easeOutBack | (0.34, 1.56, 0.64, 1) | Playful arrival, overshoots about 10 % | |
| Bounce settle | (0.175, 0.885, 0.32, 1.275) | Playful, overshoots about 9 % | |
| Elastic snap | (0.68, -0.55, 0.265, 1.55) | dramatic; dips 9 % below start and overshoots 9 % | |

Reading a curve from frames: if a thing covers more than half its distance by a third of the duration it is an ease-out; under a quarter, an ease-in; symmetric, in-out; equal steps, linear; past the mark and back, a back curve or spring.

**Material sets duration and overshoot.**

| Material | Duration | Overshoot |
|---|---|---|
| Rigid (metal, stone, wood) | 1.2x | 0 % (does not whip) |
| Elastic (rubber, gel, cartoon flesh) | 0.8x | 15-25 % |
| Fluid (water, paint) | 1.5x | 5 % |
| Paper (cards, sheets) | 1.0x | 3-5 % |
| Gas (smoke, fog) | 2.0x | 0 % |
| Glass | 0.9x | 0 % |

**Overshoot budget by context**: error 0 %, Premium 0 %, feedback 2-5 %, success 5-10 %, character landing 3-10 %, celebration 15-25 %. Above 25 % reads broken. Type meant to be read while it lands gets none.

**Springs.** Damping ratio `ζ = damping / (2·sqrt(stiffness·mass))`. Overshoot `≈ exp(-π ζ / sqrt(1 - ζ²))`: 20 % at ζ 0.46, 10 % at 0.59, 5 % at 0.69, 0 % at 1.0 and above. Measured values (mass 1, settle = last time outside 2 % of the target):

| Feel | Stiffness / damping | ζ | Overshoot | Settles in |
|---|---|---|---|---|
| Very stiff | 400 / 25-30 | 0.63-0.75 | 8-3 % | about 0.3 s |
| Standard (Apple-like) | 300 / 20 | 0.58 | 11 % | 0.34 s |
| Bouncy | 150-250 / 10-15 | 0.41-0.47 | 25-18 % | 0.5-0.7 s |
| Very bouncy (cartoon only) | 100-200 / 5-10 | 0.25-0.35 | 44-31 % | 0.8-1.4 s |
| Gentle | 100-150 / 20-25 | about 1.0 | 0 % | 0.5-0.6 s |

Tune by feel, not by guessing numbers: choose the overshoot, solve ζ, then pick stiffness for the settle time (`springFor` in the appendix), then confirm with `springInfo`. Less damping means more overshoot; lower stiffness means slower. Evaluate springs in closed form as a function of time (`springAt`): stepping a spring once per frame at 30 fps with Euler drifts up to a quarter of the travel from the true curve, and a reversed or re-ordered render gets a different answer.

## 6. The 12 principles for code-drawn characters

Keys below are frames at 30 fps on a rig whose pose is a set of numbers (positions, joint angles, squash, look direction, expression id). `actionKeys` and `poseAt` in the appendix build them.

1. **Squash and stretch.** Stretch along the direction of travel while fast (up to 1.15 on the long axis), squash on the contact frame (body 5-6 %, ball or toy up to [1.2, 0.83]), recover over 2-4 frames with a small overshoot. Preserve area (`sx · sy ≈ 1`). Pivot at the contact point (the feet, the bottom of the ball), never the centre. None for rigid materials or Premium.
2. **Anticipation.** Before any large action, go the other way first: crouch before a jump, draw back before a throw, a 10-25 % counter-move for 3-6 frames on small moves and 0.15-0.3 s on body moves. Skip it for machines, for moves meant to startle and for feedback under 150 ms.
3. **Staging.** One primary action per beat, in a calm part of the frame, in a readable silhouette (three-quarter or profile reads better than face-on). The face is the brightest, sharpest thing in its area. Others dim or hold. With the sound off the action must still read.
4. **Straight ahead and pose to pose.** Characters are pose to pose: author key poses, let curves fill the in-betweens. Particles, smoke, water, hair tips and cloth edges are straight ahead: procedural, seeded, a function of time. Combine them: posed primary, procedural overlap.
5. **Follow-through and overlap.** Loose parts arrive late and go further: hair, tail, sleeve, antenna, a held prop's dangling end. Delay each chain segment by 2-3 frames (sample the parent's angle at `f - k·lag`) and let each swing wider than the last. Two sides never do the same thing at once: one leads by a few frames, never by half a cycle (half a cycle is antiphase and reads as a fault).
6. **Slow in and slow out.** Section 5. Every key except deliberate linear motion has an ease; the default between poses is ease-in-out.
7. **Arcs.** Living things move on arcs. Interpolate joint angles, not hand positions: lerping a hand's x and y draws a straight line, lerping shoulder and elbow angles draws an arc. For free objects add a perpendicular offset at the midpoint of the path (5 px corporate, 10-20 px standard, 20 px or more playful). Mechanical things may travel straight on purpose.
8. **Secondary action.** A smaller action that supports the main one: a blink during a head turn, a hand adjusting a strap, the world answering (grass bends behind the runner, birds lift, water rings). 30-50 % of the primary's amplitude, 2-3 frames later, a different curve. Never at the moment the main action needs the eye.
9. **Timing.** Frame count is weight: heavy things take longer to start and stop, light things snap. Same distance, fewer frames means faster and lighter. Entrances run longer than exits. Sad or serious beats 600 ms and up; urgent ones 100-200 ms.
10. **Exaggeration.** Push key poses past realism by the archetype's amount (Playful 15-25 %, Energetic 20-30 %, Corporate 0-5 %, Premium 0 %): rotation ±5-15°, scale overshoot 10-30 %. Exaggerate the pose and timing, never the anatomy: joints stay within their limits.
11. **Solid drawing.** Bone lengths and head size stay constant across every key and every shot (assert it in code). One character module, posed by every shot, never redrawn per shot. Shadows agree with one named light. Check a crop at 2x before trusting a still.
12. **Appeal.** Clear silhouettes, asymmetry, varied timing. Expressions swap on a blink rather than morphing between faces. Appeal killers: jerky motion, uniform timing, abrupt stops, both arms mirroring each other.

**Holds.** A hold is never a frozen frame. The subject keeps a breath, a blink, a small weight shift; the world keeps its ambient layer; the camera may creep. A camera creep alone changes every pixel and still reads as a still to the eye.

## 7. Acting recipes

| Action | Keys (30 fps) |
|---|---|
| Reach or point | f0 rest; f4 arm nearly at the target, a few degrees short (ease-out); f7 3-5 % past it; f10 on target. Head tilts toward it by f4; expression swaps on f8. |
| Jump | crouch and squash 5-10 % over 4-6 f; launch with stretch; slow at the apex (ease-in-out, a few frames of hang); fall accelerating (ease-in); squash on the landing frame; recover with overshoot over 4-8 f; dust on the landing frame. |
| Land or catch | the prop is placed at the hand's computed world position every frame (forward kinematics), never animated separately; the catcher's arm dips 5-10 % with the impact, then settles. |
| Take (realisation) | small down-squash 2-3 f; snap to wide eyes and a stretch; hold 2 f; settle over 4-6 f. Push the camera in slightly during it. |
| Head turn | eyes lead by 2-3 f, head follows, shoulders last; a blink mid-turn hides the expression swap. |
| Walk or run | planted feet do not move in world space; the ground travels exactly as fast as the stride; hips bob twice per cycle; arms counter-swing the legs; in a run the head rides level while the spine works. On stairs follow the hips' ground line, not each step top. |
| Idle | breath over 3-4 s; seeded blinks at uneven gaps; one small weight shift or hand change every few seconds; an ear or a tail answers a sound. |
| Impact | squash on the contact frame; dust or a ring from the contact point; a camera shake only if the hit is heavy (section 10); the sound on that exact frame. |
| Departure | leave the way you arrived, mirrored and shorter: what arrived over 0.5 s on a settling curve leaves over 0.25 s on an accelerating one, along the same path. |

## 8. Choreography

- **Lead with the hero.** The hero moves first or most: the largest displacement and the strongest curve. Supporting elements are subtler in every dimension.
- **One hero motion per moment.** At most 2-3 things in active motion at once; ambient does not count.
- **1/3 rule, distance**: no motion travels more than a third of the frame without a change (of direction, speed or arc). A long camera travel counts as a camera move, not a subject move.
- **1/3 rule, elements**: with three or more animated elements, at most a third move at once; element 1 settles as element 3 starts.
- **Spatial consistency**: a group enters from one direction or one shared origin; mixed directions read as chaos. Closer to the trigger moves first.
- **Counter-motion**: hero goes right, background drifts left at 20-30 % speed; hero lifts, shadow spreads and softens; hero scales up, shadow scales down 10-20 %.
- **Shared events**: everything reacting to one trigger starts within 50 ms (1-2 frames) and may land at different times. Same easing family across a group; vary only the start.
- **Depth through speed**: foreground 1.0x, midground 0.5x, background 0.2x, deep background 0.1x (true parallax comes from one camera; section 10).
- **Many parts moving at once** (a whole sorting itself, a decomposition): past about seven moving parts, or with crossing paths, the viewer loses the map. Move groups, or stagger.

**Stagger budgets.**

| Pattern | Delay per item | Total | Use |
|---|---|---|---|
| Micro cascade | 20-40 ms (about 1 f) | under 200 ms | list rows, grid cells |
| Standard | 50-100 ms (2-3 f) | under 400 ms | cards, panels |
| Dramatic | 100-200 ms (3-6 f) | under 600 ms | hero sections |
| Wave | 30-60 ms | under 500 ms | data bars |
| Assembled parts (film) | 80-120 ms (2-4 f) | as the build needs | parts landing back to front |

UI default: 40-60 ms between items, at most six items, total under 500 ms (cap with `stagger(..., budget)`). Directions: reading order for lists, centre-out for hero content, reverse for exits.

## 9. Emotion, direction and path

| Emotion | Character | Path | Easing | UI duration |
|---|---|---|---|---|
| Joy | bouncy, overshoot | curved, upward | ease-out-back | 200-400 ms |
| Calm | smooth, flowing | gentle curves | sine in-out | 500-1000 ms |
| Urgency | sharp, direct | straight lines | ease-out | 100-200 ms |
| Sadness | slow, sinking | drooping curves | cubic in-out | 600-1200 ms |
| Surprise | sudden, expanding | radial outward | ease-out-expo | 150-300 ms |
| Elegance | controlled | long arcs | (0.4, 0, 0.2, 1) | 400-700 ms |
| Confidence | decisive | straight, horizontal | strong ease-out | 200-400 ms |
| Tenderness | soft | very subtle curves | soft in-out | 600-1000 ms |

For film beats keep the curve and the path, and scale the duration to the size of the action.

**Path as language**: angular is tense, curved is friendly, spiral is whimsical, a straight diagonal is purposeful, up is growth, down is settling or gravity, horizontal is a journey, radial out is release, radial in is focus. **Direction**: rightward reads as progress or arrival, leftward as return or departure (mirror both for right-to-left audiences), scaling up as importance, scaling down as dismissal.

## 10. Camera

- **One camera for every plane.** The camera stands at distance `D = 1/zoom` from the hero plane; a plane at depth `z` scales by `lens / (D + z)`. Near planes swing wide, far ones barely stir, and every element at a depth agrees with every other. Never give each layer its own drift, and never slide a background alone to fake a push: feet, contact shadows and supported props must stay registered to their ground.
- **Dolly versus lens zoom.** A dolly (push-in, pull-back) moves the camera: near planes grow faster than far ones. A lens zoom (crash zoom, punch-in) magnifies everything equally and reads as an operator's move. A dolly zoom (dolly one way, lens the other, hero size held) is the moment of realisation: once a film, over 1-2.5 s, with at least two planes behind the subject.
- **Interpolate zoom in log space** (`lerpLog`): easing the raw value makes a long push sprint at one end and crawl at the other. For several zoom keys use one monotone curve so it never overshoots or reverses.
- **Ease camera moves in-out** by default. A move that does not settle is not finished.
- **Slow push**: every shot that holds gets one eased push: 3-6 % over the shot for calm pieces, 1.00 to 1.04-1.14 for story shorts. Not on a shot with lots of its own motion (two moves fight).
- **Follow with lag**: the frame catches up after the subject accelerates, so speed is felt. Not when a face or label must stay pinned.
- **Pull-back reveal**: only when the larger thing changes the meaning.
- **Rack of attention**: within one frame, the first thing dims and softens, the second gains contrast and line weight; no camera move.
- **Whip to rest**: a fast pan that spends its last third slowing onto the new subject. An accent: once or twice a film at most, never on type or faces. Default for calm story films: no whips or spins.
- **Handheld drift**: about ±5-8 px and ±0.25° from smooth low-frequency noise or summed slow sines, ±5 px when characters also act. Never per-frame random values (that reads as a faulty projector).
- **Impact shake**: only on a real contact, at most two a film. Amplitude in screen pixels (10-26 px kick at 1080p), a 2-frame attack, squared decay, gone within 8-12 frames, a little rotation, smooth noise at about 0.35 cycles per frame (lower for a heavier camera).
- **Line weight at close range**: a dolly or lens scale `S` makes a nib read `S` times heavier; divide stroke widths by `S^0.35` so a close-up feels close, not enlarged. Never scale a bitmap up: redraw close shots.
- **Time remaps**: speed is keyed and scene time is its integral, so time never runs backwards. Ease every speed change (smoothstep ramp over 8-14 frames). One slow motion at the peak and one freeze on the telling pose per film; the second of either halves the first. A freeze must keep something moving (a name being written, the camera creeping), or it is dead air. Music and effects stay on real time; an effect for a slowed event goes on the first film frame that shows it.
- **Speed ceiling**: past about 2.5 frame widths per second (160 px per frame at 1920 wide and 30 fps), motion blur stops reading as motion and shows as stepped streaks. Calm pieces stay under about 35 % of that, lively under 55 %, snappy under 80 %. A move that needs more wants a shorter travel with the rest hidden behind a cut. Render fast camera moves with motion blur; never blur type or faces.

## 11. Seams between shots

A film whose shots are each well animated but joined with nothing carried across reads as a slideshow. **Default seam**: a gentle move (a bloom, a flip, a push, the card grows into the frame), or a plain hard cut on a strong beat between frames that match in one thing (a shape, a position, a direction of gaze). Everything else is a judgement with conditions.

Rules for every seam:

- **The destination is in place before the move starts.** The next scene is drawn under or behind the move; no empty frame between scenes; never cut to an empty frame (whatever a shot builds, something is already there on its first frame).
- **Something is carried across**: a shape, a position, a direction of travel, a sound.
- **Match everything once.** Whatever crosses the cut keeps its position, size, colour and edge; a property that flips on the cut frame pops. A resting pose is shown once: if shot A settles onto a pose and shot B opens on it, A's last frame is the last in-between, not the pose, or the film stops, holds and goes.
- **Never dissolve two copies of one thing**: at the midpoint both are half there and read as a ghost. Move one object and change what it is mid-trip.
- **One or two designed mechanisms per film.** A designed seam used a third time reads as a preset; the film's one signature move may appear three times (open, middle, close).

| The seam says | Mechanism | Conditions |
|---|---|---|
| "and now this", nothing shared | foreground as transition: something in the scene grows to cover the frame, the next scene is under it | the cover is part of the story, not an arbitrary shape; not every seam |
| "the same thing, further along" | persistent actor: one object keeps screen position, size and colour (within 2 px) across the seam | it has a reason to be in both scenes |
| "this one, out of all of those" | selection to expansion: one item grows until it is the next scene, framed exactly like the item | the set was not built only to be left |
| "the same things, put in order" | registered decomposition: parts traceable from where they were to where they land | at most about seven moving, no crossing paths |
| "next to that, over here" | continuous canvas: one layout bigger than the frame, the camera travels | the places really are related; the trip is not long and empty |
| "this is what is inside" | exploded layers: separate along depth, hold, close | the layers are real parts in their real order |

**Cuts that carry motion.** Both sides at rest, or both moving at one speed in one direction. A cut from moving to still, or where the travel turns more than about 30°, halves or doubles, reads as a jerk. Matched cut: the outgoing shot accelerates for 0.2-0.4 s and its last frame is its fastest; the incoming shot owns the cut frame, opens at the same screen speed and direction, and settles over 0.8-1.4 s. With cubic ease-in out and cubic ease-out in, equal speed means `entryDist / entryFrames = exitDist / exitFrames` (`matchedCut`). Flight-through: push about 1.2x over 0.2 s, cut, the incoming shot grows from about two thirds of its size to rest over 0.5 s (paint it that much wider than the frame). This short, fast exit is for camera and world moves only: type and photos of people leave in 0.5-0.7 s, eased in, unblurred. When the two shots cannot travel the same way, bring both to rest and cut on a beat.

**Other seams**: an iris opening from the thing the next scene is about (0.5-0.8 s, even in log space; centred on nothing it is only a shape); a brush or ink wipe in the direction the story already moves (0.6-0.9 s, at most twice a film, drawn styles only); a flash cut on a strong beat (at least 2 frames, for example full then about 35 %; not pure white by default, except a camera flash for a photo; never two within 0.5 s, never more than three in a second); two frames of black just ahead of the biggest reveal; sound across the cut: the next scene heard 0.3-0.8 s before it is seen (J-cut) or the last scene heard 0.5-1.5 s into the next (L-cut), except hits and contacts, whose sound belongs on their own frame.

**Names to refuse, and what to make instead.**

| Asked for | Why not | Make instead |
|---|---|---|
| glitch, RGB split, datamosh | a template overlay with no cause in the picture | a cut on the beat, or one shake on a real impact |
| light sweep, sheen | a shine nothing in the picture casts | light that belongs to the world arrives and finds the subject |
| fade-in, pop-in, scale-in from nothing (for drawn subjects) | marks are made, not faded up | drawn on in a hand's order, revealed from behind something, or written |
| particle burst, confetti on everything | decoration with no force behind it | dust or splash born at a real contact |
| cross dissolve | a ghost of one thing, or a slideshow join between unrelated pictures | one object moving and changing mid-trip; the gentle move (a dissolve is fine for a poster frame or a reduced-motion fallback) |
| lens flare, light leaks, bokeh discs | stock overlays on a drawing | one named light in the scene |

**Deal a different hand per film.** Left to choose, every film reaches for the same three moves. Before building, write a short hand in the brief and say for each card whether it was kept, adapted or dropped, and keep the next film off the last film's cards. A card whose "not when" applies is dropped for the gentle move. Roles: a **workhorse** carries quietly and can be used twice; an **accent** is noticed, once or twice; a **signature** is this film's own and may appear at the open, middle and close. A hand for a 30 s film: one opening, one close, two to four seams, one or two camera moves, one or two reveals, two acting notes. Cards to deal from:

- **Openings**: start mid-move (frame 0 already composed and moving); iris from the subject; detail first (so close the subject is unreadable, pull back over 1.5-3 s); cold action (the wide comes second, as the answer to where we are).
- **Seams**: matched cut; flight-through; actor carries; shape becomes (a shape travels, stretches a little, lands exactly as a shape of the next picture); pick and grow; cover from inside; brush; cut on beat; one canvas; leave as arrived; sound leads (J/L).
- **Camera**: slow push; parallax travel (something crosses the lens in front of the subject); follow with lag; impact shake; pull-back reveal; rack of attention; whip to rest; vertigo (dolly zoom).
- **Reveals**: drawn on; from behind; by light; assemble (back to front, each part held above with a wide soft shadow that closes as it lands, 80-120 ms apart); count during (a number changes while the thing it counts changes, and stops on the frame the action stops).
- **Type**: written by its tool and held long enough to read twice; one line at a time (old words leave at twice the pace they came); names the thing (dot, leader line, label; the dot follows, the label holds still); label becomes the next heading; underline the one word that matters, 0.25 s, on a beat, at most twice a film; freeze and name.
- **Acting and emphasis**: anticipate; follow-through; settle; head stays level in a run; blink and breathe; contact (dust or splash on the hit frame); the world answers; hold the result 1-2 s; time ramp at the peak.
- **Closes**: return to the opening frame, now understood; subtract (motion slows, parts leave, music stops on a bar line, a breath of near silence, one soft sound on the last picture); the travelling object lands as part of the end mark.

## 12. Pace and no dead air

- **Something visibly changes every second, from frame 0.** Mechanical floor: no identical consecutive frames, and no half-second window where under 0.5 % of the frame changes per 1/30 s (a film that draws itself: 0.02 % over a 1 s window, since a hand may rest between passes). Then check by eye on a contact sheet, because a creeping camera passes the tool and still reads as a still.
- **Holds are declared, never absorbed.** A word being read, an end card, a beat of tension: write the frame range and the reason. Any other stillness is a dead wait: cut it.
- **Pace for shorts (15-30 s)**: 27 or more cuts a minute in the opening (a cold open can run 40-70), median shot 0.7-3 s, nothing static over about 3 s, and any shot over 4 s needs action inside it (a move, a light change, a push) or a split. **Story films (30-90 s)**: cut every 2.5-4 s, or every 2-3 s while action runs; keep each shot between 1 and 6 s. A one-take continuous-canvas film is exempt from cut counts, not from the one-second rule. The principal picture (what the shot is about) changes within about 2.5 s, 3 s at most; re-cropping, a whole-frame zoom, a subtitle change or background particles do not count as a change.
- **Cuts come from a change of shot size and angle**, not only from motion: wide, insert, medium, close-up, over the shoulder, high, low. No two neighbouring shots share size and angle.
- **Opening**: frame 0 composed and already in motion (it is also the thumbnail); the subject known within one second; the hook within three. No logo sting, blank hold or silent title card before the story starts. A fade up from black over 8-10 frames is the gentle alternative when the brief asks for a soft open; the default is the cold open.
- **Ending**: end on the beat, then give it room (about 3 s after the last word, or a few beats of music), never end on the last event. One landing: an end card or a stinger, never card, stinger, card.
- **Rhythm**: one high point with calm either side of it, the result held long enough to land. Escalate in threes: one is a joke, two a pattern, the third the audience leans in.
- **Grid**: keep every frame number in one cue table. A musical beat is `60 · fps / bpm` frames; put cuts and big hits on beats or bar lines.

## 13. Loops

- Every motion is periodic over the loop: each cycle length divides the loop length (`loopLength` gives the shortest loop in which a set of periods all close). Random wobble uses integer harmonics of the loop (`loopWobble`), never free-running noise.
- **Seam check**: render frame `L` (one past the end); it must be identical to frame 0. The step from the last frame to frame 0 must change no more than about twice the median step inside the loop (floor 0.5 % of the frame): no stall, no jump.
- The subject never stops, and something moves every second. Real travel through a world that changes as the subject moves beats a cycle playing in place.
- No time remaps, slow motion or holds of the result inside a loop under 6 s; they break the cycle or eat it.
- Layered ambient elements use different periods (for example 4.0, 5.5, 3.5 s) with offsets, rounded so they still divide the loop.
- Ambient ranges: breathing scale 0.98-1.02 over 2-4 s (beyond ±5 % it demands attention); floating ±5-15 px over 3-5 s with ±2-3° rotation offset 30 % of the cycle; slow decorative spin 10-30 s per turn; spinner 1-2 s per turn, linear.

## 14. UI and web motion

For interfaces, web pages and product UI inside a film:

- **One easing curve** across the screen (default `cubic-bezier(0.22, 1, 0.36, 1)`, or the brand's signature) and a few durations: hover, press and toggles 120-180 ms; menus, popovers, tooltips 160-220 ms; entrances, sheets, layout changes 300-500 ms; stagger 40-60 ms for at most six items. Exits may use the accelerate curve at 65-75 % of the entrance.
- **Name the transitioned properties** (`transition-colors`, `transition-[transform,opacity]`), never `transition-all`. Animate only transform, opacity, colour, background and border. Never width, height, top, left, margins, padding or large blurs: they trigger layout and stutter.
- **Keep motion that explains**: hover is a quick colour or surface change (enter under 100 ms, exit 150-200 ms); press is a scale to 0.97-0.98; a menu fades and rises 6-12 px from where it opens, its transform-origin at its anchor; a changed number tweens.
- **Remove motion that loops for no reason**: pulse or ping on things that are not live, shimmer on headings, breathing glows, floating elements, scroll parallax, `hover:scale` on cards, bouncy springs and overshoot on simple controls.
- **At most one entrance on load**: a short fade and rise of the main content with a small stagger, not every card flying in from a different side.
- **Same interaction, same animation, every time.** Do not carry critical information in motion alone.
- **Count the tells**: `scripts/slopcheck.py <changed files or folder>` flags `transition-all`, pulse loops, `hover:scale`, gradient text, purple-to-blue gradients, coloured glows, emoji icons, uppercase tracked labels and linear easing (`anti-slop.md` 9). It is a net, not the judgement.
- **Reduced motion** (`prefers-reduced-motion`, or a reduced cut of a film for the same audience): remove spatial movement, keep opacity, drop springs, cut durations by half or more, never autoplay loops, replace parallax with static layout and choreography with a single fade. Avoid or offer alternatives to large zooms, full-screen slides, spinning elements over 100 px, more than two parallax layers and rapid direction changes. Anything that animates for more than 5 s needs a pause control.
- **Performance**: transform and opacity only for anything that moves; under 20 animated elements per viewport; render the pre-motion state in CSS so the first frame matches before scripts run; keep the end state (`forwards`). Canvas effects step at 8-12 updates per second, read pixels once, and pause off-screen.
- **When matching a reference motion**, write a spec row per element and property (from, to, start, duration, easing, stagger), measured from frames: start is the first changed frame divided by fps, duration is (last - first + 1) / fps, the easing family comes from the one-third test in section 5. Workflow: `clone-reference-motion.md`; pass criteria: `quality-gates.md`, gate d.

UI motion rules adapted from unslop by Damir Sokolovsky (@heydamir), CC BY 4.0.

## 15. Code appendix (TypeScript)

Engine-agnostic and dependency-free; works in Remotion, canvas, SVG or a Node frame renderer. Every function is pure in its inputs, so a shot can be rendered out of order, reversed or in parallel. Conventions: frames are numbers (fractional is fine), time for springs is seconds, an ease on a key shapes the segment that arrives at that key (some engines attach the ease to the key a segment leaves; check before porting keys).

```ts
// motion.ts: pure motion helpers. Every value is a function of the frame (or t), never of a counter.
export type Ease = (t: number) => number;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of `f` through [start, start + dur], exactly 0 before and exactly 1 at or after the end. */
export const progress = (f: number, start: number, dur: number) => (dur <= 0 ? (f >= start ? 1 : 0) : clamp((f - start) / dur));
/** Ratios (zoom, scale) interpolate in log space so each doubling takes equal time. */
export const lerpLog = (a: number, b: number, t: number) => a * Math.pow(b / a, t);
export const msToFrames = (ms: number, fps: number) => Math.round((ms * fps) / 1000);

export const linear: Ease = (t) => t;
export const easeInCubic: Ease = (t) => t * t * t;
export const easeOutCubic: Ease = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeInOutSine: Ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

/** CSS cubic-bezier(x1, y1, x2, y2). x1, x2 must be in [0, 1]; y may overshoot (back curves). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const bx = (u: number) => 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
  const by = (u: number) => 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
  const dx = (u: number) => 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 8; i++) { // Newton, then bisection if the slope is too flat
      const e = bx(u) - t, d = dx(u);
      if (Math.abs(e) < 1e-7) return by(u);
      if (Math.abs(d) < 1e-6) break;
      u = clamp(u - e / d);
    }
    let lo = 0, hi = 1;
    u = t;
    for (let i = 0; i < 40; i++) { if (bx(u) < t) lo = u; else hi = u; u = (lo + hi) / 2; }
    return by(u);
  };
}

export const EASE = {
  standard: cubicBezier(0.2, 0, 0, 1),        // M3 standard: default on-screen, Corporate signature
  emphasizedIn: cubicBezier(0.05, 0.7, 0.1, 1), // M3 emphasized decelerate: entrances
  accelerate: cubicBezier(0.3, 0, 1, 1),      // M3 accelerate: exits
  legacy: cubicBezier(0.4, 0, 0.2, 1),        // Material legacy standard: Premium, gentle
  outQuint: cubicBezier(0.22, 1, 0.36, 1),    // one-curve UI default
  outExpo: cubicBezier(0.16, 1, 0.3, 1),      // Energetic, landing-page fade-ups
  outBack: cubicBezier(0.34, 1.56, 0.64, 1),  // ~10 % overshoot, Playful
};

/** A key: value `v` at frame `f`; `ease` shapes the segment that ARRIVES at this key. Repeat a value to hold. */
export type Key = { f: number; v: number; ease?: Ease };
export function keys(f: number, ks: Key[], fallback: Ease = easeInOutCubic): number {
  if (f <= ks[0].f) return ks[0].v;
  for (let i = 1; i < ks.length; i++) {
    const a = ks[i - 1], b = ks[i];
    if (f <= b.f) return lerp(a.v, b.v, (b.ease ?? fallback)(progress(f, a.f, b.f - a.f)));
  }
  return ks[ks.length - 1].v;
}

/** Pose keys: each key lists only what changes; values carry forward; `{}` is a hold. */
export type PoseKey<P> = { f: number; p: Partial<P>; ease?: Ease };
export function poseAt<P extends Record<string, number>>(f: number, ks: PoseKey<P>[], base: P, fallback: Ease = easeInOutCubic): P {
  let cur = base;
  const full = ks.map((k) => (cur = { ...cur, ...k.p } as P));
  const out = {} as Record<string, number>;
  for (const name of Object.keys(base)) out[name] = keys(f, ks.map((k, i) => ({ f: k.f, v: full[i][name], ease: k.ease })), fallback);
  return out as P;
}

/** Anticipate, act, overshoot, settle: the default recipe for a deliberate move from `from` to `to`. */
export function actionKeys(start: number, from: number, to: number, o: { antic?: number; over?: number; anticF?: number; actF?: number; settleF?: number } = {}): Key[] {
  const { antic = 0.15, over = 0.06, anticF = 4, actF = 6, settleF = 6 } = o;
  const d = to - from;
  return [
    { f: start, v: from },
    { f: start + anticF, v: from - d * antic, ease: easeOutCubic },        // wind-up, opposite way
    { f: start + anticF + actF, v: to + d * over, ease: easeInOutCubic },  // the action, past the mark
    { f: start + anticF + actF + settleF, v: to, ease: easeInOutSine },    // settle onto the mark
  ];
}

/** Damped spring as a closed form of time (seconds): frame-order independent. mass defaults to 1. */
export type Spring = { stiffness: number; damping: number; mass?: number };
export function springAt(t: number, from: number, to: number, s: Spring, v0 = 0): number {
  const m = s.mass ?? 1, w0 = Math.sqrt(s.stiffness / m), z = s.damping / (2 * Math.sqrt(s.stiffness * m));
  const x0 = from - to; // displacement from rest
  if (t <= 0) return from;
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return to + Math.exp(-z * w0 * t) * (x0 * Math.cos(wd * t) + ((v0 + z * w0 * x0) / wd) * Math.sin(wd * t));
  }
  if (z === 1) return to + Math.exp(-w0 * t) * (x0 + (v0 + w0 * x0) * t);
  const r1 = -w0 * (z - Math.sqrt(z * z - 1)), r2 = -w0 * (z + Math.sqrt(z * z - 1));
  const c2 = (v0 - r1 * x0) / (r2 - r1), c1 = x0 - c2;
  return to + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
}
/** One semi-implicit Euler step, for simulations; replay from frame 0 rather than keep state between renders. */
export function springStep(x: number, v: number, to: number, s: Spring, dt: number): [number, number] {
  const a = (-s.stiffness * (x - to) - s.damping * v) / (s.mass ?? 1);
  const v2 = v + a * dt;
  return [x + v2 * dt, v2];
}
/** Damping ratio, first-peak overshoot (fraction) and 2 % settle time (s, measured) of a spring. */
export function springInfo(s: Spring) {
  const m = s.mass ?? 1, z = s.damping / (2 * Math.sqrt(s.stiffness * m));
  let settle = 0;
  for (let i = 0; i <= 10000; i++) if (Math.abs(springAt(i / 1000, 0, 1, s) - 1) > 0.02) settle = (i + 1) / 1000;
  return { zeta: z, overshoot: z < 1 ? Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)) : 0, settle };
}
/** Spring from the feel you want: overshoot fraction (0.01 to 0.5) and approximate settle time in seconds. */
export function springFor(overshoot: number, settle: number, mass = 1): Spring {
  const L = Math.log(clamp(overshoot, 0.01, 0.5));
  const z = -L / Math.sqrt(Math.PI * Math.PI + L * L);
  const w0 = 4 / (z * settle); // envelope estimate; check with springInfo
  return { stiffness: mass * w0 * w0, damping: 2 * z * w0 * mass, mass };
}

/** Stateless seeded random in [0, 1) for (seed, i): scatter, blink gaps, jitter. */
export function rnd(seed: number, i = 0): number {
  let h = (Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(i | 0, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Smooth 1D value noise in [-1, 1]: handheld drift and shake, never white noise per frame. */
export function noise1(seed: number, x: number): number {
  const i = Math.floor(x), t = x - i, s = t * t * (3 - 2 * t);
  return lerp(rnd(seed, i) * 2 - 1, rnd(seed, i + 1) * 2 - 1, s);
}
/** Impact shake: attack over `attack` frames, squared decay to zero at `at + len`. amp in screen px. */
export function shake(f: number, o: { at: number; len: number; amp: number; seed: number; freq?: number; rotDeg?: number; attack?: number }) {
  const { at, len, amp, seed, freq = 0.35, rotDeg = 0.25, attack = 2 } = o;
  if (f < at || f >= at + len) return { x: 0, y: 0, rot: 0 };
  const k = f - at, env = Math.min(1, (k + 1) / attack) * Math.pow(1 - k / len, 2);
  return { x: amp * env * noise1(seed, k * freq), y: amp * env * noise1(seed + 1, k * freq), rot: rotDeg * env * noise1(seed + 2, k * freq) };
}

/** Handheld drift: two octaves of slow noise. About ±8 px and ±0.25 deg reads as a hand, not a fault. */
export function handheld(f: number, seed: number, amp = 8, rotDeg = 0.25) {
  const n = (s: number) => 0.65 * noise1(s, f * 0.013) + 0.35 * noise1(s + 7, f * 0.031);
  return { x: amp * n(seed), y: amp * 0.7 * n(seed + 1), rot: rotDeg * n(seed + 2) };
}

/** Phase in [0, 1) of a cycle `period` frames long. */
export const phase = (f: number, period: number, offset = 0) => (((f / period + offset) % 1) + 1) % 1;
/** Sine oscillation in [-1, 1] that repeats exactly every `period` frames. */
export const osc = (f: number, period: number, offset = 0) => Math.sin(2 * Math.PI * phase(f, period, offset));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Shortest loop (frames) in which every integer period closes. Keep it under the loop length you want. */
export const loopLength = (periods: number[]) => periods.reduce((a, b) => (a * b) / gcd(a, b));
/** Organic wobble in [-1, 1] that is seamless over `loop` frames: integer harmonics only. */
export function loopWobble(f: number, loop: number, seed: number, harmonics = 3): number {
  let s = 0, n = 0;
  for (let k = 1; k <= harmonics; k++) { const a = 1 / k; s += a * Math.sin(2 * Math.PI * (k * f / loop + rnd(seed, k))); n += a; }
  return s / n;
}

/** Stagger delay (frames) for item i of n, capped so the whole cascade fits in `budget` frames. */
export function stagger(i: number, n: number, each: number, budget = Infinity, from: "start" | "center" | "end" = "start"): number {
  const step = n > 1 ? Math.min(each, budget / (n - 1)) : 0;
  const rank = from === "start" ? i : from === "end" ? n - 1 - i : Math.abs(i - (n - 1) / 2);
  return rank * step;
}

/** Top on-screen speed before blur reads as streaks: about 2.5 frame widths per second. */
export const speedCeiling = (W: number, fps: number) => (2.5 * W) / fps; // px per frame
/** Matched cut with cubic ease-in out of shot A and cubic ease-out into shot B: equal speed at the cut. */
export function matchedCut(exitDist: number, exitF: number, entryF: number) {
  const cutSpeed = (3 * exitDist) / exitF; // px/frame: slope of easeInCubic at its end
  return { cutSpeed, entryDist: (cutSpeed * entryF) / 3 }; // easeOutCubic starts at slope 3
}
```

Usage:

```ts
// A reach with anticipation, overshoot and settle, 30 fps, starting at frame 12:
const shoulder = keys(f, actionKeys(12, 20, 75, { antic: 0.12, over: 0.05, anticF: 4, actF: 5, settleF: 5 }));
// A pose: only what changes is listed; {} holds.
const pose = poseAt(f, [
  { f: 0, p: {} },
  { f: 4, p: { squash: 0.06 } },                          // crouch (anticipation)
  { f: 9, p: { armL: 150, armR: 150, squash: -0.05 }, ease: easeOutCubic }, // up and stretched
  { f: 13, p: { squash: 0 } },                            // settle
], { x: 960, y: 700, armL: 30, armR: 30, squash: 0 });
// A slow push for the whole shot, in log space:
const zoom = lerpLog(1.0, 1.06, easeInOutCubic(progress(f, 0, shotLen)));
// A spring that lands with 8 % overshoot in about 0.4 s:
const y = springAt(f / fps, -200, 0, springFor(0.08, 0.4));
```

## Traps

| Symptom | Cause | Fix |
|---|---|---|
| Looks robotic | linear easing, straight paths, everything in sync | ease every key; interpolate joint angles for arcs; offset starts and stops by 2-5 frames |
| Feels cheap or flat | primary layer only | add secondary (shadow, overlap, prop) and an ambient layer |
| Too slow | durations above the table, in-out where ease-out would do, too much anticipation | check section 4; ease-out feels faster; anticipation 10 % or none |
| Jarring | durations below minimum, no settle, big move with no anticipation | add a 2-3 frame settle and a 4-6 frame wind-up |
| Distracting | many things moving, ambient too strong, competing heroes | 1/3 rules; ambient at 10-20 %; one hero per moment |
| A hold feels dead | only the camera creeps | give the subject a breath, a blink, a weight shift |
| Long push sprints then crawls | zoom eased in linear space | interpolate in log space |
| Spring differs between renders or when scrubbed | spring stepped frame by frame with carried state | closed-form `springAt(t)` |
| Antiphase flapping, "broken" wings or arms | a lag specified as half the cycle | lag by a few frames, never half a period |
| Cut feels like a jerk | speed or direction changes across the cut, or one side moving and one still | match speed and direction (`matchedCut`) or bring both to rest and cut on a beat |
| Film stops, holds and goes at a seam | the resting pose shown on both sides of the cut | end shot A on the last in-between |
| Ghost at a transition | dissolve between two copies of one object | move one object, change it mid-trip |
| Stepped streaks on a fast move | above the speed ceiling | shorter travel, hide the rest behind a cut, add motion blur (not on type or faces) |
| Every film feels the same | the same three moves each time | deal a hand of cards per film and avoid the last film's |
| Loop hitches once per cycle | a period that does not divide the loop, free-running noise, or a duplicated end frame | integer cycles; `loopWobble`; frame L equals frame 0, frame L itself is not rendered |
| A stroke or bar stops at 99 % | a progress helper that never returns exactly 1 | clamp progress; return 1 at or after the end |
| UI stutters on weak devices | animating layout properties or big blurs | transform and opacity only |
| Overshoot looks broken | above 25 %, or a bouncy spring on rigid material | lower the overshoot; match the material table |

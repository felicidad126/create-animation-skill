import React from 'react';
import {
  Hero, LOOKS, poseAt, faceAt, kf, easeOut, easeIn, easeInOut, backOut, camT, Foreground, ShotProps, Cookie, joints, toWorld,
  clamp, lerp, rnd, stand, Schematic, DrawOn, SCH, FONT, Glow, Room, settle, Pose,
} from '../../engine';
import timeline from './timeline.json';
import { G, GeckoPlan, GeckoSide, GeckoEye, DroppedTail, Laron, FootMacro, GeckoLines, toePadPath, lamellaePaths, gpose, gside, placed, flat, geckoOutline, sideTongueTip, GPose, V } from './gecko';
import { NightKitchen, nk, ceilProj, PIP_AT, SideKitchen, SIDE, bulbPos, NightDefs } from './set';

// "Cicak sebesar komodo", 9:16. A straight-faced nature documentary in a Bekasi kitchen at ten at night: long lens,
// a camera that watches and is sometimes a beat late, one warm bulb, then only the fridge. Every shot is a pure
// function of its clock t (and the global frame f for things that carry across cuts: the bulb's swing, the tail on
// the floor, Pip's chewing), so shots can be held, retimed to the narration and re-rendered alone.

const HERO = LOOKS.pipHood;
const seg = (id: string) => (timeline as { segments: { shot: string; a: number; b: number }[] }).segments.find((s) => s.shot === id) ?? { a: 0, b: 0 };
const S4_TONGUE = 22; // S4's clock when the tongue snaps (just after "laron")
const KNOCK = () => seg('S4').a + S4_TONGUE + 2; // the bulb starts to swing when the tongue comes back past it
const TAIL_LAND = 20; // S6's clock when the tail hits the tiles (just after "ekornya")
const LANDED = () => seg('S6').a + TAIL_LAND;
const S13_HIT = 37; // S13's clock: the body hits the floor (after "jatuh"); the bulb bursts here
/** The bulb's swing in degrees at global frame f: still until the tongue knocks it, then a pendulum (about 1.27 s
 *  for its 40 cm cord) dying away slowly, still visible at "Ini nyata.". */
export const swingAt = (f: number) => {
  const k = KNOCK();
  if (f < k) return 0;
  const d = f - k;
  return 13 * Math.exp(-d / 330) * Math.sin((d / 38) * Math.PI * 2) * clamp(d / 3);
};
/** How hard the dropped tail still wriggles (1 at landing, weaker each time we see it). */
const wriggleAt = (f: number) => (f < LANDED() ? 0 : Math.exp(-(f - LANDED()) / 170));

// A breath and an uneven blink so no living pose goes dead.
const life = (t: number, seed: number) => ({ y: Math.sin((t + seed) / 10) * 2.5, blink: (t + seed * 7) % 83 < 3 || (t + seed * 3) % 131 < 3 ? 1 : 0 });

// ---------------------------------------------------------------- Pip at the open fridge
/** Pip in profile facing the fridge (screen right), a cookie in his near hand, chewing. f drives the chew. */
const pipFridgePose = (R: Room, f: number, extra: Partial<Pose> = {}) => {
  const at = stand(R, PIP_AT.u, PIP_AT.w);
  const chew = Math.sin(f / 3.2) * 1.6 * (Math.floor(f / 40) % 3 === 2 ? 0 : 1);
  return poseAt(0, [{ f: 0, p: { x: at.x, y: at.y, scale: at.scale, yaw: 0.86, facing: 1, look: 0.7, headTilt: -3 + chew, armR: { a: 38, b: 92 }, armL: { a: 8, b: -10 }, legL: { a: 4, b: 0 }, legR: { a: -3, b: 0 }, ...extra } }]);
};
const PipWithCookie: React.FC<{ pose: Pose; bite: number; rim?: string; seed?: number }> = ({ pose, bite, rim = 'rimFridge', seed = 3 }) => {
  const hand = toWorld(pose, joints(pose).armR.end);
  return (
    <g>
      <Hero look={HERO} pose={pose} rimId={rim} shadow={0.6} />
      <Cookie x={hand.x + 6 * pose.scale} y={hand.y + 4 * pose.scale} s={0.5 * pose.scale} rot={-12} bite={bite} seed={seed} />
    </g>
  );
};

// ---------------------------------------------------------------- the gecko on the ceiling
// Where it rests on the ceiling (room cm from the left wall, from the back wall): snout by the bulb's cord, the
// body running back and right so that it lies right over Pip's head at the fridge: the yardstick for its size.
const CEIL_AT = { x: 196, y: 168, rot: -30 };
const ceilPose = (f: number, over: Partial<GPose> = {}) =>
  gpose({ head: -6, bend: 4, tail: -55, breath: 0.5 + 0.5 * Math.sin(f / 12), fl: { a: -18, b: 66 }, fr: { a: -6, b: 58 }, hl: { a: 22, b: -74 }, hr: { a: 12, b: -66 }, ...over });

// ---------------------------------------------------------------- shared backgrounds
/** Plaster seen from below, lit by the bulb's pool at `light` (S2, S8, S9). */
const Plaster: React.FC<{ id: string; light: V; o?: number; sq?: number }> = ({ id, light, o = 1, sq = 1 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}l`}>
        <stop offset="0%" stopColor="#A08E78" />
        <stop offset="45%" stopColor="#5E5250" />
        <stop offset="100%" stopColor="#25222A" />
      </radialGradient>
    </defs>
    <rect x={-1500} y={-1500} width={5000} height={5000} fill="#25222A" />
    <ellipse cx={light.x} cy={light.y} rx={1100} ry={1100 * sq} fill={`url(#${id}l)`} opacity={o} />
    {Array.from({ length: 340 }).map((_, i) => (
      <ellipse key={i} cx={300 + rnd(101, i) * 1320} cy={-500 + rnd(102, i) * 2000} rx={2 + rnd(103, i) * 4} ry={(1.5 + rnd(104, i) * 3) * sq} fill={rnd(105, i) > 0.5 ? '#3A3438' : '#6E6258'} opacity={0.5} />
    ))}
  </g>
);

// ---------------------------------------------------------------- S1 · cold open: the kitchen, the shape on the ceiling
export const S1: React.FC<ShotProps> = ({ t, len, f }) => {
  const R = nk(650, 930);
  // a push that is strongest at frame 0, slowing as the line ends
  const z = kf(t, [[0, 1.24], [len + 10, 1.5]], (u) => 1 - Math.pow(1 - u, 1.5));
  const dx = Math.sin(t / 23) * 7;
  const dy = Math.cos(t / 29) * 5;
  // the one sign of life: the shape on the ceiling moves one front foot, and its tail curls a little
  const step = kf(t, [[6, 0], [20, 1]], easeInOut);
  const lift = kf(t, [[6, 0], [12, 1], [20, 0]], easeInOut);
  const gp = ceilPose(f, { fl: { a: lerp(-18, -34, step), b: lerp(66, 76, step), lift }, tail: -55 + Math.sin(t / 14) * 12, head: -6 + kf(t, [[0, 0], [20, -6], [44, 4], [54, 4], [78, -12]]) });
  const pp = pipFridgePose(R, f);
  return (
    <g transform={camT(1010 + dx, kf(t, [[0, 360], [len, 400]]) + dy, z)}>
      <NightKitchen
        R={R}
        t={t + 200}
        id="k1"
        swing={swingAt(f)}
        ceiling={<GeckoPlan pose={gp} proj={placed(CEIL_AT.x, CEIL_AT.y, CEIL_AT.rot, ceilProj(R))} id="g1" dark={0.4} shadow={{ dx: 0, dy: 12, o: 0.35 }} />}
        mid={<PipWithCookie pose={{ ...pp, blink: life(t, 2).blink }} bite={0.35} />}
        front={(() => {
          const b = bulbPos(R, swingAt(f));
          const a = t / 4.2;
          return <Laron x={b.x + Math.cos(a) * 60 * b.k} y={b.y + 10 + Math.sin(a) * 22 * b.k} s={0.5 * b.k} f={t} rot={Math.cos(a) * 40 + 90} />;
        })()}
      />
    </g>
  );
};

// ---------------------------------------------------------------- S2 · "Seekor cicak berburu." looking up from the dark hall
export const S2: React.FC<ShotProps> = ({ t, len, f }) => {
  // the camera tilts up from the glowing bulb to the head on the ceiling, handheld
  const cy = kf(t, [[0, 720], [24, 470], [len, 455]], easeInOut);
  const z = kf(t, [[0, 1.12], [len, 1.18]]);
  const dx = Math.sin(t / 17) * 5;
  const dy = Math.cos(t / 21) * 4;
  const bulb = { x: 820, y: 600 };
  // it fixes on something small near the bulb: a tiny head twitch, the pupil narrowing; after "berburu" its body
  // tenses once (a held breath)
  const head = kf(t, [[0, -2], [12, 3], [16, 1], [30, 4], [34, 2]], easeInOut);
  const tense = kf(t, [[38, 0], [41, 1], [47, 0]], easeInOut);
  const gp = gpose({ head, bend: 3, tailLen: 1, breath: 0.5 + 0.5 * tense, fl: { a: -22, b: 70 }, fr: { a: -8, b: 60 }, hl: { a: 22, b: -74 }, hr: { a: 14, b: -68 } });
  const proj = placed(0, 0, 0, flat(1580, 250, 8.2, 0.6));
  return (
    <g transform={camT(980 + dx, cy + dy, z)}>
      <Plaster id="p2" light={{ x: bulb.x + 80, y: 260 }} sq={0.6} />
      <GeckoPlan pose={gp} proj={proj} id="g2" pupil={kf(t, [[0, 0.45], [30, 0.3]])} shadow={{ dx: 26, dy: -30, o: 0.5 }} />
      {/* the bulb on its cord, hanging toward us from the ceiling */}
      <path d={`M ${bulb.x} 150 L ${bulb.x} ${bulb.y - 40}`} stroke="#0E0B12" strokeWidth={7} />
      <path d={`M ${bulb.x - 40} ${bulb.y - 44} Q ${bulb.x} ${bulb.y - 66} ${bulb.x + 40} ${bulb.y - 44} L ${bulb.x + 30} ${bulb.y - 30} L ${bulb.x - 30} ${bulb.y - 30} Z`} fill="#3A3A44" />
      <ellipse cx={bulb.x} cy={bulb.y} rx={28} ry={34} fill="#FFF2CC" />
      <Glow x={bulb.x} y={bulb.y} r={150} o={0.95} />
      <Glow x={bulb.x} y={bulb.y} r={560} o={0.45} />
      <defs>
        <linearGradient id="door2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#040306" />
          <stop offset="80%" stopColor="#0C0A10" />
          <stop offset="100%" stopColor="#1C1720" />
        </linearGradient>
      </defs>
      <Foreground blur={10}>
        {/* the hall's door frame, dark and soft: we watch from hiding; the bulb catches its edge */}
        <rect x={200} y={-900} width={480} height={2800} fill="url(#door2)" />
        <rect x={672} y={-900} width={26} height={2800} fill="#2A2228" />
        <rect x={694} y={-900} width={8} height={2800} fill="#8A6A4E" opacity={0.7} />
        <rect x={520} y={-900} width={10} height={2800} fill="#000" opacity={0.6} />
      </Foreground>
    </g>
  );
};

// ---------------------------------------------------------------- S3 · "Mangsanya:" the moth at the bulb, the eye behind
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const a = t / 6.2 + 1.2; // a lap of the bulb in the shot
  const bx = 880;
  const by = 400;
  const mx = bx + Math.cos(a) * 160;
  const my = by + 10 + Math.sin(a) * 60;
  const behind = Math.sin(a) < 0;
  const pupil = kf(t, [[0, 0.5], [14, 0.28], [len, 0.22]], easeOut);
  const z = kf(t, [[0, 1.0], [len, 1.04]]);
  const moth = <Laron x={mx} y={my} s={1.7} f={t} rot={Math.cos(a) * 30 + 90 * Math.sign(-Math.sin(a))} />;
  return (
    <g transform={camT(960, 520, z)}>
      <defs>
        <filter id="blur3x" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={26} />
        </filter>
      </defs>
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#141118" />
      {/* the eye, huge and out of focus, half the frame behind the bulb */}
      <g filter="url(#blur3x)">
        <GeckoEye x={1180} y={640} r={360} pupil={pupil} id="e3" light={0.6} />
      </g>
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#0B0910" opacity={0.3} />
      {behind ? moth : null}
      <path d={`M ${bx} -500 L ${bx} ${by - 100}`} stroke="#0E0B12" strokeWidth={10} />
      <path d={`M ${bx - 60} ${by - 90} Q ${bx} ${by - 130} ${bx + 60} ${by - 90} L ${bx + 44} ${by - 72} L ${bx - 44} ${by - 72} Z`} fill="#3A3A44" />
      <ellipse cx={bx} cy={by} rx={58} ry={74} fill="#FFF4D6" />
      <path d={`M ${bx - 15} ${by - 30} L ${bx - 10} ${by + 10} L ${bx + 10} ${by + 10} L ${bx + 15} ${by - 30}`} stroke="#FFB45E" strokeWidth={4} fill="none" />
      <Glow x={bx} y={by} r={170} o={1} />
      <Glow x={bx} y={by} r={520} o={0.5} />
      {behind ? null : moth}
    </g>
  );
};

// ---------------------------------------------------------------- S4 · "satu laron." the tongue, the catch
export const S4: React.FC<ShotProps> = ({ t, len, f }) => {
  const T = S4_TONGUE;
  const CEIL = 120;
  const K4 = 7.2;
  // anticipation: the head draws back; then the tongue: out in 2 frames, it holds the laron 3, pulls it in over 4
  const pull = kf(t, [[0, 0], [T - 7, 1], [T - 1, 1], [T, -0.5], [T + 3, 0]], easeInOut);
  const gx = 1520 + pull * 36;
  const gy = CEIL + 33 * K4;
  const base = gside({ pupil: 0.22, headPitch: kf(t, [[0, 0], [T - 2, -5], [T + 4, 0]]), legs: [{ a: 30, b: -56 }, { a: 20, b: -44 }, { a: -30, b: 60 }, { a: -20, b: 48 }] });
  const tip0 = sideTongueTip({ ...base, tongue: 0 }, gx, gy, K4, -1, -1);
  const tip1 = sideTongueTip({ ...base, tongue: 1 }, gx, gy, K4, -1, -1);
  // the laron circles the bulb and is at the near side of its lap (x 720) at the strike
  const swing = swingAt(f);
  const pivot = { x: 640, y: CEIL };
  const r = (swing * Math.PI) / 180;
  const bulbX = pivot.x + Math.sin(r) * 300;
  const bulbY = pivot.y + Math.cos(r) * 300;
  const reach = clamp((tip0.x - 720) / (tip0.x - tip1.x));
  const te = t < T - 1 ? 0 : t < T + 1 ? reach * easeOut(clamp((t - (T - 1)) / 2)) : t < T + 4 ? reach : reach * (1 - easeIn(clamp((t - (T + 4)) / 4)));
  const tip = sideTongueTip({ ...base, tongue: te }, gx, gy, K4, -1, -1);
  const caughtY = sideTongueTip({ ...base, tongue: reach }, gx, gy, K4, -1, -1).y;
  const a = (t - T) / 5;
  const orbit = { x: 650 + Math.cos(a) * 70, y: caughtY + Math.sin(a) * 26 };
  const caught = t >= T + 1;
  const inMouth = t >= T + 8;
  const jaw = Math.max(te > 0.01 ? 0.55 : 0, kf(t, [[T + 8, 0.2], [T + 10, 0], [T + 12, 0.3], [T + 14, 0]]));
  const j = t >= T + 2 && t < T + 8 ? Math.sin(t * 3) * 5 * (1 - (t - T - 2) / 6) : 0;
  return (
    <g transform={camT(930 + j, 380, kf(t, [[0, 1.32], [len, 1.36]]))}>
      <CeilingBand y={CEIL} id="cb4" light={{ x: bulbX, y: bulbY }} />
      <g transform={`rotate(${-swing} ${pivot.x} ${pivot.y})`}>
        <path d={`M ${pivot.x} ${CEIL} L ${pivot.x} ${CEIL + 262}`} stroke="#0E0B12" strokeWidth={6} />
        <path d={`M ${pivot.x - 36} ${CEIL + 266} Q ${pivot.x} ${CEIL + 246} ${pivot.x + 36} ${CEIL + 266} L ${pivot.x + 26} ${CEIL + 278} L ${pivot.x - 26} ${CEIL + 278} Z`} fill="#3A3A44" />
        <ellipse cx={pivot.x} cy={CEIL + 306} rx={24} ry={30} fill="#FFF2CC" />
      </g>
      <Glow x={bulbX} y={bulbY + 6} r={130} o={0.9} />
      <Glow x={bulbX} y={bulbY + 6} r={500} o={0.45} />
      <GeckoSide pose={{ ...base, tongue: te, jaw }} x={gx} y={gy} k={K4} flip={-1} face={-1} id="g4" rim="rimBulbL" />
      {!caught ? <Laron x={orbit.x} y={orbit.y} s={1.5} f={t} rot={70} /> : !inMouth ? <Laron x={tip.x - 6} y={tip.y} s={1.5} f={t * 0.3} rot={95} glow={0.9} /> : null}
      {/* a wing still sticking out of the mouth while it chews */}
      {inMouth && t < T + 16 ? <path d={`M ${tip0.x + 14} ${tip0.y - 2} q -30 -14 -58 -6 q 26 8 58 14 Z`} fill="#F4EEDC" opacity={0.6} /> : null}
    </g>
  );
};
const CeilingBand: React.FC<{ y: number; id: string; light?: V }> = ({ y, id, light }) => (
  <g>
    <defs>
      <radialGradient id={`${id}lg`}>
        <stop offset="0%" stopColor="#8A7660" />
        <stop offset="45%" stopColor="#4A403E" />
        <stop offset="100%" stopColor="#24212A" />
      </radialGradient>
    </defs>
    <rect x={-1500} y={-1500} width={5000} height={5000} fill="#141117" />
    <rect x={-1500} y={-1500} width={5000} height={1500 + y} fill="#24212A" />
    {light ? <ellipse cx={light.x} cy={y - 60} rx={900} ry={280} fill={`url(#${id}lg)`} /> : null}
    {Array.from({ length: 140 }).map((_, i) => (
      <ellipse key={i} cx={-200 + rnd(81, i) * 2400} cy={y - 10 - rnd(82, i) * 520} rx={2 + rnd(83, i) * 3} ry={1.2 + rnd(84, i) * 1.5} fill={rnd(85, i) > 0.5 ? '#2E2A30' : '#5A4E48'} opacity={0.55} />
    ))}
    <rect x={-1500} y={y - 6} width={5000} height={10} fill="#000" opacity={0.3} />
    {light ? <ellipse cx={light.x} cy={y + 260} rx={700} ry={420} fill="#FFB45E" opacity={0.06} style={{ mixBlendMode: 'screen' }} /> : null}
  </g>
);

// ---------------------------------------------------------------- S5 · "Terancam," the cat looks up (floor camera)
/** The house cat side-on; `face` 1 looks screen right; `up` tilts the head up toward the ceiling; `run` scrambles. */
const CatUp: React.FC<{ x: number; y: number; s: number; f: number; up: number; run?: number; face?: 1 | -1 }> = ({ x, y, s, f, up, run = 0, face = -1 }) => {
  const body = '#2E3248';
  const fl = Math.sin(f / 3.2) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * -face} ${s})`}>
      <ellipse cx={0} cy={6} rx={78} ry={11} fill="#000" opacity={0.35} />
      <path d={`M 52 -10 Q ${96 + fl} -60 ${74 + fl * 1.4} -112`} stroke={body} strokeWidth={15} fill="none" strokeLinecap="round" />
      {/* the fur up along the arched back: short tufts on the outline */}
      <path
        d={
          'M -66 -20 ' +
          Array.from({ length: 23 }).map((_, i) => {
            const a = Math.PI * (1.0 + i / 22);
            const r = i % 2 ? 66 : 60;
            return `L ${(Math.cos(a) * r).toFixed(1)} ${(-24 + Math.sin(a) * r * 0.95).toFixed(1)}`;
          }).join(' ') +
          ' L 66 -20 Z'
        }
        fill={body}
        strokeLinejoin="round"
      />
      <rect x={-52} y={-24} width={14} height={28} rx={6} fill={body} transform={`rotate(${run * 30} -45 -24)`} />
      <rect x={40} y={-24} width={14} height={28} rx={6} fill={body} transform={`rotate(${-run * 30} 47 -24)`} />
      <path d="M -50 -50 Q -40 -72 -10 -76" stroke="#FFD7A0" strokeWidth={3} fill="none" opacity={0.45} />
      <g transform={`translate(-52 -84) rotate(${34 * up})`}>
        <path d="M -26 -12 L -20 -50 L -3 -24 Z M 24 -12 L 18 -50 L 1 -24 Z" fill={body} />
        <circle cx={0} cy={0} r={32} fill={body} />
        <circle cx={-11} cy={-6} r={9} fill="#E8D86A" />
        <circle cx={11} cy={-6} r={9} fill="#E8D86A" />
        <ellipse cx={-13} cy={-9 - 3 * up} rx={3.5 - up} ry={6} fill="#111" />
        <ellipse cx={9} cy={-9 - 3 * up} rx={3.5 - up} ry={6} fill="#111" />
        <path d="M -6 14 L 0 10 L 6 14" stroke="#C9CCE0" strokeWidth={3} fill="none" />
      </g>
    </g>
  );
};

export const S5: React.FC<ShotProps> = ({ t, f }) => {
  const R = nk(780, 900);
  // the cat stops mid-step and looks up at the shape on the ceiling; the fur rises
  const up = kf(t, [[0, 0.15], [9, 1]], easeOut);
  const step = kf(t, [[0, 18], [6, 0]], easeOut);
  const dx = Math.sin(t / 13) * 4;
  const gp = ceilPose(f, { bend: 1, head: -2, breath: 0, fl: { a: -30, b: 70 }, fr: { a: -16, b: 62 }, hl: { a: 30, b: -80 }, hr: { a: 20, b: -72 } });
  return (
    <g transform={camT(900 + dx, 470, kf(t, [[0, 1.0], [42, 1.09]], easeOut))}>
      <NightKitchen
        R={R}
        t={t + 400}
        id="k5"
        swing={swingAt(f)}
        ceiling={<GeckoPlan pose={gp} proj={placed(CEIL_AT.x, CEIL_AT.y, CEIL_AT.rot, ceilProj(R))} id="g5" shadow={{ dx: 0, dy: 10, o: 0.4 }} />}
        island={false}
        front={<CatUp x={700 - step} y={872} s={4.1} f={t} up={up} face={1} />}
      />
    </g>
  );
};

// ---------------------------------------------------------------- S6 · "ia melepas ekornya." the tail lands (top-down)
const Tiles: React.FC<{ x0: number; y0: number; size: number }> = ({ x0, y0, size }) => (
  <g>
    <rect x={-1500} y={-1500} width={5000} height={5000} fill="#3E3A44" />
    {Array.from({ length: 12 }).map((_, i) =>
      Array.from({ length: 16 }).map((__, j) => (
        <rect key={`${i}-${j}`} x={x0 + i * size + 3} y={y0 + j * size + 3} width={size - 6} height={size - 6} fill={(i + j) % 2 ? '#56515C' : '#4E4954'} />
      )),
    )}
    {Array.from({ length: 60 }).map((_, i) => (
      <circle key={i} cx={x0 + rnd(91, i) * size * 12} cy={y0 + rnd(92, i) * size * 16} r={1.5 + rnd(93, i) * 2} fill="#35313A" opacity={0.6} />
    ))}
  </g>
);
export const S6: React.FC<ShotProps> = ({ t, f }) => {
  const L = TAIL_LAND;
  // the camera is late: the tail lands half out of frame on the left, and the camera only catches up 5 frames later
  const cx = kf(t, [[0, 1000], [L + 3, 1000], [L + 11, 780]], easeInOut) + Math.sin(t / 9) * 8;
  const cy = 480 + Math.cos(t / 11) * 6;
  const fall = clamp((t - (L - 20)) / 20);
  const tailScale = lerp(11, 5.2, easeIn(fall));
  const ty = lerp(-520, 470, easeIn(fall));
  const tx = lerp(420, 360, easeIn(fall));
  const landed = t >= L;
  const w = landed ? Math.exp(-(t - L) / 60) : 0.6;
  const fallPh = landed ? 0 : t / 2;
  const ph = landed ? (t - L) / 2.2 : 0;
  const squash = landed ? settle(t - L, 0.12, 1.6, 4) : 0;
  const sweep = Math.sin((swingAt(f) * Math.PI) / 180);
  // the cat's front paws at the top of frame: a nervous shuffle, then a jump back at the landing
  const pawY = kf(t, [[0, 150], [L, 110], [L + 4, -20], [L + 10, -40]], easeOut) + (t < L ? Math.sin(t / 2.6) * 12 : 0);
  return (
    <g transform={camT(cx, cy, kf(t, [[0, 1.0], [L, 1.06], [L + 12, 1.0]]))}>
      <defs>
        <radialGradient id="s6pool">
          <stop offset="0%" stopColor="#FFD7A0" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#FFD7A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Tiles x0={0} y0={-700} size={150} />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#07040C" opacity={0.42} />
      {/* the lamp's light swinging across the floor */}
      <circle cx={800 + sweep * 900} cy={500} r={900} fill="url(#s6pool)" style={{ mixBlendMode: 'screen' }} />
      {/* the falling tail's shadow grows before it arrives */}
      {!landed ? (() => { const g = clamp((t - 6) / (L - 6)); return <ellipse cx={620} cy={500} rx={60 + 260 * g} ry={24 + 80 * g} fill="#000" opacity={0.15 + 0.35 * g} filter="url(#blur10)" />; })() : null}
      {t >= L - 20 ? (
        <g transform={`translate(0 ${-squash * 40})`}>
          <DroppedTail x={tx} y={ty} k={tailScale * (1 + squash)} rot={-10} w={w} ph={landed ? ph : fallPh} id="dt6" />
        </g>
      ) : null}
      {landed && t < L + 14
        ? Array.from({ length: 10 }).map((_, i) => {
            const p = (t - L) / 14;
            const a = (i / 10) * Math.PI * 2;
            return <circle key={i} cx={620 + Math.cos(a) * (90 + p * 200)} cy={470 + Math.sin(a) * (30 + p * 80)} r={8 * (1 - p)} fill="#CFC3AE" opacity={0.5 * (1 - p)} />;
          })
        : null}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${960 + i * 70} ${pawY - i * 14}) rotate(180) scale(0.62)`}>
          <ellipse cx={0} cy={30} rx={36} ry={70} fill="#2A2E44" />
          <ellipse cx={0} cy={0} rx={38} ry={44} fill="#2E3248" />
          {[-18, 0, 18].map((d) => (
            <ellipse key={d} cx={d} cy={-34} rx={10} ry={11} fill="#262A3E" />
          ))}
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- S7 · "Bagaimana kalau cicak sebesar komodo?"
export const S7: React.FC<ShotProps> = ({ t, len, f }) => {
  const R = nk(760, 860, 2.4); // a long lens, low, from the dining side: depth compressed, the ceiling looming
  const z = kf(t, [[0, 1.66], [len, 1.76]], easeInOut);
  // it turns its head toward the camera, holds, and turns back to the bulb
  const head = kf(t, [[0, -6], [16, -6], [32, 30], [56, 30], [74, -6]], easeInOut);
  const gp = ceilPose(f, { head, tailLen: 0.06 });
  const pp = pipFridgePose(R, f);
  const tailAt = R.P(0.5, 1, 0.36);
  return (
    <g transform={camT(1040, 352, z)}>
      <NightKitchen
        R={R}
        t={t + 600}
        id="k7"
        swing={swingAt(f)}
        mid={
          <g>
            <DroppedTail x={tailAt.x - 100} y={tailAt.y} k={1.5} rot={4} w={wriggleAt(f)} ph={f / 2.6} id="dt7" />
            <PipWithCookie pose={{ ...pp, blink: life(t, 9).blink }} bite={kf(t, [[0, 0.35], [44, 0.35], [50, 0.6]])} />
          </g>
        }
        ceiling={
          <g>
            <GeckoPlan pose={gp} proj={placed(CEIL_AT.x, CEIL_AT.y, CEIL_AT.rot, ceilProj(R))} id="g7" pupil={0.3} shadow={{ dx: 0, dy: 14, o: 0.35 }} />
            {(() => {
              // an ordinary cicak, 12 cm, in the bulb's pool by the giant's snout, scurrying off: the yardstick
              const ph = t / 2.2;
              const sw = Math.sin(ph);
              const small = gpose({ bend: sw * 10, tail: sw * 18, fl: { a: -18 + 22 * sw, b: 62 }, fr: { a: -18 - 22 * sw, b: 62 }, hl: { a: 20 - 22 * sw, b: -70 }, hr: { a: 20 + 22 * sw, b: -70 } });
              const X = lerp(126, 88, clamp(t / 81));
              const Y = lerp(162, 150, clamp(t / 81));
              const to = ceilProj(R);
              return <GeckoPlan pose={small} proj={placed(0, 0, 10, (q) => to({ x: X + q.x * 0.068, y: Y + q.y * 0.068 }))} id="small7" shadow={{ dx: 0, dy: 4, o: 0.6 }} />;
            })()}
          </g>
        }
      />
      <Foreground blur={16}>
        <path d="M 560 1200 L 760 1200 L 740 760 L 560 720 Z" fill="#0B090E" />
      </Foreground>
    </g>
  );
};

// ---------------------------------------------------------------- S8 · "Tetap di plafon." straight up from below
export const S8: React.FC<ShotProps> = ({ t, len, f }) => {
  const z = kf(t, [[0, 1.0], [len, 1.05]]);
  // one slow, graceful step of the front left foot: a small shift back, lift, reach, plant, settle
  const lift = kf(t, [[4, 0], [10, 1], [20, 1], [25, 0]], easeInOut);
  const reach = kf(t, [[4, -0.1], [9, 0], [22, 1], [27, 1.04], [32, 1]], easeInOut);
  const shift = kf(t, [[0, 0], [8, -3], [26, 6], [len, 6]], easeInOut);
  const gp = gpose({
    head: 4,
    bend: kf(t, [[0, 4], [26, -2]]),
    tailLen: 0.06,
    breath: 0.5 + 0.5 * Math.sin(f / 12),
    fl: { a: lerp(-14, -38, reach), b: lerp(60, 78, reach), lift },
    fr: { a: -8, b: 56 },
    hl: { a: 24, b: -74 },
    hr: { a: 14, b: -68 },
  });
  const swing = swingAt(f);
  const light = { x: 700 + Math.sin((swing * Math.PI) / 180) * 1200, y: 760 };
  const proj = placed(0, shift, 90, flat(960, 470, 7.4));
  return (
    <g transform={camT(960, 520, z)}>
      <Plaster id="p8" light={light} />
      <GeckoPlan pose={gp} proj={proj} id="g8" pupil={0.3} shadow={{ dx: (960 - light.x) * 0.04, dy: (520 - light.y) * 0.04 + 14, o: 0.55 }} />
    </g>
  );
};

// ---------------------------------------------------------------- S9 · "Tapi… kakinya menempel" one foot on the plaster
const FOOT9 = { x: 960, y: 860, s: 34, rot: -6 };
const crackD = 'M 960 372 L 1000 338 L 1030 346 L 1072 300 L 1110 308 L 1160 256 L 1232 236 L 1290 180 M 1072 300 L 1086 246 L 1124 206 M 930 380 L 884 352 L 840 362 L 790 318 L 742 300'
export const S9: React.FC<ShotProps> = ({ t, f }) => {
  const swing = swingAt(f);
  const light = { x: 760 + Math.sin((swing * Math.PI) / 180) * 1000, y: 380 };
  const crack = clamp((t - 12) / 34);
  // the weight: the pads press a little flatter, the palm shifts as the body sways
  const sway = Math.sin(t / 9) * 4;
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.0], [48, 1.1]], easeInOut))}>
      <Plaster id="p9" light={light} />
      {crack > 0 ? (
        <g>
          <path d={crackD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} stroke="#C8BCAA" strokeWidth={9} fill="none" strokeLinejoin="round" opacity={0.35} transform="translate(2 3)" />
          <path d={crackD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} stroke="#0E0B10" strokeWidth={5.5} fill="none" strokeLinejoin="round" />
        </g>
      ) : null}
      <FootMacro x={FOOT9.x + sway} y={FOOT9.y} s={FOOT9.s} rot={FOOT9.rot} id="foot9" shadow={{ x: (FOOT9.x - light.x) * 0.03, y: 16 }} />
      {crack > 0.2
        ? Array.from({ length: 6 }).map((_, i) => {
            const q = clamp((t - 20 - i * 4) / 18);
            return q > 0 && q < 1 ? <circle key={i} cx={930 + rnd(151, i) * 60} cy={330 + q * 500} r={3 + rnd(152, i) * 3} fill="#D8D0C2" opacity={0.8 * (1 - q)} /> : null;
          })
        : null}
    </g>
  );
};

// ---------------------------------------------------------------- S10 · "dengan bulu halus." the hairs drawn on
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  // the middle toe of S9 becomes a line drawing in the same place, then the camera pushes into its pad, where the
  // fine hairs draw on, lamella by lamella from the base up, done on "halus"
  const z = kf(t, [[0, 1.0], [8, 1.0], [30, 1.85]], easeInOut);
  const cx = kf(t, [[0, 960], [8, 960], [30, 925]], easeInOut);
  const cy = kf(t, [[0, 560], [8, 560], [30, 470]], easeInOut);
  const T0 = TOE_MID;
  const lams = lamellaePaths(T0.L, T0.W);
  return (
    <g transform={camT(cx, cy, z)}>
      <rect x={-1500} y={-1500} width={5000} height={5000} fill={SCH.ground} />
      <Schematic t={t} id="sc10" />
      <g transform={`translate(${FOOT9.x} ${FOOT9.y}) scale(${FOOT9.s}) rotate(${FOOT9.rot}) translate(0 -4)`}>
        <defs>
          <linearGradient id="s10fade" gradientUnits="userSpaceOnUse" x1={0} y1={-T0.L * 0.5} x2={0} y2={-T0.L * 0.22}>
            <stop offset="0%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </linearGradient>
          <mask id="s10mask" maskUnits="userSpaceOnUse" x={-20} y={-20} width={40} height={40}>
            <rect x={-20} y={-20} width={40} height={40} fill="url(#s10fade)" />
          </mask>
        </defs>
        <g mask="url(#s10mask)">
          <DrawOn d={toePadPath(T0.L, T0.W)} t={t + 6} dur={8} width={0.2} />
        </g>
        {lams.map((d, i) => (
          <DrawOn key={i} d={d} t={t - 2 - i} dur={6} color={SCH.dim} width={0.11} />
        ))}
        {lams.map((_, i) => {
          const u = i / (lams.length - 1);
          const y = -T0.L * (0.5 + u * 0.4);
          const hw = T0.W * (0.42 + 0.14 * Math.sin(u * Math.PI * 0.9)) * (u > 0.85 ? 0.8 : 1);
          return Array.from({ length: 22 }).map((__, k) => {
            const v = (k + 0.5) / 22;
            const x = -hw + v * hw * 2;
            const yy = y + T0.L * 0.035 - Math.sin(v * Math.PI) * T0.L * 0.048;
            const h = T0.L * (0.03 + rnd(i, k) * 0.012);
            const lean = (v - 0.5) * 0.25 + (rnd(i + 9, k) - 0.5) * 0.12;
            return <DrawOn key={`${i}-${k}`} d={`M ${x} ${yy} q ${lean * 0.4} ${-h * 0.6} ${lean} ${-h}`} t={t - 10 - i * 2 - rnd(i + 3, k) * 3} dur={5} color={SCH.live} width={0.05} />;
          });
        })}
      </g>
    </g>
  );
};
const TOE_MID = { L: 12, W: 6.6 };

// ---------------------------------------------------------------- S11 · "Seberat manusia, empat puluh persen kulitnya harus lengket."
/** The gecko for the diagram: head up, tail curled round, legs out. */
const DIAG = gpose({ tailLen: 0.06, tail: 0, head: 0, fl: { a: -20, b: 60 }, fr: { a: -20, b: 60 }, hl: { a: 20, b: -66 }, hr: { a: 20, b: -66 } });
const diagOutline = geckoOutline(DIAG).outline;
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const FILL0 = 40; // "empat puluh persen" begins
  const FILL1 = 103; // "lengket" ends
  // the beam rocks, then settles level on "manusia": a man and the gecko weigh the same
  const tilt = t < 30 ? kf(t, [[0, -14], [9, 8], [17, -4], [24, 1.5], [30, 0]], easeInOut) : 0;
  const human = 1 - clamp((t - FILL0) / 10);
  const merge = easeInOut(clamp((t - FILL0) / 18)); // the gecko moves to the middle and grows
  const ca = Math.cos((tilt * Math.PI) / 180);
  const sa = Math.sin((tilt * Math.PI) / 180);
  const px = 960 + ca * 280;
  const py = 600 + sa * 280;
  const lx = 960 - ca * 280;
  const ly = 600 - sa * 280;
  const gx = lerp(px, 960, merge);
  const gy = lerp(py - 120, 430, merge);
  const gk = lerp(1.6, 5.2, merge);
  const proj = placed(0, 0, 90, flat(gx, gy, gk));
  const sil = diagOutline.map(proj);
  const ys = sil.map((p) => p.y);
  const yTop = Math.min(...ys);
  const yBot = Math.max(...ys);
  // the fill rises from the tail and hind feet up to two fifths of the body's area (worked out row by row)
  const fillP = clamp((t - FILL0 - 14) / (FILL1 - FILL0 - 14));
  const rows = 160;
  const area: number[] = [];
  let tot = 0;
  for (let i = 0; i < rows; i++) {
    const y = yBot - ((i + 0.5) / rows) * (yBot - yTop);
    const xs: number[] = [];
    for (let k = 0; k < sil.length; k++) {
      const a = sil[k];
      const b = sil[(k + 1) % sil.length];
      if ((a.y - y) * (b.y - y) < 0) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    let w = 0;
    for (let k = 0; k + 1 < xs.length; k += 2) w += xs[k + 1] - xs[k];
    tot += w;
    area.push(tot);
  }
  const target = 0.4 * tot * easeInOut(fillP);
  let finalLevel = yBot;
  for (let i = 0; i < rows; i++) {
    if (area[i] >= 0.4 * tot) {
      finalLevel = yBot - ((i + 1) / rows) * (yBot - yTop);
      break;
    }
  }
  // the body's right edge at that level, so the label sits just beside the fill
  let rightAt = gx;
  for (let k = 0; k < sil.length; k++) {
    const a2 = sil[k];
    const b2 = sil[(k + 1) % sil.length];
    if ((a2.y - finalLevel) * (b2.y - finalLevel) < 0) rightAt = Math.max(rightAt, a2.x + ((finalLevel - a2.y) / (b2.y - a2.y)) * (b2.x - a2.x));
  }
  let level = yBot;
  for (let i = 0; i < rows; i++) {
    if (area[i] >= target) {
      level = yBot - ((i + 1) / rows) * (yBot - yTop);
      break;
    }
  }
  const silD = sil.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  const write = clamp((t - 51) / 12); // written on "persen"
  const hp = 'M 0 -200 m -30 0 a 30 30 0 1 0 60 0 a 30 30 0 1 0 -60 0 M 0 -170 L 0 -62 M 0 -150 L -40 -88 M 0 -150 L 40 -88 M 0 -62 L -30 0 M 0 -62 L 30 0';
  const drawT = clamp(t / 10);
  return (
    <g transform={camT(960, kf(t, [[0, 560], [len, 600]]), kf(t, [[0, 1.0], [60, 1.02], [len, 1.1]], easeInOut))}>
      <rect x={-1500} y={-1500} width={5000} height={5000} fill={SCH.ground} />
      <Schematic t={t} id="sc11" />
      {/* the balance: a post, a beam, two pans */}
      <g opacity={1 - merge * 0.88}>
        <DrawOn d="M 960 900 L 960 600 M 860 900 L 1060 900" t={t} dur={8} width={6} />
        <DrawOn d={`M ${lx} ${ly} L ${px} ${py}`} t={t - 2} dur={8} width={6} />
        <DrawOn d={`M ${lx - 100} ${ly + 54} L ${lx + 100} ${ly + 54} M ${lx} ${ly} L ${lx - 100} ${ly + 54} M ${lx} ${ly} L ${lx + 100} ${ly + 54}`} t={t - 4} dur={8} width={4} color={SCH.dim} />
        <DrawOn d={`M ${px - 100} ${py + 54} L ${px + 100} ${py + 54} M ${px} ${py} L ${px - 100} ${py + 54} M ${px} ${py} L ${px + 100} ${py + 54}`} t={t - 4} dur={8} width={4} color={SCH.dim} />
        <g opacity={human} transform={`translate(${lx} ${ly + 52})`}>
          <DrawOn d={hp} t={t - 6} dur={10} width={6} />
        </g>
      </g>
      <defs>
        <clipPath id="sc11fill">
          <rect x={0} y={level} width={1920} height={2000} />
        </clipPath>
        <clipPath id="sc11sil">
          <path d={silD} />
        </clipPath>
        <pattern id="sc11lam" width={24} height={18} patternUnits="userSpaceOnUse">
          <path d="M 1 15 Q 12 3 23 15" stroke={SCH.live} strokeWidth={3} fill="none" />
        </pattern>
      </defs>
      <g clipPath="url(#sc11sil)">
        <g clipPath="url(#sc11fill)">
          <rect x={0} y={-400} width={1920} height={2000} fill={SCH.live} opacity={0.25 + (fillP >= 1 ? 0.12 * (0.5 + 0.5 * Math.sin(t / 3)) : 0)} />
          <rect x={0} y={-400} width={1920} height={2000} fill="url(#sc11lam)" />
        </g>
      </g>
      <g opacity={drawT}>
        <GeckoLines pose={DIAG} proj={proj} id="gl11" color={SCH.line} width={2} />
      </g>
      {fillP > 0 ? <path d={`M ${960 - 380} ${level} L ${960 + 380} ${level}`} stroke={SCH.glow} strokeWidth={3} strokeDasharray="10 8" strokeDashoffset={-t * 1.5} opacity={fillP < 1 ? 1 : 0.5 + 0.5 * Math.sin(t / 3)} /> : null}
      {write > 0 ? (
        <g>
          <defs>
            <clipPath id="sc11w">
              <rect x={rightAt + 30} y={finalLevel - 160} width={250 * write} height={200} />
            </clipPath>
          </defs>
          <text x={rightAt + 40} y={finalLevel - 18} fontFamily={FONT.hand} fontWeight={700} fontSize={112} fill={SCH.live} clipPath="url(#sc11w)" style={{ filter: `drop-shadow(0 0 14px ${SCH.glow}66)` }}>
            40%
          </text>
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- S12 · "Ini nyata." the eye; the grip slips
export const S12: React.FC<ShotProps> = ({ t, len, f }) => {
  const swing = swingAt(f);
  const z = kf(t, [[0, 1.0], [len, 1.05]]);
  // realising: the pupil snaps narrow, holds 2 frames, settles a touch
  const pupil = kf(t, [[0, 0.42], [3, 0.1], [5, 0.1], [10, 0.16], [len, 0.15]], easeOut);
  // after "nyata" the grip slips: the whole head drops a few pixels with a jolt, and plaster rains past
  const SLIP = 21;
  const drop = t < SLIP ? 0 : 26 * (1 - Math.exp(-(t - SLIP) / 2)) + settle(t - SLIP, 6, 2.4, 3);
  const catchX = -0.35 + Math.sin((swing * Math.PI) / 180) * 2.2;
  return (
    <g transform={camT(960, 520, z)}>
      <g transform={`translate(0 ${drop})`}>
        <rect x={-1500} y={-1500} width={5000} height={5000} fill="#BFB29B" />
        <GeckoEye x={960} y={470} r={300} pupil={pupil} id="e12" catchX={catchX} />
      </g>
      {/* the lamp's light moving across the skin */}
      <ellipse cx={960 + Math.sin((swing * Math.PI) / 180) * 1400} cy={300} rx={700} ry={600} fill="#FFD7A0" opacity={0.16} style={{ mixBlendMode: 'screen' }} />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#07040C" opacity={0.3} />
      {t >= SLIP
        ? Array.from({ length: 16 }).map((_, i) => {
            const p = (t - SLIP - rnd(116, i) * 4) / 14;
            if (p < 0) return null;
            const x0 = 520 + rnd(111, i) * 900;
            const y = -380 + p * p * 1600 + rnd(112, i) * 120;
            const s = 8 + rnd(113, i) * 16;
            return <rect key={i} x={x0} y={y} width={s} height={s * 0.6} fill="#D8D0C2" opacity={0.9} transform={`rotate(${p * 300 * (rnd(115, i) - 0.5)} ${x0} ${y})`} />;
          })
        : null}
    </g>
  );
};

// ---------------------------------------------------------------- S13 · "Jadi ia jatuh." from the side: slow fall, the bulb bursts
export const S13: React.FC<ShotProps> = ({ t, len, f }) => {
  const H = S13_HIT;
  const k = SIDE.k * 1.1; // a little nearer the camera than Pip, so a touch larger
  // slow motion: the last foot lets go, the body drops belly-up very slowly, then speeds back to normal just
  // before the floor; it lands on its back right behind Pip
  const p = t < 3 ? 0 : t < H - 6 ? 0.3 * Math.pow((t - 3) / (H - 9), 1.3) : lerp(0.3, 1, easeIn(clamp((t - (H - 6)) / 6)));
  const top = { x: 850, y: SIDE.ceil + 33 * k };
  const bottom = { x: 835, y: SIDE.floor + 10 };
  const hit = t >= H;
  const bounce = hit ? settle(t - H, 0.06, 1.6, 4) : 0;
  const gx = lerp(top.x, bottom.x, clamp(p));
  const gy = lerp(top.y, bottom.y, clamp(p)) - bounce * 30;
  // the bulb: still swinging, knocked hard as the head passes it, then gone
  const knock = t > 8 ? 34 * Math.exp(-(t - 8) / 18) * Math.sin((t - 8) / 3.6) : 0;
  const swing = swingAt(f) + knock;
  const flail = Math.sin(t / 3.4);
  const sh = hit && t < H + 10 ? { x: Math.sin(t * 2.9) * 24 * (1 - (t - H) / 10), y: Math.cos(t * 3.7) * 17 * (1 - (t - H) / 10) } : { x: 0, y: 0 };
  const catX = hit ? lerp(470, -200, easeIn(clamp((t - H) / 8))) : 470;
  const scale = (170 * k) / 378;
  const chew = hit ? 0 : Math.sin(f / 3.2) * 1.6;
  // on the thump Pip flinches (a small hop of the shoulders) and freezes mid-bite; he does not turn round
  const flinch = hit ? settle(t - H, 1, 1.8, 3) : 0;
  const pip = poseAt(0, [{ f: 0, p: { x: 1130, y: SIDE.floor - 140 * scale - Math.max(0, flinch) * 10, scale, yaw: 0.86, facing: 1, look: hit ? 0.3 : 0.7, headTilt: -3 + chew - (hit ? 4 : 0), squash: hit ? -0.03 * Math.max(0, flinch) : 0, armR: { a: hit ? 44 : 38, b: hit ? 100 : 92 }, armL: { a: hit ? 16 : 8, b: -10 } } }]);
  const pipFace = hit ? { expr: 'shock' as const, blink: 0 } : { blink: life(t, 4).blink };
  const r = (swing * Math.PI) / 180;
  return (
    <g transform={camT(960 + sh.x, 560 + sh.y, kf(t, [[0, 0.98], [len, 1.02]]))}>
      <SideKitchen t={t} id="sk13" swing={swing} bulbOn={hit ? 0 : 1} burst={hit ? 1 : 0}
        front={<CatUp x={catX} y={SIDE.floor} s={1.05} f={t * 2} up={hit ? 0.2 : 0.6} run={hit ? Math.sin(t) : 0} />}>
        {/* plaster and dust drifting down with it */}
        {Array.from({ length: 16 }).map((_, i) => {
          const d = clamp((t * (0.45 + rnd(121, i) * 0.6)) / len);
          return <rect key={i} x={560 + rnd(122, i) * 600} y={SIDE.ceil + 10 + d * 700} width={6 + rnd(123, i) * 9} height={4 + rnd(124, i) * 5} fill="#9E9484" opacity={0.8 * (1 - d * 0.5)} />;
        })}
        {hit && t < H + 16
          ? Array.from({ length: 14 }).map((_, i) => {
              const q = (t - H) / 16;
              const a = Math.PI + (i / 13) * Math.PI;
              return <circle key={i} cx={gx + Math.cos(a) * (200 + q * 300)} cy={SIDE.floor + Math.sin(a) * (10 + q * 80)} r={11 * (1 - q)} fill="#8E8678" opacity={0.6 * (1 - q)} />;
            })
          : null}
        <PipWithCookie pose={{ ...pip, ...pipFace }} bite={0.6} />
        {hit && t < H + 16
          ? Array.from({ length: 14 }).map((_, i) => {
              const q = (t - H) / 16;
              const a = Math.PI + (i / 13) * Math.PI;
              return <circle key={i} cx={gx + Math.cos(a) * (200 + q * 300)} cy={SIDE.floor + Math.sin(a) * (10 + q * 80)} r={11 * (1 - q)} fill="#8E8678" opacity={0.6 * (1 - q)} />;
            })
          : null}
        <PipWithCookie pose={{ ...pip, ...pipFace }} bite={0.6} />
        <GeckoSide
          pose={gside({ tailLen: 0.06, pupil: 0.12, jaw: hit ? 0 : 0.25, legs: [{ a: 40 + flail * 16, b: -40 }, { a: 18 - flail * 12, b: -30 }, { a: -40 - flail * 12, b: 50 }, { a: -16 + flail * 10, b: 40 }], arch: hit ? 0 : 10 })}
          x={gx}
          y={gy}
          k={k}
          flip={-1}
          face={-1}
          rot={lerp(0, -5, p)}
          id="g13"
          rim={hit ? 'rimFridge' : 'rimBulbL'}
        />
      </SideKitchen>
      {hit && t < H + 3 ? <Glow x={SIDE.bulbX + Math.sin(r) * SIDE.cord} y={SIDE.ceil + Math.cos(r) * SIDE.cord} r={320} o={1 - (t - H) / 3} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- S14 · "…di belakangmu." only the fridge; then black
const S14_CK = 25; // the first "ck" of the call (just after "belakangmu")
const S14_BLACK = 40; // hard cut to black just after the last "ck"
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  if (t >= S14_BLACK) return <rect x={-1500} y={-1500} width={5000} height={5000} fill="#000" />;
  const z = kf(t, [[0, 3.0], [S14_BLACK, 3.22]], easeInOut);
  const x = 920;
  const y = 650;
  // frozen mid-bite since the crash: not a muscle, except the eyes, which slide left on the first "ck"
  const look = kf(t, [[S14_CK, 0.45], [S14_CK + 4, -1.8]], easeOut);
  const yaw = kf(t, [[S14_CK + 1, 0.45], [S14_CK + 6, 0.12]], easeOut);
  const pose = poseAt(0, [{ f: 0, p: { x, y, scale: 1, yaw, look, headTilt: -5, armR: { a: 62, b: 100 }, armL: { a: 14, b: -10 } } }]);
  // behind him, the head rises out of the dark and stops at his shoulder, its snout hidden behind his hood
  const rise = kf(t, [[0, 0], [20, 1]], easeInOut);
  const emerge = kf(t, [[0, 0], [16, 1]], easeInOut);
  const hand = toWorld(pose, joints(pose).armR.end);
  return (
    <g transform={camT(x - 30, y - 160, z)}>
      <NightDefs />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#07060A" />
      {/* the open fridge just off the right: its cold light */}
      <rect x={1092} y={-200} width={400} height={1400} fill="#B4C6E2" opacity={0.8} />
      <Glow x={1100} y={460} r={460} kind="cool" o={0.6} />
      <g opacity={emerge}>
        <GeckoSide pose={gside({ pupil: 0.1, headPitch: 6 })} x={462} y={lerp(570, 470, rise)} k={5.4} face={1} only="head" id="g14" dark={0.86} rim="rimFridgeK" />
      </g>
      <Hero look={HERO} pose={{ ...pose, expr: 'shock', blink: 0 }} rimId="rimFridge" shadow={0} />
      <Cookie x={hand.x + 6} y={hand.y + 4} s={0.55} rot={-12} bite={0.6} seed={14} />
    </g>
  );
};

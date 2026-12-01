import React from 'react';
import {
  Hero, LOOKS, poseAt, faceAt, kf, easeOut, easeIn, easeInOut, backOut, camT, Study, Desk, Foreground, ShotProps,
  Mug, Cookie, AlarmClock, joints, toWorld, reachAngle, clamp, rnd,
} from '../../engine';

// "Beku" (freeze-time), 9:16. The power's grammar: the word "Beku!", a cyan glint in the eyes, and the world turning
// grey-blue and still (dust, coffee, crumbs hang in the air) while the hero stays in colour. Every shot is a pure
// function of its own clock t.
const HERO = LOOKS.pipHood;
const SIS = LOOKS.sis;
const CYAN = '#8FF0FF';
const FROZE_T = 300; // the set's clock is held here once time stops, so its dust and sways stop with it

// A breath and a blink every ~2.3 s, so no living pose goes dead.
const life = (t: number, seed: number) => ({
  y: Math.sin((t + seed) / 9) * 3,
  blink: (t + seed * 7) % 70 < 3 ? 1 : 0,
});

// The frozen world: desaturated, cooled, a touch darker. Drawn on a group with a full-frame user-space region.
const FreezeFilter: React.FC<{ id: string; amt?: number }> = ({ id, amt = 1 }) => {
  const a = clamp(amt, 0, 1);
  const m = (frozen: number, normal: number) => normal + (frozen - normal) * a;
  const v = [
    m(0.22, 1), m(0.3, 0), m(0.08, 0), 0, m(0.0, 0),
    m(0.2, 0), m(0.36, 1), m(0.1, 0), 0, m(0.03, 0),
    m(0.24, 0), m(0.38, 0), m(0.34, 1), 0, m(0.09, 0),
    0, 0, 0, 1, 0,
  ].join(' ');
  return (
    <defs>
      <filter id={id} filterUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}>
        <feColorMatrix type="matrix" values={v} />
      </filter>
    </defs>
  );
};

// Coffee in the air: a sheet of liquid leaving the mug and drops, frozen (or falling before the freeze).
const Splash: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M -6 -40 Q ${30 * k} ${-70 * k} ${60 * k} ${-46 * k} Q ${40 * k} ${-36 * k} 8 -30 Z`} fill="#6B4026" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <ellipse key={i} cx={(20 + rnd(4, i) * 80) * k} cy={(-30 - rnd(5, i) * 70) * k} rx={4 + rnd(6, i) * 6} ry={3 + rnd(7, i) * 4} fill="#7A4A2C" />
    ))}
  </g>
);

const Crumbs: React.FC<{ x: number; y: number; n?: number; spread?: number }> = ({ x, y, n = 8, spread = 40 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <circle key={i} cx={x + (rnd(11, i) - 0.5) * spread * 2} cy={y + (rnd(12, i) - 0.3) * spread} r={2.5 + rnd(13, i) * 3} fill="#C98A4B" />
    ))}
  </g>
);

// Layout of the study (world units): desk 640-1200 at y 700; hero behind it; sister to the right of the desk.
const DESK = { x0: 640, x1: 1200, y: 700 };
const MUG_FROZEN = { x: 1232, y: 742, rot: 58 };
const SIS_POSE = { x: 1352, y: 760, scale: 0.72, yaw: -0.35, look: -0.2, headTilt: -4, armR: { a: 150, b: 40 }, armL: { a: 20, b: -10 }, legL: { a: 8, b: 0 }, legR: { a: -6, b: 0 } };
const SIS_COOKIE = { x: 1306, y: 632 };

const FrozenSis: React.FC<{ extra?: object; cookie?: boolean; crumbs?: boolean }> = ({ extra = {}, cookie = true, crumbs = true }) => (
  <g>
    <Hero look={SIS} pose={{ ...poseAt(0, [{ f: 0, p: SIS_POSE }]), expr: 'neutral', blink: 0, ...extra }} rimId="rimR" />
    {cookie ? <Cookie x={SIS_COOKIE.x} y={SIS_COOKIE.y} s={0.55} rot={-20} bite={0.3} seed={21} /> : null}
    {crumbs ? <Crumbs x={SIS_COOKIE.x - 6} y={SIS_COOKIE.y + 12} n={7} spread={26} /> : null}
  </g>
);

// S1 (cold open): the mug is already tipping off the desk edge; the hero lunges, too late.
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const tip = kf(t, [[0, 18], [12, 34], [22, 70]], easeIn);
  const fall = kf(t, [[14, 0], [len + 14, 1]], easeIn);
  const mx = 1186 + fall * 46;
  const my = DESK.y + fall * 42;
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 712, yaw: 0.5, look: 0.8, tilt: 0, armR: { a: 20, b: -10 }, armL: { a: 10, b: -6 } } },
    { f: 4, p: { tilt: -4, armR: { a: 12, b: -16 } } },
    { f: 16, p: { tilt: 10, armR: { a: 78, b: -8 }, armL: { a: 30, b: -20 } }, ease: easeOut },
    { f: 22, p: { tilt: 8, armR: { a: 72, b: -12 } } },
  ]);
  const l = life(t, 3);
  return (
    <g transform={camT(1070, 610, kf(t, [[0, 2.0], [len, 2.12]]))}>
      <Study t={t + 40} id="s1" />
      <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'worried'], [9, 'shock']]) }} shadow={0} rimId="rimR" />
      <Desk x0={DESK.x0} x1={DESK.x1} y={DESK.y} lamp={false} />
      <Mug x={mx} y={my} rot={tip + fall * 30} steam={0} f={t} />
      {fall > 0.05 ? <Splash x={mx} y={my - 10} k={0.4 + fall * 0.5} /> : null}
      <Foreground blur={10}>
        <path d="M 760 1200 Q 780 1000 880 960 L 600 960 L 560 1200 Z" fill="#140F1A" />
      </Foreground>
    </g>
  );
};

// S2 "Beku!": close on the face; the hand comes up, the eyes light cyan, and behind him the room goes still and grey.
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const FZ = 16; // the frame the world stops (fx flash lands here)
  const frozen = t >= FZ;
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 712, yaw: 0.35, look: 0.7, headTilt: 4, armL: { a: 20, b: -10 } } },
    { f: 4, p: { headTilt: -2, armL: { a: 12, b: -20 } } },
    { f: 10, p: { headTilt: -6, armL: { a: 150, b: 30 } }, ease: easeOut },
    { f: 14, p: { armL: { a: 142, b: 24 } } },
  ]);
  return (
    <g transform={camT(985, 520, kf(t, [[0, 3.4], [FZ, 3.7], [len, 3.8]], easeOut))}>
      <FreezeFilter id="fz2" amt={frozen ? 1 : 0} />
      <g filter="url(#fz2)">
        <Study t={frozen ? FROZE_T : FROZE_T - FZ + t} id="s2" />
      </g>
      <Hero look={HERO} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [9, 'cool']]), glint: frozen ? 1 : 0, glintColor: CYAN }} shadow={0} rimId="rimR" />
    </g>
  );
};

// S3: the frozen room, wide. Mug and coffee hang in the air, the sister is stuck mid-bite with crumbs floating;
// only the hero (in colour) moves, stepping out and looking round in wonder.
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 960], [8, 952], [30, 1060], [len, 1080]], easeInOut);
  const pose = poseAt(t, [
    { f: 0, p: { yaw: 0.2, look: 0.4, armL: { a: 30, b: -10 }, armR: { a: 30, b: -10 } } },
    { f: 18, p: { yaw: 0.6, look: 0.8, armL: { a: 52, b: -18 }, armR: { a: 48, b: -14 } }, ease: easeOut },
    { f: 40, p: { yaw: 0.4, look: 0.3, headTilt: 6 } },
  ]);
  const l = life(t, 9);
  return (
    <g transform={camT(1120, 560, kf(t, [[0, 1.8], [len, 1.92]]))}>
      <FreezeFilter id="fz3" />
      <g filter="url(#fz3)">
        <Study t={FROZE_T} id="s3" veil={0.3} />
        <Desk x0={DESK.x0} x1={DESK.x1} y={DESK.y} lamp={false} />
        <FrozenSis />
        <Mug x={MUG_FROZEN.x} y={MUG_FROZEN.y} rot={MUG_FROZEN.rot} steam={0} f={0} />
        <Splash x={MUG_FROZEN.x} y={MUG_FROZEN.y - 10} k={0.9} />
      </g>
      <Hero look={HERO} pose={{ ...pose, x, y: 712 + l.y, ...faceAt(t, [[0, 'cool'], [22, 'happy']]), blink: l.blink, glint: 1, glintColor: CYAN }} shadow={0} rimId="rimR" />
      <g filter="url(#fz3)">
        <Desk x0={DESK.x0} x1={DESK.x1} y={DESK.y} lamp={false} />
      </g>
    </g>
  );
};

// S4 "Lima detik saja": insert on the desk clock, the power's timer: 5, then 4.
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const n = t < 34 ? 5 : 4;
  return (
    <g transform={camT(760, 640, kf(t, [[0, 3.6], [len, 3.85]]))}>
      <FreezeFilter id="fz4" />
      <g filter="url(#fz4)">
        <Study t={FROZE_T} id="s4" />
        <Desk x0={DESK.x0} x1={DESK.x1} y={DESK.y} lamp={false} laptop={false} />
      </g>
      <AlarmClock x={760} y={700} s={0.9} text={(t % 30) < 15 ? `0:0${n}` : `0 0${n}`} on={1} />
      <circle cx={760} cy={650} r={140} fill={CYAN} opacity={0.06 + 0.04 * Math.max(0, 1 - ((t % 30) / 10))} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

// S5 "Mug selamat": he plucks the hanging mug out of the air and sets it upright on the desk.
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const base = { x: 1130, y: 712, yaw: 0.55, look: 0.6, tilt: 0 };
  const grabF = 21;
  const p0 = poseAt(0, [{ f: 0, p: base }]);
  const aim = reachAngle(p0, MUG_FROZEN);
  const pose = poseAt(t, [
    { f: 0, p: { ...base, armR: { a: 20, b: -10 } } },
    { f: 8, p: { armR: { a: 12, b: -18 } } },
    { f: grabF, p: { tilt: 6, armR: { a: aim, b: -4 } }, ease: easeOut },
    { f: 27, p: { tilt: 2, armR: { a: aim - 10, b: -30 } } },
    { f: 32, p: { tilt: 0, armR: { a: aim - 16, b: -40 } }, ease: backOut },
  ]);
  const hand = toWorld(pose, joints(pose).armR.end);
  const held = t >= grabF;
  const placed = t >= 32;
  const sx = kf(t, [[27, hand.x], [32, 1176]], easeOut), sy = kf(t, [[27, hand.y + 26], [32, DESK.y]], easeOut);
  const mug = !held ? MUG_FROZEN : t < 27 ? { x: hand.x, y: hand.y + 26, rot: kf(t, [[grabF, MUG_FROZEN.rot], [27, 0]], easeOut) } : { x: sx, y: sy, rot: 0 };
  const l = life(t, 13);
  return (
    <g transform={camT(1160, 600, kf(t, [[0, 2.7], [len, 2.85]]))}>
      <FreezeFilter id="fz5" />
      <g filter="url(#fz5)">
        <Study t={FROZE_T} id="s5" />
        <Desk x0={DESK.x0} x1={DESK.x1} y={DESK.y} lamp={false} />
        {!held ? <Splash x={MUG_FROZEN.x} y={MUG_FROZEN.y - 10} k={0.9} /> : <Splash x={MUG_FROZEN.x + 4} y={MUG_FROZEN.y - 2} k={0.75} />}
      </g>
      <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'happy'], [33, 'smug']]), glint: 1, glintColor: CYAN }} shadow={0} rimId="rimR" />
      <Mug x={mug.x} y={mug.y} rot={mug.rot} steam={0} f={0} />
    </g>
  );
};

// S6 "Kue adikmu?": two-shot. The sister is frozen mid-bite; he leans in and lifts the cookie out of her hand.
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const base = { x: 1196, y: 712, yaw: 0.6, look: 0.7 };
  const p0 = poseAt(0, [{ f: 0, p: base }]);
  const aim = reachAngle(p0, SIS_COOKIE);
  const grabF = 19;
  const pose = poseAt(t, [
    { f: 0, p: { ...base, tilt: 0, armR: { a: 24, b: -10 } } },
    { f: 9, p: { tilt: -3, armR: { a: 16, b: -16 } } },
    { f: grabF, p: { tilt: 8, armR: { a: aim, b: -2 } }, ease: easeOut },
    { f: 31, p: { tilt: 2, armR: { a: aim - 30, b: -60 } }, ease: easeInOut },
  ]);
  const hand = toWorld(pose, joints(pose).armR.end);
  const held = t >= grabF;
  const l = life(t, 17);
  return (
    <g transform={camT(1270, 600, kf(t, [[0, 2.5], [len, 2.62]]))}>
      <FreezeFilter id="fz6" />
      <g filter="url(#fz6)">
        <Study t={FROZE_T} id="s6" />
        <Desk x0={DESK.x0} x1={DESK.x1} y={DESK.y} lamp={false} />
        <FrozenSis cookie={!held} />
      </g>
      <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'smug']]), glint: 1, glintColor: CYAN }} shadow={0} rimId="rimR" />
      {held ? <Cookie x={hand.x} y={hand.y - 4} s={0.55} rot={-20} bite={0.3} seed={22} /> : null}
      <Foreground blur={10}>
        <path d="M 1480 1100 Q 1500 900 1560 860 L 1700 860 L 1700 1100 Z" fill="#140F1A" />
      </Foreground>
    </g>
  );
};

// S7 "Sekarang milikmu": close, he takes a smug bite; crumbs leave the cookie and stop dead in the air.
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 1196, y: 712, yaw: 0.25, look: 0.2, headTilt: 0 } },
    { f: 8, p: { headTilt: 8 }, ease: easeOut },
    { f: 16, p: { headTilt: -4, look: -0.2 } },
  ]);
  const bite = t < 28 ? 0.3 : 0.65;
  const cy = kf(t, [[0, 560], [22, 520], [27, 530], [len, 540]], easeOut);
  const l = life(t, 21);
  return (
    <g transform={camT(1205, 480, kf(t, [[0, 4.2], [len, 4.4]]))}>
      <FreezeFilter id="fz7" />
      <g filter="url(#fz7)">
        <Study t={FROZE_T} id="s7" />
      </g>
      <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, ...faceAt(t, [[0, 'smug'], [28, 'happy']]), glint: 1, glintColor: CYAN }} shadow={0} rimId="rimR" />
      {/* the arm drawn after the head so the hand can reach the mouth (rig trap) */}
      <path d={`M 1168 720 Q 1186 650 ${1222} ${cy + 22}`} stroke="#14121C" strokeWidth={42} fill="none" strokeLinecap="round" />
      <path d={`M 1168 720 Q 1186 650 ${1222} ${cy + 22}`} stroke="#2A2733" strokeWidth={32} fill="none" strokeLinecap="round" />
      <circle cx={1226} cy={cy + 20} r={16} fill="#F2E6D8" stroke="#14121C" strokeWidth={5} />
      <Cookie x={1238} y={cy} s={0.55} rot={-10} bite={bite} seed={23} />
      {t >= 27 ? <Crumbs x={1250} y={cy + 14} n={6} spread={22} /> : null}
    </g>
  );
};

// S8 "Tapi... kenapa adikmu berkedip?": extreme close on the frozen sister. On "berkedip" she blinks, the colour floods
// back into her alone, her eyes light cyan and slide toward him. Cut back to it at the end: she smiles.
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const D = 13; // the narration's pause before "kenapa": every beat below shifts with it
  const BL = 38 + D; // her blink (lands on "berkedip")
  const W = 55 + D; // she wakes just after the word: colour, cyan eyes (the drone hit is cued here)
  const awake = t >= W;
  const blink = t >= BL && t < BL + 4 ? 1 : 0;
  const look = awake ? kf(t, [[W, -0.1], [W + 10, -0.9]], easeOut) : -0.2;
  const face = t > 74 + D ? 'smug' : 'neutral';
  const breath = awake ? Math.sin(t / 9) * 3 : 0;
  const sis = { ...SIS_POSE, y: SIS_POSE.y + breath, look, blink: blink || (t > 90 + D && t < 93 + D ? 1 : 0), expr: face as any, headTilt: kf(t, [[W, -4], [W + 14, -10]], easeOut) + (awake ? Math.sin(t / 14) * 2 : 0), glint: awake ? 1 : 0, glintColor: CYAN };
  return (
    <g transform={camT(1338, 640, kf(t, [[0, 4.6], [len, 5.1]]))}>
      <FreezeFilter id="fz8" />
      <g filter="url(#fz8)">
        <Study t={FROZE_T} id="s8" />
        {!awake ? <FrozenSis cookie={false} crumbs={false} extra={{ look: -0.2, blink }} /> : null}
      </g>
      {awake ? <Hero look={SIS} pose={{ ...poseAt(0, [{ f: 0, p: SIS_POSE }]), ...sis }} rimId="rimR" /> : null}
    </g>
  );
};

// S9: the take. Close on him: shock, and the cookie he lets go hangs in the air under his hand.
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 1196, y: 712, yaw: 0.35, look: 0.9, headTilt: -2 } },
    { f: 3, p: { y: 718 } },
    { f: 8, p: { y: 704, headTilt: -8 }, ease: easeOut },
    { f: 14, p: { y: 708 } },
  ]);
  return (
    <g transform={camT(1200, 500, kf(t, [[0, 3.2], [10, 4.0], [len, 4.1]], easeOut))}>
      <FreezeFilter id="fz9" />
      <g filter="url(#fz9)">
        <Study t={FROZE_T} id="s9" />
      </g>
      <Hero look={HERO} pose={{ ...pose, y: pose.y + Math.sin(t / 4) * 2.5, headTilt: (pose.headTilt || 0) + Math.sin(t / 7) * 1.5, ...faceAt(t, [[0, 'happy'], [3, 'shock']]), glint: 1, glintColor: CYAN }} shadow={0} rimId="rimR" />
      <Cookie x={1250} y={kf(t, [[0, 560], [6, 600]], easeOut)} s={0.55} rot={kf(t, [[0, -10], [6, 25]], easeOut)} bite={0.65} seed={24} />
    </g>
  );
};

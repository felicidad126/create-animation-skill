import React from 'react';
import {
  Hero, LOOKS, poseAt, faceAt, kf, easeOut, easeIn, easeInOut, backOut, camT, ShotProps, clamp, lerp, rnd, settle,
  Schematic, SCH, DrawOn, Foreground, WallTexture, FONT, Pose, joints, toWorld, shake,
} from '../../engine';
import { Cicak, CicakPose, CICAK_PER_STICK, footAt, bodyAt, Tail, flatProj, PAL } from './cicak';
import { Dapur, ROOM, HERO_AT, ABOVE, ceilProj, p3, BACK, DEPTH, FRIDGE, fridgeGlow, EYE } from './dapur';
import { Headline, cueIn, cueEndIn } from './hud';

// "Cicak sebesar komodo" (v2), 9:16. Every shot is a pure function of its own clock t; cues inside a shot come from
// the voice's word times (cueIn), so a new narration re-times the actions with it. The headline (hud.tsx) is drawn
// last in every shot, in screen space.
const HERO = LOOKS.pipHood;
const life = (t: number, seed: number) => ({ y: Math.sin((t + seed) / 9) * 3, blink: (t + seed * 7) % 70 < 3 ? 1 : 0 });
const COLD = '#BFE6FF';

const Defs: React.FC = () => (
  <defs>
    <filter id="ckShadow" filterUnits="userSpaceOnUse" x={-2000} y={-2000} width={6000} height={6000}>
      <feColorMatrix type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.02  0 0 0 0 0.05  0 0 0 0.6 0" />
      <feGaussianBlur stdDeviation={10} />
    </filter>
    <radialGradient id="coldPool">
      <stop offset="0%" stopColor={COLD} stopOpacity={0.5} />
      <stop offset="100%" stopColor={COLD} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="darkPool">
      <stop offset="0%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.75} />
    </radialGradient>
    <linearGradient id="fromBelow" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stopColor={COLD} stopOpacity={0.28} />
      <stop offset="100%" stopColor={COLD} stopOpacity={0} />
    </linearGradient>
  </defs>
);

// ---------------------------------------------------------------- shared staging
const STICK_BACK = HERO_AT.scale / ROOM.s(0.3); // the stick figure's scale at the back wall
const BIG = CICAK_PER_STICK * STICK_BACK * 1.06; // ~3 m snout to tail, in back-wall units
const CEIL_POSE: CicakPose = { x: ABOVE.X + 40, y: ABOVE.Z + 118, rot: 172, scale: BIG, side: 'belly', bend: 16, tailBend: -62, spread: 0.95 };
/** The stick figure at the fridge, reaching in (the hook's pose; the loop returns to it). */
const AT_FRIDGE: Partial<Pose> = { ...HERO_AT, yaw: 0.62, look: 0.7, headTilt: 4, armR: { a: 64, b: -14 }, armL: { a: 14, b: -8 } };
/** Where the cicak lands on the floor: behind him (he faces the fridge, screen-right), head toward his back. */
const FLOOR_POSE: CicakPose = { x: ABOVE.X - 215, y: ABOVE.Z - 10, rot: -6, scale: BIG, side: 'back', bend: -12, tailBend: 64, spread: 0.9 };
/** The same stance seen from standing eye level (the shots with action on the floor). */
const AT_FRIDGE_EYE: Partial<Pose> = { ...AT_FRIDGE, ...EYE.HERO_AT };

/** Plaster dust trickling down from points (world coordinates), falling with gravity. */
const PlasterDust: React.FC<{ t: number; from: { x: number; y: number }[]; seed: number; n?: number; fall?: number; size?: number; o?: number }> = ({ t, from, seed, n = 14, fall = 1, size = 1, o = 0.75 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const src = from[i % from.length];
      const per = 22 + rnd(seed, i) * 18;
      const ph = (((t + rnd(seed + 1, i) * per) % per) + per) % per;
      const y = src.y + 0.8 * ph * ph * fall;
      const x = src.x + (rnd(seed + 2, i) - 0.5) * 40 * size + Math.sin(ph / 4 + i) * 4;
      return <rect key={i} x={x} y={y} width={(3 + rnd(seed + 3, i) * 4) * size} height={(3 + rnd(seed + 4, i) * 3) * size} fill="#C9C4BA" opacity={o * (1 - ph / per)} />;
    })}
  </g>
);

/** Cracks racing out from a point: `p` 0..1 is how far they have run. */
const Cracks: React.FC<{ x: number; y: number; p: number; len: number; seed: number; n?: number; w?: number }> = ({ x, y, p, len, seed, n = 7, w = 5 }) => {
  if (p <= 0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a0 = (i / n) * Math.PI * 2 + rnd(seed, i) * 0.6;
        const L = len * (0.6 + rnd(seed + 1, i) * 0.6) * p;
        const pts: string[] = [`${x},${y}`];
        let cx = x;
        let cy = y;
        let a = a0;
        const segs = 7;
        for (let k = 1; k <= segs; k++) {
          a += (rnd(seed + 2 + k, i) - 0.5) * 0.9;
          cx += (Math.cos(a) * L) / segs;
          cy += (Math.sin(a) * L) / segs;
          pts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
        }
        const bx = x + Math.cos(a0) * L * 0.5;
        const by = y + Math.sin(a0) * L * 0.5;
        const ba = a0 + (rnd(seed + 9, i) > 0.5 ? 0.8 : -0.8);
        return (
          <g key={i}>
            <polyline points={pts.join(' ')} fill="none" stroke="#0E0F14" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={pts.join(' ')} fill="none" stroke="#5E6270" strokeWidth={w * 0.3} strokeLinejoin="round" transform="translate(1.5 1.5)" opacity={0.6} />
            {p > 0.5 ? <path d={`M ${bx} ${by} l ${Math.cos(ba) * L * 0.3} ${Math.sin(ba) * L * 0.3}`} stroke="#0E0F14" strokeWidth={w * 0.7} strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** A plaster ceiling seen straight up (flat), lit from below by the fridge. */
const CeilingFlat: React.FC<{ id: string; light?: number }> = ({ id, light = 1 }) => (
  <g>
    <rect x={-600} y={-900} width={3200} height={3000} fill="#2C3242" />
    <WallTexture rect={[-600, -900, 3200, 3000]} />
    <path d="M -600 1180 L 2600 760" stroke="#20242F" strokeWidth={5} opacity={0.8} />
    <path d="M 300 -900 L 1500 2100" stroke="#20242F" strokeWidth={4} opacity={0.5} />
    <rect x={-600} y={-900} width={3200} height={3000} fill="url(#fromBelow)" opacity={light} />
    <circle cx={960} cy={1500} r={1100} fill="url(#coldPool)" opacity={0.5 * light} />
    <circle cx={960} cy={540} r={1300} fill={`url(#darkPool)`} opacity={0.6} />
    <g id={id} />
  </g>
);

const ShotWrap: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => (
  <g>
    <Defs />
    {children}
    <Headline f={f} />
  </g>
);

// ---------------------------------------------------------------- S1: the hook
const s1Pose = (t: number, len: number): CicakPose => ({
  ...CEIL_POSE,
  x: CEIL_POSE.x + kf(t, [[0, 34], [18, 0]], easeOut), // it creeps forward a half step
  y: CEIL_POSE.y + kf(t, [[0, -10], [18, 0]], easeOut),
  headTurn: kf(t, [[0, -14], [12, -64], [17, -54], [len, -58]], easeOut) + Math.sin(t / 6) * 3,
  pupil: kf(t, [[8, 0.1], [20, 0.7]]),
  blink: t >= 27 && t < 30 ? 1 : 0,
  bend: 16 + Math.sin(t / 7) * 8,
  tailBend: kf(t, [[0, -70], [len, -44]]),
  tailWave: 32,
  tailPhase: t / 11,
  walk: kf(t, [[0, 0], [18, 0.5]], easeOut), // a half step: every leg moves
  stride: 28,
  peel: [0, kf(t, [[0, 0.7], [7, 1], [13, 0]], easeInOut), 0, 0],
});
export const S1: React.FC<ShotProps> = ({ t, len, f }) => {
  const p = s1Pose(t, len);
  const feet = [0, 1, 2, 3].map((i) => footAt(p, i as 0 | 1 | 2 | 3, ceilProj));
  const pose = poseAt(t, [
    { f: 0, p: AT_FRIDGE },
    { f: 10, p: { armR: { a: 74, b: -6 }, headTilt: 7 } },
    { f: 26, p: { armR: { a: 56, b: -24 }, headTilt: 4 } },
  ]);
  const l = life(t, 3);
  return (
    <ShotWrap f={f}>
      <g transform={camT(960 + Math.sin(t / 20) * 6, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
        <Dapur t={t + 60} id="d1" />
        <g filter="url(#ckShadow)" opacity={0.85}>
          <Cicak id="c1s" p={{ ...p, x: p.x - 90, y: p.y + 40, scale: p.scale * 1.3 }} proj={ceilProj} />
        </g>
        <g style={{ filter: 'brightness(0.82) saturate(0.9)' }}>
          <Cicak id="c1" p={p} proj={ceilProj} light={0.6} />
        </g>
        <PlasterDust t={t + 7} from={feet} seed={3} n={22} size={1.5} />
        <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, expr: 'neutral', blink: l.blink }} shadow={0} rimId="rimBlue" />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S2: its head turns to us
export const S2: React.FC<ShotProps> = ({ t, len, f }) => {
  const kom = cueIn('S2', 'komodo');
  const p: CicakPose = {
    x: 1180, y: 330, rot: 118, scale: 2.5, side: 'belly', bend: 10, spread: 0.95,
    headTurn: kf(t, [[0, 18], [10, -16], [15, -10], [len, -12]], easeOut),
    pupil: kf(t, [[kom - 2, 0.15], [kom + 4, 0.95]], easeOut),
    blink: t >= 4 && t < 7 ? 1 : 0,
  };
  const feet = [0, 1].map((i) => footAt(p, i as 0 | 1));
  return (
    <ShotWrap f={f}>
      <g transform={camT(980, 600, kf(t, [[0, 1.0], [len, 1.08]]))}>
        <CeilingFlat id="cf2" />
        <g filter="url(#ckShadow)" opacity={0.7}>
          <Cicak id="c2s" p={{ ...p, x: p.x - 40, y: p.y - 30, scale: p.scale * 1.04 }} />
        </g>
        <g style={{ filter: 'brightness(0.9)' }}>
          <Cicak id="c2" p={p} light={1} />
        </g>
        <PlasterDust t={t} from={feet} seed={7} n={14} size={1.6} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S3: the crack under a toe
const s3Pose = (t: number): CicakPose => {
  const base: CicakPose = { x: 0, y: 0, rot: 200, scale: 5.2, side: 'belly', spread: 0.95 + Math.sin(t / 5) * 0.08, headTurn: 0, walk: 0.05 * Math.sin(t / 4) };
  const ft = footAt(base, 0);
  return { ...base, x: 900 - ft.x, y: 700 - ft.y };
};
export const S3: React.FC<ShotProps> = ({ t, len, f }) => {
  const j = cueEndIn('S3', 'jatuh') + 1;
  const crack = kf(t, [[0, 0.1], [j - 8, 0.32], [j, 0.95], [j + 6, 1]], easeOut);
  const p = s3Pose(t);
  const ft = footAt(p, 0);
  const sh = t >= j && t < j + 8 ? { x: Math.sin(t * 2.9) * 8 * (1 - (t - j) / 8), y: Math.cos(t * 3.7) * 6 * (1 - (t - j) / 8) } : { x: 0, y: 0 };
  return (
    <ShotWrap f={f}>
      <g transform={`translate(${sh.x} ${sh.y}) ${camT(940, 640, kf(t, [[0, 1.0], [len, 1.15]]))}`}>
        <CeilingFlat id="cf3" />
        <Cracks x={ft.x} y={ft.y} p={crack} len={760} seed={11} n={8} w={7} />
        <g style={{ filter: 'brightness(0.92)' }}>
          <Cicak id="c3" p={p} light={1} />
        </g>
        <PlasterDust t={t} from={[{ x: ft.x - 200, y: ft.y + 80 }, { x: ft.x + 160, y: ft.y + 120 }, { x: ft.x, y: ft.y + 220 }]} seed={13} n={t > j ? 30 : 16} size={2.2} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S4: him, oblivious; a flake drops past
export const S4: React.FC<ShotProps> = ({ t, len, f }) => {
  const b = cueIn('S4', 'buruknya');
  const pose = poseAt(t, [
    { f: 0, p: { ...AT_FRIDGE, armR: { a: 70, b: -10 } } },
    { f: 10, p: { armR: { a: 76, b: -4 }, headTilt: 8, look: 0.9 } },
    { f: 22, p: { armR: { a: 66, b: -14 }, headTilt: 5 } },
  ]);
  const l = life(t, 5);
  const head = { x: pose.x - 4, y: pose.y - 176 * pose.scale };
  // the flake falls from the ceiling and bounces off his hood
  const land = b + 3;
  const fy = t < land ? kf(t, [[0, 420], [land, head.y - 66]], easeIn) : head.y - 66 - Math.max(0, Math.sin(((t - land) / 10) * Math.PI)) * 24 + (t - land > 10 ? (t - land - 10) * 14 : 0);
  const fx = head.x + 30 + (t > land ? (t - land) * 3.4 : Math.sin(t / 3) * 6);
  const p = { ...CEIL_POSE, headTurn: -56, tailWave: 8, tailPhase: t / 40 };
  return (
    <ShotWrap f={f}>
      <g transform={camT(HERO_AT.x + 40, 640, kf(t, [[0, 2.25], [len, 2.35]]))}>
        <Dapur t={t + 130} id="d4" />
        <g style={{ filter: 'brightness(0.8)' }}>
          <Cicak id="c4" p={p} proj={ceilProj} light={0.6} />
        </g>
        <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, expr: 'neutral', blink: l.blink }} shadow={0} rimId="rimBlue" />
        <g transform={`translate(${fx} ${fy}) rotate(${t * 17})`}>
          <path d="M -9 -6 L 8 -8 L 11 5 L -4 9 Z" fill="#D8D2C6" stroke="#2A2A30" strokeWidth={2} />
        </g>
        <PlasterDust t={t} from={[{ x: head.x + 30, y: 440 }]} seed={17} n={5} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S5: the toe pad, then the hairs
const Seta: React.FC<{ x: number; y0: number; y1: number; bend: number; grip: number; i: number }> = ({ x, y0, y1, bend, grip, i }) => {
  const mx = x + bend;
  const top = { x: x + bend * 0.5 * (1 - grip), y: y1 };
  const d = `M ${x} ${y0} Q ${mx} ${(y0 + y1) / 2} ${top.x} ${top.y + 18}`;
  return (
    <g>
      <path d={d} stroke="#3B2A2C" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#F1E4CF" strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* the split tip: a brush of tiny spatulae that press flat on the plaster when it grips */}
      {[-2, -1, 0, 1, 2].map((k) => {
        const sx = top.x + k * (6 + grip * 6);
        const sy = top.y + 2 - Math.abs(k) * 2 * (1 - grip);
        return <path key={k} d={`M ${top.x} ${top.y + 18} L ${sx} ${sy}`} stroke="#F1E4CF" strokeWidth={3.2} strokeLinecap="round" opacity={0.95 - (i % 2) * 0.1} />;
      })}
      {grip > 0.5 ? <path d={`M ${top.x - 14 - grip * 6} ${top.y} L ${top.x + 14 + grip * 6} ${top.y}`} stroke="#FFF6E0" strokeWidth={3} opacity={(grip - 0.5) * 1.6} /> : null}
    </g>
  );
};
export const S5: React.FC<ShotProps> = ({ t, len, f }) => {
  const bulu = cueIn('S5', 'bulu');
  const tel = cueIn('S5', 'telapak');
  const mag = backOut(clamp((t - bulu + 4) / 9));
  const grip = kf(t, [[tel - 4, 0], [tel + 6, 1]], easeOut);
  const base: CicakPose = { x: 0, y: 0, rot: 128, scale: 8.5, side: 'belly', spread: 1 };
  const ft = footAt(base, 0);
  const p: CicakPose = { ...base, x: 1000 - ft.x, y: 520 - ft.y, spread: kf(t, [[0, 0.7], [16, 1.05]], easeOut) + Math.sin(t / 7) * 0.04, walk: 0.02 * Math.sin(t / 6), stride: 12 };
  const M = { x: 960, y: 720, r: 240 };
  const src = { x: 900, y: 330 };
  return (
    <ShotWrap f={f}>
      <g transform={camT(960, kf(t, [[0, 520], [len, 600]]), kf(t, [[0, 0.9], [len, 1.12]]))}>
        <CeilingFlat id="cf5" />
        <g style={{ filter: 'brightness(0.95)' }}>
          <Cicak id="c5" p={p} light={1} />
        </g>
        {mag > 0 ? (
          <g>
            {/* callout lines from the lamella to the lens */}
            <path d={`M ${src.x - 30} ${src.y} L ${M.x - M.r * 0.86 * mag} ${M.y - M.r * 0.5 * mag}`} stroke="#FFF6E0" strokeWidth={4} opacity={0.8 * mag} />
            <path d={`M ${src.x + 30} ${src.y} L ${M.x + M.r * 0.86 * mag} ${M.y - M.r * 0.5 * mag}`} stroke="#FFF6E0" strokeWidth={4} opacity={0.8 * mag} />
            <circle cx={src.x} cy={src.y} r={34} fill="none" stroke="#FFF6E0" strokeWidth={5} opacity={mag} />
            <g transform={`translate(${M.x} ${M.y}) scale(${mag}) translate(${-M.x} ${-M.y})`}>
              <defs>
                <clipPath id="lens5">
                  <circle cx={M.x} cy={M.y} r={M.r} />
                </clipPath>
              </defs>
              <circle cx={M.x} cy={M.y} r={M.r + 14} fill="#0B0A12" />
              <g clipPath="url(#lens5)">
                <rect x={M.x - M.r} y={M.y - M.r} width={M.r * 2} height={M.r * 2} fill="#BFA28B" />
                {/* the plaster surface at the top: rough, grey */}
                <path d={`M ${M.x - M.r} ${M.y - M.r} L ${M.x + M.r} ${M.y - M.r} L ${M.x + M.r} ${M.y - 150} ${Array.from({ length: 12 }).map((_, i) => `L ${M.x + M.r - (i + 1) * (M.r / 6)} ${M.y - 150 + (rnd(61, i) - 0.5) * 18}`).join(' ')} Z`} fill="#8A8E98" />
                <path d={`M ${M.x - M.r} ${M.y - 150} ${Array.from({ length: 13 }).map((_, i) => `L ${M.x - M.r + i * (M.r / 6)} ${M.y - 150 + (rnd(61, 11 - i) - 0.5) * 18}`).join(' ')}`} stroke="#5A5E68" strokeWidth={4} fill="none" />
                {/* the lamella's skin at the bottom */}
                <rect x={M.x - M.r} y={M.y + 140} width={M.r * 2} height={200} fill={PAL.belly.pad} />
                <path d={`M ${M.x - M.r} ${M.y + 140} L ${M.x + M.r} ${M.y + 140}`} stroke={PAL.belly.line} strokeWidth={6} />
                {Array.from({ length: 11 }).map((_, i) => {
                  const x = M.x - 225 + i * 45;
                  const sway = Math.sin(t / 7 + i * 0.8) * 10 * (1 - grip) + Math.sin(t / 5 + i) * 3 * grip;
                  return <Seta key={i} x={x} y0={M.y + 142} y1={M.y - 148 + (1 - grip) * (20 + rnd(71, i) * 30)} bend={(18 + rnd(72, i) * 14) * (i % 2 ? 1 : -1) + sway} grip={grip} i={i} />;
                })}
              </g>
              <circle cx={M.x} cy={M.y} r={M.r} fill="none" stroke="#FFF6E0" strokeWidth={8} />
            </g>
          </g>
        ) : null}
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S6: a real cicak on the kitchen scale: 3 g
const ScaleLCD: React.FC<{ x: number; y: number; text: string; on: number }> = ({ x, y, text, on }) => (
  <g>
    <rect x={x - 120} y={y - 44} width={240} height={88} rx={12} fill="#14181C" />
    <rect x={x - 106} y={y - 32} width={212} height={64} rx={6} fill={on > 0 ? '#9FE6C8' : '#2A3A34'} opacity={0.95} />
    <text x={x + 92} y={y + 20} textAnchor="end" fontFamily={FONT.ui} fontSize={54} fill="#0E2A20">
      {text}
    </text>
  </g>
);
export const S6: React.FC<ShotProps> = ({ t, len, f }) => {
  const gram = cueIn('S6', 'gram');
  const onPlate = Math.max(8, gram - 8);
  const x = kf(t, [[0, 520], [onPlate, 930], [onPlate + 6, 948]], easeOut);
  const walking = t < onPlate + 2;
  const g = t < onPlate ? 0 : Math.min(3, Math.floor((t - onPlate) / 2) + 1);
  const p: CicakPose = {
    x, y: 690, rot: -6 + Math.sin(t / 5) * 3, scale: 0.36, side: 'back', walk: walking ? t / 9 : onPlate / 9, stride: walking ? 26 : 0,
    headTurn: walking ? Math.sin(t / 4.5) * 8 : kf(t, [[onPlate + 4, 0], [onPlate + 12, -22], [onPlate + 26, 14], [onPlate + 40, -30], [onPlate + 52, 6]], easeOut),
    tailWave: walking ? 14 : 14, tailPhase: t / 12, spread: 0.85, bend: walking ? 0 : Math.sin(t / 9) * 8,
    blink: (t > onPlate + 16 && t < onPlate + 19) || (t > onPlate + 44 && t < onPlate + 47) ? 1 : 0,
  };
  return (
    <ShotWrap f={f}>
      <g transform={camT(960, kf(t, [[0, 690], [onPlate + 10, 700], [len, 730]], easeInOut), kf(t, [[0, 1.28], [onPlate + 10, 1.32], [len, 1.45]], easeInOut))}>
        <rect x={-600} y={-900} width={3200} height={3000} fill="#3E3C3D" />
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M ${-200 + rnd(41, i) * 2300} ${-400 + rnd(42, i) * 1900} q ${120 + rnd(43, i) * 200} ${40 + rnd(44, i) * 60} ${300 + rnd(45, i) * 300} ${-20 + rnd(46, i) * 80}`} stroke="#353334" strokeWidth={3} fill="none" opacity={0.8} />
        ))}
        {/* the fridge's cold light comes from the right */}
        <rect x={-600} y={-900} width={3200} height={3000} fill="url(#coldPool)" opacity={0} />
        <circle cx={1700} cy={600} r={1100} fill="url(#coldPool)" opacity={0.7} />
        <circle cx={960} cy={600} r={1250} fill="url(#darkPool)" opacity={0.55} />
        {/* the scale: platform, steel plate, display */}
        <rect x={720} y={420} width={480} height={600} rx={56} fill="#1E2226" />
        <rect x={734} y={434} width={452} height={572} rx={48} fill="#D9DEE2" />
        <rect x={734} y={434} width={452} height={572} rx={48} fill="url(#fromBelow)" />
        <circle cx={960} cy={680} r={196} fill="#AAB2B8" stroke="#80888E" strokeWidth={6} />
        <circle cx={960} cy={680} r={150} fill="none" stroke="#C3CAD0" strokeWidth={3} opacity={0.8} />
        <path d="M 820 560 Q 900 520 1010 530" stroke="#FFFFFF" strokeWidth={10} opacity={0.35} strokeLinecap="round" fill="none" />
        <ScaleLCD x={960} y={930} text={`${g} g`} on={1} />
        <ellipse cx={x + 8} cy={712} rx={150} ry={34} fill="#000" opacity={0.18} />
        <Cicak id="c6" p={p} light={0.8} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S7: as heavy as a person (a balance, level)
const Pan: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g>
    <path d={`M ${x} ${y - 190} L ${x - 130} ${y} M ${x} ${y - 190} L ${x + 130} ${y}`} stroke={SCH.line} strokeWidth={4} opacity={clamp(t / 6)} />
    <path d={`M ${x - 150} ${y} Q ${x} ${y + 60} ${x + 150} ${y} Z`} fill="#1C2C44" stroke={SCH.line} strokeWidth={6} />
  </g>
);
export const S7: React.FC<ShotProps> = ({ t, len, f }) => {
  const man = cueEndIn('S7', 'manusia') - 4;
  const ang = t < 6 ? 0 : kf(t, [[6, 0], [10, -14], [man - 2, -6], [man + 4, 0]], easeOut) + settle(t - man - 4, 2.5, 1.2, 6);
  const cx = 960;
  const cy = 420;
  const arm = 280;
  const ra = (ang * Math.PI) / 180;
  const L = { x: cx - Math.cos(ra) * arm, y: cy - Math.sin(ra) * arm };
  const R = { x: cx + Math.cos(ra) * arm, y: cy + Math.sin(ra) * arm };
  const panY = 190;
  const hero = poseAt(t, [{ f: 0, p: { x: L.x, y: L.y + panY - 112 * 0.8 - 6, scale: 0.8, yaw: 0.2, armL: { a: 30, b: -10 }, armR: { a: 30, b: -10 } } }]);
  const level = t > man + 4;
  return (
    <ShotWrap f={f}>
      <g transform={camT(960, 560, kf(t, [[0, 1.0], [len, 1.05]]))}>
        <rect x={-600} y={-900} width={3200} height={3000} fill={SCH.ground} />
        <Schematic t={t} id="sch7" />
        <rect x={-600} y={-900} width={3200} height={3000} fill="url(#darkPool)" opacity={0.4} />
        {/* the stand and the beam */}
        <DrawOn d={`M ${cx} ${cy} L ${cx - 70} 880 L ${cx + 70} 880 Z`} t={t + 6} dur={8} width={6} />
        <DrawOn d="M 760 880 L 1160 880" t={t + 4} dur={6} width={6} />
        <path d={`M ${L.x} ${L.y} L ${R.x} ${R.y}`} stroke={SCH.line} strokeWidth={10} strokeLinecap="round" opacity={clamp(t / 4)} />
        <circle cx={cx} cy={cy} r={16} fill={SCH.ground} stroke={level ? SCH.live : SCH.line} strokeWidth={6} />
        {/* the level mark lights when the beam settles */}
        <path d={`M ${cx} ${cy - 40} L ${cx} ${cy - 90}`} stroke={level ? SCH.live : SCH.dim} strokeWidth={6} strokeLinecap="round" />
        <Pan x={L.x} y={L.y + panY} t={t} />
        <Pan x={R.x} y={R.y + panY} t={t} />
        <g style={{ filter: `drop-shadow(0 0 10px ${SCH.glow}55)` }}>
          <Hero look={HERO} pose={{ ...hero, expr: 'worried', blink: 0 }} shadow={0} rimId="rimBlue" />
        </g>
        <Cicak id="c7" p={{ x: R.x - 10, y: R.y + panY - 46, rot: 180, scale: 0.5, side: 'back', bend: 44, tailBend: 150, squash: 0.55, spread: 0.7 }} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S8: 40 % of its skin would have to be sticky
const BLUE: Partial<typeof PAL.back> = { base: '#16263D', shade: '#16263D', line: SCH.line, pad: '#16263D', lam: SCH.dim, mark: '#1E3352' };
const STICKY: Partial<typeof PAL.back> = { base: '#FFD447', shade: '#F2B33D', line: SCH.line, pad: '#FFD447', lam: '#C99A2A', mark: '#F2C23D' };
export const S8: React.FC<ShotProps> = ({ t, len, f }) => {
  const lg = cueEndIn('S8', 'persen');
  const fill = kf(t, [[2, 0], [lg, 1]], easeInOut);
  // "...jadi selotip berjalan": once it is all sticky, the tape-gecko takes a few steps (only if the line is there)
  const sel = cueIn('S8', 'selotip');
  const walk = sel > lg ? Math.max(0, t - sel + 4) : 0;
  const p: CicakPose = {
    x: 900, y: 740 - walk * 2.2, rot: -90, scale: 0.86, side: 'back', bend: 12 + Math.sin(walk / 4) * 10, tailBend: 150, spread: 0.95, blink: 0,
    walk: walk / 14, stride: walk > 0 ? 26 : 0,
  };
  const feet = [0, 1, 2, 3].map((i) => footAt(p, i as 0 | 1 | 2 | 3));
  const belly = bodyAt(p, 0.3);
  const done = t >= lg;
  const cells = 10;
  const MX = 1160; // the 40% meter's centre: well left of TikTok's right-hand button rail
  const lit = Math.min(4, Math.floor(fill * 4 + 1e-6));
  return (
    <ShotWrap f={f}>
      <g transform={camT(960, 640, kf(t, [[0, 1.02], [len, 1.08]]))}>
        <rect x={-600} y={-900} width={3200} height={3000} fill={SCH.ground} />
        <Schematic t={t + 35} id="sch8" />
        <rect x={-600} y={-900} width={3200} height={3000} fill="url(#darkPool)" opacity={0.4} />
        <g opacity={clamp(0.55 + t / 8)}>
          <Cicak id="c8" p={p} paint={BLUE} />
        </g>
        <defs>
          <mask id="m8" maskUnits="userSpaceOnUse" x={-600} y={-900} width={3200} height={3000}>
            <rect x={-600} y={-900} width={3200} height={3000} fill="#000" />
            {feet.map((q, i) => (
              <circle key={i} cx={q.x} cy={q.y} r={20 + 92 * fill} fill="#fff" />
            ))}
            <ellipse cx={belly.x} cy={belly.y} rx={58 * fill} ry={120 * fill} fill="#fff" />
          </mask>
        </defs>
        <g mask="url(#m8)" style={done ? { filter: `drop-shadow(0 0 ${8 + 10 * Math.sin((t - lg) / 3) ** 2}px #FFD447)` } : undefined}>
          <Cicak id="c8f" p={p} paint={STICKY} />
        </g>
        {/* the share of skin as ten cells, four of them sticky */}
        {Array.from({ length: cells }).map((_, i) => {
          const y = 950 - i * 62; // bottom cell above the subtitle line, top cell below the 3-line headline
          const on = i < lit;
          const pop = on ? backOut(clamp((fill * 4 - i) * 2)) : 0;
          return (
            <g key={i} opacity={clamp((t - 2 - i) / 4)}>
              <rect x={MX - 28} y={y - 50} width={56} height={52} rx={8} fill={on ? '#FFD447' : 'none'} stroke={on ? '#FFD447' : SCH.dim} strokeWidth={4} transform={`translate(${MX} ${y - 24}) scale(${on ? 0.9 + 0.1 * pop : 1}) translate(${-MX} ${-(y - 24)})`} />
            </g>
          );
        })}
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S9: "Mustahil": the toes let go
export const S9: React.FC<ShotProps> = ({ t, len, f }) => {
  const base: CicakPose = { x: 0, y: 0, rot: 52, scale: 4.4, side: 'belly', spread: 1, headTurn: -10 };
  const ft = footAt(base, 1);
  const peel = kf(t, [[1, 0], [9, 1]], backOut);
  const drop = kf(t, [[8, 0], [len, 60]], easeIn);
  const p: CicakPose = { ...base, x: 940 - ft.x, y: 700 - ft.y + drop, peel: [0.3, peel, 0, 0], spread: 1 - peel * 0.4 };
  const sh = { x: Math.sin(t * 0.9) * 4, y: Math.cos(t * 0.7) * 3 };
  return (
    <ShotWrap f={f}>
      <g transform={`translate(${sh.x} ${sh.y}) ${camT(960, 680, kf(t, [[0, 1.0], [len, 1.08]]))}`}>
        <CeilingFlat id="cf9" />
        <Cracks x={940} y={700} p={1} len={620} seed={21} n={8} w={8} />
        <g style={{ filter: 'brightness(0.92)' }}>
          <Cicak id="c9" p={p} light={1} />
        </g>
        <PlasterDust t={t} from={[{ x: 900, y: 700 }, { x: 1040, y: 760 }, { x: 820, y: 640 }]} seed={29} n={30} size={2.4} fall={1.4} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S10: it falls, right behind him: BUK
export const s10Land = () => cueEndIn('S10', 'jatuh') + 2;
export const S10: React.FC<ShotProps> = ({ t, len, f }) => {
  const go = cueIn('S10', 'jatuh') - 4; // the ceiling gives way just before the word
  const land = s10Land();
  const k = clamp((t - go) / (land - go));
  const fall = easeIn(k);
  const ceil = { ...CEIL_POSE, headTurn: -40, peel: [1, 1, 0.6, 0.6] };
  const a = EYE.ceilProj(ceil.x, ceil.y);
  const b = EYE.floorProj(FLOOR_POSE.x, FLOOR_POSE.y);
  let body: React.ReactNode;
  if (t < go) {
    body = (
      <g style={{ filter: 'brightness(0.8)' }}>
        <Cicak id="c10a" p={{ ...ceil, peel: [1, 1, kf(t, [[0, 0.2], [go, 0.7]]), kf(t, [[0, 0.2], [go, 0.7]])] }} proj={EYE.ceilProj} light={0.6} />
      </g>
    );
  } else if (t < land) {
    // in the air: flat drawing at the projected scale, turning over (belly -> back) as it drops
    const sc = lerp(BIG * a.k, BIG * b.k, fall);
    const flip = Math.cos(k * Math.PI);
    const side = flip >= 0 ? 'belly' : 'back';
    const x = lerp(a.x, b.x, fall);
    const y = lerp(a.y, b.y, fall);
    body = <Cicak id="c10b" p={{ x, y, rot: lerp(172, 368, k), scale: sc, side, squash: Math.max(0.12, Math.abs(flip)) * 0.75, legsUp: 0.8, headTurn: -20, tailBend: lerp(-62, 70, k), pupil: 1 }} />;
  } else {
    const sq = settle(t - land, 0.35, 1.6, 4);
    body = <Cicak id="c10c" p={{ ...FLOOR_POSE, scale: BIG * (1 + sq * 0.15), pupil: 1, headTurn: kf(t, [[land, 14], [land + 10, -6]], easeOut), legsUp: kf(t, [[land, 0.6], [land + 6, 0]], easeOut) }} proj={EYE.floorProj} />;
  }
  const hit = t >= land;
  const pose = poseAt(t, [
    { f: 0, p: AT_FRIDGE_EYE },
    { f: land, p: { armR: { a: 62, b: -16 } } },
    { f: land + 2, p: { squash: 0.08, armR: { a: 40, b: -40 }, armL: { a: 30, b: -40 }, headTilt: -4 }, ease: easeOut },
    { f: land + 8, p: { squash: 0, armR: { a: 46, b: -30 }, armL: { a: 22, b: -30 } } },
  ]);
  const dust = hit ? clamp((t - land) / 14) : 0;
  const debris = Array.from({ length: 10 }).map((_, i) => {
    const t0 = go + rnd(81, i) * 6;
    const tt = t - t0;
    if (tt < 0) return null;
    const x0 = a.x + (rnd(82, i) - 0.5) * 300;
    const yy = a.y + 0.9 * tt * tt * 3;
    if (yy > b.y + 40) return null;
    return <path key={i} d={`M ${x0 - 12} ${yy - 8} L ${x0 + 14} ${yy - 10} L ${x0 + 10} ${yy + 9} L ${x0 - 10} ${yy + 7} Z`} fill="#C9C4BA" stroke="#2A2A30" strokeWidth={2} transform={`rotate(${tt * 23 + i * 40} ${x0} ${yy})`} />;
  });
  return (
    <ShotWrap f={f}>
      <g transform={`translate(${shake(t, land, 12, 22).x} ${shake(t, land, 12, 22).y})`}>
      <g transform={camT(880, kf(t, [[0, 560], [go - 2, 580], [land, 860], [len, 880]], easeInOut), kf(t, [[0, 1.15], [len, 1.2]]))}>
        <EYE.Dapur t={t + 300} id="d10" hole={{ X: ceil.x - 40, Z: ceil.y, amt: kf(t, [[go - 2, 0], [go + 3, 1]], easeOut) }} />
        {body}
        {debris}
        {hit ? (
          <g opacity={1 - dust}>
            {Array.from({ length: 9 }).map((_, i) => {
              const ang = (i / 9) * Math.PI + Math.PI;
              const r = 60 + dust * 320;
              return <ellipse key={i} cx={b.x + Math.cos(ang) * r * 1.4} cy={b.y + 30 + Math.sin(ang) * r * 0.25} rx={70 + dust * 90} ry={34 + dust * 40} fill="#8C8A90" opacity={0.5} />;
            })}
          </g>
        ) : null}
        <Hero look={HERO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [land + 1, 'shock']]) }} shadow={0} rimId="rimBlue" />
      </g>
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S11: silence. Two eyes open behind him
export const S11: React.FC<ShotProps> = ({ t, len, f }) => {
  const bel = cueIn('S11', 'belakangmu');
  const open = kf(t, [[bel - 6, 1], [bel + 2, 0]], easeOut);
  const gasp = cueEndIn('S11', 'belakangmu') + 2;
  const pose = poseAt(t, [
    { f: 0, p: { ...AT_FRIDGE_EYE, yaw: 0.45, look: -0.2, armR: { a: 46, b: -30 }, armL: { a: 22, b: -30 }, headTilt: -2 } },
    { f: bel + 2, p: { look: -0.85, headTilt: 4 } },
    { f: gasp, p: { squash: 0 } },
    { f: gasp + 2, p: { squash: -0.05, headTilt: -6, armR: { a: 56, b: -40 }, armL: { a: 30, b: -40 } }, ease: easeOut },
    { f: gasp + 6, p: { squash: 0, headTilt: -4 } },
  ]);
  const shiver = Math.sin(t * 0.8) * 0.6;
  const p: CicakPose = { ...FLOOR_POSE, pupil: kf(t, [[bel, 0.2], [bel + 8, 0.8]]), blink: open, headTurn: kf(t, [[0, -24], [len, -16]]), shine: 1 - open };
  return (
    <ShotWrap f={f}>
      <g transform={camT(940, 892, kf(t, [[0, 1.86], [len, 1.94]], easeInOut))}>
        <EYE.Dapur t={t + 420} id="d11" veil={0.62} hole={{ X: CEIL_POSE.x - 40, Z: CEIL_POSE.y, amt: 1 }} />
        {/* the cicak lies in the dark behind him: only its eyes catch the fridge light as they open */}
        <g style={{ filter: 'brightness(0.32)' }}>
          <Cicak id="c11" p={{ ...p, shine: 0, blink: 1 }} proj={EYE.floorProj} />
        </g>
        <g style={{ opacity: 1 - open * 0.999 }}>
          <Cicak id="c11e" p={{ ...p, blink: Math.min(0.97, open) }} proj={EYE.floorProj} paint={{ base: 'transparent', shade: 'transparent', line: 'transparent', pad: 'transparent', lam: 'transparent', mark: 'transparent' }} />
        </g>
        <Hero look={HERO} pose={{ ...pose, x: pose.x + shiver, ...faceAt(t, [[0, 'worried'], [gasp, 'shock']]) }} shadow={0} rimId="rimBlue" />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S12: he screams; it startles
/** A wide-open screaming mouth over the rig's face (the rig's shock mouth is a small "o"). */
const Scream: React.FC<{ pose: Pose; open: number }> = ({ pose, open }) => {
  const j = joints(pose);
  const m = toWorld(pose, { x: j.head.x + pose.yaw * 30 * (1 - 0.28 * Math.abs(pose.yaw)), y: j.head.y + 36 });
  const k = pose.scale;
  return (
    <g>
      <ellipse cx={m.x} cy={m.y} rx={15 * k} ry={(14 + 12 * open) * k} fill="#1D2033" />
      <ellipse cx={m.x} cy={m.y + (8 + 7 * open) * k} rx={8 * k} ry={5 * k} fill="#C8505A" />
    </g>
  );
};
export const S12: React.FC<ShotProps> = ({ t, len, f }) => {
  const kg = cueIn('S12', 'kaget') + 1; // the startle lands on the word
  const base = poseAt(t, [
    { f: 0, p: { ...AT_FRIDGE_EYE, yaw: 0.45, armR: { a: 46, b: -30 }, armL: { a: 22, b: -30 } } },
    { f: 3, p: { yaw: 0.5, squash: 0.06 } },
    { f: 8, p: { x: EYE.HERO_AT.x + 34, yaw: -0.42, tilt: 12, squash: -0.06, armR: { a: 158, b: 24 }, armL: { a: 156, b: 18 }, headTilt: 8 }, ease: easeOut },
    { f: 12, p: { x: EYE.HERO_AT.x + 28, yaw: -0.4, tilt: 9, armR: { a: 146, b: 34 }, armL: { a: 150, b: 26 }, squash: 0 } },
  ]);
  // he keeps screaming: arms flail, the body shakes
  const fl = clamp((t - 10) / 4);
  const pose: Pose = {
    ...base,
    x: base.x + fl * Math.sin(t * 1.3) * 3,
    armR: { a: base.armR.a + fl * Math.sin(t / 2.2) * 16, b: base.armR.b + fl * Math.sin(t / 1.8) * 14 },
    armL: { a: base.armL.a + fl * Math.sin(t / 2.4 + 1) * 16, b: base.armL.b + fl * Math.sin(t / 2 + 2) * 12 },
  };
  const jump = Math.max(0, Math.sin(clamp((t - kg) / 12) * Math.PI));
  const recoil = kf(t, [[kg - 1, 0], [kg + 5, 1]], backOut);
  // the cicak: first its head comes up toward the noise, then on "kaget" it jumps back, mouth open
  const p: CicakPose = {
    ...FLOOR_POSE,
    x: FLOOR_POSE.x - recoil * 50,
    headTurn: kf(t, [[0, -4], [12, 12], [kg - 1, 16], [kg + 4, 38]], easeOut),
    mouth: kf(t, [[kg - 1, 0], [kg + 3, 1], [len, 0.7]]),
    pupil: kf(t, [[0, 0.3], [kg - 1, 0.5], [kg + 2, 1]]),
    blink: t >= 16 && t < 19 ? 1 : 0,
    spread: 1,
    tailWave: 10 + recoil * 24,
    tailPhase: t / 8,
    walk: kf(t, [[kg, 0], [len, 0.5]]),
    stride: recoil * 24,
  };
  const lift = jump * 110;
  const sp = EYE.floorProj(p.x, p.y);
  return (
    <ShotWrap f={f}>
      <g transform={camT(915, 1000, kf(t, [[0, 1.52], [len, 1.6]]))}>
        <EYE.Dapur t={t + 470} id="d12" hole={{ X: CEIL_POSE.x - 40, Z: CEIL_POSE.y, amt: 1 }} />
        <ellipse cx={sp.x} cy={sp.y + 10} rx={260} ry={40} fill="#000" opacity={0.3 * (1 - jump * 0.5)} />
        <g transform={`translate(0 ${-lift})`}>
          <Cicak id="c12" p={p} proj={EYE.floorProj} />
        </g>
        <Hero look={HERO} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [4, 'shock']]) }} shadow={0} rimId="rimBlue" />
        {t >= 4 ? <Scream pose={pose} open={0.6 + 0.4 * Math.abs(Math.sin(t / 3))} /> : null}
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S13: the tail drops
export const S13: React.FC<ShotProps> = ({ t, len, f }) => {
  const lp = cueIn('S13', 'lepas') + 4;
  const off = t >= lp;
  const run = clamp((t - lp) / 14);
  const ROT = -50;
  const base: CicakPose = { x: 0, y: 0, rot: ROT, scale: 1.25, side: 'back', bend: -6, spread: 0.9 };
  const st = bodyAt(base, 0.5);
  const anchor = { x: 820, y: 920 };
  const dir = { x: Math.cos((ROT * Math.PI) / 180), y: Math.sin((ROT * Math.PI) / 180) };
  const go = off ? easeIn(run) * 1300 : 0;
  const p: CicakPose = {
    ...base,
    x: anchor.x - st.x + dir.x * go,
    y: anchor.y - st.y + dir.y * go,
    tailOff: off,
    walk: off ? t / 6 : 0.04 * Math.sin(t / 4),
    stride: off ? 30 : 10,
    tailWave: off ? 0 : 10,
    tailPhase: t / 10,
    bend: off ? Math.sin(t / 3.5) * 12 : -6 + Math.sin(t / 6) * 4,
    pupil: 1,
  };
  const twitch = off ? Math.sin((t - lp) * 1.3) * 34 * Math.exp(-(t - lp) / 30) + 12 : 8;
  return (
    <ShotWrap f={f}>
      <g transform={camT(960, 640, kf(t, [[0, 1.0], [len, 1.06]]))}>
        <rect x={-600} y={-900} width={3200} height={3000} fill="#2A2A33" />
        {Array.from({ length: 30 }).map((_, i) => (
          <path key={`v${i}`} d={`M ${-600 + i * 130} -900 L ${-600 + i * 130} 2100`} stroke="#1C1C24" strokeWidth={5} />
        ))}
        {Array.from({ length: 24 }).map((_, i) => (
          <path key={`h${i}`} d={`M -600 ${-900 + i * 130} L 2600 ${-900 + i * 130}`} stroke="#1C1C24" strokeWidth={5} />
        ))}
        <circle cx={1500} cy={300} r={1100} fill="url(#coldPool)" opacity={0.55} />
        <circle cx={960} cy={600} r={1250} fill="url(#darkPool)" opacity={0.5} />
        {off ? <Tail x={anchor.x} y={anchor.y} rot={ROT} scale={1.25} wave={twitch} phase={t / 6} bend={4} /> : null}
        <Cicak id="c13" p={p} />
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S14: the tail beside a tape measure: past 100 cm
export const S14: React.FC<ShotProps> = ({ t, len, f }) => {
  const TL = 1.4; // metres of tail (half of a ~2.8 m animal)
  const sc = 1.4;
  const tailLen = 500 * sc; // world units for TL metres
  const perM = tailLen / TL;
  const x0 = 900;
  const y0 = 410;
  const pull = kf(t, [[0, 0.3], [len - 6, 1.5]], easeOut); // metres of tape out
  const tapeX = x0 + 150;
  return (
    <ShotWrap f={f}>
      <g transform={camT(960, 620, kf(t, [[0, 1.0], [len, 1.04]]))}>
        <rect x={-600} y={-900} width={3200} height={3000} fill="#2A2A33" />
        {Array.from({ length: 30 }).map((_, i) => (
          <path key={`v${i}`} d={`M ${-600 + i * 150} -900 L ${-600 + i * 150} 2100`} stroke="#1C1C24" strokeWidth={5} />
        ))}
        {Array.from({ length: 24 }).map((_, i) => (
          <path key={`h${i}`} d={`M -600 ${-900 + i * 150} L 2600 ${-900 + i * 150}`} stroke="#1C1C24" strokeWidth={5} />
        ))}
        <circle cx={1500} cy={200} r={1200} fill="url(#coldPool)" opacity={0.5} />
        <circle cx={960} cy={600} r={1300} fill="url(#darkPool)" opacity={0.45} />
        <Tail x={x0} y={y0} rot={90 + 180} scale={sc} wave={kf(t, [[0, 10], [len, 6]]) } phase={t / 12} bend={-3} />
        {/* the tape: case at the top, tape pulled down along the tail, marks every 10 cm, numbers every 50 */}
        <rect x={tapeX - 30} y={y0} width={92} height={pull * perM} fill="#E9C23A" stroke="#4A3A10" strokeWidth={3} />
        {Array.from({ length: Math.floor(pull * 10) + 1 }).map((_, i) => {
          const y = y0 + (i / 10) * perM;
          const big = i % 5 === 0;
          return (
            <g key={i}>
              <path d={`M ${tapeX - 26} ${y} L ${tapeX - 26 + (big ? 30 : 16)} ${y}`} stroke="#1A1408" strokeWidth={big ? 5 : 3} />
              {big && i > 0 ? (
                <text x={tapeX + 30} y={y + 14} fontFamily={FONT.title} fontWeight={800} fontSize={52} fill="#1A1408" textAnchor="middle">
                  {i * 10}
                </text>
              ) : null}
            </g>
          );
        })}
        <rect x={tapeX - 34} y={y0 + pull * perM - 6} width={68} height={14} rx={3} fill="#8A8E96" />
        <g>
          <rect x={tapeX - 80} y={y0 - 150} width={160} height={150} rx={30} fill="#E9C23A" stroke="#2A2208" strokeWidth={6} />
          <rect x={tapeX - 52} y={y0 - 120} width={104} height={90} rx={20} fill="#1E1E24" />
          <circle cx={tapeX} cy={y0 - 75} r={22} fill="#3A3A44" />
        </g>
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S15: it's still moving; he's on a stool
const Stool: React.FC<{ X: number; Z: number; h: number }> = ({ X, Z, h }) => {
  const top = [EYE.p3(X - 48, BACK.y1 - h, Z - 30), EYE.p3(X + 48, BACK.y1 - h, Z - 30), EYE.p3(X + 48, BACK.y1 - h, Z + 30), EYE.p3(X - 48, BACK.y1 - h, Z + 30)];
  const leg = (dx: number, dz: number) => {
    const a = EYE.p3(X + dx, BACK.y1 - h, Z + dz);
    const b = EYE.p3(X + dx * 1.15, BACK.y1, Z + dz * 1.15);
    return <path key={`${dx}${dz}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#5A3E30" strokeWidth={10} strokeLinecap="round" />;
  };
  return (
    <g>
      {leg(-40, -24)}
      {leg(40, -24)}
      <polygon points={top.map((q) => `${q.x},${q.y}`).join(' ')} fill="#8A6248" stroke="#3A2820" strokeWidth={4} />
      <polygon points={[top[3], top[2], { x: top[2].x, y: top[2].y + 14 }, { x: top[3].x, y: top[3].y + 14 }].map((q) => `${q.x},${q.y}`).join(' ')} fill="#6A4A38" />
      {leg(-40, 24)}
      {leg(40, 24)}
    </g>
  );
};
export const S15: React.FC<ShotProps> = ({ t, len, f }) => {
  const STOOL = { X: ABOVE.X + 30, Z: ABOVE.Z - 10, h: 90 };
  const st = EYE.p3(STOOL.X, BACK.y1 - STOOL.h, STOOL.Z);
  const sc = EYE.HERO_AT.scale * (st.k / EYE.ROOM.s(0.3));
  const trem = Math.sin(t * 1.1) * 2;
  const pose = poseAt(t, [
    { f: 0, p: { x: st.x + trem, y: st.y - 140 * sc * 0.92, scale: sc, yaw: 0.75, look: -1, tilt: 10, headTilt: -8, armR: { a: 96, b: 30 }, armL: { a: 70, b: 50 }, legL: { a: 14, b: -20 }, legR: { a: -10, b: 20 } } },
    { f: len, p: { tilt: 12, look: -0.9 } },
  ]);
  const slap = Math.sin(t / 2.6);
  return (
    <ShotWrap f={f}>
      <g transform={camT(890, 850, kf(t, [[0, 0.95], [len, 0.99]]))}>
        <EYE.Dapur t={t + 520} id="d15" hole={{ X: CEIL_POSE.x - 40, Z: CEIL_POSE.y, amt: 1 }} />
        <Stool X={STOOL.X} Z={STOOL.Z} h={STOOL.h} />
        <Hero look={HERO} pose={{ ...pose, ...faceAt(t, [[0, 'shock']]), blink: 0 }} shadow={0} rimId="rimBlue" />
        <Tail x={ABOVE.X - 90} y={ABOVE.Z + 185} rot={175 + slap * 16} scale={BIG} wave={36 + slap * 14} phase={t / 5.5} bend={slap * 30} proj={EYE.floorProj} />
        {/* slap marks: little dust puffs where the tail tip hits */}
        {Math.abs(slap) > 0.92 ? (
          <g opacity={0.6}>
            {(() => {
              const q = EYE.floorProj(ABOVE.X - 90 - 300 * (slap > 0 ? 0.6 : 1), ABOVE.Z + 185 + (slap > 0 ? 140 : -50));
              return [0, 1, 2].map((i) => <ellipse key={i} cx={q.x + (i - 1) * 40} cy={q.y} rx={34} ry={12} fill="#9A98A0" opacity={0.6} />);
            })()}
          </g>
        ) : null}
      </g>
    </ShotWrap>
  );
};

// ---------------------------------------------------------------- S16: a normal ceiling, a normal cicak... kan?
export const S16: React.FC<ShotProps> = ({ t, len, f }) => {
  const kan = cueIn('S16', 'kan');
  const kecil = cueIn('S16', 'kecil');
  // a real house gecko (~12 cm): it trots a few steps along the ceiling, stops, and on "kan?" turns its head to us
  const walkEnd = Math.max(20, kecil);
  const step = kf(t, [[0, 0], [walkEnd, 1]], (x) => x);
  const small: CicakPose = {
    ...CEIL_POSE,
    x: CEIL_POSE.x + 40 - step * 40,
    y: CEIL_POSE.y + step * 6,
    scale: BIG / 25,
    bend: 8 + (t < walkEnd ? Math.sin(t / 2.5) * 10 : 0),
    tailBend: -20,
    walk: t < walkEnd ? t / 7 : walkEnd / 7,
    stride: t < walkEnd ? 30 : 0,
    headTurn: kf(t, [[kan - 3, -6], [kan + 5, -78], [kan + 9, -70]], easeOut),
    pupil: kf(t, [[kan, 0.1], [kan + 6, 1]]),
    tailWave: 12 + (t > walkEnd && t < kan - 4 ? 16 * Math.max(0, Math.sin(((t - walkEnd) / 10) * Math.PI)) : 0),
    tailPhase: t / 9,
    blink: t >= kan - 12 && t < kan - 9 ? 1 : 0, // it waits, blinks, then looks at us
  };
  if (t > kan - 3) small.bend = kf(t, [[kan - 3, 8], [kan + 6, -26]], easeOut);
  const sp = ceilProj(small.x, small.y);
  // one eased tilt and one eased push that overlap, so the move never stalls; the last frame puts the little
  // cicak where the giant one sits in frame 0 (screen ~520, 640, just under the headline), so the loop cut is a match on position
  // the tilt goes first, with him held on the right third, so his face drops out of frame clear of the subtitle;
  // only then does the camera slide across to the little one
  const Z1 = 9.5;
  const Z0 = 1.4;
  const z = Math.exp(lerp(Math.log(Z0), Math.log(Z1), kf(t, [[14, 0], [Math.max(36, kan - 2), 1]], easeInOut)));
  // aim the tilt at the final framing (not the moving one), so his face is below the subtitle row once it lands
  const cy = lerp(700, sp.y + 320 / Z1, kf(t, [[2, 0], [22, 1]], easeInOut));
  const cx = lerp(HERO_AT.x + 400 / Z0, sp.x + 20 / Z1, kf(t, [[20, 0], [Math.max(42, kecil), 1]], easeInOut));
  const pose = poseAt(t, [{ f: 0, p: { ...AT_FRIDGE, armR: { a: 58, b: -20 } } }, { f: 30, p: AT_FRIDGE }]);
  const l = life(t, 9);
  return (
    <ShotWrap f={f}>
      <g transform={camT(cx, cy, z)}>
        <Dapur t={t + 600} id="d16" />
        <Cicak id="c16" p={small} proj={ceilProj} light={0.8} />
        <Hero look={HERO} pose={{ ...pose, y: pose.y + l.y, expr: 'neutral', blink: l.blink }} shadow={0} rimId="rimBlue" />
      </g>
    </ShotWrap>
  );
};

// keep the imports honest while the shots evolve
export const _keep = { Foreground, fridgeGlow, FRIDGE, DEPTH, flatProj, ROOM };

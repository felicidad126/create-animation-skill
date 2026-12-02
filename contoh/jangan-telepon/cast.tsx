import React from 'react';
import { Hero, LOOKS, Look, poseAt, faceAt, clamp, lerp, rnd, joints, toWorld, limbSpread, Pose, Expr, Limb } from '../../engine';
import { ROOM, seat } from './flat';
import { buzz, screen, EV } from './story';

// The hero, built once. Every shot (wides, close-ups and the big inserts) draws the character from this module, so
// the proportions hold: the same rig, the same limbs, the same mitten, and inserts scaled from the rig's own geometry.
//
// Revised look (model sheet v2): the dark hoodie and mustard drawstrings stay, but arms and legs are light lines with
// the ink outline (the stick-figure convention), so shoulder-elbow-hand and hip-knee-shoe read on the dark night set;
// with dark limbs the hands looked like they floated.

export const HERO_LOOK: Look = { ...LOOKS.pipHood, limb: '#EFE2CC', line: '#121019' };
export const OLD_LOOK: Look = LOOKS.pipHood;
type XY = { x: number; y: number };
export const mixXY = (a: XY, b: XY, k: number) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

// ------------------------------------------------------------------ rig measurements (engine/rig.tsx)
const UA = 62;
const FA = 58;
export const LIMB_W = 11; // arm stroke at scale 1 (legs 12), outline 7 wider
export const PALM = { rx: 11, ry: 15, cy: 10 };

/** Seeded, uneven blinks: 3 frames shut, gaps of 2-5 s. */
export const blinkAt = (f: number, seed: number) => {
  for (let k = 0; k < 40; k++) {
    const at = Math.round(k * 95 + rnd(seed, k) * 60);
    if (f >= at && f < at + 3) return 1;
  }
  return 0;
};
export const breath = (f: number) => Math.sin(f / 17) * 2.2;
/** Face from keys, with the seeded blink on top. */
export const face = (t: number, f: number, keys: [number, Expr][], seed = 3) => {
  const fa = faceAt(t, keys);
  return { expr: fa.expr, blink: Math.max(fa.blink, blinkAt(f, seed)), rings: ringsAt(f) };
};
/** The rings under the eyes: there all through the worn-down part, they lift as the tree lights come on. */
export const ringsAt = (f: number) => 1 - clamp((f - EV.treeOn - 6) / 24);
export const mixLimb = (a: Limb, b: Limb, k: number): Limb => ({ a: lerp(a.a, b.a, k), b: lerp(a.b, b.b, k) });

/** The arm angles that put a hand at a world point (or as near as the arm reaches), elbow down. */
export const ikArm = (p: Pose, side: 1 | -1, target: XY): Limb => {
  const lx = (target.x - p.x) / p.scale;
  const ly = (target.y - p.y) / p.scale;
  const r = (-p.tilt * Math.PI) / 180;
  const tx = lx * Math.cos(r) - ly * Math.sin(r);
  const ty = lx * Math.sin(r) + ly * Math.cos(r);
  const sx = side * 42 * limbSpread(p.yaw) + p.yaw * 6;
  const dx = (tx - sx) * side;
  const dy = ty + 108;
  const d = clamp(Math.hypot(dx, dy), Math.abs(UA - FA) + 1, UA + FA - 0.5);
  const phi = Math.atan2(dx, dy);
  const al = Math.acos(clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1));
  const hx = d * Math.sin(phi);
  const hy = d * Math.cos(phi);
  const T = (p.tilt * Math.PI) / 180;
  const sols = [phi + al, phi - al].map((a1) => {
    const ex = UA * Math.sin(a1);
    const ey = UA * Math.cos(a1);
    const a2 = Math.atan2(hx - ex, hy - ey);
    let b = ((a2 - a1) * 180) / Math.PI;
    while (b > 180) b -= 360;
    while (b < -180) b += 360;
    // elbow and hand in world orientation (the body frame turned by the lean), relative to the shoulder
    const exw = side * ex * Math.cos(T) - ey * Math.sin(T);
    const eyw = side * ex * Math.sin(T) + ey * Math.cos(T);
    const hxw = side * hx * Math.cos(T) - hy * Math.sin(T);
    const hyw = side * hx * Math.sin(T) + hy * Math.cos(T);
    // which side of the shoulder-hand line the elbow is on: one fixed side, so it can never flip between frames
    return { a: (a1 * 180) / Math.PI, b, cross: (hxw * eyw - hyw * exw) * p.facing };
  });
  // facing right: the elbow sits below a forward reach and behind a downward one (it hangs, it never cocks up)
  const s = sols[0].cross > sols[1].cross ? sols[0] : sols[1];
  return { a: s.a, b: s.b };
};
const W = (p: Pose, pt: XY) => toWorld(p, pt);
export const knee = (p: Pose, side: 1 | -1) => W(p, side > 0 ? joints(p).legR.mid : joints(p).legL.mid);
export const foot = (p: Pose, side: 1 | -1) => W(p, side > 0 ? joints(p).legR.end : joints(p).legL.end);
export const headAt = (p: Pose) => W(p, joints(p).head);
export const handR = (p: Pose) => W(p, joints(p).armR.end);
export const shoulder = (p: Pose, side: 1 | -1) => W(p, side > 0 ? joints(p).armR.root : joints(p).armL.root);
/**
 * A hand target kept in front of its shoulder. When the body leans far over the knees the knee ends up behind the
 * shoulder, and a hand sent back there cocks the elbow up behind the back; the hand slides down the shin instead.
 */
const ahead = (p: Pose, side: 1 | -1, t: XY): XY => {
  const sh = shoulder(p, side);
  const minX = sh.x + 22 * p.scale;
  if (t.x >= minX) return t;
  const sR = side > 0 ? foot(p, 1) : foot(p, -1);
  const k = side > 0 ? knee(p, 1) : knee(p, -1);
  const u = clamp((minX - t.x) / Math.max(1, sR.x - k.x), 0, 0.85);
  const m = mixXY(k, sR, u);
  return { x: Math.max(m.x + 8 * p.scale, minX), y: m.y - 6 * p.scale };
};
/** Hands resting on top of the knees. */
export const onKnees = (p: Pose): Pose => {
  const kR = knee(p, 1);
  const kL = knee(p, -1);
  return { ...p, armR: ikArm(p, 1, ahead(p, 1, { x: kR.x - 6 * p.scale, y: kR.y - 12 * p.scale })), armL: ikArm(p, -1, ahead(p, -1, { x: kL.x - 10 * p.scale, y: kL.y - 10 * p.scale })) };
};
/** Arms wrapped round the shins. */
export const hugging = (p: Pose): Pose => {
  const mR = mixXY(knee(p, 1), foot(p, 1), 0.45);
  const mL = mixXY(knee(p, -1), foot(p, -1), 0.45);
  return { ...p, armR: ikArm(p, 1, ahead(p, 1, { x: mR.x + 12 * p.scale, y: mR.y })), armL: ikArm(p, -1, ahead(p, -1, { x: mL.x + 6 * p.scale, y: mL.y })) };
};

/** Sitting on the floor against the sofa, knees up, in profile facing right. */
export const SIT: Partial<Pose> = {
  yaw: 0.9,
  facing: 1,
  tilt: -8,
  legL: { a: 131, b: -119 },
  legR: { a: 135, b: -123 },
  headTilt: 8,
  look: 0.5,
  expr: 'tired',
};
export const sitBase = (r = ROOM, over: Partial<Pose> = {}): Pose => {
  const s = seat(r);
  return poseAt(0, [{ f: 0, p: { x: s.x, y: s.y, scale: s.scale, ...SIT, ...over } }]);
};

/** The rig's limb, mitten and shoe drawn in world space with the rig's own widths, for parts that must sit in front. */
const LimbW: React.FC<{ p: Pose; o: { root: XY; mid: XY; end: XY }; w: number; look: Look }> = ({ p, o, w, look }) => {
  const a = W(p, o.root);
  const m = W(p, o.mid);
  const e = W(p, o.end);
  const d = `M ${a.x} ${a.y} L ${m.x} ${m.y} L ${e.x} ${e.y}`;
  return (
    <g>
      <path d={d} stroke={look.line} strokeWidth={(w + 7) * p.scale} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={look.limb} strokeWidth={w * p.scale} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const MittenW: React.FC<{ p: Pose; o: { mid: XY; end: XY }; side: 1 | -1; look: Look }> = ({ p, o, side, look }) => {
  const ang = (Math.atan2(o.end.x - o.mid.x, o.end.y - o.mid.y) * 180) / Math.PI;
  const e = W(p, o.end);
  return (
    <g transform={`translate(${e.x} ${e.y}) rotate(${-ang}) scale(${p.scale})`}>
      <ellipse cx={side * 10} cy={3} rx={5.5} ry={9} transform={`rotate(${side * -28} ${side * 10} 3)`} fill={look.hand} stroke={look.line} strokeWidth={4} />
      <ellipse cx={0} cy={10} rx={11} ry={15} fill={look.hand} stroke={look.line} strokeWidth={4} />
      <path d="M -4 17 L -4 23 M 3 18 L 3 24" stroke={look.line} strokeWidth={2} opacity={0.45} strokeLinecap="round" />
    </g>
  );
};

/**
 * The hero sitting on the floor in profile. The rig draws both legs behind the torso, which is right standing up but
 * wrong sitting with the knees up: the near thigh is in front of the body, so on every lean the torso swallowed the
 * legs. Here: a contact shadow, the rig, then the seat of the hoodie (it stays planted on the floor while the torso
 * pivots at the hip), then the near leg and the near arm again on top, in the rig's own widths and ink.
 */
export const Sitter: React.FC<{ p: Pose; floor: number; rim: string; look?: Look }> = ({ p, floor, rim, look = HERO_LOOK }) => {
  const fx = Math.max(foot(p, 1).x, foot(p, -1).x);
  const x0 = p.x - 40 * p.scale;
  const k = p.scale;
  const j = joints(p);
  const nearR = p.yaw >= 0;
  const leg = nearR ? j.legR : j.legL;
  const arm = nearR ? j.armR : j.armL;
  const shoeAt = W(p, { x: leg.end.x + p.facing * 9, y: leg.end.y + 4 });
  const seatD = `M ${p.x - 40 * k} ${p.y + 6 * k} Q ${p.x - 46 * k} ${p.y - 20 * k} ${p.x - 16 * k} ${p.y - 24 * k} L ${p.x + 22 * k} ${p.y - 20 * k} Q ${p.x + 34 * k} ${p.y + 2 * k} ${p.x + 20 * k} ${p.y + 12 * k} Q ${p.x - 10 * k} ${p.y + 16 * k} ${p.x - 40 * k} ${p.y + 6 * k} Z`;
  const seatEdge = `M ${p.x - 41 * k} ${p.y + 2 * k} Q ${p.x - 40 * k} ${p.y + 8 * k} ${p.x - 30 * k} ${p.y + 10 * k} Q ${p.x - 6 * k} ${p.y + 16 * k} ${p.x + 20 * k} ${p.y + 12 * k}`;
  return (
    <g>
      <ellipse cx={(x0 + fx) / 2 + 6 * k} cy={floor + 2} rx={(fx - x0) / 2 + 34 * k} ry={11 * k} fill="#000" opacity={0.45} />
      <Hero look={look} pose={p} rimId={rim} shadow={0} />
      <g filter={`url(#${rim})`}>
        <path d={seatD} fill={look.jacket} />
        <path d={seatEdge} stroke={look.line} strokeWidth={4 * k} fill="none" strokeLinecap="round" />
        <LimbW p={p} o={leg} w={12} look={look} />
        <ellipse cx={shoeAt.x} cy={shoeAt.y} rx={22 * k} ry={11 * k} fill={look.shoe} stroke={look.line} strokeWidth={4 * k} />
        <LimbW p={p} o={arm} w={11} look={look} />
        <MittenW p={p} o={arm} side={nearR ? -1 : 1} look={look} />
      </g>
    </g>
  );
};

/**
 * The phone held up in a hand, turned mostly toward the face: a foreshortened slab with its screen alight. About 2.6
 * mitten-lengths tall: the same ratio the inserts keep.
 */
export const HandPhone: React.FC<{ at: XY; s: number; rot: number; f: number; jx?: number; sx?: number; sy?: number }> = ({ at, s, rot, f, jx = 0, sx = 0.6, sy = 1 }) => {
  const sc = screen(f);
  const lit = sc === 'off' ? 0 : 1;
  const bz = buzz(f);
  return (
    <g transform={`translate(${at.x + jx} ${at.y}) rotate(${rot})`}>
      {lit ? <circle cx={-10 * s} cy={-40 * s} r={90 * s} fill="url(#g3cool)" opacity={0.6} style={{ mixBlendMode: 'screen' }} /> : null}
      <g transform={`scale(${sx} ${sy})`}>
        <rect x={-19 * s} y={-80 * s} width={38 * s} height={78 * s} rx={7 * s} fill="#17161E" stroke="#44424F" strokeWidth={2 * s} />
        <rect x={-16 * s} y={-77 * s} width={32 * s} height={72 * s} rx={5 * s} fill={sc === 'call' ? '#33508A' : lit ? '#1E2A48' : '#0B0A10'} />
        {sc === 'call' ? (
          <g>
            <circle cx={0} cy={-56 * s} r={7 * s} fill="#9AAACC" />
            <circle cx={-8 * s} cy={-18 * s} r={4.5 * s} fill="#D9564C" />
            <circle cx={8 * s} cy={-18 * s} r={4.5 * s} fill="#4CAF72" />
          </g>
        ) : null}
      </g>
      {/* the rig's own thumb over the edge: same size and ink as its mitten */}
      <ellipse cx={-9 * s} cy={-12 * s} rx={5.5 * s} ry={9 * s} transform={`rotate(-20 ${-9 * s} ${-12 * s})`} fill={HERO_LOOK.hand} stroke={HERO_LOOK.line} strokeWidth={4 * s} />
      {bz > 0
        ? [-1, 1].map((sd) => (
            <path key={sd} d={`M ${sd * 22 * s} ${-60 * s} q ${sd * 6 * s} ${14 * s} 0 ${28 * s}`} stroke="#CFE6FF" strokeWidth={3 * s} fill="none" strokeLinecap="round" opacity={0.75 * bz} />
          ))
        : null}
    </g>
  );
};

/**
 * A hand entering an insert, built from the rig's own geometry at k times scale 1: the forearm is the rig's limb line
 * (light, with the ink outline 7 wider), the mitten the rig's palm, thumb and knuckle marks. `from` is off frame
 * (toward the elbow), `at` the wrist. thumb (0..1) presses the thumb down for a tap. side: which way the thumb sits.
 */
export const InsertHand: React.FC<{ from: XY; at: XY; k: number; thumb?: number; side?: 1 | -1; look?: Look; rim?: string }> = ({ from, at, k, thumb = 0, side = -1, look = HERO_LOOK, rim = 'rimBlue' }) => {
  const ang = (Math.atan2(at.x - from.x, at.y - from.y) * 180) / Math.PI; // 0 = pointing down
  const d = `M ${from.x} ${from.y} L ${at.x} ${at.y}`;
  const tA = side * 10 - side * thumb * 3;
  const tY = 3 + thumb * 5;
  return (
    <g filter={`url(#${rim})`}>
      <path d={d} stroke={look.line} strokeWidth={(LIMB_W + 7) * k} strokeLinecap="round" fill="none" />
      <path d={d} stroke={look.limb} strokeWidth={LIMB_W * k} strokeLinecap="round" fill="none" />
      <g transform={`translate(${at.x} ${at.y}) rotate(${-ang}) scale(${k})`}>
        <ellipse cx={tA} cy={tY} rx={5.5} ry={9} transform={`rotate(${side * -28} ${tA} ${tY})`} fill={look.hand} stroke={look.line} strokeWidth={4} />
        <ellipse cx={0} cy={PALM.cy} rx={PALM.rx} ry={PALM.ry} fill={look.hand} stroke={look.line} strokeWidth={4} />
        <path d="M -4 17 L -4 23 M 3 18 L 3 24" stroke={look.line} strokeWidth={2} opacity={0.45} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** Where the thumb tip of an InsertHand is, to aim a tap. */
export const thumbTip = (from: XY, at: XY, k: number, side: 1 | -1 = -1): XY => {
  const a = Math.atan2(at.x - from.x, at.y - from.y);
  // local (side*10, 3 + 9) rotated by -a about the wrist; local y runs along the forearm direction
  const lx = side * 12;
  const ly = 13;
  return { x: at.x + k * (lx * Math.cos(a) + ly * Math.sin(a)), y: at.y + k * (-lx * Math.sin(a) + ly * Math.cos(a)) };
};

/** The hero's feet and shins seen from above (S1, S10): the rig's teal shoes and light legs at k times scale 1. */
export const TopFeet: React.FC<{ k: number; look?: Look }> = ({ k, look = HERO_LOOK }) => {
  const feet = [
    { x: 520, y: 1330, r: -24 },
    { x: 640, y: 1420, r: -16 },
  ];
  return (
    <g>
      {feet.map((ft, i) => (
        <g key={i} transform={`translate(${ft.x} ${ft.y}) rotate(${ft.r})`}>
          {/* the shin, running back toward the hero, off frame */}
          <path d={`M 0 ${30 * k} L 0 ${400 * k}`} stroke={look.line} strokeWidth={(12 + 7) * k} strokeLinecap="round" />
          <path d={`M 0 ${30 * k} L 0 ${400 * k}`} stroke={look.limb} strokeWidth={12 * k} strokeLinecap="round" />
          {/* the shoe from above: the rig's 44 x 22 teal shoe, toe forward */}
          <ellipse cx={0} cy={-6 * k} rx={13 * k} ry={24 * k} fill={look.shoe} stroke={look.line} strokeWidth={4 * k} />
          <path d={`M ${-6 * k} ${-4 * k} L ${6 * k} ${-4 * k} M ${-6 * k} ${2 * k} L ${6 * k} ${2 * k}`} stroke={look.line} strokeWidth={1.6 * k} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
    </g>
  );
};

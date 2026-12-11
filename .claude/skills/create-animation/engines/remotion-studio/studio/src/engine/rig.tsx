import React from 'react';
import { lerp, easeInOut } from './anim';

// The cast, drawn entirely in code: one rig, and a costume (a Look) per character. Every character is built
// once here, so they look identical in every shot: that's the "drawn, not guessed" point. Original
// characters only: never a channel's own hero or anything that resembles a famous cartoon character.

export const C = {
  skin: '#F6EFE3',
  skinShade: '#E2D3BE',
  ink: '#1D2033',
  jacket: '#F2B33D',
  jacketShade: '#D4922A',
  shoe: '#2FB7A6',
  orange: '#FF8A3D',
  limb: '#EFE2CC',
};

/** A costume for the rig: the same body and animation, different colours and one optional extra piece. */
export type Look = {
  skin: string;
  skinShade: string;
  hand: string;
  jacket: string;
  jacketShade: string;
  accent: string;
  limb: string;
  line: string;
  shoe: string;
  face: string;
  hair: string;
  pants?: string; // the legs, when they differ from the sleeves (`limb` colours both when unset)
  sole?: string; // the shoe's sole (a light rubber sole when unset)
  cheek?: string; // a soft blush under the eyes (none when unset)
  lining?: string; // the inside of the hood, framing the face (hood looks only; a dark shade when unset)
  extra?: 'hood' | 'curls' | 'bunches' | 'bob' | 'suit';
};
export type CastName = 'pip' | 'pipHood' | 'pipInk' | 'mo' | 'sis' | 'mom' | 'suit';
export const LOOKS: Record<CastName, Look> = {
  // A: Pip as built, in the mustard vest: light limbs with a dark outline so they read on the dark sets
  pip: { skin: C.skin, skinShade: C.skinShade, hand: C.skin, jacket: C.jacket, jacketShade: C.jacketShade, accent: C.jacketShade, limb: C.limb, pants: '#3B4258', line: C.ink, shoe: C.shoe, face: C.ink, hair: C.ink, cheek: '#F2A48C' },
  // B (the hero): Pip in a dark pullover hoodie, mustard drawstrings and a mustard-lined hood that frames the face,
  // slate trousers so hoodie and legs separate. The body goes dark and catches the rim light; the head stays the
  // brightest thing and the mustard is the one saturated colour.
  pipHood: { skin: C.skin, skinShade: C.skinShade, hand: C.skin, jacket: '#2E2B3D', jacketShade: '#221F2D', accent: C.jacket, limb: '#2E2B3D', pants: '#3B4258', line: '#121019', shoe: C.shoe, face: C.ink, hair: '#2A2433', cheek: '#F2A48C', lining: C.jacket, extra: 'hood' },
  // C: a dark head with light features, the genre's high-contrast convention, in Pip's mustard
  pipInk: { skin: '#26232F', skinShade: '#1C1A24', hand: '#26232F', jacket: C.jacket, jacketShade: C.jacketShade, accent: C.jacketShade, limb: '#26232F', line: '#121019', shoe: C.shoe, face: '#F6EFE3', hair: '#26232F' },
  // Mo, Pip's friend: a second recurring character with his own costume (curly hair, headphones round his neck)
  mo: { skin: '#C98E68', skinShade: '#B07A58', hand: '#C98E68', jacket: '#5E6E46', jacketShade: '#4C5A38', accent: '#E9C46A', limb: '#3A3446', line: '#1A1622', shoe: '#D9534F', face: C.ink, hair: '#2A1C18', cheek: '#B8644C', extra: 'curls' },
  // the formula's recurring cast (beats 5 and 6): Pip's little sister (draw her at about 0.7 of Pip's scale), his mum,
  // and the man in a suit who notices the power. All three are ours: plain shapes, no famous silhouettes.
  sis: { skin: C.skin, skinShade: C.skinShade, hand: C.skin, jacket: '#3E8C86', jacketShade: '#2F6E69', accent: '#F28C6A', limb: '#3A3446', line: '#14121C', shoe: '#F28C6A', face: C.ink, hair: '#3A2620', cheek: '#F29A86', extra: 'bunches' },
  mom: { skin: C.skin, skinShade: C.skinShade, hand: C.skin, jacket: '#8A5A6A', jacketShade: '#704858', accent: '#E9C46A', limb: '#3A3446', line: '#14121C', shoe: '#5A4A6A', face: C.ink, hair: '#5A3226', cheek: '#EE9F8A', extra: 'bob' },
  suit: { skin: '#D9C6AE', skinShade: '#C2AE96', hand: '#D9C6AE', jacket: '#2B2F3A', jacketShade: '#20232C', accent: '#A8323E', limb: '#2B2F3A', line: '#0E0F14', shoe: '#14151A', sole: '#3A3B44', face: C.ink, hair: '#17141A', extra: 'suit' },
};

/** One outline weight for the whole cast, at scale 1 (visual-grammar §2a), so every character matches in every shot. */
export const INK = 7;

// ---------- the hero ----------
/** Mitten hands: open (a palm and a thumb) or pointing (a fist with the index finger out). */
export type HandKind = 'open' | 'point';
export type Expr = 'neutral' | 'happy' | 'smug' | 'shock' | 'worried' | 'oops' | 'cool' | 'dizzy' | 'tired';
export type Limb = { a: number; b: number }; // a: upper segment angle, b: bend of the lower segment (degrees)
export type Pose = {
  x: number;
  y: number; // hip point
  scale: number;
  facing: 1 | -1;
  tilt: number; // torso lean around the hips, degrees, + leans screen-right
  spin: number; // whole-body rotation around the chest (tumbles)
  headTilt: number;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
  expr: Expr;
  blink: number; // 0 open, 1 shut
  look: number; // -1..1 eye offset
  glasses: number; // 0..1
  yaw: number; // -1 profile facing screen-left, 0 front, 1 profile facing screen-right
  squash: number; // + squashes (landing), - stretches (jump), about the feet
  handL: HandKind;
  handR: HandKind;
  sway: number; // secondary motion: how far loose things (the hood's drawstrings) swing, degrees-ish
  glint?: number; // 0..1 the eyes light up in the power's colour (set it after poseAt: it isn't interpolated)
  glintColor?: string;
};

export const basePose: Pose = {
  x: 960,
  y: 700,
  scale: 1,
  facing: 1,
  tilt: 0,
  spin: 0,
  headTilt: 0,
  armL: { a: 10, b: -8 },
  armR: { a: 10, b: -8 },
  legL: { a: 5, b: 0 },
  legR: { a: -5, b: 0 },
  expr: 'neutral',
  blink: 0,
  look: 0,
  glasses: 0,
  yaw: 0,
  squash: 0,
  handL: 'open',
  handR: 'open',
  sway: 0,
};

type Key = { f: number; p: Partial<Pose>; ease?: (t: number) => number };

const mixLimb = (a: Limb, b: Limb, t: number): Limb => ({ a: lerp(a.a, b.a, t), b: lerp(a.b, b.b, t) });

/** Interpolates every numeric part of a pose between keys; the face swaps (never morphs) at its key. */
export const poseAt = (f: number, keys: Key[], from: Pose = basePose): Pose => {
  // resolve each key into a full pose, carrying values forward
  const full: { f: number; p: Pose; ease?: (t: number) => number }[] = [];
  let cur = from;
  for (const k of keys) {
    cur = { ...cur, ...k.p };
    full.push({ f: k.f, p: cur, ease: k.ease });
  }
  if (f <= full[0].f) return full[0].p;
  for (let i = 0; i < full.length - 1; i++) {
    const A = full[i];
    const B = full[i + 1];
    if (f <= B.f) {
      const t = (B.ease ?? easeInOut)((f - A.f) / Math.max(1e-6, B.f - A.f));
      return {
        x: lerp(A.p.x, B.p.x, t),
        y: lerp(A.p.y, B.p.y, t),
        scale: lerp(A.p.scale, B.p.scale, t),
        facing: t < 0.5 ? A.p.facing : B.p.facing,
        tilt: lerp(A.p.tilt, B.p.tilt, t),
        spin: lerp(A.p.spin, B.p.spin, t),
        headTilt: lerp(A.p.headTilt, B.p.headTilt, t),
        armL: mixLimb(A.p.armL, B.p.armL, t),
        armR: mixLimb(A.p.armR, B.p.armR, t),
        legL: mixLimb(A.p.legL, B.p.legL, t),
        legR: mixLimb(A.p.legR, B.p.legR, t),
        expr: A.p.expr, // a face swaps when its own key lands, so hold the earlier one
        handL: A.p.handL,
        handR: A.p.handR,
        blink: lerp(A.p.blink, B.p.blink, t),
        look: lerp(A.p.look, B.p.look, t),
        glasses: lerp(A.p.glasses, B.p.glasses, t),
        yaw: lerp(A.p.yaw, B.p.yaw, t),
        squash: lerp(A.p.squash, B.p.squash, t),
        sway: lerp(A.p.sway, B.p.sway, t),
      };
    }
  }
  return full[full.length - 1].p;
};

// body measurements (local space: hips at 0,0, y down)
const UPPER_ARM = 62;
const FORE_ARM = 58;
const THIGH = 72;
const SHIN = 68;
const SHOULDER = { x: 42, y: -108 };
const HIP = { x: 17, y: 0 };
export const HEAD = { x: 0, y: -176, r: 62 };
export const LEG_LEN = THIGH + SHIN;

const rad = (d: number) => (d * Math.PI) / 180;
type P = { x: number; y: number };
const rot = (p: P, deg: number, c: P = { x: 0, y: 0 }): P => {
  const r = rad(deg);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(r) - dy * Math.sin(r), y: c.y + dx * Math.sin(r) + dy * Math.cos(r) };
};

/** Joint positions in local space (before the hip translate/scale), so scenes can attach props to hands. */
export const joints = (pose: Pose) => {
  const side = (s: 1 | -1, limb: Limb, root: P, l1: number, l2: number, isLeg: boolean) => {
    // arms swing outward (away from the body) on their own side; legs swing forward in the facing direction
    const dir = isLeg ? pose.facing : s;
    const d1 = { x: dir * Math.sin(rad(limb.a)), y: Math.cos(rad(limb.a)) };
    const mid = { x: root.x + d1.x * l1, y: root.y + d1.y * l1 };
    const a2 = limb.a + limb.b;
    const d2 = { x: dir * Math.sin(rad(a2)), y: Math.cos(rad(a2)) };
    return { root, mid, end: { x: mid.x + d2.x * l2, y: mid.y + d2.y * l2 } };
  };
  const torsoRot = (p: P) => rot(p, pose.tilt);
  const sp = limbSpread(pose.yaw);
  const shL = { x: -SHOULDER.x * sp + pose.yaw * 6, y: SHOULDER.y };
  const shR = { x: SHOULDER.x * sp + pose.yaw * 6, y: SHOULDER.y };
  const armL = side(-1, pose.armL, shL, UPPER_ARM, FORE_ARM, false);
  const armR = side(1, pose.armR, shR, UPPER_ARM, FORE_ARM, false);
  const legL = side(-1, pose.legL, { x: -HIP.x * sp, y: 0 }, THIGH, SHIN, true);
  const legR = side(1, pose.legR, { x: HIP.x * sp, y: 0 }, THIGH, SHIN, true);
  const r = (o: { root: P; mid: P; end: P }) => ({ root: torsoRot(o.root), mid: torsoRot(o.mid), end: torsoRot(o.end) });
  return { armL: r(armL), armR: r(armR), legL, legR, head: torsoRot(HEAD) };
};

/** How wide the body reads as it turns: full width face-on, about 60% in profile. */
export const turnWidth = (yaw: number) => 1 - 0.4 * Math.min(1, Math.abs(yaw));
/** Shoulders and hips close up as he turns, so in profile the limbs overlap the body. */
export const limbSpread = (yaw: number) => 1 - 0.85 * Math.min(1, Math.abs(yaw));

/** Face swaps happen through a blink: two frames shut either side of each change, as in the genre. */
export const faceAt = (f: number, keys: [number, Expr][]): { expr: Expr; blink: number } => {
  let expr = keys[0][1];
  let blink = 0;
  for (let i = 0; i < keys.length; i++) {
    const [k, e] = keys[i];
    if (f >= k) expr = e;
    if (i > 0 && f >= k - 2 && f < k + 1) blink = 1;
  }
  return { expr, blink };
};

/** A local point to world space, for attaching props (the mug in Pip's hand). */
export const toWorld = (pose: Pose, p: P): P => {
  const spun = rot(p, pose.spin, { x: 0, y: -90 });
  return { x: pose.x + spun.x * pose.scale, y: pose.y + spun.y * pose.scale };
};

/** Straight-arm reach: the right arm angle (local) that points the hand at a world target. */
export const reachAngle = (pose: Pose, target: P) => {
  const sh = toWorld(pose, rot({ x: SHOULDER.x * limbSpread(pose.yaw) + pose.yaw * 6, y: SHOULDER.y }, pose.tilt));
  const world = (Math.atan2(target.x - sh.x, target.y - sh.y) * 180) / Math.PI; // 0 = straight down
  return world - pose.tilt;
};

/** Relative brightness of a #rrggbb colour, 0 (black) to 1 (white). */
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

const Face: React.FC<{ expr: Expr; blink: number; look: number; glasses: number; yaw?: number; ink?: string; glint?: number; glintColor?: string; cheek?: string }> = ({ expr, blink, look, glasses, yaw = 0, ink = C.ink, glint = 0, glintColor = '#8FF0FF', cheek }) => {
  const ex = look * 7;
  const catchlight = lum(ink) < 0.4; // a white sparkle in dark eyes; a light-featured face (look C) has none
  const ay = Math.min(1, Math.abs(yaw));
  const farHidden = ay > 0.72;
  const farSide = yaw > 0 ? -1 : 1; // facing screen-right hides the screen-left eye
  const eyeY = HEAD.y - 4;
  // heavy lids: half shut when smug or cool, more than half when tired (with dark rings under the eyes)
  const lid = expr === 'smug' || expr === 'cool' ? 0.45 : expr === 'tired' ? 0.58 : 0;
  const open = Math.max(0.08, 1 - Math.max(blink, lid));
  const eye = (cx: number) => {
    if (farHidden && Math.sign(cx) === farSide) return null;
    if (expr === 'happy') return <path d={`M ${cx - 10} ${eyeY + 3} Q ${cx} ${eyeY - 9} ${cx + 10} ${eyeY + 3}`} stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (expr === 'oops') return <path d={`M ${cx - 9} ${eyeY - 6} L ${cx + 4} ${eyeY} L ${cx - 9} ${eyeY + 6}`} transform={cx > 0 ? `translate(${2 * cx},0) scale(-1,1)` : undefined} stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (expr === 'dizzy') return <g stroke={ink} strokeWidth={5} strokeLinecap="round"><path d={`M ${cx - 7} ${eyeY - 7} L ${cx + 7} ${eyeY + 7} M ${cx + 7} ${eyeY - 7} L ${cx - 7} ${eyeY + 7}`} /></g>;
    // shut (a blink's middle frame, or asleep): the closed lid's curve, with the tired rings kept
    if (blink >= 0.95)
      return (
        <g>
          <path d={`M ${cx - 12} ${eyeY + 1} Q ${cx} ${eyeY + 8} ${cx + 12} ${eyeY + 1}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          {expr === 'tired' ? <path d={`M ${cx - 12} ${eyeY + 15} Q ${cx} ${eyeY + 22} ${cx + 12} ${eyeY + 15}`} stroke="#8C7AA6" strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.85} /> : null}
        </g>
      );
    const big = expr === 'shock';
    const rx = big ? 11 : 7;
    const ry = (big ? 13 : 10) * open;
    return (
      <g>
        <ellipse cx={cx + ex} cy={eyeY + (lid ? 3 : 0)} rx={rx} ry={ry} fill={ink} />
        {big && open > 0.5 ? <circle cx={cx + ex + 3.5} cy={eyeY - 4} r={3.4} fill="#fff" /> : null}
        {!big && !lid && catchlight && open > 0.6 ? <circle cx={cx + ex + 2.2} cy={eyeY - 3.6} r={2.2} fill="#fff" /> : null}
        {lid ? <path d={expr === 'tired' ? `M ${cx - 13} ${eyeY - 1} Q ${cx} ${eyeY - 5} ${cx + 13} ${eyeY - 1}` : `M ${cx - 12} ${eyeY - 4} L ${cx + 12} ${eyeY - 2}`} stroke={ink} strokeWidth={4} strokeLinecap="round" fill="none" /> : null}
        {expr === 'tired' ? <path d={`M ${cx - 12} ${eyeY + 14} Q ${cx} ${eyeY + 21} ${cx + 12} ${eyeY + 14}`} stroke="#8C7AA6" strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.85} /> : null}
      </g>
    );
  };
  const brows: Record<Expr, string> = {
    neutral: '',
    happy: '',
    smug: `M -34 ${eyeY - 22} L -12 ${eyeY - 20} M 12 ${eyeY - 26} L 34 ${eyeY - 30}`,
    shock: `M -32 ${eyeY - 28} Q -21 ${eyeY - 36} -10 ${eyeY - 29} M 10 ${eyeY - 29} Q 21 ${eyeY - 36} 32 ${eyeY - 28}`,
    worried: `M -32 ${eyeY - 18} L -12 ${eyeY - 26} M 12 ${eyeY - 26} L 32 ${eyeY - 18}`,
    oops: `M -32 ${eyeY - 20} L -12 ${eyeY - 16} M 12 ${eyeY - 16} L 32 ${eyeY - 20}`,
    cool: '',
    dizzy: '',
    tired: `M -33 ${eyeY - 17} Q -22 ${eyeY - 21} -11 ${eyeY - 19} M 11 ${eyeY - 19} Q 22 ${eyeY - 21} 33 ${eyeY - 17}`,
  };
  const mY = HEAD.y + 28;
  const mouth: Record<Expr, React.ReactNode> = {
    neutral: <path d={`M -10 ${mY} Q 0 ${mY + 4} 10 ${mY}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
    happy: <path d={`M -18 ${mY - 4} Q 0 ${mY + 20} 18 ${mY - 4} Z`} fill={ink} />,
    smug: <path d={`M -12 ${mY + 2} Q 4 ${mY + 8} 16 ${mY - 6}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
    shock: <ellipse cx={0} cy={mY + 4} rx={10} ry={14} fill={ink} />,
    worried: <path d={`M -16 ${mY + 4} Q -8 ${mY - 4} 0 ${mY + 4} Q 8 ${mY + 12} 16 ${mY + 4}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
    oops: <g><rect x={-18} y={mY - 6} width={36} height={16} rx={6} fill={ink} /><path d={`M -14 ${mY + 2} L 14 ${mY + 2}`} stroke="#fff" strokeWidth={3} /></g>,
    cool: <path d={`M -12 ${mY + 2} Q 4 ${mY + 8} 16 ${mY - 6}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
    dizzy: <path d={`M -14 ${mY + 4} Q -7 ${mY - 4} 0 ${mY + 4} Q 7 ${mY + 12} 14 ${mY + 4}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
    tired: <path d={`M -11 ${mY + 4} Q 0 ${mY} 11 ${mY + 4}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
  };
  return (
    <g transform={`translate(${yaw * 30} 0) scale(${1 - 0.28 * ay} 1)`}>
      {/* soft cheeks under the eyes, a little higher when the face smiles */}
      {cheek
        ? [-34, 34].map((cx) =>
            farHidden && Math.sign(cx) === farSide ? null : (
              <ellipse key={`ck${cx}`} cx={cx} cy={eyeY + (expr === 'happy' ? 15 : 19)} rx={10} ry={6} fill={cheek} opacity={0.42} />
            ),
          )
        : null}
      {eye(-21)}
      {eye(21)}
      {brows[expr] ? <path d={brows[expr]} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
      {mouth[expr]}
      {expr === 'shock' || expr === 'oops' ? <path d={`M 52 ${HEAD.y - 30} q 6 10 0 16 q -6 -6 0 -16 Z`} fill="#8FD3FF" /> : null}
      {/* a power lighting the eyes: a soft halo, a bright iris, a white catchlight (none while the lids are shut) */}
      {glint > 0.01 && blink < 0.95
        ? [-21, 21].map((cx) =>
            farHidden && Math.sign(cx) === farSide ? null : (
              <g key={`gl${cx}`} opacity={Math.min(1, glint)}>
                <circle cx={cx + ex} cy={eyeY} r={17} fill={glintColor} opacity={0.2} />
                <circle cx={cx + ex} cy={eyeY} r={12} fill={glintColor} opacity={0.28} />
                <ellipse cx={cx + ex} cy={eyeY + (lid ? 3 : 0)} rx={8} ry={Math.max(2, 11 * open)} fill={glintColor} />
                <circle cx={cx + ex + 2.5} cy={eyeY - 3} r={2.6} fill="#FFFFFF" />
              </g>
            ),
          )
        : null}
      {glasses > 0.01 ? (
        <g opacity={glasses} transform={`translate(0 ${(1 - glasses) * -60})`}>
          {/* classic shades: a full bar across, two big lenses, one bright glint so it reads at feed size */}
          <path d={`M -58 ${eyeY - 12} L 58 ${eyeY - 12}`} stroke={ink} strokeWidth={6} strokeLinecap="round" />
          <path d={`M -50 ${eyeY - 14} L -6 ${eyeY - 14} L -10 ${eyeY + 8} Q -28 ${eyeY + 18} -46 ${eyeY + 8} Z`} fill="#0D0F1C" stroke={ink} strokeWidth={3} />
          <path d={`M 6 ${eyeY - 14} L 50 ${eyeY - 14} L 46 ${eyeY + 8} Q 28 ${eyeY + 18} 10 ${eyeY + 8} Z`} fill="#0D0F1C" stroke={ink} strokeWidth={3} />
          <path d={`M -40 ${eyeY + 2} L -26 ${eyeY - 10} M 16 ${eyeY + 2} L 30 ${eyeY - 10}`} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
        </g>
      ) : null}
    </g>
  );
};

export const Hero: React.FC<{ pose: Pose; shadow?: number; rimId?: string; look?: Look }> = ({ pose, shadow = 1, rimId = 'rimR', look = LOOKS.pipHood }) => {
  const j = joints(pose);
  const L = look;
  const uid = `rig${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const ay = Math.min(1, Math.abs(pose.yaw));
  const hood = L.extra === 'hood';
  const HY = HEAD.y;
  // limbs: a colour core over an ink edge, so they read on the dark sets (navy limbs vanished on navy walls)
  const limb = (o: { root: P; mid: P; end: P }, w: number, colour: string) => {
    const d = `M ${o.root.x} ${o.root.y} L ${o.mid.x} ${o.mid.y} L ${o.end.x} ${o.end.y}`;
    return (
      <g>
        <path d={d} stroke={L.line} strokeWidth={w + INK * 1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={colour} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  // an arm: the sleeve, on a suit a white shirt cuff showing at the wrist, then the hand
  const arm = (o: { root: P; mid: P; end: P }, side: 1 | -1, kind: HandKind) => {
    let cuff: React.ReactNode = null;
    if (L.extra === 'suit') {
      const len = Math.hypot(o.end.x - o.mid.x, o.end.y - o.mid.y) || 1;
      const a = { x: o.end.x - ((o.end.x - o.mid.x) / len) * 14, y: o.end.y - ((o.end.y - o.mid.y) / len) * 14 };
      const d = `M ${a.x} ${a.y} L ${o.end.x} ${o.end.y}`;
      cuff = (
        <g>
          <path d={d} stroke={L.line} strokeWidth={10 + INK * 1.5} fill="none" />
          <path d={d} stroke="#EDE8DE" strokeWidth={10} fill="none" />
        </g>
      );
    }
    return (
      <>
        {limb(o, 10, L.limb)}
        {cuff}
        {hand(o, side, kind)}
      </>
    );
  };
  // a low sneaker with a light rubber sole, toe in the facing direction; foreshortened when the body faces us
  const shoe = (o: { end: P }) => {
    const k = pose.facing * (0.62 + 0.38 * ay);
    const X = (v: number) => o.end.x + v * k;
    const Y = (v: number) => o.end.y + v;
    return (
      <g>
        <path
          d={`M ${X(-15)} ${Y(-4)} Q ${X(-16)} ${Y(-13)} ${X(-5)} ${Y(-13)} Q ${X(5)} ${Y(-13)} ${X(11)} ${Y(-7)} Q ${X(27)} ${Y(-5)} ${X(31)} ${Y(3)} L ${X(31)} ${Y(8)} L ${X(-16)} ${Y(8)} Z`}
          fill={L.shoe}
          stroke={L.line}
          strokeWidth={INK}
          strokeLinejoin="round"
        />
        <path
          d={`M ${X(-18)} ${Y(6)} L ${X(33)} ${Y(6)} Q ${X(35)} ${Y(15)} ${X(28)} ${Y(15)} L ${X(-13)} ${Y(15)} Q ${X(-19)} ${Y(15)} ${X(-18)} ${Y(6)} Z`}
          fill={L.sole ?? '#EFE8DC'}
          stroke={L.line}
          strokeWidth={INK}
          strokeLinejoin="round"
        />
      </g>
    );
  };
  // a mitten along the forearm: the palm, the thumb toward the body, two knuckle marks; or a pointing fist
  const hand = (o: { mid: P; end: P }, side: 1 | -1, kind: HandKind) => {
    const ang = (Math.atan2(o.end.x - o.mid.x, o.end.y - o.mid.y) * 180) / Math.PI;
    const hw = INK * 0.8;
    return (
      <g transform={`translate(${o.end.x} ${o.end.y}) rotate(${-ang})`}>
        {kind === 'point' ? (
          <g>
            <rect x={-4.5} y={10} width={9} height={25} rx={4.5} fill={L.hand} stroke={L.line} strokeWidth={hw} />
            <path d="M -12 -2 Q -15 15 -6 19 L 7 19 Q 15 15 12 -2 Z" fill={L.hand} stroke={L.line} strokeWidth={hw} strokeLinejoin="round" />
            <ellipse cx={side * 11} cy={6} rx={5} ry={7.5} fill={L.hand} stroke={L.line} strokeWidth={hw} />
          </g>
        ) : (
          <g>
            <ellipse cx={side * 11} cy={3} rx={6} ry={9.5} transform={`rotate(${side * -28} ${side * 11} 3)`} fill={L.hand} stroke={L.line} strokeWidth={hw} />
            <ellipse cx={0} cy={10} rx={12} ry={15.5} fill={L.hand} stroke={L.line} strokeWidth={hw} />
            <path d="M -4 18 L -4 24 M 3 19 L 3 25" stroke={L.line} strokeWidth={2.2} opacity={0.45} strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  };

  // the body: one rounded block from the shoulders to the hips, drawn at its turned width (strokes stay even)
  const kw = turnWidth(pose.yaw);
  const X = (v: number) => v * kw + pose.yaw * 6; // the outline
  // What sits on the clothes (pocket, hem, zip, tie, drawstrings, the hood's opening) turns with the body instead of
  // staying flat to the screen: the body is an oval 45 wide and 27 deep, turned by yaw (1 = a quarter turn). A point
  // `u` across the front (-45..45 seen face-on) slides round toward the side he faces and stops at the body's edge.
  const th = (Math.max(-1, Math.min(1, pose.yaw)) * Math.PI) / 2;
  const sinT = Math.sin(th);
  const cosT = Math.cos(th);
  const BW = 45;
  const BD = 27;
  const edge = Math.atan2(BW * Math.abs(cosT), BD * Math.abs(sinT)); // where the oval turns away from us
  const uHi = sinT > 0 ? BW * Math.sin(edge) : BW;
  const uLo = sinT < 0 ? -BW * Math.sin(edge) : -BW;
  const onFront = (u: number) => u >= uLo - 0.5 && u <= uHi + 0.5;
  const F = (u: number) => {
    const c = Math.min(uHi, Math.max(uLo, u));
    return c * cosT + BD * Math.sqrt(Math.max(0, 1 - (c / BW) ** 2)) * sinT + pose.yaw * 6;
  };
  // all the way round the oval (the hem): angle `a` (0 = front centre), its screen x, how near it comes to us
  const ringX = (a: number) => BW * Math.sin(a) * cosT + BD * Math.cos(a) * sinT + pose.yaw * 6;
  const ringNear = (a: number) => -BW * Math.sin(a) * sinT + BD * Math.cos(a) * cosT;
  const a0 = Math.atan2(BW * cosT, BD * sinT); // the visible half of the ring runs from a0 - PI to a0
  const ring = (n: number) => Array.from({ length: n + 1 }, (_, i) => a0 - Math.PI + (Math.PI * i) / n);
  const hemY = (a: number) => -12 + (3.5 * Math.max(0, ringNear(a))) / BD; // nearer points sit lower: seen from a little above
  const body = `M ${X(-40)} -117 Q ${X(0)} -127 ${X(40)} -117 Q ${X(50)} -113 ${X(49)} -100 L ${X(45)} -8 Q ${X(45)} 4 ${X(34)} 5 Q ${X(0)} 10 ${X(-34)} 5 Q ${X(-45)} 4 ${X(-45)} -8 L ${X(-49)} -100 Q ${X(-50)} -113 ${X(-40)} -117 Z`;
  const shade = `M ${X(14)} -124 Q ${X(34)} -124 ${X(40)} -117 Q ${X(50)} -113 ${X(49)} -100 L ${X(45)} -8 Q ${X(45)} 4 ${X(34)} 5 Q ${X(24)} 7.5 ${X(14)} 8.5 Q ${X(20)} -58 ${X(14)} -124 Z`;
  const pocket = `M ${F(-31)} -12 L ${F(-23)} -46 Q ${F(0)} -51 ${F(23)} -46 L ${F(31)} -12`;
  const torso = (
    <g transform={`rotate(${pose.tilt})`}>
      <defs>
        <clipPath id={`${uid}b`}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={L.jacket} />
      <path d={shade} fill={L.jacketShade} opacity={0.55} />
      <g clipPath={`url(#${uid}b)`}>
        {hood ? (
          // a pullover: a kangaroo pocket and a ribbed hem, no zip
          <g>
            <path d={`${pocket} Z`} fill={L.jacketShade} opacity={0.6} />
            <path d={pocket} stroke={L.line} strokeWidth={INK * 0.6} fill="none" strokeLinejoin="round" />
            {onFront(-21) && onFront(21) ? <path d={`M ${F(-21)} -45 Q ${F(0)} -49 ${F(21)} -45`} stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={2.5} fill="none" strokeLinecap="round" /> : null}
            <path d={ring(16).map((a, i) => `${i ? 'L' : 'M'} ${ringX(a)} ${hemY(a)}`).join(' ')} stroke={L.line} strokeWidth={INK * 0.6} fill="none" strokeLinejoin="round" />
            <path
              d={Array.from({ length: 22 }, (_, k) => (k * 2 * Math.PI) / 22)
                .filter((a) => ringNear(a) > 5)
                .map((a) => `M ${ringX(a)} ${hemY(a) + 5} L ${ringX(a)} ${hemY(a) + 13}`)
                .join(' ')}
              stroke={L.line}
              strokeWidth={2}
              opacity={0.4}
              strokeLinecap="round"
            />
          </g>
        ) : onFront(0) ? (
          <path d={`M ${F(0)} -118 L ${F(0)} 7`} stroke={L.jacketShade} strokeWidth={4} />
        ) : null}
        {L.extra === 'suit' ? (
          // a white shirt and a tie in the V of the jacket, notched lapels, two buttons on the closing edge, flap
          // pockets and a breast pocket: all of it on the turning body, so a turned suit shows its side, not its front
          <g>
            <path d={`M ${F(-24)} -118 L ${F(0)} -54 L ${F(24)} -118 Z`} fill="#EDE8DE" />
            <path d={`M ${F(-7)} -114 L ${F(7)} -114 L ${F(9)} -100 L ${F(5)} -64 L ${F(0)} -56 L ${F(-5)} -64 L ${F(-9)} -100 Z`} fill={L.accent} />
            {[-1, 1].map((sd) => (
              <path
                key={`lapel${sd}`}
                d={`M ${F(sd * 24)} -118 L ${F(sd * 2)} -56 L ${F(sd * 15)} -76 L ${F(sd * 33)} -100 L ${F(sd * 27)} -104 L ${F(sd * 35)} -112 L ${F(sd * 33)} -120 Z`}
                fill={L.jacketShade}
                stroke={L.line}
                strokeWidth={INK * 0.55}
                strokeLinejoin="round"
              />
            ))}
            <path d={`M ${F(0)} -54 L ${F(0)} 7`} stroke={L.line} strokeWidth={INK * 0.55} />
            {onFront(4) ? [-40, -22].map((y) => <circle key={`btn${y}`} cx={F(4)} cy={y} r={3.4} fill={L.jacketShade} stroke={L.line} strokeWidth={2} />) : null}
            {[-1, 1].map((sd) => (
              <path key={`flap${sd}`} d={`M ${F(sd * 16)} -28 L ${F(sd * 38)} -28 L ${F(sd * 38)} -19 L ${F(sd * 16)} -19 Z`} fill={L.jacketShade} stroke={L.line} strokeWidth={INK * 0.5} strokeLinejoin="round" />
            ))}
            {onFront(18) ? <path d={`M ${F(18)} -92 L ${F(32)} -92`} stroke={L.line} strokeWidth={INK * 0.5} strokeLinecap="round" /> : null}
          </g>
        ) : hood ? null : (
          <path d={`M ${F(-22)} -119 Q ${F(0)} -101 ${F(22)} -119`} stroke={L.accent} strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
      </g>
      <path d={body} fill="none" stroke={L.line} strokeWidth={INK} strokeLinejoin="round" />
    </g>
  );

  // the hood: fabric round the head, and an opening (lined in mustard on Pip) that frames the face. The opening turns
  // with him like the clothes: face-on it rings the whole face; turned, it narrows and slides toward the side he
  // faces, and the hood's side covers the back of the head, so in profile we see the side of a hood, not its front.
  const ell = (x: number, y: number, rx: number, ry: number) => `M ${x - rx} ${y} A ${rx} ${ry} 0 1 0 ${x + rx} ${y} A ${rx} ${ry} 0 1 0 ${x - rx} ${y} Z`;
  const turn = Math.abs(sinT);
  const faceHole = { cx: 14 * sinT, cy: HY - 2, rx: Math.max(14, 66 * cosT), ry: 67 }; // the lining's inner edge
  const rim = { cx: faceHole.cx, cy: HY - 3, rx: faceHole.rx + 10 + 5 * turn, ry: 76 }; // the lining's outer edge, where the fabric starts
  const back = pose.yaw >= 0 ? 1 : -1; // the head's back is on the other side from where he faces
  const sweep = back > 0 ? 0 : 1;
  type E = { cx: number; cy: number; rx: number; ry: number };
  const backArc = (e: E) => `M ${e.cx} ${e.cy - e.ry} A ${e.rx} ${e.ry} 0 0 ${sweep} ${e.cx} ${e.cy + e.ry}`;
  const behind = (e: E) => `M ${e.cx} ${e.cy - 200} L ${e.cx} ${e.cy - e.ry} A ${e.rx} ${e.ry} 0 0 ${sweep} ${e.cx} ${e.cy + e.ry} L ${e.cx} ${e.cy + 200} L ${e.cx - back * 300} ${e.cy + 200} L ${e.cx - back * 300} ${e.cy - 200} Z`;
  // the hood's outline narrows a little and slides back as he turns, so in profile its front sits flush with the face
  const hx = (v: number) => v * (1 - 0.18 * turn) - pose.yaw * 10;
  const hoodBack = hood ? (
    <g>
      <g transform={`rotate(${pose.tilt}) rotate(${pose.headTilt} 0 ${HY + 40})`}>
        <path
          d={`M ${hx(-79)} ${HY + 22} C ${hx(-96)} ${HY - 40} ${hx(-62)} ${HY - 90} ${hx(0)} ${HY - 90} C ${hx(62)} ${HY - 90} ${hx(96)} ${HY - 40} ${hx(79)} ${HY + 22} Q ${hx(66)} -98 ${hx(0)} -103 Q ${hx(-66)} -98 ${hx(-79)} ${HY + 22} Z`}
          fill={L.jacket}
          stroke={L.line}
          strokeWidth={INK}
          strokeLinejoin="round"
        />
        <path d={`M ${hx(-64)} ${HY - 40} Q ${hx(-48)} ${HY - 80} ${hx(0)} ${HY - 82}`} stroke="#FFFFFF" strokeOpacity={0.1} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`rotate(${pose.tilt}) rotate(${pose.headTilt * 0.5} 0 ${HY + 40})`}>
        {(() => {
          // the drawstrings hang from the opening at the front of the chest, so they go round with it; the one on the
          // far side is drawn first and slips behind as he turns
          const sw = pose.sway * 0.7 - pose.tilt * 0.6;
          const dx = (u: number) => F(u) + 4 * sinT;
          const strings = [-12, 12].sort((p, q) => (onFront(p) ? 1 : 0) - (onFront(q) ? 1 : 0) || Math.abs(F(q)) - Math.abs(F(p)));
          return strings.map((u) => {
            const s = Math.sign(u);
            return (
              <g key={u}>
                <path d={`M ${dx(u)} -106 Q ${dx(u + s * 2) + sw * 0.3} -88 ${dx(u + s * 4) + sw} -66`} stroke={L.accent} strokeWidth={5} strokeLinecap="round" fill="none" />
                <rect x={dx(u + s * 4) + sw - 3.5} y={-68} width={7} height={11} rx={3} fill="#D9D2C4" stroke={L.line} strokeWidth={2.5} />
              </g>
            );
          });
        })()}
      </g>
    </g>
  ) : null;

  // the hair over the back of a turned head: everything behind the face's edge (an oval that narrows and slides
  // toward the side he faces, like the hood's opening) down to the temple, then a hairline that curves round
  // behind the ear and down to the nape
  const hairBack = (() => {
    const cx = 16 * sinT;
    const cy = HY - 6;
    const rx = Math.max(26, 80 * cosT);
    const ry = 74;
    const pts = [`M ${cx} ${HY - 200}`, `L ${cx} ${cy - ry}`];
    let ex = cx - back * rx;
    for (let i = 1; i <= 32; i++) {
      const t = -Math.PI / 2 + (Math.PI * i) / 32;
      const y = cy + ry * Math.sin(t);
      if (y > HY - 8) break;
      ex = cx - back * rx * Math.cos(t);
      pts.push(`L ${ex} ${y}`);
    }
    const far = -back * (HEAD.r + 30);
    pts.push(`Q ${ex - back * 6} ${HY + 30} ${far} ${HY + 40}`, `L ${far} ${HY - 200}`, 'Z');
    return pts.join(' ');
  })();
  const head = (
    <g transform={`rotate(${pose.tilt}) rotate(${pose.headTilt} 0 ${HY + 40})`}>
      <defs>
        <clipPath id={`${uid}h`}>
          <circle cx={HEAD.x} cy={HY} r={HEAD.r} />
        </clipPath>
        <clipPath id={`${uid}d`}>
          <circle cx={HEAD.x} cy={HY} r={HEAD.r + INK + 1} />
        </clipPath>
        <clipPath id={`${uid}c`}>
          <circle cx={HEAD.x} cy={HY} r={HEAD.r + 8} />
        </clipPath>
        <clipPath id={`${uid}f`}>
          <circle cx={HEAD.x} cy={HY} r={HEAD.r + INK / 2} />
        </clipPath>
        <clipPath id={`${uid}r`}>
          <path d={ell(rim.cx, rim.cy, rim.rx, rim.ry)} />
        </clipPath>
      </defs>
      {hood ? (
        // the lining behind the face
        <g>
          <path d={ell(rim.cx, rim.cy, rim.rx, rim.ry)} fill={L.lining ?? L.jacketShade} />
          <path d={ell(rim.cx, rim.cy, rim.rx, rim.ry)} fill="none" stroke={L.line} strokeWidth={INK} />
        </g>
      ) : null}
      <circle cx={HEAD.x} cy={HY} r={HEAD.r} fill={L.skin} />
      <path d={`M ${HEAD.x + 14} ${HY + 58} A ${HEAD.r} ${HEAD.r} 0 0 0 ${HEAD.x + 60} ${HY + 14} A 70 70 0 0 1 ${HEAD.x + 14} ${HY + 58} Z`} fill={L.skinShade} />
      {hood ? (
        // a side-swept fringe peeking out under the hood, sliding with the face as he turns
        <g clipPath={`url(#${uid}h)`}>
          <path
            transform={`translate(${pose.yaw * 22} 0)`}
            d={`M -80 ${HY - 90} L 80 ${HY - 90} L 80 ${HY - 64} Q 52 ${HY - 62} 30 ${HY - 54} C 20 ${HY - 50} 10 ${HY - 45} -2 ${HY - 41} C 2 ${HY - 48} -4 ${HY - 52} -12 ${HY - 55} C -22 ${HY - 50} -32 ${HY - 42} -42 ${HY - 36} C -40 ${HY - 44} -46 ${HY - 48} -54 ${HY - 48} Q -70 ${HY - 46} -80 ${HY - 40} Z`}
            fill={L.hair}
          />
        </g>
      ) : null}
      <circle cx={HEAD.x} cy={HY} r={HEAD.r} fill="none" stroke={L.line} strokeWidth={INK} />
      {L.extra === 'bunches' || L.extra === 'bob' || L.extra === 'suit' || hood ? null : (
        <path transform={`translate(${-pose.yaw * 16} 0)`} d={`M -6 ${HY - 60} q 10 -26 30 -18 q -16 2 -14 16 q -8 -10 -16 2 Z`} fill={L.hair} />
      )}
      {L.extra === 'bunches' ? (
        // a fringe cap and two bunches tied with coral bands; the bunches swing a little with sway
        <g>
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`rotate(${pose.sway * 0.5} ${sd * 58} ${HY - 30})`}>
              <circle cx={sd * 72 - pose.yaw * 10} cy={HY - 24} r={24} fill={L.hair} stroke={L.line} strokeWidth={INK} />
              <circle cx={sd * 55 - pose.yaw * 10} cy={HY - 30} r={8} fill={L.accent} />
            </g>
          ))}
          <path transform={`translate(${-pose.yaw * 14} 0)`} d={`M -60 ${HY - 22} Q -62 ${HY - 66} 0 ${HY - 66} Q 62 ${HY - 66} 60 ${HY - 22} Q 40 ${HY - 46} 14 ${HY - 40} Q 0 ${HY - 50} -14 ${HY - 40} Q -40 ${HY - 46} -60 ${HY - 22} Z`} fill={L.hair} />
        </g>
      ) : null}
      {L.extra === 'bob' ? (
        // a chin-length bob framing the face, a side parting
        <path
          transform={`translate(${-pose.yaw * 12} 0)`}
          d={`M -74 ${HY + 34} Q -84 ${HY - 70} 0 ${HY - 72} Q 84 ${HY - 70} 74 ${HY + 34} L 56 ${HY + 34} Q 60 ${HY - 20} 40 ${HY - 40} Q 10 ${HY - 34} -16 ${HY - 48} Q -52 ${HY - 30} -56 ${HY + 34} Z`}
          fill={L.hair}
          stroke={L.line}
          strokeWidth={INK}
          strokeLinejoin="round"
        />
      ) : null}
      {L.extra === 'suit' ? (
        // short combed-back hair with a hard side parting. It turns with the head: the hairline slides with the face,
        // and turned, the hair covers the back of the head down to the nape (kept to the head's round, never sticking out)
        <g clipPath={`url(#${uid}c)`}>
          <path transform={`translate(${pose.yaw * 18} 0)`} d={`M -60 ${HY - 18} Q -64 ${HY - 70} 4 ${HY - 68} Q 64 ${HY - 64} 60 ${HY - 18} Q 52 ${HY - 44} 18 ${HY - 46} L 12 ${HY - 54} L 6 ${HY - 46} Q -44 ${HY - 46} -60 ${HY - 18} Z`} fill={L.hair} />
          {turn > 0.02 ? <path d={hairBack} fill={L.hair} /> : null}
        </g>
      ) : null}
      <Face expr={pose.expr} blink={pose.blink} look={pose.look} glasses={pose.glasses} yaw={pose.yaw} ink={L.face} glint={pose.glint} glintColor={pose.glintColor} cheek={L.cheek} />
      {hood && turn > 0.02 ? (
        // turned: the side of the hood covers the back of the head, its lined edge running down behind the face
        <g clipPath={`url(#${uid}d)`}>
          {/* the lined band between the two edges only (evenodd), so no lining bleeds through the fabric's soft edge */}
          <path d={`${behind(faceHole)} ${behind(rim)}`} fill={L.lining ?? L.jacketShade} fillRule="evenodd" />
          <path d={behind(rim)} fill={L.jacket} />
          <path d={backArc(rim)} fill="none" stroke={L.line} strokeWidth={INK} />
          {/* the face's edge only where it borders the face: above the head the lining just carries on */}
          <g clipPath={`url(#${uid}f)`}>
            <path d={backArc(faceHole)} fill="none" stroke={L.line} strokeWidth={INK} />
          </g>
        </g>
      ) : null}
      {hood ? (
        // the top of the lining in the hood's own shadow: the rim minus itself moved down, kept inside the rim. Drawn
        // once, over both the lining behind the head and the turned band, so the two meet without a seam.
        <g clipPath={`url(#${uid}r)`}>
          <path d={`${ell(rim.cx, rim.cy, rim.rx, rim.ry)} ${ell(rim.cx, rim.cy + 7, rim.rx - 1, rim.ry - 3)}`} fill="#000" opacity={0.2} fillRule="evenodd" />
        </g>
      ) : null}
      {L.extra === 'curls'
        ? [-150, -125, -100, -78, -55, -30].map((deg, k) => {
            const a = (deg * Math.PI) / 180;
            return <circle key={k} cx={Math.cos(a) * 54} cy={HY + Math.sin(a) * 54} r={24} fill={L.hair} />;
          })
        : null}
    </g>
  );
  const legColour = L.pants ?? L.limb;
  const nearL = pose.yaw > 0; // which side comes toward us as he turns
  return (
    <g>
      {shadow > 0 ? <ellipse cx={pose.x} cy={pose.y + LEG_LEN * pose.scale + 10} rx={70 * pose.scale} ry={12 * pose.scale} fill="#000" opacity={0.25 * shadow} /> : null}
      <g transform={`translate(${pose.x} ${pose.y}) scale(${pose.scale}) rotate(${pose.spin} 0 -90)`} filter={`url(#${rimId})`}>
        <g transform={`translate(0 ${LEG_LEN}) scale(${1 + 0.6 * pose.squash} ${1 - pose.squash}) translate(0 ${-LEG_LEN})`}>
          {/* The far side is drawn first, so a turned body overlaps itself the right way. Turned to face right, his
              left side (the screen-right arm and leg) swings away behind the chest and his right side comes toward us,
              hanging over the body's side; facing left, the other way round. The arm on the side he faces still
              reaches and points past the chest: only its root hides behind the body. */}
          {nearL ? <>{limb(j.legR, 11, legColour)}{shoe(j.legR)}{limb(j.legL, 11, legColour)}{shoe(j.legL)}</> : <>{limb(j.legL, 11, legColour)}{shoe(j.legL)}{limb(j.legR, 11, legColour)}{shoe(j.legR)}</>}
          {nearL ? arm(j.armR, -1, pose.handR) : arm(j.armL, 1, pose.handL)}
          {torso}
          {nearL ? arm(j.armL, 1, pose.handL) : arm(j.armR, -1, pose.handR)}
          {hoodBack}
          {L.extra === 'curls' ? (
            <g transform={`rotate(${pose.tilt})`}>
              <path d="M -46 -110 Q 0 -86 46 -110" stroke="#E06A5A" strokeWidth={8} fill="none" strokeLinecap="round" />
              <rect x={-60} y={-126} width={20} height={32} rx={8} fill="#E06A5A" stroke={L.line} strokeWidth={INK} />
              <rect x={40} y={-126} width={20} height={32} rx={8} fill="#E06A5A" stroke={L.line} strokeWidth={INK} />
            </g>
          ) : null}
          {head}
        </g>
      </g>
    </g>
  );
};

/** A character is the rig in a costume: <Actor> is the same as <Hero>, named for scenes with more than one person. */
export const Actor = Hero;

/**
 * A walk in profile. `phase` advances about 0.6 a frame for a normal walk; `ground` is the floor height under the hips
 * (a number, or a function of x for stairs and slopes). Leans into the step, bobs the head, bends the elbows, swings
 * loose things (the drawstrings) a beat behind the body.
 */
export const walkPose = (x: number, phase: number, ground: number | ((x: number) => number), scale = 0.9, extra: Partial<Pose> = {}, facing: 1 | -1 = 1): Pose => {
  const s = Math.sin(phase);
  const g = typeof ground === 'number' ? ground : ground(x);
  return {
    ...basePose,
    x,
    y: g - LEG_LEN * scale - Math.abs(Math.cos(phase)) * 7,
    scale,
    facing,
    yaw: facing,
    tilt: 5 * facing,
    headTilt: 2 * Math.sin(phase * 2),
    sway: 10 * Math.sin(phase + 0.8),
    legL: { a: 28 * s, b: -Math.max(0, 40 * Math.sin(phase + 1.2)) },
    legR: { a: -28 * s, b: -Math.max(0, 40 * Math.sin(phase + 1.2 + Math.PI)) },
    armL: { a: 24 * s, b: 12 + 14 * Math.abs(s) },
    armR: { a: 24 * s, b: 12 + 14 * Math.abs(s) },
    ...extra,
  };
};

/** Where the feet are for a pose standing at hip y: use it to put a character on a floor (y = floor - feetBelowHips). */
export const feetBelowHips = (scale: number) => LEG_LEN * scale;

import React from 'react';
import { Hero, LOOKS, Look, Pose, HEAD, LEG_LEN, turnWidth, C, clamp, lerp, basePose } from '../../engine';

// The cast of "Akhirnya Dia Cerita". Arga is the bundled rig in his own costume (faded blue shirt, short side-parted
// hair, a collar) with his own face drawn over the rig's head: the rig's stock faces can't hold a forced smile, a
// tear or a mouth that opens with no sound, so his face is a set of numbers (lids, brows, mouth) eased between
// expressions. Everyone else is the rig in a costume. Built once here, posed in every shot.

export const INK = '#141826';
export const SHIRT = '#7890B2';
export const SHIRT_SHADE = '#5D7598';
export const HAIR = '#22202B';

// face: 'transparent' hides the rig's own face; Arga's is drawn by ArgaFace in the same place
export const ARGA: Look = { skin: C.skin, skinShade: C.skinShade, hand: C.skin, jacket: SHIRT, jacketShade: SHIRT_SHADE, accent: '#9CB1CE', limb: SHIRT, line: INK, shoe: '#2A2C36', face: 'transparent', hair: 'transparent' };
export const LARAS: Look = { skin: '#F3E6D6', skinShade: '#E0CDB6', hand: '#F3E6D6', jacket: '#E08A5C', jacketShade: '#C4704A', accent: '#F4C27A', limb: '#E08A5C', line: '#2A1A14', shoe: '#5A3A2A', face: '#2A1A14', hair: '#3A2218', extra: 'bob' };
export const IBU: Look = { ...LOOKS.mom, jacket: '#6E6A86', jacketShade: '#5A5670', hair: '#8D8796', limb: '#6E6A86' };
export const NURSE: Look = { skin: C.skin, skinShade: C.skinShade, hand: C.skin, jacket: '#BFD2DC', jacketShade: '#9FB6C2', accent: '#E8F0F4', limb: '#BFD2DC', line: '#18202A', shoe: '#E8EEF2', face: C.ink, hair: 'transparent' };
export const COLLEAGUE: Look = { skin: '#E9D9C4', skinShade: '#D6C3AA', hand: '#E9D9C4', jacket: '#5A5E74', jacketShade: '#4A4E62', accent: '#7A7E94', limb: '#5A5E74', line: '#14121C', shoe: '#2A2A34', face: C.ink, hair: 'transparent' };
export const BOSS: Look = { skin: '#141522', skinShade: '#10111C', hand: '#141522', jacket: '#151724', jacketShade: '#10121C', accent: '#151724', limb: '#151724', line: '#0A0B12', shoe: '#0A0B12', face: 'transparent', hair: '#141522', extra: 'suit' };
export const COWORKER: Look = { ...LOOKS.mo, jacket: '#4E5A6E', jacketShade: '#3E485A', limb: '#4E5A6E', accent: '#8A96AA' };

// ---------------------------------------------------------------- transforms that follow the rig
const bodyT = (p: Pose) =>
  `translate(${p.x} ${p.y}) scale(${p.scale}) rotate(${p.spin} 0 -90) translate(0 ${LEG_LEN}) scale(${1 + 0.6 * p.squash} ${1 - p.squash}) translate(0 ${-LEG_LEN})`;
export const headT = (p: Pose) => `${bodyT(p)} rotate(${p.tilt}) rotate(${p.headTilt} 0 ${HEAD.y + 40})`;
export const torsoT = (p: Pose) => `${bodyT(p)} rotate(${p.tilt}) translate(${p.yaw * 6} 0) scale(${turnWidth(p.yaw)} 1)`;
export const faceT = (yaw: number) => `translate(${yaw * 30} 0) scale(${1 - 0.28 * Math.min(1, Math.abs(yaw))} 1)`;

type P = { x: number; y: number };
const rotP = (q: P, deg: number, c: P): P => {
  const r = (deg * Math.PI) / 180;
  const dx = q.x - c.x;
  const dy = q.y - c.y;
  return { x: c.x + dx * Math.cos(r) - dy * Math.sin(r), y: c.y + dx * Math.sin(r) + dy * Math.cos(r) };
};
/** A point in the head's local space (head centre is (0, -176)) to world space. */
export const headPoint = (p: Pose, q: P = { x: 0, y: HEAD.y }): P => {
  let r = rotP(q, p.headTilt, { x: 0, y: HEAD.y + 40 });
  r = rotP(r, p.tilt, { x: 0, y: 0 });
  r = { x: r.x * (1 + 0.6 * p.squash), y: LEG_LEN + (r.y - LEG_LEN) * (1 - p.squash) };
  r = rotP(r, p.spin, { x: 0, y: -90 });
  return { x: p.x + r.x * p.scale, y: p.y + r.y * p.scale };
};
/** Where to put the hips so the head's centre lands on (hx, hy) at scale s (upright pose). */
export const hipFor = (hx: number, hy: number, s: number) => ({ x: hx, y: hy - HEAD.y * s });

// ---------------------------------------------------------------- Arga's face
export type FaceP = {
  eye: number; // lid opening 0..1
  look: number; // -1..1 sideways
  lookY: number; // -1..1 up/down
  brow: number; // + inner ends up (sad), - inner ends down (strain)
  browY: number; // brow height offset (negative raises)
  smile: number; // mouth corner lift (px, head space); negative frowns
  mw: number; // mouth half-width
  open: number; // jaw 0..1
  wet: number; // eyes glisten 0..1
  tear: number; // a tear running down 0..1 (0 = none)
  rings: number; // tired rings under the eyes
};
export const FACES: Record<string, FaceP> = {
  neutral: { eye: 1, look: 0, lookY: 0, brow: 0, browY: 0, smile: 1, mw: 11, open: 0, wet: 0, tear: 0, rings: 0 },
  forced: { eye: 1, look: 0, lookY: 0, brow: 0.15, browY: -3, smile: 10, mw: 20, open: 0, wet: 0, tear: 0, rings: 0 },
  small: { eye: 0.9, look: 0, lookY: 0, brow: 0.45, browY: 0, smile: 5, mw: 13, open: 0, wet: 0, tear: 0, rings: 0.2 },
  flat: { eye: 0.62, look: 0, lookY: 0.2, brow: -0.1, browY: 2, smile: -1, mw: 10, open: 0, wet: 0, tear: 0, rings: 0.6 },
  strain: { eye: 0.55, look: 0, lookY: 0.3, brow: -0.7, browY: 2, smile: -4, mw: 11, open: 0, wet: 0, tear: 0, rings: 0.6 },
  empty: { eye: 0.4, look: 0, lookY: 0.5, brow: 0.25, browY: 3, smile: -2, mw: 9, open: 0, wet: 0.3, tear: 0, rings: 0.9 },
  lift: { eye: 0.85, look: 0, lookY: 0.2, brow: 0.6, browY: -2, smile: -2, mw: 9, open: 0, wet: 0.6, tear: 0, rings: 0.8 },
  silent: { eye: 0.75, look: 0, lookY: 0.1, brow: 1, browY: -3, smile: -5, mw: 12, open: 0.5, wet: 1, tear: 0, rings: 0.7 },
  speak: { eye: 0.6, look: 0, lookY: 0.2, brow: 1, browY: -2, smile: -5, mw: 12, open: 0.25, wet: 1, tear: 0.5, rings: 0.7 },
  relief: { eye: 0.12, look: 0, lookY: 0, brow: 0.7, browY: -1, smile: 6, mw: 14, open: 0.15, wet: 1, tear: 1, rings: 0.5 },
  tell: { eye: 0.55, look: 0, lookY: 0.3, brow: 0.6, browY: 0, smile: 0, mw: 11, open: 0.2, wet: 1, tear: 1, rings: 0.5 },
};
/** Ease between named faces over [frame, name] keys (blend frames each side of a key). */
export const faceKeys = (t: number, keys: [number, string, number?][]): FaceP => {
  let cur = FACES[keys[0][1]];
  for (let i = 1; i < keys.length; i++) {
    const [k, name, dur = 8] = keys[i];
    if (t >= k) {
      const u = clamp((t - k) / dur);
      const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const nx = FACES[name];
      const o = {} as FaceP;
      (Object.keys(nx) as (keyof FaceP)[]).forEach((q) => (o[q] = lerp(cur[q], nx[q], e)));
      cur = o;
    }
  }
  return cur;
};

const EYE_Y = HEAD.y - 4;
const MOUTH_Y = HEAD.y + 28;

/** Arga's face in head space; ink matches the rig's line weight. `blink` 0..1 shuts the lids. `seed` staggers tears. */
export const ArgaFace: React.FC<{ fp: FaceP; yaw?: number; blink?: number; t?: number }> = ({ fp, yaw = 0, blink = 0, t = 0 }) => {
  const ay = Math.min(1, Math.abs(yaw));
  const farHidden = ay > 0.72;
  const farSide = yaw > 0 ? -1 : 1;
  const open = Math.max(0, fp.eye * (1 - blink));
  const ex = fp.look * 7;
  const ey = fp.lookY * 3;
  const by = EYE_Y - 21 + fp.browY;
  const eye = (cx: number) => {
    if (farHidden && Math.sign(cx) === farSide) return null;
    const s = Math.sign(cx);
    return (
      <g key={cx}>
        {open < 0.18 ? (
          <path d={`M ${cx - 12} ${EYE_Y + 1} Q ${cx} ${EYE_Y + 8} ${cx + 12} ${EYE_Y + 1}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx={cx + ex} cy={EYE_Y + ey + (1 - open) * 3} rx={7.5} ry={10 * open} fill={INK} />
            {open < 0.88
              ? (() => {
                  // the upper lid: on a sad face it droops toward the outside, so it never reads as a stern brow
                  const ly = EYE_Y - 10 * open + 2;
                  const sad = Math.max(0, fp.brow);
                  return <path d={`M ${cx + s * 13} ${ly + sad * 5} Q ${cx} ${ly - 4} ${cx - s * 12} ${ly - sad * 2}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
                })()
              : null}
            {fp.wet > 0.02 ? <circle cx={cx + ex + 3} cy={EYE_Y + ey - 3 * open} r={2.8} fill="#FFFFFF" opacity={fp.wet} /> : null}
          </>
        )}
        {fp.wet > 0.02 ? <path d={`M ${cx - 9} ${EYE_Y + 11} Q ${cx} ${EYE_Y + 15} ${cx + 9} ${EYE_Y + 11}`} stroke="#9EC3F0" strokeWidth={3} fill="none" strokeLinecap="round" opacity={fp.wet * 0.9} /> : null}
        {fp.rings > 0.02 ? <path d={`M ${cx - 12} ${EYE_Y + 17} Q ${cx} ${EYE_Y + 23} ${cx + 12} ${EYE_Y + 17}`} stroke="#8C86A6" strokeWidth={4} fill="none" strokeLinecap="round" opacity={fp.rings * 0.8} /> : null}
        {/* brow: inner end (toward the middle) rises when sad, drops under strain */}
        <path d={`M ${cx + s * 12} ${by + fp.brow * 3} L ${cx - s * 10} ${by - fp.brow * 8}`} transform={`translate(${s * 0} 0)`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {fp.tear > 0.02 ? (() => {
          // a tear: a drop runs down the cheek, leaving a wet line
          const k = (fp.tear + (s > 0 ? 0.15 : 0)) % 1.0001;
          const y0 = EYE_Y + 14;
          const y1 = y0 + 8 + k * 46;
          const x = cx + s * 4;
          return (
            <g opacity={Math.min(1, fp.tear * 2)}>
              <path d={`M ${x} ${y0} L ${x + s * 2} ${y1 - 6}`} stroke="#BCD8FA" strokeWidth={3} strokeLinecap="round" opacity={0.75} />
              <path d={`M ${x + s * 2} ${y1 - 9} q 5 8 0 11 q -5 -3 0 -11 Z`} fill="#CFE4FF" stroke="#7FA6D6" strokeWidth={1.5} />
            </g>
          );
        })() : null}
      </g>
    );
  };
  const c = fp.smile;
  const w = fp.mw;
  const jaw = fp.open;
  const mouth =
    jaw < 0.05 ? (
      <path d={`M ${-w} ${MOUTH_Y - c * 0.7} Q 0 ${MOUTH_Y + c * 1.1} ${w} ${MOUTH_Y - c * 0.7}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <path
        d={`M ${-w} ${MOUTH_Y - c * 0.7} Q 0 ${MOUTH_Y + c * 0.9 - jaw * 4} ${w} ${MOUTH_Y - c * 0.7} Q 0 ${MOUTH_Y + c * 1.1 + jaw * 30} ${-w} ${MOUTH_Y - c * 0.7} Z`}
        fill="#3A1E2A"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
    );
  void t;
  return (
    <g transform={faceT(yaw)}>
      {eye(-21)}
      {eye(21)}
      {mouth}
    </g>
  );
};

/** Short side-parted hair; covers more of the back of the head as he turns. */
export const ArgaHair: React.FC<{ yaw: number }> = ({ yaw }) => {
  const backL = -180 + Math.max(0, yaw) * 40;
  const backR = -180 + Math.max(0, -yaw) * 40;
  const sx = -yaw * 10;
  return (
    <g transform={`translate(${sx} 0)`}>
      <path
        d={`M -63 ${backL} Q -68 -250 6 -246 Q 70 -244 63 ${backR} Q 60 -204 34 -214 Q 12 -204 -14 -214 Q -40 -216 -52 -200 Q -58 ${backL - 6} -63 ${backL} Z`}
        fill={HAIR}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M -8 -242 Q 6 -226 -2 -214" stroke="#3A3746" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

const Ear: React.FC<{ yaw: number }> = ({ yaw }) =>
  Math.abs(yaw) > 0.3 ? (
    <g opacity={clamp((Math.abs(yaw) - 0.3) / 0.3)} transform={`translate(${-yaw * 16} 0)`}>
      <ellipse cx={0} cy={HEAD.y + 6} rx={9} ry={14} fill={C.skinShade} />
      <path d={`M ${-Math.sign(yaw) * 4} ${HEAD.y - 3} q ${Math.sign(yaw) * 7} 8 0 17`} stroke="#C4AE90" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  ) : null;

/** Arga: the rig in his costume, with hair, collar and his own face. */
export const Arga: React.FC<{ pose: Pose; fp: FaceP; blink?: number; rimId?: string; shadow?: number; t?: number; noRim?: boolean }> = ({ pose, fp, blink = 0, rimId = 'rimBlue', shadow = 0, t = 0, noRim }) => (
  <g>
    <Hero look={ARGA} pose={{ ...pose, expr: 'neutral', blink: 0 }} rimId={noRim ? 'none' : rimId} shadow={shadow} />
    <g transform={torsoT(pose)}>
      <path d="M -32 -118 L -4 -96 L -2 -116 Z" fill="#A9BCD6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 32 -118 L 4 -96 L 2 -116 Z" fill="#A9BCD6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
    <g transform={headT(pose)}>
      <Ear yaw={pose.yaw} />
      <g filter={noRim ? undefined : `url(#${rimId})`}>
        <ArgaHair yaw={pose.yaw} />
      </g>
      <ArgaFace fp={fp} yaw={pose.yaw} blink={blink} t={t} />
    </g>
  </g>
);

/** A headscarf over the rig's head, leaving the face open (the nurse, a colleague). */
export const Hijab: React.FC<{ pose: Pose; color: string; edge?: string; nurse?: boolean }> = ({ pose, color, edge = INK, nurse }) => {
  const fx = pose.yaw * 24;
  const sx = 1 - 0.25 * Math.min(1, Math.abs(pose.yaw));
  return (
    <g transform={headT(pose)}>
      <path
        fillRule="evenodd"
        d={`M -76 -170 A 76 80 0 0 1 76 -170 L 86 -92 Q 0 -66 -86 -92 Z M ${fx - 44 * sx} -168 A ${44 * sx} 54 0 1 0 ${fx + 44 * sx} -168 A ${44 * sx} 54 0 1 0 ${fx - 44 * sx} -168 Z`}
        fill={color}
        stroke={edge}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {nurse ? (
        <g>
          <path d="M -40 -246 L 40 -246 L 32 -222 L -32 -222 Z" fill="#F4F7F9" stroke={edge} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -6 -240 h 12 M 0 -246 v 12" stroke="#7C93A8" strokeWidth={4} transform="translate(0 6)" />
        </g>
      ) : null}
    </g>
  );
};

/** A blink every ~2.6 s, staggered by seed (0..1, 1 = shut). */
export const blinkAt = (t: number, seed = 0, every = 78) => {
  const k = (t + seed * 31) % every;
  return k < 2 ? 1 : k < 4 ? 0.5 : 0;
};
/** A small breath for held poses (hip y offset). */
export const breath = (t: number, amp = 2.5, period = 46) => Math.sin((t / period) * Math.PI * 2) * amp;

// ---------------------------------------------------------------- hands and arms drawn by hand (over the head)
/** The rig's mitten, at a world point, pointing along `ang` (degrees, 0 = down), at scale s. side 1 = right hand. */
export const Mitten: React.FC<{ x: number; y: number; ang: number; s: number; side?: 1 | -1; look?: Look; ring?: boolean; point?: boolean }> = ({ x, y, ang, s, side = 1, look = ARGA, ring, point }) => (
  <g transform={`translate(${x} ${y}) rotate(${-ang}) scale(${s})`}>
    {point ? (
      <g>
        <rect x={-4} y={10} width={8} height={24} rx={4} fill={look.hand} stroke={look.line} strokeWidth={3.5} />
        <path d="M -11 -2 Q -14 14 -6 18 L 7 18 Q 14 14 11 -2 Z" fill={look.hand} stroke={look.line} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={side * -10} cy={6} rx={4.5} ry={7} fill={look.hand} stroke={look.line} strokeWidth={3.5} />
      </g>
    ) : (
      <g>
        <ellipse cx={side * -10} cy={3} rx={5.5} ry={9} transform={`rotate(${side * 28} ${side * -10} 3)`} fill={look.hand} stroke={look.line} strokeWidth={4} />
        <ellipse cx={0} cy={10} rx={11} ry={15} fill={look.hand} stroke={look.line} strokeWidth={4} />
        <path d="M -4 17 L -4 23 M 3 18 L 3 24" stroke={look.line} strokeWidth={2} opacity={0.45} strokeLinecap="round" />
        {ring ? <path d={`M ${side * -6} 14 l ${side * 7} 1`} stroke="#C9A85A" strokeWidth={3.2} strokeLinecap="round" /> : null}
      </g>
    )}
  </g>
);

/** A sleeve from a to b (through an optional elbow) and a mitten at b, all in world units; w = sleeve width. */
export const Arm: React.FC<{ pts: P[]; w: number; hand?: { ang: number; s: number; side?: 1 | -1; ring?: boolean; point?: boolean }; look?: Look; filter?: string }> = ({ pts, w, hand, look = ARGA, filter }) => {
  const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q.x} ${q.y}`).join(' ');
  const end = pts[pts.length - 1];
  return (
    <g filter={filter}>
      <path d={d} stroke={look.line} strokeWidth={w + w * 0.55} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={look.limb} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {hand ? <Mitten x={end.x} y={end.y} ang={hand.ang} s={hand.s} side={hand.side} look={look} ring={hand.ring} point={hand.point} /> : null}
    </g>
  );
};

export const pose0 = (p: Partial<Pose>): Pose => ({ ...basePose, ...p });

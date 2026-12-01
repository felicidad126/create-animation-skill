import React from 'react';
import { Hero, Pose, basePose, LOOKS, Look, HEAD, LEG_LEN, rnd, clamp, kf } from '../../engine';

// Shared pieces for "Kenapa cowok suka menyendiri?": the cast, the rain cloud that stands for a problem nobody sees
// (the film's token: planted on the rooftop, hidden in a pocket as a child, grown, stormed, then rained out and
// shared at the end), and a few framing helpers for the 9:16 window.

export const RAKA = LOOKS.pipHood; // the hero: dark hoodie, mustard drawstrings
export const DIMAS = LOOKS.mo; // his friend: curls, olive jacket, headphones
export const NADIA = LOOKS.mom; // their friend: a bob, a mauve top
export const AYAH = LOOKS.suit; // Raka's father, in the flashback
// the air traffic controller (a stranger): short hair, a blue-grey work polo; a headset round his neck is drawn in the shot
export const ATC: Look = { skin: '#E9CDB0', skinShade: '#D2B494', hand: '#E9CDB0', jacket: '#4A6A8A', jacketShade: '#3A5470', accent: '#DCE4EC', limb: '#33303E', line: '#121019', shoe: '#2A2630', face: '#1D2033', hair: '#2A1C18', extra: 'crop' };
// Raka as a primary-school boy, years ago: the red-and-white school uniform, short black hair
export const KECIL: Look = { skin: '#F6EFE3', skinShade: '#E2D3BE', hand: '#F6EFE3', jacket: '#F2EFE8', jacketShade: '#D6D0C4', accent: '#B83A3A', limb: '#F6EFE3', line: '#1A1622', shoe: '#1A1622', face: '#1D2033', hair: '#1A1418', extra: 'uniform' };
export const PARTNER: Look = { ...LOOKS.mom, jacket: '#4F6F7A', jacketShade: '#3F5A64', hair: '#2A1C18', accent: '#C9A86A' };

/** A pose anchored at the hips. */
export const at = (x: number, y: number, scale: number, extra: Partial<Pose> = {}): Pose => ({ ...basePose, x, y, scale, ...extra });
/** A pose standing with the feet on a floor line. */
export const standOn = (x: number, floor: number, scale: number, extra: Partial<Pose> = {}): Pose => at(x, floor - LEG_LEN * scale, scale, extra);
/** A pose for a close-up: the head's centre lands on (hx, hy). */
export const headAt = (hx: number, hy: number, scale: number, extra: Partial<Pose> = {}): Pose => at(hx, hy - HEAD.y * scale, scale, extra);
/** Where the head's centre is for a pose (ignores tilt and spin: good enough to place a cloud or a tear). */
export const headOf = (p: Pose) => ({ x: p.x + p.yaw * 30 * p.scale * 0.2, y: p.y + HEAD.y * p.scale });

/** A blurred, dimmed copy of a set behind a close-up: `k` scales it about the origin, then it moves by (ox, oy). */
export const Soft: React.FC<{ k: number; ox: number; oy: number; blur?: 3 | 6 | 10 | 16; dim?: number; children: React.ReactNode }> = ({ k, ox, oy, blur = 10, dim = 0.22, children }) => (
  <g>
    <g filter={`url(#blur${blur})`}>
      <g transform={`translate(${ox} ${oy}) scale(${k})`}>{children}</g>
    </g>
    <rect x={-600} y={-600} width={3120} height={2300} fill="#07040C" opacity={dim} />
  </g>
);

const CLOUD_BUMPS: [number, number, number][] = [
  [-62, 2, 38],
  [-26, -28, 50],
  [22, -36, 46],
  [58, -6, 38],
  [80, 14, 26],
  [-86, 18, 24],
];

/**
 * The problem nobody sees: a small rain cloud. 200 units wide at s = 1, its centre at (x, y). `rain` (0..1) how hard
 * it rains, `storm` (0..1) darkens it and adds red lightning, `hidden` draws only a dashed outline (for the
 * schematic), `squash` flattens it (being pushed into a pocket). Pure function of t.
 */
export const Cloud: React.FC<{
  x: number;
  y: number;
  s?: number;
  t: number;
  rain?: number;
  storm?: number;
  seed?: number;
  o?: number;
  squash?: number;
  bob?: number;
  rainLen?: number;
  flash?: number;
}> = ({ x, y, s = 1, t, rain = 0, storm = 0, seed = 1, o = 1, squash = 0, bob = 1, rainLen = 220, flash = 0 }) => {
  const by = Math.sin(t / 16 + seed) * 5 * bob;
  const mix = (a: string, b: string) => (storm > 0.5 ? b : a);
  const fill = mix('#7D86A8', '#3B3550');
  const shade = mix('#5C6488', '#29243A');
  const lite = mix('#AEB6D2', '#5E5274');
  const line = '#171A28';
  const drops = Math.round(14 * rain);
  const L = rainLen;
  const bolt = storm > 0 ? (Math.floor((t + seed * 7) / 5) % 7 === 0 ? 1 : 0.0) : 0;
  const lit = Math.max(flash, storm > 0.5 ? bolt : 0);
  return (
    <g transform={`translate(${x} ${y + by}) scale(${s} ${s * (1 - squash)})`} opacity={o}>
      {/* the rain first, falling from the flat underside */}
      {Array.from({ length: drops }).map((_, i) => {
        const dx = -84 + rnd(seed * 13, i) * 168;
        const ph = ((t * 9 + rnd(seed * 17, i) * L) % L) / L;
        const dy = 30 + ph * L;
        return <path key={`r${i}`} d={`M ${dx} ${dy} l -4 18`} stroke={storm > 0.5 ? '#9AA0C8' : '#9EC2F0'} strokeWidth={5} strokeLinecap="round" opacity={(1 - ph) * 0.9} />;
      })}
      {/* lightning, drawn behind the body so it seems to come out of it */}
      {storm > 0 && lit > 0 ? (
        <g>
          <path d="M 6 20 L -22 86 L 4 82 L -18 150" stroke="#FF6A4A" strokeWidth={14} fill="none" strokeLinejoin="round" opacity={0.35 * lit} />
          <path d="M 6 20 L -22 86 L 4 82 L -18 150" stroke="#FFD2B0" strokeWidth={5} fill="none" strokeLinejoin="round" opacity={lit} />
        </g>
      ) : null}
      {/* the outline: every bump stroked wide, then the fills on top, so it reads as one soft shape */}
      <g>
        {CLOUD_BUMPS.map(([cx, cy, r], i) => (
          <circle key={`o${i}`} cx={cx} cy={cy} r={r} fill={line} stroke={line} strokeWidth={9} />
        ))}
        <rect x={-104} y={6} width={200} height={38} rx={19} fill={line} stroke={line} strokeWidth={9} />
        {CLOUD_BUMPS.map(([cx, cy, r], i) => (
          <circle key={`f${i}`} cx={cx} cy={cy} r={r} fill={fill} />
        ))}
        <rect x={-104} y={6} width={200} height={38} rx={19} fill={shade} />
        <path d="M -100 22 Q 0 40 92 22 L 92 30 Q 0 48 -100 30 Z" fill={shade} />
        {/* a cool highlight on the tops of the two big bumps */}
        <path d="M -60 -46 A 50 50 0 0 1 6 -62" stroke={lite} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M 4 -70 A 46 46 0 0 1 56 -58" stroke={lite} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />
        {lit > 0 ? <circle cx={0} cy={30} r={230} fill="url(#kitBloomRed)" opacity={0.55 * lit} /> : null}
      </g>
    </g>
  );
};

/** The same cloud as a dashed outline: a problem kept out of sight (schematic shots). */
export const CloudOutline: React.FC<{ x: number; y: number; s?: number; color: string; dashed?: boolean; fill?: string; w?: number }> = ({ x, y, s = 1, color, dashed = false, fill = 'none', w = 6 }) => {
  const d = 'M -100 36 Q -112 10 -84 4 Q -92 -40 -50 -36 Q -40 -86 10 -78 Q 52 -78 60 -40 Q 104 -40 100 0 Q 118 14 100 36 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill={fill} stroke={color} strokeWidth={w / s} strokeDasharray={dashed ? `${14 / s} ${10 / s}` : undefined} strokeLinejoin="round" />
    </g>
  );
};

/** Tears: two drops under the eyes of a pose's face (scaled with it), with a wet line down the cheek. */
export const Tears: React.FC<{ p: Pose; t: number; o?: number }> = ({ p, t, o = 1 }) => {
  const h = headOf(p);
  const s = p.scale;
  const fall = (t % 30) / 30;
  return (
    <g opacity={o}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${h.x + sd * 22 * s} ${h.y + 8 * s} q ${sd * 2 * s} ${16 * s} ${sd * 4 * s} ${30 * s}`} stroke="#9EC2F0" strokeWidth={4 * s} fill="none" strokeLinecap="round" opacity={0.85} />
          <path
            d={`M ${h.x + sd * 25 * s} ${h.y + (26 + fall * 26) * s} q ${-4 * s} ${8 * s} 0 ${11 * s} q ${4 * s} ${-3 * s} 0 ${-11 * s} Z`}
            fill="#BFD8F8"
            stroke="#5E7FB0"
            strokeWidth={1.5 * s}
            opacity={1 - fall * 0.6}
          />
        </g>
      ))}
    </g>
  );
};

/** A mitten drawn on its own (for inserts and for hands that must sit in front of the head), scale k. */
export const Mitten: React.FC<{ x: number; y: number; rot?: number; k?: number; look?: Look; kind?: 'open' | 'fist' | 'point' }> = ({ x, y, rot = 0, k = 1, look = RAKA, kind = 'open' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    {kind === 'point' ? (
      <g>
        <rect x={-4} y={10} width={8} height={24} rx={4} fill={look.hand} stroke={look.line} strokeWidth={2.6} />
        <path d="M -11 -2 Q -14 14 -6 18 L 7 18 Q 14 14 11 -2 Z" fill={look.hand} stroke={look.line} strokeWidth={2.8} strokeLinejoin="round" />
        <ellipse cx={-10} cy={6} rx={4.5} ry={7} fill={look.hand} stroke={look.line} strokeWidth={2.6} />
      </g>
    ) : kind === 'fist' ? (
      <g>
        <ellipse cx={0} cy={8} rx={13} ry={12} fill={look.hand} stroke={look.line} strokeWidth={2.8} />
        <path d="M -8 4 L -8 12 M -1 3 L -1 13 M 6 4 L 6 12" stroke={look.line} strokeWidth={1.6} opacity={0.5} strokeLinecap="round" />
        <ellipse cx={-11} cy={11} rx={4.5} ry={6.5} fill={look.hand} stroke={look.line} strokeWidth={2.4} />
      </g>
    ) : (
      <g>
        <ellipse cx={10} cy={3} rx={5.5} ry={9} transform="rotate(-28 10 3)" fill={look.hand} stroke={look.line} strokeWidth={2.8} />
        <ellipse cx={0} cy={10} rx={11} ry={15} fill={look.hand} stroke={look.line} strokeWidth={2.8} />
        <path d="M -4 17 L -4 23 M 3 18 L 3 24" stroke={look.line} strokeWidth={1.4} opacity={0.45} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/** A sleeve from (x0, y0) to (x1, y1) with a mitten at the end: an arm entering an insert from out of frame. */
export const Arm: React.FC<{ x0: number; y0: number; x1: number; y1: number; w?: number; look?: Look; kind?: 'open' | 'fist' | 'point'; k?: number; bend?: number; sleeve?: string }> = ({
  x0, y0, x1, y1, w = 110, look = RAKA, kind = 'open', k = 4.6, bend = 0.15, sleeve,
}) => {
  const mx = (x0 + x1) / 2 + (y1 - y0) * bend;
  const my = (y0 + y1) / 2 - (x1 - x0) * bend;
  const d = `M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`;
  const ang = (Math.atan2(x1 - mx, y1 - my) * 180) / Math.PI;
  return (
    <g filter="url(#rimR)">
      <path d={d} stroke={look.line} strokeWidth={w + 16} fill="none" strokeLinecap="round" />
      <path d={d} stroke={sleeve ?? look.jacket} strokeWidth={w} fill="none" strokeLinecap="round" />
      <Mitten x={x1} y={y1} rot={-ang} k={k} look={look} kind={kind} />
    </g>
  );
};

/** Years ago: a warm faded wash and a heavy vignette over the whole 9:16 frame (draw it after the shot's camera group). */
export const Past: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <defs>
      <radialGradient id={`${id}vg`} cx="50%" cy="45%" r="62%">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#0A0604" stopOpacity={0.65} />
      </radialGradient>
    </defs>
    <rect x={-600} y={-600} width={3120} height={2300} fill="#D9A066" opacity={0.16} style={{ mixBlendMode: 'overlay' }} />
    <rect x={-600} y={-600} width={3120} height={2300} fill="#8A6A4A" opacity={0.14} style={{ mixBlendMode: 'color' }} />
    <rect x={420} y={-420} width={1080} height={1920} fill={`url(#${id}vg)`} />
  </g>
);

/** A headset resting round the neck of a pose (the air traffic controller's), scaled with it. */
export const NeckHeadset: React.FC<{ p: Pose }> = ({ p }) => {
  const s = p.scale;
  const c = { x: p.x + p.yaw * 6 * s, y: p.y - 112 * s };
  return (
    <g stroke="#15131C" strokeWidth={7 * s} fill="none" strokeLinecap="round">
      <path d={`M ${c.x - 40 * s} ${c.y - 6 * s} Q ${c.x} ${c.y + 30 * s} ${c.x + 40 * s} ${c.y - 6 * s}`} />
      <rect x={c.x - 54 * s} y={c.y - 22 * s} width={20 * s} height={30 * s} rx={7 * s} fill="#2A2834" strokeWidth={3 * s} />
      <rect x={c.x + 34 * s} y={c.y - 22 * s} width={20 * s} height={30 * s} rx={7 * s} fill="#2A2834" strokeWidth={3 * s} />
    </g>
  );
};

/** Idle life for a held pose: a breath (the hips rise and fall), a slow head sway and a blink every 2.5-3.5 s. */
export const live = (p: Pose, t: number, seed = 1): Pose => {
  const per = 78 + ((seed * 17) % 31);
  const ph = (((t + seed * 23) % per) + per) % per;
  const blink = ph < 2 ? 1 : ph < 3 ? 0.5 : 0;
  return { ...p, y: p.y + Math.sin(t / 19 + seed) * 2.2 * p.scale, headTilt: p.headTilt + Math.sin(t / 31 + seed * 2) * 1.6, blink: Math.max(p.blink, blink) };
};

/** A soft breathing value for idle holds (0..1). */
export const breath = (t: number, period = 70) => 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2);

export { clamp, kf };

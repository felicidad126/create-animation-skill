import React from 'react';
import { rnd, clamp, lerp, FONT } from '../../engine';
import { INK } from './cast';

// Places for "Akhirnya Dia Cerita", drawn straight into the 9:16 frame: every shot works in screen units (0..1080
// across, 0..1920 down) inside <Scr>. A dim blue-grey world that darkens from morning to night; one motivated light
// per shot; the battery stays the only saturated colour until the warm phone light arrives with Laras's call.

export const W = 1080;
export const H = 1920;
/** Screen space: the 9:16 window's top-left is world (420, -420). */
export const Scr: React.FC<{ children: React.ReactNode; z?: number; fx?: number; fy?: number; dx?: number; dy?: number; rot?: number }> = ({ children, z = 1, fx = 540, fy = 960, dx = 0, dy = 0, rot = 0 }) => (
  <g transform={`translate(420 -420) translate(${fx + dx} ${fy + dy}) rotate(${rot}) scale(${z}) translate(${-fx} ${-fy})`}>{children}</g>
);
/** Screen space without the camera (overlays: rain on glass, text). */
export const Flat: React.FC<{ children: React.ReactNode }> = ({ children }) => <g transform="translate(420 -420)">{children}</g>;

/** Extra filters and gradients for this film (mount once per shot). */
export const EpDefs: React.FC = () => (
  <defs>
    <filter id="noRim" x="0" y="0" width="100%" height="100%">
      <feOffset dx={0} dy={0} />
    </filter>
    {/* cold LED street light and fluorescent tubes: a white-blue rim */}
    <filter id="rimCold" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx={-3} dy={-2} stdDeviation={1.6} floodColor="#DCEBFF" floodOpacity={0.9} />
      <feDropShadow dx={0} dy={0} stdDeviation={8} floodColor="#9EC0FF" floodOpacity={0.04} />
    </filter>
    <filter id="rimColdR" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx={3} dy={-2} stdDeviation={1.6} floodColor="#DCEBFF" floodOpacity={0.9} />
      <feDropShadow dx={0} dy={0} stdDeviation={8} floodColor="#9EC0FF" floodOpacity={0.04} />
    </filter>
    {/* the phone's warm light once Laras calls */}
    <filter id="rimWarm" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx={3} dy={2} stdDeviation={1.8} floodColor="#FFC58A" floodOpacity={0.9} />
      <feDropShadow dx={0} dy={0} stdDeviation={10} floodColor="#FF9E5A" floodOpacity={0.1} />
    </filter>
    <filter id="rimWarmL" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx={-3} dy={2} stdDeviation={1.8} floodColor="#FFC58A" floodOpacity={0.95} />
      <feDropShadow dx={0} dy={0} stdDeviation={14} floodColor="#FF9E5A" floodOpacity={0.3} />
    </filter>
    <filter id="blur24" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={24} />
    </filter>
    <filter id="blur40" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={40} />
    </filter>
    {[
      ['gCold', '#DDEBFF'],
      ['gWarm', '#FFC48A'],
      ['gScreen', '#E8F0FF'],
      ['gDay', '#C9D8EC'],
    ].map(([id, c]) => (
      <radialGradient key={id} id={id}>
        <stop offset="0%" stopColor={c} stopOpacity={1} />
        <stop offset="35%" stopColor={c} stopOpacity={0.4} />
        <stop offset="100%" stopColor={c} stopOpacity={0} />
      </radialGradient>
    ))}
    <linearGradient id="shadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.6} />
    </linearGradient>
    <linearGradient id="shadeDeep" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#05060B" stopOpacity={0} />
      <stop offset="35%" stopColor="#05060B" stopOpacity={0.75} />
      <stop offset="100%" stopColor="#05060B" stopOpacity={0.97} />
    </linearGradient>
    <linearGradient id="shadeUp" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.6} />
    </linearGradient>
  </defs>
);

/** A soft light added on top (screen blend). */
export const Light: React.FC<{ x: number; y: number; rx: number; ry?: number; g?: string; o?: number }> = ({ x, y, rx, ry, g = 'gCold', o = 0.5 }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} fill={`url(#${g})`} opacity={o} style={{ mixBlendMode: 'screen' }} />
);
/** Rain streaks in screen space; brighter inside a light cone (cx, cy, r). */
export const Rain: React.FC<{ t: number; seed?: number; n?: number; o?: number; cone?: [number, number, number]; len?: number; slant?: number; speed?: number; x0?: number; w?: number; y0?: number; h?: number }> = ({
  t,
  seed = 3,
  n = 90,
  o = 0.35,
  cone,
  len = 70,
  slant = 0.18,
  speed = 46,
  x0 = 0,
  w = W,
  y0 = 0,
  h = H,
}) => (
  <g strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const sp = speed * (0.75 + 0.5 * rnd(seed, i));
      const y = y0 + ((((rnd(seed + 1, i) * h + t * sp) % (h + 200)) + h + 200) % (h + 200)) - 100;
      const x = x0 + ((rnd(seed + 2, i) * w + (y - y0) * slant) % w);
      let a = o * (0.4 + 0.6 * rnd(seed + 3, i));
      if (cone) {
        const d = Math.hypot(x - cone[0], y - cone[1]) / cone[2];
        a *= d < 1 ? 1 + 1.6 * (1 - d) : 0.55;
      }
      const l = len * (0.6 + 0.6 * rnd(seed + 4, i));
      return <line key={i} x1={x} y1={y} x2={x - l * slant} y2={y - l} stroke="#C8D8F0" strokeWidth={2 + rnd(seed + 5, i) * 1.5} opacity={Math.min(0.9, a)} />;
    })}
  </g>
);

/** Lamp light through a rainy windscreen: soft patches that slide down over everything (drawn on top). */
export const RainLight: React.FC<{ t: number; seed?: number; n?: number; o?: number; g?: string }> = ({ t, seed = 61, n = 16, o = 0.16, g = 'gCold' }) => (
  <g style={{ mixBlendMode: 'screen' }}>
    {Array.from({ length: n }).map((_, i) => {
      const sp = 3 + 5 * rnd(seed + 2, i);
      const y = ((rnd(seed + 1, i) * (H + 600) + t * sp) % (H + 600)) - 300;
      const x = rnd(seed, i) * W + Math.sin(t / 30 + i) * 10;
      const r = 60 + 110 * rnd(seed + 3, i);
      return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.5} fill={`url(#${g})`} opacity={o * (0.5 + 0.5 * rnd(seed + 4, i))} />;
    })}
  </g>
);

/** Drops on glass: still beads plus a few that run down. */
export const GlassDrops: React.FC<{ t: number; seed?: number; n?: number; x0?: number; y0?: number; w?: number; h?: number; o?: number; light?: [number, number, number] }> = ({ t, seed = 9, n = 60, x0 = 0, y0 = 0, w = W, h = H, o = 0.55, light }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const run = rnd(seed, i) > 0.8;
      const x = x0 + rnd(seed + 1, i) * w;
      const yb = y0 + rnd(seed + 2, i) * h;
      const y = run ? y0 + ((yb - y0 + t * (2 + 4 * rnd(seed + 3, i))) % h) : yb;
      const r = 3 + rnd(seed + 4, i) * 7;
      let a = o;
      if (light) {
        const d = Math.hypot(x - light[0], y - light[1]) / light[2];
        a *= d < 1 ? 1.3 + (1 - d) : 0.5;
      }
      return (
        <g key={i} opacity={Math.min(1, a)}>
          {run ? <line x1={x} y1={y - r * 6} x2={x} y2={y} stroke="#AFC4E2" strokeWidth={r * 0.5} opacity={0.35} strokeLinecap="round" /> : null}
          <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="#0E1322" opacity={0.35} />
          <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="none" stroke="#C9DAF2" strokeWidth={1.6} opacity={0.7} />
          <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.28} fill="#EEF4FF" opacity={0.85} />
        </g>
      );
    })}
  </g>
);

// ================================================================ the morning bedroom and its mirror (S1, S2)
export const MIRROR = { x: 250, y: 860, w: 600, h: 900 };
/** The room behind Arga as the mirror shows it: the window behind him is the morning light. */
export const MirrorRoom: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-200} y={-200} width={1500} height={2400} fill="#4E5A72" />
    {/* the window behind him in the reflection: pale morning */}
    <rect x={560} y={260} width={420} height={760} fill="#B9C9DD" />
    <rect x={560} y={260} width={420} height={760} fill="url(#gDay)" opacity={0.6} />
    <path d="M 770 260 L 770 1020 M 560 640 L 980 640" stroke="#6A7890" strokeWidth={16} />
    <rect x={540} y={240} width={460} height={800} fill="none" stroke="#5A667E" strokeWidth={28} />
    <path d="M 520 1040 L 1020 1040" stroke="#3E4860" strokeWidth={30} />
    {/* a curtain, slightly moving */}
    <path d={`M 980 220 Q ${1020 + Math.sin(t / 30) * 6} 700 1000 1120 L 1120 1120 L 1120 220 Z`} fill="#6E7A92" />
    <Light x={760} y={620} rx={700} g="gDay" o={0.4} />
    <rect x={-200} y={1300} width={1500} height={900} fill="#3A4459" />
  </g>
);
export const BedroomWall: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#2D3548" />
    {/* the window light from the left falls across the wall in a soft slanted patch */}
    <path d={`M -100 300 L 360 180 L 520 1500 L -100 1700 Z`} fill="#8FA4C4" opacity={0.12 + 0.01 * Math.sin(t / 25)} />
    <Light x={120} y={700} rx={720} g="gDay" o={0.22} />
    {/* skirting and floor */}
    <rect x={-300} y={1640} width={W + 600} height={500} fill="#232A3A" />
    <path d="M -300 1640 L 1400 1640" stroke="#3A445A" strokeWidth={10} />
  </g>
);
export const MirrorFrame: React.FC<{ x?: number; y?: number; w?: number; h?: number }> = ({ x = MIRROR.x, y = MIRROR.y, w = MIRROR.w, h = MIRROR.h }) => (
  <g>
    <rect x={x - 34} y={y - 34} width={w + 68} height={h + 68} rx={30} fill="#3A3438" stroke={INK} strokeWidth={6} />
    <rect x={x - 34} y={y - 34} width={w + 68} height={h + 68} rx={30} fill="none" stroke="#6A5E5E" strokeWidth={4} transform="translate(-3 -3)" opacity={0.7} />
    <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={INK} strokeWidth={6} />
    {/* glass sheen */}
    <path d={`M ${x + 40} ${y + h} L ${x + 300} ${y} L ${x + 380} ${y} L ${x + 120} ${y + h} Z`} fill="#FFFFFF" opacity={0.06} />
  </g>
);

// ================================================================ the hospital corridor (S3, S5)
export const Corridor: React.FC<{ t: number; flick?: number }> = ({ t, flick = 1 }) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#3C4855" />
    {/* ceiling with fluorescent tubes receding */}
    <path d="M -300 -300 L 1380 -300 L 1380 360 L -300 360 Z" fill="#2B3440" />
    {[0, 1, 2].map((i) => {
      const y = 120 + i * 90;
      const w = 520 - i * 140;
      return <rect key={i} x={540 - w / 2} y={y} width={w} height={26 - i * 6} rx={8} fill="#E9F3FF" opacity={0.95 * flick} />;
    })}
    <Light x={540} y={200} rx={760} ry={420} g="gCold" o={0.35 * flick} />
    {/* back wall band and floor */}
    <rect x={-300} y={360} width={W + 600} height={1060} fill="#4A5866" />
    <rect x={-300} y={1000} width={W + 600} height={60} fill="#3A4652" />
    <rect x={-300} y={1420} width={W + 600} height={800} fill="#262E38" />
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${540 + (i - 3) * 90} 1420 L ${540 + (i - 3) * 420} 2200`} stroke="#323C48" strokeWidth={4} />
    ))}
    {/* the light's reflection on the waxed floor */}
    <ellipse cx={540} cy={1560} rx={360} ry={50} fill="#9EB4CC" opacity={0.12 * flick} />
    <path d="M -300 1420 L 1380 1420" stroke="#1C232C" strokeWidth={8} />
    {/* handrail */}
    <rect x={-300} y={1030} width={W + 600} height={16} rx={8} fill="#7C8A98" opacity={0.5} />
  </g>
);
/** The ward door with its glass: inside, Ayah in bed on a drip, Ibu stroking his hand. */
export const WardDoor: React.FC<{ t: number; x: number; y: number; s?: number; inside?: boolean }> = ({ t, x, y, s = 1, inside = true }) => {
  const g = { x: 60, y: 190, w: 320, h: 270 };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-20} y={-20} width={480} height={1080} fill="#2C3540" />
      <rect x={0} y={0} width={440} height={1050} rx={8} fill="#56636F" stroke={INK} strokeWidth={6} />
      <rect x={380} y={520} width={24} height={110} rx={10} fill="#9AA8B6" stroke={INK} strokeWidth={4} />
      <defs>
        <clipPath id="wardGlass">
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={6} />
        </clipPath>
      </defs>
      <g clipPath="url(#wardGlass)">
        <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#7F96A6" />
        {inside ? (
          <g>
            <rect x={g.x} y={g.y + 150} width={g.w} height={120} fill="#62788A" />
            {/* IV pole and bag */}
            <path d={`M ${g.x + 236} ${g.y + 20} L ${g.x + 236} ${g.y + 250}`} stroke="#C9D6E0" strokeWidth={5} />
            <rect x={g.x + 214} y={g.y + 22} width={34} height={52} rx={10} fill="#E6F0F6" stroke={INK} strokeWidth={3} />
            <path d={`M ${g.x + 231} ${g.y + 74} Q ${g.x + 220} ${g.y + 140} ${g.x + 150} ${g.y + 170}`} stroke="#E6F0F6" strokeWidth={2.5} fill="none" />
            <circle cx={g.x + 231} cy={g.y + 84 + ((t * 0.8) % 24)} r={3} fill="#FFFFFF" opacity={0.8} />
            {/* the bed: pillow, Ayah's head, the blanket */}
            <rect x={g.x + 10} y={g.y + 160} width={240} height={60} rx={14} fill="#DCE6EE" stroke={INK} strokeWidth={3} />
            <ellipse cx={g.x + 60} cy={g.y + 150} rx={44} ry={20} fill="#F0F4F8" stroke={INK} strokeWidth={3} />
            <circle cx={g.x + 64} cy={g.y + 132} r={26} fill="#E8DCCB" stroke={INK} strokeWidth={3} />
            <path d={`M ${g.x + 52} ${g.y + 130} q 5 3 10 0 M ${g.x + 70} ${g.y + 130} q 5 3 10 0`} stroke={INK} strokeWidth={2.5} fill="none" />
            <path d={`M ${g.x + 42} ${g.y + 112} Q ${g.x + 64} ${g.y + 100} ${g.x + 88} ${g.y + 114}`} stroke="#B8B4BE" strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d={`M ${g.x + 86} ${g.y + 150} Q ${g.x + 150} ${g.y + 132} ${g.x + 250} ${g.y + 156} L ${g.x + 250} ${g.y + 180} L ${g.x + 86} ${g.y + 180} Z`} fill="#A9BCCB" stroke={INK} strokeWidth={3} />
            {/* Ibu beside the bed, her hand on his */}
            <circle cx={g.x + 168} cy={g.y + 92 + Math.sin(t / 20) * 1.5} r={26} fill="#E8DCCB" stroke={INK} strokeWidth={3} />
            <path d={`M ${g.x + 140} ${g.y + 92} Q ${g.x + 140} ${g.y + 58} ${g.x + 168} ${g.y + 60} Q ${g.x + 198} ${g.y + 58} ${g.x + 196} ${g.y + 96} Q ${g.x + 188} ${g.y + 76} ${g.x + 168} ${g.y + 74} Q ${g.x + 150} ${g.y + 78} ${g.x + 140} ${g.y + 92} Z`} fill="#8D8796" stroke={INK} strokeWidth={3} />
            <path d={`M ${g.x + 140} ${g.y + 120} Q ${g.x + 168} ${g.y + 108} ${g.x + 196} ${g.y + 120} L ${g.x + 204} ${g.y + 200} L ${g.x + 134} ${g.y + 200} Z`} fill="#6E6A86" stroke={INK} strokeWidth={3} />
            <path d={`M ${g.x + 150} ${g.y + 140} Q ${g.x + 128 + Math.sin(t / 9) * 4} ${g.y + 160} ${g.x + 112 + Math.sin(t / 9) * 4} ${g.y + 162}`} stroke="#6E6A86" strokeWidth={12} fill="none" strokeLinecap="round" />
            <circle cx={g.x + 110 + Math.sin(t / 9) * 4} cy={g.y + 162} r={8} fill="#E8DCCB" stroke={INK} strokeWidth={2.5} />
            {/* monitor */}
            <rect x={g.x + 250} y={g.y + 60} width={44} height={36} rx={4} fill="#1C2630" stroke={INK} strokeWidth={3} />
            <path d={`M ${g.x + 254} ${g.y + 80} l 8 0 l 4 -10 l 5 18 l 4 -8 l 14 0`} stroke="#9FE0D0" strokeWidth={2} fill="none" opacity={0.6 + 0.4 * Math.sin(t / 4)} />
          </g>
        ) : null}
        <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#BFD6E4" opacity={0.18} />
        <path d={`M ${g.x + 30} ${g.y + g.h} L ${g.x + 150} ${g.y} L ${g.x + 190} ${g.y} L ${g.x + 70} ${g.y + g.h} Z`} fill="#FFFFFF" opacity={0.12} />
      </g>
      <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={6} fill="none" stroke={INK} strokeWidth={6} />
      <rect x={g.x - 10} y={g.y - 10} width={g.w + 20} height={g.h + 20} rx={8} fill="none" stroke="#7A8896" strokeWidth={6} />
    </g>
  );
};

// ================================================================ the office (S6, S8) and the meeting room (S9, S11)
export const Desk: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#30343F" />
    {/* wood-grain laminate */}
    {Array.from({ length: 22 }).map((_, i) => (
      <path key={i} d={`M -300 ${-200 + i * 110 + rnd(4, i) * 30} Q 540 ${-170 + i * 110} 1380 ${-200 + i * 110 + rnd(5, i) * 30}`} stroke="#383D49" strokeWidth={6} fill="none" />
    ))}
    {/* the desk lamp's pool from the top left */}
    <Light x={420} y={820} rx={760} ry={680} g="gDay" o={0.32 + 0.005 * Math.sin(t / 20)} />
  </g>
);
export const OfficeBack: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#272D3B" />
    {/* partitions and a far window band (overcast day) */}
    <rect x={-300} y={300} width={W + 600} height={360} fill="#3A4458" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-260 + i * 400} y={330} width={340} height={300} fill="#6B7E98" opacity={0.55} />
    ))}
    <rect x={-300} y={660} width={W + 600} height={420} fill="#252B38" />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={-280 + i * 330} y={700} width={20} height={380} fill="#1C212C" />
    ))}
    <rect x={-300} y={1080} width={W + 600} height={1200} fill="#1E2330" />
    <Light x={260} y={480} rx={600} g="gDay" o={0.15 + 0.01 * Math.sin(t / 30)} />
  </g>
);
export const MeetingRoom: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#2A3142" />
    {/* the far wall with a whiteboard and a clock-less blank screen */}
    <rect x={-300} y={-300} width={W + 600} height={1160} fill="#333B4E" />
    <rect x={540} y={260} width={460} height={300} rx={8} fill="#454E62" stroke={INK} strokeWidth={5} />
    <rect x={60} y={300} width={300} height={220} rx={6} fill="#3C4558" stroke={INK} strokeWidth={5} />
    <Light x={240} y={300} rx={900} g="gDay" o={0.22 + 0.005 * Math.sin(t / 25)} />
  </g>
);
/** The meeting table seen from a low angle: its near edge across the frame. */
export const MeetingTable: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M -300 ${y} L 1380 ${y - 40} L 1380 ${y + 260} L -300 ${y + 300} Z`} fill="#3E3A40" stroke={INK} strokeWidth={6} />
    <path d={`M -300 ${y} L 1380 ${y - 40}`} stroke="#7A7076" strokeWidth={6} opacity={0.7} />
    <rect x={-300} y={y + 120} width={1680} height={400} fill="url(#shadeDown)" />
  </g>
);

// ================================================================ the night parking lot (S12, S15, S22: one composition)
export const LAMP = { x: 250, top: 210, foot: 1010, head: { x: 336, y: 214 }, pool: { x: 470, y: 960, rx: 470, ry: 290 } };
export const ARGA_CAR = { x: 600, y: 1000 };
/** A car seen from high behind: roof, glass, rear face. `glow` lights the glass from inside (cool or warm). */
export const CarTop: React.FC<{ x: number; y: number; s?: number; body?: string; glow?: number; warm?: number; door?: number; trail?: number }> = ({ x, y, s = 1, body = '#3A4256', glow = 0, warm = 0, door = 0, trail = 0 }) => {
  const glass = warm > 0 ? `rgb(${lerp(28, 255, glow * warm)}, ${lerp(36, 196, glow * warm) * 1 + lerp(0, 0, 0)}, ${lerp(52, 130, glow * warm)})` : `rgb(${lerp(26, 200, glow)}, ${lerp(32, 216, glow)}, ${lerp(48, 240, glow)})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {trail > 0 ? (
        <g opacity={0.5}>
          <rect x={-74} y={-560} width={14} height={420} rx={7} fill="#F2F6FF" />
          <rect x={60} y={-560} width={14} height={420} rx={7} fill="#F2F6FF" />
        </g>
      ) : null}
      <ellipse cx={0} cy={150} rx={120} ry={34} fill="#000" opacity={0.45} />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <rect x={sd * 104 - 14} y={-120} width={28} height={56} rx={10} fill="#0A0C12" />
          <rect x={sd * 104 - 14} y={60} width={28} height={56} rx={10} fill="#0A0C12" />
          <ellipse cx={sd * 112} cy={-50} rx={16} ry={10} fill={body} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* body: top view with the rear face below */}
      <rect x={-100} y={-150} width={200} height={290} rx={46} fill={body} stroke={INK} strokeWidth={5} />
      <rect x={-100} y={110} width={200} height={56} rx={20} fill="#262C3A" stroke={INK} strokeWidth={5} />
      <rect x={-86} y={124} width={36} height={16} rx={6} fill="#5A2A30" />
      <rect x={50} y={124} width={36} height={16} rx={6} fill="#5A2A30" />
      {/* glass: windscreen, roof, rear window */}
      <path d="M -78 -86 L 78 -86 L 66 -40 L -66 -40 Z" fill={glass} stroke={INK} strokeWidth={4} />
      <rect x={-68} y={-40} width={136} height={110} rx={14} fill={body} stroke={INK} strokeWidth={4} />
      <path d="M -66 70 L 66 70 L 76 104 L -76 104 Z" fill={glass} stroke={INK} strokeWidth={4} />
      <path d="M -88 -36 L -76 -36 L -76 66 L -88 66 Z M 88 -36 L 76 -36 L 76 66 L 88 66 Z" fill={glass} />
      {glow > 0.05 ? <ellipse cx={0} cy={10} rx={130} ry={150} fill={warm > 0 ? 'url(#gWarm)' : 'url(#gScreen)'} opacity={glow * 0.55} style={{ mixBlendMode: 'screen' }} /> : null}
      {/* a sheen of rain on the roof */}
      <path d="M -60 -30 L -20 -30 L -50 60 L -64 60 Z" fill="#FFFFFF" opacity={0.08} />
      {/* the driver's door (right side) swinging open */}
      {door > 0 ? <path d={`M 100 -30 L ${100 + 90 * door} ${-30 + 40 * door} L ${100 + 90 * door} ${60 + 40 * door} L 100 60 Z`} fill={body} stroke={INK} strokeWidth={4} /> : null}
    </g>
  );
};
export const ParkingLot: React.FC<{ t: number; flicker?: number; cars?: { x: number; y: number; body: string; gone: number }[] }> = ({ t, flicker = 1, cars = [] }) => {
  const P = LAMP.pool;
  return (
    <g>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#161C2A" />
      {/* the office block's base and a few lit windows */}
      <rect x={-300} y={-300} width={W + 600} height={680} fill="#111522" />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={-200 + (i % 8) * 190} y={40 + Math.floor(i / 8) * 150} width={120} height={80} fill={rnd(8, i) > 0.65 ? '#5A6A86' : '#1B2132'} opacity={0.9} />
      ))}
      <rect x={-300} y={360} width={W + 600} height={30} fill="#0C0F18" />
      {/* wet asphalt with the lamp's pool, stretched by the high angle */}
      <rect x={-300} y={390} width={W + 600} height={H} fill="#1B2232" />
      <ellipse cx={P.x} cy={P.y} rx={P.rx} ry={P.ry} fill="url(#gCold)" opacity={0.34 * flicker} style={{ mixBlendMode: 'screen' }} />
      <ellipse cx={P.x + 40} cy={P.y + 80} rx={P.rx * 0.5} ry={P.ry * 0.3} fill="url(#gCold)" opacity={0.22 * flicker} style={{ mixBlendMode: 'screen' }} />
      {/* parking stall lines, two rows */}
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i} stroke="#AEB8C8" strokeWidth={8} opacity={0.42} strokeLinecap="round">
          <path d={`M ${-40 + i * 205} 470 L ${-60 + i * 215} 790`} />
          <path d={`M ${-90 + i * 205} 880 L ${-130 + i * 225} 1260`} />
        </g>
      ))}
      <path d="M -300 470 L 1380 470 M -300 1260 L 1380 1260" stroke="#AEB8C8" strokeWidth={6} opacity={0.28} />
      {/* puddles that ripple */}
      {[
        [300, 1140, 90],
        [820, 1200, 70],
        [520, 1360, 120],
        [140, 900, 60],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#2A3448" opacity={0.8} />
          {[0, 1].map((k) => {
            const u = (((t + k * 23 + i * 11) % 46) / 46);
            return <ellipse key={k} cx={x + (k ? 20 : -14)} cy={y} rx={r * 0.7 * u} ry={r * 0.22 * u} fill="none" stroke="#9FB4D2" strokeWidth={2} opacity={0.5 * (1 - u)} />;
          })}
        </g>
      ))}
      {cars.map((c, i) => {
        if (c.gone >= 1) return null;
        const dir = c.x < 540 ? -1 : 1;
        const g = c.gone;
        return (
          <g key={i} transform={`translate(${c.x + dir * g * 1000} ${c.y + 60 * Math.sin(g * Math.PI)}) rotate(${dir * Math.min(1, g * 2.5) * 80}) translate(${-c.x} ${-c.y})`}>
            <CarTop x={c.x} y={c.y} body={c.body} />
          </g>
        );
      })}
    </g>
  );
};
/** The lamp post: drawn over the cars (it stands nearer the camera than the far row). */
export const LampPost: React.FC<{ flicker?: number }> = ({ flicker = 1 }) => (
  <g>
    <path d={`M ${LAMP.x} ${LAMP.foot} L ${LAMP.x} ${LAMP.top}`} stroke="#0B0E16" strokeWidth={22} strokeLinecap="round" />
    <path d={`M ${LAMP.x} ${LAMP.top} Q ${LAMP.x + 20} ${LAMP.top - 30} ${LAMP.head.x} ${LAMP.head.y}`} stroke="#0B0E16" strokeWidth={16} fill="none" />
    <rect x={LAMP.head.x - 30} y={LAMP.head.y - 8} width={80} height={22} rx={8} fill="#0B0E16" />
    <rect x={LAMP.head.x - 22} y={LAMP.head.y + 10} width={64} height={8} rx={4} fill="#F4F9FF" opacity={0.3 + 0.7 * flicker} />
    <Light x={LAMP.head.x + 10} y={LAMP.head.y + 20} rx={160} g="gCold" o={0.8 * flicker} />
    <ellipse cx={LAMP.x} cy={LAMP.foot + 6} rx={34} ry={10} fill="#000" opacity={0.5} />
    {/* the cone through the drizzle */}
    <path d={`M ${LAMP.head.x - 20} ${LAMP.head.y + 16} L ${LAMP.head.x + 40} ${LAMP.head.y + 16} L ${LAMP.pool.x + 330} ${LAMP.pool.y} L ${LAMP.pool.x - 300} ${LAMP.pool.y} Z`} fill="#DDEBFF" opacity={0.05 * flicker} />
  </g>
);

// ================================================================ inside the car (S13-S21)
/** The cabin seen from the passenger seat toward the driver (driver faces screen-left): window behind him. */
export const CabinSide: React.FC<{ t: number; lamp?: number; facing?: 1 | -1 }> = ({ t, lamp = 1, facing = -1 }) => {
  const wx = facing < 0 ? 470 : -200;
  return (
    <g>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#0E121D" />
      {/* the driver's window: the lot outside, the lamp's glow, drops on the glass */}
      <path d={`M ${wx} 420 L ${wx + 820} 380 L ${wx + 820} 1060 L ${wx + 40} 1080 Z`} fill="#1E2840" />
      <Light x={wx + 560} y={560} rx={420} g="gCold" o={0.55 * lamp} />
      <circle cx={wx + 600} cy={540} r={22} fill="#F2F7FF" opacity={0.7 * lamp} filter="url(#blur10)" />
      <GlassDrops t={t} seed={21} n={46} x0={wx + 20} y0={400} w={800} h={660} o={0.5} light={[wx + 560, 560, 380]} />
      <path d={`M ${wx} 420 L ${wx + 820} 380 L ${wx + 820} 1060 L ${wx + 40} 1080 Z`} fill="none" stroke="#06080E" strokeWidth={40} strokeLinejoin="round" />
      {/* the roof lining and the door below the window */}
      <path d="M -300 -300 L 1380 -300 L 1380 360 L -300 420 Z" fill="#141826" />
      <path d={`M -300 1080 L 1380 1060 L 1380 2300 L -300 2300 Z`} fill="#121623" />
      <path d={`M ${wx + 60} 1160 L ${wx + 700} 1150`} stroke="#1E2434" strokeWidth={26} strokeLinecap="round" />
    </g>
  );
};
/** The steering wheel in profile (an ellipse seen edge-on) at (x, y). */
export const WheelSide: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-16)`}>
    {/* the dashboard under it, the column, the wheel seen almost edge-on */}
    <path d="M -600 120 Q -200 40 120 150 L 160 900 L -600 900 Z" fill="#090B12" />
    <rect x={-26} y={40} width={44} height={260} rx={16} fill="#0B0D15" transform="rotate(-30)" />
    <ellipse cx={0} cy={0} rx={58} ry={230} fill="none" stroke="#0A0C14" strokeWidth={40} />
    <ellipse cx={0} cy={0} rx={58} ry={230} fill="none" stroke="#3A4258" strokeWidth={6} transform="translate(12 -4)" opacity={0.9} />
    <ellipse cx={-6} cy={0} rx={22} ry={60} fill="#11141E" stroke="#2A3042" strokeWidth={4} />
  </g>
);
/** The windscreen view ahead (used behind S17, S19-S21): the lot through rain, the lamp ahead-left. */
export const Windscreen: React.FC<{ t: number; lamp?: number; warm?: number }> = ({ t, lamp = 1, warm = 0 }) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#0D111B" />
    <rect x={-300} y={200} width={W + 600} height={900} fill="#18213A" />
    <Light x={300} y={420} rx={520} g="gCold" o={0.5 * lamp} />
    <circle cx={290} cy={380} r={26} fill="#F2F7FF" opacity={0.75 * lamp} filter="url(#blur10)" />
    <rect x={-300} y={820} width={W + 600} height={300} fill="#141B2C" />
    <GlassDrops t={t} seed={31} n={70} x0={-100} y0={220} w={1280} h={860} o={0.45} light={[300, 420, 420]} />
    {warm > 0 ? <Light x={540} y={1300} rx={900} g="gWarm" o={0.18 * warm} /> : null}
  </g>
);

// ================================================================ the opening and closing lines
/** White, heavy, calm: the meme line at the start, the two lines at the end, same face and place. */
export const BigLine: React.FC<{ lines: string[]; o?: number[]; y?: number; size?: number }> = ({ lines, o = [], y = 720, size = 88 }) => (
  <g fontFamily={FONT.title} fontWeight={800} fontSize={size} textAnchor="middle">
    {lines.map((l, i) => (
      <text key={i} x={W / 2} y={y + i * size * 1.18} fill="#F5F6FA" opacity={clamp(o[i] ?? 1)} style={{ paintOrder: 'stroke' }} stroke="#0B0D16" strokeWidth={10} strokeLinejoin="round">
        {l}
      </text>
    ))}
  </g>
);

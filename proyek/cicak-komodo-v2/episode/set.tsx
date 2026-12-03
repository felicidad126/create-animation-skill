import React from 'react';
import { makeRoom, Room, Box, RoomShell, BackWindow, FloorShadow, LightVeil, Glow, Dust, rnd, lerp, clamp, Pt, pts } from '../../engine';

// The kitchen in Bekasi at ten at night, built for a tall frame. A small room (about 3.3 m across, 2.75 m high):
// a counter and sink under a night window on the back wall, a wall clock at ten, a doorway to the dark hall on the
// left wall, a tall fridge on the right wall with its door open, an island in the middle, two pendants over it.
// Only the left one is on: a bare bulb on its cord, the film's one warm light, which lights the ceiling around it
// (where the gecko hunts). The fridge is the second, cold light: small in the wides, the only light at the end.
//
// Everything is placed in room coordinates (u across, v down, w toward camera), so the same kitchen holds from any
// camera height: nk(vpY) makes the room seen from eye height vpY (540 eye level, higher numbers = a lower camera).

export const nk = (vpY = 540, vpX = 960, S = 3.0) => makeRoom({ x: vpX, y: vpY }, { x0: 620, x1: 1300, y0: 240, y1: 800 }, S);
export const NK = nk();
/** Room centimetres to (u, w): the room is 330 cm across and 400 cm deep (w 0 → 1). */
export const CM = { u: 330, w: 400, v: 275 };
export const K = {
  wall: '#30343D',
  side: '#282B33',
  floor: '#1F1D23',
  ceiling: '#2D2A31',
  cab: '#3E4B48',
  cabDark: '#313C3A',
  top: '#8E8678',
  topEdge: '#6E675C',
  fridge: '#7C8286',
  fridgeSide: '#5C6266',
  inside: '#B4C6E2',
  cold: '#9FC0FF',
};
export const BULB = { u: 0.33, w: 0.5, v: 0.2 }; // the bulb hangs here (the cord from the ceiling at v 0)
export const SHADE = { u: 0.56, w: 0.8, v: 0.16 }; // the second pendant, off, near the camera (clear of the gecko)
export const FRIDGE = { u: [0.83, 1] as [number, number], w: [0.15, 0.32] as [number, number], v: 0.2 };
export const PIP_AT = { u: 0.73, w: 0.27 };
export const ISLAND = { u: [0.26, 0.6] as [number, number], w: [0.5, 0.63] as [number, number], v: 0.7 };

/** A point on the ceiling for a plan position in room cm (x across from the left wall, y toward camera from the back wall). */
export const ceil = (R: Room, xcm: number, ycm: number, drop = 0) => R.P(xcm / CM.u, drop, ycm / CM.w);

/** The bare bulb on its cord, with a small enamel cap; `swing` in degrees, `on` 0..1, `burst` shows it broken. */
export const Bulb: React.FC<{ R: Room; swing: number; on: number; burst?: number; t: number; glow?: number }> = ({ R, swing, on, burst = 0, t, glow = 1 }) => {
  const top = R.P(BULB.u, 0, BULB.w);
  const at = R.P(BULB.u, BULB.v, BULB.w);
  const k = R.s(BULB.w) / R.s(0.5);
  const L = at.y - top.y;
  const r = (swing * Math.PI) / 180;
  const bx = top.x + Math.sin(r) * L;
  const by = top.y + Math.cos(r) * L;
  return (
    <g>
      <path d={`M ${top.x} ${top.y} L ${bx} ${by - 26 * k}`} stroke="#0E0B12" strokeWidth={3.5 * k} />
      <g transform={`translate(${bx} ${by}) rotate(${-swing}) scale(${k})`}>
        <path d="M -26 -30 Q 0 -44 26 -30 L 20 -20 L -20 -20 Z" fill="#3A3A44" />
        <rect x={-9} y={-24} width={18} height={12} fill="#1C1A22" />
        {burst < 0.5 ? (
          <g>
            <ellipse cx={0} cy={4} rx={15} ry={18} fill={on > 0.5 ? '#FFF2CC' : '#4A4650'} />
            <ellipse cx={-5} cy={-2} rx={4} ry={7} fill="#FFFFFF" opacity={on > 0.5 ? 0.85 : 0.25} />
            <path d="M -5 -6 L -3 6 L 3 6 L 5 -6" stroke={on > 0.5 ? '#FFB45E' : '#2A2830'} strokeWidth={2} fill="none" />
          </g>
        ) : (
          <g>
            {/* what's left of the bulb: jagged glass round the filament stem */}
            <path d="M -12 -12 L -8 -2 L -11 4 L -4 0 L 0 8 L 3 -1 L 9 3 L 7 -6 L 12 -12 Z" fill="#6A6672" opacity={0.8} />
            <path d="M -3 -12 L -2 2 M 3 -12 L 2 2" stroke="#2A2830" strokeWidth={2} />
          </g>
        )}
      </g>
      {on > 0.01 ? (
        <g opacity={on}>
          <Glow x={bx} y={by + 4 * k} r={70 * k} o={0.9 * glow} />
          <Glow x={bx} y={by + 4 * k} r={300 * k} o={0.5 * glow} />
        </g>
      ) : null}
    </g>
  );
};
export const bulbPos = (R: Room, swing: number) => {
  const top = R.P(BULB.u, 0, BULB.w);
  const at = R.P(BULB.u, BULB.v, BULB.w);
  const L = at.y - top.y;
  const r = (swing * Math.PI) / 180;
  return { x: top.x + Math.sin(r) * L, y: top.y + Math.cos(r) * L, k: R.s(BULB.w) / R.s(0.5) };
};

/** A pendant with an enamel shade, switched off. */
const DarkPendant: React.FC<{ R: Room }> = ({ R }) => {
  const top = R.P(SHADE.u, 0, SHADE.w);
  const at = R.P(SHADE.u, SHADE.v, SHADE.w);
  const k = R.s(SHADE.w) / R.s(0.5);
  return (
    <g>
      <path d={`M ${top.x} ${top.y} L ${at.x} ${at.y - 30 * k}`} stroke="#0E0B12" strokeWidth={3.5 * k} />
      <path d={`M ${at.x - 14 * k} ${at.y - 32 * k} L ${at.x + 14 * k} ${at.y - 32 * k} L ${at.x + 46 * k} ${at.y} L ${at.x - 46 * k} ${at.y} Z`} fill="#22202A" />
      <ellipse cx={at.x} cy={at.y} rx={46 * k} ry={8 * k} fill="#16141A" />
      <path d={`M ${at.x - 44 * k} ${at.y - 2 * k} L ${at.x - 14 * k} ${at.y - 31 * k}`} stroke="#FFB46A" strokeWidth={2 * k} opacity={0.35} />
    </g>
  );
};

/** A wall clock with its hands at ten o'clock (no numbers). */
const Clock10: React.FC<{ x: number; y: number; r: number; lit?: number }> = ({ x, y, r, lit = 1 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#CFC6B4" opacity={0.55 + 0.45 * lit} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#17141C" strokeWidth={r * 0.18} />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <path key={i} d={`M ${x + Math.sin(a) * r * 0.72} ${y - Math.cos(a) * r * 0.72} L ${x + Math.sin(a) * r * 0.82} ${y - Math.cos(a) * r * 0.82}`} stroke="#17141C" strokeWidth={r * 0.06} />;
    })}
    {/* minute hand on 12, hour hand on 10 */}
    <path d={`M ${x} ${y} L ${x} ${y - r * 0.68}`} stroke="#17141C" strokeWidth={r * 0.09} strokeLinecap="round" />
    <path d={`M ${x} ${y} L ${x + Math.sin((-60 * Math.PI) / 180) * r * 0.46} ${y - Math.cos((-60 * Math.PI) / 180) * r * 0.46}`} stroke="#17141C" strokeWidth={r * 0.13} strokeLinecap="round" />
    <circle cx={x} cy={y} r={r * 0.07} fill="#17141C" />
  </g>
);

/** The fridge against the right wall: body, the lit inside with shelves and a few things, the door swung open
 *  toward the back wall. `on` = its light. */
export const Fridge: React.FC<{ R: Room; on?: number }> = ({ R, on = 1 }) => {
  const [u0, u1] = FRIDGE.u;
  const [w0, w1] = FRIDGE.w;
  const v0 = FRIDGE.v;
  const Q = R.Q;
  const inner = Q([[u0, v0 + 0.04, w0 + 0.012], [u0, v0 + 0.04, w1 - 0.012], [u0, 0.97, w1 - 0.012], [u0, 0.97, w0 + 0.012]]);
  const shelves = [0.36, 0.5, 0.64, 0.8].map((v, i) => <polygon key={i} points={Q([[u0, v, w0 + 0.014], [u0 + 0.05, v, w0 + 0.014], [u0 + 0.05, v, w1 - 0.014], [u0, v, w1 - 0.014]])} fill="#B9CCE6" opacity={0.9} />);
  const items = [
    [0.36, 0.2, '#D9534F', 0.07], [0.36, 0.26, '#E9C46A', 0.05], [0.5, 0.19, '#4A9A7A', 0.06], [0.5, 0.25, '#EDE8DE', 0.08],
    [0.64, 0.22, '#C98E58', 0.06], [0.8, 0.2, '#8FA6B9', 0.1], [0.8, 0.27, '#B9705A', 0.07],
  ].map(([v, w, c, h], i) => {
    const a = R.P(u0 + 0.01, v as number, w as number);
    const b = R.P(u0 + 0.01, (v as number) - (h as number), (w as number) + 0.03);
    return <rect key={i} x={Math.min(a.x, b.x) - 4} y={b.y} width={Math.abs(b.x - a.x) + 8} height={a.y - b.y} rx={4} fill={c as string} opacity={0.85} />;
  });
  // the door: hinged at the far edge (w0), swung out into the room toward the back wall
  const hinge = (v: number) => R.P(u0, v, w0);
  const free = (v: number) => R.P(u0 - 0.15, v, w0 - 0.03);
  const door = pts([hinge(v0), free(v0), free(1), hinge(1)]);
  return (
    <g>
      <FloorShadow r={R} u={[u0 - 0.02, u1]} w={[w0, w1]} o={0.45} />
      <Box r={R} u={[u0, u1]} v={[v0, 1]} w={[w0, w1]} front={K.fridge} side={K.fridgeSide} top="#6C7276" />
      <polygon points={inner} fill={on > 0.5 ? K.inside : '#2A2E36'} />
      {on > 0.5 ? (
        <g>
          {shelves}
          {items}
          <polygon points={inner} fill="url(#nkInside)" />
        </g>
      ) : null}
      <polygon points={door} fill="#6E7478" stroke="#2A2E32" strokeWidth={3} />
      <polygon points={pts([R.P(u0 - 0.01, v0 + 0.03, w0 - 0.002), R.P(u0 - 0.14, v0 + 0.03, w0 - 0.028), R.P(u0 - 0.14, 0.96, w0 - 0.028), R.P(u0 - 0.01, 0.96, w0 - 0.002)])} fill="#C9D6E6" opacity={on > 0.5 ? 0.55 : 0.15} />
      {[0.42, 0.62, 0.82].map((v, i) => (
        <path key={i} d={`M ${R.P(u0 - 0.015, v, w0 - 0.003).x} ${R.P(u0 - 0.015, v, w0 - 0.003).y} L ${R.P(u0 - 0.135, v, w0 - 0.027).x} ${R.P(u0 - 0.135, v, w0 - 0.027).y}`} stroke="#9FB0C6" strokeWidth={6} />
      ))}
    </g>
  );
};

/** The doorway in the left wall, onto the dark hall. */
const Doorway: React.FC<{ R: Room }> = ({ R }) => {
  const Q = R.Q;
  return (
    <g>
      <polygon points={Q([[0, 0.14, 0.52], [0, 0.14, 0.74], [0, 1, 0.74], [0, 1, 0.52]])} fill="#0A090D" />
      <polygon points={Q([[0, 0.14, 0.52], [0, 0.14, 0.74], [0, 0.17, 0.74], [0, 0.17, 0.52]])} fill="#1A171F" />
      <polygon points={Q([[0, 0.14, 0.505], [0, 0.14, 0.52], [0, 1, 0.52], [0, 1, 0.505]])} fill="#3A3540" />
      <polygon points={Q([[0, 0.14, 0.74], [0, 0.14, 0.755], [0, 1, 0.755], [0, 1, 0.74]])} fill="#3A3540" />
    </g>
  );
};

/** The plaster ceiling: fine speckle and a few old hairline marks, over the ceiling polygon. */
const Plaster: React.FC<{ R: Room; id: string }> = ({ R, id }) => {
  const spots: React.ReactNode[] = [];
  for (let i = 0; i < 160; i++) {
    const u = rnd(51, i);
    const w = rnd(52, i);
    const p = R.P(u, 0, w);
    const k = R.s(w);
    spots.push(<ellipse key={i} cx={p.x} cy={p.y} rx={(1.2 + rnd(53, i) * 2.2) * k} ry={(0.8 + rnd(54, i) * 1.2) * k * 0.6} fill={rnd(55, i) > 0.5 ? '#3A3640' : '#221F27'} opacity={0.6} />);
  }
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}>
          <polygon points={R.Q([[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]])} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}clip)`}>{spots}</g>
      {/* the plaster seams: two faint lines across the ceiling */}
      {[0.3, 0.7].map((w, i) => (
        <path key={i} d={`M ${R.P(0, 0, w).x} ${R.P(0, 0, w).y} L ${R.P(1, 0, w).x} ${R.P(1, 0, w).y}`} stroke="#211E26" strokeWidth={2 * R.s(w)} opacity={0.6} />
      ))}
    </g>
  );
};

/** The lamp's pool on the ceiling: a warm ellipse in perspective round the cord's root. */
export const CeilingPool: React.FC<{ R: Room; id: string; on: number; swing: number; o?: number }> = ({ R, id, on, swing, o = 0.6 }) => {
  if (on <= 0.01) return null;
  const c = R.P(BULB.u + swing * 0.0015, 0, BULB.w);
  const a = R.P(BULB.u - 0.38, 0, BULB.w);
  const b = R.P(BULB.u, 0, BULB.w + 0.32);
  const rx = Math.abs(c.x - a.x);
  const ry = Math.abs(b.y - c.y);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}pool`}>
          <stop offset="0%" stopColor="#FFD7A0" stopOpacity={0.75} />
          <stop offset="35%" stopColor="#FFB45E" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#FFB45E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={c.x} cy={c.y + ry * 0.2} rx={rx} ry={ry} fill={`url(#${id}pool)`} opacity={o * on} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

/** Rim lights for the night kitchen: a thin edge from the side the light is on, a faint spill on that side only
 *  (no halo all round). rimFridge: the fridge on the right; rimBulbL: the bulb on the left; rimFridgeK: the same as
 *  rimFridge for drawings scaled about 5x (the gecko's head in close-up), with a wide region so nothing clips. */
export const NightDefs: React.FC = () => (
  <defs>
    <filter id="rimFridge" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx={4} dy={-1} stdDeviation={1.6} floodColor="#A9C6FF" floodOpacity={0.95} />
      <feDropShadow dx={9} dy={0} stdDeviation={6} floodColor="#6A8CFF" floodOpacity={0.16} />
    </filter>
    <filter id="rimBulbL" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx={-4} dy={1} stdDeviation={1.6} floodColor="#FFB15A" floodOpacity={0.95} />
      <feDropShadow dx={-9} dy={0} stdDeviation={6} floodColor="#FF9A4A" floodOpacity={0.16} />
    </filter>
    <filter id="rimFridgeK" x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx={0.75} dy={-0.2} stdDeviation={0.3} floodColor="#A9C6FF" floodOpacity={0.95} />
      <feDropShadow dx={1.6} dy={0} stdDeviation={1.1} floodColor="#6A8CFF" floodOpacity={0.18} />
    </filter>
  </defs>
);

/**
 * The kitchen. Draw order is depth, so a shot puts its own things (the gecko on the ceiling, Pip, the island) in the
 * gaps: `ceiling` children are drawn on the ceiling (before the lamps), `mid` children after the back counter and
 * fridge (Pip goes here), then the island, the lamps and the veil.
 */
export const NightKitchen: React.FC<{
  R?: Room; t: number; id: string; swing?: number; bulbOn?: number; burst?: number; fridgeOn?: number; veil?: number;
  ceiling?: React.ReactNode; wall?: React.ReactNode; mid?: React.ReactNode; front?: React.ReactNode; island?: boolean; dust?: boolean;
}> = ({ R = NK, t, id, swing = 0, bulbOn = 1, burst = 0, fridgeOn = 1, veil = 0.55, ceiling, wall, mid, front, island = true, dust = true }) => {
  const { P, Q } = R;
  const B = R.back;
  const T = 0.72;
  const wx = (u: number) => lerp(B.x0, B.x1, u);
  const wy = (v: number) => lerp(B.y0, B.y1, v);
  const bp = bulbPos(R, swing);
  const fridgeLight = Q([[FRIDGE.u[0], 1, FRIDGE.w[0]], [FRIDGE.u[0], 1, FRIDGE.w[1]], [0.5, 1, FRIDGE.w[1] + 0.2], [0.55, 1, FRIDGE.w[0] - 0.05]]);
  const lights: [number, number, number][] = [];
  if (bulbOn > 0.5) lights.push([bp.x, bp.y + 40, 520 * bp.k]);
  const fl = P(FRIDGE.u[0] - 0.06, 0.6, (FRIDGE.w[0] + FRIDGE.w[1]) / 2);
  if (fridgeOn > 0.5) lights.push([fl.x, fl.y, 300 * R.s(0.25)]);
  const win = P(0.26, 0.36, 0);
  lights.push([win.x, win.y, 150]);
  return (
    <g>
      <defs>
        <linearGradient id="nkInside" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <NightDefs />
      <RoomShell r={R} id={id} floor="tiles" wall={K.wall} side={K.side} floorC={K.floor} ceiling={K.ceiling} lines="#17151B" />
      {/* the floor carries on past the near plane in tall frames */}
      <rect x={-1500} y={P(0, 1, 1).y - 2} width={5000} height={2000} fill={K.floor} />
      <rect x={-1500} y={P(0, 1, 1).y - 2} width={5000} height={2000} fill="#000" opacity={0.5} />
      <Plaster R={R} id={`${id}pl`} />
      <CeilingPool R={R} id={`${id}cp`} on={bulbOn} swing={swing} />
      {ceiling}
      {/* the back wall: splashback, the night window over the sink, the clock */}
      <rect x={B.x0} y={wy(0.56)} width={(B.x1 - B.x0) * 0.62} height={wy(T) - wy(0.56)} fill="#3E464A" opacity={0.6} />
      <BackWindow r={R} id={`${id}w`} t={t} x0={wx(0.1)} x1={wx(0.42)} y0={wy(0.2)} y1={wy(0.52)} sun={{ x: wx(0.34), y: wy(0.3) }} cols={2} curtains={false} night />
      <rect x={wx(0.1)} y={wy(0.2)} width={wx(0.42) - wx(0.1)} height={wy(0.52) - wy(0.2)} fill="#05060F" opacity={0.5} />
      <Clock10 x={wx(0.58)} y={wy(0.2)} r={26} lit={bulbOn} />
      {wall}
      {/* the back counter with the sink under the window */}
      <Box r={R} u={[0, 0.62]} v={[T, 1]} w={[0, 0.13]} front={K.cab} side={K.cabDark} />
      {Array.from({ length: 5 }).map((_, i) => {
        const a = 0.01 + (0.6 * i) / 5;
        const b = 0.01 + (0.6 * (i + 1)) / 5 - 0.012;
        return <polygon key={i} points={Q([[a, T + 0.03, 0.13], [b, T + 0.03, 0.13], [b, 0.96, 0.13], [a, 0.96, 0.13]])} fill="none" stroke="#25302E" strokeWidth={3} />;
      })}
      <Box r={R} u={[0, 0.63]} v={[T - 0.02, T]} w={[0, 0.145]} front={K.topEdge} top={K.top} side={K.topEdge} />
      <polygon points={Q([[0.14, T - 0.02, 0.03], [0.38, T - 0.02, 0.03], [0.38, T - 0.02, 0.11], [0.14, T - 0.02, 0.11]])} fill="#6A7278" />
      <polygon points={Q([[0.15, T - 0.02, 0.04], [0.37, T - 0.02, 0.04], [0.37, T - 0.02, 0.1], [0.15, T - 0.02, 0.1]])} fill="#3E4448" />
      {(() => {
        const a = P(0.26, T - 0.02, 0.02);
        return <path d={`M ${a.x} ${a.y} L ${a.x} ${a.y - 50} Q ${a.x} ${a.y - 66} ${a.x + 20} ${a.y - 62} L ${a.x + 20} ${a.y - 52}`} stroke="#8E949A" strokeWidth={7} fill="none" strokeLinecap="round" />;
      })()}
      {(() => {
        // a rice cooker and a stack of plates on the worktop: a Bekasi kitchen, not a showroom
        const rc = P(0.5, T - 0.02, 0.07);
        const pl = P(0.07, T - 0.02, 0.07);
        return (
          <g>
            <ellipse cx={rc.x} cy={rc.y - 4} rx={34} ry={10} fill="#1A181E" />
            <path d={`M ${rc.x - 34} ${rc.y - 4} L ${rc.x - 30} ${rc.y - 50} Q ${rc.x} ${rc.y - 64} ${rc.x + 30} ${rc.y - 50} L ${rc.x + 34} ${rc.y - 4} Z`} fill="#D8D2C6" opacity={0.75} />
            <path d={`M ${rc.x - 30} ${rc.y - 30} L ${rc.x + 30} ${rc.y - 30}`} stroke="#8E8A80" strokeWidth={3} />
            <rect x={rc.x - 6} y={rc.y - 24} width={12} height={8} rx={2} fill="#E06A4A" opacity={0.9} />
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={pl.x} cy={pl.y - 4 - i * 6} rx={30} ry={8} fill="#BDB6A8" stroke="#6E685E" strokeWidth={2} opacity={0.8} />
            ))}
          </g>
        );
      })()}
      <Doorway R={R} />
      {/* a shelf of jars on the left wall above the counter */}
      <polygon points={Q([[0, 0.38, 0.14], [0.035, 0.38, 0.14], [0.035, 0.38, 0.4], [0, 0.38, 0.4]])} fill="#4A3A34" />
      {[0.17, 0.22, 0.27, 0.32, 0.37].map((w, i) => {
        const p = P(0.015, 0.38, w);
        const h = (28 + rnd(61, i) * 20) * R.s(w);
        return <rect key={i} x={p.x - 9 * R.s(w)} y={p.y - h} width={18 * R.s(w)} height={h} rx={4} fill={['#8E6A4A', '#6E7A62', '#A89A6E', '#7A4E40', '#5E6E7E'][i]} opacity={0.85} />;
      })}
      {fridgeOn > 0.5 ? <polygon points={fridgeLight} fill={K.cold} opacity={0.1} style={{ mixBlendMode: 'screen' }} /> : null}
      <Fridge R={R} on={fridgeOn} />
      {mid}
      {island ? <Island R={R} /> : null}
      <DarkPendant R={R} />
      <Bulb R={R} swing={swing} on={bulbOn} burst={burst} t={t} />
      <LightVeil id={`${id}veil`} lights={lights} o={veil} />
      {bulbOn > 0.5 ? <Glow x={bp.x} y={bp.y} r={120 * bp.k} o={0.7} /> : null}
      {fridgeOn > 0.5 ? <Glow x={fl.x} y={fl.y} r={220 * R.s(0.25)} kind="cool" o={0.22} /> : null}
      {dust && bulbOn > 0.5 ? <Dust t={t} seed={17} x0={bp.x - 220 * bp.k} y0={bp.y - 120 * bp.k} w={440 * bp.k} h={420 * bp.k} n={26} o={0.45} /> : null}
      {front}
    </g>
  );
};

/** The island in the middle of the kitchen (drawn by NightKitchen; exported for shots that need it in front). */
export const Island: React.FC<{ R: Room }> = ({ R }) => {
  const [u0, u1] = ISLAND.u;
  const [w0, w1] = ISLAND.w;
  const T = ISLAND.v;
  const a = R.P(u0, T, w1);
  const b = R.P(u1, 1, w1);
  return (
    <g>
      <FloorShadow r={R} u={[u0, u1]} w={[w0, w1]} o={0.5} />
      <Box r={R} u={[u0 + 0.01, u1 - 0.01]} v={[T, 1]} w={[w0 + 0.01, w1 - 0.01]} front={K.cab} side={K.cabDark} />
      <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} fill="url(#g3fadeDown)" />
      <Box r={R} u={[u0, u1]} v={[T - 0.025, T]} w={[w0, w1]} front={K.topEdge} top={K.top} side={K.topEdge} rim />
      {/* a fruit bowl and a jar of crackers on top */}
      {(() => {
        const p = R.P((u0 + u1) / 2 - 0.06, T - 0.025, (w0 + w1) / 2);
        const q = R.P(u1 - 0.08, T - 0.025, (w0 + w1) / 2);
        const k = R.s((w0 + w1) / 2) / R.s(0.5);
        return (
          <g>
            <ellipse cx={p.x} cy={p.y - 6 * k} rx={40 * k} ry={12 * k} fill="#C9BFAE" />
            {[-18, 0, 16].map((dx, i) => (
              <circle key={i} cx={p.x + dx * k} cy={p.y - (16 + (i === 1 ? 6 : 0)) * k} r={12 * k} fill={['#D9883A', '#E6C24A', '#C9553E'][i]} />
            ))}
            <rect x={q.x - 16 * k} y={q.y - 54 * k} width={32 * k} height={50 * k} rx={6 * k} fill="#D9CDB0" opacity={0.6} />
            <rect x={q.x - 18 * k} y={q.y - 60 * k} width={36 * k} height={8 * k} rx={3 * k} fill="#B8402E" />
          </g>
        );
      })()}
    </g>
  );
};

/** Ceiling plan cm (from the left wall, toward camera from the back wall) to world, for this room. */
export const ceilProj = (R: Room, drop = 0) => (p: Pt) => R.P(p.x / CM.u, drop, p.y / CM.w);
export const clamp01 = clamp;

// ---------------------------------------------------------------- the kitchen from the side (S13)
/** The same kitchen seen side-on with a long lens: ceiling, floor, the back wall flat behind. The bulb on the left,
 *  the fridge on the right (its door open away from us, its cold light spilling left over Pip). Units: 3.6 world
 *  units per cm; the ceiling at SIDE.ceil, the floor at SIDE.floor. */
export const SIDE = { ceil: -180, floor: 810, k: 3.6, bulbX: 520, cord: 150, fridgeX: 1290 };
export const SideKitchen: React.FC<{ t: number; id: string; swing: number; bulbOn: number; burst: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ t, id, swing, bulbOn, burst, children, front }) => {
  const C = SIDE.ceil;
  const F = SIDE.floor;
  const r = (swing * Math.PI) / 180;
  const bx = SIDE.bulbX + Math.sin(r) * SIDE.cord;
  const by = C + Math.cos(r) * SIDE.cord;
  const fx = SIDE.fridgeX;
  const fTop = F - 180 * SIDE.k;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}spill`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#CFE0FF" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#CFE0FF" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}pool`}>
          <stop offset="0%" stopColor="#FFD7A0" stopOpacity={0.6} />
          <stop offset="40%" stopColor="#FFB45E" stopOpacity={0.2} />
          <stop offset="100%" stopColor="#FFB45E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <NightDefs />
      {/* back wall, ceiling, floor */}
      <rect x={-1500} y={-1500} width={5000} height={5000} fill={K.wall} />
      <rect x={-1500} y={-1500} width={5000} height={1500 + C} fill={K.ceiling} />
      <rect x={-1500} y={C - 4} width={5000} height={8} fill="#000" opacity={0.35} />
      <rect x={-1500} y={F} width={5000} height={2000} fill={K.floor} />
      {Array.from({ length: 40 }).map((_, i) => (
        <path key={i} d={`M ${-400 + i * 80} ${F} L ${-900 + i * 110} ${F + 900}`} stroke="#17151B" strokeWidth={3} />
      ))}
      {[0.12, 0.3, 0.55].map((d, i) => (
        <path key={`h${i}`} d={`M -1500 ${F + d * 600} L 3500 ${F + d * 600}`} stroke="#17151B" strokeWidth={3} />
      ))}
      <rect x={-1500} y={F - 22} width={5000} height={22} fill={S3trim} />
      {/* the window onto the night, the clock at ten, a shelf of jars */}
      <rect x={690} y={130} width={280} height={250} fill="#0C1230" />
      {Array.from({ length: 30 }).map((_, i) => (
        <circle key={i} cx={700 + rnd(141, i) * 260} cy={140 + rnd(142, i) * 150} r={1 + rnd(143, i) * 1.6} fill="#EAF0FF" opacity={0.7} />
      ))}
      <circle cx={900} cy={190} r={15} fill="#AEB6D6" opacity={0.75} />
      <rect x={680} y={120} width={300} height={14} fill="#17131C" />
      <rect x={680} y={376} width={300} height={14} fill="#17131C" />
      <rect x={680} y={120} width={14} height={270} fill="#17131C" />
      <rect x={966} y={120} width={14} height={270} fill="#17131C" />
      <rect x={823} y={120} width={12} height={270} fill="#17131C" />
      <g>
        <circle cx={1110} cy={130} r={34} fill="#CFC6B4" opacity={0.55 + 0.45 * bulbOn} />
        <circle cx={1110} cy={130} r={34} fill="none" stroke="#17141C" strokeWidth={6} />
        <path d="M 1110 130 L 1110 107" stroke="#17141C" strokeWidth={3} strokeLinecap="round" />
        <path d={`M 1110 130 L ${1110 + Math.sin((-60 * Math.PI) / 180) * 16} ${130 - Math.cos((-60 * Math.PI) / 180) * 16}`} stroke="#17141C" strokeWidth={4.5} strokeLinecap="round" />
      </g>
      {/* the island, side-on, on the left */}
      <rect x={160} y={F - 90 * SIDE.k} width={460} height={90 * SIDE.k} fill={K.cab} />
      <rect x={150} y={F - 90 * SIDE.k - 16} width={480} height={18} fill={K.top} />
      <rect x={150} y={F - 90 * SIDE.k - 16} width={480} height={4} fill="#FFB46A" opacity={0.5 * bulbOn} />
      {[0, 1].map((i) => (
        <rect key={i} x={190 + i * 220} y={F - 80 * SIDE.k} width={190} height={70 * SIDE.k} fill="none" stroke="#25302E" strokeWidth={4} />
      ))}
      {/* the fridge, side-on, on the right, its light spilling left */}
      <polygon points={`${fx},${fTop + 40} ${fx - 620},${fTop - 60} ${fx - 760},${F + 120} ${fx},${F}`} fill={`url(#${id}spill)`} style={{ mixBlendMode: 'screen' }} />
      <rect x={fx} y={fTop} width={260} height={F - fTop} fill={K.fridge} />
      <rect x={fx} y={fTop} width={260} height={F - fTop} fill="#000" opacity={0.35} />
      <rect x={fx - 8} y={fTop + 10} width={14} height={F - fTop - 20} fill="#C9D8F2" />
      {bulbOn > 0.5 ? <ellipse cx={SIDE.bulbX} cy={C + 30} rx={620} ry={150} fill={`url(#${id}pool)`} style={{ mixBlendMode: 'screen' }} /> : null}
      {children}
      {/* the bulb on its cord */}
      <path d={`M ${SIDE.bulbX} ${C} L ${bx} ${by - 24}`} stroke="#0E0B12" strokeWidth={5} />
      <g transform={`translate(${bx} ${by}) rotate(${-swing})`}>
        <path d="M -28 -34 Q 0 -50 28 -34 L 22 -22 L -22 -22 Z" fill="#3A3A44" />
        {burst < 0.5 ? <ellipse cx={0} cy={4} rx={17} ry={21} fill={bulbOn > 0.5 ? '#FFF2CC' : '#4A4650'} /> : <path d="M -14 -16 L -9 -4 L -13 4 L -5 0 L 0 9 L 4 -1 L 10 4 L 8 -7 L 14 -16 Z" fill="#6A6672" />}
      </g>
      <LightVeil id={`${id}veil`} lights={[...(bulbOn > 0.5 ? ([[bx, by + 60, 640]] as [number, number, number][]) : []), [fx - 220, F - 260, 700]]} o={bulbOn > 0.5 ? 0.5 : 0.64} />
      {bulbOn > 0.5 ? <Glow x={bx} y={by} r={140} o={0.9} /> : null}
      {bulbOn > 0.5 ? <Glow x={bx} y={by} r={500} o={0.4} /> : null}
      <Glow x={fx} y={F - 340} r={360} kind="cool" o={0.38} />
      {front}
    </g>
  );
};
const S3trim = '#1A1720';

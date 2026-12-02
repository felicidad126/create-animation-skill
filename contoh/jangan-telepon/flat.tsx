import React from 'react';
import { makeRoom, Room, Box, RoomShell, WallFrame, FloorShadow, LightVeil, Glow, Dust, rnd, clamp, lerp, Pt, FONT } from '../../engine';
import { carouselAngle, carouselSpeed, flicker, bulbOn, treeLevel, buzz, screen, faceDown, phoneGlow } from './story';

// The flat on Christmas Eve, built with the room kit for a tall frame: a narrow back wall with a snowy window and the
// street light outside, a sofa along the left wall, a side table with a music-box carousel in the back-left corner,
// the tree in the back-right corner, a rug, the phone on the floor and the tree's foot switch on its cord.
// Light before the turn: the phone (cool), the carousel's bulb (warm, throwing horse shadows round the walls) and the
// flickering street light. After: the tree. Every state comes from the global frame f (story.ts).

export const BACK = { x0: 700, x1: 1220, y0: 250, y1: 800 };
export const ROOM = makeRoom({ x: 960, y: 560 }, BACK, 3.2);
export const ROOM_HI = makeRoom({ x: 960, y: 330 }, BACK, 3.2); // high angle: more floor
export const ROOM_LO = makeRoom({ x: 960, y: 700 }, BACK, 3.2); // low angle: more ceiling

const PAL = { wall: '#2F3350', side: '#262A44', floor: '#3A2C30', ceiling: '#15172A', lines: '#2A1F24' };
export const WIN = { x0: 830, x1: 1040, y0: 330, y1: 630 };
/** The carousel's size in the room per unit of depth scale (about 80 units across on the sofa seat). */
export const CAROUSEL_K = 0.42;
export const SPOT = {
  hero: { u: 0.25, w: 0.56 },
  phone: { u: 0.335, w: 0.6 },
  sw: { u: 0.405, w: 0.585 }, // where the near foot reaches when the leg goes out
  tree: { u: 0.78, w: 0.16 },
  table: { u: 0.08, w: 0.15, v: 0.74 },
  carousel: { u: 0.07, w: 0.6, v: 0.78 }, // on the sofa seat, beside the hero's shoulder: within reach from the floor
};

/** Where the hero's hips sit, seated on the floor at (u, w), and the rig scale for that depth. */
export const seat = (r: Room, u = SPOT.hero.u, w = SPOT.hero.w) => {
  const p = r.P(u, 1, w);
  const scale = (0.62 * (BACK.y1 - BACK.y0) * r.s(w)) / 378;
  return { x: p.x, y: p.y - 22 * scale, scale, floor: p.y };
};

// ------------------------------------------------------------------ the carousel (a music box)

/** A carousel horse, facing right, about 60 wide at k = 1. `shadow` draws it as one dark silhouette. */
export const Horse: React.FC<{ x: number; y: number; k: number; flip?: number; shadow?: boolean; gait?: number; fill?: string }> = ({ x, y, k, flip = 1, shadow = false, gait = 0, fill = '#EDE3CF' }) => {
  const ink = shadow ? fill : '#2A2026';
  const body = shadow ? fill : '#EDE3CF';
  const sw = shadow ? 0 : 2.2;
  const lf = 6 * gait;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip * k} ${k})`}>
      {/* tail and far legs first */}
      <path d={`M -19 -3 Q -31 -2 -28 12`} stroke={shadow ? fill : '#C9A45A'} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M -9 5 L ${-14 - lf * 0.4} 15 L ${-11 - lf * 0.4} 22`} stroke={shadow ? fill : '#D8CDB6'} strokeWidth={4.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M 9 5 L ${15 + lf * 0.3} 12 L ${21 + lf * 0.3} 9`} stroke={shadow ? fill : '#D8CDB6'} strokeWidth={4.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* body, neck and head */}
      <ellipse cx={0} cy={0} rx={19} ry={8.5} fill={body} stroke={ink} strokeWidth={sw} />
      <path d="M 8 -3 L 15 -19 Q 18 -27 25 -26 Q 29 -25 32 -19 Q 33 -15 29 -15 L 23 -15 L 19 -1 Z" fill={body} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M 19 -26 L 21 -32 L 24 -26 Z" fill={body} stroke={ink} strokeWidth={sw * 0.8} strokeLinejoin="round" />
      {!shadow ? <path d="M 15 -21 Q 11 -14 10 -4" stroke="#C9A45A" strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
      {!shadow ? <circle cx={25.5} cy={-21} r={1.6} fill="#2A2026" /> : null}
      {/* near legs: the front one lifted, the back one reaching */}
      <path d={`M -13 5 L ${-21 + lf * 0.5} 13 L ${-24 + lf * 0.5} 21`} stroke={body} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M 12 4 L ${21 - lf * 0.3} 9 L ${18 - lf * 0.3} 16`} stroke={body} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {!shadow ? (
        <g>
          <path d={`M -13 5 L ${-21 + lf * 0.5} 13 L ${-24 + lf * 0.5} 21`} stroke={ink} strokeWidth={1.4} fill="none" opacity={0.5} />
          <path d="M -6 -8 Q 0 -10 7 -8 L 6 -1 L -5 -1 Z" fill="#B8443E" stroke={ink} strokeWidth={1.6} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * The music-box carousel, base centre at (x, y) (its foot), s = 1 about 130 wide. theta turns it; speed (0..1) lets
 * the horses bob only while it turns; light (0..1) its bulb.
 */
export const Carousel: React.FC<{ x: number; y: number; s: number; theta: number; speed?: number; light?: number }> = ({ x, y, s, theta, speed = 1, light = 1 }) => {
  const R = 44 * s;
  const ry = 11 * s;
  const drumH = 24 * s;
  const top = y - drumH;
  const rimY = top - 86 * s;
  const crx = 68 * s;
  const cry = 16 * s;
  const apexY = rimY - 40 * s;
  const horses = [0, 1, 2, 3].map((i) => {
    const ph = theta + (i * Math.PI) / 2;
    const z = Math.cos(ph);
    const bob = Math.sin(2 * theta + i * 1.7) * 7 * s * (0.35 + 0.65 * speed);
    return { i, ph, z, hx: x + R * Math.sin(ph), hy: top - 40 * s + z * ry * 0.6 + bob, k: s * (0.84 + 0.16 * z) };
  });
  const pole = (h: (typeof horses)[number]) => (
    <path key={`p${h.i}`} d={`M ${h.hx} ${rimY + h.z * cry * 0.9} L ${h.hx} ${top + h.z * ry}`} stroke={h.z > 0 ? '#D9B868' : '#8E7444'} strokeWidth={3.2 * s} />
  );
  const horse = (h: (typeof horses)[number]) => <Horse key={`h${h.i}`} x={h.hx} y={h.hy} k={h.k} flip={Math.cos(h.ph) >= 0 ? 1 : -1} gait={Math.sin(theta * 3 + h.i)} />;
  const back = horses.filter((h) => h.z < 0);
  const front = horses.filter((h) => h.z >= 0).sort((a, b) => a.z - b.z);
  // canopy stripes that turn with it
  const N = 14;
  const stripes: React.ReactNode[] = [];
  const scallops: React.ReactNode[] = [];
  for (let k = 0; k < N; k++) {
    const a = theta + (k * 2 * Math.PI) / N;
    const b2 = a + (2 * Math.PI) / N;
    const m = (a + b2) / 2;
    if (Math.cos(m) < -0.05) continue;
    const p1 = { x: x + crx * Math.sin(a), y: rimY + cry * Math.cos(a) };
    const p2 = { x: x + crx * Math.sin(b2), y: rimY + cry * Math.cos(b2) };
    const col = k % 2 ? '#B8443E' : '#E8DCC4';
    stripes.push(<polygon key={`st${k}`} points={`${x},${apexY} ${p1.x},${p1.y} ${p2.x},${p2.y}`} fill={col} />);
    const mid = { x: x + crx * Math.sin(m), y: rimY + cry * Math.cos(m) };
    const rr = Math.max(1.5, 0.5 * Math.hypot(p2.x - p1.x, p2.y - p1.y));
    scallops.push(<path key={`sc${k}`} d={`M ${p1.x} ${p1.y} Q ${mid.x} ${mid.y + rr * 1.5} ${p2.x} ${p2.y} Z`} fill={col} stroke="#6A2A28" strokeWidth={0.8 * s} />);
  }
  // little bulbs round the drum, turning with it
  const dots = Array.from({ length: 12 }).map((_, k) => {
    const a = theta + (k * 2 * Math.PI) / 12;
    if (Math.cos(a) < 0.05) return null;
    return <circle key={`d${k}`} cx={x + (R + 10 * s) * Math.sin(a)} cy={y - drumH * 0.5 + (ry + 2 * s) * Math.cos(a)} r={2.4 * s} fill={light > 0.2 ? '#FFE2A8' : '#8A7A5A'} />;
  });
  return (
    <g>
      <ellipse cx={x + 6 * s} cy={y + 3 * s} rx={(R + 22 * s) * 1.05} ry={ry + 6 * s} fill="#000" opacity={0.4} />
      {/* the drum */}
      <path d={`M ${x - R - 12 * s} ${top} L ${x - R - 12 * s} ${y} A ${R + 12 * s} ${ry + 3 * s} 0 0 0 ${x + R + 12 * s} ${y} L ${x + R + 12 * s} ${top} Z`} fill="#5A2F33" />
      <path d={`M ${x + R * 0.2} ${top} L ${x + R * 0.2} ${y + ry} A ${R + 12 * s} ${ry + 3 * s} 0 0 0 ${x + R + 12 * s} ${y} L ${x + R + 12 * s} ${top} Z`} fill="#3E1E24" opacity={0.6} />
      <ellipse cx={x} cy={top} rx={R + 12 * s} ry={ry + 3 * s} fill="#7A4A44" />
      <ellipse cx={x} cy={top} rx={R + 12 * s} ry={ry + 3 * s} fill="none" stroke="#C9A45A" strokeWidth={2.2 * s} />
      <path d={`M ${x - R - 12 * s} ${y - 3 * s} A ${R + 12 * s} ${ry + 3 * s} 0 0 0 ${x + R + 12 * s} ${y - 3 * s}`} stroke="#C9A45A" strokeWidth={2.4 * s} fill="none" />
      {dots}
      {/* the back horses, the column, the front horses */}
      {back.map(pole)}
      {back.map(horse)}
      <rect x={x - 7 * s} y={rimY} width={14 * s} height={top - rimY} fill="#C9A45A" />
      <rect x={x - 7 * s} y={rimY} width={5 * s} height={top - rimY} fill="#F2D892" opacity={0.7} />
      <rect x={x + 2 * s} y={rimY} width={5 * s} height={top - rimY} fill="#8E7444" opacity={0.7} />
      {front.map(pole)}
      {front.map(horse)}
      {/* the canopy */}
      <path d={`M ${x - crx} ${rimY} L ${x} ${apexY} L ${x + crx} ${rimY} A ${crx} ${cry} 0 0 1 ${x - crx} ${rimY} Z`} fill="#C8BBA2" />
      {stripes}
      {scallops}
      <path d={`M ${x - crx} ${rimY} A ${crx} ${cry} 0 0 0 ${x + crx} ${rimY}`} stroke="#C9A45A" strokeWidth={2.2 * s} fill="none" />
      <circle cx={x} cy={apexY - 4 * s} r={6 * s} fill="#D9B868" />
      <path d={`M ${x} ${apexY - 9 * s} L ${x} ${apexY - 22 * s} L ${x + 12 * s} ${apexY - 18 * s} L ${x} ${apexY - 14 * s}`} fill="#B8443E" stroke="#8E7444" strokeWidth={1.2 * s} />
      {/* its bulb, under the canopy */}
      <ellipse cx={x} cy={rimY + 10 * s} rx={9 * s} ry={5 * s} fill="#FFE7B8" opacity={0.4 + 0.6 * light} />
    </g>
  );
};

/** The carousel's bulb throws its horses round the walls: a warm wash with four dark horses sweeping through it. */
export const HorseShadows: React.FC<{ r: Room; f: number; id: string; o?: number }> = ({ r, f, id, o = 1 }) => {
  const theta = carouselAngle(f);
  const sp = carouselSpeed(f);
  const C = { x: 700, y: 470 };
  const clip = `M ${BACK.x0} ${BACK.y0} L ${BACK.x1} ${BACK.y0} L ${BACK.x1} ${BACK.y1} L ${BACK.x0} ${BACK.y1} Z M ${r.P(0, 0, 0).x} ${r.P(0, 0, 0).y} L ${r.P(0, 0, 0.95).x} ${r.P(0, 0, 0.95).y} L ${r.P(0, 1, 0.95).x} ${r.P(0, 1, 0.95).y} L ${r.P(0, 1, 0).x} ${r.P(0, 1, 0).y} Z`;
  // the light sits in the back-left corner, so each horse on the far side of the carousel travels along the back wall
  // to the corner, then out along the left wall toward us, growing as it comes
  const V = 0.32;
  const shapes: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const ph = theta + (i * Math.PI) / 2;
    const psi = ((((ph - Math.PI) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    if (Math.abs(psi) > Math.PI / 2) continue;
    const q = psi / (Math.PI / 2); // -1 at the right of the back wall .. 0 the corner .. +1 far along the left wall
    const fade = clamp((1 - Math.abs(q)) / 0.2);
    const pt = q <= 0 ? { x: BACK.x0 + -q * 340, y: BACK.y0 + V * (BACK.y1 - BACK.y0) } : r.P(0, V, q * 0.85);
    const k = 2.3 * (q <= 0 ? 1 : r.s(q * 0.85)) * (1 + 0.2 * Math.abs(q));
    const bob = Math.sin(2 * theta + i * 1.7) * 6 * (0.35 + 0.65 * sp) * k;
    shapes.push(
      <g key={i} opacity={fade}>
        <path d={`M ${pt.x} ${pt.y - 150 * k} L ${pt.x} ${pt.y + 150 * k}`} stroke="#07050C" strokeWidth={3.2 * k} />
        <Horse x={pt.x} y={pt.y + bob} k={k} flip={-1} shadow fill="#07050C" gait={Math.sin(theta * 3 + i)} />
      </g>,
    );
  }
  return (
    <g>
      <defs>
        <clipPath id={`${id}hc`}>
          <path d={clip} />
        </clipPath>
        <radialGradient id={`${id}hw`}>
          <stop offset="0%" stopColor="#FFC27A" stopOpacity={0.42} />
          <stop offset="55%" stopColor="#FFB46A" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#FFB46A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}hc)`} opacity={o}>
        <ellipse cx={C.x} cy={C.y} rx={560} ry={400} fill={`url(#${id}hw)`} style={{ mixBlendMode: 'screen' }} />
        <g opacity={0.7}>{shapes}</g>
      </g>
    </g>
  );
};

/**
 * Where horse i's shadow falls for a light at the carousel's centre: only horses on the far side throw one onto the
 * wall behind. x runs from +1.6 (right) to -1.6 (left) as the horse crosses the back, k is its size, o its fade.
 */
export const horseShadow = (theta: number, sp: number, i: number) => {
  const ph = theta + (i * Math.PI) / 2;
  const zc = -Math.cos(ph);
  if (zc < 0.12) return null;
  const z = Math.max(zc, 0.36);
  return {
    x: Math.sin(ph) / z,
    k: 1 / z,
    o: clamp((zc - 0.12) / 0.25),
    bob: Math.sin(2 * theta + i * 1.7) * 7 * (0.35 + 0.65 * sp) / z,
    gait: Math.sin(theta * 3 + i),
  };
};

// ------------------------------------------------------------------ the tree

const BULB_COLS = ['#FFE6B0', '#FFB04A', '#FF8A66', '#FFE6B0', '#FFD08A'];

/** The Christmas tree, its pot's foot at (x, y), h tall. Bulbs come on bottom to top after the switch (story.ts). */
export const XmasTree: React.FC<{ x: number; y: number; h: number; f: number; id: string }> = ({ x, y, h, f, id }) => {
  const lv = treeLevel(f);
  const potH = 0.12 * h;
  const tiers = [0, 1, 2, 3].map((i) => {
    const yb = y - potH - 0.03 * h - i * 0.19 * h;
    const yt = yb - 0.34 * h;
    const hw = 0.3 * h * (1 - i * 0.2);
    return { i, yb, yt, hw };
  });
  const bulbs: { x: number; y: number; c: string; hn: number }[] = [];
  tiers.forEach((tr, i) => {
    const n = 7 - i;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const bx = x + lerp(-tr.hw * 0.82, tr.hw * 0.78, u);
      const by = tr.yb - 0.05 * h - u * 0.07 * h + Math.sin(u * Math.PI) * 0.035 * h;
      bulbs.push({ x: bx, y: by, c: BULB_COLS[(k + i * 2) % BULB_COLS.length], hn: (y - by) / h });
    }
  });
  const apex = { x, y: tiers[3].yt };
  const star = (r: number) =>
    Array.from({ length: 10 })
      .map((_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const rr = k % 2 ? r * 0.45 : r;
        return `${apex.x + rr * Math.cos(a)},${apex.y - r * 0.5 + rr * Math.sin(a)}`;
      })
      .join(' ');
  return (
    <g>
      <ellipse cx={x + 10} cy={y + 2} rx={0.34 * h} ry={0.05 * h} fill="#000" opacity={0.45} />
      {/* the pot: a woven basket */}
      <path d={`M ${x - 0.15 * h} ${y - potH} L ${x + 0.15 * h} ${y - potH} L ${x + 0.12 * h} ${y} L ${x - 0.12 * h} ${y} Z`} fill="#6A4632" />
      {[0.3, 0.6].map((k, i) => (
        <path key={i} d={`M ${x - 0.15 * h + 0.03 * h * k} ${y - potH * (1 - k)} L ${x + 0.15 * h - 0.03 * h * k} ${y - potH * (1 - k)}`} stroke="#4A3022" strokeWidth={3} />
      ))}
      <rect x={x - 0.025 * h} y={y - potH - 0.04 * h} width={0.05 * h} height={0.05 * h} fill="#3A2620" />
      {tiers.map((tr) => {
        const zig = Array.from({ length: 9 })
          .map((_, k) => {
            const u = k / 8;
            const px = x + lerp(-tr.hw, tr.hw, u);
            const py = tr.yb + (k % 2 ? -0.025 * h : 0.01 * h) - Math.sin(u * Math.PI) * 0.0 * h;
            return `${px},${py}`;
          })
          .join(' ');
        return (
          <g key={tr.i}>
            <polygon points={`${x},${tr.yt} ${zig}`} fill="#1E3A33" />
            <polygon points={`${x},${tr.yt} ${x + tr.hw},${tr.yb} ${x + tr.hw * 0.25},${tr.yb - 0.02 * h}`} fill="#15292A" />
            <path d={`M ${x} ${tr.yt} L ${x - tr.hw} ${tr.yb}`} stroke="#2E5A48" strokeWidth={3} opacity={0.4 + 0.5 * lv} />
          </g>
        );
      })}
      {/* the wire and the bulbs */}
      {tiers.map((tr, i) => {
        const pts = bulbs.filter((_, j) => j >= [0, 7, 13, 18][i] && j < [7, 13, 18, 22][i]);
        return <path key={`w${i}`} d={`M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')}`} stroke="#0E1A18" strokeWidth={2} fill="none" />;
      })}
      {bulbs.map((bl, k) => {
        const on = bulbOn(f, bl.hn);
        return <circle key={`b${k}`} cx={bl.x} cy={bl.y} r={0.012 * h + 1} fill={on > 0.05 ? bl.c : '#3A3238'} opacity={on > 0.05 ? 0.55 + 0.45 * on : 1} />;
      })}
      <polygon points={star(0.06 * h)} fill={lv > 0.05 ? '#FFE7A0' : '#6E6040'} />
      {lv > 0.01 ? (
        <g style={{ mixBlendMode: 'screen' }}>
          {bulbs.map((bl, k) => {
            const on = bulbOn(f, bl.hn);
            const tw = 0.72 + 0.28 * Math.sin(f / (9 + (k % 4) * 2) + k * 2.3);
            return on > 0.01 ? <circle key={`g${k}`} cx={bl.x} cy={bl.y} r={0.045 * h} fill={`url(#${id}bg)`} opacity={on * tw} /> : null;
          })}
          <circle cx={apex.x} cy={apex.y - 0.03 * h} r={0.16 * h} fill={`url(#${id}bg)`} opacity={lv} />
        </g>
      ) : null}
      <defs>
        <radialGradient id={`${id}bg`}>
          <stop offset="0%" stopColor="#FFE2A8" stopOpacity={0.95} />
          <stop offset="35%" stopColor="#FFB46A" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#FFB46A" stopOpacity={0} />
        </radialGradient>
      </defs>
    </g>
  );
};

// ------------------------------------------------------------------ the window

/** The window onto the street: snow falling past the street light (which flickers), the houses across the road. */
export const SnowWindow: React.FC<{ f: number; id: string; x0?: number; x1?: number; y0?: number; y1?: number }> = ({ f, id, x0 = WIN.x0, x1 = WIN.x1, y0 = WIN.y0, y1 = WIN.y1 }) => {
  const w = x1 - x0;
  const h = y1 - y0;
  const fl = flicker(f);
  const lamp = { x: x1 - 0.3 * w, y: y0 + 0.2 * h };
  const post = x1 - 0.12 * w;
  const flakes = (n: number, seed: number, sp: number, r0: number) =>
    Array.from({ length: n }).map((_, i) => {
      const sx = x0 + rnd(seed, i) * w + Math.sin(f / (30 + rnd(seed + 1, i) * 20) + i) * 9;
      const sy = y0 + ((((rnd(seed + 2, i) * h + f * sp * (0.7 + rnd(seed + 3, i) * 0.6)) % h) + h) % h);
      const inCone = Math.abs(sx - lamp.x) < (sy - lamp.y) * 0.45 && sy > lamp.y;
      return <circle key={`${seed}-${i}`} cx={sx} cy={sy} r={r0 * (0.7 + rnd(seed + 4, i) * 0.6)} fill={inCone ? '#FFF1D6' : '#DCE6FF'} opacity={inCone ? 0.95 * (0.5 + 0.5 * fl) : 0.55} />;
    });
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}>
          <rect x={x0} y={y0} width={w} height={h} />
        </clipPath>
        <linearGradient id={`${id}sky`} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A0E2A" />
          <stop offset="100%" stopColor="#24294F" />
        </linearGradient>
        <radialGradient id={`${id}lamp`}>
          <stop offset="0%" stopColor="#FFD9A0" stopOpacity={0.9} />
          <stop offset="40%" stopColor="#FFB46A" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#FFB46A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}cone`} x1="0" y1={lamp.y} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFC98A" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#FFC98A" stopOpacity={0.08} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}clip)`}>
        <rect x={x0} y={y0} width={w} height={h} fill={`url(#${id}sky)`} />
        {flakes(18, 3, 0.45, 1.6)}
        {/* the houses across the road: dark, snow on the roofs, a few lit windows */}
        {[
          { a: x0 - 10, b: x0 + 0.42 * w, top: y0 + 0.52 * h, peak: 0.16 },
          { a: x0 + 0.38 * w, b: x0 + 0.86 * w, top: y0 + 0.6 * h, peak: 0.12 },
          { a: x0 + 0.8 * w, b: x1 + 20, top: y0 + 0.5 * h, peak: 0.14 },
        ].map((hs, i) => {
          const mid = (hs.a + hs.b) / 2;
          const pk = hs.top - hs.peak * h;
          return (
            <g key={`hs${i}`}>
              <path d={`M ${hs.a} ${y1} L ${hs.a} ${hs.top} L ${mid} ${pk} L ${hs.b} ${hs.top} L ${hs.b} ${y1} Z`} fill={i === 1 ? '#121530' : '#0F1229'} />
              <path d={`M ${hs.a - 4} ${hs.top + 2} L ${mid} ${pk - 4} L ${hs.b + 4} ${hs.top + 2} L ${hs.b} ${hs.top + 8} L ${mid} ${pk + 5} L ${hs.a} ${hs.top + 8} Z`} fill="#BCC8E6" opacity={0.75} />
              {[0, 1].map((k) => (
                <rect key={k} x={hs.a + (0.2 + k * 0.4) * (hs.b - hs.a)} y={hs.top + 0.1 * h} width={0.07 * w} height={0.08 * h} fill={(i + k) % 3 === 1 ? '#1A1E3A' : '#FFC27A'} opacity={0.85} />
              ))}
            </g>
          );
        })}
        {/* snow on the ground over there */}
        <rect x={x0} y={y1 - 0.12 * h} width={w} height={0.12 * h} fill="#8E9AC0" opacity={0.6} />
        {/* the street light */}
        <path d={`M ${post} ${y1} L ${post} ${lamp.y - 0.06 * h} Q ${post} ${lamp.y - 0.1 * h} ${post - 0.08 * w} ${lamp.y - 0.1 * h} L ${lamp.x + 6} ${lamp.y - 0.1 * h}`} stroke="#090A18" strokeWidth={6} fill="none" />
        <path d={`M ${lamp.x - 14} ${lamp.y - 0.08 * h} L ${lamp.x + 14} ${lamp.y - 0.08 * h} L ${lamp.x + 9} ${lamp.y} L ${lamp.x - 9} ${lamp.y} Z`} fill="#0C0D1C" />
        <path d={`M ${lamp.x - 8} ${lamp.y} L ${lamp.x + 8} ${lamp.y} L ${lamp.x + 0.42 * (y1 - lamp.y)} ${y1} L ${lamp.x - 0.42 * (y1 - lamp.y)} ${y1} Z`} fill={`url(#${id}cone)`} opacity={fl} style={{ mixBlendMode: 'screen' }} />
        <ellipse cx={lamp.x} cy={lamp.y + 1} rx={9} ry={4} fill="#FFF0D0" opacity={0.3 + 0.7 * fl} />
        <circle cx={lamp.x} cy={lamp.y + 6} r={60} fill={`url(#${id}lamp)`} opacity={fl} style={{ mixBlendMode: 'screen' }} />
        {flakes(26, 9, 0.9, 2.4)}
        {/* snow banked on the outside ledge */}
        <path d={`M ${x0} ${y1} Q ${x0 + 0.1 * w} ${y1 - 14} ${x0 + 0.3 * w} ${y1 - 10} Q ${x0 + 0.6 * w} ${y1 - 18} ${x0 + 0.8 * w} ${y1 - 9} Q ${x0 + 0.95 * w} ${y1 - 12} ${x1} ${y1} Z`} fill="#C8D2EE" opacity={0.85} />
      </g>
      {/* frame, mullions, sill */}
      <g fill="#1A1626">
        <rect x={x0 - 12} y={y0 - 12} width={w + 24} height={14} />
        <rect x={x0 - 12} y={y1 - 2} width={w + 24} height={10} />
        <rect x={x0 - 12} y={y0 - 12} width={14} height={h + 20} />
        <rect x={x1 - 2} y={y0 - 12} width={14} height={h + 20} />
        <rect x={x0 + w / 2 - 5} y={y0} width={10} height={h} />
        <rect x={x0} y={y0 + h * 0.36} width={w} height={8} />
      </g>
      <path d={`M ${x0 - 10} ${y1 + 8} L ${x1 + 10} ${y1 + 8}`} stroke="#FFC98A" strokeWidth={2} opacity={0.35 * fl} />
      <rect x={x0 - 18} y={y1 + 6} width={w + 36} height={12} fill="#4A3A40" />
      {/* curtains, drawn back */}
      {[
        { x: x0 - 70, fl: 1 },
        { x: x1 - 6, fl: -1 },
      ].map((c, i) => (
        <g key={`cu${i}`}>
          <path d={`M ${c.x} ${y0 - 26} L ${c.x + 76} ${y0 - 26} L ${c.x + 76 - c.fl * 10} ${y1 + 120} Q ${c.x + 38} ${y1 + 128} ${c.x - c.fl * 6} ${y1 + 120} Z`} fill="#3B2C46" />
          {[0.25, 0.55, 0.8].map((k, j) => (
            <rect key={j} x={c.x + 76 * k - 5} y={y0 - 24} width={10} height={h + 140} fill={j % 2 ? '#30243A' : '#46344F'} opacity={0.85} />
          ))}
        </g>
      ))}
      <rect x={x0 - 84} y={y0 - 34} width={w + 168} height={8} rx={4} fill="#120E18" />
    </g>
  );
};

/** Where the street light's lamp is (for glows outside the window group). */
export const LAMP: Pt = { x: WIN.x1 - 0.3 * (WIN.x1 - WIN.x0), y: WIN.y0 + 0.2 * (WIN.y1 - WIN.y0) };

// ------------------------------------------------------------------ the phone

/** The phone screen's contents in a w x h box with its top-left at (0, 0): the incoming call, or nothing. */
export const CallScreen: React.FC<{ w: number; h: number; f: number }> = ({ w, h, f }) => {
  const ring = (k: number) => {
    const p = (((f + k * 18) % 54) + 54) % 54 / 54;
    return <circle key={k} cx={w / 2} cy={h * 0.34} r={w * (0.2 + 0.25 * p)} fill="none" stroke="#9FC0FF" strokeWidth={w * 0.012} opacity={0.5 * (1 - p)} />;
  };
  return (
    <g>
      <rect width={w} height={h} fill="#1E2A48" />
      <rect width={w} height={h * 0.62} fill="#33508A" opacity={0.55} />
      {[0, 1, 2].map(ring)}
      {/* the caller: an avatar with no name, no photo */}
      <circle cx={w / 2} cy={h * 0.34} r={w * 0.19} fill="#5A6E96" />
      <circle cx={w / 2} cy={h * 0.31} r={w * 0.075} fill="#9AAACC" />
      <path d={`M ${w * 0.37} ${h * 0.43} Q ${w / 2} ${h * 0.35} ${w * 0.63} ${h * 0.43} Q ${w * 0.6} ${h * 0.46} ${w / 2} ${h * 0.465} Q ${w * 0.4} ${h * 0.46} ${w * 0.37} ${h * 0.43} Z`} fill="#9AAACC" />
      {/* greeked name line, no words */}
      <rect x={w * 0.3} y={h * 0.54} width={w * 0.4} height={h * 0.022} rx={h * 0.011} fill="#C8D4EE" opacity={0.75} />
      <rect x={w * 0.38} y={h * 0.585} width={w * 0.24} height={h * 0.014} rx={h * 0.007} fill="#C8D4EE" opacity={0.4} />
      {/* decline and accept */}
      <circle cx={w * 0.27} cy={h * 0.82} r={w * 0.1} fill="#D9564C" />
      <path d={`M ${w * 0.22} ${h * 0.825} Q ${w * 0.27} ${h * 0.8} ${w * 0.32} ${h * 0.825}`} stroke="#F6EFE3" strokeWidth={w * 0.03} fill="none" strokeLinecap="round" />
      <circle cx={w * 0.73} cy={h * 0.82} r={w * 0.1} fill="#4CAF72" />
      <path d={`M ${w * 0.68} ${h * 0.815} Q ${w * 0.73} ${h * 0.84} ${w * 0.78} ${h * 0.815}`} stroke="#F6EFE3" strokeWidth={w * 0.03} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** The four corners of the phone lying on the floor at (u, w): far-left, far-right, near-right, near-left. */
export const floorPhoneQuad = (r: Room, u = SPOT.phone.u, w = SPOT.phone.w) => [r.P(u - 0.03, 1, w - 0.05), r.P(u + 0.03, 1, w - 0.05), r.P(u + 0.03, 1, w + 0.05), r.P(u - 0.03, 1, w + 0.05)];
/** The phone lying flat on the floor in perspective: a quad from (u, w), face up (screen) or face down. */
export const FloorPhone: React.FC<{ r: Room; f: number; u?: number; w?: number }> = ({ r, f, u = SPOT.phone.u, w = SPOT.phone.w }) => {
  const bz = buzz(f);
  const jx = bz ? Math.sin(f * 9.1) * 2.2 * bz : 0;
  const down = faceDown(f);
  const du = 0.03;
  const dw = 0.05;
  const q = (uu: number, ww: number) => r.P(u + uu, 1, w + ww);
  const c = [q(-du, -dw), q(du, -dw), q(du, dw), q(-du, dw)];
  const pts = c.map((p) => `${p.x + jx},${p.y}`).join(' ');
  const inner = c.map((p, i) => {
    const m = r.P(u, 1, w);
    return `${lerp(p.x, m.x, 0.14) + jx},${lerp(p.y, m.y, 0.14)}`;
  });
  const sc = screen(f);
  return (
    <g>
      <polygon points={c.map((p) => `${p.x + 6},${p.y + 4}`).join(' ')} fill="#000" opacity={0.45} />
      <polygon points={pts} fill={down ? '#22202A' : '#121118'} stroke="#3A3846" strokeWidth={2} />
      {!down ? <polygon points={inner.join(' ')} fill={sc === 'call' ? '#4A6AA6' : '#2E3E66'} /> : <polygon points={inner.join(' ')} fill="#2A2832" />}
      {bz > 0
        ? [-1, 1].map((sd) => {
            const m = r.P(u, 1, w);
            const k = r.s(w);
            return <path key={sd} d={`M ${m.x + sd * 34 * k} ${m.y - 10 * k} q ${sd * 8 * k} ${8 * k} 0 ${16 * k}`} stroke="#CFE6FF" strokeWidth={3 * k} fill="none" strokeLinecap="round" opacity={0.7 * bz} />;
          })
        : null}
    </g>
  );
};

// ------------------------------------------------------------------ the set

const Sofa: React.FC<{ r: Room }> = ({ r }) => {
  const { Q } = r;
  return (
    <g>
      <FloorShadow r={r} u={[0, 0.19]} w={[0.28, 0.8]} o={0.45} />
      <Box r={r} u={[0, 0.05]} v={[0.56, 0.86]} w={[0.3, 0.8]} front="#463E56" top="#554B66" side="#3C354A" />
      <Box r={r} u={[0, 0.17]} v={[0.82, 0.97]} w={[0.3, 0.8]} front="#463E56" top="#5A5070" side="#3E3650" />
      <Box r={r} u={[0.04, 0.16]} v={[0.78, 0.83]} w={[0.36, 0.74]} front="#5A5070" top="#665A7C" side="#4A425C" />
      {/* the blanket thrown over the back, down the seat */}
      <polygon points={Q([[0.0, 0.6, 0.46], [0.05, 0.58, 0.46], [0.15, 0.79, 0.48], [0.17, 0.96, 0.5], [0.17, 0.97, 0.62], [0.15, 0.8, 0.6], [0.05, 0.58, 0.58], [0.0, 0.6, 0.58]])} fill="#7A3E3E" />
      <polygon points={Q([[0.15, 0.8, 0.5], [0.17, 0.96, 0.5], [0.17, 0.97, 0.56], [0.15, 0.8, 0.55]])} fill="#5E2E30" />
      <Box r={r} u={[0, 0.18]} v={[0.7, 0.84]} w={[0.3, 0.36]} front="#4E4560" top="#605674" side="#3E3650" />
      <Box r={r} u={[0, 0.18]} v={[0.7, 0.84]} w={[0.74, 0.8]} front="#4E4560" top="#605674" side="#3E3650" />
      {[[0.17, 0.32], [0.17, 0.78]].map(([u, w], i) => (
        <polygon key={i} points={Q([[u - 0.02, 0.97, w], [u, 0.97, w], [u, 1, w], [u - 0.02, 1, w]])} fill="#1A1420" />
      ))}
    </g>
  );
};

const SideTable: React.FC<{ r: Room }> = ({ r }) => {
  const { Q } = r;
  const v = SPOT.table.v;
  return (
    <g>
      <FloorShadow r={r} u={[0.02, 0.14]} w={[0.08, 0.22]} o={0.4} />
      {[[0.03, 0.09], [0.13, 0.09], [0.03, 0.21], [0.13, 0.21]].map(([u, w], i) => (
        <polygon key={i} points={Q([[u - 0.006, v + 0.03, w], [u + 0.006, v + 0.03, w], [u + 0.006, 1, w], [u - 0.006, 1, w]])} fill="#3A2826" />
      ))}
      <Box r={r} u={[0.02, 0.14]} v={[v, v + 0.03]} w={[0.08, 0.22]} front="#5B4038" top="#6E5046" side="#4A322C" rim />
      {/* a book under the carousel */}
      <Box r={r} u={[0.04, 0.12]} v={[v - 0.012, v]} w={[0.11, 0.19]} front="#3E5A6A" top="#4A6A7A" side="#304858" />
    </g>
  );
};

const Gifts: React.FC<{ r: Room }> = ({ r }) => (
  <g>
    <FloorShadow r={r} u={[0.66, 0.78]} w={[0.22, 0.32]} o={0.4} />
    <Box r={r} u={[0.67, 0.75]} v={[0.92, 1]} w={[0.22, 0.3]} front="#7A3438" top="#8E4044" side="#5E282C" />
    <polygon points={r.Q([[0.705, 0.92, 0.3], [0.715, 0.92, 0.3], [0.715, 1, 0.3], [0.705, 1, 0.3]])} fill="#D9B868" />
    <Box r={r} u={[0.86, 0.95]} v={[0.9, 1]} w={[0.26, 0.34]} front="#2E5048" top="#3A6056" side="#22403A" />
    <polygon points={r.Q([[0.9, 0.9, 0.34], [0.91, 0.9, 0.34], [0.91, 1, 0.34], [0.9, 1, 0.34]])} fill="#E8DCC4" />
  </g>
);

/** The tree's cord across the floor to a foot switch by the hero. `pressed` dips the button. */
const Cord: React.FC<{ r: Room; f: number }> = ({ r, f }) => {
  const a = r.P(SPOT.tree.u - 0.02, 1, SPOT.tree.w + 0.06);
  const m1 = r.P(0.6, 1, 0.5);
  const m2 = r.P(0.46, 1, 0.82);
  const sw = r.P(SPOT.sw.u, 1, SPOT.sw.w);
  const k = r.s(SPOT.sw.w);
  return (
    <g>
      <path d={`M ${a.x} ${a.y} C ${m1.x} ${m1.y} ${m2.x} ${m2.y} ${sw.x + 14 * k} ${sw.y}`} stroke="#141018" strokeWidth={3 * k} fill="none" />
      <ellipse cx={sw.x + 4 * k} cy={sw.y + 4 * k} rx={26 * k} ry={9 * k} fill="#000" opacity={0.45} />
      <ellipse cx={sw.x} cy={sw.y} rx={24 * k} ry={9 * k} fill="#26232E" />
      <rect x={sw.x - 24 * k} y={sw.y - 8 * k} width={48 * k} height={8 * k} fill="#34303F" />
      <ellipse cx={sw.x} cy={sw.y - 8 * k} rx={24 * k} ry={9 * k} fill="#4A4558" stroke="#121019" strokeWidth={2 * k} />
      <ellipse cx={sw.x} cy={sw.y - 9 * k} rx={11 * k} ry={4 * k} fill={treeLevel(f) > 0.05 ? '#FFC27A' : '#8A4A2A'} />
      {treeLevel(f) > 0.05 ? <circle cx={sw.x} cy={sw.y - 9 * k} r={30 * k} fill="url(#g3warm)" opacity={0.5} style={{ mixBlendMode: 'screen' }} /> : null}
    </g>
  );
};

/**
 * The flat. `r` picks the camera height (ROOM, ROOM_HI, ROOM_LO). `veil` darkens the mid-tones; `phone` draws the phone
 * on the floor (hide it when a shot holds it in the hand).
 */
export const Flat: React.FC<{ f: number; id: string; r?: Room; veil?: number; phone?: boolean; carousel?: boolean }> = ({ f, id, r = ROOM, veil = 0.36, phone = true, carousel = true }) => {
  const { P, Q } = r;
  const lv = treeLevel(f);
  const pg = phoneGlow(f);
  const fl = flicker(f);
  const tree = P(SPOT.tree.u, 1, SPOT.tree.w);
  const treeH = 0.74 * (BACK.y1 - BACK.y0) * r.s(SPOT.tree.w);
  const tb = P(SPOT.carousel.u, SPOT.carousel.v, SPOT.carousel.w);
  const cs = CAROUSEL_K * r.s(SPOT.carousel.w);
  const ph = P(SPOT.phone.u, 1, SPOT.phone.w);
  const winFloor = Q([[0.27, 1, 0.04], [0.63, 1, 0.04], [0.74, 1, 0.5], [0.3, 1, 0.5]]);
  return (
    <g>
      {/* floor past the room's near edge, for tall frames */}
      <rect x={-600} y={BACK.y1} width={3100} height={2400} fill={PAL.floor} />
      <RoomShell r={r} id={id} wall={PAL.wall} side={PAL.side} floorC={PAL.floor} ceiling={PAL.ceiling} lines={PAL.lines} />
      {/* a pendant, off */}
      {(() => {
        const c = P(0.5, 0, 0.45);
        const sh = P(0.5, 0.16, 0.45);
        return (
          <g>
            <path d={`M ${c.x} ${c.y} L ${sh.x} ${sh.y}`} stroke="#0C0A12" strokeWidth={3} />
            <path d={`M ${sh.x - 22} ${sh.y} L ${sh.x + 22} ${sh.y} L ${sh.x + 44} ${sh.y + 34} L ${sh.x - 44} ${sh.y + 34} Z`} fill="#1E1A28" />
          </g>
        );
      })()}
      {/* pictures on the back wall: they catch the carousel's shadows */}
      <WallFrame x={722} y={318} w={78} h={96} art={2} />
      <WallFrame x={1068} y={352} w={56} h={70} art={1} />
      {carousel ? <HorseShadows r={r} f={f} id={`${id}hs`} /> : null}
      <SnowWindow f={f} id={`${id}win`} />
      {/* street light through the window, on the floor */}
      <polygon points={winFloor} fill="#FFB46A" opacity={0.07 * fl} style={{ mixBlendMode: 'screen' }} />
      <polygon points={Q([[0.22, 1, 0.42], [0.78, 1, 0.42], [0.78, 1, 0.92], [0.22, 1, 0.92]])} fill="#3A2C40" />
      <polygon points={Q([[0.245, 1, 0.45], [0.755, 1, 0.45], [0.755, 1, 0.89], [0.245, 1, 0.89]])} fill="none" stroke="#54405A" strokeWidth={4} />
      <SideTable r={r} />
      <Sofa r={r} />
      {carousel ? <Carousel x={tb.x} y={tb.y} s={cs} theta={carouselAngle(f)} speed={carouselSpeed(f)} /> : null}
      <Gifts r={r} />
      <XmasTree x={tree.x} y={tree.y} h={treeH} f={f} id={`${id}tr`} />
      <Cord r={r} f={f} />
      {/* books stacked by the sofa, a mug gone cold */}
      <Box r={r} u={[0.19, 0.27]} v={[0.955, 1]} w={[0.86, 0.94]} front="#5A3E4A" top="#6A4A58" side="#463040" />
      <Box r={r} u={[0.2, 0.26]} v={[0.92, 0.955]} w={[0.87, 0.93]} front="#3E5A6A" top="#4E6A7A" side="#2E4858" />
      <LightVeil
        id={`${id}veil`}
        lights={[
          [ph.x, ph.y - 30, 320 * pg],
          [(WIN.x0 + WIN.x1) / 2, 520, 250],
          [tb.x, tb.y - 60, 260],
          [BACK.x0 - 20, 470, carousel ? 360 : 0],
          [tree.x, tree.y - treeH * 0.45, 30 + 470 * lv],
        ]}
        o={veil}
      />
      {/* the lights again, on top */}
      <Glow x={LAMP.x} y={LAMP.y + 8} r={120} o={0.35 * fl} />
      <Glow x={tb.x} y={tb.y - 90 * cs} r={150 * cs} o={0.55} />
      {lv > 0 ? (
        <g>
          <Glow x={tree.x} y={tree.y - treeH * 0.45} r={treeH * 1.1} o={0.55 * lv} />
          <polygon points={Q([[0.5, 1, 0.05], [0.98, 1, 0.05], [0.98, 1, 0.6], [0.4, 1, 0.6]])} fill="#FFB46A" opacity={0.08 * lv} style={{ mixBlendMode: 'screen' }} />
        </g>
      ) : null}
      {phone ? <FloorPhone r={r} f={f} /> : null}
      {phone && pg > 0 ? <Glow x={ph.x} y={ph.y - 8} r={210 * r.s(SPOT.phone.w) / 1.8} kind="cool" o={0.55} /> : null}
      <Dust t={f} seed={23} x0={WIN.x0 - 40} y0={WIN.y1} w={WIN.x1 - WIN.x0 + 120} h={360} n={12} o={0.22} />
    </g>
  );
};

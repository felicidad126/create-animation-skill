import React from 'react';
import { clamp, lerp, rnd } from '../../engine';

// The giant house gecko, built once and posed in every shot. It stays an animal: no cartoon face, no brows, no
// smile; it acts with its body (freezing, a head turn, a throat pulse). Four views share one set of measurements
// (centimetres; snout to vent 130, tail 130) and one palette:
//   GeckoPlan  seen from below or above (the ceiling shots): a spine with a width profile, four splayed legs, toe pads.
//              Drawn through a projection, so it lies on the ceiling in perspective in the room wides.
//   GeckoSide  in profile (the head at the bulb, the tongue, the fall, the head rising behind Pip).
//   GeckoEye   the eye in close-up (the insert at the bulb, "Ini nyata.").
//   ToeMacro   one toe pad on the plaster, its lamellae pressed flat.

export const G = {
  body: '#CFC3AE',
  shade: '#A99C86',
  light: '#E6DCCB',
  spot: '#8E8474',
  iris: '#E9C46A',
  irisDark: '#A9822C',
  pupil: '#0D0A0E',
  ink: '#121019',
  lamella: '#8F826E',
  tongue: '#C9787E',
  stump: '#B48A80',
};

const hexRgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, t: number) => {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, '0')).join('');
};
/** Skin colours: `kom` 0 is the pale house gecko (cicak), 1 the komodo-sized one, grey-brown and mottled like a
 *  komodo dragon's hide. The eye keeps its mustard iris either way (the gecko is still a gecko). */
export const pal = (kom = 0) => ({
  body: mixHex(G.body, '#877D68', kom),
  shade: mixHex(G.shade, '#5C5546', kom),
  light: mixHex(G.light, '#A69B85', kom),
  spot: mixHex(G.spot, '#443D31', kom),
  stump: mixHex(G.stump, '#6E4E46', kom),
  lamella: mixHex(G.lamella, '#4E4738', kom),
  fleck: '#C2AF86',
  skinA: mixHex('#C6B9A2', '#857B66', kom),
  skinB: mixHex('#BDAF98', '#766C58', kom),
  skinC: mixHex('#A39680', '#514A3C', kom),
  skinLine: mixHex('#A89B85', '#4A4336', kom),
  skinGround: mixHex('#BFB29B', '#6E6656', kom),
});
export type Pal = ReturnType<typeof pal>;

export type V = { x: number; y: number };
export type Proj = (p: V) => V;
const add = (a: V, b: V, k = 1): V => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const sub = (a: V, b: V): V => ({ x: a.x - b.x, y: a.y - b.y });
const len = (a: V) => Math.hypot(a.x, a.y);
const rotV = (a: V, deg: number): V => {
  const r = (deg * Math.PI) / 180;
  return { x: a.x * Math.cos(r) - a.y * Math.sin(r), y: a.x * Math.sin(r) + a.y * Math.cos(r) };
};
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const polyD = (p: V[], close = true) => p.map((q, i) => `${i ? 'L' : 'M'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ') + (close ? ' Z' : '');
/** A smooth closed path through points (Catmull-Rom as cubic Béziers). */
const smoothD = (p: V[], close = true) => {
  const n = p.length;
  const at = (i: number) => p[close ? (i + n) % n : clamp(i, 0, n - 1)];
  let d = `M ${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d + (close ? ' Z' : '');
};

// ---------------------------------------------------------------- measurements
const L = 260; // snout to tail tip, cm
const VENT = 0.5; // where the tail starts along the spine
const FRONT = 0.2; // shoulders
const HIND = 0.465; // hips
/** Half-width of the body seen from above, along the spine (s = 0 snout, 1 tail tip), cm. A wide flat head. */
const halfW = (s: number) => {
  if (s < 0.075) return 16 * Math.sqrt(s / 0.075) * (0.55 + 0.45 * (s / 0.075));
  if (s < 0.11) return lerp(16, 15, (s - 0.075) / 0.035);
  if (s < 0.15) return lerp(15, 11.5, smooth(0.11, 0.15, s));
  if (s < 0.3) return lerp(11.5, 17, smooth(0.15, 0.3, s));
  if (s < 0.4) return 17;
  if (s < 0.47) return lerp(17, 13.5, smooth(0.4, 0.47, s));
  if (s < 0.52) return lerp(13.5, 10.5, smooth(0.47, 0.52, s));
  return lerp(10.5, 0.9, Math.pow((s - 0.52) / 0.48, 0.85));
};
/** Height of the body in profile, cm. */
const height = (s: number) => {
  if (s < 0.09) return 13.5 * (0.32 + 0.68 * Math.pow(s / 0.09, 0.7));
  if (s < 0.14) return lerp(13.5, 10.5, smooth(0.09, 0.14, s));
  if (s < 0.3) return lerp(10.5, 16, smooth(0.14, 0.3, s));
  if (s < 0.42) return 16;
  if (s < 0.52) return lerp(16, 11, smooth(0.42, 0.52, s));
  return lerp(11, 0.8, Math.pow((s - 0.52) / 0.48, 0.85));
};
export type GLeg = { a: number; b: number; spread?: number; lift?: number };
export type GPose = {
  head: number; // head turn, degrees (+ turns toward the gecko's right)
  bend: number; // S-bend of the trunk, degrees
  tail: number; // tail curve, degrees
  wave: number; // tail wave phase (radians)
  waveAmp: number; // tail wriggle, degrees
  tailLen: number; // 1 whole, ~0.06 a stump after the tail drops
  fl: GLeg; // front left (the gecko's own left), front right, hind left, hind right
  fr: GLeg;
  hl: GLeg;
  hr: GLeg;
  breath: number; // 0..1
};
export const GREST: GPose = {
  head: 0,
  bend: 0,
  tail: 0,
  wave: 0,
  waveAmp: 0,
  tailLen: 1,
  fl: { a: -12, b: 62 },
  fr: { a: -12, b: 62 },
  hl: { a: 18, b: -70 },
  hr: { a: 18, b: -70 },
  breath: 0,
};
export const gpose = (p: Partial<GPose>): GPose => ({ ...GREST, ...p });
const mixLeg = (a: GLeg, b: GLeg, t: number): GLeg => ({ a: lerp(a.a, b.a, t), b: lerp(a.b, b.b, t), spread: lerp(a.spread ?? 1, b.spread ?? 1, t), lift: lerp(a.lift ?? 0, b.lift ?? 0, t) });
export const mixG = (a: GPose, b: GPose, t: number): GPose => ({
  head: lerp(a.head, b.head, t),
  bend: lerp(a.bend, b.bend, t),
  tail: lerp(a.tail, b.tail, t),
  wave: lerp(a.wave, b.wave, t),
  waveAmp: lerp(a.waveAmp, b.waveAmp, t),
  tailLen: lerp(a.tailLen, b.tailLen, t),
  fl: mixLeg(a.fl, b.fl, t),
  fr: mixLeg(a.fr, b.fr, t),
  hl: mixLeg(a.hl, b.hl, t),
  hr: mixLeg(a.hr, b.hr, t),
  breath: lerp(a.breath, b.breath, t),
});

// ---------------------------------------------------------------- the spine (plan view)
const N = 90;
/** Spine samples in plan cm: the trunk's middle at 0,0, the trunk pointing the head toward -x. */
const spine = (P: GPose) => {
  const head = (s: number) => P.head * (1 - smooth(0.08, 0.17, s));
  const trunk = (s: number) => P.bend * Math.sin(((s - 0.12) / 0.42) * Math.PI * 2) * (s < 0.56 ? 1 : 0.3);
  const tail = (s: number) => (s > VENT ? (P.tail * (s - VENT)) / 0.5 + P.waveAmp * Math.sin(P.wave - (s - VENT) * 11) * smooth(VENT, 0.7, s) : 0);
  const th: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    th.push(head(s) + trunk(s) + tail(s));
  }
  const pts: V[] = [{ x: 0, y: 0 }];
  for (let i = 1; i <= N; i++) {
    const a = (((th[i - 1] + th[i]) / 2) * Math.PI) / 180;
    pts.push(add(pts[i - 1], { x: Math.cos(a), y: Math.sin(a) }, L / N));
  }
  // anchor: the trunk's middle at the origin, the trunk (shoulders to hips) along +x (toward the tail)
  const iF = Math.round(FRONT * N);
  const iH = Math.round(HIND * N);
  const mid = { x: (pts[iF].x + pts[iH].x) / 2, y: (pts[iF].y + pts[iH].y) / 2 };
  const dir = sub(pts[iH], pts[iF]);
  const ang = (-Math.atan2(dir.y, dir.x) * 180) / Math.PI;
  return pts.map((p) => rotV(sub(p, mid), ang));
};
const tangentAt = (pts: V[], i: number) => {
  const a = pts[Math.max(0, i - 1)];
  const b = pts[Math.min(pts.length - 1, i + 1)];
  const d = sub(b, a);
  const l = len(d) || 1;
  return { x: d.x / l, y: d.y / l };
};

type Prim =
  | { k: 'poly'; p: V[]; fill: string; stroke?: string; sw?: number; o?: number; smooth?: boolean }
  | { k: 'line'; p: V[]; w: number; color: string; cap?: boolean; o?: number }
  | { k: 'dot'; c: V; r: number; fill: string; stroke?: string; sw?: number; o?: number; ry?: number; rot?: number }
  | { k: 'ell'; c: V; dir: V; r1: number; r2: number; fill: string; stroke?: string; sw?: number; o?: number };

/** The plan geometry, in plan cm, before projection. `view`: 'top' (back up: we look down on it, or up at it on a
 *  ceiling: both see the back), 'outline' (lines only, for the schematic). */
const planPrims = (P: GPose, opt: { spots?: boolean; eyes?: boolean; pupil?: number; kom?: number }) => {
  const kom = opt.kom ?? 0;
  const C = pal(kom);
  const pts = spine(P);
  const tailEnd = VENT + (1 - VENT) * clamp(P.tailLen, 0.02, 1);
  const iEnd = Math.round(tailEnd * N);
  const stump = P.tailLen < 0.98;
  const breathe = 1 + 0.035 * P.breath;
  const wAt = (i: number) => {
    const s = i / N;
    let w = halfW(s) * (s > 0.18 && s < 0.46 ? breathe : 1);
    if (stump && i >= iEnd - 3) w = halfW(s) * Math.sqrt(Math.max(0, (iEnd - i) / 3)) * 0.9 + (i === iEnd ? 0 : 1);
    return w;
  };
  const left: V[] = [];
  const right: V[] = [];
  for (let i = 0; i <= iEnd; i++) {
    const t = tangentAt(pts, i);
    const n = { x: -t.y, y: t.x };
    left.push(add(pts[i], n, wAt(i)));
    right.push(add(pts[i], n, -wAt(i)));
  }
  const outline = [...left, ...right.reverse()];
  const prims: Prim[] = [];

  // legs: drawn first, so the body covers their roots
  const leg = (s: number, side: 1 | -1, g: GLeg, hind: boolean) => {
    const i = Math.round(s * N);
    const t = tangentAt(pts, i);
    const fwd = { x: -t.x, y: -t.y }; // toward the head
    const out = { x: -t.y * side, y: t.x * side };
    const root = add(pts[i], out, halfW(s) * 0.7);
    // a: angle of the upper segment from straight out, + toward the head; b: the lower segment, relative to it
    const toward = (base: V, deg: number) => {
      const r = (deg * Math.PI) / 180;
      return { x: base.x * Math.cos(r) + fwd.x * Math.sin(r), y: base.y * Math.cos(r) + fwd.y * Math.sin(r) };
    };
    const u1 = toward(out, g.a);
    const knee = add(root, u1, hind ? 21 : 19);
    const ang2 = g.a + g.b;
    const u2 = toward(out, ang2);
    const lift = g.lift ?? 0;
    const foot = add(knee, u2, (hind ? 19 : 17) * (1 - 0.12 * lift));
    const spread = (g.spread ?? 1) * (1 - 0.45 * lift);
    const footDir = toward(out, ang2 + (hind ? -10 : 10));
    // the limb: a tapered shape, thick at the shoulder or hip, thin at the wrist
    const wR = hind ? 6.8 : 5.8;
    const wK = hind ? 4.4 : 3.9;
    const wF = 3.0;
    const nrmOf = (a: V, b: V) => {
      const d = sub(b, a);
      const l = len(d) || 1;
      return { x: -d.y / l, y: d.x / l };
    };
    const n1 = nrmOf(root, knee);
    const n2 = nrmOf(knee, foot);
    const nk = { x: (n1.x + n2.x) / 2, y: (n1.y + n2.y) / 2 };
    const limbPoly = [add(root, n1, wR), add(knee, nk, wK), add(foot, n2, wF), add(foot, n2, -wF), add(knee, nk, -wK), add(root, n1, -wR)];
    prims.push({ k: 'poly', p: limbPoly, fill: C.body, stroke: G.ink, sw: 1.3, smooth: false });
    prims.push({ k: 'line', p: [add(root, n1, -wR * 0.45), add(knee, nk, -wK * 0.45), add(foot, n2, -wF * 0.4)], w: wK * 0.8, color: C.shade, cap: true, o: 0.7 });
    // five toes fanned wide round the foot, each a thin digit ending in a broad flat pad (and a fine claw)
    const toes = [-1, -0.5, 0, 0.5, 1];
    const lens = [8, 10.5, 11.5, 10.5, 8.5];
    toes.forEach((k, j) => {
      const dirT = rotV(footDir, k * 64 * spread * side * (hind ? -1 : 1));
      const L2 = lens[j] * (1 - 0.3 * lift);
      const padC = add(foot, dirT, L2 * 0.72);
      const tip = add(foot, dirT, L2);
      prims.push({ k: 'line', p: [foot, padC], w: 2.9, color: G.ink, cap: true });
      prims.push({ k: 'line', p: [foot, padC], w: 1.5, color: C.body, cap: true });
      prims.push({ k: 'ell', c: padC, dir: dirT, r1: 3.6 * (1 - 0.2 * lift), r2: 2.5 * (1 - 0.25 * lift), fill: C.light, stroke: G.ink, sw: 0.9 });
      prims.push({ k: 'line', p: [add(padC, dirT, 2.6), tip], w: 0.7, color: G.ink, cap: true });
    });
    prims.push({ k: 'dot', c: foot, r: 3.6, fill: C.body, stroke: G.ink, sw: 0.9 });
  };
  leg(FRONT, -1, P.fl, false);
  leg(FRONT, 1, P.fr, false);
  leg(HIND, -1, P.hl, true);
  leg(HIND, 1, P.hr, true);

  prims.push({ k: 'poly', p: outline, fill: C.body, stroke: G.ink, sw: 1.6, smooth: true });
  // the back catches the lamp along its ridge; the flanks fall away darker
  const ridge: V[] = [];
  const ridgeR: V[] = [];
  for (let i = 4; i <= Math.min(iEnd - 2, N - 2); i++) {
    const t = tangentAt(pts, i);
    const n = { x: -t.y, y: t.x };
    ridge.push(add(pts[i], n, wAt(i) * 0.42));
    ridgeR.push(add(pts[i], n, -wAt(i) * 0.42));
  }
  prims.push({ k: 'poly', p: [...ridge, ...ridgeR.reverse()], fill: C.light, o: 0.55, smooth: true });
  // flank shade: a band along each edge
  for (const side of [1, -1]) {
    const a: V[] = [];
    const b: V[] = [];
    for (let i = 2; i <= iEnd - 1; i++) {
      const t = tangentAt(pts, i);
      const n = { x: -t.y * side, y: t.x * side };
      a.push(add(pts[i], n, wAt(i) * 0.98));
      b.push(add(pts[i], n, wAt(i) * 0.72));
    }
    prims.push({ k: 'poly', p: [...a, ...b.reverse()], fill: C.shade, o: 0.5, smooth: true });
  }
  if (opt.spots !== false) {
    // faint spots in rows along the back, and soft bands round the tail
    for (let i = 16; i < Math.min(iEnd - 1, 46); i += 3) {
      const t = tangentAt(pts, i);
      const n = { x: -t.y, y: t.x };
      for (const k of [-0.55, -0.15, 0.3, 0.62]) {
        if (rnd(i, k * 10) > 0.55) continue;
        prims.push({ k: 'dot', c: add(pts[i], n, wAt(i) * k + (rnd(i + 3, k) - 0.5) * 2), r: 0.9 + rnd(i, k + 4) * 1.1, ry: 0.7 + rnd(i, k + 5) * 0.8, fill: C.spot, o: 0.45 });
      }
    }
    for (let i = 50; i < iEnd - 1; i += 4) {
      const t = tangentAt(pts, i);
      const n = { x: -t.y, y: t.x };
      prims.push({ k: 'line', p: [add(pts[i], n, wAt(i) * 0.9), add(pts[i + 1], n, 0), add(pts[i], n, -wAt(i) * 0.9)], w: 1.6, color: C.spot, o: 0.45 });
    }
  }
  if (kom > 0.02 && opt.spots !== false) {
    // the komodo's hide: dark mottling and a pebbling of small pale and dark scales over the back
    for (let i = 3; i < iEnd - 1; i++) {
      const t = tangentAt(pts, i);
      const n = { x: -t.y, y: t.x };
      for (let j = 0; j < 7; j++) {
        const u = (rnd(i + 200, j) - 0.5) * 1.7;
        const big = rnd(i + 300, j) > 0.86;
        prims.push({ k: 'dot', c: add(add(pts[i], n, wAt(i) * u), t, (rnd(i + 400, j) - 0.5) * 2.4), r: big ? 2.2 + rnd(i, j) * 1.6 : 0.55 + rnd(i + 500, j) * 0.6, fill: big ? C.spot : rnd(i + 600, j) > 0.5 ? C.fleck : C.spot, o: kom * (big ? 0.4 : 0.5) });
      }
    }
  }
  if (stump) {
    // the break: a blunt, slightly darker, pinker end
    const i = iEnd - 1;
    prims.push({ k: 'dot', c: pts[i], r: wAt(i - 2) * 0.5, ry: wAt(i - 2) * 0.3, fill: C.stump, o: 0.45 });
  }
  if (opt.eyes !== false) {
    // eyes bulge at the sides of the wide head; nostrils at the snout
    for (const side of [1, -1]) {
      const i = Math.round(0.058 * N);
      const t = tangentAt(pts, i);
      const n = { x: -t.y * side, y: t.x * side };
      const c = add(pts[i], n, halfW(0.058) * 0.86);
      prims.push({ k: 'dot', c, r: 5.0, fill: C.body, stroke: G.ink, sw: 1.2 });
      prims.push({ k: 'dot', c: add(c, n, 0.6), r: 3.7, fill: G.iris, stroke: G.irisDark, sw: 0.6 });
      const ang = (Math.atan2(t.y, t.x) * 180) / Math.PI;
      prims.push({ k: 'dot', c: add(c, n, 0.6), r: 0.6 + 1.4 * (opt.pupil ?? 0.4), ry: 3.5, rot: ang, fill: G.pupil });
    }
    for (const side of [1, -1]) {
      const t = tangentAt(pts, 1);
      const n = { x: -t.y * side, y: t.x * side };
      prims.push({ k: 'dot', c: add(add(pts[1], n, 3), t, 1), r: 0.9, fill: G.ink, o: 0.8 });
    }
  }
  return { prims, outline, pts, iEnd };
};

/** Draw plan prims through a projection; widths and radii follow the local scale of the projection. */
const drawPrims = (prims: Prim[], proj: Proj, key: string) => {
  const scaleAt = (c: V) => {
    const a = proj(c);
    const b = proj({ x: c.x + 1, y: c.y });
    const d = proj({ x: c.x, y: c.y + 1 });
    return { sx: len(sub(b, a)), sy: len(sub(d, a)), a };
  };
  return prims.map((q, i) => {
    if (q.k === 'poly') {
      const p = q.p.map(proj);
      const k = scaleAt(q.p[0]);
      return <path key={`${key}${i}`} d={q.smooth ? smoothD(p) : polyD(p)} fill={q.fill} stroke={q.stroke} strokeWidth={q.sw ? q.sw * (k.sx + k.sy) * 0.5 : undefined} strokeLinejoin="round" opacity={q.o} />;
    }
    if (q.k === 'line') {
      const p = q.p.map(proj);
      const k = scaleAt(q.p[0]);
      return <path key={`${key}${i}`} d={polyD(p, false)} fill="none" stroke={q.color} strokeWidth={q.w * (k.sx + k.sy) * 0.5} strokeLinecap={q.cap ? 'round' : 'butt'} strokeLinejoin="round" opacity={q.o} />;
    }
    if (q.k === 'ell') {
      const c = proj(q.c);
      const a = proj(add(q.c, q.dir, q.r1));
      const b = proj(add(q.c, { x: -q.dir.y, y: q.dir.x }, q.r2));
      const ang = (Math.atan2(a.y - c.y, a.x - c.x) * 180) / Math.PI;
      const sc = scaleAt(q.c);
      return <ellipse key={`${key}${i}`} cx={c.x} cy={c.y} rx={len(sub(a, c))} ry={len(sub(b, c))} transform={`rotate(${ang} ${c.x} ${c.y})`} fill={q.fill} stroke={q.stroke} strokeWidth={q.sw ? q.sw * (sc.sx + sc.sy) * 0.5 : undefined} opacity={q.o} />;
    }
    const k = scaleAt(q.c);
    const rx = q.r * k.sx;
    const ry = (q.ry ?? q.r) * k.sy;
    return (
      <ellipse
        key={`${key}${i}`}
        cx={k.a.x}
        cy={k.a.y}
        rx={rx}
        ry={ry}
        transform={q.rot ? `rotate(${q.rot * (k.sy / Math.max(1e-6, k.sx)) ** 0.5} ${k.a.x} ${k.a.y})` : undefined}
        fill={q.fill}
        stroke={q.stroke}
        strokeWidth={q.sw ? q.sw * (k.sx + k.sy) * 0.5 : undefined}
        opacity={q.o}
      />
    );
  });
};

/** A plan-view placement: plan cm -> rotate by `rot` (degrees; 0 = head toward -x), move to (x, y) in a flat cm
 *  frame, then through `to` (world). */
export const placed = (x: number, y: number, rot: number, to: Proj): Proj => (p) => to(add(rotV(p, rot), { x, y }));
/** A flat projection: plan cm to world at k world units per cm, squashed vertically by `sq` (a ceiling seen at an angle). */
export const flat = (ox: number, oy: number, k: number, sq = 1): Proj => (p) => ({ x: ox + p.x * k, y: oy + p.y * k * sq });

export const GeckoPlan: React.FC<{ pose: GPose; proj: Proj; id: string; dark?: number; pupil?: number; kom?: number; shadow?: { dx: number; dy: number; o: number } }> = ({ pose, proj, id, dark = 0, pupil, kom = 0, shadow }) => {
  const { prims, outline } = planPrims(pose, { pupil, kom });
  const sil = outline.map(proj);
  return (
    <g>
      {shadow ? (
        <g transform={`translate(${shadow.dx} ${shadow.dy})`} opacity={shadow.o} filter="url(#blur10)">
          <path d={smoothD(sil)} fill="#000" />
        </g>
      ) : null}
      {drawPrims(prims, proj, id)}
      {dark > 0 ? <g opacity={dark}>{drawPrims(prims.map((q) => (q.k === 'line' ? { ...q, color: '#141019' } : { ...q, fill: '#141019', stroke: '#141019', o: q.o === undefined ? 1 : Math.min(1, q.o * 2) })) as Prim[], proj, `${id}d`)}</g> : null}
    </g>
  );
};

/** The silhouette of the plan view (for the schematic): outline points in plan cm, before projection. */
export const geckoOutline = (pose: GPose) => planPrims(pose, { spots: false, eyes: false });
/** Where a foot lands in plan cm (before projection): 0 fl, 1 fr, 2 hl, 3 hr. The same maths as the legs in planPrims. */
export const planFoot = (P: GPose, which: 0 | 1 | 2 | 3): V => {
  const pts = spine(P);
  const hind = which >= 2;
  const side: 1 | -1 = which % 2 === 0 ? -1 : 1;
  const g = [P.fl, P.fr, P.hl, P.hr][which];
  const s = hind ? HIND : FRONT;
  const i = Math.round(s * N);
  const t = tangentAt(pts, i);
  const fwd = { x: -t.x, y: -t.y };
  const out = { x: -t.y * side, y: t.x * side };
  const toward = (base: V, deg: number) => {
    const r = (deg * Math.PI) / 180;
    return { x: base.x * Math.cos(r) + fwd.x * Math.sin(r), y: base.y * Math.cos(r) + fwd.y * Math.sin(r) };
  };
  const root = add(pts[i], out, halfW(s) * 0.7);
  const knee = add(root, toward(out, g.a), hind ? 21 : 19);
  return add(knee, toward(out, g.a + g.b), (hind ? 19 : 17) * (1 - 0.12 * (g.lift ?? 0)));
};
/** The plan view as a line drawing: outlines of body, legs and toe pads only, in one colour. */
export const GeckoLines: React.FC<{ pose: GPose; proj: Proj; id: string; color: string; width: number; fill?: string }> = ({ pose, proj, id, color, width, fill = 'none' }) => {
  const { prims } = planPrims(pose, { spots: false, eyes: false });
  const keep = prims
    .filter((q) => (q.k === 'poly' && q.stroke) || (q.k === 'ell' && q.stroke) || (q.k === 'dot' && q.stroke) || (q.k === 'line' && q.color === G.ink))
    .map((q) => (q.k === 'line' ? { ...q, color, w: width * 0.6, o: 1 } : { ...q, fill, stroke: color, sw: width, o: 1 })) as Prim[];
  return <g>{drawPrims(keep, proj, id)}</g>;
};

// ---------------------------------------------------------------- the side view
export type GSide = {
  jaw: number; // 0 shut .. 1 open
  tongue: number; // 0 .. 1 (out to 42 cm)
  throat: number; // 0..1 the throat pulse
  pupil: number; // 0 a thin slit .. 1 round
  headPitch: number; // degrees (+ snout up)
  legs: [GLeg, GLeg, GLeg, GLeg]; // near front, far front, near hind, far hind: a from straight down (+ toward the head), b relative
  tailLen: number;
  tailCurl: number; // degrees along the tail
  wave: number;
  waveAmp: number;
  arch: number; // degrees, the back arching (+ up)
};
export const GSIDE: GSide = {
  jaw: 0,
  tongue: 0,
  throat: 0,
  pupil: 0.4,
  headPitch: 0,
  legs: [
    { a: 30, b: -55 },
    { a: 20, b: -45 },
    { a: -28, b: 55 },
    { a: -18, b: 45 },
  ],
  tailLen: 1,
  tailCurl: 0,
  wave: 0,
  waveAmp: 0,
  arch: 0,
};
export const gside = (p: Partial<GSide>): GSide => ({ ...GSIDE, ...p });

/** The side view's spine in local cm: snout (s = 0) at +x, the trunk's middle at 0,0. */
const sideSpine = (P: GSide) => {
  const tailEnd = VENT + (1 - VENT) * clamp(P.tailLen, 0.02, 1);
  const iEnd = Math.round(tailEnd * N);
  const th: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const head = -P.headPitch * (1 - smooth(0.08, 0.17, s));
    const arch = P.arch * Math.sin(clamp((s - 0.12) / 0.4) * Math.PI);
    const tail = s > VENT ? (P.tailCurl * (s - VENT)) / 0.5 + P.waveAmp * Math.sin(P.wave - (s - VENT) * 10) * smooth(VENT, 0.7, s) : 0;
    th.push(180 + head - arch * 0.15 + tail);
  }
  const pts: V[] = [{ x: 0, y: 0 }];
  for (let i = 1; i <= N; i++) {
    const a = (((th[i - 1] + th[i]) / 2) * Math.PI) / 180;
    pts.push(add(pts[i - 1], { x: Math.cos(a), y: Math.sin(a) }, L / N));
  }
  const iF = Math.round(FRONT * N);
  const iH = Math.round(HIND * N);
  const mid = { x: (pts[iF].x + pts[iH].x) / 2, y: (pts[iF].y + pts[iH].y) / 2 };
  return { S: pts.map((p) => sub(p, mid)), iEnd };
};
/** Where foot `which` (0 near front, 1 far front, 2 near hind, 3 far hind) is, in the side view's local cm (the
 *  trunk's middle at 0,0, before GeckoSide's placement): to pin a toe to a surface. */
export const sideFootLocal = (P: GSide, which: 0 | 1 | 2 | 3): V => {
  const { S } = sideSpine(P);
  const hind = which >= 2;
  const s = hind ? HIND : FRONT;
  const g = P.legs[which];
  const i = Math.round(s * N);
  const tg = tangentAt(S, i);
  const root = add(S[i], { x: -tg.y, y: tg.x }, -height(s) * 0.2);
  const knee = add(root, rotV({ x: 0, y: 1 }, -g.a), hind ? 21 : 19);
  return add(knee, rotV({ x: 0, y: 1 }, -(g.a + g.b)), hind ? 19 : 17);
};
/** Where the tongue's tip is in the world for a GeckoSide placed at (x, y, k, flip, face, rot): attach the prey there. */
export const sideTongueTip = (P: GSide, x: number, y: number, k: number, flip: 1 | -1 = 1, face: 1 | -1 = 1, rot = 0): V => {
  const { S } = sideSpine(P);
  const local = add(S[0], { x: 1, y: 0.04 }, P.tongue * 42);
  const p = rotV({ x: local.x * k * face, y: local.y * k * flip }, rot);
  return { x: x + p.x, y: y + p.y };
};

/**
 * The gecko in profile, head toward +x (screen right) in local cm, belly toward +y. Place it with `x, y` (the
 * trunk's middle, world), `k` (world units per cm), `flip` (-1: upside down on a ceiling, belly and feet up),
 * `face` (-1 head to screen left), `rot` (degrees). `only`: 'head' draws the head and neck alone (the close-ups).
 */
export const GeckoSide: React.FC<{ pose: GSide; x: number; y: number; k: number; flip?: 1 | -1; face?: 1 | -1; rot?: number; only?: 'head'; dark?: number; rim?: string; id: string; kom?: number }> = ({
  pose: P, x, y, k, flip = 1, face = 1, rot = 0, only, dark = 0, rim, id, kom = 0,
}) => {
  const C = pal(kom);
  const { S, iEnd } = sideSpine(P);
  const nrm = (i: number) => {
    const t = tangentAt(S, i);
    return { x: -t.y, y: t.x }; // the tangent points toward the tail (-x), so this normal points up (-y)
  };
  const thr = (s: number) => (s > 0.07 && s < 0.17 ? P.throat * 3.2 * Math.sin(((s - 0.07) / 0.1) * Math.PI) : 0);
  const top: V[] = [];
  const bot: V[] = [];
  for (let i = 0; i <= iEnd; i++) {
    const s = i / N;
    let h = height(s);
    if (P.tailLen < 0.98 && i >= iEnd - 3) h = height(s) * Math.sqrt(Math.max(0, (iEnd - i) / 3)) * 0.9 + (i === iEnd ? 0 : 1);
    const n = nrm(i);
    top.push(add(S[i], n, h * 0.55));
    bot.push(add(S[i], n, -(h * 0.45 + thr(s))));
  }
  const lowerJaw = (pt: V) => {
    // the lower jaw hinges at s ≈ 0.1, just under the eye
    const hinge = add(S[Math.round(0.1 * N)], nrm(Math.round(0.1 * N)), -1);
    return add(rotV(sub(pt, hinge), P.jaw * 22), hinge);
  };
  const ink = G.ink;
  const LW = 1.5;
  const limb = (s: number, g: GLeg, hind: boolean, far: boolean) => {
    const i = Math.round(s * N);
    const root = add(S[i], nrm(i), -height(s) * 0.2);
    const down = { x: 0, y: 1 };
    // a from straight down, + toward the head (+x)
    const u1 = rotV(down, -g.a);
    const knee = add(root, u1, hind ? 21 : 19);
    const u2 = rotV(down, -(g.a + g.b));
    const foot = add(knee, u2, hind ? 19 : 17);
    const col = far ? C.shade : C.body;
    const nrmOf = (a: V, b: V) => {
      const d = sub(b, a);
      const l = len(d) || 1;
      return { x: -d.y / l, y: d.x / l };
    };
    const n1 = nrmOf(root, knee);
    const n2 = nrmOf(knee, foot);
    const nk = { x: (n1.x + n2.x) / 2, y: (n1.y + n2.y) / 2 };
    const wR = hind ? 7 : 6;
    const wK = hind ? 4.4 : 3.9;
    const poly = [add(root, n1, wR), add(knee, nk, wK), add(foot, n2, 3), add(foot, n2, -3), add(knee, nk, -wK), add(root, n1, -wR)];
    const toeBase = { x: hind ? -1 : 1, y: 0 };
    const toes = [-0.5, 0, 0.5].map((k) => rotV(toeBase, k * 38 * (hind ? -1 : 1) + (g.lift ?? 0) * -30 * (hind ? -1 : 1)));
    return (
      <g key={`l${s}${far}`}>
        <path d={polyD(poly)} fill={col} stroke={ink} strokeWidth={1.3} strokeLinejoin="round" />
        {toes.map((d, j) => {
          const pc = add(foot, d, 7.5);
          const ang = (Math.atan2(d.y, d.x) * 180) / Math.PI;
          return (
            <g key={j}>
              <path d={polyD([foot, pc], false)} stroke={ink} strokeWidth={2.9} strokeLinecap="round" />
              <path d={polyD([foot, pc], false)} stroke={col} strokeWidth={1.5} strokeLinecap="round" />
              <ellipse cx={pc.x} cy={pc.y} rx={3.6} ry={2.2} transform={`rotate(${ang} ${pc.x} ${pc.y})`} fill={C.light} stroke={ink} strokeWidth={0.9} />
            </g>
          );
        })}
        <circle cx={foot.x} cy={foot.y} r={3.4} fill={col} stroke={ink} strokeWidth={0.9} />
      </g>
    );
  };
  const headEnd = Math.round(0.2 * N);
  const bodyPts = only === 'head' ? [...top.slice(0, headEnd + 1), ...bot.slice(0, headEnd + 1).reverse()] : [...top, ...bot.slice().reverse()];
  // the eye: big, high on the side of the head
  const ei = Math.round(0.062 * N);
  const eye = add(S[ei], nrm(ei), height(0.062) * 0.16);
  const mouthPts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((j) => add(S[j], nrm(j), -height(j / N) * 0.05));
  const tongueLen = P.tongue * 42;
  const tip = add(S[0], { x: 1, y: 0.04 }, tongueLen);
  const jawPts = [...mouthPts.map(lowerJaw), ...bot.slice(0, 10).reverse().map(lowerJaw)];
  const darkFill = (c: string) => c;
  const eyeBall = (
    <g>
      <circle cx={eye.x} cy={eye.y} r={4.3} fill={G.iris} />
      <circle cx={eye.x} cy={eye.y} r={4.3} fill="none" stroke={G.irisDark} strokeWidth={0.8} />
      <ellipse cx={eye.x} cy={eye.y} rx={0.45 + 1.9 * P.pupil} ry={3.7} fill={G.pupil} />
      <circle cx={eye.x + 1.6} cy={eye.y - 1.8} r={0.9} fill="#FFF6E0" opacity={0.9} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * face} ${k * flip})`}>
      <g filter={rim ? `url(#${rim})` : undefined}>
        {only === 'head' ? null : (
          <>
            {limb(FRONT, P.legs[1], false, true)}
            {limb(HIND, P.legs[3], true, true)}
          </>
        )}
        {P.jaw > 0.02 ? <path d={smoothD(jawPts)} fill={C.shade} stroke={ink} strokeWidth={LW} /> : null}
        {P.jaw > 0.02 ? <path d={polyD([S[1], ...mouthPts.map(lowerJaw).slice(1)], false)} stroke="#7A3A42" strokeWidth={3} fill="none" /> : null}
        {tongueLen > 0.5 ? (
          <g>
            <path d={`M ${S[3].x} ${S[3].y + 1} L ${tip.x} ${tip.y}`} stroke={G.tongue} strokeWidth={4} strokeLinecap="round" />
            <ellipse cx={tip.x + 1.5} cy={tip.y} rx={4.2} ry={3.4} fill={G.tongue} stroke={ink} strokeWidth={0.8} />
          </g>
        ) : null}
        <path d={smoothD(bodyPts)} fill={darkFill(C.body)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
        {/* the back lit, the belly side in shade */}
        <path d={smoothD([...top.slice(2, only === 'head' ? headEnd : iEnd - 2), ...top.slice(2, only === 'head' ? headEnd : iEnd - 2).reverse().map((p, j, arr) => { const i = arr.length - 1 - j + 2; return add(p, nrm(i), -height(i / N) * 0.35); })])} fill={C.light} opacity={0.5} />
        <path d={smoothD([...bot.slice(2, only === 'head' ? headEnd : iEnd - 2), ...bot.slice(2, only === 'head' ? headEnd : iEnd - 2).reverse().map((p, j, arr) => { const i = arr.length - 1 - j + 2; return add(p, nrm(i), height(i / N) * 0.3); })])} fill={C.shade} opacity={0.55} />
        {only === 'head'
          ? null
          : Array.from({ length: 9 }).map((_, j) => {
              const i = 20 + j * 3;
              if (i > iEnd - 2) return null;
              return <ellipse key={`sp${j}`} cx={S[i].x + (rnd(j, 2) - 0.5) * 3} cy={S[i].y - height(i / N) * (0.2 + rnd(j, 3) * 0.2)} rx={1.8} ry={1.4} fill={C.spot} opacity={0.5} />;
            })}
        {only === 'head'
          ? null
          : Array.from({ length: 12 }).map((_, j) => {
              const i = 50 + j * 4;
              if (i > iEnd - 2) return null;
              const n = nrm(i);
              return <path key={`tb${j}`} d={polyD([add(S[i], n, height(i / N) * 0.5), add(S[i], n, -height(i / N) * 0.4)], false)} stroke={C.spot} strokeWidth={1.4} opacity={0.4} />;
            })}
        {P.tailLen < 0.98 && only !== 'head' ? <ellipse cx={S[iEnd - 1].x} cy={S[iEnd - 1].y} rx={2.4} ry={height((iEnd - 3) / N) * 0.4} fill={C.stump} opacity={0.85} /> : null}
        {kom > 0.02
          ? Array.from({ length: only === 'head' ? 60 : 220 }).map((_, j) => {
              const i = 2 + Math.floor(rnd(j, 701) * ((only === 'head' ? headEnd : iEnd) - 3));
              const h = height(i / N);
              const n = nrm(i);
              const big = rnd(j, 702) > 0.86;
              const c = add(S[i], n, (rnd(j, 703) - 0.45) * h * 0.9);
              return <circle key={`kh${j}`} cx={c.x} cy={c.y} r={big ? 1.8 + rnd(j, 704) : 0.5 + rnd(j, 705) * 0.5} fill={big ? C.spot : rnd(j, 706) > 0.5 ? C.fleck : C.spot} opacity={kom * (big ? 0.4 : 0.5)} />;
            })
          : null}
        {/* mouth line, nostril, eye */}
        <path d={polyD(mouthPts, false)} stroke={ink} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        <circle cx={S[1].x - 0.5} cy={S[1].y - height(0.011) * 0.2 - 1.2} r={0.8} fill={ink} />
        <circle cx={eye.x} cy={eye.y} r={5.6} fill={C.body} stroke={ink} strokeWidth={1.3} />
        {eyeBall}
        {only === 'head' ? null : (
          <>
            {limb(FRONT, P.legs[0], false, false)}
            {limb(HIND, P.legs[2], true, false)}
          </>
        )}
      </g>
      {dark > 0 ? <path d={smoothD(bodyPts)} fill="#0A080E" opacity={dark} /> : null}
      {dark > 0 ? (
        <g>
          <circle cx={eye.x} cy={eye.y} r={9} fill={G.iris} opacity={0.18 * dark} />
          {eyeBall}
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- the eye in close-up
/** The eye filling a close-up: granular skin, a scaly lid ring, a mustard iris with fine veins, a vertical slit
 *  pupil with scalloped edges. `pupil` 0 (a thread) .. 1 (wide). `look` slides the iris a little. */
export const GeckoEye: React.FC<{ x: number; y: number; r: number; pupil: number; look?: number; id: string; light?: number; catchX?: number; kom?: number }> = ({ x, y, r, pupil, look = 0, id, light = 1, catchX = -0.35, kom = 0 }) => {
  const C = pal(kom);
  const scales: React.ReactNode[] = [];
  // granular skin: small round scales in rings round the eye, a little bigger further out
  for (let ring = 0; ring < 22; ring++) {
    const d = r * (1.2 + ring * 0.12 + ring * ring * 0.004);
    const sr = r * (0.034 + ring * 0.0026);
    const n = Math.floor((Math.PI * 2 * d) / (sr * 2.3));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.37 + (rnd(ring + 70, i) - 0.5) * 0.6 / n * 6;
      const dj = d + (rnd(ring + 80, i) - 0.5) * sr * 0.9;
      const sx = x + Math.cos(a) * dj * 1.18;
      const sy = y + Math.sin(a) * dj * 0.98;
      const tone = rnd(ring, i);
      scales.push(<circle key={`${ring}-${i}`} cx={sx} cy={sy} r={sr * (0.85 + rnd(ring + 40, i) * 0.3)} fill={tone > 0.88 - 0.12 * kom ? C.skinC : tone > 0.45 ? C.skinA : C.skinB} stroke={C.skinLine} strokeWidth={sr * 0.12} opacity={0.85} />);
    }
  }
  const lid: React.ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    lid.push(<circle key={i} cx={x + Math.cos(a) * r * 1.08} cy={y + Math.sin(a) * r * 1.02} r={r * 0.085} fill={C.light} stroke={G.ink} strokeWidth={r * 0.012} />);
  }
  const veins: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2 + rnd(12, i) * 0.05;
    const r0 = r * (0.28 + rnd(13, i) * 0.12);
    const r1 = r * (0.72 + rnd(14, i) * 0.2);
    veins.push(<path key={i} d={`M ${Math.cos(a) * r0} ${Math.sin(a) * r0} Q ${Math.cos(a + 0.08) * (r0 + r1) / 2} ${Math.sin(a + 0.08) * (r0 + r1) / 2} ${Math.cos(a) * r1} ${Math.sin(a) * r1}`} stroke={G.irisDark} strokeWidth={r * 0.012} opacity={0.55} fill="none" />);
  }
  const pw = r * (0.022 + 0.38 * clamp(pupil));
  const ph = r * 0.86;
  // the slit: an almond with four scalloped notches along its edges (the gecko's pinholes when it narrows)
  // when it narrows, the slit keeps four small pinholes along it
  const notch = (k: number) => {
    const sy = -ph * 0.72 + (ph * 1.44 * k) / 3;
    return <ellipse key={k} cx={0} cy={sy} rx={pw * 1.5} ry={pw * 1.15} fill={G.pupil} />;
  };
  return (
    <g>
      <defs>
        <radialGradient id={`${id}ir`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F6DB8A" />
          <stop offset="55%" stopColor={G.iris} />
          <stop offset="88%" stopColor="#C49A38" />
          <stop offset="100%" stopColor="#6E5320" />
        </radialGradient>
        <clipPath id={`${id}clip`}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.94} />
        </clipPath>
      </defs>
      <ellipse cx={x} cy={y} rx={r * 4.2} ry={r * 3.6} fill={C.skinGround} />
      {scales}
      <ellipse cx={x} cy={y} rx={r * 1.2} ry={r * 1.14} fill={C.shade} />
      {lid}
      <g clipPath={`url(#${id}clip)`}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.94} fill={`url(#${id}ir)`} />
        <g transform={`translate(${x + look * r * 0.1} ${y})`}>
          {veins}
          <path d={`M 0 ${-ph} C ${pw} ${-ph * 0.5} ${pw} ${ph * 0.5} 0 ${ph} C ${-pw} ${ph * 0.5} ${-pw} ${-ph * 0.5} 0 ${-ph} Z`} fill={G.pupil} />
          {pupil < 0.3 ? <g opacity={clamp((0.3 - pupil) * 6)}>{[0, 1, 2, 3].map(notch)}</g> : null}
        </g>
        {/* the lamp's reflection: a warm catchlight and a soft sheen across the top */}
        <ellipse cx={x + catchX * r} cy={y - r * 0.42} rx={r * 0.16} ry={r * 0.11} fill="#FFF4DA" opacity={0.92 * light} />
        <ellipse cx={x - r * 0.05} cy={y - r * 0.55} rx={r * 0.75} ry={r * 0.28} fill="#FFFFFF" opacity={0.1 * light} />
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.94} fill="none" stroke="#000" strokeWidth={r * 0.1} opacity={0.35} />
      </g>
      <ellipse cx={x} cy={y} rx={r * 1.0} ry={r * 0.94} fill="none" stroke={G.ink} strokeWidth={r * 0.03} />
    </g>
  );
};

// ---------------------------------------------------------------- one toe pad, macro
/** One toe on the plaster ceiling, seen from the side and a little below: the pad's lamellae pressed flat on the
 *  plaster (ceiling line at y), the toe arriving from below. `peel` 0..1 lifts the pad off from its tip. */
export const ToeMacro: React.FC<{ x: number; y: number; s: number; peel?: number; id: string; press?: number }> = ({ x, y, s, peel = 0, id, press = 0 }) => {
  const n = 9;
  const lam: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const lift = peel * Math.pow(u, 1.6) * 60;
    const lx = -150 + u * 300;
    const ly = lift + 4 - press * 2;
    lam.push(
      <g key={i}>
        <path d={`M ${lx - 15} ${ly + 22} Q ${lx} ${ly - 2} ${lx + 15} ${ly + 22}`} fill={G.light} stroke={G.ink} strokeWidth={3} />
        <path d={`M ${lx - 10} ${ly + 16} Q ${lx} ${ly + 3} ${lx + 10} ${ly + 16}`} stroke={G.lamella} strokeWidth={2} fill="none" />
      </g>,
    );
  }
  const tipLift = peel * 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the toe: a long digit coming up from lower left, the pad widening at its end */}
      <path d={`M -520 520 Q -330 230 -190 70 L 180 ${46 + tipLift} Q 190 ${60 + tipLift} 160 ${76 + tipLift} Q -80 150 -300 520 Z`} fill={G.body} stroke={G.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M -470 520 Q -320 300 -210 150`} stroke={G.shade} strokeWidth={36} fill="none" opacity={0.5} />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M ${-430 + i * 40} ${470 - i * 56} q 30 -6 46 10`} stroke={G.spot} strokeWidth={4} fill="none" opacity={0.5} />
      ))}
      <path d={`M -200 66 Q 0 ${30 + tipLift * 0.3} 190 ${44 + tipLift}`} stroke={G.ink} strokeWidth={5} fill="none" />
      {lam}
      <path d={`M -190 70 L 180 ${46 + tipLift}`} stroke={G.light} strokeWidth={6} opacity={0.4} />
    </g>
  );
};

// ---------------------------------------------------------------- the dropped tail, from above
/** The tail lying on the floor, seen from above: a tapering ringed curve that wriggles. Local px, base at 0,0
 *  pointing +x; `k` scale; `w` wriggle amount 0..1; `ph` phase. */
export const DroppedTail: React.FC<{ x: number; y: number; k: number; rot?: number; w: number; ph: number; id: string; kom?: number; sy?: number }> = ({ x, y, k, rot = 0, w, ph, kom = 0, sy = 1 }) => {
  const C = pal(kom);
  const n = 40;
  const lenT = 130;
  const pts: V[] = [{ x: 0, y: 0 }];
  let a = 0;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    a += (Math.sin(ph - u * 7.5) * 26 * w * (0.4 + u) + 6) * (1 / n) * 6;
    const r = (a * Math.PI) / 180;
    pts.push(add(pts[i - 1], { x: Math.cos(r), y: Math.sin(r) }, lenT / n));
  }
  const wid = (u: number) => lerp(13, 1.1, Math.pow(u, 0.8));
  const left: V[] = [];
  const right: V[] = [];
  for (let i = 0; i <= n; i++) {
    const t = tangentAt(pts, i);
    const nn = { x: -t.y, y: t.x };
    left.push(add(pts[i], nn, wid(i / n)));
    right.push(add(pts[i], nn, -wid(i / n)));
  }
  const out = [...left, ...right.reverse()];
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${sy}) rotate(${rot}) scale(${k})`}>
      <path d={smoothD(out)} fill="#000" opacity={0.35} transform="translate(3 6)" filter="url(#blur3)" />
      <path d={smoothD(out)} fill={C.body} stroke={G.ink} strokeWidth={1.6} />
      {kom > 0.5
        ? Array.from({ length: 16 }).map((_, j) => {
            const i = 2 + Math.floor((j * (n - 6)) / 16);
            const t = tangentAt(pts, i);
            const nn = { x: -t.y, y: t.x };
            const o = (rnd(171, j) - 0.5) * 1.2 * wid(i / n);
            const c = add(pts[i], nn, o);
            return <ellipse key={`s${j}`} cx={c.x} cy={c.y} rx={wid(i / n) * (0.22 + rnd(172, j) * 0.2)} ry={wid(i / n) * (0.16 + rnd(173, j) * 0.12)} fill={C.spot} opacity={0.6} />;
          })
        : null}
      {Array.from({ length: 13 }).map((_, j) => {
        const i = 2 + j * 3;
        if (i >= n) return null;
        const t = tangentAt(pts, i);
        const nn = { x: -t.y, y: t.x };
        return <path key={j} d={polyD([add(pts[i], nn, wid(i / n) * 0.9), add(pts[i], nn, -wid(i / n) * 0.9)], false)} stroke={C.spot} strokeWidth={1.5} opacity={0.5} />;
      })}
      <ellipse cx={0.6} cy={0} rx={2.8} ry={11.4} fill={C.stump} stroke={G.ink} strokeWidth={1.2} />
    </g>
  );
};

// ---------------------------------------------------------------- the moth (laron)
/** A winged termite: a small dark body and two pairs of long, clear wings that flutter. */
export const Laron: React.FC<{ x: number; y: number; s: number; f: number; rot?: number; glow?: number }> = ({ x, y, s, f, rot = 0, glow = 1 }) => {
  const flap = Math.sin(f * 2.6) * 22;
  const wing = (side: 1 | -1, back: boolean) => (
    <path
      transform={`rotate(${side * (back ? 18 : -8) + side * flap * (back ? 0.7 : 1)})`}
      d={`M 0 0 Q ${side * 10} -6 ${side * 46} ${back ? 4 : -2} Q ${side * 50} ${back ? 9 : 4} ${side * 42} ${back ? 11 : 6} Q ${side * 14} 7 0 2 Z`}
      fill="#F4EEDC"
      opacity={0.55 * glow}
      stroke="#FFF6E0"
      strokeWidth={0.8}
    />
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {wing(-1, true)}
      {wing(1, true)}
      <ellipse cx={0} cy={2} rx={4} ry={10} fill="#3A2A22" />
      <circle cx={0} cy={-9} r={3.4} fill="#2A1E18" />
      {wing(-1, false)}
      {wing(1, false)}
    </g>
  );
};

// ---------------------------------------------------------------- one foot, macro, seen from below
/** One toe's outline in cm, pointing up (-y) from its base at 0,0: a thin digit opening into a broad, flat pad. */
export const toePadPath = (L: number, W: number) =>
  `M ${-W * 0.3} 0 L ${-W * 0.27} ${-L * 0.4} C ${-W * 0.56} ${-L * 0.52} ${-W * 0.64} ${-L * 0.8} ${-W * 0.48} ${-L * 0.93} Q 0 ${-L * 1.07} ${W * 0.48} ${-L * 0.93} C ${W * 0.64} ${-L * 0.8} ${W * 0.56} ${-L * 0.52} ${W * 0.27} ${-L * 0.4} L ${W * 0.3} 0 Z`;
/** The lamellae across a pad: arcs from the pad's base to its tip. */
export const lamellaePaths = (L: number, W: number, n = 7) =>
  Array.from({ length: n }).map((_, i) => {
    const u = i / (n - 1);
    const y = -L * (0.5 + u * 0.4);
    const hw = W * (0.42 + 0.14 * Math.sin(u * Math.PI * 0.9)) * (u > 0.85 ? 0.8 : 1);
    return `M ${-hw} ${y + L * 0.035} Q 0 ${y - L * 0.06} ${hw} ${y + L * 0.035}`;
  });
const TOES = [
  { a: -74, L: 9, W: 5.6 },
  { a: -37, L: 11, W: 6.2 },
  { a: 0, L: 12, W: 6.6 },
  { a: 37, L: 11, W: 6.2 },
  { a: 74, L: 9.5, W: 5.6 },
];
/** A front foot pressed to the plaster, seen from below: palm, five spread toes, broad pads with their lamellae.
 *  x, y = the palm; s = world units per cm; `peel` lifts the middle toe's pad off from the tip (0..1). */
export const FootMacro: React.FC<{ x: number; y: number; s: number; rot?: number; peel?: number; id: string; shadow?: V; kom?: number }> = ({ x, y, s, rot = 0, peel = 0, shadow = { x: 6, y: 10 }, kom = 0 }) => {
  const C = pal(kom);
  const toe = (t: (typeof TOES)[number], j: number, sh: boolean) => {
    const pl = j === 2 ? peel : 0;
    return (
      <g key={`${j}${sh}`} transform={`rotate(${t.a}) translate(0 -4)`}>
        <g transform={pl > 0 ? `translate(0 ${-t.L * 0.45}) scale(1 ${1 - 0.35 * pl}) translate(0 ${t.L * 0.45})` : undefined}>
          {sh ? (
            <path d={toePadPath(t.L, t.W)} fill="#000" />
          ) : (
            <g>
              <path d={toePadPath(t.L, t.W)} fill={C.body} stroke={G.ink} strokeWidth={0.32} strokeLinejoin="round" />
              <path d={`M ${-t.W * 0.12} ${-t.L * 0.05} L ${-t.W * 0.1} ${-t.L * 0.4}`} stroke={C.shade} strokeWidth={t.W * 0.18} strokeLinecap="round" opacity={0.6} />
              {kom > 0.02
                ? Array.from({ length: 12 }).map((_, k) => (
                    <circle key={`kt${k}`} cx={(rnd(j * 13 + 150, k) - 0.5) * t.W * 0.4} cy={-t.L * (0.04 + rnd(j * 13 + 151, k) * 0.34)} r={0.18 + rnd(j * 13 + 152, k) * 0.18} fill={rnd(j * 13 + 153, k) > 0.5 ? C.fleck : C.spot} opacity={kom * 0.6} />
                  ))
                : null}
              {lamellaePaths(t.L, t.W).map((d, k) => (
                <path key={k} d={d} stroke={C.lamella} strokeWidth={0.28} fill="none" strokeLinecap="round" />
              ))}
              <path d={`M 0 ${-t.L * 1.0} l 0 ${-t.L * 0.09}`} stroke={G.ink} strokeWidth={0.25} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <g transform={`translate(${shadow.x / s} ${shadow.y / s})`} opacity={0.45} filter="url(#blur3)">
        {TOES.map((t, j) => toe(t, j, true))}
        <ellipse cx={0} cy={1} rx={6.4} ry={5.2} fill="#000" />
        <path d="M -5.2 2 C -6 9 -8.5 15 -10 24 L 10 24 C 8.5 15 6 9 5.2 2 Z" fill="#000" />
      </g>
      {/* the wrist coming in from below */}
      <path d="M -5.2 2 C -6 9 -8.5 15 -10 24 L 10 24 C 8.5 15 6 9 5.2 2 Z" fill={C.body} stroke={G.ink} strokeWidth={0.32} />
      <path d="M -4.5 7 C -6 13 -7 18 -8 24" stroke={C.shade} strokeWidth={2.6} opacity={0.55} fill="none" />
      {TOES.map((t, j) => toe(t, j, false))}
      <ellipse cx={0} cy={0.5} rx={6.4} ry={5.2} fill={C.body} />
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={i} cx={(rnd(131, i) - 0.5) * 10} cy={(rnd(132, i) - 0.5) * 8 + 1} r={0.35 + rnd(133, i) * 0.35} fill={C.spot} opacity={0.45} />
      ))}
      {kom > 0.02
        ? Array.from({ length: 150 }).map((_, i) => {
            // pebbles over the palm and the wrist (inside their outline), a few dark blotches among them
            const yy = -4 + rnd(141, i) * 28;
            const half = yy < 2 ? 6 : 5.2 + ((yy - 2) / 22) * 4.6;
            const xx = (rnd(142, i) - 0.5) * 2 * half * 0.92;
            const big = rnd(143, i) > 0.9;
            return <circle key={`kp${i}`} cx={xx} cy={yy} r={big ? 0.9 + rnd(144, i) * 0.7 : 0.22 + rnd(145, i) * 0.22} fill={big ? C.spot : rnd(146, i) > 0.5 ? C.fleck : C.spot} opacity={kom * (big ? 0.45 : 0.6)} />;
          })
        : null}
    </g>
  );
};

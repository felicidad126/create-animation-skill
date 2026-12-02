import React from 'react';
import { clamp, lerp } from '../../engine';

// The cicak (house gecko), built once and posed in every shot. One rig, seen from straight above or below: on the
// ceiling we see its belly (pale, toe pads with lamellae), on the floor its back (grey-brown with bands).
// Every point is built in the animal's own frame (snout along +x, length L = 1000 at scale 1, snout to tail tip; the
// tail is half of it: a house gecko's tail is about as long as its body), placed on a plane (x, y, rot, scale), then
// sent through `proj`: flat by default, or a ceiling/floor projection so the animal lies in the room's perspective.
// Scale: a stick figure is 378 units tall at scale 1 (~1.7 m), so a komodo-sized cicak (~2.8 m) is drawn at
// CICAK_PER_STICK x the stick figure's scale.

export const CICAK_PER_STICK = 0.62;

export type Proj = (X: number, Y: number) => { x: number; y: number; k: number };

export type CicakPose = {
  x: number;
  y: number; // the mid-body point (s = 0.3), in plane coordinates
  rot: number; // heading, degrees (0 = snout to +x)
  scale: number;
  squash?: number; // flat projection only: vertical squash about (x, y)
  side?: 'belly' | 'back';
  headTurn?: number; // degrees, the head and neck swing
  bend?: number; // body curve, degrees across the body
  tailBend?: number; // degrees across the tail
  tailWave?: number; // degrees, a travelling S-wave down the tail (wriggle)
  tailPhase?: number; // the wave's phase in turns
  walk?: number; // walk-cycle phase in turns; legs alternate in diagonal pairs
  stride?: number; // degrees of leg swing while walking
  spread?: number; // 0..1 how splayed the toes are (1 = gripping)
  blink?: number; // 0 open, 1 shut
  pupil?: number; // 0 slit, 1 wide (startled / dark)
  tailOff?: boolean; // the tail has dropped: draw the stump only
  mouth?: number; // 0 shut, 1 gaping
  peel?: number[]; // per foot (front-left, front-right, hind-left, hind-right) 0..1: lifting off, toes curling
  shine?: number; // eye glow in the dark, 0..1
  legsUp?: number; // 0..1 legs fold in (falling, tumbling)
};

export const PAL = {
  belly: { base: '#E4CDB6', shade: '#BFA28B', line: '#33242A', pad: '#D9BAA0', lam: '#957563', mark: '#D3B79E' },
  back: { base: '#958877', shade: '#6C6155', line: '#241D21', pad: '#887A69', lam: '#5E5246', mark: '#675C50' },
};
const EYE = { iris: '#D9A73A', irisDark: '#9A6C22', pupil: '#1A1210' };

// half-width of the body along s (0 snout .. 1 tail tip), in units of L = 1000
const WIDTH: [number, number][] = [
  [0, 8], [0.012, 38], [0.035, 62], [0.07, 76], [0.1, 72], [0.128, 54], [0.152, 60], [0.19, 80], [0.27, 94],
  [0.36, 90], [0.43, 72], [0.47, 57], [0.5, 48], [0.56, 40], [0.66, 30], [0.78, 19], [0.9, 10], [1, 2],
];
const widthAt = (s: number) => {
  for (let i = 0; i < WIDTH.length - 1; i++) {
    const [a, wa] = WIDTH[i];
    const [b, wb] = WIDTH[i + 1];
    if (s <= b) return lerp(wa, wb, (s - a) / (b - a));
  }
  return 2;
};
const smooth = (a: number, b: number, s: number) => {
  const t = clamp((s - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rad = (d: number) => (d * Math.PI) / 180;
type V = { x: number; y: number };
type SP = V & { dir: number; w: number; s: number };

/** The spine from snout (s 0) to tail tip (s 1) in the animal's frame, mid-body (s 0.3) at the origin. */
export const spine = (p: CicakPose, n = 90): SP[] => {
  const head = rad(p.headTurn ?? 0);
  const bend = rad(p.bend ?? 0);
  const tb = rad(p.tailBend ?? 0);
  const tw = rad(p.tailWave ?? 0);
  const ph = p.tailPhase ?? 0;
  const heading = (s: number) =>
    head * (1 - smooth(0.1, 0.17, s)) +
    bend * ((clamp(s, 0.15, 0.5) - 0.3) / 0.35) +
    tb * smooth(0.5, 1, s) +
    tw * Math.sin((s - 0.5) * 9 - ph * Math.PI * 2) * smooth(0.5, 0.62, s) * (0.6 + s * 0.5);
  const out: SP[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const h = heading(s);
    out.push({ x, y, dir: h, w: widthAt(s), s });
    x -= (Math.cos(h) * 1000) / n;
    y -= (Math.sin(h) * 1000) / n;
  }
  const m = out[Math.round(0.3 * n)];
  return out.map((q) => ({ ...q, x: q.x - m.x, y: q.y - m.y }));
};
const at = (sp: SP[], s: number) => sp[Math.round(clamp(s) * (sp.length - 1))];

/** Smooth path through points (quadratic curves through midpoints). */
const smoothPath = (pts: V[], closed = true) => {
  if (pts.length < 3) return '';
  const mid = (a: V, b: V) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const P = closed ? [...pts, pts[0], pts[1]] : pts;
  const m0 = closed ? mid(P[0], P[1]) : P[0];
  let d = `M ${m0.x.toFixed(1)} ${m0.y.toFixed(1)}`;
  for (let i = 1; i < P.length - 1; i++) {
    const m = mid(P[i], P[i + 1]);
    d += ` Q ${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)} ${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
  }
  if (!closed) d += ` L ${P[P.length - 1].x.toFixed(1)} ${P[P.length - 1].y.toFixed(1)}`;
  return closed ? d + ' Z' : d;
};
const poly = (pts: V[]) => pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');

/** A flat plane, optionally squashed vertically about a point. */
export const flatProj = (cy = 0, squash = 1): Proj => (X, Y) => ({ x: X, y: cy + (Y - cy) * squash, k: 1 });

/** Builds the animal-frame -> screen mapping for a pose. */
const placer = (p: CicakPose, proj?: Proj) => {
  const pr = proj ?? flatProj(p.y, p.squash ?? 1);
  const c = Math.cos(rad(p.rot));
  const si = Math.sin(rad(p.rot));
  const to = (lx: number, ly: number) => pr(p.x + (lx * c - ly * si) * p.scale, p.y + (lx * si + ly * c) * p.scale);
  return to;
};

/** A point on the body (s along the spine, k across: -1 .. 1) on screen. */
export const bodyAt = (p: CicakPose, s: number, k = 0, proj?: Proj) => {
  const q = at(spine(p), s);
  return placer(p, proj)(q.x + Math.sin(q.dir) * q.w * k, q.y - Math.cos(q.dir) * q.w * k);
};

type LegGeo = { base: V; knee: V; foot: V; toes: { tip: V; a: number; len: number }[] };
const legGeo = (sp: SP[], i: number, p: CicakPose): LegGeo => {
  const front = i < 2;
  const side = i % 2 === 0 ? -1 : 1;
  const r = at(sp, front ? 0.19 : 0.43);
  const out = r.dir + (side * Math.PI) / 2;
  const base = { x: r.x + Math.cos(out) * r.w * 0.78, y: r.y + Math.sin(out) * r.w * 0.78 };
  const ph = (p.walk ?? 0) * Math.PI * 2 + (i === 0 || i === 3 ? 0 : Math.PI);
  const swing = Math.sin(ph) * (p.stride ?? 0);
  const peel = (p.peel ?? [0, 0, 0, 0])[i] ?? 0;
  const up = clamp(p.legsUp ?? 0);
  const a1 = out + side * rad((front ? -18 : 28) + swing + up * (front ? -40 : 40));
  const l1 = (front ? 66 : 78) * (1 - up * 0.25);
  const knee = { x: base.x + Math.cos(a1) * l1, y: base.y + Math.sin(a1) * l1 };
  const a2 = a1 + side * rad(front ? 62 + up * 40 : -78 - up * 40) * (1 - peel * 0.25);
  const l2 = (front ? 58 : 68) * (1 - peel * 0.3) * (1 - up * 0.3);
  const foot = { x: knee.x + Math.cos(a2) * l2, y: knee.y + Math.sin(a2) * l2 };
  const fan = rad(lerp(70, 125, p.spread ?? 0.85) * (1 - peel * 0.6) * (1 - up * 0.5));
  const toes = [0, 1, 2, 3, 4].map((k) => {
    const ta = a2 + (k / 4 - 0.5) * fan;
    const len = (k === 0 ? 32 : k === 4 ? 38 : 46) * (1 - peel * 0.55);
    return { tip: { x: foot.x + Math.cos(ta) * len, y: foot.y + Math.sin(ta) * len }, a: ta, len };
  });
  return { base, knee, foot, toes };
};

/** Where a foot's centre lands on screen (to put cracks and dust under the toes). */
export const footAt = (p: CicakPose, which: 0 | 1 | 2 | 3, proj?: Proj) => {
  const g = legGeo(spine(p), which, p);
  return placer(p, proj)(g.foot.x, g.foot.y);
};

export type Paint = typeof PAL.belly;
export const Cicak: React.FC<{ p: CicakPose; id: string; proj?: Proj; rim?: string; light?: number; paint?: Partial<Paint> }> = ({ p, id, proj, rim = '#BFE3FF', light = 0, paint }) => {
  const belly = (p.side ?? 'belly') === 'belly';
  const pal = { ...(belly ? PAL.belly : PAL.back), ...(paint ?? {}) };
  const sp = spine(p);
  const to = placer(p, proj);
  const S = p.scale;
  const kAt = (lx: number, ly: number) => to(lx, ly).k * S;
  const tailS = p.tailOff ? 0.5 : 1;
  const seg = sp.filter((q) => q.s <= tailS + 1e-6);
  const edge = (q: SP, k: number) => to(q.x + Math.sin(q.dir) * q.w * k, q.y - Math.cos(q.dir) * q.w * k);
  const bodyD = smoothPath([...seg.map((q) => edge(q, -1)), ...seg.map((q) => edge(q, 1)).reverse()]);
  const lw = 7.5 * kAt(0, 0);

  // ---- legs (drawn under the body) ----
  const legs = [0, 1, 2, 3].map((i) => {
    const g = legGeo(sp, i, p);
    const front = i < 2;
    const B = to(g.base.x, g.base.y);
    const K = to(g.knee.x, g.knee.y);
    const F = to(g.foot.x, g.foot.y);
    const k = F.k * S;
    const limb = (a: V, b: V, w: number) => (
      <g>
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={pal.line} strokeWidth={(w + 10) * k} strokeLinecap="round" />
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={pal.base} strokeWidth={w * k} strokeLinecap="round" />
      </g>
    );
    return (
      <g key={i}>
        {limb(B, K, front ? 34 : 40)}
        {limb(K, F, front ? 26 : 30)}
        {g.toes.map((tt, j) => {
          const T = to(tt.tip.x, tt.tip.y);
          // the pad: an oval at the toe tip, built in the animal frame and projected
          const pad = Array.from({ length: 14 }).map((_, m) => {
            const th = (m / 14) * Math.PI * 2;
            const ox = Math.cos(th) * 15 + 5;
            const oy = Math.sin(th) * (10 + (p.spread ?? 0.85) * 2);
            return to(tt.tip.x + ox * Math.cos(tt.a) - oy * Math.sin(tt.a), tt.tip.y + ox * Math.sin(tt.a) + oy * Math.cos(tt.a));
          });
          const lam = belly
            ? [-6, -1, 4, 9].map((dx) => {
                const pts = [-8, 0, 8].map((oy, n) => {
                  const ox = 5 + dx + (n === 1 ? 3 : 0);
                  return to(tt.tip.x + ox * Math.cos(tt.a) - oy * Math.sin(tt.a), tt.tip.y + ox * Math.sin(tt.a) + oy * Math.cos(tt.a));
                });
                return <path key={dx} d={`M ${pts[0].x} ${pts[0].y} Q ${pts[1].x} ${pts[1].y} ${pts[2].x} ${pts[2].y}`} stroke={pal.lam} strokeWidth={2.4 * k} fill="none" />;
              })
            : null;
          return (
            <g key={j}>
              <path d={`M ${F.x} ${F.y} L ${T.x} ${T.y}`} stroke={pal.line} strokeWidth={21 * k} strokeLinecap="round" />
              <path d={`M ${F.x} ${F.y} L ${T.x} ${T.y}`} stroke={pal.base} strokeWidth={11 * k} strokeLinecap="round" />
              <polygon points={poly(pad)} fill={belly ? pal.pad : pal.base} stroke={pal.line} strokeWidth={5 * k} />
              {lam}
            </g>
          );
        })}
        <circle cx={F.x} cy={F.y} r={17 * k} fill={pal.base} stroke={pal.line} strokeWidth={5 * k} />
        <circle cx={F.x} cy={F.y} r={13 * k} fill={pal.base} />
      </g>
    );
  });

  // ---- shading, markings, rim ----
  const shade = seg.filter((_, i) => i % 2 === 0).map((q, i) => {
    const c = edge(q, 0.95);
    return <circle key={i} cx={c.x} cy={c.y} r={q.w * 0.55 * c.k * S} fill={pal.shade} opacity={0.5} />;
  });
  const rimDots = seg.filter((_, i) => i % 3 === 0).map((q, i) => {
    const c = edge(q, -1.05);
    return <circle key={i} cx={c.x} cy={c.y} r={q.w * 0.32 * c.k * S} fill={rim} opacity={0.2 + light * 0.25} />;
  });
  const marks: React.ReactNode[] = [];
  if (belly) {
    for (let s = 0.17; s < (p.tailOff ? 0.5 : 0.92); s += 0.022) {
      const q = at(sp, s);
      const a = edge(q, -0.55);
      const m = to(q.x - Math.cos(q.dir) * 6, q.y - Math.sin(q.dir) * 6);
      const b = edge(q, 0.55);
      marks.push(<path key={s.toFixed(3)} d={`M ${a.x} ${a.y} Q ${m.x} ${m.y} ${b.x} ${b.y}`} stroke={pal.mark} strokeWidth={3 * a.k * S} fill="none" opacity={0.85} />);
    }
  } else {
    [0.2, 0.26, 0.32, 0.38, 0.45, 0.55, 0.62, 0.7, 0.78, 0.86].forEach((s, i) => {
      if (p.tailOff && s > 0.5) return;
      const q = at(sp, s);
      const w = q.w * 0.92;
      const loc: [number, number][] = [[-6, -w], [10, -w * 0.3], [-2, 0], [10, w * 0.3], [-6, w], [6, w * 0.8], [16, 0], [6, -w * 0.8]];
      const pts = loc.map(([ox, oy]) => to(q.x + ox * Math.cos(q.dir) - oy * Math.sin(q.dir), q.y + ox * Math.sin(q.dir) + oy * Math.cos(q.dir)));
      marks.push(<polygon key={i} points={poly(pts)} fill={pal.mark} opacity={0.75} />);
    });
  }

  // ---- eyes ----
  const head = at(sp, 0.07);
  const dirScreen = (() => {
    const a = to(head.x, head.y);
    const b = to(head.x + Math.cos(head.dir) * 20, head.y + Math.sin(head.dir) * 20);
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  })();
  const eye = (side: 1 | -1) => {
    const E = edge(head, 0.84 * side);
    const k = E.k * S;
    const R = 30 * k;
    const bl = clamp(p.blink ?? 0);
    const pw = lerp(4, 16, clamp(p.pupil ?? 0)) * k;
    return (
      <g key={side} transform={`translate(${E.x} ${E.y}) rotate(${dirScreen})`}>
        {(p.shine ?? 0) > 0 ? <circle r={R * 3} fill={`url(#${id}glow)`} opacity={p.shine} style={{ mixBlendMode: 'screen' }} /> : null}
        <circle r={R + 6 * k} fill={pal.line} />
        <circle r={R} fill={EYE.iris} />
        <path d={`M ${-R} 0 A ${R} ${R} 0 0 0 ${R} 0`} fill={EYE.irisDark} opacity={0.4} />
        <ellipse rx={pw} ry={R * 0.86} fill={EYE.pupil} />
        <circle cx={-R * 0.28} cy={-R * 0.32} r={R * 0.2} fill="#FFF6E0" opacity={0.9} />
        {bl > 0.02
          ? (() => {
              // the lid: the part of the eye above a line that sweeps down, so it stays round
              const RR = R + 6 * k;
              if (bl >= 0.98) return <g><circle r={RR} fill={pal.base} stroke={pal.line} strokeWidth={4 * k} /><path d={`M ${-RR * 0.8} 0 Q 0 ${RR * 0.35} ${RR * 0.8} 0`} stroke={pal.line} strokeWidth={4 * k} fill="none" /></g>;
              const h = -RR + 2 * RR * bl;
              const x = Math.sqrt(Math.max(0, RR * RR - h * h));
              return <path d={`M ${-x} ${h} A ${RR} ${RR} 0 ${h > 0 ? 1 : 0} 1 ${x} ${h} Z`} fill={pal.base} stroke={pal.line} strokeWidth={4 * k} />;
            })()
          : null}
      </g>
    );
  };

  // ---- mouth (gapes when startled) and nostrils ----
  const mouth = clamp(p.mouth ?? 0);
  const sn = at(sp, 0);
  const lp = (ox: number, oy: number) => to(sn.x + ox * Math.cos(sn.dir) - oy * Math.sin(sn.dir), sn.y + ox * Math.sin(sn.dir) + oy * Math.cos(sn.dir));
  const mouthEl =
    mouth > 0.05
      ? (() => {
          const pts = [lp(4, 0), lp(-60, -26 - mouth * 22), lp(-92, 0), lp(-60, 26 + mouth * 22)];
          return <path d={`M ${pts[0].x} ${pts[0].y} Q ${pts[1].x} ${pts[1].y} ${pts[2].x} ${pts[2].y} Q ${pts[3].x} ${pts[3].y} ${pts[0].x} ${pts[0].y} Z`} fill="#5A2A30" stroke={pal.line} strokeWidth={4 * kAt(0, 0)} />;
        })()
      : null;
  const nos = [lp(-10, -14), lp(-10, 14)];

  const stump = p.tailOff
    ? (() => {
        const q = at(sp, 0.5);
        const pts = Array.from({ length: 12 }).map((_, m) => {
          const th = (m / 12) * Math.PI * 2;
          const ox = Math.cos(th) * 12;
          const oy = Math.sin(th) * q.w * 0.9;
          return to(q.x + ox * Math.cos(q.dir) - oy * Math.sin(q.dir), q.y + ox * Math.sin(q.dir) + oy * Math.cos(q.dir));
        });
        return <polygon points={poly(pts)} fill="#B5675E" stroke={pal.line} strokeWidth={4 * kAt(0, 0)} />;
      })()
    : null;

  return (
    <g>
      <defs>
        <radialGradient id={`${id}glow`}>
          <stop offset="0%" stopColor="#FFD36A" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#FFD36A" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}clip`}>
          <path d={bodyD} />
        </clipPath>
      </defs>
      {legs}
      <path d={bodyD} fill={pal.base} stroke={pal.line} strokeWidth={lw} strokeLinejoin="round" />
      <g clipPath={`url(#${id}clip)`}>
        {shade}
        {marks}
        {rimDots}
      </g>
      {stump}
      {mouthEl}
      {nos.map((q, i) => (
        <circle key={i} cx={q.x} cy={q.y} r={3.5 * q.k * S} fill={pal.line} />
      ))}
      {eye(1)}
      {eye(-1)}
    </g>
  );
};

/** A dropped tail on its own, wriggling. Positioned by its stump (plane coordinates), then projected. */
export const Tail: React.FC<{ x: number; y: number; rot: number; scale: number; wave: number; phase: number; bend?: number; side?: 'belly' | 'back'; proj?: Proj; squash?: number }> = ({
  x, y, rot, scale, wave, phase, bend = 0, side = 'back', proj, squash = 1,
}) => {
  const pal = side === 'belly' ? PAL.belly : PAL.back;
  const sp = spine({ x: 0, y: 0, rot: 0, scale: 1, tailWave: wave, tailPhase: phase, tailBend: bend });
  const st = at(sp, 0.5);
  const pr = proj ?? flatProj(y, squash);
  const c = Math.cos(rad(rot));
  const si = Math.sin(rad(rot));
  const to = (lx: number, ly: number) => pr(x + ((lx - st.x) * c - (ly - st.y) * si) * scale, y + ((lx - st.x) * si + (ly - st.y) * c) * scale);
  const seg = sp.filter((q) => q.s >= 0.5 - 1e-6);
  const edge = (q: SP, k: number) => to(q.x + Math.sin(q.dir) * q.w * k, q.y - Math.cos(q.dir) * q.w * k);
  const d = smoothPath([...seg.map((q) => edge(q, -1)), ...seg.map((q) => edge(q, 1)).reverse()]);
  const k0 = to(st.x, st.y).k * scale;
  const bands = [0.56, 0.63, 0.7, 0.77, 0.84, 0.9].map((s, i) => {
    const q = at(sp, s);
    const w = q.w * 0.92;
    const loc: [number, number][] = [[-6, -w], [10, 0], [-6, w], [6, w * 0.8], [18, 0], [6, -w * 0.8]];
    const pts = loc.map(([ox, oy]) => to(q.x + ox * Math.cos(q.dir) - oy * Math.sin(q.dir), q.y + ox * Math.sin(q.dir) + oy * Math.cos(q.dir)));
    return <polygon key={i} points={poly(pts)} fill={pal.mark} opacity={0.8} />;
  });
  const shade = seg.filter((_, i) => i % 2 === 0).map((q, i) => {
    const e = edge(q, 0.95);
    return <circle key={i} cx={e.x} cy={e.y} r={q.w * 0.5 * e.k * scale} fill={pal.shade} opacity={0.5} />;
  });
  const cap = Array.from({ length: 12 }).map((_, m) => {
    const th = (m / 12) * Math.PI * 2;
    const ox = Math.cos(th) * 11;
    const oy = Math.sin(th) * st.w * 0.92;
    return to(st.x + ox * Math.cos(st.dir) - oy * Math.sin(st.dir), st.y + ox * Math.sin(st.dir) + oy * Math.cos(st.dir));
  });
  return (
    <g>
      <defs>
        <clipPath id={`tl${Math.round(x)}${Math.round(y)}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={pal.base} stroke={pal.line} strokeWidth={8 * k0} strokeLinejoin="round" />
      <g clipPath={`url(#tl${Math.round(x)}${Math.round(y)})`}>
        {shade}
        {bands}
      </g>
      <polygon points={poly(cap)} fill="#B5675E" stroke={pal.line} strokeWidth={4 * k0} />
    </g>
  );
};

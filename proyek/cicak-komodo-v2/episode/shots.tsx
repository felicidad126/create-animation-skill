import React from 'react';
import {
  Hero, LOOKS, poseAt, kf, easeOut, easeIn, easeInOut, camT, ShotProps, Cookie, joints, toWorld, clamp, lerp, rnd, stand,
  Schematic, DrawOn, SCH, Glow, Room, settle, Pose, HEAD,
} from '../../engine';
import timeline from './timeline.json';
import { GeckoPlan, GeckoSide, GeckoEye, DroppedTail, FootMacro, GeckoLines, toePadPath, lamellaePaths, gpose, gside, placed, flat, geckoOutline, sideFootLocal, planFoot, GPose, GSide, V } from './gecko';
import { NightKitchen, nk, ceilProj, PIP_AT, SideKitchen, SIDE, NightDefs } from './set';

// "Cicak di rumahmu sebesar komodo?" v2, 9:16. The v1 kitchen, rig and science shots, re-ordered for retention:
// the giant is on the ceiling at frame 0, the science is the middle, the fall lands right behind Pip, the tail
// drops off, and the last shot is the same kitchen with an ordinary little cicak, so the film loops to frame 0.
// Every shot is a pure function of its own clock t (and the global frame f where something carries across cuts).

const HERO = { ...LOOKS.pipHood, limb: '#3F3A57' };
const seg = (id: string) => (timeline as { segments: { shot: string; a: number; b: number }[] }).segments.find((s) => s.shot === id) ?? { a: 0, b: 0 };
void seg;

// A breath and an uneven blink so no living pose goes dead.
const life = (t: number, seed: number) => ({ y: Math.sin((t + seed) / 10) * 2.5, blink: (t + seed * 7) % 83 < 3 || (t + seed * 3) % 131 < 3 ? 1 : 0 });

/** A wide-open screaming mouth drawn over Pip's face (the rig's 'shock' mouth is a small o), in the face's own frame. */
const Scream: React.FC<{ pose: Pose; open: number }> = ({ pose, open }) => {
  const ay = Math.min(1, Math.abs(pose.yaw));
  const my = HEAD.y + 34;
  return (
    <g transform={`translate(${pose.x} ${pose.y}) scale(${pose.scale}) rotate(${pose.spin} 0 -90) rotate(${pose.tilt}) rotate(${pose.headTilt} 0 ${HEAD.y + 40}) translate(${pose.yaw * 30} 0) scale(${1 - 0.28 * ay} 1)`}>
      <ellipse cx={0} cy={my} rx={15 + 5 * open} ry={12 + 15 * open} fill="#F2EEE4" />
      <ellipse cx={0} cy={my} rx={13 + 5 * open} ry={10 + 15 * open} fill="#1A1820" />
      <ellipse cx={0} cy={my + 6 + 9 * open} rx={8 + 2 * open} ry={4 + 3 * open} fill="#C9506A" />
    </g>
  );
};

// ---------------------------------------------------------------- Pip at the open fridge
const pipFridgePose = (R: Room, f: number, extra: Partial<Pose> = {}) => {
  const at = stand(R, PIP_AT.u, PIP_AT.w);
  const chew = Math.sin(f / 3.2) * 1.6 * (Math.floor(f / 40) % 3 === 2 ? 0 : 1);
  return poseAt(0, [{ f: 0, p: { x: at.x, y: at.y, scale: at.scale, yaw: 0.86, facing: 1, look: 0.7, headTilt: -3 + chew, armR: { a: 38, b: 92 }, armL: { a: 8, b: -10 }, legL: { a: 4, b: 0 }, legR: { a: -3, b: 0 }, ...extra } }]);
};
const PipWithCookie: React.FC<{ pose: Pose; bite: number; rim?: string; seed?: number; cookie?: boolean }> = ({ pose, bite, rim = 'rimFridge', seed = 3, cookie = true }) => {
  const hand = toWorld(pose, joints(pose).armR.end);
  return (
    <g>
      <Hero look={HERO} pose={pose} rimId={rim} shadow={0.6} />
      {cookie ? <Cookie x={hand.x + 6 * pose.scale} y={hand.y + 4 * pose.scale} s={0.5 * pose.scale} rot={-12} bite={bite} seed={seed} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- the gecko on the kitchen ceiling
// Where it rests (room cm from the left wall, from the back wall): snout by the bulb's cord, the body running back
// and right so it lies right over Pip's head at the fridge: the yardstick for its size.
const CEIL_AT = { x: 196, y: 168, rot: -30 };
/** An ordinary house cicak, about 15 cm, as a fraction of the giant (260 cm, a komodo's length). */
const SMALL = 15 / 260;
const ceilGecko = (R: Room, k: number, dx = 0, dy = 0) => {
  const to = placed(CEIL_AT.x + dx, CEIL_AT.y + dy, CEIL_AT.rot, ceilProj(R));
  return (p: V) => to({ x: -84 + (p.x + 84) * k, y: p.y * k });
};
const ceilPose = (f: number, over: Partial<GPose> = {}) =>
  gpose({ head: -6, bend: 4, tail: -40, breath: 0.5 + 0.5 * Math.sin(f / 12), fl: { a: -18, b: 66 }, fr: { a: -6, b: 58 }, hl: { a: 22, b: -74 }, hr: { a: 12, b: -66 }, ...over });

// The hook framing: S1 starts here and S15 ends here, so the loop's seam is a match cut (little cicak -> giant).
const HOOK_R = () => nk(760, 860, 2.4);
const HOOK = { cx: 990, cy: 228, z: 1.5 };
/** The giant's head at frame 0: just starting its turn toward the camera. */
const HEAD_SEAM = 4;

/** Plaster dust drifting down from the ceiling under the giant (room world coords), on a loop of `per` frames. */
const CeilingDust: React.FC<{ R: Room; f: number; n?: number; o?: number }> = ({ R, f, n = 18, o = 0.75 }) => {
  const c = ceilGecko(R, 1)({ x: -40, y: 0 });
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const per = 46 + rnd(301, i) * 30;
        const p = ((f + rnd(302, i) * per) % per) / per;
        const x = c.x - 170 + rnd(303, i) * 340 + Math.sin(p * 6 + i) * 6;
        const y = c.y + 10 + p * 520;
        const s = 2 + rnd(304, i) * 3;
        return <rect key={i} x={x} y={y} width={s} height={s * 0.7} fill="#CBBFAE" opacity={o * (1 - p) * (p < 0.08 ? p / 0.08 : 1)} transform={`rotate(${p * 200 * (rnd(305, i) - 0.5)} ${x} ${y})`} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- S1 · HOOK: the giant is already there
const S1_CHUNK = 44; // a second beat in the hook: a chunk of plaster gives under the front foot and drops
export const S1: React.FC<ShotProps> = ({ t, len, f }) => {
  const R = HOOK_R();
  // a slow push that is moving from frame 0
  const ease = (u: number) => 1 - Math.pow(1 - u, 1.6);
  const z = kf(t, [[0, HOOK.z], [len, HOOK.z * 1.14]], ease);
  const cx = kf(t, [[0, HOOK.cx], [len, HOOK.cx + 6]], ease) + Math.sin(t / 23) * 3;
  const cy = kf(t, [[0, HOOK.cy], [len, HOOK.cy - 12]], ease) + Math.cos(t / 29) * 2;
  // the head turns to the camera from frame 0 (carried on from the end of S15), overshoots and settles
  const head = kf(t, [[0, HEAD_SEAM], [7, 30], [11, 25], [16, 27], [52, 27], [57, 44], [61, 38]], easeOut);
  // the weight shifts once: the ceiling creaks on frame 0
  const sag = settle(t, 4, 1.4, 5);
  // one slow step toward the bulb: the near front foot lifts and reaches, the body creeps after it, the hind foot follows
  const reach = kf(t, [[22, 0], [40, 1]], easeInOut);
  const lift = kf(t, [[22, 0], [28, 1], [36, 1], [42, 0]], easeInOut);
  const hind = kf(t, [[44, 0], [60, 1]], easeInOut);
  const hlift = kf(t, [[44, 0], [49, 1], [55, 1], [60, 0]], easeInOut);
  // and the far front foot: the second step runs to the cut, so the hook never settles
  const reach2 = kf(t, [[58, 0], [76, 1]], easeInOut);
  const lift2 = kf(t, [[58, 0], [63, 1], [71, 1], [76, 0]], easeInOut);
  const creep = kf(t, [[30, 0], [62, 0.55], [79, 1]], easeInOut);
  const gp = ceilPose(f, {
    head,
    tail: -40 + Math.sin(t / 7) * 10,
    bend: 4 - creep * 3,
    fr: { a: lerp(-6, -34, reach), b: lerp(58, 70, reach), lift },
    hl: { a: lerp(22, 8, hind), b: lerp(-74, -64, hind), lift: hlift },
    fl: { a: lerp(-18, -40, reach2), b: lerp(66, 76, reach2), lift: lift2 },
  });
  const pp = pipFridgePose(R, f);
  return (
    <g transform={camT(cx, cy, z)}>
      <NightKitchen
        R={R}
        t={t + 600}
        id="k1"
        veil={0.6}
        ceiling={<GeckoPlan pose={gp} proj={ceilGecko(R, 1, -14 * creep, sag * 0.3 - 4 * creep)} id="g1" pupil={0.3} kom={1} shadow={{ dx: 0, dy: 22, o: 0.5 }} />}
        mid={<PipWithCookie pose={{ ...pp, blink: life(t, 9).blink }} bite={0.35} />}
        front={
          <g>
            <CeilingDust R={R} f={f} n={30} o={0.9} />
            {t > S1_CHUNK && t < S1_CHUNK + 30
              ? (() => {
                  const o = ceilGecko(R, 1)(planFoot(gp, 1));
                  const q = t - S1_CHUNK;
                  return [0, 1, 2, 3, 4, 5].map((i) => {
                    const big = i === 0;
                    const dx = big ? 0 : (rnd(371, i) - 0.5) * 60;
                    const x = o.x + dx + q * (big ? 2.2 : 2.2 + dx * 0.05);
                    const y = o.y + 6 + q * (big ? 3 : 2 + rnd(372, i) * 3) + q * q * (big ? 1.5 : 1.3);
                    const sz = big ? 20 : 5 + rnd(373, i) * 6;
                    return <polygon key={i} points={`${x - sz},${y - sz * 0.5} ${x + sz * 0.8},${y - sz * 0.7} ${x + sz},${y + sz * 0.4} ${x - sz * 0.3},${y + sz * 0.7}`} fill="#D2C6B2" stroke="#6E6456" strokeWidth={big ? 3 : 1.5} transform={`rotate(${q * (big ? 13 : 30) * (i % 2 ? -1 : 1)} ${x} ${y})`} />;
                  });
                })()
              : null}
            {t < 18
              ? ([0, 1, 2, 3] as const).map((w) => {
                  const foot = ceilGecko(R, 1)(planFoot(gp, w));
                  return Array.from({ length: 6 }).map((_, i) => {
                    const q = clamp((t - rnd(361, w * 6 + i) * 3) / 15);
                    const a = rnd(362, w * 6 + i) * Math.PI * 2;
                    const r = (14 + rnd(363, w * 6 + i) * 30) * Math.sqrt(q);
                    const sz = 3 + rnd(364, w * 6 + i) * 4;
                    return q > 0 && q < 1 ? <circle key={`${w}-${i}`} cx={foot.x + Math.cos(a) * r} cy={foot.y + Math.sin(a) * r * 0.5 + q * q * 70} r={sz} fill="#D6CBBA" opacity={0.85 * (1 - q)} /> : null;
                  });
                })
              : null}
          </g>
        }
      />
    </g>
  );
};

// ---------------------------------------------------------------- shared: plaster seen from below
const Plaster: React.FC<{ id: string; light: V; o?: number; sq?: number }> = ({ id, light, o = 1, sq = 1 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}l`}>
        <stop offset="0%" stopColor="#A08E78" />
        <stop offset="45%" stopColor="#5E5250" />
        <stop offset="100%" stopColor="#25222A" />
      </radialGradient>
    </defs>
    <rect x={-1500} y={-1500} width={5000} height={5000} fill="#25222A" />
    <ellipse cx={light.x} cy={light.y} rx={1100} ry={1100 * sq} fill={`url(#${id}l)`} opacity={o} />
    {Array.from({ length: 340 }).map((_, i) => (
      <ellipse key={i} cx={300 + rnd(101, i) * 1320} cy={-500 + rnd(102, i) * 2000} rx={2 + rnd(103, i) * 4} ry={(1.5 + rnd(104, i) * 3) * sq} fill={rnd(105, i) > 0.5 ? '#3A3438' : '#6E6258'} opacity={0.5} />
    ))}
  </g>
);
/** A crack drawn on over `p` (0..1), with a pale lip so it reads on dark plaster. */
const Crack: React.FC<{ d: string; p: number; w?: number }> = ({ d, p, w = 5.5 }) =>
  p <= 0 ? null : (
    <g>
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke="#C8BCAA" strokeWidth={w * 1.6} fill="none" strokeLinejoin="round" opacity={0.35} transform="translate(2 3)" />
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke="#0E0B10" strokeWidth={w} fill="none" strokeLinejoin="round" />
    </g>
  );
/** Plaster flakes falling toward a camera that looks straight up: they start small at the ceiling and grow. */
const FallingFlakes: React.FC<{ t: number; from: number; at: V; n: number; spread: number; seed: number }> = ({ t, from, at, n, spread, seed }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const q = (t - from - rnd(seed, i) * 10) / 16;
      if (q <= 0 || q >= 1) return null;
      const a = rnd(seed + 1, i) * Math.PI * 2;
      const r = spread * (0.2 + rnd(seed + 2, i)) * (0.3 + q);
      const x = at.x + Math.cos(a) * r;
      const y = at.y + Math.sin(a) * r;
      const s = (5 + rnd(seed + 3, i) * 8) * (1 + q * q * 5);
      return <rect key={i} x={x - s / 2} y={y - s / 3} width={s} height={s * 0.6} fill="#D8D0C2" opacity={0.9 * (1 - q * q)} transform={`rotate(${q * 260 * (rnd(seed + 4, i) - 0.5)} ${x} ${y})`} />;
    })}
  </g>
);

// ---------------------------------------------------------------- S2 · "Kabar baiknya: dia bakal jatuh." the crack
const S2_SLIP = 54; // just after "jatuh": one foot gives a little
/** A jagged crack from a point, heading `deg`, with one branch (world units on the plaster). */
const crackFrom = (o: V, deg: number, len: number, seed: number) => {
  const pts: V[] = [o];
  let a = (deg * Math.PI) / 180;
  for (let i = 1; i <= 6; i++) {
    a += (rnd(seed, i) - 0.5) * 0.9;
    const prev = pts[pts.length - 1];
    pts.push({ x: prev.x + Math.cos(a) * (len / 6), y: prev.y + Math.sin(a) * (len / 6) });
  }
  const b0 = pts[3];
  const ba = a + (rnd(seed + 1, 0) > 0.5 ? 0.9 : -0.9);
  const br = [b0, { x: b0.x + Math.cos(ba) * len * 0.22, y: b0.y + Math.sin(ba) * len * 0.22 }, { x: b0.x + Math.cos(ba + 0.3) * len * 0.42, y: b0.y + Math.sin(ba + 0.3) * len * 0.42 }];
  const d = (q: V[]) => q.map((v, i) => `${i ? 'L' : 'M'} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(' ');
  return `${d(pts)} ${d(br)}`;
};
const S2_FEET = gpose({ fl: { a: -14, b: 60 }, fr: { a: -8, b: 56 }, hl: { a: 24, b: -74 }, hr: { a: 14, b: -68 } });
const S2_PROJ0 = placed(0, 0, 90, flat(960, 470, 5.6));
const S2_CRACKS = ([0, 1, 2, 3] as const).map((w) => {
  const foot = S2_PROJ0(planFoot(S2_FEET, w));
  const out = Math.atan2(foot.y - 470, foot.x - 960) * (180 / Math.PI);
  return [crackFrom(foot, out - 20, 170, 400 + w * 7), crackFrom(foot, out + 35, 120, 450 + w * 7)];
});
const crack2 = 'M 860 300 L 822 270 L 800 284 L 760 236 L 716 240 L 690 196 L 632 182 L 600 120 M 760 236 L 744 190 L 706 160 M 880 318 L 930 296 L 962 316 L 1016 290 L 1050 312 L 1110 300 L 1150 330 M 1016 290 L 1030 246 L 1074 222';
export const S2: React.FC<ShotProps> = ({ t, len, f }) => {
  const z = kf(t, [[0, 1.02], [len, 1.15]], easeOut);
  const slip = t < S2_SLIP ? 0 : 1;
  const drop = t < S2_SLIP ? 0 : 14 * (1 - Math.exp(-(t - S2_SLIP) / 2)) + settle(t - S2_SLIP, 4, 2.2, 3);
  const gp = gpose({
    head: kf(t, [[0, 8], [20, -10], [40, -2], [len, -8]], easeInOut),
    bend: kf(t, [[0, 2], [len, -4]]),
    tail: Math.sin(t / 7) * 14,
    breath: 0.5 + 0.5 * Math.sin(f / 12),
    fl: { a: -14 - slip * 8, b: 60 + slip * 10 },
    fr: { a: -8, b: 56 },
    hl: { a: 24, b: -74 },
    hr: { a: 14, b: -68 },
  });
  const light = { x: 760, y: 780 };
  const proj = placed(0, drop, 90, flat(960, 470, 5.6));
  const crack = clamp((t - 1) / 30, 0, 1);
  // out from under every foot, spreading through "dia bakal jatuh" and lurching on the slip
  const spread = (w: number) => clamp((t - 14 - w * 4) / 30) * 0.8 + (t >= S2_SLIP ? 0.2 * clamp((t - S2_SLIP) / 4) : 0);
  return (
    <g transform={camT(960, 470 + drop * 0.4, z)}>
      <Plaster id="p2" light={light} />
      <Crack d={crack2} p={crack} w={9} />
      {S2_CRACKS.map((cs, w) => cs.map((d, i) => <Crack key={`${w}${i}`} d={d} p={spread(w) * (i ? 0.9 : 1)} w={i ? 6 : 8.5} />))}
      <GeckoPlan pose={gp} proj={proj} id="g2" pupil={0.3} kom={1} shadow={{ dx: 8, dy: 18, o: 0.55 }} />
      <FallingFlakes t={t} from={4} at={{ x: 820, y: 280 }} n={6} spread={60} seed={210} />
      <FallingFlakes t={t} from={22} at={{ x: 1010, y: 300 }} n={6} spread={70} seed={230} />
      <FallingFlakes t={t} from={36} at={{ x: 720, y: 240 }} n={5} spread={60} seed={240} />
      <FallingFlakes t={t} from={S2_SLIP} at={{ x: 840, y: 300 }} n={16} spread={90} seed={220} />
    </g>
  );
};

// ---------------------------------------------------------------- S3 · "Kabar buruknya…" Pip, none the wiser
export const S3: React.FC<ShotProps> = ({ t, f }) => {
  const x = 920;
  const y = 650;
  const chew = Math.sin(f / 3.0) * 2.2;
  const pose = poseAt(0, [{ f: 0, p: { x, y, scale: 1, yaw: 0.5, look: 0.5, headTilt: -4 + chew, armR: { a: 64, b: 104 }, armL: { a: 12, b: -10 } } }]);
  const hand = toWorld(pose, joints(pose).armR.end);
  const z = kf(t, [[0, 2.9], [32, 3.05]]);
  return (
    <g transform={camT(x - 20, y - 175, z)}>
      <NightDefs />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#16141B" />
      {/* the bulb's warm pool high on the left, the open fridge's cold light on the right */}
      <Glow x={700} y={260} r={420} o={0.55} />
      <rect x={1092} y={-200} width={400} height={1400} fill="#B4C6E2" opacity={0.8} />
      <Glow x={1100} y={460} r={460} kind="cool" o={0.5} />
      <Hero look={HERO} pose={{ ...pose, blink: (t + 4) % 40 < 3 ? 1 : 0 }} rimId="rimFridge" shadow={0} />
      <Cookie x={hand.x + 6} y={hand.y + 4} s={0.55} rot={-12} bite={0.45} seed={14} />
      {/* plaster flakes drifting down past him; one lands on the hood and stays */}
      {Array.from({ length: 7 }).map((_, i) => {
        const q = (t + rnd(311, i) * 30) / 36;
        const fx = 760 + rnd(312, i) * 300 + Math.sin(q * 7 + i) * 10;
        const fy = 280 + q * 420;
        return q < 1 ? <rect key={i} x={fx} y={fy} width={4 + rnd(313, i) * 3} height={3} fill="#D8D0C2" opacity={0.8} transform={`rotate(${q * 300} ${fx} ${fy})`} /> : null;
      })}
      {(() => {
        const land = 14;
        const q = clamp(t / land);
        const head = toWorld(pose, { x: -26, y: -222 });
        const yy = lerp(head.y - 160, head.y, easeIn(q)) - (t > land ? settle(t - land, 6, 2, 2) : 0);
        return <rect x={head.x - 18} y={yy} width={9} height={6} fill="#D8D0C2" transform={`rotate(${q * 120} ${head.x - 14} ${yy})`} />;
      })()}
    </g>
  );
};

// ---------------------------------------------------------------- S4 · "Cicak nempel pakai…" the foot
const FOOT = { x: 960, y: 860, s: 34, rot: -6 };
const crack4 = 'M 960 372 L 1000 338 L 1030 346 L 1072 300 L 1110 308 L 1160 256 L 1232 236 L 1290 180 M 1072 300 L 1086 246 L 1124 206 M 930 380 L 884 352 L 840 362 L 790 318 L 742 300';
export const S4: React.FC<ShotProps> = ({ t }) => {
  const light = { x: 760, y: 380 };
  const sway = Math.sin(t / 7) * 9;
  return (
    <g transform={camT(960, kf(t, [[0, 560], [30, 600]], easeOut), kf(t, [[0, 1.0], [30, 1.16]], easeOut))}>
      <Plaster id="p4" light={light} />
      <Crack d={crack4} p={0.6 + 0.4 * clamp(t / 26)} />
      <FootMacro x={FOOT.x + sway} y={FOOT.y} s={FOOT.s} rot={FOOT.rot} id="foot4" kom={1} shadow={{ x: (FOOT.x - light.x) * 0.03, y: 16 }} />
    </g>
  );
};

// ---------------------------------------------------------------- S5 · "bulu super halus di telapak kakinya." the hairs
const TOE_MID = { L: 12, W: 6.6 };
export const S5: React.FC<ShotProps> = ({ t }) => {
  // the middle toe of S4 becomes a line drawing in the same place, then the camera pushes into its pad, where the
  // fine hairs draw on, lamella by lamella from the base up, done on "halus"; then a slow drift while they glow
  const z = kf(t, [[0, 1.0], [6, 1.0], [28, 1.85], [64, 2.0]], easeInOut);
  const cx = kf(t, [[0, 960], [6, 960], [28, 925], [64, 920]], easeInOut);
  const cy = kf(t, [[0, 560], [6, 560], [28, 470], [64, 462]], easeInOut);
  const T0 = TOE_MID;
  const lams = lamellaePaths(T0.L, T0.W);
  const glow = t > 32 ? 0.5 + 0.5 * Math.sin((t - 32) / 4) : 0;
  return (
    <g transform={camT(cx, cy, z)}>
      <rect x={-1500} y={-1500} width={5000} height={5000} fill={SCH.ground} />
      <Schematic t={t} id="sc5" />
      <g transform={`translate(${FOOT.x} ${FOOT.y}) scale(${FOOT.s}) rotate(${FOOT.rot}) translate(0 -4)`}>
        <defs>
          <linearGradient id="s5fade" gradientUnits="userSpaceOnUse" x1={0} y1={-T0.L * 0.5} x2={0} y2={-T0.L * 0.22}>
            <stop offset="0%" stopColor="#fff" />
            <stop offset="100%" stopColor="#000" />
          </linearGradient>
          <mask id="s5mask" maskUnits="userSpaceOnUse" x={-20} y={-20} width={40} height={40}>
            <rect x={-20} y={-20} width={40} height={40} fill="url(#s5fade)" />
          </mask>
        </defs>
        <g mask="url(#s5mask)">
          <DrawOn d={toePadPath(T0.L, T0.W)} t={t + 6} dur={8} width={0.2} />
        </g>
        {lams.map((d, i) => (
          <DrawOn key={i} d={d} t={t - 2 - i} dur={6} color={SCH.dim} width={0.11} />
        ))}
        <g opacity={1 - glow * 0.35}>
          {lams.map((_, i) => {
            const u = i / (lams.length - 1);
            const y = -T0.L * (0.5 + u * 0.4);
            const hw = T0.W * (0.42 + 0.14 * Math.sin(u * Math.PI * 0.9)) * (u > 0.85 ? 0.8 : 1);
            return Array.from({ length: 22 }).map((__, k) => {
              const v = (k + 0.5) / 22;
              const x = -hw + v * hw * 2;
              const yy = y + T0.L * 0.035 - Math.sin(v * Math.PI) * T0.L * 0.048;
              const h = T0.L * (0.03 + rnd(i, k) * 0.012);
              const lean = (v - 0.5) * 0.25 + (rnd(i + 9, k) - 0.5) * 0.12 + Math.sin(t / 6 + k * 0.4) * 0.03;
              return <DrawOn key={`${i}-${k}`} d={`M ${x} ${yy} q ${lean * 0.4} ${-h * 0.6} ${lean} ${-h}`} t={t - 8 - i * 2 - rnd(i + 3, k) * 3} dur={5} color={SCH.live} width={0.05} />;
            });
          })}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- S6 · "Cukup buat badan beberapa gram." one toe is plenty
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const CEIL = 300;
  const K6 = 2.3; // a real cicak, about 15 cm: a macro
  // it lets go with the hind feet, then the far front foot, and swings down to hang from one front foot, unbothered
  const hang = kf(t, [[3, 0], [13, 0.42], [19, 0.4], [33, 1], [40, 0.95], [46, 1]], easeInOut);
  const swing = t > 33 ? Math.sin((t - 33) / 5.5) * 5 * Math.exp(-(t - 33) / 26) : 0;
  const ang = hang * 84 + swing;
  const pivot = { x: 800, y: CEIL + 2 };
  const dang = clamp(hang * 1.3);
  const sway = Math.sin(t / 5) * 6 * dang;
  // the holding leg counter-turns so it keeps reaching straight up to the plaster while the body swings down
  const pose: GSide = gside({
    pupil: 0.35,
    headPitch: kf(t, [[22, 0], [34, -70]], easeInOut),
    legs: [
      { a: 34 + ang * 0.92, b: lerp(-58, 4, dang) },
      { a: lerp(20, -30, dang) + sway, b: lerp(-45, 50, dang) },
      { a: lerp(-28, 40, dang) - sway, b: lerp(55, 10, dang) },
      { a: lerp(-18, 20, dang) + sway, b: lerp(45, 20, dang) },
    ],
    tailCurl: hang * -16 + Math.sin(t / 7) * 6,
  });
  const foot = sideFootLocal(pose, 0);
  // face -1, flip -1: local (x, y) lands at (-x, -y) * k from the trunk's middle
  const gx = pivot.x + foot.x * K6;
  const gy = pivot.y + foot.y * K6;
  return (
    <g transform={camT(860, kf(t, [[0, 540], [len, 555]]), kf(t, [[0, 1.66], [len, 1.76]]))}>
      <NightDefs />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#1B181E" />
      <rect x={-1500} y={-1500} width={5000} height={1500 + CEIL} fill="#2C282E" />
      {Array.from({ length: 160 }).map((_, i) => (
        <ellipse key={i} cx={300 + rnd(81, i) * 1300} cy={CEIL - 10 - rnd(82, i) * 520} rx={2 + rnd(83, i) * 3} ry={1.2 + rnd(84, i) * 1.5} fill={rnd(85, i) > 0.5 ? '#2E2A30' : '#5A4E48'} opacity={0.55} />
      ))}
      <rect x={-1500} y={CEIL - 6} width={5000} height={12} fill="#000" opacity={0.35} />
      <rect x={-1500} y={CEIL + 6} width={5000} height={3} fill="#8A7660" opacity={0.35} />
      {/* the bulb hanging off to the right: a big warm light at the frame's edge */}
      <path d={`M 1170 ${CEIL} L 1170 ${CEIL + 330}`} stroke="#0E0B12" strokeWidth={10} />
      <ellipse cx={1170} cy={CEIL + 430} rx={95} ry={110} fill="#FFF2CC" />
      <Glow x={1170} y={CEIL + 430} r={300} o={0.9} />
      <Glow x={1170} y={CEIL + 430} r={700} o={0.4} />
      <g transform={`rotate(${ang} ${pivot.x} ${pivot.y})`}>
        <GeckoSide pose={pose} x={gx} y={gy} k={K6} flip={-1} face={-1} id="g6" rim="rimBulbL" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- S7 · "Tapi seberat manusia? Empat puluh persen kulitnya harus lengket."
const DIAG = gpose({ tailLen: 0.06, tail: 0, head: 0, fl: { a: -20, b: 60 }, fr: { a: -20, b: 60 }, hl: { a: 20, b: -66 }, hr: { a: 20, b: -66 } });
const diagOutline = geckoOutline(DIAG).outline;
const S7_FILL0 = 42; // "Empat"
const S7_FILL1 = 96; // "lengket" ends: the fill locks at two fifths
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const FILL0 = S7_FILL0;
  const FILL1 = S7_FILL1;
  // the beam rocks, then settles level on "manusia": a person and the gecko weigh the same
  const tilt = t < 32 ? kf(t, [[0, -14], [9, 8], [17, -4], [25, 1.5], [32, 0]], easeInOut) : 0;
  const human = 1 - clamp((t - FILL0) / 10);
  const merge = easeInOut(clamp((t - FILL0) / 16));
  const ca = Math.cos((tilt * Math.PI) / 180);
  const sa = Math.sin((tilt * Math.PI) / 180);
  const px = 960 + ca * 280;
  const py = 600 + sa * 280;
  const lx = 960 - ca * 280;
  const ly = 600 - sa * 280;
  const gx = lerp(px, 960, merge);
  const gy = lerp(py - 120, 430, merge);
  const gk = lerp(1.6, 5.2, merge);
  const proj = placed(0, 0, 90, flat(gx, gy, gk));
  const sil = diagOutline.map(proj);
  const ys = sil.map((p) => p.y);
  const yTop = Math.min(...ys);
  const yBot = Math.max(...ys);
  const fillP = clamp((t - FILL0 - 12) / (FILL1 - FILL0 - 12));
  const rows = 160;
  const area: number[] = [];
  let tot = 0;
  for (let i = 0; i < rows; i++) {
    const y = yBot - ((i + 0.5) / rows) * (yBot - yTop);
    const xs: number[] = [];
    for (let k = 0; k < sil.length; k++) {
      const a = sil[k];
      const b = sil[(k + 1) % sil.length];
      if ((a.y - y) * (b.y - y) < 0) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    let w = 0;
    for (let k = 0; k + 1 < xs.length; k += 2) w += xs[k + 1] - xs[k];
    tot += w;
    area.push(tot);
  }
  const target = 0.4 * tot * easeInOut(fillP);
  let level = yBot;
  for (let i = 0; i < rows; i++) {
    if (area[i] >= target) {
      level = yBot - ((i + 1) / rows) * (yBot - yTop);
      break;
    }
  }
  const silD = sil.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  const hp = 'M 0 -200 m -30 0 a 30 30 0 1 0 60 0 a 30 30 0 1 0 -60 0 M 0 -170 L 0 -62 M 0 -150 L -40 -88 M 0 -150 L 40 -88 M 0 -62 L -30 0 M 0 -62 L 30 0';
  const drawT = clamp(t / 10);
  const locked = fillP >= 1;
  const flash = locked ? Math.exp(-(t - FILL1) / 4) : 0;
  return (
    <g transform={camT(960, kf(t, [[0, 560], [len, 590]]), kf(t, [[0, 1.12], [60, 1.14], [len, 1.24]], easeInOut))}>
      <rect x={-1500} y={-1500} width={5000} height={5000} fill={SCH.ground} />
      <Schematic t={t} id="sc7" />
      <g opacity={1 - merge * 0.88}>
        <DrawOn d="M 960 770 L 960 600 M 890 770 L 1030 770" t={t} dur={8} width={6} />
        <DrawOn d={`M ${lx} ${ly} L ${px} ${py}`} t={t - 2} dur={8} width={6} />
        <DrawOn d={`M ${lx - 100} ${ly + 54} L ${lx + 100} ${ly + 54} M ${lx} ${ly} L ${lx - 100} ${ly + 54} M ${lx} ${ly} L ${lx + 100} ${ly + 54}`} t={t - 4} dur={8} width={4} color={SCH.dim} />
        <DrawOn d={`M ${px - 100} ${py + 54} L ${px + 100} ${py + 54} M ${px} ${py} L ${px - 100} ${py + 54} M ${px} ${py} L ${px + 100} ${py + 54}`} t={t - 4} dur={8} width={4} color={SCH.dim} />
        <g opacity={human} transform={`translate(${lx} ${ly + 52})`}>
          <DrawOn d={hp} t={t - 6} dur={10} width={6} />
        </g>
      </g>
      <defs>
        <clipPath id="sc7fill">
          <rect x={0} y={level} width={1920} height={2000} />
        </clipPath>
        <clipPath id="sc7sil">
          <path d={silD} />
        </clipPath>
        <pattern id="sc7lam" width={24} height={18} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${-t * 0.6})`}>
          <path d="M 1 15 Q 12 3 23 15" stroke={SCH.live} strokeWidth={3} fill="none" />
        </pattern>
      </defs>
      <g clipPath="url(#sc7sil)">
        <g clipPath="url(#sc7fill)">
          <rect x={0} y={-400} width={1920} height={2000} fill={SCH.live} opacity={0.25 + (locked ? 0.12 * (0.5 + 0.5 * Math.sin(t / 3)) : 0) + flash * 0.4} />
          <rect x={0} y={-400} width={1920} height={2000} fill="url(#sc7lam)" />
        </g>
      </g>
      <g opacity={drawT}>
        <GeckoLines pose={DIAG} proj={proj} id="gl7" color={SCH.line} width={2} />
      </g>
      {fillP > 0 ? <path d={`M ${960 - 380} ${level} L ${960 + 380} ${level}`} stroke={SCH.glow} strokeWidth={3 + flash * 5} strokeDasharray="10 8" strokeDashoffset={-t * 1.5} opacity={fillP < 1 ? 1 : 0.6 + 0.4 * Math.max(flash, 0.5 + 0.5 * Math.sin(t / 3))} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- S8 · "Mustahil." the eye; the grip slips
const S8_SLIP = 20;
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const z = kf(t, [[0, 1.0], [len, 1.06]]);
  const pupil = kf(t, [[0, 0.42], [3, 0.1], [5, 0.1], [10, 0.16], [len, 0.15]], easeOut);
  const drop = t < S8_SLIP ? 0 : 30 * (1 - Math.exp(-(t - S8_SLIP) / 2)) + settle(t - S8_SLIP, 6, 2.4, 3);
  return (
    <g transform={camT(960, 520, z)}>
      <g transform={`translate(0 ${drop})`}>
        <rect x={-1500} y={-1500} width={5000} height={5000} fill="#6E6656" />
        <GeckoEye x={960} y={470} r={300} pupil={pupil} id="e8" catchX={-0.35} kom={1} />
      </g>
      <ellipse cx={760} cy={300} rx={700} ry={600} fill="#FFD7A0" opacity={0.16} style={{ mixBlendMode: 'screen' }} />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#07040C" opacity={0.3} />
      {t >= S8_SLIP - 2
        ? Array.from({ length: 18 }).map((_, i) => {
            const p = (t - (S8_SLIP - 2) - rnd(116, i) * 3) / 12;
            if (p < 0) return null;
            const x0 = 560 + rnd(111, i) * 820;
            const y = -380 + p * p * 1600 + rnd(112, i) * 120;
            const s = 8 + rnd(113, i) * 16;
            return <rect key={i} x={x0} y={y} width={s} height={s * 0.6} fill="#D8D0C2" opacity={0.9} transform={`rotate(${p * 300 * (rnd(115, i) - 0.5)} ${x0} ${y})`} />;
          })
        : null}
    </g>
  );
};

// ---------------------------------------------------------------- S9 · "Jadi dia jatuh." the ceiling gives; BUK
const S9_HIT = 27; // after "jatuh": the body hits the floor, the bulb bursts, the music stops
const holeD = (cx: number, cy: number, p: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = (0.6 + rnd(331, i) * 0.5) * p;
    pts.push(`${(cx + Math.cos(a) * 330 * r).toFixed(1)},${(cy + Math.sin(a) * 26 * r).toFixed(1)}`);
  }
  return pts.join(' ');
};
export const S9: React.FC<ShotProps> = ({ t, len, f }) => {
  const H = S9_HIT;
  const k = SIDE.k * 1.1;
  // it has already let go: the body drops belly-up, slow at first, then fast into the floor right behind Pip
  const p = t < H - 8 ? 0.28 * Math.pow(t / (H - 8), 1.4) : lerp(0.28, 1, easeIn(clamp((t - (H - 8)) / 8)));
  const top = { x: 850, y: SIDE.ceil + 33 * k };
  const bottom = { x: 835, y: SIDE.floor - 6 };
  const hit = t >= H;
  const bounce = hit ? settle(t - H, 0.06, 1.6, 4) : 0;
  const gx = lerp(top.x, bottom.x, clamp(p));
  const gy = lerp(top.y, bottom.y, clamp(p)) - bounce * 30;
  // the bulb: still, knocked hard as the body passes it, then gone
  const knock = t > 6 ? 34 * Math.exp(-(t - 6) / 16) * Math.sin((t - 6) / 3.4) : 0;
  const swing = knock;
  const flail = Math.sin(t / 3.0);
  const sh = hit && t < H + 10 ? { x: Math.sin(t * 2.9) * 24 * (1 - (t - H) / 10), y: Math.cos(t * 3.7) * 17 * (1 - (t - H) / 10) } : { x: 0, y: 0 };
  const scale = (170 * k) / 378;
  const chew = hit ? 0 : Math.sin(f / 3.2) * 1.6;
  const flinch = hit ? settle(t - H, 1, 1.8, 3) : 0;
  const pip = poseAt(0, [{ f: 0, p: { x: 1130, y: SIDE.floor - 140 * scale - Math.max(0, flinch) * 10, scale, yaw: 0.86, facing: 1, look: hit ? 0.3 : 0.7, headTilt: -3 + chew - (hit ? 4 : 0), squash: hit ? -0.03 * Math.max(0, flinch) : 0, armR: { a: hit ? 44 : 38, b: hit ? 100 : 92 }, armL: { a: hit ? 16 : 8, b: -10 } } }]);
  const pipFace = hit ? { expr: 'shock' as const, blink: 0 } : { blink: life(t, 4).blink };
  // the camera starts on the broken ceiling and drops with the body
  const cy = kf(t, [[0, 330], [H - 4, 560]], easeInOut);
  const z = kf(t, [[0, 1.0], [len, 1.04]]);
  return (
    <g transform={camT(960 + sh.x, cy + sh.y, z)}>
      <SideKitchen t={t} id="sk9" swing={swing} bulbOn={hit ? 0 : 1} burst={hit ? 1 : 0}>
        {/* the hole it tore in the ceiling, and the chunks coming down ahead of it */}
        <polygon points={holeD(850, SIDE.ceil + 6, 1)} fill="#0A080C" />
        {Array.from({ length: 14 }).map((_, i) => {
          const q = clamp((t - rnd(341, i) * 6) / (14 + rnd(342, i) * 10));
          const x = 560 + rnd(343, i) * 600 + (rnd(344, i) - 0.5) * q * 160;
          const y = SIDE.ceil + 10 + q * q * 1100;
          const s = 18 + rnd(345, i) * 40;
          return q > 0 && q < 1 ? <polygon key={`c${i}`} points={`${x},${y} ${x + s},${y + s * 0.2} ${x + s * 0.8},${y + s * 0.7} ${x + s * 0.1},${y + s * 0.6}`} fill="#9E9484" stroke="#5E564C" strokeWidth={3} transform={`rotate(${q * 400 * (rnd(346, i) - 0.5)} ${x} ${y})`} /> : null;
        })}
        {Array.from({ length: 22 }).map((_, i) => {
          const d = clamp((t * (0.45 + rnd(121, i) * 0.6)) / len);
          return <rect key={i} x={560 + rnd(122, i) * 600} y={SIDE.ceil + 10 + d * 900} width={6 + rnd(123, i) * 9} height={4 + rnd(124, i) * 5} fill="#9E9484" opacity={0.8 * (1 - d * 0.5)} />;
        })}
        {hit && t < H + 16
          ? Array.from({ length: 14 }).map((_, i) => {
              const q = (t - H) / 16;
              const a = Math.PI + (i / 13) * Math.PI;
              return <circle key={`d${i}`} cx={gx + Math.cos(a) * (200 + q * 300)} cy={SIDE.floor + Math.sin(a) * (10 + q * 80)} r={11 * (1 - q)} fill="#8E8678" opacity={0.6 * (1 - q)} />;
            })
          : null}
        {/* behind him: drawn before Pip, landing a little upstage of his feet */}
        <GeckoSide
          pose={gside({ pupil: 0.12, jaw: hit ? 0 : 0.25, legs: [{ a: 40 + flail * 16, b: -40 }, { a: 18 - flail * 12, b: -30 }, { a: -40 - flail * 12, b: 50 }, { a: -16 + flail * 10, b: 40 }], arch: hit ? 0 : 10, tailCurl: hit ? 6 : -14 + flail * 10 })}
          x={gx}
          y={gy}
          k={k}
          flip={-1}
          face={-1}
          rot={lerp(0, -5, p)}
          id="g9"
          kom={1}
          rim={hit ? 'rimFridge' : 'rimBulbL'}
        />
        <PipWithCookie pose={{ ...pip, ...pipFace }} bite={0.6} />
      </SideKitchen>
      {hit && t < H + 3 ? <Glow x={SIDE.bulbX} y={SIDE.ceil + SIDE.cord} r={320} o={1 - (t - H) / 3} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- S10 · silence, then "Tepat di belakangmu."
const S10_RISE = [10, 30]; // the head rises out of the dark on "Tepat"
const S10_LOOK = 30; // Pip's eyes slide toward it on "belakangmu"
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const z = kf(t, [[0, 3.0], [len, 3.25]], easeInOut);
  const x = 920;
  const y = 650;
  const look = kf(t, [[S10_LOOK, 0.45], [S10_LOOK + 4, -1.8]], easeOut);
  const yaw = kf(t, [[S10_LOOK + 1, 0.45], [S10_LOOK + 6, 0.16]], easeOut);
  const pose = poseAt(0, [{ f: 0, p: { x, y, scale: 1, yaw, look, headTilt: -5, armR: { a: 62, b: 100 }, armL: { a: 14, b: -10 } } }]);
  const rise = kf(t, [[S10_RISE[0], 0], [S10_RISE[1], 1]], easeInOut);
  const hand = toWorld(pose, joints(pose).armR.end);
  // the only thing moving in the silence: a crumb falling from the trembling cookie
  const crumb = clamp((t - 3) / 12);
  const tremble = Math.sin(t * 2.7) * 1.2;
  return (
    <g transform={camT(x - 30, y - 160, z)}>
      <NightDefs />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#07060A" />
      <rect x={1092} y={-200} width={400} height={1400} fill="#B4C6E2" opacity={0.8} />
      <Glow x={1100} y={460} r={460} kind="cool" o={0.6} />
      <g opacity={clamp(rise * 1.6)}>
        <GeckoSide pose={gside({ pupil: lerp(0.5, 0.12, rise), headPitch: 6 })} x={462} y={lerp(540, 455, rise)} k={5.4} face={1} only="head" id="g10" kom={1} dark={lerp(0.96, 0.82, rise)} rim="rimFridgeK" />
      </g>
      <Hero look={HERO} pose={{ ...pose, expr: 'shock', blink: 0 }} rimId="rimFridge" shadow={0} />
      <Cookie x={hand.x + 6 + tremble} y={hand.y + 4} s={0.55} rot={-12} bite={0.6} seed={14} />
      {crumb > 0 && crumb < 1 ? <rect x={hand.x + 10} y={hand.y + 10 + crumb * crumb * 260} width={5} height={4} fill="#C8925A" /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- the dark kitchen from the side (S11, S13)
const DarkSide: React.FC<{ t: number; id: string; children?: React.ReactNode }> = ({ t, id, children }) => (
  <SideKitchen t={t} id={id} swing={0} bulbOn={0} burst={1}>
    <polygon points={holeD(850, SIDE.ceil + 6, 1)} fill="#0A080C" />
    {/* plaster rubble on the floor where it landed */}
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 560 + rnd(351, i) * 600;
      const s = 10 + rnd(352, i) * 26;
      return <polygon key={i} points={`${x},${SIDE.floor} ${x + s},${SIDE.floor - s * 0.15} ${x + s * 0.8},${SIDE.floor - s * 0.5} ${x + s * 0.2},${SIDE.floor - s * 0.45}`} fill="#6E665A" opacity={0.85} />;
    })}
    {children}
  </SideKitchen>
);
const PIP_SIDE_X = 1130;
const pipSide = (k: number, p: Partial<Pose>) => {
  const scale = (170 * k) / 378;
  return poseAt(0, [{ f: 0, p: { x: PIP_SIDE_X, y: SIDE.floor - 140 * scale, scale, yaw: 0.86, facing: 1, look: 0.3, ...p } }]);
};

// ---------------------------------------------------------------- S11 · "Kabar buruknya?" Pip spins round and screams
const G11_ROT = -30;
export const S11: React.FC<ShotProps> = ({ t }) => {
  const k = SIDE.k * 1.1;
  const spin = kf(t, [[0, 0], [5, 1]], easeOut);
  const jolt = settle(t - 5, 1, 1.6, 4);
  const pose = pipSide(k, {
    yaw: lerp(0.86, -0.9, spin),
    facing: spin > 0.5 ? -1 : 1,
    look: lerp(0.3, -0.6, spin),
    tilt: lerp(0, 6, spin) + jolt * 2,
    headTilt: 4,
    armR: { a: lerp(44, 104, spin), b: lerp(100, 52, spin) },
    armL: { a: lerp(16, 104, spin), b: lerp(-10, 52, spin) },
    legL: { a: lerp(0, -12, spin), b: 0 },
    legR: { a: lerp(0, 10, spin), b: 0 },
    squash: -0.07 * spin - 0.04 * Math.max(0, jolt),
  });
  const scream = t < 4 ? 0 : clamp((t - 4) / 2) * (0.85 + 0.15 * Math.sin(t * 2.3));
  // the cookie flies off on the scream
  const cq = clamp((t - 4) / 20);
  const c0 = toWorld(pose, joints(pose).armR.end);
  const cookie = t < 4 ? c0 : { x: 1150 + cq * 260, y: 600 - Math.sin(cq * Math.PI) * 260 + cq * cq * 300 };
  // the giant, standing now, its head right behind where Pip was looking away
  const gk = k * 1.05;
  // reared up on its hind legs (the near hind foot pinned to the floor from the rig's own foot position), front claws
  // up and out in fright, like Pip's hands
  const claws = Math.sin(t / 2.2) * 6;
  const g11 = gside({ pupil: 0.14, headPitch: 22, jaw: 0, arch: 8, legs: [{ a: 70 + claws, b: 46 }, { a: 58 - claws, b: 52 }, { a: 4, b: 26 }, { a: 12, b: 20 }], tailCurl: 14 });
  const ff = sideFootLocal(g11, 2);
  const rr = (G11_ROT * Math.PI) / 180;
  const g11y = SIDE.floor - 4 - (ff.x * Math.sin(rr) + ff.y * Math.cos(rr)) * gk;
  const sh = t >= 5 && t < 14 ? { x: Math.sin(t * 3.1) * 10 * (1 - (t - 5) / 9), y: Math.cos(t * 3.9) * 7 * (1 - (t - 5) / 9) } : { x: 0, y: 0 };
  return (
    <g transform={camT(1010 + sh.x, 470 + sh.y, kf(t, [[0, 1.55], [30, 1.65]]))}>
      <DarkSide t={t + 40} id="sk11">
        <GeckoSide pose={g11} x={770} y={g11y} k={gk} face={1} rot={G11_ROT} id="g11" kom={1} dark={0.35} rim="rimFridgeK" />
        <Hero look={HERO} pose={{ ...pose, expr: spin > 0.4 ? 'shock' : 'neutral', blink: 0 }} rimId="rimFridge" shadow={0.6} />
        {scream > 0 ? <Scream pose={pose} open={scream} /> : null}
        <Cookie x={cookie.x} y={cookie.y} s={0.5 * pose.scale} rot={-12 + cq * 500} bite={0.6} seed={3} />
        {spin > 0.6 && t < 22
          ? [0, 1, 2].map((i) => {
              const head = toWorld(pose, { x: 0, y: -175 });
              const a = -2.4 + i * 0.4;
              const r0 = 70 + ((t - 5) % 6) * 6;
              return <path key={i} d={`M ${head.x + Math.cos(a) * r0} ${head.y + Math.sin(a) * r0} L ${head.x + Math.cos(a) * (r0 + 36)} ${head.y + Math.sin(a) * (r0 + 36)}`} stroke="#E8EEFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />;
            })
          : null}
      </DarkSide>
    </g>
  );
};

// ---------------------------------------------------------------- S12 · "Dia kaget." the gecko startles
const S12_JERK = 4;
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const j = t < S12_JERK ? 0 : 1 - Math.exp(-(t - S12_JERK) / 1.6);
  const back = j * 70 + (t >= S12_JERK ? settle(t - S12_JERK, 10, 2.2, 3) : 0);
  // the front claws jerk up with the head (the same fright as S11), clear of the caption
  const pose = gside({ pupil: lerp(0.12, 0.95, j), headPitch: 6 + j * 16, jaw: j * 0.7, throat: j, legs: [{ a: lerp(66, 52, j), b: lerp(24, 64, j) }, { a: lerp(58, 44, j), b: lerp(30, 70, j) }, { a: -20, b: 40 }, { a: -14, b: 30 }] });
  return (
    <g transform={camT(980, 520, kf(t, [[0, 2.5], [len, 2.62]]))}>
      <NightDefs />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#08070C" />
      <rect x={1150} y={-200} width={400} height={1400} fill="#B4C6E2" opacity={0.55} />
      <Glow x={1180} y={460} r={420} kind="cool" o={0.5} />
      <GeckoSide pose={pose} x={760 - back} y={540} k={5.2} face={1} id="g12" kom={1} dark={0.3} rim="rimFridgeK" />
    </g>
  );
};

// ---------------------------------------------------------------- S13 · "Ekornya lepas." it scrabbles, the tail parts, it bolts
const S13_SNAP = 22; // just after "lepas": the tail parts; the body is gone a few frames later
const S13_RUN = (t: number) => kf(t, [[0, 0], [S13_SNAP, 0.04], [S13_SNAP + 2, 0.16], [30, 1]]);
export const S13: React.FC<ShotProps> = ({ t }) => {
  const k = SIDE.k * 1.1;
  const X0 = 720;
  const gx = lerp(X0, -420, S13_RUN(t));
  // legs scrabbling on the tiles, going nowhere at first, then gone
  const ph = t / 1.2;
  const st = Math.sin(ph);
  const snapped = t >= S13_SNAP;
  const legs: [{ a: number; b: number }, { a: number; b: number }, { a: number; b: number }, { a: number; b: number }] = [
    { a: 30 + st * 34, b: -50 },
    { a: 30 - st * 34, b: -50 },
    { a: -30 - st * 34, b: 55 },
    { a: -30 + st * 34, b: 55 },
  ];
  // where the tail parted: the vent, 44 cm behind the trunk's middle (face -1: to the right); it stays there
  const base = { x: lerp(X0, -420, S13_RUN(S13_SNAP)) + 44 * k, y: SIDE.floor - 8 };
  const scale = (170 * k) / 378;
  const hop = snapped ? settle(t - S13_SNAP, 1, 1.6, 3) : 0;
  const pose = poseAt(0, [{ f: 0, p: { x: PIP_SIDE_X + 30, y: SIDE.floor - 140 * scale - Math.max(0, hop) * 24, scale, yaw: -0.86, facing: -1, look: -0.4, armR: { a: 104, b: 52 }, armL: { a: 104, b: 52 }, tilt: -6, legL: { a: snapped ? -14 : 0, b: snapped ? 20 : 0 } } }]);
  return (
    <g transform={camT(800, 600, kf(t, [[0, 1.0], [30, 1.05]]))}>
      <DarkSide t={t + 80} id="sk13">
        {/* the fridge's cold light spilling across the floor, so the tail reads against the dark tiles */}
        <ellipse cx={base.x + 170} cy={SIDE.floor + 4} rx={340} ry={34} fill="#B4C6E2" opacity={0.32} />
        {snapped ? <DroppedTail x={base.x} y={base.y} k={k} rot={2} sy={0.3} w={1} ph={(t - S13_SNAP) / 1.5} id="dt13" kom={1} /> : null}
        <GeckoSide
          pose={gside({ pupil: 0.85, headPitch: 6, legs, tailLen: snapped ? 0.06 : 1, waveAmp: snapped ? 0 : 10, wave: t / 1.6, tailCurl: snapped ? 0 : -3 })}
          x={gx}
          y={SIDE.floor - 24 * k - Math.abs(st) * 5}
          k={k}
          face={-1}
          id="g13"
          kom={1}
          dark={0.3}
          rim="rimFridgeK"
        />
        <Hero look={HERO} pose={{ ...pose, expr: 'shock', blink: 0 }} rimId="rimFridge" shadow={0.6} />
        {snapped && t < S13_SNAP + 10
          ? Array.from({ length: 8 }).map((_, i) => {
              const q = (t - S13_SNAP) / 10;
              const a = -Math.PI * (0.08 + i * 0.12);
              return <path key={i} d={`M ${base.x + Math.cos(a) * (34 + q * 60)} ${base.y - 20 + Math.sin(a) * (34 + q * 60)} l ${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke="#FFF6D8" strokeWidth={7} strokeLinecap="round" opacity={1 - q * q} />;
            })
          : null}
      </DarkSide>
    </g>
  );
};

// ---------------------------------------------------------------- S14 · "Panjangnya semeter lebih. Dan masih gerak." top-down
const TILE = 200; // a 30 cm floor tile: the yardstick (6.67 world units per cm)
const Tiles: React.FC<{ x0: number; y0: number }> = ({ x0, y0 }) => (
  <g>
    <rect x={-1500} y={-1500} width={5000} height={5000} fill="#3E3A44" />
    {Array.from({ length: 10 }).map((_, i) =>
      Array.from({ length: 12 }).map((__, j) => (
        <rect key={`${i}-${j}`} x={x0 + i * TILE + 3} y={y0 + j * TILE + 3} width={TILE - 6} height={TILE - 6} fill={(i + j) % 2 ? '#56515C' : '#4E4954'} />
      )),
    )}
    {Array.from({ length: 60 }).map((_, i) => (
      <circle key={i} cx={x0 + rnd(91, i) * TILE * 10} cy={y0 + rnd(92, i) * TILE * 12} r={1.5 + rnd(93, i) * 2} fill="#35313A" opacity={0.6} />
    ))}
  </g>
);
/** Pip's sneaker from above: toe toward +y. */
const Sneaker: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={30} ry={52} fill="#000" opacity={0.3} />
    <path d="M -26 -40 Q -30 20 -18 46 Q 0 60 18 46 Q 30 20 26 -40 Z" fill="#2FB3A0" />
    <path d="M -22 -38 Q -25 16 -14 40 Q 0 52 14 40 Q 25 16 22 -38 Z" fill="#1E2236" />
    {[-14, -2, 10].map((d) => (
      <path key={d} d={`M -10 ${d} L 10 ${d + 6} M 10 ${d} L -10 ${d + 6}`} stroke="#E8E4DA" strokeWidth={3} />
    ))}
    <rect x={-24} y={-90} width={48} height={56} rx={10} fill="#2A2E44" />
  </g>
);
export const S14: React.FC<ShotProps> = ({ t, len, f }) => {
  // the tail across four and a half tiles (130 cm), still wriggling hard; Pip's sneakers at the top hop back
  const hop = kf(t, [[2, 0], [7, 1], [12, 0.9]], easeOut);
  const w = 0.75 + 0.25 * Math.sin(t / 9);
  const ph = t / 2.0;
  const cx = 960 + Math.sin(t / 13) * 6;
  const cy = kf(t, [[0, 720], [len, 705]]) + Math.cos(t / 11) * 5;
  void f;
  return (
    <g transform={camT(cx, cy, kf(t, [[0, 1.02], [len, 1.08]]))}>
      <Tiles x0={760 - TILE * 4} y0={-200} />
      <rect x={-1500} y={-1500} width={5000} height={5000} fill="#07040C" opacity={0.36} />
      {/* the fridge's cold light from the right */}
      <rect x={1180} y={-600} width={600} height={2400} fill="#B4C6E2" opacity={0.08} style={{ mixBlendMode: 'screen' }} />
      <DroppedTail x={900} y={110} k={6.67} rot={84} w={w} ph={ph} id="dt14" kom={1} />
      {[0, 1].map((i) => (
        <Sneaker key={i} x={880 + i * 150 - hop * 10 * (i ? -1 : 1)} y={-70 - hop * 190 - i * 24} s={1.6} rot={180 + (i ? -8 : 8)} />
      ))}
      {/* the slap: tile dust kicked up where the tip hits */}
      {[[36, 0], [67, 1]].map(([a, j]) => {
        const q = (t - a) / 10;
        return q > 0 && q < 1
          ? Array.from({ length: 7 }).map((_, i) => {
              const ang = (i / 7) * Math.PI * 2;
              return <circle key={`${j}-${i}`} cx={990 + Math.cos(ang) * (30 + q * 70)} cy={880 + Math.sin(ang) * (12 + q * 30)} r={6 * (1 - q)} fill="#CFC3AE" opacity={0.5 * (1 - q)} />;
            })
          : null;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- S15 · "Untung cicak di rumahmu kecil… kan?" the loop
const S15_TURN = 46; // just before "kan?": the little cicak turns its head to us
const S15_BACK = 55; // then, on "kan?", the pull back to the hook's framing (11 frames)
export const S15: React.FC<ShotProps> = ({ t, len, f }) => {
  const R = HOOK_R();
  const pp = pipFridgePose(R, f);
  const pipAt = toWorld(pp, { x: 0, y: -150 });
  const g = ceilGecko(R, SMALL)({ x: -20, y: 0 });
  // the camera cranes up from Pip at the fridge to the ceiling, and settles close on an ordinary little cicak
  const u = kf(t, [[0, 0], [40, 1]], easeInOut);
  const cx1 = lerp(pipAt.x - 40, g.x, u);
  const cy1 = lerp(pipAt.y + 60, g.y + 24, u);
  const z1 = lerp(2.2, 6.2, u) * kf(t, [[40, 1], [S15_BACK, 1.08]]);
  // after "kan?" a fast pull back to exactly the hook's framing and light, so the cut to frame 0 only swaps the little
  // cicak for the giant in the same spot: the loop's seam is a match cut
  const back = kf(t, [[S15_BACK, 0], [len - 1, 1]], easeInOut);
  const cx = lerp(cx1, HOOK.cx, back);
  const cy = lerp(cy1, HOOK.cy + 2, back);
  const z = Math.exp(lerp(Math.log(z1), Math.log(HOOK.z), back));
  const head = kf(t, [[S15_TURN, -8], [S15_TURN + 6, 30], [S15_TURN + 9, 25]], easeOut);
  const gp = ceilPose(f, { head, bend: 2, tail: -24 + Math.sin(t / 11) * 3 });
  return (
    <g transform={camT(cx, cy, z)}>
      <NightKitchen
        R={R}
        t={t + 600 - len}
        id="k15"
        veil={0.6}
        ceiling={<GeckoPlan pose={gp} proj={ceilGecko(R, SMALL)} id="g15" pupil={0.35} kom={0} shadow={{ dx: 0, dy: 3, o: 0.5 }} />}
        mid={<PipWithCookie pose={{ ...pp, blink: life(t, 5).blink }} bite={0.25} />}
      />
    </g>
  );
};

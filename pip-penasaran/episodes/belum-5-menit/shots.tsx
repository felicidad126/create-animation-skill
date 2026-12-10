import React from 'react';
import {
  Hero, LOOKS, poseAt, faceAt, kf, easeOut, easeIn, easeInOut, backOut, camT, Kitchen, KitchenIsland, KITCHEN, stand,
  Foreground, ShotProps, joints, toWorld, clamp, lerp, rnd, settle,
} from '../../engine';

// "Benarkah belum 5 menit itu aman?" (9:16). Pip and his sister in the kitchen. The film's own device is "lab mode":
// the kitchen lights drop to a cold dark and the test bacteria show as lime specks. The specks are a drawing
// convention for what the researchers measured, not a tool anyone in the scene holds (no UV torch), so the film
// doesn't suggest bacteria can be seen that way. Token: the sister's fingers (five, then one, then counting up, then
// two pinching a sweet). Pip's hand always enters from the left, hers from the right. Every shot is a pure function
// of its own clock t.

const HERO = LOOKS.pipHood;
const SIS = LOOKS.sis;
const INK = '#14121C';
const SKIN = '#F6EFE3';
const SKIN_SH = '#E2D3BE';
const HOOD = '#2E2B3D';
const HOOD_SH = '#24212F';
const TEAL = '#3A3446'; // her arm colour in the rig (navy); the name stays for the props below
const TEAL_SH = '#2C2734';
const SPECK = '#C8FF6E';
const LAB = '#0A0B24';
const FLOOR = '#3A3640';
const FLOOR_LINE = '#28252D';
const CAB = '#4F5F5A';
const CAB_DK = '#3E4B47';
const WARM = '#FFB46A';

// Where the two stand behind the island (room shots), and the floor's test patch in front of it.
const PIP_AT = stand(KITCHEN, 0.42, 0.4);
const SIS_AT = stand(KITCHEN, 0.57, 0.4);
const PATCH: [number, number][] = [[0.42, 0.63], [0.58, 0.63], [0.58, 0.71], [0.42, 0.71]];

const life = (t: number, seed: number) => ({
  y: Math.sin((t + seed) / 9) * 3,
  blink: (t + seed * 7) % 70 < 3 ? 1 : 0,
});

// ------------------------------------------------------------------------------------------------ props

/** Points inside the slice's flesh (local coords, apex up), for specks. */
const fleshPt = (seed: number, i: number) => {
  const v = Math.sqrt(rnd(seed, i)); // 0 at the apex, 1 at the rind
  const u = rnd(seed + 1, i) * 2 - 1;
  return { x: u * 92 * v, y: -132 + v * 118 + Math.abs(u) * 4 };
};

/**
 * A wedge of watermelon seen face-on (apex up, rind along the bottom). Origin: the middle of the rind. `sq` squashes
 * it vertically for a slice lying flat seen from above; `th` draws its thickness under the face. `specks` 0..1 covers
 * the visible face with lab-mode specks.
 */
const Slice: React.FC<{ x: number; y: number; s?: number; rot?: number; sq?: number; th?: number; specks?: number; seed?: number; wet?: number; tw?: number }> = ({
  x, y, s = 1, rot = 0, sq = 1, th = 0, specks = 0, seed = 5, wet = 1, tw = 0,
}) => {
  const outer = 'M -128 -6 L 0 -162 L 128 -6 Q 0 78 -128 -6 Z';
  const rind = 'M -114 -8 L 0 -148 L 114 -8 Q 0 62 -114 -8 Z';
  const flesh = 'M -100 -12 L 0 -136 L 100 -12 Q 0 44 -100 -12 Z';
  const n = Math.round(clamp(specks, 0, 1) * 46);
  const cid = `fl${seed}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * sq}) rotate(${rot})`}>
      <defs>
        <clipPath id={cid}>
          <path d={flesh} />
        </clipPath>
      </defs>
      {th > 0 ? <path d={outer} fill="#1C3A22" transform={`translate(0 ${th})`} /> : null}
      <path d={outer} fill="#2F6B3A" />
      <path d="M -128 -6 Q 0 78 128 -6" stroke="#4F8A4E" strokeWidth={5} fill="none" opacity={0.7} />
      <path d={rind} fill="#D3E8B4" />
      <path d={flesh} fill="#E4485A" />
      <g clipPath={`url(#${cid})`}>
        <path d="M -100 -12 Q 0 44 100 -12 L 100 30 L -100 30 Z" fill="#C9354A" transform="translate(0 -26)" opacity={0.55} />
        <path d="M -40 -110 L -96 -14" stroke="#FFFFFF" strokeWidth={9} opacity={0.3 * wet} strokeLinecap="round" />
        {[[-38, -52], [22, -70], [-8, -98], [46, -36], [-62, -30], [6, -40]].map(([sx, sy], i) => (
          <ellipse key={i} cx={sx} cy={sy} rx={5} ry={8} fill="#1E1418" transform={`rotate(${sx * 0.4} ${sx} ${sy})`} />
        ))}
        {Array.from({ length: n }).map((_, i) => {
          const p = fleshPt(seed + 11, i);
          const r = (3 + rnd(seed + 13, i) * 4) * (1 + 0.3 * Math.sin(tw * 0.35 + i * 2.1));
          return (
            <g key={`s${i}`}>
              <circle cx={p.x} cy={p.y} r={r * 2.6} fill={SPECK} opacity={0.18} />
              <circle cx={p.x} cy={p.y} r={r} fill={SPECK} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** A red gummy bear seen from above, translucent, with a dark-red outline. Origin: its middle; the head is at -y. */
const Gummy: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke="#7A1022" strokeWidth={3.5} strokeLinejoin="round">
    {/* ears, arms and feet under the body */}
    {[[-13, -34], [13, -34]].map(([ex, ey], i) => <circle key={`e${i}`} cx={ex} cy={ey} r={6} fill="#C8283E" />)}
    {[[-21, -4], [21, -4], [-15, 25], [15, 25]].map(([lx, ly], i) => <ellipse key={`l${i}`} cx={lx} cy={ly} rx={8} ry={7} fill="#C8283E" />)}
    <ellipse cx={0} cy={8} rx={18} ry={21} fill="#D8324A" />
    <circle cx={0} cy={-22} r={14} fill="#D8324A" />
    <g stroke="none">
      <ellipse cx={-7} cy={2} rx={5} ry={10} fill="#FFFFFF" opacity={0.35} />
      <circle cx={-5} cy={-26} r={4} fill="#FFFFFF" opacity={0.4} />
      <ellipse cx={6} cy={14} rx={8} ry={11} fill="#A8213A" opacity={0.5} />
    </g>
  </g>
);

/**
 * A hand held up, palm to camera, counting: `n` fingers up (index first, thumb last), the rest folded. Origin: the
 * wrist. Drawn at insert scale with the cast's ink line; `sleeve` is the cuff colour.
 */
const CountHand: React.FC<{ x: number; y: number; s?: number; rot?: number; n: number; sleeve?: string | null; sleeveSh?: string; flip?: boolean }> = ({
  x, y, s = 1, rot = 0, n, sleeve = TEAL, sleeveSh = TEAL_SH, flip = false,
}) => {
  const fingers = [-27, -9, 9, 27];
  const lens = [50, 56, 52, 42];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
      {sleeve ? (
        <g>
          <path d="M -34 0 L -40 120 L 40 120 L 34 0 Z" fill={sleeve} />
          <path d="M 8 0 L 34 0 L 40 120 L 14 120 Z" fill={sleeveSh} stroke="none" />
          <rect x={-42} y={-12} width={84} height={22} rx={8} fill={sleeveSh} />
          <rect x={-42} y={-10} width={84} height={24} rx={10} fill="#F28C6A" />
        </g>
      ) : null}
      {/* the thumb grows out of the palm's lower left (her right hand, palm out); the palm, drawn after, covers its root */}
      {n >= 5 ? (
        <rect x={-54} y={-80} width={24} height={64} rx={12} fill={SKIN} transform="rotate(-24 -36 -20)" />
      ) : (
        <rect x={-50} y={-50} width={22} height={40} rx={11} fill={SKIN} transform="rotate(48 -36 -24)" />
      )}
      {fingers.map((fx, i) => {
        const up = i < n;
        const L = up ? lens[i] : 12;
        return <rect key={i} x={fx - 9} y={-64 - L} width={18} height={L + 20} rx={9} fill={up ? SKIN : SKIN_SH} transform={up ? `rotate(${(i - 1.5) * 9} ${fx} -60)` : undefined} />;
      })}
      <rect x={-40} y={-74} width={80} height={80} rx={24} fill={SKIN} />
      {/* the folded fingers' knuckles over the palm */}
      {fingers.map((fx, i) => (i < n ? null : <path key={`k${i}`} d={`M ${fx - 8} -66 Q ${fx} -56 ${fx + 8} -66`} fill="none" strokeWidth={4} />))}
      <path d="M -24 -18 Q 0 -8 22 -20" fill="none" stroke={SKIN_SH} strokeWidth={5} />
    </g>
  );
};

/** Pip's hand coming in from the left: a hoodie sleeve along a path and a mitten with a thumb. */
const PipArm: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; w?: number; grip?: number }> = ({ from, to, w = 120, grip = 0 }) => {
  const ang = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 20 };
  const d = `M ${from.x} ${from.y} Q ${mid.x} ${mid.y} ${to.x} ${to.y}`;
  const r = w * 0.4;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={w + 12} fill="none" strokeLinecap="round" />
      <path d={d} stroke={HOOD} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={d} stroke={HOOD_SH} strokeWidth={w * 0.35} fill="none" strokeLinecap="round" transform="translate(0 18)" />
      <g transform={`translate(${to.x} ${to.y}) rotate(${ang})`} stroke={INK} strokeWidth={6}>
        <rect x={-w * 0.1} y={-w * 0.5} width={w * 0.3} height={w} rx={w * 0.12} fill={HOOD_SH} />
        <ellipse cx={r * 1.1} cy={0} rx={r * 1.05 - grip * 6} ry={r * 0.95} fill={SKIN} />
        <ellipse cx={r * 0.9} cy={-r * (0.95 - grip * 0.35)} rx={r * 0.34} ry={r * 0.5} fill={SKIN} transform={`rotate(-30 ${r * 0.9} ${-r * 0.9})`} />
      </g>
    </g>
  );
};

/** The sister's hand from the right, pinching something between thumb and index (origin: the fingertips). */
const PinchHand: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number }> = ({ x, y, s = 1, rot = 0, open = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M 60 -150 L 260 -330 L 330 -250 L 120 -70 Z" fill={TEAL} />
    <path d="M 100 -100 L 300 -280 L 330 -250 L 120 -70 Z" fill={TEAL_SH} stroke="none" />
    <path d="M 88 -156 L 146 -100" stroke="#F28C6A" strokeWidth={34} strokeLinecap="round" />
    <ellipse cx={70} cy={-100} rx={64} ry={54} fill={SKIN} />
    <path d="M 22 -126 Q -4 -110 -6 -18 L 14 -16 Q 22 -88 44 -110 Z" fill={SKIN} transform={`rotate(${open * 16} 30 -110)`} />
    <path d="M 40 -64 Q 20 -40 8 -14 L 26 -8 Q 40 -34 62 -52 Z" fill={SKIN_SH} transform={`rotate(${-open * 22} 52 -58)`} />
  </g>
);

/** Floor tiles seen from low, receding to a horizon at `hy` (frame coordinates), lit by a warm pool at (px, py). */
const FloorLow: React.FC<{ hy: number; px?: number; py?: number; pool?: number; id: string }> = ({ hy, px = 960, py = 900, pool = 1, id }) => {
  const rows: number[] = [];
  for (let k = 0; k < 14; k++) rows.push(hy + 1600 * Math.pow(k / 13, 2.2));
  return (
    <g>
      <defs>
        <radialGradient id={`${id}pool`}>
          <stop offset="0%" stopColor={WARM} stopOpacity={0.32} />
          <stop offset="100%" stopColor={WARM} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={hy} width={2400} height={2000} fill={FLOOR} />
      {rows.map((y, i) => (
        <path key={`r${i}`} d={`M -200 ${y} L 2200 ${y}`} stroke={FLOOR_LINE} strokeWidth={2 + i * 0.5} />
      ))}
      {Array.from({ length: 31 }).map((_, i) => {
        const x = 960 + (i - 15) * 60;
        return <path key={`c${i}`} d={`M ${x} ${hy} L ${960 + (x - 960) * 9} ${hy + 1600}`} stroke={FLOOR_LINE} strokeWidth={3} />;
      })}
      <ellipse cx={px} cy={py} rx={700 * pool} ry={260 * pool} fill={`url(#${id}pool)`} />
    </g>
  );
};

/** Floor tiles from straight above (frame coordinates), with a warm pool. */
const FloorTop: React.FC<{ id: string; ox?: number; oy?: number; tile?: number }> = ({ id, ox = 0, oy = 0, tile = 230 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}pool`}>
        <stop offset="0%" stopColor={WARM} stopOpacity={0.28} />
        <stop offset="100%" stopColor={WARM} stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-200} y={-600} width={2400} height={2400} fill={FLOOR} />
    {Array.from({ length: 14 }).map((_, i) => (
      <g key={i}>
        <path d={`M ${-200 + ((i * tile + ox) % (tile * 14))} -600 l 0 2400`} stroke={FLOOR_LINE} strokeWidth={6} />
        <path d={`M -200 ${-600 + ((i * tile + oy) % (tile * 14))} l 2400 0`} stroke={FLOOR_LINE} strokeWidth={6} />
      </g>
    ))}
    <ellipse cx={980} cy={520} rx={760} ry={820} fill={`url(#${id}pool)`} />
  </g>
);

/** Lime specks scattered over a region of floor (frame coordinates), each with a soft halo; `k` fades them in. */
const FloorSpecks: React.FC<{ x0: number; x1: number; y0: number; y1: number; n: number; seed: number; k?: number; r?: number; t?: number }> = ({ x0, x1, y0, y1, n, seed, k = 1, r = 5, t = 0 }) => (
  <g opacity={k}>
    {Array.from({ length: n }).map((_, i) => {
      const x = lerp(x0, x1, rnd(seed, i));
      const y = lerp(y0, y1, rnd(seed + 1, i));
      const rr = r * (0.6 + rnd(seed + 2, i) * 0.8) * (0.55 + 0.45 * ((y - y0) / Math.max(1, y1 - y0))) * (1 + 0.35 * Math.sin(t * 0.3 + i * 1.7));
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={rr * 3} fill={SPECK} opacity={0.14} />
          <circle cx={x} cy={y} r={rr} fill={SPECK} />
        </g>
      );
    })}
  </g>
);

/** Lab mode: the kitchen's own light drained to a cold dark, drawn over the set (glowing things go on top). */
const LabDark: React.FC<{ k: number }> = ({ k }) =>
  k > 0 ? (
    <g>
      <rect x={-1500} y={-1500} width={5000} height={4500} fill={LAB} opacity={0.74 * k} />
      <rect x={-1500} y={-1500} width={5000} height={4500} fill="#3A4AA8" opacity={0.16 * k} style={{ mixBlendMode: 'screen' }} />
    </g>
  ) : null;

/** The island's front seen close and low, filling the top of an insert: worktop lip at `y`, doors below, kick plate. */
const IslandFrontLow: React.FC<{ y: number; floorY: number }> = ({ y, floorY }) => (
  <g>
    <rect x={-200} y={-800} width={2400} height={y + 800} fill="#2A262E" />
    <rect x={-200} y={y - 70} width={2400} height={70} fill="#B9AE9C" />
    <rect x={-200} y={y} width={2400} height={34} fill="#8E8474" />
    <rect x={-200} y={y} width={2400} height={4} fill={WARM} opacity={0.6} />
    <rect x={-200} y={y + 34} width={2400} height={floorY - y - 70} fill={CAB} />
    <rect x={-200} y={y + 34} width={2400} height={60} fill="#000" opacity={0.25} />
    {[380, 720, 1060, 1400].map((dx) => (
      <g key={dx}>
        <rect x={dx - 150} y={y + 60} width={300} height={floorY - y - 120} rx={6} fill="none" stroke={CAB_DK} strokeWidth={6} />
        <rect x={dx + 110} y={y + 90} width={12} height={70} rx={6} fill="#C9B48A" />
      </g>
    ))}
    <rect x={-200} y={floorY - 36} width={2400} height={36} fill="#1E1A22" />
  </g>
);

// ------------------------------------------------------------------------------------------------ shots

// S1 "Semangkamu jatuh ke lantai.": low and close at the island's foot. The slice is already over the lip at frame 0
// and teeters (the anticipation), goes on "jatuh", and slaps flat on the tiles in the pause after "lantai" (frame
// 52), so the slap answers the word instead of covering it; juice jumps.
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const LAND = 52;
  const teeter = t < 20 ? Math.sin(t / 2.6) * 7 * (1 - t / 20) : 0;
  const tip = kf(t, [[0, 0], [6, 0.3], [20, 1]], easeIn);
  const fall = kf(t, [[20, 0], [LAND, 1]], easeIn);
  const landed = t >= LAND;
  const sx = landed ? 1000 : lerp(790 + tip * 120, 1000, fall);
  const sy = landed ? 790 : lerp(-110, 790, fall);
  const rot = landed ? 18 : lerp(-8 + tip * 24 + teeter, 18, fall);
  const sq = landed ? 0.3 + settle(t - LAND, 0.06) : lerp(1, 0.34, fall * fall);
  const sp = 1.5 * (landed ? 1 + Math.max(0, 1 - (t - LAND) / 4) * 0.18 : 1);
  const drops = clamp((t - LAND) / 8, 0, 1);
  return (
    <g transform={camT(960, t < 20 ? lerp(170, 190, t / 20) : kf(t, [[20, 190], [LAND, 590], [len, 610]], easeIn), kf(t, [[0, 1.25], [len, 1.3]]))}>
      <FloorLow hy={560} id="f1" py={820} />
      <IslandFrontLow y={-120} floorY={560} />
      {landed ? <ellipse cx={1010} cy={806} rx={150 * sp} ry={34} fill="#000" opacity={0.4} /> : null}
      <Slice x={sx} y={sy} s={sp} rot={rot} sq={sq} th={landed ? 16 : 0} seed={7} />
      {landed && drops < 1
        ? [[-140, -1], [150, 1], [-60, -0.4], [90, 0.5]].map(([dx, dir], i) => (
            <ellipse key={i} cx={1000 + dx * (0.6 + drops)} cy={770 - Math.sin(drops * Math.PI) * (110 + i * 24)} rx={9} ry={12} fill="#E4485A" opacity={1 - drops * 0.6} transform={`rotate(${dir * 30} ${1000 + dx} 740)`} />
          ))
        : null}
      <Foreground blur={10}>
        <path d="M 300 1500 Q 420 1180 640 1120 L 640 1500 Z" fill="#141018" />
      </Foreground>
    </g>
  );
};

// S2 "Kamu pungut.": from straight above, Pip's hand drops in from the left and snatches the slice off the tiles.
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const GRAB = 9;
  const reach = kf(t, [[0, 0], [GRAB, 1]], easeOut);
  const lift = kf(t, [[GRAB + 3, 0], [len, 1]], easeIn);
  const hand = { x: lerp(420, 860, reach) - lift * 140, y: lerp(260, 540, reach) - lift * 380 };
  const held = t >= GRAB + 2;
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.0], [len, 1.04]]))}>
      <FloorTop id="f2" ox={40} oy={70} />
      {!held ? <ellipse cx={995} cy={690} rx={230} ry={160} fill="#000" opacity={0.35} /> : <ellipse cx={995} cy={690} rx={230 * (1 - lift)} ry={160 * (1 - lift)} fill="#000" opacity={0.25 * (1 - lift)} />}
      {/* a smear of juice where it landed */}
      <ellipse cx={985} cy={670} rx={170} ry={110} fill="#E4485A" opacity={0.18} />
      <Slice x={held ? hand.x + 130 : 990} y={held ? hand.y + 170 : 710} s={held ? 1.5 + lift * 0.3 : 1.5} rot={held ? 30 - lift * 20 : 30} seed={7} />
      <PipArm from={{ x: 260, y: 20 }} to={hand} w={170} grip={held ? 1 : 0} />
    </g>
  );
};

// S3 "Belum lima menit, kan?": the two behind the island. Pip holds the slice up, quite pleased; his sister holds up
// five fingers and nods.
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const pip = poseAt(t, [
    { f: 0, p: { x: PIP_AT.x, y: PIP_AT.y, scale: PIP_AT.scale, yaw: 0.35, look: 0.5, armR: { a: 132, b: 30 }, armL: { a: 14, b: -8 } } },
    { f: 6, p: { armR: { a: 150, b: 16 } }, ease: easeOut },
    { f: 30, p: { yaw: 0.4, look: 0.8, headTilt: 4 } },
  ]);
  const sisPose = poseAt(t, [
    { f: 0, p: { x: SIS_AT.x, y: SIS_AT.y, scale: SIS_AT.scale * 0.74, yaw: -0.4, look: -0.6, armL: { a: 24, b: -8 }, armR: { a: 12, b: -6 } } },
    { f: 4, p: { armL: { a: 14, b: -14 } } },
    { f: 12, p: { armL: { a: 128, b: 40 } }, ease: easeOut },
    { f: 15, p: { armL: { a: 124, b: 38 } } },
  ]);
  const nod = Math.sin(clamp((t - 18) / 16, 0, 1) * Math.PI * 2) * 6;
  const hand = toWorld(pip, joints(pip).armR.end);
  const sh = toWorld(sisPose, joints(sisPose).armL.end);
  const handRot = sisPose.armL.a + sisPose.armL.b - 180 + (sisPose.tilt || 0);
  const l = life(t, 5);
  const showFive = t >= 10;
  return (
    <g transform={camT(938, 610, kf(t, [[0, 2.22], [len, 2.32]]))}>
      <Kitchen t={t + 60} id="k3" />
      <Slice x={hand.x + 2} y={hand.y + l.y + 6} s={0.34} rot={-12} seed={7} />
      <Hero look={HERO} pose={{ ...pip, y: pip.y + l.y, ...faceAt(t, [[0, 'happy'], [26, 'smug']]) }} shadow={0} rimId="rimR" />
      <Hero look={SIS} pose={{ ...sisPose, headTilt: nod, ...faceAt(t, [[0, 'neutral'], [14, 'happy']]) }} shadow={0} rimId="rimR" />
      {showFive ? <CountHand x={sh.x} y={sh.y} s={0.42} rot={handRot} n={5} sleeve={null} flip /> : null}
      <KitchenIsland />
      <Foreground blur={10}>
        <path d="M 1120 1200 Q 1150 930 1260 880 L 1400 880 L 1400 1200 Z" fill="#120E16" />
      </Foreground>
    </g>
  );
};

/** The kitchen floor patch, in room coordinates, as a polygon and its bounds. */
const patchPoly = () => KITCHEN.Q(PATCH.map(([u, w]) => [u, 1, w] as [number, number, number]));
const patchBox = () => {
  const ps = PATCH.map(([u, w]) => KITCHEN.P(u, 1, w));
  return { x0: Math.min(...ps.map((p) => p.x)), x1: Math.max(...ps.map((p) => p.x)), y0: Math.min(...ps.map((p) => p.y)), y1: Math.max(...ps.map((p) => p.y)) };
};

// S4 "Peneliti sudah mengujinya,": the wide. The kitchen drops into lab mode; on the floor in front of the island a
// square test patch lights up with specks. The two stand behind the island, dark.
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const dark = 1; // the cut lands with the switch: lab mode from the first frame
  const lit = kf(t, [[4, 0], [36, 1]], easeOut);
  const b = patchBox();
  const pip = poseAt(t, [
    { f: 0, p: { x: PIP_AT.x, y: PIP_AT.y, scale: PIP_AT.scale, yaw: 0.4, look: 0.8, headTilt: 4, armR: { a: 150, b: 16 }, armL: { a: 14, b: -8 } } },
    { f: 4, p: { headTilt: 2 } },
    { f: 20, p: { yaw: 0.6, look: 0.8, headTilt: 14, tilt: 4, armR: { a: 142, b: 20 } }, ease: easeInOut },
    { f: 44, p: { headTilt: 17, tilt: 6 } },
  ]);
  const sis = poseAt(t, [
    { f: 0, p: { x: SIS_AT.x, y: SIS_AT.y, scale: SIS_AT.scale * 0.74, yaw: -0.4, look: -0.6, headTilt: 0, armL: { a: 124, b: 38 } } },
    { f: 18, p: { yaw: -0.2, look: 0.2, headTilt: -14, tilt: 4, armL: { a: 120, b: 40 } }, ease: easeInOut },
    { f: 44, p: { headTilt: -18 } },
  ]);
  const hand = toWorld(pip, joints(pip).armR.end);
  const sisHand = toWorld(sis, joints(sis).armL.end);
  const sisRot = sis.armL.a + sis.armL.b - 180 + (sis.tilt || 0);
  // the specks spread in from the patch's middle
  const spread = (k: number) => ({ x0: lerp((b.x0 + b.x1) / 2, b.x0 + 10, k), x1: lerp((b.x0 + b.x1) / 2, b.x1 - 10, k) });
  const sp = spread(lit);
  return (
    <g transform={camT(kf(t, [[0, 945], [len, 975]]), 830, kf(t, [[0, 1.82], [len, 2.02]]))}>
      <Kitchen t={t + 120} id="k4" />
      <Slice x={hand.x + 2} y={hand.y + life(t, 4).y + 6} s={0.3} rot={-12 + t * 0.2} seed={7} />
      <Hero look={HERO} pose={{ ...pip, y: pip.y + life(t, 4).y, headTilt: (pip.headTilt || 0) + Math.sin(t / 11) * 3, ...faceAt(t, [[0, 'smug'], [10, 'worried']]) }} shadow={0} rimId="rimR" />
      <Hero look={SIS} pose={{ ...sis, y: sis.y + life(t, 12).y, headTilt: (sis.headTilt || 0) + Math.sin(t / 9) * 3, ...faceAt(t, [[0, 'happy'], [12, 'neutral']]) }} shadow={0} rimId="rimR" />
      <CountHand x={sisHand.x} y={sisHand.y} s={0.34} rot={sisRot} n={5} sleeve={null} flip />
      <KitchenIsland />
      <LabDark k={dark} />
      <polygon points={patchPoly()} fill={SPECK} opacity={0.07 * lit} />
      <polygon points={patchPoly()} fill="none" stroke="#D9D0BE" strokeWidth={5} opacity={0.22 + 0.1 * lit} />
      <FloorSpecks x0={sp.x0} x1={sp.x1} y0={b.y0 + 4} y1={b.y1 - 4} n={Math.round(20 + 50 * lit)} seed={41} k={Math.min(1, lit * 3)} r={3.4} t={t} />
    </g>
  );
};

// S5 "sampai lima menit penuh.": the kitchen's wall clock, close, in lab dark. The minute hand sweeps five minutes; the
// second hand goes round five times.
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / len, 0, 1); // an even sweep: the second hand never slows
  const min = 15 + p * 5; // minutes past: the minute hand moves 30 degrees, the second hand goes round five times
  const sec = p * 360 * 5;
  const R = 210;
  const cx = 960, cy = 420;
  return (
    <g transform={camT(960, kf(t, [[0, 520], [len, 440]]), kf(t, [[0, 1.0], [len, 1.36]], easeInOut))}>
      <rect x={-200} y={-800} width={2400} height={2600} fill="#3B4148" />
      {/* the shelf under the clock, with jars, out of focus */}
      <Foreground blur={6}>
        <rect x={500} y={760} width={980} height={26} fill="#6A4E40" />
        {[600, 720, 840, 1100, 1240].map((x, i) => (
          <rect key={i} x={x} y={640 - (i % 2) * 30} width={80} height={120 + (i % 2) * 30} rx={14} fill={['#C98E58', '#9FB49A', '#D9C69A', '#B9705A', '#8FA6B9'][i]} />
        ))}
      </Foreground>
      <ellipse cx={cx + 18} cy={cy + 22} rx={R + 8} ry={R + 8} fill="#000" opacity={0.3} />
      <circle cx={cx} cy={cy} r={R} fill="#EFE2CC" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#1E1824" strokeWidth={34} />
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const r0 = i % 5 === 0 ? R - 52 : R - 36;
        return <path key={i} d={`M ${cx + Math.sin(a) * r0} ${cy - Math.cos(a) * r0} L ${cx + Math.sin(a) * (R - 24)} ${cy - Math.cos(a) * (R - 24)}`} stroke="#1E1824" strokeWidth={i % 5 === 0 ? 9 : 3} strokeLinecap="round" />;
      })}
      <path d={`M ${cx} ${cy} L ${cx} ${cy - R * 0.45}`} stroke="#1E1824" strokeWidth={16} strokeLinecap="round" transform={`rotate(${4 * 30 + 15} ${cx} ${cy})`} />
      <path d={`M ${cx} ${cy} L ${cx} ${cy - R * 0.7}`} stroke="#1E1824" strokeWidth={11} strokeLinecap="round" transform={`rotate(${min * 6} ${cx} ${cy})`} />
      <circle cx={cx} cy={cy} r={12} fill="#1E1824" />
      <LabDark k={1} />
      {[0.3, 0.18, 0.1].map((o, i) => (
        <path key={i} d={`M ${cx} ${cy} L ${cx} ${cy - R * 0.76}`} stroke="#FF6A50" strokeWidth={9} opacity={o} transform={`rotate(${sec - (i + 1) * 9} ${cx} ${cy})`} />
      ))}
      <path d={`M ${cx} ${cy + 30} L ${cx} ${cy - R * 0.76}`} stroke="#FF6A50" strokeWidth={9} strokeLinecap="round" transform={`rotate(${sec} ${cx} ${cy})`} />
      {/* the face catches a little of the cold light, so it still reads */}
      <circle cx={cx} cy={cy} r={R - 20} fill="#9FB0FF" opacity={0.1} />
    </g>
  );
};

// S6 "Sebagian bakteri lantai sudah pindah...": at floor level in lab dark, slow motion. The slice sinks onto the patch;
// it hangs, falls during "sudah pindah" and touches just as "pindah" ends (frame 63), and in the pause specks leap from the tiles onto its underside.
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const TOUCH = 63;
  const GO = 34; // it lets go on "sudah"
  const down = clamp((t - GO) / (TOUCH - GO), 0, 1);
  const y = t < GO ? 230 + Math.sin(t / 6) * 6 : t < TOUCH ? lerp(230, 700, Math.pow(down, 1.8)) : 700 + settle(t - TOUCH, 4, 2.2, 3);
  const leap = clamp((t - TOUCH) / 10, 0, 1);
  const n = 26;
  return (
    <g transform={camT(960, 560, 1.16)}>
      <FloorLow hy={420} id="f6" py={760} pool={0.6} />
      <LabDark k={1} />
      <defs>
        <clipPath id="patch6">
          <polygon points="705,560 1215,560 1470,900 450,900" />
        </clipPath>
      </defs>
      <polygon points="705,560 1215,560 1470,900 450,900" fill={SPECK} opacity={0.05} />
      <g clipPath="url(#patch6)">
        <FloorSpecks x0={450} x1={1470} y0={560} y1={900} n={150} seed={61} r={6} t={t} />
      </g>
      <polygon points="705,560 1215,560 1470,900 450,900" fill="none" stroke="#D9D0BE" strokeWidth={9} opacity={0.32} strokeLinejoin="round" />
      <ellipse cx={980} cy={728} rx={230 * (0.7 + down * 0.3)} ry={30} fill="#000" opacity={0.5 * down} />
      <Slice x={980} y={y} s={1.5} rot={6} sq={0.26} th={30} seed={7} wet={0.4} />
      {/* the leap: specks from the tiles right under the slice jump up and stick to its underside edge */}
      {t >= TOUCH
        ? Array.from({ length: n }).map((_, i) => {
            const x0 = lerp(790, 1170, rnd(65, i));
            const yy = lerp(744 + rnd(67, i) * 70, 712 + rnd(66, i) * 8, easeOut(leap));
            return (
              <g key={i}>
                <circle cx={x0} cy={yy + 14 * (1 - leap)} r={3} fill={SPECK} opacity={0.35 * (1 - leap)} />
                <circle cx={x0} cy={yy} r={5} fill={SPECK} />
                <circle cx={x0} cy={yy} r={14} fill={SPECK} opacity={0.15} />
              </g>
            );
          })
        : null}
    </g>
  );
};

// S7 "...belum juga satu detik.": low, the slice lifted away from the patch and tilted to show its underside, already
// speckled; behind it, out of focus, the sister's hand shows one finger.
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const up = kf(t, [[0, 0], [12, 1]], easeOut);
  const fx = 1180;
  const fy = kf(t, [[2, 1080], [18, 400]], easeOut);
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.0], [len, 1.06]]))}>
      <rect x={-200} y={-800} width={2400} height={2600} fill="#22252E" />
      <Foreground blur={10}>
        <rect x={-200} y={430} width={2400} height={500} fill={CAB} />
        <rect x={-200} y={410} width={2400} height={30} fill="#8E8474" />
        <rect x={-200} y={930} width={2400} height={800} fill={FLOOR} />
      </Foreground>
      <LabDark k={1} />
      <g opacity={0.85}>
        <CountHand x={fx} y={fy + Math.sin(t / 8) * 6} s={1.2} rot={kf(t, [[2, 10], [18, -8]], easeOut)} n={1} />
      </g>
      <FloorSpecks x0={420} x1={1500} y0={960} y1={1300} n={60} seed={71} r={7} t={t} />
      <Slice x={lerp(940, 900, up)} y={lerp(1480, 640, up)} s={1.9} rot={lerp(20, -14, up) + Math.sin(t / 7) * 3 * up} sq={0.96} specks={0.42} seed={7} wet={0.4} tw={t} />
      <PipArm from={{ x: 380, y: 1480 }} to={{ x: lerp(760, 700, up), y: lerp(1530, 700, up) }} w={150} grip={1} />
    </g>
  );
};

// S8 "Biasanya, makin lama makin banyak.": high and close: her hand counts up (two, three, four, five) in front of the
// slice lying on the patch; with each count more specks show on it. Counts land on the words.
export const S8: React.FC<ShotProps> = ({ t, len }) => {
// counts on the words (timed from the voice): two on "Biasanya", three on "makin", four on "lama", five on "banyak"
  const n = t < 28 ? 2 : t < 38 ? 3 : t < 57 ? 4 : 5;
  const flick = (at: number) => (t >= at && t < at + 3 ? 1 : 0);
  const bump = [0, 28, 38, 57].reduce((a, at) => a + flick(at), 0);
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.0], [len, 1.05]]))}>
      <FloorTop id="f8" ox={110} oy={20} tile={260} />
      <LabDark k={1} />
      <rect x={560} y={200} width={700} height={700} fill={SPECK} opacity={0.05} />
      <rect x={560} y={200} width={700} height={700} fill="none" stroke="#D9D0BE" strokeWidth={12} opacity={0.3} />
      <FloorSpecks x0={580} x1={1240} y0={220} y1={880} n={90} seed={81} r={6} t={t} />
      <Slice x={860} y={640} s={1.45} rot={-20} sq={0.9} specks={0.16 + (n - 1) * 0.2} seed={9} wet={0.3} tw={t} />
      <CountHand x={1160 + Math.sin(t / 6) * 10} y={860 - bump * 14 + Math.sin(t / 4.5) * 8} s={2.0} rot={-14 + Math.sin(t / 6) * 3} n={n} />
    </g>
  );
};

// S9 (no words): the lights come back. Pip holds the slice at arm's length and looks at it.
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const dark = kf(t, [[0, 1], [7, 0]], easeOut);
  const pip = poseAt(t, [
    { f: 0, p: { x: PIP_AT.x, y: PIP_AT.y, scale: PIP_AT.scale, yaw: 0.45, look: 0.9, tilt: 0, headTilt: 0, armR: { a: 132, b: 14 } } },
    { f: 8, p: { tilt: -6, headTilt: -10, armR: { a: 146, b: 18 } }, ease: easeOut },
    { f: 22, p: { tilt: -6, headTilt: -14, look: 1 } },
  ]);
  const hand = toWorld(pip, joints(pip).armR.end);
  const l = life(t, 9);
  return (
    <g transform={camT(PIP_AT.x + 100, 590, kf(t, [[0, 2.28], [len, 2.38]]))}>
      <Kitchen t={t + 200} id="k9" />
      <Hero look={SIS} pose={{ ...poseAt(t, [
        { f: 0, p: { x: SIS_AT.x + 8, y: SIS_AT.y, scale: SIS_AT.scale * 0.74, yaw: -0.4, look: -0.5, tilt: 0, armR: { a: 30, b: -10 } } },
        { f: 10, p: { tilt: 8, look: -0.8, armR: { a: 50, b: -40 }, armL: { a: 30, b: -40 } }, ease: easeOut },
      ]), ...faceAt(t, [[0, 'neutral'], [9, 'worried']]) }} shadow={0} rimId="rimR" />
      <Slice x={hand.x + 2} y={hand.y + l.y + 6} s={0.36} rot={-16} seed={7} />
      <Hero look={HERO} pose={{ ...pip, y: pip.y + l.y, ...faceAt(t, [[0, 'worried'], [16, 'oops']]) }} shadow={0} rimId="rimR" />
      <KitchenIsland />
      <LabDark k={dark} />
    </g>
  );
};

// S10 "Kalau yang jatuh permen,": from above, her hand comes in from the right and dangles a gummy sweet over the tiles.
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const inn = kf(t, [[0, 0], [10, 1]], easeOut);
  const DROP = 24; // she lets go on "permen"
  const LAND = 36; // and it lands in the comma's pause after it
  const sway = t < DROP ? Math.sin(t / 6) * 12 * clamp(t / 10, 0, 1) : 0;
  const tip = { x: lerp(1060, 980, inn), y: lerp(-260, 420, inn) - (t > DROP ? kf(t, [[DROP, 0], [DROP + 8, 60]], easeOut) : 0) };
  const fall = clamp((t - DROP) / (LAND - DROP), 0, 1);
  const bounce = t >= LAND ? Math.abs(Math.sin((t - LAND) / 2.2)) * 10 * Math.exp(-(t - LAND) / 4) : 0;
  const gs = t < DROP ? 2.6 : lerp(2.6, 1.9, fall * fall) + bounce * 0.02;
  const gy = 420 + 48;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 990]]), kf(t, [[0, 560], [len, 520]]), kf(t, [[0, 1.0], [len, 1.16]], easeInOut))}>
      <FloorTop id="f10" ox={40} oy={70} />
      <ellipse cx={980 + lerp(60, 6, fall)} cy={gy + lerp(150, 10, fall)} rx={lerp(60, 44, fall)} ry={lerp(42, 34, fall)} fill="#000" opacity={lerp(0.22, 0.45, fall)} />
      <Gummy x={(t < DROP ? tip.x + sway * 0.5 : 980)} y={(t < DROP ? tip.y + 48 : gy - bounce)} s={gs} rot={t < DROP ? sway : 4} />
      <PinchHand x={tip.x} y={tip.y} s={1.3} rot={-10} open={kf(t, [[DROP - 2, 0], [DROP + 3, 1]], easeOut)} />
      {/* she leans over the spot: one hair bun with its coral tie, soft, in the corner */}
      <Foreground blur={10}>
        <circle cx={1330} cy={-230 + inn * 40} r={150} fill="#3A2620" />
        <circle cx={1290} cy={-110 + inn * 40} r={38} fill="#F28C6A" />
      </Foreground>
    </g>
  );
};

// S11 "masih kamu pungut?": close on Pip, a touch low. He looks down at the sweet, then up at us. Hold, then fade.
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const pip = poseAt(t, [
    { f: 0, p: { x: PIP_AT.x, y: PIP_AT.y, scale: PIP_AT.scale, yaw: 0.35, look: 0.6, headTilt: -14 } },
    { f: 22, p: { yaw: 0.3, look: 0.5, headTilt: -11 } },
    { f: 34, p: { yaw: 0.05, look: 0.0, headTilt: 9 }, ease: easeOut },
    { f: 38, p: { headTilt: 7 } },
    { f: 40, p: { armL: { a: 8, b: -6 }, armR: { a: 8, b: -6 }, y: PIP_AT.y } },
    { f: 44, p: { armL: { a: 4, b: -14 }, armR: { a: 4, b: -14 }, y: PIP_AT.y + 4 } },
    { f: 51, p: { armL: { a: 16, b: 138 }, armR: { a: 16, b: 138 }, y: PIP_AT.y - 6, headTilt: 11 }, ease: easeOut },
    { f: 56, p: { armL: { a: 14, b: 132 }, armR: { a: 14, b: 132 }, y: PIP_AT.y - 4 } },
    { f: 90, p: { headTilt: 13, yaw: 0.0 } },
  ]);
  const l = life(t, 21);
  const face = faceAt(t, [[0, 'worried']]); // the doubt stays; the change is that he looks up and asks us
  return (
    <g transform={camT(PIP_AT.x + 30, PIP_AT.y - 130 * PIP_AT.scale, kf(t, [[0, 3.7], [len, 3.9]]))}>
      <g filter="url(#blur6)">
        <Kitchen t={t + 260} id="k11" />
      </g>
      <Hero look={HERO} pose={{ ...pip, y: pip.y + l.y, ...face, blink: t > 40 ? l.blink : 0 }} shadow={0} rimId="rimR" />
    </g>
  );
};

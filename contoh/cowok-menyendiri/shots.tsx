import React from 'react';
import {
  Hero, Pose, poseAt, faceAt, walkPose, kf, clamp, easeOut, rnd, camT, LEG_LEN, HEAD, joints, toWorld, FONT,
  Rooftop, Bedroom, BEDROOM, bedTop, BedDuvet, LAMP, Stairwell, stepTop, Banister, Classroom, Kid, SchoolDesk, CLS,
  KidLook, Study, Desk, STUDY, Kitchen, KitchenIsland, KITCHEN, stand, Schematic, SCH, DrawOn, Tabletop, Glow, LightVeil, Foreground,
  PaperStack, Paper, Mug, LaptopBack, Phone, ShotProps,
} from '../../engine';
import { RAKA, DIMAS, NADIA, AYAH, ATC, KECIL, Past, NeckHeadset, PARTNER, live, at, standOn, headAt, headOf, Soft, Cloud, CloudOutline, Tears, Mitten, Arm, breath } from './kit';

// "Kenapa cowok suka menyendiri?" 32 shots, 9:16. Every shot is a pure function of its own clock t. The world is
// 1920 x 1080; at camera zoom z the tall window shows 1080/z x 1920/z world units. Keep faces and key action inside
// x in [cx - 540/z, cx + 389/z] and y in [cy - 691/z, cy + 400/z]: clear of the top 14 %, the subtitle line at 74 %
// and the platform buttons on the right.

const ROOF = 852; // feet on the roof deck

// ---------- S1: wide, the roof at dusk: three friends at the parapet, Raka laughing the loudest ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const shake = Math.sin(t / 2.2) * 2.5; // the laugh shakes him
  const raka = poseAt(t, [
    { f: 0, p: { ...standOn(955, ROOF, 0.86), yaw: 0.08, headTilt: -14, armL: { a: 22, b: -105 }, armR: { a: 22, b: -105 }, squash: 0.03 } },
    { f: 40, p: { headTilt: -18 } },
  ]);
  const nadia = standOn(808, ROOF, 0.84, { yaw: 0.5, look: 0.8, armR: { a: 28, b: -70 }, armL: { a: 8, b: -6 }, headTilt: 4 });
  const dimas = standOn(1100, ROOF, 0.88, { yaw: -0.5, look: -0.8, armL: { a: 58, b: -30 }, armR: { a: 10, b: -8 }, headTilt: -6, handL: 'point' });
  return (
    <g transform={camT(kf(t, [[0, 962], [len, 956]]), 690, kf(t, [[0, 2.15], [len, 2.25]]))}>
      <Rooftop t={t + 30} sunX={1250} sunY={760} />
      <Hero look={NADIA} pose={live({ ...nadia, ...faceAt(t, [[0, 'happy']]) }, t, 1)} rimId="rimR" shadow={0.5} />
      <Hero look={DIMAS} pose={live({ ...dimas, ...faceAt(t, [[0, 'happy']]) }, t, 2)} rimId="rimR" shadow={0.5} />
      <Hero look={RAKA} pose={live({ ...raka, x: raka.x + shake * 0.3, ...faceAt(t, [[0, 'happy']]) }, t, 3)} rimId="rimR" shadow={0.6} />
      <Foreground blur={10}>
        <path d="M 600 1180 Q 640 960 760 920 L 760 1180 Z" fill="#120C18" />
      </Foreground>
    </g>
  );
};

// ---------- S2: medium close-up, low angle: still laughing; a small grey cloud peeks out from behind the hood ----------
export const S2: React.FC<ShotProps> = ({ t }) => {
  const p = poseAt(t, [
    { f: 0, p: { ...at(930, 800, 1.85), yaw: 0.12, headTilt: -12, armL: { a: 20, b: -100 }, armR: { a: 20, b: -100 } } },
    { f: 30, p: { headTilt: -6 } },
    { f: 52, p: { headTilt: -2 } },
  ]);
  const h = headOf(p);
  const peek = easeOut(clamp((t - 18) / 14)); // out from behind the hood on "Padahal" (t 26)
  return (
    <g transform={camT(960, 520, 1.8)}>
      <Rooftop t={t + 70} sunX={1290} sunY={800} low={250} />
      <Cloud x={h.x - 70 - 80 * peek} y={h.y - 60 - 50 * peek} s={0.48} t={t} seed={2} />
      <Hero look={RAKA} pose={live({ ...p, ...faceAt(t, [[0, 'happy'], [44, 'neutral']]) }, t, 4)} rimId="rimR" shadow={0} />
    </g>
  );
};

// ---------- S3: insert: his hand in the hoodie's pocket, the phone lit: "Surat PHK" ----------
const PhoneMail: React.FC<{ x: number; y: number; w: number; rot: number; on: number }> = ({ x, y, w, rot, on }) => {
  const h = w * 2.05;
  const s = w / 200;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <circle cx={0} cy={0} r={w * 1.4} fill="url(#g3cool)" opacity={0.45 * on} style={{ mixBlendMode: 'screen' }} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill="#16151C" stroke="#3A3846" strokeWidth={4 * s} />
      <rect x={-w / 2 + w * 0.06} y={-h / 2 + w * 0.06} width={w * 0.88} height={h - w * 0.12} rx={w * 0.11} fill="#E9EDF5" opacity={on} />
      <g opacity={on}>
        <rect x={-w / 2 + w * 0.06} y={-h / 2 + w * 0.06} width={w * 0.88} height={h * 0.13} rx={w * 0.1} fill="#C94A4A" />
        <text x={0} y={-h * 0.2} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={w * 0.17} fill="#1D2033">
          Surat PHK
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={-w * 0.36} y={-h * 0.08 + i * h * 0.07} width={w * (i === 4 ? 0.4 : 0.72)} height={h * 0.022} rx={h * 0.011} fill="#9AA0B4" />
        ))}
      </g>
    </g>
  );
};
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const lift = easeOut(clamp(t / 10));
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.88]]))}>
      {/* the hoodie's front fills the frame: dark fabric lit warm from the right, the pocket's mouth */}
      <rect x={300} y={-200} width={1400} height={1500} fill="#2E2B3D" />
      <path d="M 1280 -200 Q 1180 500 1300 1300 L 1700 1300 L 1700 -200 Z" fill="#24212F" />
      <path d="M 960 -200 L 960 300" stroke="#24212F" strokeWidth={10} />
      <path d="M 920 -200 Q 912 60 900 150 M 1000 -200 Q 1010 60 1020 150" stroke="#F2B33D" strokeWidth={14} strokeLinecap="round" fill="none" />
      <circle cx={900} cy={156} r={14} fill="#F2B33D" />
      <circle cx={1020} cy={156} r={14} fill="#F2B33D" />
      <path d="M 640 560 Q 960 520 1280 560 L 1300 1300 L 620 1300 Z" fill="#26232F" />
      <path d="M 640 560 Q 960 520 1280 560" stroke="#121019" strokeWidth={10} fill="none" />
      <path d="M 640 552 Q 960 512 1280 552" stroke="#FFB46A" strokeWidth={3} fill="none" opacity={0.35} />
      {/* the phone, half out of the pocket, in his mitten */}
      <PhoneMail x={930} y={430 - 30 * lift} w={190} rot={-6} on={clamp((t - 4) / 6)} />
      <Mitten x={905} y={560} rot={180} k={4.8} kind="open" />
      <path d="M 640 560 Q 960 520 1280 560 L 1290 640 Q 960 600 630 640 Z" fill="#26232F" />
      <path d="M 640 560 Q 960 520 1280 560" stroke="#121019" strokeWidth={10} fill="none" />
    </g>
  );
};

// ---------- S4: close-up: the laugh drains away; the cloud starts to drizzle; the friends still laughing, soft ----------
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const p = poseAt(t, [
    { f: 0, p: { ...headAt(915, 470, 2.6), yaw: 0.1, headTilt: -4, look: 0 } },
    { f: 20, p: { headTilt: 4, look: -0.4 } },
  ]);
  const h = headOf(p);
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.9]]))}>
      <Soft k={1.7} ox={-700} oy={-560} blur={10}>
        <Rooftop t={t + 90} sunX={1230} sunY={742} />
        <Hero look={NADIA} pose={live({ ...standOn(820, ROOF, 0.84, { yaw: 0.4, armR: { a: 28, b: -70 } }), expr: 'happy' }, t, 5)} rimId="rimR" shadow={0} />
        <Hero look={DIMAS} pose={live({ ...standOn(1180, ROOF, 0.88, { yaw: -0.4, armL: { a: 58, b: -30 } }), expr: 'happy' }, t, 6)} rimId="rimR" shadow={0} />
      </Soft>
      <Cloud x={h.x + 30} y={h.y - 285} s={0.64} t={t} rain={kf(t, [[0, 0.1], [24, 0.6]])} seed={3} rainLen={170} />
      <Hero look={RAKA} pose={live({ ...p, ...faceAt(t, [[0, 'happy'], [12, 'neutral'], [26, 'sad']]) }, t, 7)} rimId="rimR" shadow={0} />
    </g>
  );
};

// ---------- S5: wide, night, his room: alone on the edge of the bed; the cloud rains on him ----------
const bedEdge = (u: number, w = 0.47) => {
  const p = bedTop(u, w);
  return { x: p.x, y: p.y - 6, scale: (0.62 * 422 * BEDROOM.s(w)) / 378 };
};
const sitProfile = (x: number, y: number, scale: number, extra: Partial<Pose> = {}): Pose =>
  at(x, y, scale, { yaw: 1, facing: 1, legL: { a: 84, b: -84 }, legR: { a: 78, b: -82 }, armL: { a: 30, b: -40 }, armR: { a: 34, b: -46 }, ...extra });
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const e = bedEdge(0.27);
  const p = sitProfile(e.x, e.y, e.scale, { tilt: 14, headTilt: 16, look: 0.6 });
  const h = headOf(p);
  return (
    <g transform={camT(kf(t, [[0, 790], [len, 784]]), 540, kf(t, [[0, 2.1], [len, 2.18]]))}>
      <Bedroom t={t + 20} id="b5" lamp={0.45} clock="23:41" crossed={0} veil={0.5} />
      <Hero look={RAKA} pose={live({ ...p, ...faceAt(t, [[0, 'sad']]) }, t, 8)} rimId="rimBlueL" shadow={0} />
      <Cloud x={h.x + 10} y={h.y - 150} s={0.62} t={t} rain={0.8} seed={4} rainLen={140} />
    </g>
  );
};

// ---------- S6: insert, top-down: the phone in his hand over the duvet; he answers "aman" with a thumb ----------
const Thumb: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -10 -2 L -2 -2 L 2 -16 Q 4 -24 10 -20 Q 12 -12 8 -2 L 18 -2 Q 24 -2 22 4 L 18 18 Q 16 22 10 22 L -2 22 Z" fill="#FFC94A" stroke="#B5802A" strokeWidth={2} strokeLinejoin="round" />
    <rect x={-18} y={-2} width={9} height={24} rx={2} fill="#FFC94A" stroke="#B5802A" strokeWidth={2} />
  </g>
);
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const w = 300;
  const hh = w * 2.05;
  const sent = clamp((t - 18) / 5);
  return (
    <g transform={`${camT(960, 540, 1.8)} rotate(${kf(t, [[0, -4], [len, -2]])} 960 540)`}>
      {/* the duvet, rumpled, in the blue of the phone's light */}
      <rect x={300} y={-200} width={1400} height={1500} fill="#3E4C7A" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M 300 ${-100 + i * 150} Q 900 ${-40 + i * 150 + (i % 2 ? 40 : -30)} 1700 ${-120 + i * 150}`} stroke="#34406A" strokeWidth={22} fill="none" opacity={0.7} />
      ))}
      <circle cx={960} cy={540} r={520} fill="url(#g3cool)" opacity={0.5} style={{ mixBlendMode: 'screen' }} />
      <g transform="rotate(-3 960 540)">
        <rect x={960 - w / 2 + 10} y={540 - hh / 2 + 14} width={w} height={hh} rx={w * 0.16} fill="#000" opacity={0.35} />
        <rect x={960 - w / 2} y={540 - hh / 2} width={w} height={hh} rx={w * 0.16} fill="#16151C" stroke="#3A3846" strokeWidth={6} />
        <rect x={960 - w / 2 + 18} y={540 - hh / 2 + 18} width={w - 36} height={hh - 36} rx={w * 0.11} fill="#1E2436" />
        {/* the chat header: Dimas's avatar (curls) */}
        <rect x={960 - w / 2 + 18} y={540 - hh / 2 + 18} width={w - 36} height={70} rx={20} fill="#2A3350" />
        <circle cx={960 - 90} cy={540 - hh / 2 + 53} r={20} fill="#C98E68" />
        {[-150, -110, -70, -30].map((d, i) => (
          <circle key={i} cx={960 - 90 + Math.cos((d * Math.PI) / 180) * 18} cy={540 - hh / 2 + 53 + Math.sin((d * Math.PI) / 180) * 18} r={9} fill="#2A1C18" />
        ))}
        <rect x={960 - 58} y={540 - hh / 2 + 44} width={90} height={16} rx={8} fill="#8A94B4" />
        {/* his question, as a grey bubble (no words needed), then Raka's answer */}
        <rect x={960 - 124} y={540 - 150} width={170} height={64} rx={22} fill="#3A4462" />
        <rect x={960 - 104} y={540 - 128} width={110} height={10} rx={5} fill="#8A94B4" />
        <rect x={960 - 104} y={540 - 108} width={70} height={10} rx={5} fill="#8A94B4" />
        <g opacity={sent} transform={`translate(0 ${(1 - sent) * 30})`}>
          <rect x={960 - 10} y={540 - 40} width={136} height={70} rx={22} fill="#3F8F6A" />
          <text x={960 + 22} y={540 + 6} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={30} fill="#F6EFE3">
            aman
          </text>
          <Thumb x={960 + 96} y={540 - 6} s={1.05} />
        </g>
        {/* the keyboard */}
        <rect x={960 - w / 2 + 18} y={540 + hh / 2 - 200} width={w - 36} height={182} rx={20} fill="#252B40" />
        {Array.from({ length: 3 }).map((_, r) =>
          Array.from({ length: 8 }).map((__, c) => <rect key={`k${r}${c}`} x={960 - 120 + c * 30} y={540 + hh / 2 - 186 + r * 46} width={24} height={38} rx={5} fill="#3A425E" />),
        )}
      </g>
      {/* his thumb on the send button, the hand round the phone */}
      <Arm x0={1480} y0={1400} x1={1060 - sent * 14} y1={790 + sent * 14} w={120} k={4.6} bend={-0.1} />
    </g>
  );
};

// ---------- S7: wide, the stairs, years ago: little Raka in his school uniform sits crying on a step; his father above, finger raised ----------
const KID = 0.62;
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const kidX = 1250;
  const kid = at(kidX, stepTop(kidX) - 4, KID, { yaw: 0.75, facing: 1, tilt: 10, headTilt: 18, legL: { a: 86, b: -86 }, legR: { a: 80, b: -84 }, armL: { a: 40, b: -60 }, armR: { a: 44, b: -70 } });
  const dadX = 960;
  const dad = poseAt(t, [
    { f: 0, p: { ...standOn(dadX, stepTop(dadX), 0.92), yaw: 0.55, look: 0.7, headTilt: 6, armR: { a: 40, b: 60 }, armL: { a: 8, b: -6 } } },
    { f: 10, p: { armR: { a: 62, b: 96 }, handR: 'point' }, ease: easeOut },
  ]);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1180], [len, 1174]]), 640, kf(t, [[0, 2.05], [len, 2.21]]))}>
        <Stairwell t={t + 300} id="sw7" />
        <Hero look={AYAH} pose={live({ ...dad, handR: t >= 10 ? 'point' : 'open', ...faceAt(t, [[0, 'neutral'], [10, 'angry']]) }, t, 9)} rimId="rimR" shadow={0.5} />
        {/* the toy car he fell over, on the step below */}
        <g transform={`translate(1390 ${stepTop(1390) - 18}) rotate(160)`}>
          <rect x={-36} y={-16} width={72} height={26} rx={8} fill="#C94A4A" stroke="#1A1622" strokeWidth={4} />
          <circle cx={-20} cy={12} r={9} fill="#1A1622" />
          <circle cx={20} cy={12} r={9} fill="#1A1622" />
        </g>
        <Hero look={KECIL} pose={live({ ...kid, ...faceAt(t, [[0, 'sad']]) }, t, 10)} rimId="rimR" shadow={0.4} />
        <Tears p={kid} t={t} />
        <Banister />
      </g>
      <Past id="p7" />
    </g>
  );
};

// ---------- S8: close-up at a child's eye level: holding back the tears, he closes his fist round a tiny cloud; his father's legs fill the near left ----------
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 2.2;
  const p = poseAt(t, [
    { f: 0, p: { ...headAt(990, 330, sc), yaw: -0.2, headTilt: -6, look: -0.4, armL: { a: 22, b: -112 }, armR: { a: 12, b: -6 } } },
    { f: 24, p: { headTilt: -2, armL: { a: 20, b: -116 } } },
  ]);
  const grip = easeOut(clamp((t - 4) / 12));
  const arm = joints(p).armL;
  const hand = toWorld(p, arm.end);
  const handAng = (Math.atan2(arm.end.x - arm.mid.x, arm.end.y - arm.mid.y) * 180) / Math.PI;
  return (
    <g>
      <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.94]]))}>
        <Soft k={1.8} ox={-1180} oy={-680} blur={10}>
          <Stairwell t={t + 340} id="sw8" />
        </Soft>
        <Hero look={KECIL} pose={live({ ...p, ...faceAt(t, [[0, 'sad']]) }, t, 11)} rimId="rimR" shadow={0} />
        <Tears p={p} t={t} o={kf(t, [[0, 1], [len, 0.75]])} />
        {/* the tiny cloud held against his chest; his hand (redrawn exactly over the rig's own) closes on it */}
        <Cloud x={hand.x + 62 - 30 * grip} y={hand.y + 6} s={0.48 - 0.16 * grip} t={t} seed={5} squash={0.3 * grip} bob={0} />
        <Mitten x={hand.x} y={hand.y} rot={-handAng} k={sc} look={KECIL} kind={grip > 0.6 ? 'fist' : 'open'} />
        {/* his father's trouser legs, close and soft, on the left */}
        <Foreground blur={10}>
          <path d="M 520 -300 L 700 -300 L 690 1200 L 560 1200 Z" fill="#1C1E28" />
          <path d="M 700 -300 L 800 -300 L 780 1200 L 690 1200 Z" fill="#14151C" />
          <path d="M 690 -300 L 700 1200" stroke="#FFB46A" strokeWidth={6} opacity={0.25} />
        </Foreground>
      </g>
      <Past id="p8" />
    </g>
  );
};

const CLASS_KIDS: KidLook[] = [
  { hair: 'bun', hairC: '#3A2620', top: '#3E8C86' },
  { hair: 'short', hairC: '#1E1418', top: '#5A6E8A' },
  { hair: 'pony', hairC: '#5A3226', top: '#8A5A6A' },
  { hair: 'cap', hairC: '#C94A4A', top: '#4A5A3A' },
  { hair: 'curly', hairC: '#1E1418', top: '#6A4A7A' },
  { hair: 'short', hairC: '#3A2620', top: '#2F6E69' },
];
// ---------- S9: wide from the back of the class: rows of children; little Raka at the board ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const kid = standOn(1010, 720, 0.62, { yaw: -0.35, look: -0.5, armL: { a: 150, b: -14 }, armR: { a: 10, b: -8 } });
  return (
    <g>
      <g transform={camT(kf(t, [[0, 985], [len, 990]]), kf(t, [[0, 620], [len, 608]]), kf(t, [[0, 2.0], [len, 2.1]]))}>
        <Classroom t={t + 200} solved={false} />
        <Hero look={KECIL} pose={live({ ...kid, ...faceAt(t, [[0, 'neutral']]) }, t, 12)} rimId="rimL" shadow={0.4} />
        {[
          [800, 880, 1.15, 0],
          [1000, 885, 1.15, 1],
          [1190, 880, 1.15, 2],
          [740, 990, 1.55, 3],
          [980, 1000, 1.55, 4],
          [1230, 990, 1.55, 5],
        ].map(([x, y, s, i]) => (
          <Kid key={i} x={x} y={y} s={s} look={CLASS_KIDS[i]} t={t + i * 7} />
        ))}
      </g>
      <Past id="p9" />
    </g>
  );
};

// ---------- S10: medium close-up: the answer is wrong, the class laughs; he grins along, the cloud hidden behind his back ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 1.25;
  const p = poseAt(t, [
    { f: 0, p: { ...headAt(940, 420, sc), yaw: 0.15, look: 0.3, headTilt: -4, armL: { a: 10, b: -6 }, armR: { a: 18, b: 30 } } },
    { f: 30, p: { headTilt: -8 } },
  ]);
  const back = toWorld(p, { x: 70, y: -40 });
  return (
    <g>
      <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.9]]))}>
        <Soft k={1.6} ox={-620} oy={-300} blur={6} dim={0.1}>
          <Classroom t={t + 260} wrong laugh={1} id="cls10" />
        </Soft>
        {/* the cloud he hides behind his back pokes out on the right */}
        <Cloud x={back.x + 80} y={back.y - 10} s={0.5} t={t} seed={6} squash={0.15} />
        <Hero look={KECIL} pose={live({ ...p, ...faceAt(t, [[0, 'oops'], [16, 'happy']]) }, t, 13)} rimId="rimL" shadow={0} />
        <Foreground blur={16}>
          <Kid x={700} y={1180} s={3.2} look={{ hair: 'curly', hairC: '#120E18', top: '#1E1A28' }} laugh={1} t={t} />
          <Kid x={1330} y={1160} s={2.6} look={{ hair: 'bun', hairC: '#140F1A', top: '#241C2A' }} laugh={1} t={t + 5} />
        </Foreground>
      </g>
      <Past id="p10" />
    </g>
  );
};

// ---------- S11: schematic: a balance; the girl's cloud is out in the open, the boy's is tucked into his pocket; it tips, just ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const tilt = 4 * easeOut(clamp((t - 10) / 14));
  return (
    <g transform={camT(940, 600, kf(t, [[0, 2.0], [len, 2.16]]))}>
      <Schematic t={t} id="sc11" />
      <Balance
        t={t}
        tilt={tilt}
        left={
          <g>
            <KidIcon x={0} y={-10} s={1.25} />
            {/* the boy's cloud is kept inside: a dashed outline in his chest */}
            <CloudOutline x={0} y={-40} s={0.15} color={SCH.live} dashed w={4} />
          </g>
        }
        right={
          <g>
            <KidIcon x={0} y={-10} s={1.25} girl />
            <CloudOutline x={0} y={-134} s={0.2} color={SCH.live} fill="#FF8A3D33" />
          </g>
        }
      />
    </g>
  );
};

const KidIcon: React.FC<{ x: number; y: number; s?: number; girl?: boolean; color?: string }> = ({ x, y, s = 1, girl = false, color = SCH.line }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx={0} cy={-62} r={16} />
    {girl ? <path d="M -16 -66 Q -26 -60 -22 -48 M 16 -66 Q 26 -60 22 -48" /> : <path d="M -6 -78 q 6 -8 14 -2" />}
    <path d={girl ? 'M -14 -40 L 14 -40 L 20 -6 L -20 -6 Z' : 'M -14 -40 L 14 -40 L 14 -6 L -14 -6 Z'} />
    <path d="M -8 -6 L -10 18 M 8 -6 L 10 18 M -14 -36 L -22 -12 M 14 -36 L 22 -12" />
  </g>
);
const Balance: React.FC<{ t: number; tilt: number; left: React.ReactNode; right: React.ReactNode; cx?: number; cy?: number }> = ({ t, tilt, left, right, cx = 930, cy = 440 }) => {
  const arm = 165;
  const r = (tilt * Math.PI) / 180;
  const L = { x: cx - arm * Math.cos(r), y: cy - arm * Math.sin(r) };
  const R = { x: cx + arm * Math.cos(r), y: cy + arm * Math.sin(r) };
  const pan = (p: { x: number; y: number }, kids: React.ReactNode, k: string) => (
    <g key={k}>
      <path d={`M ${p.x} ${p.y} L ${p.x - 84} ${p.y + 170} M ${p.x} ${p.y} L ${p.x + 84} ${p.y + 170}`} stroke={SCH.dim} strokeWidth={3} />
      <path d={`M ${p.x - 98} ${p.y + 170} Q ${p.x} ${p.y + 204} ${p.x + 98} ${p.y + 170} Z`} fill="none" stroke={SCH.line} strokeWidth={5} />
      <g transform={`translate(${p.x} ${p.y + 170})`}>{kids}</g>
    </g>
  );
  return (
    <g>
      <DrawOn d={`M ${cx} ${cy} L ${cx} ${cy + 330} M ${cx - 80} ${cy + 330} L ${cx + 80} ${cy + 330}`} t={t} dur={8} width={6} />
      <path d={`M ${cx} ${cy - 30} L ${cx - 18} ${cy + 4} L ${cx + 18} ${cy + 4} Z`} fill={SCH.line} />
      <path d={`M ${L.x} ${L.y} L ${R.x} ${R.y}`} stroke={SCH.line} strokeWidth={8} strokeLinecap="round" />
      {pan(L, left, 'l')}
      {pan(R, right, 'r')}
    </g>
  );
};
// ---------- S12: medium, the study at night: grown-up Raka alone at the laptop, job applications piled up; the cloud is bigger ----------
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const p = poseAt(t, [
    { f: 0, p: { ...at(990, 668, 1), yaw: -0.25, look: -0.5, headTilt: 6, armL: { a: 30, b: -70 }, armR: { a: 30, b: -70 } } },
    { f: 40, p: { headTilt: 10 } },
  ]);
  const h = headOf(p);
  return (
    <g transform={camT(kf(t, [[0, 970], [len, 970]]), 560, kf(t, [[0, 2.1], [len, 2.2]]))}>
      <Study t={t + 60} id="st12" night veil={0.5} />
      <Cloud x={h.x - 10} y={h.y - 175} s={0.95} t={t} rain={0.35} seed={7} rainLen={120} />
      <Hero look={RAKA} pose={live({ ...p, ...faceAt(t, [[0, 'tired']]) }, t, 14)} rimId="rimBlue" shadow={0} />
      <Desk x0={600} x1={1320} y={700} lamp={false} laptop={false} />
      <LaptopBack x={850} y={700} w={170} glow={1} tilt={-0.2} />
      <PaperStack x={1120} y={700} n={9} w={130} />
      <Mug x={740} y={700} rot={0} steam={0} f={t} />
    </g>
  );
};

// ---------- S13: medium, on the roof at dusk: Nadia on a video call, worried, talking it through; her cloud is shrinking ----------
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const p = poseAt(t, [
    { f: 0, p: { ...standOn(960, ROOF, 1.0), yaw: -0.2, look: -0.8, armL: { a: 58, b: -78 }, armR: { a: 30, b: 60 }, headTilt: 6 } },
    { f: 14, p: { armR: { a: 46, b: 80 } } },
    { f: 28, p: { armR: { a: 30, b: 60 }, headTilt: 2 } },
  ]);
  const h = headOf(p);
  const hand = toWorld(p, joints(p).armL.end);
  const ease = clamp((t - 10) / (len - 20));
  const ph = { x: hand.x - 10, y: hand.y - 70 };
  return (
    <g transform={camT(930, 600, kf(t, [[0, 2.2], [len, 2.36]]))}>
      <Rooftop t={t + 120} sunX={1180} sunY={770} />
      <Cloud x={h.x + 30} y={h.y - 150 - 10 * ease} s={0.6 - 0.26 * ease} t={t} rain={0.55 * (1 - clamp((t - 20) / 24))} seed={8} rainLen={80} o={1 - 0.3 * ease} />
      <Hero look={NADIA} pose={live({ ...p, ...faceAt(t, [[0, 'worried'], [12, 'talk'], [40, 'sad'], [52, 'talk']]) }, t, 40)} rimId="rimR" shadow={0} />
      {/* the video call: her phone held up, its screen turned to us: her friend, listening */}
      <g transform={`translate(${ph.x} ${ph.y}) rotate(-8)`}>
        <circle cx={0} cy={0} r={110} fill="url(#g3cool)" opacity={0.4} style={{ mixBlendMode: 'screen' }} />
        <rect x={-34} y={-62} width={68} height={124} rx={12} fill="#16151C" stroke="#3A3846" strokeWidth={4} />
        <rect x={-28} y={-56} width={56} height={112} rx={8} fill="#3A4A6E" />
        <circle cx={0} cy={-6} r={17} fill="#F6EFE3" />
        <path d="M -19 -2 Q -22 -28 0 -28 Q 22 -28 19 -2 L 13 -2 Q 12 -16 0 -18 Q -12 -16 -13 -2 Z" fill="#2A1C18" />
        <path d="M -7 0 Q 0 6 7 0" stroke="#1D2033" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        <path d="M -20 30 Q 0 18 20 30 L 20 56 L -20 56 Z" fill="#C96A5A" />
      </g>
      <Mitten x={hand.x} y={hand.y} rot={160} k={1.0} look={NADIA} kind="open" />
      {/* what she says, as bubbles drifting from her toward the call (no words) */}
      {[0, 1, 2].map((i) => {
        const k = ((t - 14 - i * 14) % 42) / 42;
        if (t < 14 + i * 14 || k < 0) return null;
        const bx = h.x - 50 - 50 * k;
        const by = h.y - 10 - 60 * k;
        return (
          <g key={i} opacity={Math.sin(k * Math.PI)} transform={`translate(${bx} ${by})`}>
            <rect x={-26} y={-16} width={52} height={32} rx={14} fill="#F6EFE3" stroke="#1D2033" strokeWidth={3} />
            {[-11, 0, 11].map((dx) => (
              <circle key={dx} cx={dx} cy={0} r={3.4} fill="#1D2033" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

// ---------- S14: insert, top-down: Raka's phone face down on the desk, buzzing; his hand slides away ----------
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  const away = easeOut(clamp((t - 6) / 16));
  return (
    <g transform={`${camT(960, 520, kf(t, [[0, 1.8], [len, 1.94]]))}`}>
      <Tabletop edge={1400} />
      <Glow x={980} y={420} r={600} o={0.22} kind="cool" />
      <PaperStack x={760} y={300} n={5} w={260} />
      <Paper x={1180} y={760} w={260} rot={8} done={false} />
      <g transform={`translate(${Math.sin(t * 2.3) * 3} 0)`}>
        <rect x={880} y={430} width={190} height={380} rx={30} fill="#000" opacity={0.35} transform="translate(10 12)" />
        <rect x={880} y={430} width={190} height={380} rx={30} fill="#1E1C26" stroke="#3A3846" strokeWidth={5} />
        <circle cx={1010} cy={490} r={20} fill="#2C2A36" stroke="#3A3846" strokeWidth={4} />
        <rect x={865} y={420} width={220} height={400} rx={36} fill="#7FB0FF" opacity={0.12} />
      </g>
      {[-1, 1].map((sd) => (
        <g key={sd} stroke="#CFE6FF" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8}>
          <path d={`M ${975 + sd * 130} 560 q ${sd * 18} 50 0 100`} />
          <path d={`M ${975 + sd * 170} 540 q ${sd * 26} 70 0 140`} />
        </g>
      ))}
      <Arm x0={1600} y0={1100} x1={1150 + 110 * away} y1={690 + 90 * away} w={120} k={4.6} bend={0.08} />
    </g>
  );
};

// ---------- S15: top-down over the bed: Raka on his back under the duvet, staring up; the cloud hangs over him ----------
export const S15: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 1.55;
  const p = headAt(950, 330, sc, { yaw: 0, look: 0, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 }, headTilt: -5 });
  const b = breath(t, 60);
  const chest = p.y - 80 * sc;
  return (
    <g transform={`${camT(960, 560, kf(t, [[0, 1.8], [len, 1.88]]))} rotate(${kf(t, [[0, -5], [len, -3]])} 960 540)`}>
      {/* the floor, the mattress, the pillow */}
      <rect x={200} y={-400} width={1600} height={1900} fill="#2A2232" />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M ${300 + i * 110} -400 L ${300 + i * 110} 1500`} stroke="#22181D" strokeWidth={4} />
      ))}
      <rect x={600} y={-200} width={700} height={1500} rx={34} fill="#141018" />
      <rect x={620} y={-180} width={660} height={1460} rx={30} fill="#BFB8CC" />
      <rect x={700} y={110} width={500} height={240} rx={70} fill="#E4DDCC" stroke="#A8A094" strokeWidth={6} />
      <path d="M 740 150 Q 950 120 1160 150" stroke="#CFC6B6" strokeWidth={8} fill="none" />
      <Hero look={RAKA} pose={live({ ...p, expr: 'neutral', blink: 0.45 }, t, 16)} rimId="rimBlue" shadow={0} />
      {/* the duvet pulled up to his chest, its folded edge lit by the window */}
      <path d={`M 610 ${chest + 6 * b} Q 950 ${chest - 30 + 6 * b} 1290 ${chest + 10} L 1290 1300 L 610 1300 Z`} fill="#4E5E92" stroke="#2A3352" strokeWidth={6} />
      <path d={`M 610 ${chest + 6 * b} Q 950 ${chest - 30 + 6 * b} 1290 ${chest + 10}`} stroke="#E4DDCC" strokeWidth={26} fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M 640 ${chest + 160 + i * 150} Q 950 ${chest + 120 + i * 150} 1270 ${chest + 170 + i * 150}`} stroke="#43527F" strokeWidth={10} fill="none" />
      ))}
      <LightVeil id="s15veil" lights={[[960, 360, 460]]} o={0.4} />
      <Glow x={1320} y={260} r={520} kind="cool" o={0.28} />
      {/* seen from above, the cloud floats between us and him; its shadow on the sheet */}
      <ellipse cx={1090} cy={190} rx={120} ry={46} fill="#000" opacity={0.2} />
      <Cloud x={1080} y={110} s={0.8} t={t} rain={0.12} seed={9} rainLen={60} />
    </g>
  );
};

// ---------- S16: schematic: a radar screen crowded with planes: a heavy day for an air traffic controller ----------
export const S16: React.FC<ShotProps> = ({ t, len }) => {
  const cx = 960;
  const cy = 500;
  const R = 270;
  const sweep = (t * 6) % 360;
  const planes = Array.from({ length: 16 }).map((_, i) => {
    const a = rnd(71, i) * Math.PI * 2 + t * 0.004 * (i % 2 ? 1 : -1);
    const d = 50 + rnd(72, i) * (R - 70);
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: (rnd(73, i) * 360) | 0 };
  });
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.8], [len, 1.9]]))}>
      <Schematic t={t} id="sc16" />
      <circle cx={cx} cy={cy} r={R + 40} fill="#0C1A18" opacity={0.9} />
      {[1, 0.66, 0.33].map((k, i) => (
        <circle key={i} cx={cx} cy={cy} r={R * k} fill="none" stroke="#3FBF8F" strokeWidth={3} opacity={0.5} />
      ))}
      <path d={`M ${cx - R} ${cy} L ${cx + R} ${cy} M ${cx} ${cy - R} L ${cx} ${cy + R}`} stroke="#3FBF8F" strokeWidth={2} opacity={0.35} />
      <path d={`M ${cx} ${cy} L ${cx + Math.cos((sweep * Math.PI) / 180) * R} ${cy + Math.sin((sweep * Math.PI) / 180) * R}`} stroke="#8FFFD0" strokeWidth={5} opacity={0.9} />
      <circle cx={cx} cy={cy} r={R + 40} fill="none" stroke={SCH.line} strokeWidth={6} />
      {planes.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r})`}>
          <path d="M 0 -14 L 4 -2 L 14 2 L 14 6 L 4 4 L 3 12 L 7 15 L 7 17 L 0 15 L -7 17 L -7 15 L -3 12 L -4 4 L -14 6 L -14 2 L -4 -2 Z" fill={i % 4 === 0 ? SCH.live : '#BFFFE6'} />
        </g>
      ))}
      {/* a headset hanging off the screen's corner: whose screen this is */}
      <g transform={`translate(${cx + 210} ${cy + 250})`} stroke={SCH.line} strokeWidth={6} fill="none" strokeLinecap="round">
        <path d="M -50 0 Q -50 -60 0 -60 Q 50 -60 50 0" />
        <rect x={-62} y={-8} width={24} height={40} rx={8} fill={SCH.ground} />
        <rect x={38} y={-8} width={24} height={40} rx={8} fill={SCH.ground} />
        <path d="M -50 30 Q -40 60 -10 60" />
      </g>
    </g>
  );
};

// ---------- the air traffic controller at home (S17, S18): an armchair in the study at night ----------
const ARM_U = 0.6;
const ARM_W = 0.5;
const armchairAt = () => {
  const st = stand(STUDY, ARM_U, ARM_W);
  const floor = st.y + LEG_LEN * st.scale;
  return { x: st.x, floor, scale: st.scale, hipY: floor - 74 * st.scale };
};
const ArmchairBack: React.FC<{ x: number; floor: number; s: number }> = ({ x, floor, s }) => (
  <g>
    <ellipse cx={x + 20 * s} cy={floor + 6} rx={150 * s} ry={20 * s} fill="#000" opacity={0.35} />
    <rect x={x - 120 * s} y={floor - 300 * s} width={110 * s} height={250 * s} rx={30 * s} fill="#5A3A4A" stroke="#1A1218" strokeWidth={5} />
    <rect x={x - 112 * s} y={floor - 292 * s} width={20 * s} height={230 * s} rx={10 * s} fill="#7A5060" opacity={0.6} />
  </g>
);
const ArmchairFront: React.FC<{ x: number; floor: number; s: number }> = ({ x, floor, s }) => (
  <g>
    <rect x={x - 130 * s} y={floor - 92 * s} width={260 * s} height={70 * s} rx={20 * s} fill="#4A2E3C" stroke="#1A1218" strokeWidth={5} />
    <rect x={x - 130 * s} y={floor - 92 * s} width={260 * s} height={10 * s} rx={5 * s} fill="#FFB46A" opacity={0.25} />
    <rect x={x - 120 * s} y={floor - 24 * s} width={16 * s} height={24 * s} fill="#2A1A20" />
    <rect x={x + 104 * s} y={floor - 24 * s} width={16 * s} height={24 * s} fill="#2A1A20" />
  </g>
);
const SideTable: React.FC<{ x: number; floor: number; s: number; t: number; steam?: number }> = ({ x, floor, s, t, steam = 1 }) => (
  <g>
    <ellipse cx={x} cy={floor + 4} rx={60 * s} ry={10 * s} fill="#000" opacity={0.35} />
    <rect x={x - 8 * s} y={floor - 130 * s} width={16 * s} height={130 * s} fill="#3A2A26" />
    <ellipse cx={x} cy={floor - 132 * s} rx={62 * s} ry={14 * s} fill="#6B4B42" stroke="#1A1218" strokeWidth={4} />
    <Mug x={x} y={floor - 134 * s} rot={0} steam={steam} f={t} />
  </g>
);

// ---------- S17: medium: home after a heavy shift, the controller drops into the armchair; his partner sets down a tea and goes, leaving him room ----------
export const S17: React.FC<ShotProps> = ({ t, len }) => {
  const c = armchairAt();
  const man = at(c.x, c.hipY, c.scale, { yaw: 0.85, facing: 1, tilt: -12, headTilt: -8, legL: { a: 84, b: -84 }, legR: { a: 78, b: -80 }, armL: { a: 30, b: -40 }, armR: { a: 24, b: -50 }, blink: 0.5 });
  const pst = stand(STUDY, 0.82, ARM_W - 0.06);
  const walk = walkPose(pst.x - 40 + 2.2 * t, t * 0.55, pst.y + LEG_LEN * pst.scale, pst.scale, { look: -1, yaw: 0.55 }, 1);
  return (
    <g transform={camT(kf(t, [[0, c.x + 130], [len, c.x + 122]]), 560, kf(t, [[0, 1.9], [len, 1.98]]))}>
      <Study t={t + 400} id="st17" night veil={0.46} />
      <ArmchairBack x={c.x} floor={c.floor} s={c.scale} />
      <Hero look={ATC} pose={live({ ...man, expr: 'neutral' }, t, 17)} rimId="rimR" shadow={0} />
      <NeckHeadset p={man} />
      <ArmchairFront x={c.x} floor={c.floor} s={c.scale} />
      <SideTable x={c.x + 175 * c.scale} floor={c.floor} s={c.scale} t={t} />
      <Glow x={c.x + 175 * c.scale} y={c.floor - 140 * c.scale} r={160} o={0.3} />
      <Hero look={PARTNER} pose={live({ ...walk, ...faceAt(t, [[0, 'smile']]) }, t, 18)} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- S18: close-up: alone now, his head back on the chair, eyes closed, breathing out; the tea steams ----------
export const S18: React.FC<ShotProps> = ({ t, len }) => {
  const b = breath(t, 66);
  const p = headAt(900, 430 + b * 4, 2.3, { yaw: 0.45, headTilt: -10, look: 0, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 }, blink: 1 });
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.88]]))}>
      <Soft k={1.7} ox={-1500} oy={-560} blur={10} dim={0.3}>
        <Study t={t + 460} id="st18" night veil={0.56} />
      </Soft>
      {/* the armchair's wing behind his head */}
      <rect x={640} y={140} width={230} height={1200} rx={60} fill="#5A3A4A" stroke="#1A1218" strokeWidth={8} />
      <rect x={656} y={160} width={40} height={1160} rx={20} fill="#7A5060" opacity={0.5} />
      <Hero look={ATC} pose={live({ ...p, expr: 'neutral' }, t, 19)} rimId="rimBlue" shadow={0} />
      <NeckHeadset p={p} />
      <Foreground blur={6}>
        <Mug x={1200} y={1040} rot={0} steam={1} f={t} />
      </Foreground>
    </g>
  );
};

// ---------- S19: close-up, top-down on the pillow: Raka's eyes close; the cloud's rain thins out ----------
export const S19: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 2.5;
  const p = headAt(930, 470, sc, { yaw: 0, headTilt: -6, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 } });
  const shut = clamp((t - 18) / 10);
  const chest = p.y - 84 * sc;
  return (
    <g transform={`${camT(960, 540, kf(t, [[0, 1.8], [len, 1.94]]))} rotate(-5 960 540)`}>
      <rect x={200} y={-400} width={1600} height={1900} fill="#BFB8CC" />
      <rect x={560} y={140} width={760} height={420} rx={110} fill="#E4DDCC" stroke="#A8A094" strokeWidth={8} />
      <path d="M 620 200 Q 950 160 1260 200" stroke="#CFC6B6" strokeWidth={10} fill="none" />
      <Hero look={RAKA} pose={live({ ...p, expr: 'neutral', blink: shut }, t, 20)} rimId="rimBlue" shadow={0} />
      <path d={`M 300 ${chest} Q 950 ${chest - 50} 1600 ${chest + 10} L 1600 1500 L 300 1500 Z`} fill="#4E5E92" stroke="#2A3352" strokeWidth={8} />
      <path d={`M 300 ${chest} Q 950 ${chest - 50} 1600 ${chest + 10}`} stroke="#E4DDCC" strokeWidth={34} fill="none" />
      <LightVeil id="s19veil" lights={[[930, 470, 420]]} o={0.42} />
      <Glow x={1280} y={260} r={460} kind="cool" o={0.3} />
      <Cloud x={1110} y={170} s={0.62} t={t} rain={kf(t, [[0, 0.35], [len, 0.07]])} seed={10} rainLen={60} />
    </g>
  );
};

// ---------- S20: insert: the cloud darkens into a storm; the first red flash ----------
export const S20: React.FC<ShotProps> = ({ t, len }) => {
  const storm = clamp(t / 10);
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.95]]))}>
      <Soft k={1.5} ox={-470} oy={-180} blur={10} dim={0.35}>
        <Study t={t + 520} id="st20" night veil={0.5} />
      </Soft>
      {storm > 0.5 ? <rect x={0} y={-400} width={1920} height={1900} fill="#FF2A3A" opacity={0.12 + 0.12 * (t >= 25 && t < 28 ? 1 : 0)} /> : null}
      <Cloud x={950} y={500} s={2.1} t={t} rain={0.6} storm={storm} seed={11} rainLen={260} flash={t >= 25 && t < 28 ? 1 : 0} />
    </g>
  );
};

// ---------- S21: medium, low angle: under the storm, Raka slams the desk; the papers fly ----------
const SLAM = 93; // the arms go up as "sedih," ends (t 87); the fists land in the pause before "melainkan" (t 95)
export const S21: React.FC<ShotProps> = ({ t, len }) => {
  const slam = clamp((t - SLAM) / 3);
  const tense = breath(t, 28);
  const p = poseAt(t, [
    { f: 0, p: { ...at(960, 640, 1.05), yaw: 0.1, tilt: 0, headTilt: 12, look: -0.2, armL: { a: 14, b: -24 }, armR: { a: 14, b: -24 } } },
    { f: 60, p: { headTilt: 6 } },
    { f: SLAM - 6, p: { headTilt: 2, look: 0 } },
    { f: SLAM - 1, p: { armL: { a: 158, b: 24 }, armR: { a: 158, b: 24 }, squash: -0.03, headTilt: -4 }, ease: easeOut },
    { f: SLAM + 2, p: { armL: { a: 18, b: -30 }, armR: { a: 18, b: -30 }, tilt: 2, headTilt: 10, squash: 0.05 }, ease: easeOut },
    { f: SLAM + 10, p: { squash: 0 } },
  ]);
  const h = headOf(p);
  const fly = clamp((t - SLAM - 1) / 20);
  const shk = t >= SLAM + 2 && t < SLAM + 12 ? Math.sin(t * 2.7) * 10 * (1 - (t - SLAM - 2) / 10) : 0;
  const grow = kf(t, [[0, 0.95], [SLAM, 1.2]]);
  return (
    <g transform={camT(960 + shk, kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 2.0], [len, 2.16]]))}>
      <Study t={t + 560} id="st21" night veil={0.55} />
      <rect x={0} y={-400} width={1920} height={1900} fill="#FF2A3A" opacity={0.04 + 0.08 * clamp(t / SLAM)} />
      <Cloud x={h.x + 20} y={h.y - 230} s={grow} t={t} rain={0.4 + 0.4 * clamp(t / SLAM)} storm={1} seed={12} rainLen={150} flash={t >= SLAM + 1 && t < SLAM + 4 ? 1 : 0} />
      <Hero look={RAKA} pose={live({ ...p, y: p.y + tense * 2, ...faceAt(t, [[0, 'sad'], [SLAM - 5, 'angry']]) }, t, 21)} rimId={t >= SLAM - 5 ? 'rimRed' : 'rimR'} shadow={0} />
      <Desk x0={620} x1={1300} y={700} lamp={false} laptop={false} />
      {fly <= 0 ? <PaperStack x={1060} y={700} n={7} w={150} /> : null}
      {[
        [720, 560, -40],
        [810, 470, 25],
        [1110, 490, -20],
        [1210, 590, 35],
        [960, 690, 6],
      ].map(([x, y, r], i) => (
        fly <= 0 ? null : <Paper key={i} x={960 + (x - 960) * fly + (i - 2) * 40} y={690 + (y - 690) * Math.sin(Math.min(1, fly * 1.4) * Math.PI * 0.5) * (slam > 0 ? 1 : 0)} w={120} rot={r * fly} done={false} />
      ))}
      <Glow x={h.x} y={h.y - 200} r={420} kind="red" o={0.15 + 0.2 * clamp(t / SLAM)} />
    </g>
  );
};

// ---------- S22: insert: "mabuk": a bottle tipped over on the desk beside his slack hand; the storm's light on it ----------
export const S22: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={`${camT(960, 540, kf(t, [[0, 1.8], [len, 1.9]]))} rotate(-4 960 540)`}>
    <Tabletop edge={1400} />
    <rect x={0} y={-400} width={1920} height={1900} fill="#2A1430" opacity={0.45} />
    <Glow x={1000} y={300} r={520} kind="red" o={0.3} />
    <PaperStack x={760} y={260} n={4} w={240} />
    {/* the bottle on its side, a little spilt; the cap rolled away */}
    <g transform={`translate(980 600) rotate(${-24 + 6 * Math.exp(-Math.max(0, t - 12) / 4) * Math.sin(Math.max(0, t - 12) * 1.3) * (t >= 12 ? 1 : 0)})`}>
      <ellipse cx={10} cy={40} rx={150} ry={26} fill="#000" opacity={0.35} />
      <rect x={-130} y={-34} width={200} height={68} rx={22} fill="#3E6A4E" stroke="#121019" strokeWidth={5} />
      <rect x={66} y={-18} width={70} height={36} rx={8} fill="#3E6A4E" stroke="#121019" strokeWidth={5} />
      <rect x={-96} y={-26} width={110} height={52} rx={6} fill="#D9C8A8" opacity={0.85} />
      <path d="M -120 -22 L 50 -22" stroke="#9FD0B0" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
    </g>
    <ellipse cx={1150} cy={700} rx={120} ry={34} fill="#6A3E2A" opacity={0.5} />
    <circle cx={1260} cy={830} r={16} fill="#2A2834" stroke="#121019" strokeWidth={4} />
    <Arm x0={300} y0={1150} x1={760} y1={760} w={120} k={4.6} kind="open" bend={-0.06} />
  </g>
);

// ---------- S23: insert: "ugal-ugalan": a motorbike's speedometer at night, the needle swinging into the red ----------
export const S23: React.FC<ShotProps> = ({ t, len }) => {
  const needle = -120 + 215 * easeOut(clamp((t - 14) / 14)); // swings into the red as "ugal-ugalan" ends
  const cx = 960;
  const cy = 540;
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.8], [len, 1.92]]))}>
      <rect x={0} y={-400} width={1920} height={1900} fill="#0E0C16" />
      {/* street lights streaking past behind the dash */}
      <g filter="url(#blur10)">
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${500 + i * 160} ${-200 + ((t * 30 + i * 140) % 700)} l -40 220`} stroke="#FFC27A" strokeWidth={16} opacity={0.5} strokeLinecap="round" />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={250} fill="#16141E" stroke="#2C2A36" strokeWidth={20} />
      <path d={`M ${cx - 200} ${cy + 120} A 230 230 0 1 1 ${cx + 200} ${cy + 120}`} fill="none" stroke="#3A3846" strokeWidth={16} />
      <path d={`M ${cx + 150} ${cy - 175} A 230 230 0 0 1 ${cx + 200} ${cy + 120}`} fill="none" stroke="#E4544A" strokeWidth={16} />
      {Array.from({ length: 11 }).map((_, i) => {
        const a = ((-120 + i * 24) * Math.PI) / 180;
        return <path key={i} d={`M ${cx + Math.sin(a) * 196} ${cy - Math.cos(a) * 196} L ${cx + Math.sin(a) * 166} ${cy - Math.cos(a) * 166}`} stroke={i >= 9 ? '#E4544A' : '#CFC8D8'} strokeWidth={8} strokeLinecap="round" />;
      })}
      <g transform={`rotate(${needle} ${cx} ${cy})`}>
        <path d={`M ${cx - 8} ${cy} L ${cx} ${cy - 190} L ${cx + 8} ${cy} Z`} fill="#FF7A4A" />
      </g>
      <circle cx={cx} cy={cy} r={26} fill="#2C2A36" stroke="#121019" strokeWidth={5} />
      <Glow x={cx + 160} y={cy - 120} r={260} kind="red" o={0.3} />
    </g>
  );
};

// ---------- schematic people (adults) for S23, S24 and S27 ----------
const ManIcon: React.FC<{ x: number; y: number; s?: number; woman?: boolean; color?: string }> = ({ x, y, s = 1, woman = false, color = SCH.line }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx={0} cy={-84} r={18} />
    {woman ? <path d="M -18 -88 Q -30 -70 -22 -58 M 18 -88 Q 30 -70 22 -58" /> : null}
    <path d={woman ? 'M -16 -58 L 16 -58 L 24 -10 L -24 -10 Z' : 'M -18 -58 L 18 -58 L 16 -10 L -16 -10 Z'} />
    <path d="M -9 -10 L -11 24 M 9 -10 L 11 24 M -18 -54 L -26 -18 M 18 -54 L 26 -18" />
  </g>
);
/** The three male-type symptoms as line icons in a row: an anger zigzag, a bottle, a speedometer. */
const SymptomIcons: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={SCH.live} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
    <path d="M -64 -14 L -54 0 L -62 4 L -50 18" />
    <path d="M -6 -18 L 6 -18 M -4 -18 L -4 -8 Q -12 -4 -12 6 L -12 18 L 12 18 L 12 6 Q 12 -4 4 -8 L 4 -18" />
    <path d="M 44 14 A 20 20 0 1 1 84 14 M 64 14 L 76 -2" />
  </g>
);
const PeoplePan: React.FC<{ woman?: boolean; cloudAt: number; counted: number; showIcons?: boolean }> = ({ woman = false, cloudAt, counted, showIcons = false }) => (
  <g>
    {[-56, 0, 56].map((x, i) => (
      <g key={i}>
        <ManIcon x={x} y={-12} s={0.66} woman={woman} />
        {i === cloudAt ? (
          <g>
            <CloudOutline x={x} y={-104} s={0.2} color={counted > 0.5 ? SCH.live : SCH.dim} dashed={counted <= 0.5} fill={counted > 0.5 ? '#FF8A3D33' : 'none'} />
            {showIcons ? <SymptomIcons x={x - 8} y={-104} s={0.18} o={counted} /> : null}
          </g>
        ) : null}
      </g>
    ))}
  </g>
);

// ---------- S24: schematic, close: the men's side; once the male-type symptoms count, a man's cloud shows ----------
export const S24: React.FC<ShotProps> = ({ t, len }) => {
  const counted = clamp((t - 44) / 6); // lights up in the pause after "dihitung"
  return (
    <g transform={camT(940, 520, kf(t, [[0, 3.2], [len, 3.35]]))}>
      <Schematic t={t} id="sc23" />
      <g transform="translate(940 600)">
        <path d="M -98 0 Q 0 34 98 0 Z" fill="none" stroke={SCH.line} strokeWidth={5} />
        <PeoplePan cloudAt={-1} counted={counted} />
        {/* the middle man's cloud, close: the three icons light up inside it */}
        <g transform="translate(0 -170)">
          <CloudOutline x={0} y={0} s={0.62} color={counted > 0.5 ? SCH.live : SCH.dim} dashed={counted <= 0.5} fill={counted > 0.5 ? '#FF8A3D22' : 'none'} w={5} />
          <SymptomIcons x={-12} y={-6} s={0.62} o={0.25 + 0.75 * counted} />
        </g>
      </g>
    </g>
  );
};

// ---------- S25: schematic, wide: the same balance as S11, now with grown-ups: one in three on each side; level ----------
export const S25: React.FC<ShotProps> = ({ t, len }) => {
  const tilt = 5 * (1 - easeOut(clamp((t - 28) / 16))); // level by "sama banyaknya" (t 43)
  return (
    <g transform={camT(950, 590, kf(t, [[0, 1.85], [len, 2.0]]))}>
      <Schematic t={t + 40} id="sc24" />
      <Balance t={t + 20} tilt={tilt} left={<PeoplePan cloudAt={1} counted={1} />} right={<PeoplePan woman cloudAt={1} counted={1} />} />
    </g>
  );
};

// ---------- S26: medium, the landing: Dimas outside Raka's shut door, reading his phone: no answer ----------
const ClosedDoor: React.FC = () => (
  <g>
    <rect x={40} y={130} width={220} height={292} fill="#4A3C48" />
    <rect x={56} y={146} width={188} height={276} fill="#3A2E3A" />
    <rect x={72} y={166} width={156} height={100} fill="none" stroke="#2C232E" strokeWidth={6} />
    <rect x={72} y={286} width={156} height={116} fill="none" stroke="#2C232E" strokeWidth={6} />
    <circle cx={222} cy={290} r={8} fill="#C9A46A" />
    <rect x={56} y={416} width={188} height={6} fill="#FFC98A" />
    <polygon points="56,422 244,422 290,440 20,440" fill="#FFC98A" opacity={0.18} style={{ mixBlendMode: 'screen' }} />
  </g>
);
export const S26: React.FC<ShotProps> = ({ t, len }) => {
  const p = poseAt(t, [{ f: 0, p: { ...standOn(330, 420, 0.95), yaw: -0.35, look: -0.4, headTilt: 10, armL: { a: 40, b: -80 }, armR: { a: 36, b: -84 } } }]);
  const hand = toWorld(p, joints(p).armL.end);
  return (
    <g transform={camT(kf(t, [[0, 250], [len, 255]]), 290, kf(t, [[0, 2.05], [len, 2.21]]))}>
      <Stairwell t={t + 620} id="sw25" />
      <ClosedDoor />
      <Hero look={DIMAS} pose={live({ ...p, ...faceAt(t, [[0, 'worried']]) }, t, 22)} rimId="rimL" shadow={0.5} />
      <g transform={`translate(${hand.x + 10} ${hand.y - 26}) rotate(-12)`}>
        <circle cx={0} cy={0} r={70} fill="url(#g3cool)" opacity={0.4} style={{ mixBlendMode: 'screen' }} />
        <rect x={-14} y={-28} width={28} height={56} rx={6} fill="#16151C" stroke="#3A3846" strokeWidth={3} />
        <rect x={-10} y={-24} width={20} height={48} rx={4} fill="#3A4A6E" />
      </g>
    </g>
  );
};

// ---------- S27: insert: Dimas's knuckles stop a hand's breadth from the door ----------
export const S27: React.FC<ShotProps> = ({ t, len }) => {
  const reach = kf(t, [[0, 0], [8, 1], [12, 0.92]], easeOut);
  const lower = easeOut(clamp((t - 18) / 16));
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.94]]))}>
      {/* the door, close: painted panels lit warm from the stairwell's lamp */}
      <rect x={300} y={-400} width={1400} height={1900} fill="#3A2E3A" />
      <rect x={760} y={-200} width={700} height={560} fill="none" stroke="#2C232E" strokeWidth={22} />
      <rect x={760} y={460} width={700} height={760} fill="none" stroke="#2C232E" strokeWidth={22} />
      <path d="M 760 -200 L 760 360" stroke="#FFB46A" strokeWidth={4} opacity={0.3} />
      <rect x={300} y={1040} width={1400} height={18} fill="#FFC98A" opacity={0.6} />
      <Glow x={600} y={300} r={700} o={0.25} />
      <Arm x0={200} y0={900 + 120 * lower} x1={720 + 120 * reach - 90 * lower} y1={520 - 20 * reach + 200 * lower} w={120} k={4.8} look={DIMAS} kind={t < 16 ? 'fist' : 'open'} bend={0.12} />
    </g>
  );
};

// ---------- S28: schematic: 25 students; 21 walk to the controller, 4 to the speech bubble ----------
export const S28: React.FC<ShotProps> = ({ t, len }) => {
  const go = easeOut(clamp((t - 40) / 50)); // the students walk during "delapan puluh empat persen mahasiswa pria"
  const start = (i: number) => ({ x: 940 + ((i % 5) - 2) * 50, y: 480 + Math.floor(i / 5) * 70 });
  const end = (i: number) =>
    i < 21 ? { x: 850 + ((i % 7) - 3) * 38, y: 500 + Math.floor(i / 7) * 74 } : { x: 1080 + ((i - 21) % 2) * 44 - 22, y: 500 + Math.floor((i - 21) / 2) * 74 };
  return (
    <g transform={camT(960, 590, kf(t, [[0, 1.95], [len, 2.11]]))}>
      <Schematic t={t + 60} id="sc27" />
      {/* the two choices: a game controller and a speech bubble */}
      <g transform="translate(850 360) scale(0.78)" stroke={SCH.live} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.3 + 0.7 * go}>
        <path d="M -70 -20 Q -80 -40 -50 -40 L 50 -40 Q 80 -40 70 -20 L 82 24 Q 86 44 64 40 L 40 12 L -40 12 L -64 40 Q -86 44 -82 24 Z" />
        <path d="M -46 -22 L -46 -2 M -56 -12 L -36 -12" />
        <circle cx={42} cy={-18} r={5} fill={SCH.live} />
        <circle cx={56} cy={-6} r={5} fill={SCH.live} />
      </g>
      <g transform="translate(1080 360) scale(0.7)" stroke={SCH.line} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.3 + 0.7 * go}>
        <path d="M -60 -44 L 60 -44 Q 76 -44 76 -28 L 76 14 Q 76 30 60 30 L -10 30 L -34 52 L -30 30 L -60 30 Q -76 30 -76 14 L -76 -28 Q -76 -44 -60 -44 Z" />
        <path d="M -40 -14 L 40 -14 M -40 6 L 18 6" />
      </g>
      {Array.from({ length: 25 }).map((_, i) => {
        const a = start(i);
        const b = end(i);
        const k = clamp(go * 1.2 - (i % 5) * 0.04);
        return <ManIcon key={i} x={a.x + (b.x - a.x) * k} y={a.y + (b.y - a.y) * k} s={0.4} color={i < 21 ? SCH.live : SCH.line} />;
      })}
    </g>
  );
};

// ---------- S29: wide, his room: Dimas in the doorway holding up two controllers; Raka in bed looks up ----------
const Pad: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -34 -10 Q -40 -22 -24 -22 L 24 -22 Q 40 -22 34 -10 L 40 12 Q 42 22 32 20 L 20 6 L -20 6 L -32 20 Q -42 22 -40 12 Z" fill="#23202C" stroke="#0E0C14" strokeWidth={3} />
    <path d="M -24 -12 L -24 0 M -30 -6 L -18 -6" stroke="#7FA0D0" strokeWidth={3} strokeLinecap="round" />
    <circle cx={20} cy={-10} r={3} fill="#E06A5A" />
    <circle cx={28} cy={-3} r={3} fill="#4CC774" />
  </g>
);
export const S29: React.FC<ShotProps> = ({ t, len }) => {
  const sit = (() => {
    const p = BEDROOM.P(0.2, 0.77, 0.085);
    return { x: p.x, y: p.y, scale: (0.62 * 422 * BEDROOM.s(0.085)) / 378 };
  })();
  const raka = at(sit.x, sit.y, sit.scale, { yaw: 0.45, look: 0.9, headTilt: -4, armL: { a: 20, b: -20 }, armR: { a: 20, b: -20 } });
  const ds = stand(BEDROOM, 0.45, 0.5);
  const dimas = poseAt(t, [
    { f: 0, p: { ...at(ds.x, ds.y, ds.scale), yaw: -0.45, look: -0.8, armL: { a: 60, b: 40 }, armR: { a: 10, b: -8 } } },
    { f: 10, p: { armL: { a: 128, b: 30 } }, ease: easeOut },
  ]);
  const hand = toWorld(dimas, joints(dimas).armL.end);
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 806]]), 560, kf(t, [[0, 1.9], [len, 2.05]]))}>
      <Bedroom t={t + 660} id="b28" duvet={false} lamp={0.7} clock="23:58" crossed={0} veil={0.42} />
      <Hero look={RAKA} pose={live({ ...raka, ...faceAt(t, [[0, 'sad'], [16, 'neutral']]) }, t, 23)} rimId="rimR" shadow={0} />
      <BedDuvet from={0.12} knees={0.6} />
      <Cloud x={sit.x - 20} y={sit.y - 290 * sit.scale - 40} s={0.4} t={t} rain={0.3} seed={14} rainLen={60} />
      <Hero look={DIMAS} pose={live({ ...dimas, ...faceAt(t, [[0, 'smile']]) }, t, 24)} rimId="rimR" shadow={0.4} />
      <Pad x={hand.x - 6} y={hand.y - 18} s={1.1} rot={-10} />
      <Pad x={hand.x + 30} y={hand.y - 4} s={1.1} rot={12} />
    </g>
  );
};

// ---------- S30: insert: Raka's hand takes the controller from Dimas's ----------
export const S30: React.FC<ShotProps> = ({ t, len }) => {
  const take = easeOut(clamp((t - 30) / 13)); // the hand-over lands after "ngobrol"
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 1.94]]))}>
      <g filter="url(#blur6)">
        <rect x={200} y={-400} width={1600} height={1900} fill="#3E4C7A" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M 200 ${-200 + i * 170} Q 900 ${-140 + i * 170 + (i % 2 ? 40 : -30)} 1800 ${-220 + i * 170}`} stroke="#34406A" strokeWidth={26} fill="none" opacity={0.7} />
        ))}
      </g>
      <Glow x={960} y={520} r={600} o={0.3} />
      <Arm x0={300} y0={1100} x1={870} y1={560} w={120} k={4.6} look={DIMAS} kind="open" bend={-0.1} />
      <Pad x={960 + 20 * take} y={520} s={4.2} rot={-8 + 8 * take} />
      <Arm x0={1600} y0={1150} x1={1080 - 30 * take} y1={600 - 20 * take} w={120} k={4.6} look={RAKA} kind="open" bend={0.1} />
    </g>
  );
};

// ---------- S31: two-shot from behind the TV: side by side on the floor, playing; their faces lit blue ----------
const TV_LIGHT = (t: number) => 0.8 + 0.2 * Math.sin(t / 3.1) * Math.sin(t / 1.7);
export const S31: React.FC<ShotProps> = ({ t, len }) => {
  const lit = TV_LIGHT(t);
  const play = Math.sin(t / 2.4) * 3;
  const raka = at(868, 830, 1.45, { yaw: 0.05, look: 0.1, armL: { a: 38, b: -112 + play }, armR: { a: 38, b: -112 - play } });
  const dimas = at(1058, 836, 1.45, { yaw: -0.05, look: -0.05, headTilt: -4, armL: { a: 38, b: -112 - play }, armR: { a: 38, b: -112 + play } });
  const rh = headOf(raka);
  const handsR = toWorld(raka, joints(raka).armR.end);
  const handsD = toWorld(dimas, joints(dimas).armR.end);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 958]]), 560, kf(t, [[0, 2.0], [len, 2.08]]))}>
      <Soft k={1.25} ox={-300} oy={-60} blur={6} dim={0.35}>
        <Bedroom t={t + 700} id="b30" lamp={0.2} clock="00:17" crossed={0} veil={0.5} />
      </Soft>
      {/* the bed's side behind them: they sit on the floor and lean back on it */}
      <rect x={560} y={690} width={800} height={60} rx={14} fill="#4E5E92" />
      <rect x={560} y={740} width={800} height={400} fill="#3E4C7A" />
      <path d="M 560 692 L 1360 692" stroke="#E4DDCC" strokeWidth={10} opacity={0.6} />
      <Cloud x={rh.x - 30} y={rh.y - 190} s={0.42} t={t} rain={0.15} seed={15} rainLen={50} />
      <Hero look={RAKA} pose={live({ ...raka, ...faceAt(t, [[0, 'neutral']]) }, t, 25)} rimId="rimBlue" shadow={0} />
      <Hero look={DIMAS} pose={live({ ...dimas, ...faceAt(t, [[0, 'smile']]) }, t, 26)} rimId="rimBlueL" shadow={0} />
      <Pad x={handsR.x - 40} y={handsR.y + 4} s={1.6} />
      <Pad x={handsD.x - 40} y={handsD.y + 4} s={1.6} />
      {/* the screen's light on them, and the TV's dark back in the near foreground */}
      <ellipse cx={960} cy={560} rx={420} ry={360} fill="#7FB0FF" opacity={0.14 * lit} style={{ mixBlendMode: 'screen' }} />
      <Foreground blur={10}>
        <rect x={560} y={800} width={800} height={400} rx={12} fill="#0B0A12" />
        <rect x={600} y={796} width={720} height={8} fill="#7FB0FF" opacity={0.5} />
      </Foreground>
    </g>
  );
};

// ---------- S32: side two-shot on the floor against the bed: Raka talks, eyes still on the game; Dimas listens.
// Raka's cloud drizzles and shrinks; Dimas has a small cloud of his own ----------
export const S32: React.FC<ShotProps> = ({ t, len }) => {
  const floor = 840;
  const seat = (x: number, sc: number, extra: Partial<Pose>) =>
    at(x, floor - 10 * sc, sc, { yaw: 0.7, facing: 1, legL: { a: 122, b: -150 }, legR: { a: 116, b: -146 }, armL: { a: 58, b: -46 }, armR: { a: 62, b: -40 }, ...extra });
  const raka = seat(800, 1.15, { look: 0.8, headTilt: 4 });
  const dimas = seat(1060, 1.15, { yaw: 0.35, look: -0.9, headTilt: -6 });
  const rh = headOf(raka);
  const dh = headOf(dimas);
  const hr = toWorld(raka, joints(raka).armR.end);
  const hd = toWorld(dimas, joints(dimas).armR.end);
  const shrink = kf(t, [[0, 0.55], [24, 0.5], [56, 0.24]]);
  return (
    <g transform={camT(940, 620, kf(t, [[0, 2.0], [len, 2.16]]))}>
      <Soft k={1.25} ox={-300} oy={-60} blur={6} dim={0.4}>
        <Bedroom t={t + 740} id="b32" lamp={0.15} clock="00:24" crossed={0} veil={0.5} />
      </Soft>
      {/* the side of the bed they lean on */}
      <rect x={560} y={600} width={760} height={60} rx={14} fill="#4E5E92" />
      <rect x={560} y={650} width={760} height={220} fill="#3E4C7A" />
      <rect x={300} y={floor} width={1300} height={400} fill="#2A2232" />
      <Cloud x={rh.x - 10} y={rh.y - 175 + 40 * (0.55 - shrink)} s={shrink} t={t} rain={kf(t, [[0, 0.5], [24, 0.45], [46, 0]])} seed={17} rainLen={70} o={kf(t, [[0, 1], [56, 0.75]])} />
      <Hero look={RAKA} pose={live({ ...raka, ...faceAt(t, [[0, 'sad'], [12, 'talk']]) }, t, 27)} rimId="rimBlue" shadow={0.4} />
      <Hero look={DIMAS} pose={live({ ...dimas, ...faceAt(t, [[0, 'neutral']]) }, t, 28)} rimId="rimBlue" shadow={0.4} />
      <Pad x={hr.x + 10} y={hr.y - 4} s={1.3} rot={-10} />
      <Pad x={hd.x + 10} y={hd.y - 4} s={1.3} rot={-10} />
      {/* the TV's light from the right */}
      <Glow x={1300} y={520} r={520} kind="cool" o={0.35} />
    </g>
  );
};

// ---------- S33: close-up: Raka turns to us with a small smile; what is left of his cloud drifts up and thins out ----------
export const S33: React.FC<ShotProps> = ({ t, len }) => {
  const p = poseAt(t, [
    { f: 0, p: { ...headAt(910, 470, 2.75), yaw: 0.45, look: 0.7, headTilt: 2, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 } } },
    { f: 16, p: { yaw: 0.06, look: 0, headTilt: -3 } },
  ]);
  const h = headOf(p);
  const drift = kf(t, [[0, 0], [len, 1]]);
  const fade = clamp((t - (len - 16)) / 16);
  return (
    <g>
    <g transform={camT(kf(t, [[0, 960], [len, 952]]), 540, kf(t, [[0, 1.8], [len, 1.92]]))}>
      <Soft k={1.3} ox={-380} oy={-160} blur={10} dim={0.32}>
        <Bedroom t={t + 780} id="b33" lamp={0.25} clock="00:31" crossed={0} veil={0.5} />
      </Soft>
      <Cloud x={h.x} y={h.y - 235 - 30 * drift} s={0.24 - 0.06 * drift} t={t} seed={18} o={0.9 - 0.55 * drift} />
      <Hero look={RAKA} pose={live({ ...p, ...faceAt(t, [[0, 'neutral'], [82, 'smile']]) }, t, 29)} rimId="rimBlue" shadow={0} />
      <ellipse cx={1100} cy={520} rx={360} ry={420} fill="#7FB0FF" opacity={0.08} style={{ mixBlendMode: 'screen' }} />
    </g>
    {fade > 0 ? <rect x={0} y={-420} width={1920} height={1920} fill="#000" opacity={fade} /> : null}
    </g>
  );
};

export const _unused = { LAMP, SchoolDesk, CLS, Phone, HEAD, Banister };

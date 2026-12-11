import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Hero, basePose, Pose, LOOKS, Expr, HEAD, KitDefs, SetDefs, Study, FONT } from './engine';

// Pip's model sheet: the hero look (LOOKS.pipHood) as a turnaround, a close-up, every expression and the two hands,
// over a soft set so contrast is judged in place. Render it after any change to the rig or to Pip's looks:
//   npx remotion still src/index.ts PipSheet out/pip.png

const Label: React.FC<{ x: number; y: number; text: string; size?: number }> = ({ x, y, text, size = 22 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT.ui} fontSize={size} fill="#F6EFE3" letterSpacing={2} opacity={0.85}>
    {text}
  </text>
);
const P = (o: Partial<Pose>): Pose => ({ ...basePose, ...o });
const EXPRS: Expr[] = ['neutral', 'happy', 'smug', 'shock', 'worried', 'oops', 'cool', 'dizzy', 'tired'];
const TURN: { name: string; yaw: number; look: number }[] = [
  { name: 'PROFILE L', yaw: -1, look: -1 },
  { name: '3/4 L', yaw: -0.45, look: -0.6 },
  { name: 'FRONT', yaw: 0, look: 0 },
  { name: '3/4 R', yaw: 0.45, look: 0.6 },
  { name: 'PROFILE R', yaw: 1, look: 1 },
];

/** Hip y that puts the head's centre at `headY` for a figure at scale `s`. */
const hipFor = (headY: number, s: number) => headY - HEAD.y * s;

export const PipSheet: React.FC<{ look?: keyof typeof LOOKS }> = ({ look = 'pipHood' }) => {
  const L = LOOKS[look];
  const bustW = 205;
  return (
    <AbsoluteFill style={{ backgroundColor: '#14101C' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <KitDefs />
        <SetDefs />
        <defs>
          <clipPath id="pipClose">
            <rect x={1130} y={36} width={750} height={500} rx={18} />
          </clipPath>
          {EXPRS.map((e, i) => (
            <clipPath key={e} id={`pipBust${i}`}>
              <rect x={28 + i * bustW + 6} y={606} width={bustW - 12} height={300} rx={14} />
            </clipPath>
          ))}
        </defs>
        <g filter="url(#blur10)">
          <Study t={0} id="pipsheet" />
        </g>
        <rect width={1920} height={1080} fill="#0B0816" opacity={0.4} />

        {/* turnaround, crowns level */}
        {TURN.map((q, i) => {
          const x = 130 + i * 205;
          return (
            <g key={q.name}>
              <Hero look={L} pose={P({ x, y: 360, scale: 0.8, yaw: q.yaw, look: q.look, facing: q.yaw < 0 ? -1 : 1 })} shadow={0.6} />
              <Label x={x} y={540} text={q.name} />
            </g>
          );
        })}

        {/* the close-up the films cut to: three-quarter, head and shoulders */}
        <rect x={1130} y={36} width={750} height={500} rx={18} fill="#0B0816" opacity={0.35} />
        <g clipPath="url(#pipClose)">
          <Hero look={L} pose={P({ x: 1505, y: hipFor(300, 2.1), scale: 2.1, yaw: 0.25, look: 0.3, expr: 'neutral' })} shadow={0} />
        </g>
        <Label x={1505} y={572} text="CLOSE-UP" />

        {/* every face, as a bust */}
        {EXPRS.map((e, i) => {
          const cx = 28 + i * bustW + bustW / 2;
          return (
            <g key={e}>
              <rect x={28 + i * bustW + 6} y={606} width={bustW - 12} height={300} rx={14} fill="#0B0816" opacity={0.35} />
              <g clipPath={`url(#pipBust${i})`}>
                <Hero look={L} pose={P({ x: cx, y: hipFor(770, 1.05), scale: 1.05, yaw: i % 2 ? -0.2 : 0.2, look: i % 2 ? -0.3 : 0.3, expr: e, glasses: e === 'cool' ? 1 : 0 })} shadow={0} />
              </g>
              <Label x={cx} y={940} text={e.toUpperCase()} />
            </g>
          );
        })}

        <Label x={960} y={1040} text={`${look.toUpperCase()} · MODEL SHEET`} size={20} />
      </svg>
    </AbsoluteFill>
  );
};

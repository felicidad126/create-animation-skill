import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Hero, KitDefs, SetDefs, FONT, Pose, Look, poseAt, basePose } from '../../engine';
import { HERO_LOOK, OLD_LOOK, SIT, onKnees, hugging, ikArm, knee, handR, headAt, Sitter, HandPhone, InsertHand, mixXY } from './cast';
import { EV } from './story';

// The model sheet for "jangan-telepon": every pose the film uses, on the one rig, at one scale (head radius 62), on the
// set's own colours, old look above and the revised look below; then the insert hand against the rig's own hand.
//   npx remotion still src/index.ts JanganTeleponModel out/jangan-telepon/model-sheet.png

const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string }> = ({ x, y, text, size = 22, color = '#F6EFE3' }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT.ui} fontSize={size} fill={color} letterSpacing={1.5}>
    {text}
  </text>
);

const SLOT = 250;
const seatAt = (x: number, floor: number, over: Partial<Pose> = {}): Pose => poseAt(0, [{ f: 0, p: { ...basePose, ...SIT, x, y: floor - 22, scale: 1, ...over } }]);
const standAt = (x: number, floor: number, over: Partial<Pose> = {}): Pose => ({ ...basePose, x, y: floor - 140, scale: 1, expr: 'neutral', ...over });

const Row: React.FC<{ y: number; look: Look; title: string }> = ({ y, look, title }) => {
  const floor = y + 410;
  const x = (i: number) => 150 + i * SLOT;
  const items: { name: string; el: React.ReactNode }[] = [];
  items.push({ name: 'depan', el: <Hero look={look} pose={standAt(x(0), floor, { yaw: 0 })} rimId="rimBlue" shadow={0.6} /> });
  items.push({ name: '3/4', el: <Hero look={look} pose={standAt(x(1), floor, { yaw: 0.45, look: 0.4 })} rimId="rimBlue" shadow={0.6} /> });
  items.push({ name: 'profil', el: <Hero look={look} pose={standAt(x(2), floor, { yaw: 0.9, look: 0.6 })} rimId="rimBlue" shadow={0.6} /> });
  items.push({ name: 'duduk (S2)', el: <Sitter look={look} p={onKnees(seatAt(x(3) - 30, floor, { headTilt: 12, look: 0.55 }))} floor={floor} rim="rimBlue" /> });
  items.push({ name: 'peluk lutut (S5-6)', el: <Sitter look={look} p={hugging(seatAt(x(4) - 30, floor, { tilt: 32, headTilt: 26, look: 0, expr: 'tired', blink: 1 }))} floor={floor} rim="rimBlue" /> });
  {
    const b = seatAt(x(5) - 50, floor, { tilt: 40, headTilt: 16, look: 0.9 });
    const p = { ...onKnees(b), armR: ikArm(b, 1, { x: b.x + 70, y: floor - 6 }) };
    items.push({ name: 'meraih (S7)', el: <Sitter look={look} p={p} floor={floor} rim="rimBlue" /> });
  }
  {
    const b = seatAt(x(6) - 30, floor, { tilt: -5, headTilt: 12, look: 0.7, expr: 'worried' });
    const head = headAt(b);
    const p = { ...onKnees(b), armR: ikArm(b, 1, { x: head.x + 70, y: head.y + 108 }) };
    const h = handR(p);
    items.push({
      name: 'ponsel (S7)',
      el: (
        <g>
          <Sitter look={look} p={p} floor={floor} rim="rimBlue" />
          <HandPhone at={{ x: h.x + 2, y: h.y + 6 }} s={1} rot={-8} f={EV.decline - 20} />
        </g>
      ),
    });
  }
  {
    const b = seatAt(x(7) - 50, floor, { tilt: 36, headTilt: 12, look: 0.8, expr: 'neutral' });
    const kR = knee(b, 1);
    const p = { ...onKnees(b), armR: ikArm(b, 1, mixXY({ x: kR.x, y: kR.y }, { x: b.x + 105, y: floor - 8 }, 1)) };
    items.push({ name: 'saklar (S12)', el: <Sitter look={look} p={p} floor={floor} rim="rimR" /> });
  }
  items.push({ name: 'lega (S13)', el: <Sitter look={look} p={onKnees(seatAt(x(8) - 30, floor, { tilt: -11, headTilt: -8, look: 0.9, yaw: 0.85, expr: 'neutral', blink: 1, legL: { a: 112, b: -78 }, legR: { a: 124, b: -104 } }))} floor={floor} rim="rimR" /> });
  return (
    <g>
      <rect x={20} y={y} width={2360} height={410} fill="#2F3350" />
      <rect x={20} y={floor} width={2360} height={90} fill="#3A2C30" />
      <text x={2360} y={y + 34} textAnchor="end" fontFamily={FONT.title} fontWeight={700} fontSize={28} fill="#FFC98A">
        {title}
      </text>
      {items.map((it, i) => (
        <g key={i}>
          {it.el}
          <Label x={x(i)} y={floor + 60} text={it.name} />
        </g>
      ))}
    </g>
  );
};

export const ModelSheet: React.FC = () => {
  // the rig's own hand at scale 4 (cropped from a figure), beside the insert hand at k = 4: they must be the same drawing
  const big: Pose = { ...basePose, x: 1820, y: 1560, scale: 4, yaw: 0.9, armR: { a: 70, b: -30 }, expr: 'neutral' };
  const h = handR(big);
  return (
    <AbsoluteFill style={{ backgroundColor: '#14101C' }}>
      <svg width={2400} height={1700} viewBox="0 0 2400 1700">
        <KitDefs />
        <SetDefs />
        <Label x={1200} y={44} text="MODEL SHEET · tokoh yang sama, rig yang sama, skala kepala sama (r 62)" size={28} />
        <Row y={64} look={OLD_LOOK} title="v1 (storyboard sebelumnya)" />
        <Row y={590} look={HERO_LOOK} title="v2 (revisi)" />
        <rect x={20} y={1210} width={2360} height={470} fill="#1E2034" />
        <text x={40} y={1250} fontFamily={FONT.title} fontWeight={700} fontSize={28} fill="#FFC98A">
          Tangan di insert = konstruksi tangan rig yang sama, diperbesar (S8 k=6.5, S10 k=5.5, S11 k=7)
        </text>
        <Label x={420} y={1660} text="v1: lengan insert lama (tiang + mitten kecil)" />
        <g>
          <path d="M 180 1600 L 560 1360" stroke="#121019" strokeWidth={148} strokeLinecap="butt" />
          <path d="M 180 1600 L 560 1360" stroke="#3A3650" strokeWidth={132} strokeLinecap="butt" />
          <ellipse cx={600} cy={1340} rx={50} ry={64} fill="#F6EFE3" stroke="#121019" strokeWidth={9} transform="rotate(58 600 1340)" />
        </g>
        <Label x={1150} y={1660} text="v2: tangan insert (k = 4)" />
        <InsertHand from={{ x: 900, y: 1600 }} at={{ x: 1240, y: 1360 }} k={4} side={1} />
        <Label x={1900} y={1660} text="rig asli di skala 4 (pembanding)" />
        <defs>
          <clipPath id="bigclip">
            <rect x={1600} y={1290} width={600} height={340} />
          </clipPath>
        </defs>
        <g clipPath="url(#bigclip)">
          <rect x={1600} y={1290} width={600} height={340} fill="#2F3350" />
          <g transform={`translate(${1900 - h.x} ${1460 - h.y})`}>
            <Hero look={HERO_LOOK} pose={big} rimId="rimBlue" shadow={0} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

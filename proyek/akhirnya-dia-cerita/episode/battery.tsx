import React from 'react';
import { clamp, easeInOut, lerp, FONT } from '../../engine';
import { INK } from './cast';

// The battery over Arga's head: the film's one saturated colour. It drops only after "aku baik" is sent, never when
// the trouble arrives. Drawn in the cast's line weight, not as a glossy game HUD.

export const BAT = { green: '#4FD27A', yellow: '#F2C94C', red: '#FF4B4B', dead: '#6A6F82', outline: '#EEF1F8' };

/** Battery state at a moment: level 0..100 shown, colour, outline colour, opacity of the fill (for blinks), bolt. */
export type BatState = { level: number; num: number; color: string; outline: string; fillO: number; bolt: number; boltPulse?: number; wave?: number };

const colorFor = (lv: number) => (lv > 55 ? BAT.green : lv > 20 ? BAT.yellow : BAT.red);

/** A drain from `a` to `b` percent starting at frame `at`, 18 frames (0.6 s), the number counting down with it. */
export const drain = (t: number, at: number, a: number, b: number): BatState => {
  const u = clamp((t - at) / 18);
  const lv = lerp(a, b, easeInOut(u));
  const wave = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
  return { level: lv, num: Math.round(lv), color: colorFor(lv), outline: BAT.outline, fillO: 1, bolt: 0, wave };
};
export const steady = (lv: number): BatState => ({ level: lv, num: lv, color: colorFor(lv), outline: BAT.outline, fillO: 1, bolt: 0 });
/** 10 %: red, blinking once a second (a soft on-off, never a one-frame pop). */
export const lowBlink = (t: number, from: number): BatState => {
  const k = t < from ? 0 : ((t - from) % 30) / 30;
  const fo = k < 0.45 ? 1 : k < 0.55 ? 1 - (k - 0.45) / 0.1 : k < 0.9 ? 0 : (k - 0.9) / 0.1;
  return { level: 10, num: 10, color: BAT.red, outline: BAT.outline, fillO: t < from ? 1 : 0.25 + 0.75 * fo, bolt: 0 };
};
/** The death: two quick blinks from `at`, then empty grey for good. */
export const death = (t: number, at: number): BatState => {
  if (t < at) return lowBlink(t, at - 60);
  const k = t - at;
  if (k < 20) {
    const on = k < 4 || (k >= 8 && k < 12) ? 1 : 0.1;
    return { level: 10, num: 10, color: BAT.red, outline: BAT.outline, fillO: on, bolt: 0 };
  }
  const u = clamp((k - 20) / 10);
  return { level: lerp(10, 0, u), num: u < 0.3 ? 10 : 0, color: BAT.red, outline: u < 1 ? BAT.outline : BAT.dead, fillO: 1 - u, bolt: 0 };
};
export const dead = (): BatState => ({ level: 0, num: 0, color: BAT.red, outline: BAT.dead, fillO: 0, bolt: 0 });
/** 1 %: a hairline of green with a small bolt; the outline turns white again. Calm, no blink. */
export const one = (t: number, at: number, pulse = false): BatState => {
  const u = clamp((t - at) / 16);
  return { level: lerp(0, 4, easeInOut(u)), num: u > 0.4 ? 1 : 0, color: BAT.green, outline: u > 0.3 ? BAT.outline : BAT.dead, fillO: 1, bolt: easeInOut(clamp((t - at - 6) / 10)), boltPulse: pulse ? 0.5 + 0.5 * Math.sin(t / 14) : 1 };
};

/**
 * The icon: centre (x, y), width w (height is 0.42 w), percent text to the right. `pop` scales it in with a bounce
 * (0..1 progress of the appear).
 */
export const Battery: React.FC<{ x: number; y: number; w: number; s: BatState; pop?: number; glow?: number; num?: boolean }> = ({ x, y, w, s, pop = 1, glow = 0, num = true }) => {
  const h = w * 0.42;
  const sw = w * 0.055;
  const inner = { x: -w / 2 + sw * 1.6, y: -h / 2 + sw * 1.6, w: w - sw * 3.2, h: h - sw * 3.2 };
  const fillW = Math.max(0, (inner.w * s.level) / 100);
  const k = pop >= 1 ? 1 : pop <= 0 ? 0 : 1 + Math.sin(pop * Math.PI * 1.5) * (1 - pop) * 0.35;
  const wave = (s.wave ?? 0) * h * 0.18;
  const fx = inner.x + fillW;
  const fillPath =
    fillW <= 0.5
      ? ''
      : `M ${inner.x} ${inner.y} L ${fx + wave} ${inner.y} Q ${fx - wave} ${inner.y + inner.h / 2} ${fx + wave} ${inner.y + inner.h} L ${inner.x} ${inner.y + inner.h} Z`;
  const showGlow = s.fillO > 0.05 && s.level > 0.5 && glow > 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop <= 0 ? 0.001 : k})`} opacity={pop <= 0 ? 0 : Math.min(1, pop * 3)}>
      {showGlow ? <ellipse cx={0} cy={0} rx={w * 0.9} ry={h * 1.3} fill={s.color} opacity={0.14 * s.fillO * glow} style={{ mixBlendMode: 'screen' }} /> : null}
      {/* dark under-stroke so it reads on any set, then the light outline */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.22} fill="#0B0D16" fillOpacity={0.55} stroke={INK} strokeWidth={sw * 2.2} />
      <rect x={w / 2 + sw * 0.6} y={-h * 0.2} width={w * 0.07} height={h * 0.4} rx={w * 0.02} fill={s.outline} stroke={INK} strokeWidth={sw * 0.9} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.22} fill="none" stroke={s.outline} strokeWidth={sw} />
      {fillPath ? <path d={fillPath} fill={s.color} opacity={s.fillO} /> : null}
      {/* segment marks: the level reads as four cells */}
      {[1, 2, 3].map((i) => (
        <line key={i} x1={inner.x + (inner.w * i) / 4} y1={inner.y - 1} x2={inner.x + (inner.w * i) / 4} y2={inner.y + inner.h + 1} stroke="#0B0D16" strokeWidth={sw * 0.9} opacity={0.75} />
      ))}
      {s.bolt > 0.01 ? (
        <g transform={`translate(${-w * 0.02} 0) scale(${(w / 120) * (0.8 + 0.2 * (s.boltPulse ?? 1))})`} opacity={s.bolt}>
          <path d="M 6 -22 L -10 3 L 0 3 L -5 22 L 12 -4 L 2 -4 Z" fill={BAT.green} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
      ) : null}
      {num ? (
        <text
          x={w / 2 + w * 0.17}
          y={h * 0.33}
          fontFamily={FONT.title}
          fontWeight={800}
          fontSize={h * 0.95}
          fill={s.outline === BAT.dead ? BAT.dead : '#F4F6FB'}
          stroke={INK}
          strokeWidth={sw * 1.4}
          paintOrder="stroke"
        >
          {`${s.num}%`}
        </text>
      ) : null}
    </g>
  );
};

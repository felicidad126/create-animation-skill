import React from 'react';
import { clamp, backOut, FONT, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';

// Timing helpers cued to the voice (so the film follows any narration: re-time it and everything moves with it),
// and the headline: the big text in the upper third that the script asks for on every beat.

const TL = timeline as Timeline;
type W = { w: string; s: number; e: number; p?: string };
const WORDS = words as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Global frame where the n-th occurrence of a word starts (falls back to 0 if the word is missing). */
export const wf = (w: string, n = 1) => {
  let k = 0;
  for (const x of WORDS) {
    if (norm(x.w) === norm(w)) {
      k++;
      if (k === n) return Math.round(x.s * TL.fps);
    }
  }
  return 0;
};
/** Global frame where the n-th occurrence of a word ends. */
export const wfe = (w: string, n = 1) => {
  let k = 0;
  for (const x of WORDS) {
    if (norm(x.w) === norm(w)) {
      k++;
      if (k === n) return Math.round(x.e * TL.fps);
    }
  }
  return 0;
};
/** First global frame of a shot. */
export const shotStart = (id: string) => TL.segments.find((s) => s.shot === id)?.a ?? 0;
/** A word's start in a shot's own clock: its first occurrence from the shot's start on (n-th with n > 1). */
export const cueIn = (id: string, w: string, n = 1) => {
  const a = shotStart(id);
  let k = 0;
  for (const x of WORDS) {
    const f = Math.round(x.s * TL.fps);
    if (norm(x.w) === norm(w) && f >= a - 3) {
      k++;
      if (k === n) return f - a;
    }
  }
  return wf(w, n) - a;
};
/** A word's end in a shot's own clock (the pause after it is where hits land). */
export const cueEndIn = (id: string, w: string, n = 1) => {
  const a = shotStart(id);
  let k = 0;
  for (const x of WORDS) {
    if (norm(x.w) === norm(w) && Math.round(x.s * TL.fps) >= a - 3) {
      k++;
      if (k === n) return Math.round(x.e * TL.fps) - a;
    }
  }
  return wfe(w, n) - a;
};
export const FPS = TL.fps;
export const TOTAL = TL.total;

// ---------------------------------------------------------------- the headline
// 9:16 screen coordinates -> the episode's viewBox (x 420..1500, y -420..1500). Text stays inside the safe area:
// below the top 14 % (269 px), clear of the right 14 % (x > 929), above the subtitle line.
const SX = (x: number) => 420 + x;
const SY = (y: number) => -420 + y;
const CX = 492; // centre of the text column (70..915)

type Run = { text: string; accent?: boolean };
type Line = Run[];
type Head = { from: number; lines: Line[]; size: number; corner?: string; stagger?: number[] };

const k = (w: string, n = 1) => wf(w, n) - 2;
export const HEADS = (): Head[] => [
  { from: 0, size: 80, corner: 'Bekasi, 22.00', lines: [[{ text: 'CICAK DI RUMAHMU' }], [{ text: 'SEBESAR ' }, { text: 'KOMODO?', accent: true }, { text: ' 🦎' }]] },
  { from: k('Kabar', 1), size: 66, lines: [[{ text: 'Kabar baiknya:' }], [{ text: 'dia bakal ' }, { text: 'jatuh.', accent: true }]] },
  { from: k('Bulu', 1), size: 66, lines: [[{ text: 'Telapak cicak =' }], [{ text: 'bulu super halus', accent: true }]] },
  { from: k('Seberat', 1), size: 66, lines: [[{ text: 'Seberat manusia?' }], [{ text: '40%', accent: true }, { text: ' kulitnya' }], [{ text: 'harus lengket' }]], stagger: [0, wfe('persen') - k('Seberat'), wfe('persen') - k('Seberat')] },
  { from: k('Jadi', 2), size: 72, lines: [[{ text: 'Jadi dia ' }, { text: 'jatuh.', accent: true }]] },
  { from: k('Tepat', 1), size: 72, lines: [[{ text: 'Tepat di ' }, { text: 'belakangmu.', accent: true }]] },
  {
    from: k('Kabar', 3),
    size: 60,
    lines: [[{ text: 'Kabar buruknya:' }], [{ text: 'ekornya lepas.' }], [{ text: '1 meter lebih.', accent: true }], [{ text: 'Masih gerak.', accent: true }]],
    stagger: [0, k('Ekornya') - k('Kabar', 3), k('Panjangnya') - k('Kabar', 3), k('masih', 1) - k('Kabar', 3)],
  },
  { from: k('Untung', 1), size: 66, lines: [[{ text: 'Kamu lari atau' }], [{ text: 'ambil sapu? 👇', accent: true }]] },
];

const ACCENT = '#FFD447';

export const Headline: React.FC<{ f: number }> = ({ f }) => {
  const heads = HEADS();
  let i = -1;
  heads.forEach((h, j) => {
    if (f >= h.from) i = j;
  });
  if (i < 0) return null;
  const h = heads[i];
  const age = f - h.from;
  const top = h.lines.length > 3 ? 352 : 360;
  const lh = h.size * 1.12;
  return (
    <g style={{ pointerEvents: 'none' }}>
      {h.corner ? (
        <g>
          <rect x={SX(70)} y={SY(286)} width={250} height={46} rx={23} fill="#0B0A12" opacity={0.55} />
          <circle cx={SX(96)} cy={SY(309)} r={7} fill="#FF5A4A" opacity={0.5 + 0.5 * Math.sin(f / 5)} />
          <text x={SX(114)} y={SY(321)} fontFamily={FONT.ui} fontSize={30} fill="#E9EEF7">
            {h.corner}
          </text>
        </g>
      ) : null}
      {h.lines.map((ln, li) => {
        const start = h.stagger ? h.stagger[li] ?? 0 : 0;
        const a = age - start;
        if (a < 0) return null;
        // frame 0 of the film shows the hook fully: no entrance on the very first headline
        const pop = i === 0 ? 1 : clamp(a / 2);
        const sc = i === 0 ? 1 : 0.86 + 0.14 * backOut(clamp(a / 5));
        const y = SY(top + li * lh + h.size * 0.8);
        return (
          <g key={li} transform={`translate(${SX(CX)} ${y}) scale(${sc}) translate(${-SX(CX)} ${-y})`} opacity={pop}>
            <text
              x={SX(CX)}
              y={y}
              textAnchor="middle"
              fontFamily={FONT.title}
              fontWeight={800}
              fontSize={h.size}
              fill="#FFFFFF"
              stroke="#0B0A12"
              strokeWidth={h.size * 0.16}
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ filter: 'drop-shadow(0px 6px 10px rgba(0,0,0,0.55))' }}
            >
              {ln.map((r, ri) => (
                <tspan key={ri} fill={r.accent ? ACCENT : '#FFFFFF'}>
                  {r.text}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </g>
  );
};

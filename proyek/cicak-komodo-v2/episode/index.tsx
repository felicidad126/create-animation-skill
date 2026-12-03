import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { defineEpisode, Episode, EpisodeProps, Timeline, FONT } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15 } from './shots';

// "Cicak di rumahmu sebesar komodo?" v2 (9:16). The on-screen text follows the team's script ("Teks di layar"):
// a big hook line in the upper third at frame 0 and a question to the viewer at the end (the same place, so the
// loop's seam swaps one headline for the other), and one caption line per beat in between, each starting with the
// word that opens its line in the narration (so a new voice retimes it). Safe zones for TikTok/Reels/Shorts:
// nothing in the top 14 %, the bottom 25 % or (below the headline) the right 14 % of the frame.

const FPS = (timeline as Timeline).fps;
const W = words as { w: string; s: number; e: number; p?: string }[];
/** The frame 2 frames before the n-th occurrence of a word (case-insensitive). */
const at = (word: string, n = 1) => {
  let k = 0;
  for (const x of W) if (x.w.toLowerCase() === word.toLowerCase() && ++k === n) return Math.round(x.s * FPS) - 2;
  throw new Error(`cue word not found: ${word}#${n}`);
};
const END = (timeline as Timeline).total;
const HI = '#FFC94D'; // the bold words of the script, in the mustard of the gecko's eye and Pip's drawstrings

type Cue = { a: number; text: React.ReactNode };
const CAPTIONS: Cue[] = [
  { a: at('Kabar', 1), text: 'Kabar baiknya: dia bakal jatuh.' },
  { a: at('Kabar', 2), text: 'Kabar buruknya…' },
  { a: at('Cicak', 2), text: 'Telapak cicak = bulu super halus' },
  { a: at('Cukup'), text: 'Cukup buat badan beberapa gram' },
  { a: at('Tapi'), text: 'Seberat manusia?' },
  { a: at('Empat'), text: <><span style={{ color: HI }}>40% kulitnya</span> <span style={{ color: HI }}>harus lengket</span></> },
  { a: at('Mustahil'), text: 'Mustahil.' },
  { a: at('Jadi'), text: 'Jadi dia jatuh.' },
  { a: at('Tepat'), text: 'Tepat di belakangmu.' },
  { a: at('Kabar', 3), text: 'Kabar buruknya?' },
  { a: at('Dia', 3), text: 'Dia kaget.' },
  { a: at('Ekornya'), text: 'Ekornya lepas.' },
  { a: at('Panjangnya'), text: <span style={{ color: HI }}>1 meter lebih.</span> },
  { a: at('Dan'), text: <span style={{ color: HI }}>Masih gerak.</span> },
  { a: at('Untung'), text: 'Untung cicak di rumahmu kecil… kan?' },
];
const HEADLINES: { a: number; b: number; lines: string[]; size: number }[] = [
  { a: 0, b: at('Kabar', 1), lines: ['CICAK DI RUMAHMU', 'SEBESAR KOMODO? 🦎'], size: 84 },
  { a: at('Untung'), b: END, lines: ['Kamu lari atau', 'ambil sapu? 👇'], size: 84 },
];

const stroke = (size: number) => ({
  WebkitTextStroke: `${Math.max(3, Math.round(size * 0.1))}px #0B0A12`,
  paintOrder: 'stroke fill' as const,
  textShadow: `0 ${Math.round(size * 0.06)}px ${Math.round(size * 0.2)}px rgba(0,0,0,0.6)`,
});
const EMOJI = `"${FONT.title}", "Noto Color Emoji", sans-serif`;

const OnScreenText: React.FC = () => {
  const f = useCurrentFrame();
  const w = 1080;
  const h = 1920;
  const cap = [...CAPTIONS].reverse().find((c) => f >= c.a);
  const next = cap ? CAPTIONS[CAPTIONS.indexOf(cap) + 1] : undefined;
  const showCap = cap && (!next || f < next.a);
  const hl = HEADLINES.find((x) => f >= x.a && f < x.b);
  const CAP = 62;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {hl ? (
        <div style={{ position: 'absolute', left: w * 0.06, right: w * 0.06, top: h * 0.155, textAlign: 'center', fontFamily: EMOJI, fontWeight: 800, fontSize: hl.size, lineHeight: 1.08, color: '#FFFFFF', letterSpacing: -0.5, whiteSpace: 'nowrap', ...stroke(hl.size) }}>
          {hl.lines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      ) : null}
      {f < at('Kabar', 1) ? (
        <div style={{ position: 'absolute', left: w * 0.07, top: h * 0.705, fontFamily: FONT.ui, fontSize: 34, color: '#E8E4DA', opacity: 0.92, ...stroke(30), WebkitTextStroke: '3px #0B0A12' }}>Bekasi, 22.00</div>
      ) : null}
      {showCap && f >= at('Kabar', 1) ? (
        <div style={{ position: 'absolute', left: w * 0.06, right: w * 0.15, top: h * 0.665, textAlign: 'center', fontFamily: EMOJI, fontWeight: 700, fontSize: CAP, lineHeight: 1.16, color: '#FFFFFF', textWrap: 'balance', ...stroke(CAP) } as React.CSSProperties}>
          {cap!.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const P: EpisodeProps = {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15 },
  format: '9x16',
  bg: '#07060A',
};
const base = defineEpisode('CicakKomodoV2', P);
export const cicakKomodoV2 = {
  ...base,
  Main: () => (
    <AbsoluteFill>
      <Episode {...P} />
      <OnScreenText />
    </AbsoluteFill>
  ),
};

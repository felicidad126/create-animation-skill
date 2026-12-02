import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { defineEpisode, Timeline, chunkWords, FONT } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import * as S from './shots';

// "Akhirnya Dia Cerita" (9:16, 60 s). Subtitles only for the phone call: one line at 72 % of the height. Each line
// leaves 0.5 s after its last word (or at the next cut, if one comes sooner) instead of holding until the next line,
// so no line sits over the next shot's face. subs.py writes the matching .srt.
const TL = timeline as Timeline;
const FPS = TL.fps;
const LEAD = 2;
const CUTS = TL.segments.slice(1).map((s) => s.a);
export const SUBS = chunkWords(words, 24).map((c, i, all) => {
  const a = Math.round(c.s * FPS) - LEAD;
  const lastWord = Math.round(c.e * FPS);
  let b = Math.round((c.e + 0.5) * FPS);
  const next = all[i + 1];
  if (next) b = Math.min(b, Math.round(next.s * FPS) - LEAD);
  const cut = CUTS.find((k) => k > lastWord && k < b);
  if (cut) b = cut;
  return { text: c.text, a, b };
});

const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const cur = SUBS.find((c) => f >= c.a && f < c.b);
  if (!cur) return null;
  const size = 63;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 65,
          right: 65,
          top: 1920 * 0.72 - size * 0.6,
          textAlign: 'center',
          fontFamily: FONT.title,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.2,
          color: '#FFFFFF',
          WebkitTextStroke: `6px #0B0A12`,
          paintOrder: 'stroke fill',
          textShadow: `0 4px 11px rgba(0,0,0,0.55)`,
        }}
      >
        {cur.text}
      </div>
    </AbsoluteFill>
  );
};

const base = defineEpisode('AkhirnyaDiaCerita', {
  timeline: TL,
  shots: { S1: S.S1, S2: S.S2, S3: S.S3, S4: S.S4, S5: S.S5, S6: S.S6, S7: S.S7, S8: S.S8, S9: S.S9, S10: S.S10, S11: S.S11, S12: S.S12, S13: S.S13, S14: S.S14, S15: S.S15, S16: S.S16, S17: S.S17, S18: S.S18, S19: S.S19, S20: S.S20, S21: S.S21, S22: S.S22 },
  format: '9x16',
  bg: '#07080D',
});
const Main = base.Main;
export const akhirnyaDiaCerita = {
  ...base,
  Main: () => (
    <AbsoluteFill>
      <Main />
      <Subs />
    </AbsoluteFill>
  ),
};

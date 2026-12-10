import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT } from './fonts';

// Plain subtitles from the voice's word timings (words.json, written by voice.py or voice_local.py).
// The rule the stick-figure genre settled on: one line, one colour, no karaoke highlight, no boxes or chips, never
// over a face, changing exactly with the words. The text comes from the script (words.json holds the script's own
// words), the times from the voice.

export type Word = { w: string; s: number; e: number; p?: string };
export type CaptionStyle = {
  words: Word[];
  /** most characters on one line before a new chunk starts (default 28 for 16:9, 20 for tall frames: about 2-4 words) */
  maxChars?: number;
  /** the line's vertical centre as a fraction of the frame height (default 0.86 for 16:9, 0.74 for tall frames,
   *  which keeps it above the platform UI at the bottom of Shorts, Reels and TikTok) */
  y?: number;
  /** the line's horizontal centre as a fraction of the frame width (default 0.5; about 0.45 centres it on a tall frame's
   *  safe area, clear of the button column on the right) */
  x?: number;
  /** font size in px (default: 4.8% of the shorter side for wide frames (52 px at 1080), 5.8% for tall ones (63 px at 1080 across)) */
  size?: number;
  /** frames the caption appears before its first word (default 2) */
  lead?: number;
  /** hold the last chunk this many seconds after its last word (default 0.6) */
  tail?: number;
  /** keep the last chunk on screen to the end of the film (a closing question stays readable with the sound off) */
  holdLast?: boolean;
  color?: string;
  outline?: string;
  /** upper-case everything (default false: sentence case reads calmer) */
  upper?: boolean;
};

type Chunk = { text: string; a: number; b: number };

/** Group words into one-line chunks: break at sentence ends, at commas once the line is a quarter full, or at maxChars. */
export const chunkWords = (words: Word[], maxChars: number): { text: string; s: number; e: number }[] => {
  const out: { text: string; s: number; e: number }[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    const text = cur.map((w) => w.w + (w.p ?? '').replace(/[^.,!?…:;'"’)]/g, '')).join(' ');
    out.push({ text, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length && len + w.w.length > maxChars) flush();
    cur.push(w);
    const p = w.p ?? '';
    const lenNow = len + w.w.length;
    if (/[.!?…]/.test(p) || (/[,;:—]/.test(p) && lenNow > maxChars * 0.25)) flush();
  }
  flush();
  return out;
};

export const Captions: React.FC<{ f: number; fps: number; w: number; h: number; style: CaptionStyle }> = ({ f, fps, w, h, style }) => {
  const tall = h > w;
  const maxChars = style.maxChars ?? (tall ? 20 : 28);
  const lead = style.lead ?? 2;
  const tail = style.tail ?? 0.6;
  const raw = chunkWords(style.words, maxChars);
  const chunks: Chunk[] = raw.map((c, i) => {
    const a = Math.round(c.s * fps) - lead;
    const next = raw[i + 1];
    // a chunk runs into the next one, unless the voice pauses for longer than the hold plus 0.4 s: then it clears
    const held = Math.round((c.e + tail) * fps);
    const b = next ? (Math.round(next.s * fps) - lead - held > Math.round(0.4 * fps) ? held : Math.round(next.s * fps) - lead) : style.holdLast ? Number.MAX_SAFE_INTEGER : held;
    return { text: style.upper ? c.text.toUpperCase() : c.text, a, b };
  });
  const cur = chunks.find((c) => f >= c.a && f < c.b);
  if (!cur) return null;
  const size = style.size ?? Math.round(Math.min(w, h) * (tall ? 0.058 : 0.048));
  const outline = style.outline ?? '#0B0A12';
  const stroke = Math.max(2, Math.round(size * 0.09));
  const cx = (style.x ?? 0.5) * w;
  const half = Math.min(cx, w - cx) - w * 0.06; // the box keeps a 6 % margin from the nearer edge
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: cx - half,
          width: half * 2,
          top: h * (style.y ?? (tall ? 0.74 : 0.86)) - size * 0.6,
          textAlign: 'center',
          fontFamily: FONT.title,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.2,
          color: style.color ?? '#FFFFFF',
          WebkitTextStroke: `${stroke}px ${outline}`,
          paintOrder: 'stroke fill',
          textShadow: `0 ${Math.round(size * 0.06)}px ${Math.round(size * 0.18)}px rgba(0,0,0,0.55)`,
        }}
      >
        {cur.text}
      </div>
    </AbsoluteFill>
  );
};

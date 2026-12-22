import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT } from './fonts';

// Plain subtitles from the voice's word timings (words.json, written by voice.py or voice_local.py).
// The rule the stick-figure genre settled on: one line, one colour, no karaoke highlight, no boxes or chips, never
// over a face, changing exactly with the words. The text comes from the script (words.json holds the script's own
// words), the times from the voice.

/** `br`: end the caption line after this word (to keep a phrase together where the automatic breaks would split it) */
export type Word = { w: string; s: number; e: number; p?: string; br?: boolean };
export type CaptionStyle = {
  words: Word[];
  /** most characters on one line before a new chunk starts (default 28 for 16:9, 20 for tall frames: about 2-4 words) */
  maxChars?: number;
  /** the line's vertical centre as a fraction of the frame height (default 0.86 for 16:9, 0.74 for tall frames,
   *  which keeps it above the platform UI at the bottom of Shorts, Reels and TikTok) */
  y?: number;
  /** font size in px (default: 4.8% of the shorter side for wide frames (52 px at 1080), 5.8% for tall ones (63 px at 1080 across)) */
  size?: number;
  /** frames the caption appears before its first word (default 2) */
  lead?: number;
  /** hold the last chunk this many seconds after its last word (default 0.6) */
  tail?: number;
  /** across a long pause, take a line down this many seconds after its last word instead of holding it until the next
   *  line (default: hold it, as before), when that leaves at least 0.3 s blank. Keeps a finished line from riding over a
   *  cut into the next picture. */
  linger?: number;
  color?: string;
  outline?: string;
  /** upper-case everything (default false: sentence case reads calmer) */
  upper?: boolean;
  /** a soft dark glow round the letters, 0..1 (default 0): keeps the line readable over pale paper or bright props
   *  without a box behind it */
  halo?: number;
};

type Chunk = { text: string; a: number; b: number };

/** Glue words the script hyphenates ("backup-nya", "rata-rata") back into one word, so a caption never shows
 *  "backup nya" or breaks between the halves. The tokenizer splits them because cue words can't hold a "-". */
export const joinHyphens = (words: Word[]): Word[] => {
  const out: Word[] = [];
  for (const w of words) {
    const prev = out[out.length - 1];
    if (prev && prev.p === '-') out[out.length - 1] = { w: `${prev.w}-${w.w}`, s: prev.s, e: w.e, p: w.p, br: w.br };
    else out.push({ ...w });
  }
  return out;
};

const SENT_END = /[.!?…]/;
const CLAUSE = /[,;:—]/;
/** seconds a line has to stay up to be read; a sentence whose first-pass lines leave one up for less is re-broken */
const MIN_READ = 0.7;
/** number words (Indonesian and English): a line should not end on one, so "tiga hari" or "seratus persen" stay together */
const NUM = new Set(
  ('nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas seratus seribu sejuta puluh belas ratus ribu ' +
    'juta miliar triliun zero one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty ' +
    'sixty seventy eighty ninety hundred thousand million billion').split(' '),
);

const isNum = (w: Word) => NUM.has(w.w.toLowerCase()) || /^\d+$/.test(w.w);
const isName = (w: Word) => /^\p{Lu}/u.test(w.w);

const lineText = (ws: Word[]) => ws.map((w) => w.w + (w.p ?? '').replace(/[^.,!?…:;'"’)]/g, '')).join(' ');

/** First pass: fill each line up to maxChars, breaking at the sentence end and at a comma once the line is half full. */
const greedyLines = (sent: Word[], maxChars: number): Word[][] => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of sent) {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length && len + w.w.length > maxChars) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    const p = w.p ?? '';
    if (SENT_END.test(p) || (CLAUSE.test(p) && len + w.w.length > maxChars * 0.5)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

/** Second pass, for a sentence the first pass leaves with a line too brief to read or with an orphan (a one- or
 *  two-word tail such as "empat lima." after "Senin pagi, jam enam"): pick the breaks that make the lines most even,
 *  with a small pull toward commas, a cost for ending a line on a number word (the heaviest of all inside a number:
 *  "tiga / ratus"), a heavy cost for any line up under MIN_READ s, a cost for splitting a name ("Biznet / Gio"), and
 *  the first pass's own break on a tie. */
const balancedLines = (s: Word[], maxChars: number, after: number, keep: Set<number>): Word[][] => {
  const m = s.length;
  const named = SENT_END.test(s[m - 1].p ?? ''); // capitals only mark a name in punctuated text
  const best: number[] = [0, ...Array(m).fill(Infinity)];
  const back: number[] = Array(m + 1).fill(0);
  for (let j = 1; j <= m; j++) {
    for (let i = 0; i < j; i++) {
      const len = s.slice(i, j).reduce((n, w) => n + w.w.length, 0) + j - i - 1;
      if (len > maxChars && j - i > 1) continue;
      let c = Math.max(0, maxChars - len) ** 2;
      if (j < m && CLAUSE.test(s[j - 1].p ?? '')) c -= (maxChars * maxChars) / 8;
      if (keep.has(j)) c -= 1;
      const last = s[j - 1];
      if (j < m && !last.p && isNum(last)) c += (maxChars * maxChars) * (isNum(s[j]) ? 0.5 : 0.25); // inside a number: worse
      if (named && j < m && j > 1 && !last.p && isName(last) && isName(s[j])) c += maxChars * maxChars; // inside a name (Biznet Gio)
      const d = (j < m ? s[j].s : after) - s[i].s;
      if (d < MIN_READ) c += maxChars * maxChars * (MIN_READ - d) * 10;
      if (best[i] + c < best[j]) {
        best[j] = best[i] + c;
        back[j] = i;
      }
    }
  }
  const lines: Word[][] = [];
  for (let j = m; j > 0; j = back[j]) lines.unshift(s.slice(back[j], j));
  return lines;
};

/** Group words into one-line chunks, sentence by sentence: fill lines up to maxChars, breaking at the sentence end and
 *  at commas past half a line; where that leaves a line up under MIN_READ s, an orphan (a last line of one or two
 *  words, at most half a line) or a number said across two lines, re-break that sentence evenly. */
export const chunkWords = (allWords: Word[], maxChars: number): { text: string; s: number; e: number }[] => {
  const words = joinHyphens(allWords);
  const sents: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (SENT_END.test(w.p ?? '') || w.br) {
      sents.push(cur);
      cur = [];
    }
  }
  if (cur.length) sents.push(cur);
  const out: { text: string; s: number; e: number }[] = [];
  sents.forEach((s, k) => {
    const after = k + 1 < sents.length ? sents[k + 1][0].s : s[s.length - 1].e + 0.6;
    let lines = greedyLines(s, maxChars);
    const starts = [...lines.map((l) => l[0].s), after];
    const tail = lines[lines.length - 1];
    const orphan = lines.length > 1 && tail.length <= 2 && tail.reduce((n, w) => n + w.w.length, 0) + tail.length - 1 <= maxChars / 2;
    // a number said across two lines ("jam enam / empat lima", "tiga / ratus sehari")
    const split = lines.some((l, i) => i + 1 < lines.length && !l[l.length - 1].p && isNum(l[l.length - 1]) && isNum(lines[i + 1][0]));
    if (orphan || split || lines.some((_, i) => starts[i + 1] - starts[i] < MIN_READ)) {
      const keep = new Set<number>();
      let n = 0;
      for (const l of lines) keep.add((n += l.length));
      lines = balancedLines(s, maxChars, after, keep);
    }
    for (const l of lines) out.push({ text: lineText(l), s: l[0].s, e: l[l.length - 1].e });
  });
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
    const hold = next ? Math.round(next.s * fps) - lead : Math.round((c.e + tail) * fps);
    const early = style.linger !== undefined ? Math.round((c.e + style.linger) * fps) : hold;
    const b = next && hold - early >= Math.round(0.3 * fps) ? early : hold; // a blank shorter than 0.3 s would read as a flicker
    return { text: style.upper ? c.text.toUpperCase() : c.text, a, b };
  });
  const cur = chunks.find((c) => f >= c.a && f < c.b);
  if (!cur) return null;
  const size = style.size ?? Math.round(Math.min(w, h) * (tall ? 0.058 : 0.048));
  const outline = style.outline ?? '#0B0A12';
  const stroke = Math.max(2, Math.round(size * 0.09));
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: w * 0.06,
          right: w * 0.06,
          top: h * (style.y ?? (tall ? 0.74 : 0.86)) - size * 0.6,
          textAlign: 'center',
          fontFamily: FONT.title,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.2,
          color: style.color ?? '#FFFFFF',
          WebkitTextStroke: `${stroke}px ${outline}`,
          paintOrder: 'stroke fill',
          textShadow: [
            `0 ${Math.round(size * 0.06)}px ${Math.round(size * 0.18)}px rgba(0,0,0,0.55)`,
            ...(style.halo ? [`0 0 ${Math.round(size * 0.3)}px rgba(0,0,0,${style.halo})`, `0 0 ${Math.round(size * 0.6)}px rgba(0,0,0,${style.halo * 0.8})`] : []),
          ].join(', '),
        }}
      >
        {cur.text}
      </div>
    </AbsoluteFill>
  );
};

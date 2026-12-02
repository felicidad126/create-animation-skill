import React from 'react';
import { clamp, easeOut, backOut, lerp, FONT } from '../../engine';
import { INK } from './cast';
import { textWidth } from './textwidth';

// Arga's phone, drawn in phone units: the body is 600 x 1240, the screen 564 x 1204 at (18, 18). Chat text is 42
// units, so at the inserts' scale (about 1.45) it reads at subtitle size. The status-bar battery is always 100 %:
// the phone is always ready for others; he isn't.

export const PW = 600;
export const PH = 1240;
export const SX = 18;
export const SW = 564;
export const SH = 1204;
const UI = { bg: '#E3E8F0', her: '#FFFFFF', me: '#B8CBE4', text: '#1A1E2B', sub: '#6B7387', bar: '#F4F6FA', key: '#FFFFFF', keyBg: '#CDD3DD', chip: '#F4F6FA', accent: '#3E5E8C' };
const F = FONT.title;

export type Icon = 'smile' | 'plead' | 'bowl';
export type Msg = { from: 'her' | 'me'; lines: string[]; icon?: Icon; at: number; time?: string; read?: number };

/** Small line icons in place of emoji (same ink as the text, no colour). */
export const Emo: React.FC<{ kind: Icon; x: number; y: number; s?: number; color?: string }> = ({ kind, x, y, s = 1, color = UI.text }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={3.2} fill="none" strokeLinecap="round">
    {kind === 'bowl' ? (
      <g>
        <path d="M -16 -2 L 16 -2 Q 14 16 0 16 Q -14 16 -16 -2 Z" />
        <path d="M -6 -9 q 3 -4 0 -8 M 2 -9 q 3 -4 0 -8 M 10 -9 q 3 -4 0 -8" strokeWidth={2.6} />
      </g>
    ) : (
      <g>
        <circle cx={0} cy={0} r={16} />
        {kind === 'smile' ? (
          <g>
            <path d="M -9 -4 q 3 -4 6 0 M 3 -4 q 3 -4 6 0" strokeWidth={2.8} />
            <path d="M -8 5 Q 0 12 8 5" />
          </g>
        ) : (
          <g>
            <circle cx={-6} cy={-2} r={4} fill={color} stroke="none" />
            <circle cx={6} cy={-2} r={4} fill={color} stroke="none" />
            <circle cx={-5} cy={-3.5} r={1.4} fill="#fff" stroke="none" />
            <circle cx={7} cy={-3.5} r={1.4} fill="#fff" stroke="none" />
            <path d="M -10 -11 L -4 -9 M 10 -11 L 4 -9" strokeWidth={2.4} />
            <path d="M -4 9 Q 0 6 4 9" strokeWidth={2.6} />
          </g>
        )}
      </g>
    )}
  </g>
);

const textW = (s: string, size: number, weight = 600) => textWidth(s, size, weight);

/** The phone's status bar: time, signal, a full white battery. */
const StatusBar: React.FC<{ time: string; dark?: boolean }> = ({ time, dark }) => {
  const c = dark ? '#F2F4F8' : UI.text;
  return (
    <g fontFamily={F} fontWeight={700} fill={c}>
      <text x={34} y={36} fontSize={24}>{time}</text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={410 + i * 9} y={30 - i * 4} width={6} height={6 + i * 4} rx={1.5} fill={c} />
      ))}
      <rect x={466} y={17} width={50} height={22} rx={6} fill="none" stroke={c} strokeWidth={2.4} />
      <rect x={470} y={21} width={42} height={14} rx={3} fill={c} />
      <rect x={518} y={23} width={4} height={10} rx={1.5} fill={c} />
    </g>
  );
};

/** One chat bubble, anchored at its bottom edge y. Returns its height so the thread can stack upward. */
const bubbleH = (m: Msg) => m.lines.length * 52 + 34;
const Bubble: React.FC<{ m: Msg; y: number; pop: number; t: number }> = ({ m, y, pop, t }) => {
  const h = bubbleH(m);
  const longest = Math.max(...m.lines.map((l, i) => textW(l, 42) + (m.icon && i === m.lines.length - 1 ? 44 : 0)));
  const meta = m.from === 'me' ? 104 : 0;
  const w = Math.min(516, Math.max(longest + 46 + meta, 150));
  const x = m.from === 'her' ? 24 : SW - 24 - w;
  const k = m.from === 'her' ? backOut(clamp(pop)) : easeOut(clamp(pop));
  const ox = m.from === 'her' ? x : x + w;
  const read = m.read !== undefined ? clamp((t - m.read) / 3) : 0;
  return (
    <g transform={`translate(${ox} ${y}) scale(${k}) translate(${-ox} ${-y})`} opacity={clamp(pop * 2.5)}>
      <rect x={x} y={y - h} width={w} height={h} rx={26} fill={m.from === 'her' ? UI.her : UI.me} />
      <path d={m.from === 'her' ? `M ${x} ${y - 30} L ${x - 10} ${y} L ${x + 26} ${y - 4} Z` : `M ${x + w} ${y - 30} L ${x + w + 10} ${y} L ${x + w - 26} ${y - 4} Z`} fill={m.from === 'her' ? UI.her : UI.me} />
      {m.lines.map((l, i) => (
        <text key={i} x={x + 22} y={y - h + 54 + i * 52} fontFamily={F} fontWeight={600} fontSize={42} fill={UI.text}>
          {l}
        </text>
      ))}
      {m.icon ? <Emo kind={m.icon} x={x + 22 + textW(m.lines[m.lines.length - 1], 42) + 32} y={y - h + 40 + (m.lines.length - 1) * 52} s={1.05} /> : null}
      {m.from === 'me' ? (
        <g>
          <text x={x + w - 84} y={y - 16} fontFamily={F} fontWeight={600} fontSize={20} fill={UI.sub} textAnchor="end">
            {m.time ?? ''}
          </text>
          {/* one tick when sent, a second when delivered */}
          <path d={`M ${x + w - 76} ${y - 24} l 7 7 l 13 -15`} stroke={UI.accent} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${x + w - 62} ${y - 24} l 7 7 l 13 -15`} stroke={UI.accent} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={read} />
        </g>
      ) : null}
    </g>
  );
};

export const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
export const KB = { top: 774, chipH: 74, rowH: 88 };
/** Where a key sits on the screen (screen units), for the finger. */
export const keyPos = (ch: string) => {
  if (ch === ' ') return { x: SW / 2, y: KB.top + KB.chipH + KB.rowH * 3.5 };
  if (ch === '<') return { x: SW - 50, y: KB.top + KB.chipH + KB.rowH * 2.5 };
  for (let r = 0; r < 3; r++) {
    const i = KEY_ROWS[r].indexOf(ch);
    if (i >= 0) {
      const n = KEY_ROWS[r].length;
      const kw = SW / 10;
      const x0 = (SW - n * kw) / 2;
      return { x: x0 + (i + 0.5) * kw, y: KB.top + KB.chipH + KB.rowH * (r + 0.5) };
    }
  }
  return { x: SW / 2, y: KB.top + KB.chipH + KB.rowH * 3.5 };
};
export const chipPos = (i: number) => ({ x: [96, 282, 468][i], y: KB.top + KB.chipH / 2 });

const Keyboard: React.FC<{ press?: string | null; chipHi?: number; chipPress?: number; chips: boolean }> = ({ press, chipHi = -1, chipPress = 0, chips }) => {
  const kw = SW / 10;
  return (
    <g fontFamily={F} fontWeight={600}>
      <rect x={0} y={KB.top} width={SW} height={SH - KB.top} fill={UI.keyBg} />
      {chips
        ? ['aku baik', 'baik', 'ok'].map((c, i) => {
            const p = chipPos(i);
            const w = i === 0 ? 176 : 130;
            return (
              <g key={c} transform={i === 0 && chipPress > 0 ? `translate(${p.x} ${p.y}) scale(${1 - 0.08 * chipPress}) translate(${-p.x} ${-p.y})` : undefined}>
                <rect x={p.x - w / 2} y={p.y - 26} width={w} height={52} rx={26} fill={i === chipHi ? '#FFFFFF' : UI.chip} stroke={i === chipHi ? UI.accent : 'none'} strokeWidth={3} />
                <text x={p.x} y={p.y + 12} fontSize={i === 0 ? 34 : 30} fill={UI.text} textAnchor="middle" fontWeight={i === 0 ? 700 : 600}>
                  {c}
                </text>
              </g>
            );
          })
        : null}
      {KEY_ROWS.map((row, r) => {
        const x0 = (SW - row.length * kw) / 2;
        return row.split('').map((ch, i) => {
          const on = press === ch;
          return (
            <g key={ch}>
              <rect x={x0 + i * kw + 4} y={KB.top + KB.chipH + r * KB.rowH + 6} width={kw - 8} height={KB.rowH - 14} rx={9} fill={on ? '#9DB4D4' : UI.key} />
              <text x={x0 + (i + 0.5) * kw} y={KB.top + KB.chipH + r * KB.rowH + 54} fontSize={30} fill={UI.text} textAnchor="middle">
                {ch}
              </text>
            </g>
          );
        });
      })}
      <rect x={SW - 92} y={KB.top + KB.chipH + 2 * KB.rowH + 6} width={80} height={KB.rowH - 14} rx={9} fill={press === '<' ? '#9DB4D4' : '#AEB7C5'} />
      <path d={`M ${SW - 66} ${KB.top + KB.chipH + 2.5 * KB.rowH - 1} l 12 -12 h 26 v 24 h -26 Z`} fill="none" stroke={UI.text} strokeWidth={3} strokeLinejoin="round" />
      <rect x={130} y={KB.top + KB.chipH + 3 * KB.rowH + 6} width={SW - 260} height={KB.rowH - 14} rx={9} fill={press === ' ' ? '#9DB4D4' : UI.key} />
    </g>
  );
};

/**
 * The chat with Laras. `msgs` appear at their `at` frame (bubbles stack upward); `typed` is the text in the input
 * field (with a blinking cursor while `cursor`); the keyboard shows when `keyboard`.
 */
export const ChatScreen: React.FC<{ t: number; msgs: Msg[]; typed: string; cursor?: boolean; keyboard?: boolean; press?: string | null; chips?: boolean; chipHi?: number; chipPress?: number; clock?: string; sendPress?: number }> = ({
  t,
  msgs,
  typed,
  cursor = true,
  keyboard = true,
  press = null,
  chips = true,
  chipHi = -1,
  chipPress = 0,
  clock = '12.41',
  sendPress = 0,
}) => {
  const FIELD = SW - 120 - 44;
  const words = typed.split(' ');
  let l1 = typed;
  let l2 = '';
  if (textW(typed, 40) > FIELD) {
    let k = words.length - 1;
    while (k > 0 && textW(words.slice(0, k).join(' '), 40) > FIELD) k--;
    l1 = words.slice(0, k).join(' ');
    l2 = words.slice(k).join(' ');
  }
  const extra = l2 ? 50 : 0;
  const inputTop = (keyboard ? KB.top - 96 : SH - 110) - extra;
  // messages: the newest sits just above the input bar; when a new one arrives the older ones slide up with it
  const shown = msgs.filter((m) => t >= m.at);
  let y = inputTop - 22;
  const rows: { m: Msg; y: number; pop: number }[] = [];
  for (let i = shown.length - 1; i >= 0; i--) {
    const m = shown[i];
    const pop = clamp((t - m.at) / 7);
    rows.push({ m, y, pop });
    y -= (bubbleH(m) + 20) * easeOut(pop);
  }
  const blinkOn = Math.floor(t / 15) % 2 === 0;
  const tw = textW(l2 || l1, 40);
  return (
    <g>
      <rect x={0} y={0} width={SW} height={SH} fill={UI.bg} />
      {/* a faint pattern on the chat wallpaper */}
      {Array.from({ length: 48 }).map((_, i) => (
        <circle key={i} cx={((i * 137) % SW) + 10} cy={((i * 263) % (SH - 200)) + 140} r={3} fill="#C9D1DD" />
      ))}
      {rows.map((r, i) => (
        <Bubble key={i} m={r.m} y={r.y} pop={r.pop} t={t} />
      ))}
      {/* header */}
      <rect x={0} y={0} width={SW} height={134} fill={UI.bar} />
      <StatusBar time={clock} />
      <path d="M 36 88 l -14 -14 l 14 -14" stroke={UI.text} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(4 2)" />
      <circle cx={92} cy={90} r={30} fill="#C9B8A8" />
      <text x={92} y={102} fontFamily={F} fontWeight={800} fontSize={32} fill="#FFFFFF" textAnchor="middle">
        L
      </text>
      <text x={138} y={100} fontFamily={F} fontWeight={800} fontSize={38} fill={UI.text}>
        Laras
      </text>
      <line x1={0} y1={134} x2={SW} y2={134} stroke="#D3D9E3" strokeWidth={2} />
      {/* input bar */}
      <rect x={0} y={inputTop} width={SW} height={96 + extra} fill={UI.bar} />
      <rect x={18} y={inputTop + 14} width={SW - 120} height={68 + extra} rx={34} fill="#FFFFFF" stroke="#D3D9E3" strokeWidth={2} />
      {typed ? (
        <text x={44} y={inputTop + 62} fontFamily={F} fontWeight={600} fontSize={40} fill={UI.text}>
          <tspan x={44}>{l1}</tspan>
          {l2 ? (
            <tspan x={44} dy={50}>
              {l2}
            </tspan>
          ) : null}
        </text>
      ) : (
        <text x={44} y={inputTop + 61} fontFamily={F} fontWeight={600} fontSize={34} fill="#A3AAB8">
          Ketik pesan
        </text>
      )}
      {cursor && blinkOn ? <rect x={44 + (typed ? tw + 4 : 0)} y={inputTop + 24 + extra} width={4} height={48} fill={UI.accent} /> : null}
      <g transform={`translate(${SW - 56} ${inputTop + 48 + extra}) scale(${1 - 0.12 * sendPress})`}>
        <circle cx={0} cy={0} r={36} fill={typed ? UI.accent : '#9AA6BA'} />
        <path d="M -12 -14 L 16 0 L -12 14 L -6 0 Z" fill="#FFFFFF" />
      </g>
      {keyboard ? <Keyboard press={press} chips={chips} chipHi={chipHi} chipPress={chipPress} /> : null}
    </g>
  );
};

/** The lock screen: time, then notification cards. */
export const LockScreen: React.FC<{ time: string; date: string; notes: { app: string; title: string; body: string[]; icon?: Icon; when?: string }[]; t?: number; noteAt?: number[] }> = ({ time, date, notes, t = 0, noteAt = [] }) => (
  <g fontFamily={F}>
    <defs>
      <linearGradient id="lockBg" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0%" stopColor="#2C3A58" />
        <stop offset="100%" stopColor="#151B2C" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={SW} height={SH} fill="url(#lockBg)" />
    <StatusBar time="" dark />
    <text x={SW / 2} y={250} fontSize={150} fontWeight={700} fill="#EEF1F8" textAnchor="middle">
      {time}
    </text>
    <text x={SW / 2} y={310} fontSize={32} fontWeight={600} fill="#C8D0E0" textAnchor="middle">
      {date}
    </text>
    {(() => {
      let y = 380;
      return notes.map((n, i) => {
        const pop = clamp((t - (noteAt[i] ?? -99)) / 8);
        const h = 128 + n.body.length * 54;
        const y0 = y;
        y += h + 18;
        return (
          <g key={i} opacity={easeOut(pop)} transform={`translate(0 ${(1 - easeOut(pop)) * -30})`}>
            <rect x={18} y={y0} width={SW - 36} height={h} rx={30} fill="#E9EDF4" opacity={0.94} />
            <rect x={40} y={y0 + 22} width={40} height={40} rx={10} fill={n.app === 'Laras' ? '#C9B8A8' : '#5D6E8C'} />
            <text x={94} y={y0 + 52} fontSize={28} fontWeight={700} fill={UI.sub}>
              {n.app}
            </text>
            <text x={SW - 42} y={y0 + 52} fontSize={26} fontWeight={600} fill={UI.sub} textAnchor="end">
              {n.when ?? 'sekarang'}
            </text>
            <text x={40} y={y0 + 112} fontSize={46} fontWeight={800} fill={UI.text}>
              {n.title}
            </text>
            {n.body.map((b, k) => (
              <text key={k} x={40} y={y0 + 112 + (k + 1) * 54} fontSize={44} fontWeight={600} fill={UI.text}>
                {b}
              </text>
            ))}
          </g>
        );
      });
    })()}
  </g>
);

/** The incoming call: her name, a photo of the two of them laughing (the film's first warm colour), the buttons. */
export const CallScreen: React.FC<{ t: number; Photo: React.FC; answered?: number }> = ({ t, Photo, answered = 0 }) => {
  const ringPulse = 0.5 + 0.5 * Math.sin(t / 5);
  return (
    <g fontFamily={F}>
      <rect x={0} y={0} width={SW} height={SH} fill="#2A2026" />
      <g opacity={0.95}>
        <Photo />
      </g>
      <rect x={0} y={0} width={SW} height={SH} fill="url(#callShade)" />
      <defs>
        <linearGradient id="callShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A1216" stopOpacity={0.55} />
          <stop offset="35%" stopColor="#1A1216" stopOpacity={0} />
          <stop offset="62%" stopColor="#1A1216" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#1A1216" stopOpacity={0.85} />
        </linearGradient>
      </defs>
      <StatusBar time="21.47" dark />
      <text x={SW / 2} y={170} fontSize={78} fontWeight={800} fill="#FFF6EC" textAnchor="middle" letterSpacing={3}>
        LARAS
      </text>
      <text x={SW / 2} y={226} fontSize={32} fontWeight={600} fill="#F2DCC8" textAnchor="middle">
        {answered > 0.5 ? '00:0' + Math.min(9, Math.floor(answered * 3)) : 'panggilan masuk'}
      </text>
      {answered < 0.5 ? (
        <g>
          <circle cx={140} cy={1040} r={62} fill="#B5483F" />
          <path d="M 112 1046 q 28 -22 56 0" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
          <circle cx={SW - 140} cy={1040} r={62 + ringPulse * 8} fill="#3F9E6A" opacity={0.35} />
          <circle cx={SW - 140} cy={1040} r={62} fill="#3F9E6A" />
          <path d={`M ${SW - 168} ${1030} q 28 22 56 0`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t / 3) * 10} ${SW - 140} 1040)`} />
        </g>
      ) : (
        <g>
          <circle cx={SW / 2} cy={1040} r={62} fill="#B5483F" />
          <path d={`M ${SW / 2 - 28} 1046 q 28 -22 56 0`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** The phone body around a screen. `screen` draws in screen units (564 x 1204). Lit = how bright the screen is. */
export const Phone: React.FC<{ id: string; children: React.ReactNode; lit?: number; back?: boolean }> = ({ id, children, lit = 1, back }) => (
  <g>
    <rect x={-6} y={8} width={PW + 12} height={PH} rx={86} fill="#000" opacity={0.35} />
    <rect x={0} y={0} width={PW} height={PH} rx={82} fill="#11131B" stroke={INK} strokeWidth={6} />
    <rect x={4} y={4} width={PW - 8} height={PH - 8} rx={78} fill="none" stroke="#3A4052" strokeWidth={3} />
    {back ? (
      <g>
        <rect x={40} y={40} width={200} height={220} rx={50} fill="#1B1E29" stroke="#2E3344" strokeWidth={4} />
        <circle cx={100} cy={110} r={34} fill="#0B0C12" stroke="#3A4052" strokeWidth={4} />
        <circle cx={100} cy={196} r={34} fill="#0B0C12" stroke="#3A4052" strokeWidth={4} />
        <circle cx={186} cy={110} r={12} fill="#2E3344" />
      </g>
    ) : (
      <g>
        <defs>
          <clipPath id={`${id}clip`}>
            <rect x={SX} y={SX} width={SW} height={SH} rx={64} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}clip)`}>
          <g transform={`translate(${SX} ${SX})`}>{children}</g>
          {lit < 1 ? <rect x={SX} y={SX} width={SW} height={SH} fill="#000" opacity={1 - lit} /> : null}
        </g>
        <rect x={PW / 2 - 60} y={34} width={120} height={30} rx={15} fill="#07080C" />
      </g>
    )}
  </g>
);

/** Typing helper: how much of `s` is typed at frame t when typing starts at `a` at `per` frames a character. */
export const typedAt = (s: string, t: number, a: number, per: number) => s.slice(0, clamp(Math.floor((t - a) / per) + 1, 0, s.length));
/** Holding backspace: slow first, then faster (frames from `a`), over n characters. */
export const deletedAt = (t: number, a: number, n: number, len: number) => Math.round(n * Math.pow(clamp((t - a) / len), 1.6));
export const lerpPt = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) });

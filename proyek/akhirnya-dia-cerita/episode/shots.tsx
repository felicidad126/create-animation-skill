import React from 'react';
import { ShotProps, Hero, Pose, poseAt, kf, clamp, lerp, easeOut, easeIn, easeInOut, settle, rnd, walkPose, joints, toWorld, LOOKS } from '../../engine';
import { Arga, ARGA, LARAS, NURSE, COLLEAGUE, Hijab, BOSS, COWORKER, INK, FACES, FaceP, faceKeys, blinkAt, breath, headPoint, Mitten, Arm, pose0, headT } from './cast';
import { Battery, BatState, drain, steady, lowBlink, death, dead, one } from './battery';
import { Phone, ChatScreen, LockScreen, CallScreen, Msg, keyPos, chipPos, typedAt, deletedAt, PW, PH, SX, SW, SH } from './phone';
import { Scr, Flat, EpDefs, Light, Rain, RainLight, GlassDrops, MIRROR, MirrorRoom, BedroomWall, MirrorFrame, Corridor, WardDoor, Desk, OfficeBack, MeetingRoom, MeetingTable, ParkingLot, LampPost, CarTop, ARGA_CAR, LAMP, CabinSide, WheelSide, Windscreen, BigLine, W, H } from './sets';
import words from './words.json';

// "Akhirnya Dia Cerita": 22 shots, 9:16, each a pure function of its own clock t (frames at 30 fps). Times in the
// comments are film seconds. The battery drops only after "aku baik" is sent; the music follows it (see synth.py).

const FPS = 30;
// where the dialogue shots start in the film (frames), to cue acting to the recorded words
const START: Record<string, number> = { S18: 1230, S19: 1335, S20: 1410, S21: 1464, S22: 1590 };
type Wd = { w: string; s: number; e: number; p?: string };
const WORDS = words as Wd[];
const ARGA_WORDS = ['Aku', 'nggak', 'baik', 'Ayah', 'masuk', 'rumah', 'sakit', 'lagi'];
/** Arga's jaw from his recorded words: a syllable bounce while each word runs (shot-local frames). */
const jaw = (t: number, shot: string) => {
  for (const w of WORDS) {
    if (!ARGA_WORDS.includes(w.w) || w.s < 45) continue;
    const a = w.s * FPS - START[shot];
    const b = w.e * FPS - START[shot];
    if (t >= a - 1 && t < b) {
      const syl = Math.max(1, Math.round((b - a) / 6));
      return 0.12 + 0.3 * Math.abs(Math.sin(((t - a + 1) / (b - a + 1)) * Math.PI * syl));
    }
  }
  return 0;
};

/** The battery over a pose's head (pass the pose a few frames back: it follows the head with a little lag). */
const BatOver: React.FC<{ pose: Pose; s: BatState; minW?: number; pop?: number; k?: number }> = ({ pose, s, minW = 60, pop = 1, k = 0.9 }) => {
  const h = headPoint(pose);
  const r = 62 * pose.scale;
  const w = Math.max(minW, r * k);
  return <Battery x={h.x - w * 0.55} y={h.y - r - w * 0.55} w={w} s={s} pop={pop} />;
};

/** The bottom of a close-up sinks into shadow (the rig's legs never show under a face). */
const LowShade: React.FC<{ y?: number }> = ({ y = 1460 }) => <rect x={-400} y={y} width={W + 800} height={H - y + 600} fill="url(#shadeDeep)" />;
/** His left hand gripping the phone's left edge, the sleeve coming up from the bottom-left. */
const HoldL: React.FC<{ x: number; y: number }> = ({ x, y }) => <Arm pts={[{ x: -260, y: H + 260 }, { x: x - 150, y: y + 420 }, { x: x - 10, y: y + 40 }]} w={52} hand={{ ang: -60, s: 4.6, side: -1, ring: true }} />;

/** Where the rig's own hand is in world space (to hold a prop). */
const handAt = (p: Pose, side: 'L' | 'R') => {
  const j = joints(p);
  return toWorld(p, side === 'R' ? j.armR.end : j.armL.end);
};

// ---------------------------------------------------------------- the chat thread grows from round to round
const R1_IN: Msg = { from: 'her', lines: ['Udah makan belum?'], icon: 'smile', at: 3 };
const R1_OUT = (at: number): Msg => ({ from: 'me', lines: ['aku baik'], at, time: '12.41', read: at + 6 });
const R2_IN: Msg = { from: 'her', lines: ['Kok sekarang', 'jarang bales?'], icon: 'plead', at: 3 };
const R2_OUT = (at: number): Msg => ({ from: 'me', lines: ['aku baik'], at, time: '15.02', read: at + 6 });
const R3_IN: Msg = { from: 'her', lines: ['Kamu beneran', 'nggak apa-apa?'], at: 3 };
const R3_OUT = (at: number): Msg => ({ from: 'me', lines: ['aku baik'], at, time: '16.18', read: at + 6 });
const R4_IN: Msg = { from: 'her', lines: ['Udah di mana?', 'Makan malam', 'udah siap'], icon: 'bowl', at: 3 };
const old = (m: Msg): Msg => ({ ...m, at: -100, read: m.read !== undefined ? -90 : undefined });
const KB_INPUT = 774 - 96 + 48; // the send button's centre (screen units)

/** His typing finger (right index, pointing up from the bottom) with its tip at (x, y) in world units. */
const Finger: React.FC<{ x: number; y: number; s: number; press?: number; from?: { x: number; y: number } }> = ({ x, y, s, press = 0, from }) => {
  const tip = { x, y: y + press * 6 };
  const hand = { x: tip.x, y: tip.y + 34 * s };
  const base = from ?? { x: tip.x + 260, y: H + 200 };
  return <Arm pts={[base, { x: hand.x + 30, y: hand.y + 160 }, { x: hand.x, y: hand.y + 18 }]} w={11 * s} hand={{ ang: 180, s, side: 1, point: true }} />;
};
/** Screen units (phone) to frame units for a phone at (x0, y0) and scale s. */
const ph = (x0: number, y0: number, s: number) => (q: { x: number; y: number }) => ({ x: x0 + (SX + q.x) * s, y: y0 + (SX + q.y) * s });
/** A typing run: the finger's position and which key is down, for a string typed from frame a at `per` a key. */
const typingRun = (t: number, s: string, a: number, per: number) => {
  const i = clamp(Math.floor((t - a) / per), 0, s.length - 1);
  const u = clamp((t - a - i * per) / per);
  const key = (c: string) => (c === '.' ? ' ' : c);
  const p0 = keyPos(key(i > 0 ? s[i - 1] : s[i]));
  const p1 = keyPos(key(s[i]));
  const mv = i === 0 ? 1 : easeOut(clamp(u / 0.6));
  const down = t >= a && t < a + s.length * per && u > 0.55;
  return { pos: { x: lerp(p0.x, p1.x, mv), y: lerp(p0.y, p1.y, mv) }, key: down ? key(s[i]) : null };
};

// ================================================================= PEMBUKA
// S1 0.0-2.0: over his shoulder into the mirror; the meme line on the dark wall; he straightens his collar.
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const M = MIRROR;
  const pose = poseAt(t, [
    { f: 0, p: { x: 590, y: 1230 + 176 * 2.6, scale: 2.6, yaw: 0.05, armL: { a: 22, b: -168 }, armR: { a: 18, b: -172 }, headTilt: -3 } },
    { f: 14, p: { armL: { a: 24, b: -164 }, armR: { a: 16, b: -176 }, headTilt: 2 } },
    { f: 26, p: { armL: { a: 20, b: -172 }, armR: { a: 22, b: -166 }, headTilt: -2 } },
    { f: 42, p: { armL: { a: 12, b: -10 }, armR: { a: 12, b: -10 }, headTilt: 0 } },
    { f: 52, p: { headTilt: 3, yaw: -0.08, look: -0.4 } },
    { f: 60, p: { headTilt: 2 } },
  ]);
  const fp = faceKeys(t, [[0, 'flat']]);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.09]], (u) => u)} fx={560} fy={1150}>
        <BedroomWall t={t + 40} />
        <defs>
          <clipPath id="s1glass">
            <rect x={M.x} y={M.y} width={M.w} height={M.h} rx={12} />
          </clipPath>
        </defs>
        <MirrorFrame />
        <g clipPath="url(#s1glass)">
          <MirrorRoom t={t} />
          <Arga pose={{ ...pose, y: pose.y + breath(t) }} fp={fp} blink={blinkAt(t, 0.3)} rimId="rimColdR" />
          {t < 44
            ? (['L', 'R'] as const).map((sd) => {
                const hp = handAt({ ...pose, y: pose.y + breath(t) }, sd);
                return <Mitten key={sd} x={hp.x} y={hp.y} ang={sd === 'L' ? 200 : 160} s={2.6} side={sd === 'L' ? -1 : 1} ring={sd === 'L'} />;
              })
            : null}
          <rect x={M.x} y={M.y} width={M.w} height={M.h} fill="#9FB4D0" opacity={0.06} />
        </g>
        <rect x={M.x} y={M.y} width={M.w} height={M.h} rx={12} fill="none" stroke={INK} strokeWidth={6} />
        {/* his real shoulder and the back of his head, near the camera */}
        <g filter="url(#blur16)">
          <path d="M -260 2200 Q -200 1760 120 1700 Q 460 1660 640 1860 L 720 2200 Z" fill="#4A5F82" />
          <circle cx={170 + Math.sin(t / 20) * 3} cy={1500} r={230} fill="#1A1922" />
          <ellipse cx={360 + Math.sin(t / 20) * 3} cy={1520} rx={30} ry={52} fill="#C9BBA6" opacity={0.5} />
        </g>
      </Scr>
      <Flat>
        <BigLine lines={['Laki-laki tidak', 'bercerita.']} o={[clamp((t - 4) / 6), clamp((t - 4) / 6)]} y={600} size={74} />
      </Flat>
    </g>
  );
};

// S2 2.0-3.5: close on the reflection: the smile goes on like pressing a button; the battery lights, 100 %.
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const Y = 1090 + 176 * 4.4;
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 560, y: Y, scale: 4.4, yaw: 0.05 } },
      { f: 14, p: { headTilt: -2, y: Y + 6 } },
      { f: 18, p: { headTilt: 1.5, y: Y - 8 }, ease: easeOut },
      { f: 24, p: { headTilt: 0, y: Y } },
    ]);
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'flat'], [10, 'neutral', 4], [16, 'forced', 3]]);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [18, 1], [len, 1.05]], easeOut)} fx={560} fy={900}>
        <g transform="translate(560 1090) scale(1.9) translate(-600 -1150)">
          <MirrorRoom t={t + 60} />
        </g>
        <Arga pose={{ ...pose, y: pose.y + breath(t, 4) }} fp={fp} blink={t < 12 ? blinkAt(t, 0.1, 40) : 0} rimId="rimColdR" />
        <BatOver pose={P(t - 3)} s={steady(100)} pop={clamp((t - 19) / 9)} k={0.85} />
        {/* the mirror's frame edge, so we know it is the reflection */}
        <rect x={-200} y={-200} width={262} height={2400} fill="#3A3438" stroke={INK} strokeWidth={8} />
        <rect x={62} y={-200} width={10} height={2400} fill="#6A5E5E" opacity={0.6} />
      </Scr>
    </g>
  );
};

// ================================================================= BABAK 1, ronde 1: rumah sakit
// S3 3.5-6.0: the corridor; through the door's glass his father on a drip, his mother beside him. A nurse hands Arga
// the bill; he reads it, folds it fast, pockets it.
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const nurse = poseAt(t, [
    { f: 0, p: { x: 170, y: 1150, scale: 1.55, yaw: 0.55, armR: { a: 20, b: 10 }, armL: { a: 6, b: -6 } } },
    { f: 10, p: { armR: { a: 70, b: 6 } }, ease: easeOut },
    { f: 22, p: { armR: { a: 66, b: 4 } } },
    { f: 30, p: { armR: { a: 12, b: -8 }, yaw: 0.4 } },
  ]);
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 830, y: 1150, scale: 1.6, yaw: -0.55, look: -0.6, armL: { a: 8, b: -6 }, armR: { a: 8, b: -6 } } },
      { f: 12, p: { armL: { a: 58, b: 8 }, look: -0.8 } },
      { f: 20, p: { armL: { a: 24, b: -100 }, headTilt: -8, look: -0.2, yaw: -0.3 } },
      { f: 42, p: { armL: { a: 22, b: -104 }, armR: { a: 22, b: -104 }, headTilt: -10 } },
      { f: 54, p: { armL: { a: 20, b: -98 }, armR: { a: 20, b: -108 } } },
      { f: 62, p: { armL: { a: 16, b: -40 }, armR: { a: 12, b: -18 }, headTilt: -2, yaw: -0.55, look: -0.9 } },
      { f: 70, p: { armL: { a: 8, b: -8 }, headTilt: 0, yaw: -0.6 } },
    ]);
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'small'], [22, 'strain', 6], [60, 'flat', 8]]);
  const nh = handAt(nurse, 'R');
  const ah = handAt(pose, 'L');
  const hold = t < 16 ? nh : ah;
  const fold = clamp((t - 44) / 10);
  const pocket = clamp((t - 58) / 5);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.04]])} fx={560} fy={900}>
        <Corridor t={t + 100} />
        <WardDoor t={t + 100} x={300} y={590} s={0.78} />
        <Light x={470} y={820} rx={280} g="gDay" o={0.25} />
        <Hero look={NURSE} pose={{ ...nurse, expr: 'neutral', blink: blinkAt(t, 0.6) }} rimId="rimCold" shadow={0.7} />
        <Hijab pose={nurse} color="#8FA6B8" nurse />
        <rect x={nurse.x + 8} y={nurse.y - 100 * nurse.scale} width={16 * nurse.scale} height={11 * nurse.scale} rx={2} fill="#F4F7F9" stroke={INK} strokeWidth={2.5} />
        {pocket > 0 ? (<>
        {t < 64 ? (
          <g opacity={pocket > 0.95 ? 0 : 1} transform={`translate(${hold.x + (t < 16 ? 10 : 18 - pocket * 14)} ${hold.y - 22 + pocket * 20}) rotate(${t < 16 ? -8 : -18 + fold * 30}) scale(${(1 - fold * 0.45) * (1 - pocket * 0.7)} ${(1 - fold * 0.6) * (1 - pocket * 0.7)})`}>
            <rect x={-34} y={-44} width={68} height={88} rx={3} fill="#EEF2F6" stroke={INK} strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={-24} y={-32 + i * 14} width={i === 4 ? 30 : 48} height={5} fill="#9AA6B4" />
            ))}
          </g>
        ) : null}
        </>) : null}
        <Arga pose={{ ...pose, y: pose.y + breath(t) }} fp={fp} blink={blinkAt(t, 0.2)} rimId="rimCold" shadow={0.7} />
        {pocket === 0 ? (<>
        {t < 64 ? (
          <g opacity={pocket > 0.95 ? 0 : 1} transform={`translate(${hold.x + (t < 16 ? 10 : 18 - pocket * 14)} ${hold.y - 22 + pocket * 20}) rotate(${t < 16 ? -8 : -18 + fold * 30}) scale(${(1 - fold * 0.45) * (1 - pocket * 0.7)} ${(1 - fold * 0.6) * (1 - pocket * 0.7)})`}>
            <rect x={-34} y={-44} width={68} height={88} rx={3} fill="#EEF2F6" stroke={INK} strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={-24} y={-32 + i * 14} width={i === 4 ? 30 : 48} height={5} fill="#9AA6B4" />
            ))}
          </g>
        ) : null}
        </>) : null}

        <BatOver pose={P(t - 3)} s={steady(100)} minW={86} />
      </Scr>
    </g>
  );
};

// S4 6.0-9.8: his phone: "Udah makan belum?" He types the truth, stops, holds delete, types "aku baik", sends.
const S4_KEYS = 'ayah masuk rs lagi...';
const S4_SHOW = 'Ayah masuk RS lagi...';
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const s = 1.45;
  const X0 = 105;
  const Y0 = 200;
  const map = ph(X0, Y0, s);
  const TA = 26;
  const TP = 1.5;
  const tEnd = TA + S4_KEYS.length * TP;
  let typed = '';
  let at = keyPos('a');
  let press: string | null = null;
  let lift = 0;
  let sendPress = 0;
  if (t < TA) {
    lift = 1 - clamp((t - 12) / 12);
  } else if (t < tEnd) {
    const r = typingRun(t, S4_KEYS, TA, TP);
    typed = S4_SHOW.slice(0, clamp(Math.floor((t - TA) / TP) + 1, 0, S4_SHOW.length));
    at = r.pos;
    press = r.key;
  } else if (t < 68) {
    // the finger stops above the keys; then it goes to delete
    typed = S4_SHOW;
    const u = easeInOut(clamp((t - 58) / 10));
    at = { x: lerp(keyPos(' ').x + 120, keyPos('<').x, u), y: lerp(keyPos(' ').y, keyPos('<').y, u) };
    lift = t < 58 ? 0.6 * easeOut(clamp((t - tEnd) / 6)) : 0.6 * (1 - u);
  } else if (t < 86) {
    typed = S4_SHOW.slice(0, S4_SHOW.length - deletedAt(t, 68, S4_SHOW.length, 16));
    at = keyPos('<');
    press = '<';
  } else if (t < 101) {
    const r = typingRun(t, 'aku baik', 88, 1.6);
    typed = t < 88 ? '' : typedAt('aku baik', t, 88, 1.6);
    at = t < 88 ? keyPos('<') : r.pos;
    press = t < 88 ? null : r.key;
  } else {
    const u = easeOut(clamp((t - 98) / 4));
    at = { x: lerp(keyPos('k').x, SW - 56, u), y: lerp(keyPos('k').y, KB_INPUT, u) };
    sendPress = t >= 102 && t < 105 ? 1 : 0;
    typed = t < 102 ? 'aku baik' : '';
    lift = t > 106 ? clamp((t - 106) / 8) : 0;
  }
  const tip = map(at);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [60, 1], [84, 1.07], [len, 1.08]])} fx={540} fy={640}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#232A36" />
        <g filter="url(#blur16)">
          <rect x={-300} y={1500} width={W + 600} height={700} fill="#2E3846" />
          <ellipse cx={540} cy={120} rx={500} ry={160} fill="#9EB4CC" opacity={0.18} />
        </g>
        <g transform={`translate(${X0} ${Y0}) scale(${s})`}>
          <Phone id="s4ph">
            <ChatScreen t={t} msgs={[R1_IN, R1_OUT(102)]} typed={typed} press={press} chips={t > tEnd} sendPress={sendPress} />
          </Phone>
        </g>
        <Light x={540} y={900} rx={900} g="gScreen" o={0.12} />
        <HoldL x={X0 + 6} y={Y0 + 1200} />
        <Finger x={tip.x} y={tip.y + lift * 120} s={4.6} press={press ? 1 : 0} />
      </Scr>
    </g>
  );
};

// S5 9.8-12.0: low, close: a small smile for his mother behind the glass. The battery drains: 100 to 70. When he
// thinks nobody is looking, the smile goes.
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 580, y: 1130 + 176 * 4.2, scale: 4.2, yaw: -0.45, look: -0.7, headTilt: 2 } },
      { f: 40, p: { look: -0.5, headTilt: 0 } },
      { f: 54, p: { yaw: -0.2, look: 0.1, headTilt: -4 } },
    ]);
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'small'], [42, 'flat', 10]]);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.04]])} fx={540} fy={1000}>
        <g transform="translate(540 1500) scale(1.6) translate(-540 -1100)">
          <Corridor t={t + 160} />
        </g>
        {/* the door's glass at the left edge, his mother's shape soft inside */}
        <rect x={-300} y={200} width={430} height={1100} fill="#7F96A6" opacity={0.85} />
        <g filter="url(#blur10)">
          <circle cx={40} cy={760} r={90} fill="#E8DCCB" opacity={0.7} />
          <path d="M -60 840 Q 40 800 140 850 L 160 1200 L -80 1200 Z" fill="#6E6A86" opacity={0.7} />
        </g>
        <rect x={130} y={200} width={36} height={1100} fill="#56636F" stroke={INK} strokeWidth={6} />
        <Arga pose={{ ...pose, y: pose.y + breath(t, 3) }} fp={fp} blink={blinkAt(t, 0.5)} rimId="rimCold" />
        <LowShade />
        <BatOver pose={P(t - 3)} s={drain(t, 8, 100, 70)} k={0.8} />
      </Scr>
    </g>
  );
};

// ================================================================= ronde 2: kantor
// S6 12.0-14.5: top-down on his desk: the phone face down on the hospital bill, buzzing across it. He flips it: the
// loan is due today.
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const buzz = t < 13 && t % 7 < 4 ? Math.sin(t * 9) * 3 : 0;
  const slide = kf(t, [[0, 0], [12, 18]]);
  const flip = clamp((t - 12) / 8);
  const sx = flip < 0.5 ? 1 - flip * 2 : (flip - 0.5) * 2;
  const back = flip < 0.5;
  const s = 1.12;
  const cx = 540 + buzz + slide;
  const cy = 1000 - slide * 0.4;
  const hand = { x: kf(t, [[4, 1150], [12, 880], [20, 860], [30, 1200]]), y: kf(t, [[4, 1700], [12, 1250], [20, 1240], [30, 1750]]) };
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [20, 1.02], [len, 1.13]])} rot={-1.5} fy={980}>
        <Desk t={t} />
        {/* the hospital bill under the phone; a pen; a cold coffee */}
        <g transform="rotate(-11 520 960)">
          <rect x={160} y={360} width={560} height={760} fill="#E9EDF2" stroke={INK} strokeWidth={5} />
          <rect x={200} y={400} width={160} height={40} fill="#7E8EA2" />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={200} y={480 + i * 46} width={i % 3 === 2 ? 220 : 460} height={14} fill="#B4BECB" />
          ))}
        </g>
        <circle cx={900} cy={420} r={110} fill="#2A2A30" stroke={INK} strokeWidth={6} />
        <circle cx={900} cy={420} r={84} fill="#3E3028" />
        <rect x={60} y={1380} width={360} height={22} rx={11} fill="#556078" transform="rotate(24 240 1390)" />
        <g transform={`translate(${cx} ${cy}) rotate(${-5 + slide * 0.3}) scale(${sx * s} ${s}) translate(${-PW / 2} ${-PH / 2})`}>
          <Phone id="s6ph" back={back}>
            <LockScreen time="13.20" date="Rabu" notes={[{ app: 'Pinjaman', title: 'Tagihan pinjaman', body: ['jatuh tempo', 'hari ini'] }]} t={t} noteAt={[19]} />
          </Phone>
        </g>
        {!back ? <Light x={cx} y={cy} rx={700} g="gScreen" o={0.18} /> : null}
        <Arm pts={[{ x: hand.x + 400, y: hand.y + 600 }, { x: hand.x + 160, y: hand.y + 220 }, { x: hand.x, y: hand.y }]} w={52} hand={{ ang: 140, s: 4.4, side: 1, ring: true }} />
      </Scr>
    </g>
  );
};

// S7 14.5-16.5: the phone in his hand, tilted: "Kok sekarang jarang bales?" He types "aku baik" without a pause.
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const s = 1.45;
  const X0 = 105;
  const Y0 = 185;
  const map = ph(X0, Y0, s);
  const A = 10;
  const P = 1.6;
  let typed = '';
  let at = keyPos('a');
  let press: string | null = null;
  let sendPress = 0;
  if (t >= A && t < A + 8 * P) {
    const r = typingRun(t, 'aku baik', A, P);
    typed = typedAt('aku baik', t, A, P);
    at = r.pos;
    press = r.key;
  } else if (t >= A) {
    const u = easeOut(clamp((t - 23) / 3));
    at = { x: lerp(keyPos('k').x, SW - 56, u), y: lerp(keyPos('k').y, KB_INPUT, u) };
    sendPress = t >= 25 && t < 28 ? 1 : 0;
    typed = t < 25 ? 'aku baik' : '';
  }
  const tip = map(at);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1.02], [len, 1.12]], (u) => u)} rot={kf(t, [[0, -6], [len, -9]])} fx={540} fy={1000}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#262C38" />
        <g filter="url(#blur16)">
          <rect x={-300} y={-300} width={W + 600} height={520} fill="#5A6A84" opacity={0.5} />
          <rect x={-300} y={1400} width={W + 600} height={800} fill="#30343F" />
        </g>
        <g transform={`translate(${X0} ${Y0}) scale(${s})`}>
          <Phone id="s7ph">
            <ChatScreen t={t} msgs={[old(R1_IN), old(R1_OUT(0)), R2_IN, R2_OUT(25)]} typed={typed} press={press} clock="15.02" sendPress={sendPress} />
          </Phone>
        </g>
        <HoldL x={X0 + 6} y={Y0 + 1200} />
        <Finger x={tip.x} y={tip.y + (t > 30 ? clamp((t - 30) / 8) * 120 : 0)} s={4.6} press={press ? 1 : 0} />
      </Scr>
    </g>
  );
};

// S8 16.5-18.5: side-on at the desk: palms pressed to his eyes; a colleague walks past behind; he sits up and nods,
// fine. The battery drains to 40, yellow.
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const Y = 960 + 176 * 2.6;
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 470, y: Y, scale: 2.6, yaw: 0.9, tilt: 12, headTilt: 8 } },
      { f: 22, p: { tilt: 13, headTilt: 9 } },
      { f: 28, p: { tilt: -2, headTilt: -2, yaw: 0.8 }, ease: easeOut },
      { f: 31, p: { tilt: 0, headTilt: 0 } },
      { f: 34, p: { yaw: 0.35, look: -0.8 } },
      { f: 38, p: { headTilt: 6 } },
      { f: 42, p: { headTilt: -1 } },
      { f: 52, p: { yaw: 0.85, look: 0.4, headTilt: 3 } },
    ]);
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'strain'], [30, 'forced', 4], [48, 'flat', 8]]);
  const palms = clamp(1 - (t - 24) / 5);
  const px = kf(t, [[22, -250], [56, 1300]], (u) => u);
  const eye = headPoint(pose, { x: 48, y: -170 });
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.04]])} fx={500} fy={900}>
        <OfficeBack t={t + 30} />
        <g filter="url(#blur3)">
          <Hero look={COWORKER} pose={{ ...walkPose(px, t * 0.55, 1160, 1.6, {}, 1), expr: 'neutral' }} rimId="rimCold" shadow={0} />
        </g>
        <Arga pose={{ ...pose, y: pose.y + breath(t, 3), armL: { a: 30, b: 60 }, armR: { a: 30, b: 60 } }} fp={fp} blink={palms > 0.5 ? 1 : blinkAt(t, 0.4)} rimId="rimColdR" />
        {palms > 0.01 ? (
          <g opacity={palms}>
            <Arm pts={[{ x: pose.x + 40, y: pose.y - 250 }, { x: pose.x + 150, y: pose.y - 40 }, { x: eye.x + 10, y: eye.y + 44 }]} w={30} hand={{ ang: 200, s: 2.9, side: 1, ring: true }} />
          </g>
        ) : null}
        {/* the desk edge and the lamp's glow */}
        <rect x={-300} y={1250} width={W + 600} height={900} fill="#2B2F3A" stroke={INK} strokeWidth={6} />
        <rect x={-300} y={1250} width={W + 600} height={18} fill="#4A4F5E" />
        <Light x={980} y={980} rx={520} g="gDay" o={0.28} />
        <BatOver pose={P(t - 3)} s={drain(t, 6, 70, 40)} k={0.85} />
      </Scr>
    </g>
  );
};

// ================================================================= ronde 3: rapat
// S9 18.5-20.5: low, from behind the boss: his dark back fills the left; he lifts the reports and slams them down.
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 660, y: 760 + 176 * 1.8, scale: 1.8, yaw: -0.1, look: -0.3 } },
      { f: 18, p: { squash: 0 } },
      { f: 20, p: { squash: 0.04, headTilt: -4 }, ease: easeOut },
      { f: 26, p: { squash: 0, headTilt: -2, look: 0.1 } },
      { f: 50, p: { headTilt: 8, look: 0.3, y: 760 + 176 * 1.8 + 10 } },
    ]);
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'flat'], [18, 'strain', 3], [40, 'empty', 14]]);
  const lift = kf(t, [[0, 0], [12, 1], [16, 1.08], [18, 0]]);
  const hit = t >= 18;
  const stackY = hit ? 1100 - Math.abs(settle(t - 18, 14, 1.8, 3)) : lerp(1060, 760, lift);
  const stackX = hit ? 560 : lerp(520, 470, lift);
  const away = easeInOut(clamp((t - 22) / 10));
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.1]], (u) => u)} fx={640} fy={860}>
        <MeetingRoom t={t + 20} />
        <Hero look={{ ...COWORKER, jacket: '#4A5468' }} pose={pose0({ x: 290, y: 820 + 176 * 1.55, scale: 1.55, yaw: lerp(0.3, -0.9, away), headTilt: lerp(0, -6, away), expr: 'worried', blink: blinkAt(t, 0.7) })} rimId="rimCold" shadow={0} />
        <Hero look={COLLEAGUE} pose={pose0({ x: 960, y: 800 + 176 * 1.6, scale: 1.6, yaw: lerp(-0.3, 0.9, away), headTilt: lerp(0, 6, away), expr: 'tired', blink: blinkAt(t, 0.2) })} rimId="rimColdR" shadow={0} />
        <Hijab pose={pose0({ x: 960, y: 800 + 176 * 1.6, scale: 1.6, yaw: lerp(-0.3, 0.9, away), headTilt: lerp(0, 6, away) })} color="#6E5A6E" />
        <Arga pose={{ ...pose, y: pose.y + breath(t) }} fp={fp} blink={t >= 18 && t < 21 ? 1 : blinkAt(t, 0.5)} rimId="rimCold" />
        <MeetingTable y={1080} />
        {/* the reports; sheets slide off after the slam */}
        <g transform={`translate(${stackX} ${stackY})`}>
          <rect x={-150} y={-60} width={300} height={70} fill="#DDE3EA" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-146} y1={-46 + i * 14} x2={146} y2={-46 + i * 14} stroke="#A9B4C2" strokeWidth={3} />
          ))}
        </g>
        {hit
          ? [0, 1, 2].map((i) => {
              const u = easeOut(clamp((t - 18 - i * 2) / 14));
              return <rect key={i} x={560 + (i - 1) * 60 + u * (i - 1) * 140 - 110} y={1060 + u * 30} width={220} height={12} fill="#E6EBF0" stroke={INK} strokeWidth={3} transform={`rotate(${(i - 1) * 12 * u} 560 1070)`} opacity={u} />;
            })
          : null}
        {/* the boss: his back, dark against the window glow, his arm bringing the stack down */}
        <Light x={-60} y={500} rx={700} g="gDay" o={0.5} />
        <g filter="url(#blur6)">
          <Arm pts={[{ x: 330, y: 1180 }, { x: stackX - 120, y: lerp(1160, 980, lift) }, { x: stackX - 60, y: stackY - 30 }]} w={70} look={BOSS} hand={{ ang: 120, s: 4.2, side: 1 }} />
          <path d="M -260 2100 L -230 1260 Q -150 1080 120 1060 Q 360 1060 440 1240 L 480 2100 Z" fill="#11131C" />
          <circle cx={110} cy={880} r={190} fill="#11131C" />
          <path d="M -80 760 Q 110 640 290 760" stroke="#C9D8EC" strokeWidth={10} fill="none" opacity={0.55} />
        </g>
        <BatOver pose={P(t - 3)} s={steady(40)} minW={92} />
      </Scr>
    </g>
  );
};

// S10 20.5-22.5: the phone on his lap under the table: "Kamu beneran nggak apa-apa?" The keyboard already offers
// "aku baik". One tap, sent.
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const s = 1.38;
  const X0 = 126;
  const Y0 = 210;
  const map = ph(X0, Y0, s);
  const chip = chipPos(0);
  const tapT = 19;
  const u = easeOut(clamp((t - 10) / 8));
  const away = easeIn(clamp((t - 24) / 10));
  const tip = map({ x: lerp(chip.x + 120, chip.x, u) + away * 80, y: lerp(chip.y + 420, chip.y + 8, u) + away * 500 });
  const tap = t >= tapT && t < tapT + 3 ? 1 : 0;
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.1]], (u) => u)} fy={1100}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#161A24" />
        {/* his thighs and the table's edge above */}
        <path d="M -300 2200 L -200 120 Q 60 40 300 140 L 520 2200 Z" fill="#3C4A66" stroke={INK} strokeWidth={6} />
        <path d="M 560 2200 L 760 140 Q 1000 40 1300 120 L 1400 2200 Z" fill="#3C4A66" stroke={INK} strokeWidth={6} />
        <rect x={-300} y={-300} width={W + 600} height={360} fill="#0E1018" />
        <g transform={`translate(${X0} ${Y0}) scale(${s})`}>
          <Phone id="s10ph">
            <ChatScreen t={t} msgs={[old(R1_IN), old(R1_OUT(0)), old(R2_IN), old(R2_OUT(0)), R3_IN, R3_OUT(tapT + 1)]} typed="" chipHi={0} chipPress={tap} clock="16.18" cursor={false} />
          </Phone>
        </g>
        <Light x={540} y={900} rx={800} g="gScreen" o={0.14} />
        {t > 8 ? <Finger x={tip.x} y={tip.y} s={4.4} press={tap} from={{ x: 1100, y: 2100 }} /> : null}
      </Scr>
    </g>
  );
};

// S11 22.5-24.5: from above, close: his face goes flat. 40 to 10, red, and it starts to blink.
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) => pose0({ x: 540, y: 1100 + 176 * 4.4, scale: 4.4, yaw: 0.12, headTilt: -3 + Math.sin(tt / 40), look: 0.1 });
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'flat'], [30, 'empty', 14]]);
  const bat = t < 26 ? drain(t, 6, 40, 10) : lowBlink(t, 26);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.07]])} fx={540} fy={950}>
        {/* the meeting table below him, the scattered reports */}
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#2E2B32" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={60 + i * 240} y={1500 + (i % 2) * 120} width={280} height={360} fill="#C9D1DB" opacity={0.5} transform={`rotate(${(i - 1.5) * 9} ${200 + i * 240} 1680)`} />
        ))}
        <Light x={240} y={200} rx={900} g="gDay" o={0.2} />
        <Arga pose={{ ...pose, y: pose.y + breath(t, 3) }} fp={fp} blink={blinkAt(t, 0.8, 60)} rimId="rimCold" />
        <LowShade y={1500} />
        <BatOver pose={P(t - 3)} s={bat} k={0.8} />
      </Scr>
    </g>
  );
};

// ================================================================= BABAK 2: habis
const LOT_CARS = [
  { x: 200, y: 640, body: '#4A5066' },
  { x: 610, y: 630, body: '#5A606E' },
  { x: 930, y: 650, body: '#3E4A5E' },
  { x: 900, y: 1030, body: '#4C5262' },
];
// S12 24.5-27.0: very high and wide: the open lot at night in drizzle, one cold lamp. He walks to his car, the red
// blink over his head the only colour. He gets in; the door shuts.
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const walkEnd = 42;
  const scale = 0.62;
  const P = (tt: number): Pose => {
    // along the ground below the car, then up its right side to the driver's door (Indonesia: right-hand drive)
    const gx = kf(tt, [[0, 40], [30, 730], [walkEnd, 768]], (u) => u);
    const gy = kf(tt, [[0, 1430], [30, 1400], [walkEnd, 1150]], (u) => u);
    if (tt < walkEnd) return walkPose(gx, tt * 0.42, gy, scale, { tilt: 8, headTilt: 10 }, 1);
    const sit = easeInOut(clamp((tt - 48) / 9));
    return pose0({ x: 768 - sit * 40, y: 1150 - 140 * scale + sit * 70, scale: scale * (1 - sit * 0.1), yaw: 0.6, tilt: 4 + sit * 10, headTilt: 8, legL: { a: 5 + sit * 60, b: -sit * 70 }, legR: { a: -5 + sit * 60, b: -sit * 70 } });
  };
  const pose = P(t);
  const door = kf(t, [[44, 0], [50, 1], [58, 1], [64, 0]]);
  const inCar = t >= 58;
  const hd = headPoint(P(t - 3));
  const roof = { x: ARGA_CAR.x - 33, y: ARGA_CAR.y - 170 };
  const go = easeInOut(clamp((t - 58) / 8));
  const bx = inCar ? lerp(hd.x - 33, roof.x, go) : hd.x - 33;
  const by = inCar ? lerp(hd.y - 85, roof.y, go) : hd.y - 85;
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1.02], [len, 1.05]])} fx={540} fy={960}>
        <ParkingLot t={t + 200} cars={LOT_CARS.map((c) => ({ ...c, gone: 0 }))} />
        <CarTop x={ARGA_CAR.x} y={ARGA_CAR.y} body="#38405A" glow={t > 66 ? 0.25 : 0} />
        {!inCar ? <Arga pose={pose} fp={FACES.flat} blink={blinkAt(t, 0.3)} rimId="rimCold" shadow={t < 50 ? 1 : 0} /> : null}
        {door > 0 ? <CarTop x={ARGA_CAR.x} y={ARGA_CAR.y} body="#38405A" door={door} /> : null}
        <LampPost />
        <Battery x={bx - 12} y={by - 8} w={88} s={lowBlink(t, 0)} />
      </Scr>
      <Flat>
        <Rain t={t + 200} n={120} o={0.32} cone={[LAMP.pool.x, 640, 520]} />
      </Flat>
    </g>
  );
};

// S13 27.0-30.5: in the car, the phone: "Udah di mana? Makan malam udah siap." He types "aku b" and stops. The
// suggestion waits; his finger hangs over it, trembling, and never touches.
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const s = 1.45;
  const X0 = 105;
  const Y0 = 175;
  const map = ph(X0, Y0, s);
  const A = 34;
  const P = 1.7;
  let typed = '';
  let at = keyPos('a');
  let press: string | null = null;
  let lift = 0;
  if (t < A) {
    lift = 1 - clamp((t - 16) / 16);
  } else if (t < A + 5 * P) {
    const r = typingRun(t, 'aku b', A, P);
    typed = typedAt('aku b', t, A, P);
    at = r.pos;
    press = r.key;
  } else {
    typed = 'aku b';
    const chip = chipPos(0);
    const u = easeInOut(clamp((t - 50) / 22));
    const trem = t > 60 ? Math.sin(t * 1.9) * 4 + Math.sin(t * 3.3) * 2 : 0;
    at = { x: lerp(keyPos('b').x, chip.x, u) + trem, y: lerp(keyPos('b').y, chip.y + 36, u) + trem * 0.6 };
    lift = 0.12 + 0.05 * Math.sin(t / 7);
  }
  const tip = map(at);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.05]])} fx={540} fy={1200} rot={2}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#0C0F18" />
        <g filter="url(#blur24)">
          <circle cx={200} cy={180} r={60} fill="#E8F0FF" opacity={0.6} />
          <rect x={-300} y={1500} width={W + 600} height={700} fill="#141826" />
        </g>
        <g transform={`translate(${X0} ${Y0}) scale(${s})`}>
          <Phone id="s13ph">
            <ChatScreen t={t} msgs={[old(R2_IN), old(R2_OUT(0)), old(R3_IN), old(R3_OUT(0)), R4_IN]} typed={typed} press={press} clock="19.12" chipHi={t > 50 ? 0 : -1} />
          </Phone>
        </g>
        <Light x={540} y={900} rx={900} g="gScreen" o={0.16} />
        <HoldL x={X0 + 6} y={Y0 + 1200} />
        <Finger x={tip.x} y={tip.y + lift * 120} s={4.6} press={press ? 1 : 0} />
      </Scr>
    </g>
  );
};

// S14 30.5-33.0: from the passenger seat, profile: two blinks and the battery dies, grey, 0 %. The phone goes down;
// his forehead goes to the wheel.
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 600, y: 860 + 176 * 2.7, scale: 2.7, yaw: -0.92, look: 0.2, headTilt: 10, tilt: -4 } },
      { f: 34, p: { headTilt: 12, tilt: -5 } },
      { f: 46, p: { headTilt: 6, tilt: -8 } },
      { f: 66, p: { x: 560, tilt: -24, headTilt: 22, y: 880 + 176 * 2.7 } },
      { f: 75, p: { tilt: -25, headTilt: 23 } },
    ]);
  const pose = P(t);
  const base = faceKeys(t, [[0, 'flat'], [30, 'empty', 10]]);
  const fp: FaceP = t < 58 ? base : { ...base, eye: lerp(base.eye, 0.05, clamp((t - 58) / 8)) };
  const screen = 1 - clamp((t - 34) / 12);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.025]])} fx={520} fy={900}>
        <CabinSide t={t + 300} />
        <WheelSide x={250} y={1000} s={1.1} />
        <Arga pose={{ ...pose, y: pose.y + breath(t, 3, 60) }} fp={fp} blink={t < 40 ? blinkAt(t, 0.2, 50) : 0} rimId="rimCold" />
        {/* the phone's light under his face, going as he lowers it */}
        <Light x={440} y={1180 + (1 - screen) * 300} rx={360} g="gScreen" o={0.32 * screen} />
        <rect x={-300} y={1230} width={W + 600} height={1000} fill="#0B0E17" />
        <path d="M -300 1230 L 1380 1220" stroke="#1E2434" strokeWidth={14} />
        <BatOver pose={P(t - 3)} s={death(t, 0)} k={0.85} />
      </Scr>
    </g>
  );
};

// S15 33.0-36.0: the same high wide, time passing: the other cars leave one by one, the lamp stutters, his phone
// lights up inside the car, again and again. His car doesn't move.
export const S15: React.FC<ShotProps> = ({ t }) => {
  const gone = (a: number) => easeIn(clamp((t - a) / 14));
  const cars = LOT_CARS.map((c, i) => ({ ...c, gone: gone([8, 28, 46, 64][i]) }));
  const flick = (t > 40 && t < 46) || (t > 70 && t < 73) ? 0.35 + 0.3 * Math.sin(t * 5) : 1;
  const glow = [18, 48, 76].reduce((g, a) => Math.max(g, t >= a && t < a + 12 ? Math.sin(((t - a) / 12) * Math.PI) : 0), 0);
  return (
    <g>
      <EpDefs />
      <Scr z={1.05} fx={540} fy={960}>
        <ParkingLot t={t * 2.2 + 300} cars={cars} flicker={flick} />
        <CarTop x={ARGA_CAR.x} y={ARGA_CAR.y} body="#38405A" glow={0.12 + glow * 0.6} />
        <LampPost flicker={flick} />
        <Battery x={ARGA_CAR.x - 48} y={ARGA_CAR.y - 176} w={88} s={dead()} />
      </Scr>
      <Flat>
        <Rain t={t * 2.2 + 300} n={120} o={0.3} cone={[LAMP.pool.x, 640, 520]} />
      </Flat>
    </g>
  );
};

/** The photo on Laras's call: the two of them laughing, warm (the film's first warm colour). */
const Photo: React.FC = () => {
  const a = pose0({ x: 200, y: 660 + 176 * 1.9, scale: 1.9, yaw: 0.3, headTilt: 9 });
  return (
    <g>
      <defs>
        <linearGradient id="photoBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2B27A" />
          <stop offset="60%" stopColor="#D9825B" />
          <stop offset="100%" stopColor="#8A4A3A" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={SW} height={SH} fill="url(#photoBg)" />
      <circle cx={430} cy={330} r={120} fill="#FFE2B0" opacity={0.6} />
      <Hero look={LARAS} pose={pose0({ x: 350, y: 640 + 176 * 1.9, scale: 1.9, yaw: -0.3, headTilt: -10, expr: 'happy' })} rimId="rimR" shadow={0} />
      <Hero look={ARGA} pose={a} rimId="rimL" shadow={0} />
      <g transform={headT(a)}>
        <path d="M -63 -180 Q -68 -250 6 -246 Q 70 -244 63 -186 Q 60 -204 34 -214 Q 12 -204 -14 -214 Q -40 -216 -52 -200 Q -58 -186 -63 -180 Z" fill="#22202B" stroke={INK} strokeWidth={4} />
        <g transform="translate(9 0) scale(0.92 1)">
          <path d="M -31 -180 Q -21 -192 -11 -180 M 11 -180 Q 21 -192 31 -180" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M -18 -152 Q 0 -126 18 -152 Z" fill="#3A1E2A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
};

// S16 36.0-39.0: top-down on the passenger seat: the lock screen, 21.47, nine messages from Laras; then her call.
export const S16: React.FC<ShotProps> = ({ t, len }) => {
  const callAt = 46;
  const ringing = t >= callAt;
  const buzz = (ringing && (t - callAt) % 45 < 30) || (t >= 16 && t < 26) ? Math.sin(t * 8) * 3 : 0;
  const jit = buzz;
  const n9 = t >= 16;
  const s = 1.3;
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.1]], (u) => u)} fx={540} fy={1000}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1B1F2B" />
        {/* seat fabric: quilted panels */}
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={-200} y={-100 + i * 260} width={1480} height={240} rx={60} fill="#232836" stroke="#151924" strokeWidth={10} />
        ))}
        {/* light through the rainy windscreen crawling over the seat */}
        {Array.from({ length: 14 }).map((_, i) => (
          <ellipse key={i} cx={rnd(41, i) * 1080} cy={((rnd(42, i) * 1920 + t * (3 + 3 * rnd(43, i))) % 2100) - 100} rx={30 + 40 * rnd(44, i)} ry={50 + 60 * rnd(45, i)} fill="#B8CCEA" opacity={0.06} />
        ))}
        <g transform={`translate(${540 + jit} 930) rotate(7) scale(${s}) translate(${-PW / 2} ${-PH / 2})`}>
          <Phone id="s16ph">
            {ringing ? (
              <CallScreen t={t - callAt} Photo={Photo} />
            ) : (
              <LockScreen
                time="21.47"
                date="Rabu"
                t={t}
                noteAt={[-10, -10]}
                notes={[
                  { app: 'Laras', title: `${n9 ? 9 : 8} pesan dari Laras`, body: [n9 ? 'Kamu di mana?' : 'Mas?'], when: n9 ? 'sekarang' : '6 mnt' },
                  { app: 'Laras', title: 'Laras', body: ['Udah pulang?'], when: '25 mnt' },
                ]}
              />
            )}
          </Phone>
        </g>
        <Light x={540} y={1000} rx={760} g={ringing ? 'gWarm' : 'gScreen'} o={ringing ? 0.32 : 0.16} />
      </Scr>
    </g>
  );
};

// S17 39.0-41.0: close, lit from below by the call: his head comes up off the wheel; he looks; on the third ring he
// answers.
export const S17: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 540, y: 1330 + 176 * 4.2, scale: 4.2, yaw: -0.15, headTilt: 14, tilt: -6, look: 0.2 } },
      { f: 16, p: { y: 1060 + 176 * 4.2, headTilt: 4, tilt: -2 }, ease: easeOut },
      { f: 22, p: { y: 1080 + 176 * 4.2, headTilt: 6 } },
      { f: 50, p: { y: 1075 + 176 * 4.2, headTilt: 3, yaw: -0.1 } },
      { f: 58, p: { yaw: -0.35, headTilt: 0 } },
    ]);
  const pose = P(t);
  const fp = faceKeys(t, [[0, 'empty'], [12, 'lift', 8]]);
  const answer = clamp((t - 50) / 8);
  const phoneY = lerp(1560, 1200, easeInOut(answer));
  const phoneX = lerp(560, 960, easeInOut(answer));
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.05]])} fx={540} fy={1000}>
        <Windscreen t={t + 400} lamp={0.8} warm={1} />
        <Arga pose={{ ...pose, y: pose.y + breath(t, 3, 40) }} fp={{ ...fp, lookY: 0.9 - answer * 0.6 }} blink={blinkAt(t, 0.9, 70)} rimId="rimWarm" />
        {/* the call's warm light from below on his face */}
        <LowShade y={1520} />
        <BatOver pose={P(t - 3)} s={dead()} k={0.7} />
        <Light x={560} y={1500} rx={720} ry={620} g="gWarm" o={0.45 * (1 - answer * 0.4)} />
        {/* the phone's back at the bottom of the frame, his hand under it */}
        <g transform={`translate(${phoneX} ${phoneY}) rotate(${lerp(-8, 30, answer)}) scale(0.95)`}>
          <rect x={-150} y={-60} width={300} height={560} rx={44} fill="#11131B" stroke={INK} strokeWidth={6} />
          <rect x={-150} y={-66} width={300} height={10} rx={5} fill="#FFC48A" opacity={0.8} />
          <Arm pts={[{ x: -120, y: 900 }, { x: -230, y: 560 }, { x: -170, y: 330 }]} w={46} hand={{ ang: 200, s: 4.2, side: 1, ring: true }} />
        </g>
      </Scr>
    </g>
  );
};

/** The phone pressed to his ear (ex: the ear's x in head space), its screen edge glowing warm; his hand over it. */
const PhoneAtEar: React.FC<{ pose: Pose; ex: number; ang: number; side?: 1 | -1 }> = ({ pose, ex, ang, side = 1 }) => {
  const sh = toWorld(pose, (side === 1 ? joints(pose).armR : joints(pose).armL).root);
  const hand = headPoint(pose, { x: ex + side * 6, y: -138 });
  return (
    <g>
      <g transform={headT(pose)}>
        <g transform={`translate(${ex} -166) rotate(${ang})`}>
          <rect x={-13} y={-42} width={26} height={84} rx={7} fill="#1A1D28" stroke={INK} strokeWidth={3} />
          <rect x={side * 8} y={-38} width={3} height={76} fill="#FFC48A" opacity={0.75} />
        </g>
      </g>
      <Arm pts={[sh, { x: sh.x + side * 40 * pose.scale, y: sh.y + 70 * pose.scale }, { x: hand.x, y: hand.y + 16 * pose.scale }]} w={11 * pose.scale} hand={{ ang: 180 - side * 15, s: pose.scale, side, ring: true }} />
    </g>
  );
};

// S18 41.0-44.5: from the passenger seat, mid-shot, the phone at his near ear. "Halo? Kamu di mana?" ... "Kamu
// baik-baik aja?" He listens; his eyes close for a moment; at the second question his head drops a little.
export const S18: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) => pose0({ x: 620, y: 820 + 176 * 2.5, scale: 2.5, yaw: -0.9, tilt: -3, headTilt: -2 + Math.sin(tt / 22) * 1.6 + kf(tt, [[62, 0], [82, -6]]), look: 0.2 });
  const pose = { ...P(t), y: P(t).y + breath(t, 3, 50) };
  const eye = t > 36 && t < 60 ? 0.08 : t > 70 ? 0.85 : 0.7;
  const fp: FaceP = { ...FACES.lift, eye, brow: t > 72 ? 1 : 0.6, wet: 0.7, smile: t > 74 ? -5 : -2 };
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.12]], (u) => u)} fx={560} fy={880}>
        <CabinSide t={t * 1.6 + 520} />
        <rect x={810} y={700} width={170} height={300} rx={70} fill="#0F121B" stroke="#232838" strokeWidth={6} />
        <WheelSide x={230} y={1080} s={1.05} />
        <Arga pose={pose} fp={fp} blink={0} rimId="rimWarm" />
        <PhoneAtEar pose={pose} ex={18} ang={16} side={-1} />
        <Light x={760} y={760} rx={300} g="gWarm" o={0.3} />
        <rect x={-300} y={1180} width={W + 600} height={1000} fill="#121724" />
        <path d="M -300 1180 L 1380 1170" stroke="#262D40" strokeWidth={16} />
        <path d="M 60 1300 Q 540 1270 1100 1290 L 1100 1350 Q 540 1330 60 1360 Z" fill="#1B2232" stroke="#262D40" strokeWidth={4} />
        <rect x={760} y={1250} width={120} height={26} rx={10} fill="#2A3246" />
        {Array.from({ length: 30 }).map((_, i) => (
          <circle key={i} cx={260 + (i % 10) * 26} cy={1560 + Math.floor(i / 10) * 26} r={6} fill="#0A0D15" />
        ))}
        <Light x={760} y={1380} rx={460} ry={220} g="gWarm" o={0.12} />
        <BatOver pose={P(t - 3)} s={dead()} k={0.8} />
      </Scr>
      <Flat>
        <RainLight t={t + 1230} />
      </Flat>
    </g>
  );
};

// S19 44.5-47.0: very close: his mouth opens and nothing comes; a shaking breath; then, "Aku nggak baik."
export const S19: React.FC<ShotProps> = ({ t, len }) => {
  const s = 6.8;
  const trem = t > 8 && t < 32 ? Math.sin(t * 0.7) * 1.2 * Math.sin(((t - 8) / 24) * Math.PI) : t > 56 ? Math.sin((t - 56) * 0.6) * 1.0 * Math.exp(-(t - 56) / 14) : 0;
  const pose = pose0({ x: 540, y: 820 + 176 * s + trem * 2, scale: s, yaw: 0.08, headTilt: -1 + Math.sin(t / 25) * 0.6 });
  const base = faceKeys(t, [[0, 'lift'], [4, 'silent', 14], [30, 'speak', 4]]);
  const talk = jaw(t, 'S19');
  const fp: FaceP = { ...base, open: t >= 30 ? Math.max(0.1, talk) : base.open * (0.97 + 0.03 * Math.sin(t * 0.35)), smile: base.smile + trem * 0.6, tear: t > 18 ? clamp((t - 18) / 40) : 0 };
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.09]], (u) => u)} fx={540} fy={900}>
        <Windscreen t={t + 600} lamp={0.6} warm={1} />
        <Arga pose={pose} fp={fp} blink={0} rimId="rimWarm" />
        <PhoneAtEar pose={pose} ex={60} ang={-6} side={1} />
        <Light x={980} y={1300} rx={700} g="gWarm" o={0.3} />
      </Scr>
    </g>
  );
};

// S20 47.0-49.0: low, mid-close, the battery in frame: the grey outline fills with a hairline of green and a small
// bolt. 1 %. No blinking.
export const S20: React.FC<ShotProps> = ({ t, len }) => {
  const P = (tt: number) => pose0({ x: 580, y: 1160 + 176 * 3.4, scale: 3.4, yaw: 0.25, headTilt: -6 + Math.sin(tt / 30), look: 0 });
  const pose = P(t);
  const fp: FaceP = { ...FACES.speak, eye: kf(t, [[0, 0.1], [30, 0.1], [40, 0.6]]), open: 0.06, tear: clamp(0.5 + t / 60), brow: 0.8 };
  const hd = headPoint(P(t - 3));
  const ring = clamp((t - 9) / 11);
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1.1], [len, 1]], (u) => u)} fx={560} fy={900}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#10131D" />
        {/* the car's roof lining above him, the top of the windscreen with the lamp's glow */}
        <path d="M -300 -300 L 1380 -300 L 1380 420 Q 540 520 -300 440 Z" fill="#171B28" />
        <path d="M -300 440 Q 540 520 1380 420 L 1380 760 L -300 760 Z" fill="#1E2840" />
        <Light x={260} y={600} rx={460} g="gCold" o={0.45} />
        <Arga pose={{ ...pose, y: pose.y + breath(t, 4, 50), armL: { a: 4, b: 0 }, armR: { a: 4, b: 0 } }} fp={fp} rimId="rimWarm" />
        <PhoneAtEar pose={{ ...pose, y: pose.y + breath(t, 4, 50) }} ex={58} ang={-8} side={1} />
        <LowShade y={1500} />
        <Light x={820} y={1200} rx={560} g="gWarm" o={0.35} />
        <path d="M -260 2100 Q 540 1240 1340 2100" stroke="#090B12" strokeWidth={120} fill="none" />
        <path d="M -200 1990 Q 540 1215 1280 1990" stroke="#2C3346" strokeWidth={8} fill="none" opacity={0.8} />
        <rect x={-300} y={1700} width={W + 600} height={500} fill="#07080D" />
        <BatOver pose={P(t - 3)} s={t < 9 ? dead() : one(t, 9)} k={0.95} />
        {t >= 9 && t < 20 ? <circle cx={hd.x - 30} cy={hd.y - 62 * 3.4 - 160} r={lerp(30, 260, easeOut(ring))} fill="none" stroke="#4FD27A" strokeWidth={6} opacity={0.4 * (1 - ring)} /> : null}
      </Scr>
    </g>
  );
};

// S21 49.0-52.9: from the back seat: "Nggak apa-apa. Cerita aja, aku dengerin." His shoulders drop; a small laugh
// through the tears; he wipes his eyes and begins: "Ayah..."
export const S21: React.FC<ShotProps> = ({ t, len }) => {
  const laugh = t > 34 && t < 62 ? Math.abs(Math.sin(((t - 34) / 28) * Math.PI * 3)) * 6 * (1 - (t - 34) / 40) : 0;
  const P = (tt: number) =>
    poseAt(tt, [
      { f: 0, p: { x: 640, y: 880 + 176 * 2.3, scale: 2.3, yaw: 0.8, headTilt: 5, tilt: 3 } },
      { f: 14, p: { y: 870 + 176 * 2.3, tilt: 2 } },
      { f: 34, p: { y: 900 + 176 * 2.3, tilt: 5, headTilt: 9 } },
      { f: 90, p: { y: 895 + 176 * 2.3, headTilt: 3, yaw: 0.85 } },
    ]);
  const p0 = P(t);
  const pose = { ...p0, y: p0.y - laugh };
  const talk = jaw(t, 'S21');
  const base = faceKeys(t, [[0, 'speak'], [16, 'relief', 12], [84, 'tell', 10]]);
  const fp: FaceP = { ...base, open: Math.max(base.open * (t > 34 && t < 62 ? 0.5 + laugh / 8 : 1), talk), tear: clamp(0.4 + t / 80) };
  const wipe = kf(t, [[46, 0], [56, 1], [74, 1], [84, 0]]);
  const eye = headPoint(pose, { x: 40, y: -176 });
  const sh = { x: pose.x - 30, y: pose.y - 245 };
  return (
    <g>
      <EpDefs />
      <Scr z={kf(t, [[0, 1], [len, 1.1]], (u) => u)} fx={600} fy={900}>
        <Windscreen t={t + 700} lamp={0.9} warm={0.8} />
        <Arga pose={pose} fp={fp} blink={blinkAt(t, 0.4, 70)} rimId="rimWarm" />
        <PhoneAtEar pose={pose} ex={-20} ang={-16} side={1} />
        <Light x={1000} y={860} rx={420} g="gWarm" o={0.4} />
        {wipe > 0.01 ? <Arm pts={[sh, { x: lerp(sh.x + 40, eye.x - 60, wipe), y: lerp(sh.y + 200, eye.y + 120, wipe) }, { x: lerp(sh.x + 80, eye.x + 6, wipe), y: lerp(sh.y + 260, eye.y + 30, wipe) }]} w={25} hand={{ ang: lerp(170, 200, wipe), s: 2.4, side: 1, ring: true }} /> : null}
        <path d={`M 300 2200 L 330 1240 Q 360 1150 520 1140 L 980 1130 Q 1080 1140 1090 1240 L 1120 2200 Z`} fill="#141926" stroke="#2A3145" strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${350 + i * 4} ${1330 + i * 150} Q 710 ${1300 + i * 150} ${1080 - i * 4} ${1330 + i * 150}`} stroke="#0C0F17" strokeWidth={10} fill="none" />
        ))}
        <Light x={820} y={1200} rx={360} ry={160} g="gWarm" o={0.2} />
        <rect x={360} y={760} width={170} height={300} rx={70} fill="#0F121B" stroke="#232838" strokeWidth={6} />
        <BatOver pose={P(t - 3)} s={one(t + 60, 0)} k={0.75} />
        {/* the front passenger seat's headrest, near and soft */}
        <g filter="url(#blur16)">
          <rect x={-180} y={640} width={420} height={460} rx={120} fill="#0B0D14" />
          <rect x={-200} y={1100} width={520} height={1100} rx={60} fill="#0D1018" />
        </g>
      </Scr>
      <Flat>
        <RainLight t={t + 1470} seed={71} g="gCold" o={0.13} />
      </Flat>
    </g>
  );
};

// S22 52.9-60.0: the high wide again, pulling out: his car alone, the cabin warm with the phone's light, a small green
// 1 % over the roof. The drizzle thins, the lamp holds steady. The two lines. Black.
export const S22: React.FC<ShotProps> = ({ t, len }) => {
  const z = kf(t, [[0, 1.32], [len, 1.0]], (u) => 1 - Math.pow(1 - u, 1.35));
  return (
    <g>
      <EpDefs />
      <Scr z={z} fx={ARGA_CAR.x} fy={ARGA_CAR.y - 40} dx={-60} dy={110}>
        <ParkingLot t={t + 900} cars={[]} />
        <CarTop x={ARGA_CAR.x} y={ARGA_CAR.y} body="#38405A" glow={0.85} warm={1} />
        <Light x={ARGA_CAR.x} y={ARGA_CAR.y} rx={260} g="gWarm" o={0.25} />
        <LampPost />
        <Battery x={ARGA_CAR.x - 48} y={ARGA_CAR.y - 178} w={88} s={one(t + 200, 0, true)} />
      </Scr>
      <Flat>
        <Rain t={t + 900} n={Math.round(lerp(110, 50, clamp(t / 150)))} o={lerp(0.3, 0.17, clamp(t / 150))} cone={[LAMP.pool.x, 640, 520]} />
        <BigLine lines={['Menyendiri itu boleh.', 'Menghilang', 'yang bikin sakit.']} o={[clamp((t - 63) / 10), clamp((t - 108) / 10), clamp((t - 108) / 10)]} y={600} size={74} />
        <rect x={0} y={0} width={W} height={H} fill="#000" opacity={clamp((t - 195) / 18)} />
      </Flat>
    </g>
  );
};

import { clamp, rnd, settle, easeOut } from '../../engine';

// The film's clock. Every state the story changes (the phone ringing, the text being typed, the carousel stopping,
// the tree lighting up) is a pure function of the global frame f, so any shot that shows the room shows it in the
// right state, and ambient things (snow, flicker) run on through the cuts instead of restarting.

export const FPS = 30;
export const BPM = 112; // Hooktheory TheoryTab's estimate for the song; cuts sit on this beat grid
export const BEAT = (60 * FPS) / BPM; // 16.07 frames
export const b = (n: number) => Math.round(n * BEAT);

/** Where each shot starts (global frames, on beats). Mirrors the edit in episode.json. */
export const CUT = {
  S1: b(0),
  S2: b(4),
  S3: b(9),
  S4: b(12),
  S6: b(16), // (S5, a second slumped wide, was cut after the first review: it repeated S2)
  S7: b(20),
  S8: b(24),
  S9: b(28),
  S8b: b(30),
  S10: b(36),
  S11: b(40),
  S12: b(44),
  S13: b(50),
  END: b(60),
};

/** Story events, global frames. */
export const EV = {
  decline: CUT.S8 + 12, // the thumb declines the call (in the phone insert): the buzzing stops, the screen ends the call
  typeA: CUT.S8 + 23, // "Merry Christmas." starts appearing
  typeB: CUT.S8b + 4, // " Please don't call." starts
  send: CUT.S8b + 50, // the send tap: the bubble rises
  down: CUT.S10 + 26, // the phone lands face down on the floor
  lastBuzz: CUT.S10 + 40, // one more short buzz, face down; nobody looks
  touch: CUT.S11 + 20, // the hand touches the carousel: it slows and stops
  treeOn: CUT.S12 + 30, // the foot switch: the tree lights come on, bottom to top
};

export const MSG_A = 'Merry Christmas.';
export const MSG_B = " Please don't call.";
const PER_CHAR = 1.5; // frames per typed character

/** What the input field holds at f. */
export const typed = (f: number) => {
  const na = clamp(Math.floor((f - EV.typeA) / PER_CHAR) + 1, 0, MSG_A.length);
  const nb = clamp(Math.floor((f - EV.typeB) / PER_CHAR) + 1, 0, MSG_B.length);
  return MSG_A.slice(0, na) + MSG_B.slice(0, nb);
};
/** Frame a given character index lands (for the thumb taps and the key sounds). */
export const typeFrames = () => [
  ...Array.from({ length: MSG_A.length }, (_, i) => Math.ceil(EV.typeA + i * PER_CHAR)),
  ...Array.from({ length: MSG_B.length }, (_, i) => Math.ceil(EV.typeB + i * PER_CHAR)),
];

/** The phone's buzz envelope (0..1): two beats a cycle, on for one and a half, while the call rings. */
export const RING_PERIOD = 2 * BEAT;
export const RING_ON = 1.5 * BEAT;
export const buzz = (f: number) => {
  if (f >= EV.lastBuzz && f < EV.lastBuzz + 12) return clamp((f - EV.lastBuzz + 1) / 2) * clamp((EV.lastBuzz + 12 - f) / 3);
  if (f >= EV.decline || f < 0) return 0;
  const ph = f % RING_PERIOD;
  return ph < RING_ON ? clamp((ph + 1) / 2) * clamp((RING_ON - ph) / 3) : 0;
};
/** Frames where a ring pulse starts (for the sound). */
export const ringStarts = () => {
  const out: number[] = [];
  for (let k = 0; k * RING_PERIOD < EV.decline - 6; k++) out.push(Math.round(k * RING_PERIOD));
  return out;
};

export type ScreenState = 'call' | 'msg' | 'off';
export const screen = (f: number): ScreenState => (f < EV.decline ? 'call' : f < EV.down - 2 ? 'msg' : 'off');
export const faceDown = (f: number) => f >= EV.down - 2;

/** The carousel's turn (radians). One turn every 160 frames; after the touch it slows to a stop with a small settle. */
const OMEGA = (2 * Math.PI) / 160;
const STOP = 24;
export const carouselAngle = (f: number) => {
  if (f < EV.touch) return OMEGA * f;
  const p = clamp((f - EV.touch) / STOP);
  const base = OMEGA * EV.touch + OMEGA * STOP * (p - (p * p) / 2);
  return base + (f > EV.touch + STOP ? settle(f - EV.touch - STOP, 0.035, 0.9, 6) : 0);
};
/** How fast it turns now, 0..1 (horses bob only while it turns). */
export const carouselSpeed = (f: number) => (f < EV.touch ? 1 : 1 - clamp((f - EV.touch) / STOP));

/** The haunting: the street light flickers until the carousel is stopped, then holds steady. */
export const flicker = (f: number) => {
  if (f > EV.touch + 12) return 1;
  // a burst every ~2.4 s: two dips of 4 frames, 4 frames apart (never more than 2 dips in a second)
  const ph = (f + 30) % 71;
  if (ph < 4) return 0.3;
  if (ph >= 8 && ph < 12) return rnd(71, Math.floor(f / 71)) > 0.35 ? 0.45 : 1;
  return 1;
};

/** The tree lights: a bulb at relative height h (0 bottom, 1 top) comes on in a wave after the switch. */
export const bulbOn = (f: number, h: number) => clamp((f - EV.treeOn - (h * 14)) / 3);
export const treeLevel = (f: number) => easeOut(clamp((f - EV.treeOn) / 18));
export const phoneGlow = (f: number) => (screen(f) === 'off' ? 0 : 1);

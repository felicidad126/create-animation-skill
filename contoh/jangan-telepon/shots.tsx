import React from 'react';
import { Hero, poseAt, faceAt, kf, easeOut, easeIn, easeInOut, camT, clamp, lerp, rnd, Glow, Pose, ShotProps, FONT, WallFrame } from '../../engine';
import { HERO_LOOK, mixXY, mixLimb, breath, face, ringsAt, ikArm, knee, headAt, handR, onKnees, hugging, sitBase, Sitter, HandPhone, GrabPhone, ahead, InsertHand, thumbTip, TopFeet } from './cast';
import { Flat, ROOM, ROOM_LO, SPOT, seat, Carousel, CallScreen, Horse, horseShadow, CAROUSEL_K, floorPhoneQuad } from './flat';
import { CUT, EV, buzz, typed, MSG_A, carouselAngle, carouselSpeed, flicker, treeLevel, typeFrames, screen } from './story';

// "Jangan telepon" (9x16). Shots draw the state of the room from the global frame f (story.ts) and their own motion
// from their clock t. Screen direction: the hero sits on the floor against the sofa, profile facing right, all film.

type XY = { x: number; y: number };
const PALMOFF = 10; // the rig's palm centre sits 10 units past the wrist
const TOPK = 615 / 78; // S1, S10: the phone is 615 tall there and 78 in the hero's hand at scale 1, so hands and feet scale with it

/** Zoom between two values in log space (a push spends equal time per doubling). */
const zoomKf = (t: number, keys: [number, number][], ease = easeInOut) => Math.exp(kf(t, keys.map(([f, z]) => [f, Math.log(z)] as [number, number]), ease));

/** Phone body for the big inserts: a rounded slab with the screen content (children, in screen units) clipped in. */
const Handset: React.FC<{ x: number; y: number; w: number; rot?: number; id: string; glow?: number; flip?: number; children: React.ReactNode }> = ({ x, y, w, rot = 0, id, glow = 1, flip = 0, children }) => {
  const h = w * 2.05;
  const sw = w * 0.9;
  const sh = h - w * 0.1;
  const c = Math.cos(flip * Math.PI);
  const back = c < 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <clipPath id={`${id}scr`}>
          <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={w * 0.1} />
        </clipPath>
      </defs>
      {glow > 0 ? <circle cx={0} cy={0} r={w * 1.6} fill="url(#g3cool)" opacity={0.5 * glow} style={{ mixBlendMode: 'screen' }} /> : null}
      <rect x={-w / 2 + w * 0.05 + w * 0.12 * Math.sin(flip * Math.PI)} y={-h / 2 + w * 0.07} width={w} height={h} rx={w * 0.15} fill="#000" opacity={0.4} transform={`scale(${Math.max(0.05, Math.abs(c))} 1)`} />
      <g transform={`scale(${Math.max(0.02, Math.abs(c))} 1)`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.15} fill={back ? '#24222E' : '#17161E'} stroke="#44424F" strokeWidth={w * 0.012} />
        {back ? (
          <g>
            <rect x={w * 0.08} y={-h / 2 + w * 0.08} width={w * 0.34} height={w * 0.34} rx={w * 0.08} fill="#1A1922" stroke="#3A3846" strokeWidth={w * 0.01} />
            <circle cx={w * 0.17} cy={-h / 2 + w * 0.17} r={w * 0.06} fill="#0C0B10" />
            <circle cx={w * 0.33} cy={-h / 2 + w * 0.17} r={w * 0.06} fill="#0C0B10" />
            <circle cx={w * 0.17} cy={-h / 2 + w * 0.33} r={w * 0.035} fill="#0C0B10" />
          </g>
        ) : (
          <g>
            <g clipPath={`url(#${id}scr)`}>
              <g transform={`translate(${-sw / 2} ${-sh / 2})`}>{children}</g>
            </g>
            <rect x={-w * 0.1} y={-sh / 2 + w * 0.025} width={w * 0.2} height={w * 0.05} rx={w * 0.025} fill="#000" />
          </g>
        )}
        <path d={`M ${-w / 2 + w * 0.08} ${-h / 2 + w * 0.04} L ${w * 0.1} ${-h / 2 + w * 0.04}`} stroke="#FFFFFF" strokeWidth={w * 0.008} opacity={0.18} />
      </g>
    </g>
  );
};

/** The end of the film: fade the picture out over the last frames of a shot. */
const FadeOut: React.FC<{ t: number; len: number; n?: number }> = ({ t, len, n = 18 }) => {
  const o = clamp((t - (len - n)) / n);
  return o > 0 ? <rect x={-2000} y={-2000} width={6000} height={6000} fill="#05040A" opacity={o} /> : null;
};

// ================================================================== the floor from above (S1 and S10 rhyme)
const TopFloor: React.FC<{ f: number }> = ({ f }) => {
  const fl = flicker(f);
  return (
    <g>
      <rect x={-200} y={-800} width={2400} height={2800} fill="#3A2C30" />
      {Array.from({ length: 22 }).map((_, i) => {
        const x = 200 + i * 86;
        return (
          <g key={i}>
            <path d={`M ${x} -800 L ${x} 2000`} stroke="#2A1F24" strokeWidth={4} />
            {[0, 1, 2].map((k) => {
              const y = -600 + rnd(i, k) * 2400;
              return <path key={k} d={`M ${x} ${y} L ${x + 86} ${y}`} stroke="#2A1F24" strokeWidth={3} />;
            })}
            <path d={`M ${x + 30} -800 L ${x + 30} 2000`} stroke="#45353A" strokeWidth={1.5} opacity={0.4} />
          </g>
        );
      })}
      {/* the rug's corner and the tree's cord to its switch */}
      <path d="M 200 1180 L 640 1180 L 640 2000 L 200 2000 Z" fill="#3A2C40" />
      <path d="M 220 1205 L 615 1205 L 615 2000" stroke="#54405A" strokeWidth={8} fill="none" />
      <path d="M 1560 -420 C 1420 200 1300 980 860 1250" stroke="#141018" strokeWidth={9} fill="none" />
      <circle cx={830} cy={1262} r={42} fill="#26232E" stroke="#3A3646" strokeWidth={8} />
      <circle cx={830} cy={1262} r={18} fill={treeLevel(f) > 0.05 ? '#FFB46A' : '#5A5464'} />
      {/* the street lamp's light through the window, flickering on the boards */}
      <g style={{ mixBlendMode: 'screen' }} opacity={0.16 * fl}>
        <path d="M 1080 -420 L 1560 -420 L 1660 260 L 1180 260 Z" fill="#FFB46A" />
      </g>
      <path d="M 1370 -420 L 1410 260" stroke="#3A2C30" strokeWidth={24} opacity={0.6 * fl} />
      <path d="M 1110 -150 L 1600 -150" stroke="#3A2C30" strokeWidth={22} opacity={0.6 * fl} />
    </g>
  );
};
const BuzzMarks: React.FC<{ x: number; y: number; bz: number; k?: number }> = ({ x, y, bz, k = 1 }) =>
  bz > 0 ? (
    <g stroke="#CFE6FF" strokeWidth={9 * k} strokeLinecap="round" fill="none" opacity={0.8 * bz}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${x + sd * 205 * k} ${y - 120 * k} q ${sd * 22 * k} ${50 * k} 0 ${100 * k}`} />
          <path d={`M ${x + sd * 250 * k} ${y - 160 * k} q ${sd * 32 * k} ${90 * k} 0 ${180 * k}`} />
        </g>
      ))}
    </g>
  ) : null;

// ================================================================== S1: the phone ringing on the floor (insert)
export const S1: React.FC<ShotProps> = ({ t, len, f }) => {
  const bz = buzz(f);
  const drift = kf(f, [[0, 0], [64, 18]], (x) => x);
  const jx = bz ? Math.sin(f * 9.1) * 4 * bz : 0;
  const jr = bz ? Math.sin(f * 7.3) * 0.9 * bz : 0;
  const px = 930 + drift + jx;
  const py = 610 - drift * 0.4;
  return (
    <g transform={camT(940, 600, zoomKf(t, [[0, 1.0], [len, 1.07]]))}>
      <TopFloor f={f} />
      <TopFeet k={TOPK} />
      <Glow x={px} y={py} r={620} kind="cool" o={0.55} />
      <Handset x={px} y={py} w={300} rot={-9 + jr} id="s1ph" glow={1}>
        <CallScreen w={270} h={585} f={f} />
      </Handset>
      <BuzzMarks x={px} y={py} bz={bz} />
    </g>
  );
};

// ================================================================== S2: the room (wide)
export const S2: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM);
  const p = onKnees({ ...sitBase(ROOM, { look: 0.55, headTilt: 12 }), ...face(t, f, [[0, 'tired']], 5) });
  return (
    <g transform={camT(925, 712, zoomKf(t, [[0, 1.36], [len, 1.42]]))}>
      <Flat f={f} id="s2" veil={0.34} />
      <Sitter p={{ ...p, y: p.y + breath(f) * 0.5 }} floor={s.floor} rim="rimBlue" />
      <Glow x={p.x + 60} y={s.floor - 10} r={170} kind="cool" o={0.32} />
    </g>
  );
};

// ================================================================== S3: the face, lit blue from below (close-up)
export const S3: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM);
  const p = onKnees({ ...sitBase(ROOM, { yaw: 0.45, look: 0.45, headTilt: kf(t, [[0, 6], [len, 10]]) }), ...face(t, f, [[0, 'tired']], 7) });
  const head = headAt(p);
  const fl = flicker(f);
  return (
    <g transform={camT(head.x + 20, head.y + 60, zoomKf(t, [[0, 3.2], [len, 3.45]]))}>
      <Flat f={f} id="s3" veil={0.5} />
      {/* the street light's flicker reaching the wall behind */}
      <Glow x={head.x + 190} y={head.y - 120} r={260} o={0.22 * fl} />
      <Sitter p={{ ...p, y: p.y + breath(f) * 0.5 }} floor={s.floor} rim="rimBlue" />
      <Glow x={head.x + 50} y={head.y + 190} r={220} kind="cool" o={0.45} />
    </g>
  );
};

// ================================================================== S4: the carousel turning on its own (insert)
const CarouselWall: React.FC<{ f: number; id: string; spread?: number; cx?: number }> = ({ f, id, spread = 1, cx = 960 }) => {
  const theta = carouselAngle(f);
  const sp = carouselSpeed(f);
  const items: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const s = horseShadow(theta, sp, i);
    if (!s) continue;
    const k = 4.2 * s.k;
    const sx = cx + 420 * s.x * spread;
    items.push(
      <g key={i} opacity={s.o}>
        <path d={`M ${sx} -700 L ${sx} 1200`} stroke="#07050C" strokeWidth={3.2 * k} />
        <Horse x={sx} y={300 + s.bob * 4.2} k={k} flip={-1} shadow fill="#07050C" gait={s.gait} />
      </g>,
    );
  }
  return (
    <g>
      <defs>
        <radialGradient id={`${id}w`}>
          <stop offset="0%" stopColor="#FFC27A" stopOpacity={0.42} />
          <stop offset="60%" stopColor="#FFB46A" stopOpacity={0.13} />
          <stop offset="100%" stopColor="#FFB46A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-400} y={-900} width={2800} height={2000} fill="#2F3350" />
      <WallFrame x={1180} y={-160} w={260} h={320} art={2} />
      <ellipse cx={cx} cy={380} rx={900} ry={760} fill={`url(#${id}w)`} style={{ mixBlendMode: 'screen' }} />
      <g opacity={0.55}>{items}</g>
    </g>
  );
};
/** The sofa's seat cushion, close: the carousel stands on it, beside the hero's shoulder. */
const TableTop: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-400} y={y} width={2800} height={1200} fill="#5A5070" />
    <rect x={-400} y={y} width={2800} height={12} fill="#FFC98A" opacity={0.35} />
    <path d={`M -400 ${y + 150} Q 960 ${y + 120} 2400 ${y + 150}`} stroke="#4A425C" strokeWidth={8} fill="none" opacity={0.7} />
    <path d={`M 1500 ${y} L 1700 ${y} L 1900 ${y + 600} L 1560 ${y + 600} Z`} fill="#7A3E3E" />
    <path d={`M 1500 ${y} L 1560 ${y + 600}`} stroke="#5E2E30" strokeWidth={10} />
  </g>
);

export const S4: React.FC<ShotProps> = ({ t, len, f }) => (
  <g transform={camT(960, 600, zoomKf(t, [[0, 1.0], [len, 1.06]]))}>
    <CarouselWall f={f} id="s4" />
    <TableTop y={980} />
    <Carousel x={960} y={985} s={3.6} theta={carouselAngle(f)} speed={carouselSpeed(f)} />
    <Glow x={960} y={560} r={520} o={0.35} />
  </g>
);

// ================================================================== S5: the shadows round the walls (wide, low angle)
export const S5: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM_LO);
  const b = poseAt(t, [
    { f: 0, p: { ...sitBase(ROOM_LO), look: 0.3, headTilt: 10, tilt: -6 } },
    { f: 46, p: { tilt: 16, headTilt: 18, look: 0.1 } },
    { f: len, p: { tilt: 30, headTilt: 24, look: 0 } },
  ]);
  const p = hugging({ ...b, y: b.y + breath(f) * 0.5, ...face(t, f, [[0, 'tired']], 11) });
  return (
    <g transform={camT(655, 500, zoomKf(t, [[0, 1.55], [len, 1.66]]))}>
      <Flat f={f} id="s5" r={ROOM_LO} veil={0.4} />
      <Sitter p={p} floor={s.floor} rim="rimBlue" />
      <Glow x={s.x + 60} y={s.floor - 10} r={150} kind="cool" o={0.28} />
    </g>
  );
};

// ================================================================== S6: THE TURN: the head lifts (close-up, profile)
const s6Keys = (t: number, len: number) =>
  poseAt(Math.max(0, t), [
    { f: 0, p: { ...sitBase(ROOM), tilt: 14, headTilt: 36, look: 0 } },
    { f: 12, p: { tilt: 15, headTilt: 37 } },
    { f: 30, p: { tilt: -4, headTilt: 0, look: 0.3 }, ease: easeInOut },
    { f: 34, p: { tilt: -7, headTilt: -3 } },
    { f: len, p: { tilt: -6, headTilt: 0, look: 0.6 } },
  ]);
export const S6: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM);
  const b = s6Keys(t, len);
  // a breath: the shoulders rise as the head comes up, then settle
  const lift = kf(t, [[16, 0], [30, -6], [46, 0]]);
  const fa = faceAt(t, [[0, 'tired'], [33, 'resolve']]);
  const pose: Pose = { ...b, expr: fa.expr, blink: t < 24 ? 1 : fa.blink, rings: ringsAt(f) };
  const hug = hugging(pose);
  const rest = onKnees(pose);
  const k = easeInOut(clamp((t - 12) / 18));
  const p: Pose = { ...hug, y: b.y + lift, armR: mixLimb(hug.armR, rest.armR, k), armL: mixLimb(hug.armL, rest.armL, k) };
  // the camera rises with the head, half as far and a few frames behind, so the lift itself shows in the frame
  // the camera rises with the head, half as far, on its own eased curve (no jolt when the lift starts)
  const up = headAt(s6Keys(len, len));
  const down = headAt(s6Keys(0, len));
  const camA = mixXY({ x: up.x + 30, y: up.y }, down, 0.62);
  const camB = { x: up.x + 20, y: up.y };
  const c = mixXY(camA, camB, easeInOut(clamp((t - 8) / 34)));
  return (
    <g transform={camT(c.x + 10, c.y + 95, zoomKf(t, [[0, 2.75], [len, 2.95]]))}>
      <Flat f={f} id="s6" veil={0.5} />
      <Sitter p={p} floor={s.floor} rim="rimBlue" />
      <Glow x={s.x + 80} y={s.floor - 20} r={240} kind="cool" o={0.42} />
    </g>
  );
};

// ================================================================== S7: picks up the ringing phone (medium)
export const S7: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM);
  const phoneAt = ROOM.P(SPOT.phone.u, 1, SPOT.phone.w);
  const T = 16; // the grab
  const b = poseAt(t, [
    { f: 0, p: { ...sitBase(ROOM), look: 0.6, headTilt: 0, tilt: -6 } },
    { f: 4, p: { tilt: -9, look: 0.85 } },
    { f: T, p: { tilt: 34, headTilt: -6, look: 0.95 }, ease: easeOut },
    { f: T + 4, p: { tilt: 32 } },
    { f: 34, p: { tilt: -3, headTilt: 8, look: 0.7 }, ease: easeInOut },
    { f: 38, p: { tilt: -5 } },
    { f: len, p: { tilt: -4, headTilt: 10 } },
  ]);
  const fa = face(t, f, [[0, 'resolve'], [36, 'worried']], 13);
  const base = onKnees({ ...b, ...fa });
  const head = headAt(b);
  const up = { x: head.x + 70 * b.scale, y: head.y + 108 * b.scale };
  const reach = kf(t, [[2, 0], [T, 1]], easeOut);
  const lift = kf(t, [[T + 3, 0], [34, 1]], easeInOut);
  const kR = knee(b, 1);
  const grab = { x: phoneAt.x, y: phoneAt.y - 4 };
  const tgt = t < T + 3 ? mixXY(ahead(b, 1, { x: kR.x - 6 * b.scale, y: kR.y - 12 * b.scale }), grab, reach) : mixXY(grab, up, lift);
  const p: Pose = { ...base, y: base.y + breath(f) * 0.5, armR: ikArm(b, 1, tgt) };
  const held = t >= T;
  const hand = handR(p);
  const bz = buzz(f);
  const jx = bz ? Math.sin(f * 9.1) * 2.2 * bz : 0;
  // the phone leaves the floor exactly as it lay there, under the hand, then turns up toward the face
  const phone = held ? <GrabPhone floorQuad={floorPhoneQuad(ROOM)} hand={hand} grabHand={grab} s={b.scale} k={lift} rot={-8} f={f} jx={jx} /> : null;
  return (
    <g transform={camT(s.x + 85, s.y - 40, zoomKf(t, [[0, 1.8], [len, 1.9]]))}>
      <Flat f={f} id="s7" veil={0.44} phone={!held} />
      <Sitter p={p} floor={s.floor} rim="rimBlue" held={phone} />
      <Glow x={held ? hand.x : phoneAt.x} y={held ? hand.y - 50 : phoneAt.y} r={held ? 170 : 140} kind="cool" o={0.4} />
    </g>
  );
};

// ================================================================== S8: decline, then type the message (insert, POV)
const Thread: React.FC<{ w: number; h: number; f: number }> = ({ w, h, f }) => {
  const txt = typed(f);
  const sent = f >= EV.send;
  const rise = easeOut(clamp((f - EV.send) / 12));
  const lines = txt.length > MSG_A.length ? [MSG_A, txt.slice(MSG_A.length + 1)] : [txt];
  const cursorOn = Math.floor(f / 9) % 2 === 0 && !sent;
  const fs = w * 0.078;
  const inY = h * 0.535;
  const bubbleW = w * 0.8;
  const bubbleH = fs * 3.1;
  const bx = w - bubbleW - w * 0.04;
  const by = lerp(inY, h * 0.33, rise);
  return (
    <g>
      <rect width={w} height={h} fill="#141826" />
      {/* the old thread, greeked: theirs on the left, a short one of ours */}
      <g opacity={lerp(1, 0.7, rise)} transform={`translate(0 ${-rise * h * 0.12})`}>
        {[
          { y: 0.13, wd: 0.52, n: 2, me: false },
          { y: 0.225, wd: 0.38, n: 1, me: false },
          { y: 0.29, wd: 0.3, n: 1, me: true },
          { y: 0.355, wd: 0.6, n: 3, me: false },
        ].map((bb, i) => (
          <g key={i}>
            <rect x={bb.me ? w * (0.95 - bb.wd) : w * 0.05} y={h * bb.y} width={w * bb.wd} height={h * (0.02 + 0.026 * bb.n)} rx={w * 0.04} fill={bb.me ? '#2D4E7A' : '#2A2F42'} />
            {Array.from({ length: bb.n }).map((_, k) => (
              <rect key={k} x={(bb.me ? w * (0.95 - bb.wd) : w * 0.05) + w * 0.04} y={h * (bb.y + 0.016 + k * 0.026)} width={w * bb.wd * (k === bb.n - 1 ? 0.55 : 0.82)} height={h * 0.011} rx={h * 0.005} fill="#C8D4EE" opacity={0.35} />
            ))}
          </g>
        ))}
      </g>
      {/* header: the same faceless avatar, a greeked name */}
      <rect width={w} height={h * 0.1} fill="#1B2032" />
      <circle cx={w * 0.17} cy={h * 0.055} r={w * 0.06} fill="#5A6E96" />
      <circle cx={w * 0.17} cy={h * 0.048} r={w * 0.024} fill="#9AAACC" />
      <rect x={w * 0.27} y={h * 0.045} width={w * 0.3} height={h * 0.014} rx={h * 0.007} fill="#C8D4EE" opacity={0.6} />
      {/* the message, once sent, rising into the thread */}
      {sent ? (
        <g>
          <rect x={bx} y={by} width={bubbleW} height={bubbleH} rx={w * 0.05} fill="#3A6EA8" />
          <text x={bx + w * 0.045} y={by + fs * 1.22} fontFamily={FONT.title} fontWeight={600} fontSize={fs} fill="#F4F6FF">
            {MSG_A}
          </text>
          <text x={bx + w * 0.045} y={by + fs * 2.42} fontFamily={FONT.title} fontWeight={600} fontSize={fs} fill="#F4F6FF">
            {"Please don't call."}
          </text>
        </g>
      ) : null}
      {/* the input field */}
      <rect x={w * 0.03} y={inY} width={w * 0.8} height={fs * 3.1} rx={w * 0.05} fill="#232A3E" stroke="#3A4460" strokeWidth={w * 0.004} />
      {!sent
        ? lines.map((ln, i) => (
            <text key={i} x={w * 0.065} y={inY + fs * (1.22 + i * 1.2)} fontFamily={FONT.title} fontWeight={600} fontSize={fs} fill="#F4F6FF">
              {ln}
              {i === lines.length - 1 && cursorOn ? <tspan fill="#9FC0FF">|</tspan> : null}
            </text>
          ))
        : null}
      {/* send */}
      <circle cx={w * 0.905} cy={inY + fs * 1.55} r={w * 0.065} fill={txt.length && !sent ? '#3A6EA8' : '#2A3044'} />
      <path d={`M ${w * 0.905} ${inY + fs * 2.0} L ${w * 0.905} ${inY + fs * 1.05} M ${w * 0.877} ${inY + fs * 1.33} L ${w * 0.905} ${inY + fs * 1.05} L ${w * 0.933} ${inY + fs * 1.33}`} stroke="#F4F6FF" strokeWidth={w * 0.012} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* the keyboard, keys without letters */}
      <rect y={h * 0.66} width={w} height={h * 0.34} fill="#1B2030" />
      {[10, 9, 7, 4].map((n, row) =>
        Array.from({ length: n }).map((_, k) => {
          const kw = row === 3 ? (k === 1 ? w * 0.46 : w * 0.13) : w * 0.085;
          const gap = w * 0.012;
          const total = row === 3 ? w * 0.46 + w * 0.13 * 3 + gap * 3 : n * kw + (n - 1) * gap;
          let x0 = (w - total) / 2;
          if (row === 3) x0 += k === 0 ? 0 : k === 1 ? w * 0.13 + gap : k === 2 ? w * 0.59 + gap * 2 : w * 0.72 + gap * 3;
          else x0 += k * (kw + gap);
          return <rect key={`${row}-${k}`} x={x0} y={h * (0.68 + row * 0.075)} width={kw} height={h * 0.06} rx={w * 0.015} fill="#2C3348" />;
        }),
      )}
    </g>
  );
};
/** The call, declined: the screen goes to a dim red "ended" card with the hang-up button large, before the chat. */
const EndedScreen: React.FC<{ w: number; h: number; f: number }> = ({ w, h, f }) => {
  const k = easeOut(clamp((f - EV.decline) / 5));
  return (
    <g>
      <rect width={w} height={h} fill="#1E2A48" />
      <rect width={w} height={h} fill="#5A1E26" opacity={0.85 * k} />
      <circle cx={w / 2} cy={h * 0.34} r={w * 0.19} fill="#5A6E96" opacity={1 - 0.6 * k} />
      <circle cx={w / 2} cy={h * 0.31} r={w * 0.075} fill="#9AAACC" opacity={1 - 0.6 * k} />
      <circle cx={lerp(w * 0.27, w / 2, k)} cy={lerp(h * 0.82, h * 0.6, k)} r={w * lerp(0.1, 0.16, k)} fill="#D9564C" />
      <path d={`M ${lerp(w * 0.22, w * 0.42, k)} ${lerp(h * 0.825, h * 0.605, k)} Q ${lerp(w * 0.27, w / 2, k)} ${lerp(h * 0.8, h * 0.575, k)} ${lerp(w * 0.32, w * 0.58, k)} ${lerp(h * 0.825, h * 0.605, k)}`} stroke="#F6EFE3" strokeWidth={w * lerp(0.03, 0.045, k)} fill="none" strokeLinecap="round" />
    </g>
  );
};
const PhoneScreen: React.FC<{ w: number; h: number; f: number }> = ({ w, h, f }) =>
  f < EV.decline ? <CallScreen w={w} h={h} f={f} /> : f < EV.decline + 10 ? <EndedScreen w={w} h={h} f={f} /> : <Thread w={w} h={h} f={f} />;

export const S8: React.FC<ShotProps> = ({ t, f }) => {
  const PW = 520;
  const PH = PW * 2.05;
  // the hero's own hands at this phone's true scale (78 tall in the hand at scale 1): they hold it from below, so the
  // mittens cover the keyboard and leave the thread and the message clear
  const K = PH / 78;
  const sw = PW * 0.9;
  const sh = PH - PW * 0.1;
  const cx = 905;
  const cy = 590 + Math.sin(f / 23) * 4;
  const rot = -2 + Math.sin(f / 31) * 0.6;
  const scr = (u: number, v: number) => ({ x: cx - sw / 2 + u * sw, y: cy - sh / 2 + v * sh });
  // the right thumb: the decline button, then each key as it is typed, then send
  const taps = typeFrames();
  const last = taps.filter((k) => k <= f).pop() ?? -99;
  const idx = Math.max(0, taps.indexOf(last));
  const key = (i: number) => scr(0.12 + rnd(5, i) * 0.76, 0.71 + rnd(6, i) * 0.2);
  let thumb = key(idx);
  // the thumb comes to the red button from below and presses its lower right edge, so the button stays in view
  const red = scr(0.33, 0.87);
  if (f < EV.decline + 4) thumb = mixXY(key(3), red, easeOut(clamp((f - (EV.decline - 10)) / 8)));
  else if (f < taps[0]) thumb = mixXY(red, key(0), clamp((f - EV.decline - 6) / 8));
  if (f >= EV.send - 8) thumb = mixXY(key(idx), scr(0.905, 0.6), clamp((f - (EV.send - 8)) / 6));
  // sent: the thumb comes off the glass and the hand settles lower on the phone
  if (f > EV.send + 3) thumb = mixXY(scr(0.905, 0.6), scr(0.8, 0.95), easeInOut(clamp((f - EV.send - 3) / 22)));
  const tap = f - last >= 0 ? clamp(1 - (f - last) / 3) : 0;
  const press = Math.max(tap, clamp(1 - Math.abs(f - EV.send) / 4), clamp(1 - Math.abs(f - EV.decline) / 4));
  return (
    <g transform={camT(lerp(930, 960, kf(f, [[EV.send, 0], [EV.send + 40, 1]])), lerp(600, 470, kf(f, [[EV.send, 0], [EV.send + 40, 1]])), zoomKf(t, [[0, 1.0], [EV.send - CUT.S8, 1.04], [193, 1.16]]))}>
      {/* the dark room behind, out of focus: the carousel's warm glow, the window's cool */}
      <rect x={-600} y={-1000} width={3200} height={3200} fill="#100E1A" />
      <circle cx={480} cy={-160} r={420} fill="url(#g3warm)" opacity={0.26} />
      <circle cx={1440} cy={-300} r={360} fill="url(#g3cool)" opacity={0.2} />
      <Handset x={cx} y={cy} w={PW} rot={rot} id="s8ph" glow={1}>
        <PhoneScreen w={sw} h={sh} f={f} />
      </Handset>
      {/* the hero's own hands at the phone's scale: the left holds its edge, the right thumb works the screen */}
      {(() => {
        const palm = { x: cx - PW * 0.5 + 30, y: cy + PH * 0.5 - 10 };
        const from = { x: palm.x - 160, y: palm.y + 1000 };
        const d = Math.hypot(palm.x - from.x, palm.y - from.y);
        return <InsertHand from={from} at={{ x: palm.x - ((palm.x - from.x) / d) * PALMOFF * K, y: palm.y - ((palm.y - from.y) / d) * PALMOFF * K }} k={K} side={-1} />;
      })()}
      {(() => {
        const from = { x: cx + PW * 0.5 + 180, y: cy + PH * 0.5 + 1150 };
        const tip = { x: thumb.x, y: thumb.y + press * 6 };
        const off = { x: thumbTip(from, tip, K, 1).x - tip.x, y: thumbTip(from, tip, K, 1).y - tip.y };
        return <InsertHand from={from} at={{ x: tip.x - off.x, y: tip.y - off.y }} k={K} side={1} thumb={press} />;
      })()}
    </g>
  );
};

// ================================================================== S9: the eyes hesitate (extreme close-up)
export const S9: React.FC<ShotProps> = ({ t, len, f }) => {
  const b = sitBase(ROOM, { yaw: 0.42, look: kf(t, [[0, 0.6], [12, 0.15], [24, 0.55]]), headTilt: kf(t, [[0, 6], [len, 10]]), tilt: -4 });
  const fa = faceAt(t, [[0, 'worried'], [17, 'resolve']]);
  // still holding the phone up under the chin, as in S7 and S8: both hands on it, just below frame
  const h0 = headAt(b);
  const p: Pose = { ...b, expr: fa.expr, blink: fa.blink, rings: ringsAt(f), armR: ikArm(b, 1, { x: h0.x + 70 * b.scale, y: h0.y + 120 * b.scale }), armL: ikArm(b, -1, { x: h0.x + 40 * b.scale, y: h0.y + 128 * b.scale }) };
  const head = headAt(p);
  return (
    <g transform={camT(head.x + 26, head.y + 4, zoomKf(t, [[0, 6.0], [len, 6.4]]))}>
      <Flat f={f} id="s9" veil={0.55} phone={false} />
      <Hero look={HERO_LOOK} pose={p} rimId="rimBlue" shadow={0} />
      <Glow x={head.x + 60} y={head.y + 150} r={190} kind="cool" o={0.5} />
    </g>
  );
};

// ================================================================== S10: face down on the floor (insert, top-down: rhymes with S1)
export const S10: React.FC<ShotProps> = ({ t, len, f }) => {
  const T = EV.down - CUT.S10; // contact, shot clock
  const B = EV.lastBuzz - CUT.S10;
  const come = easeOut(clamp(t / 10));
  const flip = clamp((t - 8) / (T - 8)); // an even turn, over a little more than half a second, ending on the contact
  const lift = Math.sin(flip * Math.PI) * 0.05 + (1 - come) * 0.08;
  const bz = buzz(f);
  const jx = bz ? Math.sin(f * 9.1) * 4 * bz : 0;
  const jr = bz ? Math.sin(f * 7.3) * 0.9 * bz : 0;
  const px = lerp(700, 948, come) + jx;
  const py = lerp(900, 603, come);
  const land = t >= T ? kf(t, [[T, 0.975], [T + 3, 1]]) : 1;
  const away = easeIn(clamp((t - (T + 6)) / 14));
  // the hand keeps hold of the phone's near edge as it turns it over, then lets go and leaves
  const edge = Math.abs(Math.cos(flip * Math.PI));
  const K = TOPK; // the rig's hand at the top-down inserts' scale (same as the feet)
  const palm = { x: lerp(px - 150 * (1 + lift) * Math.max(0.12, edge), 160, away), y: lerp(py + 110 - 30 * (1 - edge), 1150, away) };
  const hand = { x: palm.x - 0.42 * PALMOFF * K, y: palm.y + 0.9 * PALMOFF * K };
  const glow = 1 - clamp(flip * 2);
  return (
    <g transform={camT(940, 600, zoomKf(t, [[0, 1.04], [len, 1.1]]))}>
      <TopFloor f={f} />
      <TopFeet k={TOPK} />
      {glow > 0 ? <Glow x={px} y={py} r={620} kind="cool" o={0.55 * glow} /> : null}
      <g transform={`translate(${px} ${py}) scale(${(1 + lift) * land}) translate(${-px} ${-py})`}>
        <Handset x={px} y={py} w={300} rot={-7 + jr} id="s10ph" glow={glow} flip={flip}>
          <Thread w={270} h={585} f={EV.send + 40} />
        </Handset>
      </g>
      <BuzzMarks x={px} y={py} bz={t >= B ? bz : 0} />
      {away < 1 ? <InsertHand from={{ x: hand.x - 420, y: hand.y + 900 }} at={hand} k={K} side={-1} shoulder={{ x: -20, y: 1260 }} bend={1} /> : null}
    </g>
  );
};

// ================================================================== S11: a hand stops the carousel (insert, closer)
export const S11: React.FC<ShotProps> = ({ t, len, f }) => {
  const T = EV.touch - CUT.S11;
  const reach = kf(t, [[0, 0], [T, 1], [T + 22, 1], [len - 2, 0]], easeInOut);
  const K = (4.4 / (CAROUSEL_K * ROOM.s(SPOT.carousel.w))) * seat(ROOM).scale; // the hero's hand at the carousel's scale
  const px = lerp(2250, 1170, reach);
  const py = lerp(1080, 470, reach) + (t > T ? kf(t, [[T, 0], [T + 3, 3], [T + 9, 0]]) : 0);
  const hand = { x: px + 0.81 * PALMOFF * K, y: py + 0.58 * PALMOFF * K };
  return (
    <g transform={camT(980, 640, zoomKf(t, [[0, 1.12], [len, 1.2]]))}>
      <CarouselWall f={f} id="s11" spread={1.2} cx={900} />
      <TableTop y={1000} />
      <Carousel x={940} y={1010} s={4.4} theta={carouselAngle(f)} speed={carouselSpeed(f)} />
      <Glow x={940} y={500} r={600} o={0.3} />
      <InsertHand from={{ x: hand.x + 1020, y: hand.y + 730 }} at={hand} k={K} side={1} rim="rimR" shoulder={{ x: 1980, y: 1300 }} bend={-1} />
    </g>
  );
};

// ================================================================== S12: the foot switch, pressed with the foot; the tree comes on
export const S12: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM);
  const T = EV.treeOn - CUT.S12;
  const b = poseAt(t, [
    { f: 0, p: { ...sitBase(ROOM), tilt: -5, headTilt: 2, look: -0.5, yaw: 0.55 } },
    { f: 12, p: { yaw: 0.9, look: 0.7, headTilt: 10 }, ease: easeInOut },
    // the toe goes out to the switch: the knee lifts a touch first, then the leg reaches and presses
    { f: T - 14, p: { legR: { a: 140, b: -130 } } },
    { f: T - 2, p: { legR: { a: 120, b: -94 }, tilt: -2, headTilt: 12 }, ease: easeInOut },
    { f: T, p: { legR: { a: 118, b: -90 } } },
    { f: T + 4, p: { legR: { a: 119, b: -92 } } },
    { f: T + 26, p: { legR: { a: 128, b: -108 }, tilt: -8, headTilt: -8, look: 0.9, yaw: 0.85 }, ease: easeOut },
    { f: len, p: { tilt: -10, headTilt: -10, look: 0.95 } },
  ]);
  const lit = treeLevel(f);
  const fa = face(t, f, [[0, 'resolve'], [T + 16, 'neutral']], 19);
  const p: Pose = { ...onKnees({ ...b, ...fa }), y: b.y + breath(f) * 0.5 };
  return (
    <g transform={camT(lerp(955, s.x + 60, kf(t, [[T + 20, 0], [len, 1]])), lerp(690, s.y - 170, kf(t, [[T + 20, 0], [len, 1]])), zoomKf(t, [[0, 1.45], [T + 20, 1.5], [len, 2.0]]))}>
      <Flat f={f} id="s12" veil={0.4} />
      <Sitter p={p} floor={s.floor} rim={lit > 0.3 ? 'rimR' : 'rimBlue'} />
      {lit > 0 ? <Glow x={s.x + 180} y={s.y - 200} r={260} o={0.3 * lit} /> : null}
    </g>
  );
};

// ================================================================== S13: the warm face, pulling back to the changed room
export const S13: React.FC<ShotProps> = ({ t, len, f }) => {
  const s = seat(ROOM);
  const b = poseAt(t, [
    { f: 0, p: { ...sitBase(ROOM), tilt: -11, headTilt: -8, look: 0.9, yaw: 0.85, legL: { a: 117, b: -90 }, legR: { a: 121, b: -95 } } },
    { f: len, p: { tilt: -13, headTilt: -10, look: 0.85 } },
  ]);
  const fc = face(t, f, [[0, 'neutral']], 23);
  // at peace: the eyes close and stay closed as the room settles; the film ends on the room, not on black
  const p = onKnees({ ...b, y: b.y + breath(f) * 0.6, expr: fc.expr, rings: 0, blink: t >= 104 ? 1 : fc.blink });
  const head = headAt(p);
  const z = zoomKf(t, [[0, 3.3], [128, 1.34], [len, 1.3]]);
  const k = clamp(Math.log(3.3 / z) / Math.log(3.3 / 1.34));
  const cx = lerp(head.x + 40, 925, k);
  const cy = lerp(head.y + 40, 712, k);
  return (
    <g transform={camT(cx, cy, z)}>
      <Flat f={f} id="s13" veil={0.32} />
      <Sitter p={p} floor={s.floor} rim="rimR" />
      <Glow x={head.x + 200} y={head.y + 60} r={260} o={0.28} />
    </g>
  );
};

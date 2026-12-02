import React from 'react';
import { makeRoom, Box, pts, Glow, LightVeil, Dust, WallTexture, RoomCorners, rnd, lerp, clamp, stand } from '../../engine';
import { Proj } from './cicak';

// The night kitchen ("Bekasi, 22.00"), drawn natively for 9:16: a low camera, so the ceiling (where the cicak lives)
// fills the middle of the tall frame, the stick figure stands at the open fridge below it, and the floor runs into
// the platform's UI band at the bottom. One motivated light: the fridge's cold interior. A dim moonlit window on the
// left wall is the only other source.
// Main wide (S1): camT(960, 540, 1) shows world x 420..1500, y -420..1500.

export const COL = {
  wall: '#343B4A',
  side: '#2A303D',
  ceiling: '#2B3140',
  floor: '#262630',
  tile: '#2F3140',
  cab: '#3F4E52',
  cabDark: '#313D40',
  top: '#8E8676',
  fridge: '#7C848C',
  fridgeSide: '#5E656C',
  inside: '#EAF6FF',
  cold: '#BFE6FF',
};

// the fridge: against the back wall, u 0.6..0.86, v 0.22..1, 0.17 deep; the door hinges on its right front edge
const Bottle: React.FC<{ x: number; y: number; h: number; c: string; k?: number }> = ({ x, y, h, c, k = 1 }) => (
  <g>
    <rect x={x - 9 * k} y={y - h} width={18 * k} height={h} rx={5 * k} fill={c} />
    <rect x={x - 4 * k} y={y - h - 12 * k} width={8 * k} height={14 * k} fill={c} />
    <rect x={x - 6 * k} y={y - h * 0.8} width={4 * k} height={h * 0.6} fill="#fff" opacity={0.35} />
  </g>
);

/** The ceiling hole the cicak leaves when it falls (0 none .. 1 broken through), centred on plane point (X, Z). */
/** The kitchen seen from a camera whose eye level is at world y `vpY` (880: low, near the floor, the ceiling fills the
 *  frame; 650: standing eye level, the floor opens up). Plane coordinates (X, Z) are the same in both. */
export const makeKitchen = (vpY: number) => {
  const VP = { x: 960, y: vpY };
  const ROOM = makeRoom(VP, BACK, DEPTH_S);

  const sOf = (Z: number) => 1 / (1 - (Z / DEPTH) * (1 - 1 / DEPTH_S));
  /** A point in the room: X across and Y up/down in back-wall world units, Z depth from the back wall (toward camera). */
  const p3 = (X: number, Y: number, Z: number) => {
    const s = sOf(Z);
    return { x: VP.x + (X - VP.x) * s, y: VP.y + (Y - VP.y) * s, k: s };
  };
  /** The ceiling and the floor as planes for the cicak rig: plane x = X, plane y = Z. */
  const ceilProj: Proj = (X, Z) => p3(X, BACK.y0, Z);
  const floorProj: Proj = (X, Z) => p3(X, BACK.y1, Z);
  const Pq = (a: [number, number, number][]) => pts(a.map(([X, Y, Z]) => p3(X, Y, Z)));
  const uX = (u: number) => lerp(BACK.x0, BACK.x1, u);
  const vY = (v: number) => lerp(BACK.y0, BACK.y1, v);

  const FRIDGE = { X0: uX(0.6), X1: uX(0.86), Y0: vY(0.22), Y1: vY(1), Z: 0.17 * DEPTH };
  /** Where the stick figure stands in the wide: left of the open fridge, looking in. */
  const HERO_AT = stand(ROOM, 0.54, 0.3);
  /** The point on the ceiling right above him, in plane coordinates. */
  const ABOVE = { X: uX(0.54), Z: 0.3 * DEPTH };

  const doorEnd = (open: number) => {
    const th = (open * 112 * Math.PI) / 180;
    const len = FRIDGE.X1 - FRIDGE.X0;
    return { X: FRIDGE.X1 - Math.cos(th) * len, Z: FRIDGE.Z + Math.sin(th) * len };
  };

  /** The cold light of the open fridge, for glows and the veil: [x, y, r] in world units. */
  const fridgeGlow = () => {
    const c = p3((FRIDGE.X0 + FRIDGE.X1) / 2, lerp(FRIDGE.Y0, FRIDGE.Y1, 0.45), FRIDGE.Z);
    return { x: c.x, y: c.y, r: 330 };
  };

  const CeilingHole: React.FC<{ X: number; Z: number; amt: number; r?: number }> = ({ X, Z, amt, r = 150 }) => {
    if (amt <= 0) return null;
    const ring = Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2;
      const rr = r * amt * (0.75 + rnd(31, i) * 0.45);
      return ceilProj(X + Math.cos(a) * rr * 1.5, Z + Math.sin(a) * rr);
    });
    return (
      <g>
        <polygon points={pts(ring)} fill="#0B0A10" />
        <polygon points={pts(ring)} fill="none" stroke="#5A5A62" strokeWidth={6} />
        {/* joists and torn plaster in the hole */}
        {[-0.4, 0.1, 0.55].map((d, i) => {
          const a = ceilProj(X + d * r * 1.4 - 60, Z - r * 0.7 * amt);
          const b = ceilProj(X + d * r * 1.4 + 40, Z + r * 0.7 * amt);
          return <path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#3A2E2A" strokeWidth={12} opacity={amt} />;
        })}
      </g>
    );
  };

  const Dapur: React.FC<{ t: number; id: string; door?: number; light?: number; veil?: number; hole?: { X: number; Z: number; amt: number } }> = ({
    t, id, door = 1, light = 1, veil = 0.5, hole,
  }) => {
    const R = ROOM;
    const { Q, P } = R;
    const NEAR = 1.33;
    const fg = fridgeGlow();
    // floor tiles, extended toward the camera past the room's near plane
    const tiles: React.ReactNode[] = [];
    for (let i = -6; i <= 18; i++) {
      const a = P(i / 12, 1, 0);
      const b = P(i / 12, 1, NEAR);
      tiles.push(<path key={`ta${i}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#1C1C24" strokeWidth={2.5} />);
    }
    for (let j = 1; j < 24; j++) {
      const w = j / 18;
      if (w > NEAR) break;
      const a = P(-1, 1, w);
      const b = P(2, 1, w);
      tiles.push(<path key={`tb${j}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#1C1C24" strokeWidth={2.5} />);
    }
    // ceiling: a plaster panel seam and a cornice line
    const seams: React.ReactNode[] = [];
    [0.25, 0.5, 0.75].forEach((u, i) => {
      const a = P(u, 0, 0);
      const b = P(u, 0, NEAR);
      seams.push(<path key={`cs${i}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#232835" strokeWidth={3} opacity={0.7} />);
    });
    [0.45, 0.9].forEach((w, i) => {
      const a = P(-0.5, 0, w);
      const b = P(1.5, 0, w);
      seams.push(<path key={`cw${i}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#232835" strokeWidth={3} opacity={0.7} />);
    });
    const de = doorEnd(door);
    const F = FRIDGE;
    // fridge interior shelves and food
    const inner = (X: number, v: number) => p3(X, lerp(F.Y0, F.Y1, v), F.Z * 0.35);
    const shelfV = [0.3, 0.5, 0.7];
    const sideWin = Q([[0, 0.24, 0.28], [0, 0.24, 0.52], [0, 0.56, 0.52], [0, 0.56, 0.28]]);
    const win = [P(0, 0.24, 0.28), P(0, 0.24, 0.52), P(0, 0.56, 0.52), P(0, 0.56, 0.28)];
    const clock = p3(uX(0.73), vY(0.1), 0);
    return (
      <g>
        <defs>
          <linearGradient id={`${id}ceil`} gradientUnits="userSpaceOnUse" x1={0} y1={BACK.y0} x2={0} y2={-420}>
            <stop offset="0%" stopColor="#323A4A" />
            <stop offset="100%" stopColor="#1A1D27" />
          </linearGradient>
          <radialGradient id={`${id}pool`}>
            <stop offset="0%" stopColor={COL.cold} stopOpacity={0.55} />
            <stop offset="100%" stopColor={COL.cold} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}spill`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COL.cold} stopOpacity={0.32} />
            <stop offset="100%" stopColor={COL.cold} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* shell */}
        <rect x={-1500} y={-1500} width={5000} height={1500 + BACK.y0 + 40} fill="#1A1D27" />
        <polygon points={Q([[-1, 0, 0], [2, 0, 0], [2, 0, NEAR], [-1, 0, NEAR]])} fill={`url(#${id}ceil)`} />
        {seams}
        <polygon points={Q([[0, 0, 0], [0, 0, NEAR], [0, 1, NEAR], [0, 1, 0]])} fill={COL.side} />
        <polygon points={Q([[1, 0, 0], [1, 0, NEAR], [1, 1, NEAR], [1, 1, 0]])} fill={COL.side} />
        <WallTexture points={Q([[0, 0, 0], [0, 0, NEAR], [0, 1, NEAR], [0, 1, 0]])} />
        <WallTexture points={Q([[1, 0, 0], [1, 0, NEAR], [1, 1, NEAR], [1, 1, 0]])} />
        <polygon points={Q([[-1, 1, 0], [2, 1, 0], [2, 1, NEAR], [-1, 1, NEAR]])} fill={COL.floor} />
        {tiles}
        <rect x={BACK.x0} y={BACK.y0} width={BACK.x1 - BACK.x0} height={BACK.y1 - BACK.y0} fill={COL.wall} />
        <WallTexture rect={[BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0]} />
        <RoomCorners x0={BACK.x0} x1={BACK.x1} y0={BACK.y0} y1={BACK.y1} />
        {/* cornice where the walls meet the ceiling */}
        <polygon points={Q([[0, 0, 0], [1, 0, 0], [1, 0.03, 0], [0, 0.03, 0]])} fill="#262B37" />
        <polygon points={Q([[0, 0, 0], [0, 0, NEAR], [0, 0.03, NEAR], [0, 0.03, 0]])} fill="#20242F" />
        <polygon points={Q([[1, 0, 0], [1, 0, NEAR], [1, 0.03, NEAR], [1, 0.03, 0]])} fill="#20242F" />
        {/* the moonlit window in the left wall */}
        <polygon points={sideWin} fill="#16224A" />
        <circle cx={win[1].x + 40} cy={win[1].y + 70} r={26} fill="#E8EEFF" opacity={0.85} />
        <circle cx={win[1].x + 40} cy={win[1].y + 70} r={80} fill="url(#kitMoonBloom)" opacity={0.5} />
        <polygon points={sideWin} fill="none" stroke="#141720" strokeWidth={14} />
        <path d={`M ${(win[0].x + win[1].x) / 2} ${(win[0].y + win[1].y) / 2} L ${(win[3].x + win[2].x) / 2} ${(win[3].y + win[2].y) / 2}`} stroke="#141720" strokeWidth={9} />
        {/* moonlight falling on the floor */}
        <polygon points={Q([[0, 1, 0.3], [0.3, 1, 0.42], [0.36, 1, 0.66], [0, 1, 0.55]])} fill="#9FB8FF" opacity={0.07} />
        {/* back wall: upper cabinets, splashback, the counter with a sink and a dish rack */}
        <Box r={R} u={[0, 0.48]} v={[0.07, 0.34]} w={[0, 0.07]} front={COL.cab} side={COL.cabDark} />
        {[0, 1, 2].map((i) => {
          const a = 0.005 + i * 0.16;
          return <polygon key={`uc${i}`} points={Q([[a + 0.01, 0.09, 0.07], [a + 0.15, 0.09, 0.07], [a + 0.15, 0.32, 0.07], [a + 0.01, 0.32, 0.07]])} fill="none" stroke="#28322F" strokeWidth={3} />;
        })}
        <rect x={BACK.x0} y={vY(0.4)} width={uX(0.5) - BACK.x0} height={vY(0.64) - vY(0.4)} fill={COL.tile} />
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={`tl${i}`} d={`M ${BACK.x0 + i * 40} ${vY(0.4)} L ${BACK.x0 + i * 40} ${vY(0.64)}`} stroke="#272936" strokeWidth={2} />
        ))}
        <Box r={R} u={[0, 0.5]} v={[0.66, 1]} w={[0, 0.14]} front={COL.cab} side={COL.cabDark} />
        {[0, 1, 2].map((i) => {
          const a = 0.005 + i * 0.165;
          const h = P(a + 0.15, 0.72, 0.14);
          return (
            <g key={`dc${i}`}>
              <polygon points={Q([[a + 0.01, 0.68, 0.14], [a + 0.155, 0.68, 0.14], [a + 0.155, 0.98, 0.14], [a + 0.01, 0.98, 0.14]])} fill="none" stroke="#28322F" strokeWidth={3} />
              <rect x={h.x - 12} y={h.y} width={5} height={24} rx={2} fill="#9A8A6A" />
            </g>
          );
        })}
        <Box r={R} u={[0, 0.51]} v={[0.64, 0.66]} w={[0, 0.15]} front="#6E675C" top={COL.top} side="#5E584E" />
        {(() => {
          const a = P(0.22, 0.64, 0.05);
          const k = P(0.4, 0.64, 0.07);
          return (
            <g>
              <path d={`M ${a.x} ${a.y} L ${a.x} ${a.y - 44} Q ${a.x} ${a.y - 58} ${a.x + 18} ${a.y - 54} L ${a.x + 18} ${a.y - 46}`} stroke="#8A9298" strokeWidth={6} fill="none" strokeLinecap="round" />
              {/* a dish rack with plates on edge */}
              {[0, 1, 2, 3].map((i) => (
                <ellipse key={i} cx={a.x - 70 + i * 12} cy={a.y - 20} rx={6} ry={22} fill="#C9CCD2" opacity={0.75} />
              ))}
              <path d={`M ${k.x - 26} ${k.y} L ${k.x - 22} ${k.y - 40} Q ${k.x} ${k.y - 52} ${k.x + 22} ${k.y - 40} L ${k.x + 26} ${k.y} Z`} fill="#6E7A84" />
              <path d={`M ${k.x + 24} ${k.y - 26} L ${k.x + 44} ${k.y - 38}`} stroke="#6E7A84" strokeWidth={8} strokeLinecap="round" />
            </g>
          );
        })()}
        {/* the clock over the fridge: ten o'clock */}
        <g>
          <circle cx={clock.x} cy={clock.y} r={24} fill="#C9C2B0" />
          <circle cx={clock.x} cy={clock.y} r={24} fill="none" stroke="#1B1E26" strokeWidth={5} />
          <path d={`M ${clock.x} ${clock.y} L ${clock.x} ${clock.y - 16}`} stroke="#1B1E26" strokeWidth={3.5} strokeLinecap="round" />
          <path d={`M ${clock.x} ${clock.y} L ${clock.x - 10} ${clock.y - 6}`} stroke="#1B1E26" strokeWidth={4.5} strokeLinecap="round" />
        </g>
        {/* a broom leaning in the corner right of the fridge */}
        {(() => {
          const a = p3(uX(0.97), vY(0.28), 0.03 * DEPTH);
          const b = p3(uX(0.91), vY(0.86), 0.05 * DEPTH);
          const c = p3(uX(0.89), vY(1), 0.06 * DEPTH);
          return (
            <g>
              <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#6B4E3A" strokeWidth={7} strokeLinecap="round" />
              <path d={`M ${b.x - 6} ${b.y} L ${b.x + 8} ${b.y} L ${c.x + 24} ${c.y} L ${c.x - 26} ${c.y} Z`} fill="#8C7A4A" />
              {[-18, -8, 2, 12, 20].map((d, i) => (
                <path key={i} d={`M ${b.x + d * 0.3} ${b.y + 6} L ${c.x + d} ${c.y}`} stroke="#5E5030" strokeWidth={2} />
              ))}
            </g>
          );
        })()}
        {/* the fridge */}
        <polygon points={Pq([[F.X0 - 4, F.Y1, 0], [F.X1 + 30, F.Y1, 0], [F.X1 + 30, F.Y1, F.Z + 40], [F.X0 - 4, F.Y1, F.Z + 40]])} fill="#000" opacity={0.3} />
        <polygon points={Pq([[F.X0, F.Y0, 0], [F.X0, F.Y0, F.Z], [F.X0, F.Y1, F.Z], [F.X0, F.Y1, 0]])} fill={COL.fridgeSide} />
        <polygon points={Pq([[F.X0, F.Y0, 0], [F.X1, F.Y0, 0], [F.X1, F.Y0, F.Z], [F.X0, F.Y0, F.Z]])} fill="#6A7178" />
        {/* the open front: the lit inside */}
        <polygon points={Pq([[F.X0, F.Y0, F.Z], [F.X1, F.Y0, F.Z], [F.X1, F.Y1, F.Z], [F.X0, F.Y1, F.Z]])} fill="#8C979F" />
        <polygon points={Pq([[F.X0 + 10, F.Y0 + 10, F.Z], [F.X1 - 10, F.Y0 + 10, F.Z], [F.X1 - 10, F.Y1 - 14, F.Z], [F.X0 + 10, F.Y1 - 14, F.Z]])} fill={door > 0.05 ? '#C9DCE8' : COL.fridge} />
        {door > 0.05 ? (
          <g opacity={light}>
            <polygon points={Pq([[F.X0 + 22, F.Y0 + 22, F.Z * 0.35], [F.X1 - 22, F.Y0 + 22, F.Z * 0.35], [F.X1 - 22, F.Y1 - 26, F.Z * 0.35], [F.X0 + 22, F.Y1 - 26, F.Z * 0.35]])} fill={COL.inside} />
            {shelfV.map((v, i) => {
              const a = inner(F.X0 + 14, v);
              const b = inner(F.X1 - 14, v);
              const c = p3(F.X1 - 12, lerp(F.Y0, F.Y1, v), F.Z);
              const d = p3(F.X0 + 12, lerp(F.Y0, F.Y1, v), F.Z);
              return <polygon key={i} points={pts([a, b, c, d])} fill="#AFC6D4" opacity={0.9} />;
            })}
            {(() => {
              const s1 = inner(F.X0 + 50, 0.3);
              const s2 = inner(F.X0 + 40, 0.5);
              const s3 = inner(F.X0 + 60, 0.7);
              return (
                <g>
                  <Bottle x={s1.x} y={s1.y} h={60} c="#F0F0EC" />
                  <Bottle x={s1.x + 34} y={s1.y} h={48} c="#B8C46A" />
                  <rect x={s2.x - 6} y={s2.y - 34} width={70} height={34} rx={6} fill="#D98A5A" />
                  <rect x={s2.x + 80} y={s2.y - 26} width={30} height={26} rx={4} fill="#E9C46A" />
                  {[0, 1, 2, 3].map((i) => (
                    <ellipse key={i} cx={s3.x + i * 22} cy={s3.y - 12} rx={10} ry={13} fill="#F4EEDD" />
                  ))}
                </g>
              );
            })()}
            {/* the bulb at the top of the inside */}
            <ellipse cx={inner((F.X0 + F.X1) / 2, 0.08).x} cy={inner((F.X0 + F.X1) / 2, 0.08).y} rx={26} ry={9} fill="#FFFFFF" />
          </g>
        ) : null}
        {/* the door: hinged at the right front edge, its inside face (with bottles) toward us */}
        {(() => {
          const H0 = { X: F.X1, Z: F.Z };
          const E = de;
          const face = Pq([[H0.X, F.Y0, H0.Z], [E.X, F.Y0, E.Z], [E.X, F.Y1 - 6, E.Z], [H0.X, F.Y1 - 6, H0.Z]]);
          const rack = (v: number) => {
            const a = p3(lerp(H0.X, E.X, 0.1), lerp(F.Y0, F.Y1, v), lerp(H0.Z, E.Z, 0.1));
            const b = p3(lerp(H0.X, E.X, 0.9), lerp(F.Y0, F.Y1, v), lerp(H0.Z, E.Z, 0.9));
            return { a, b };
          };
          return (
            <g>
              <polygon points={face} fill={door > 0.05 ? '#8E9AA3' : COL.fridge} />
              {door > 0.3
                ? [0.35, 0.62, 0.88].map((v, i) => {
                    const { a, b } = rack(v);
                    return (
                      <g key={i}>
                        {[0.2, 0.45, 0.7].map((q, j) => (
                          <Bottle key={j} x={lerp(a.x, b.x, q)} y={lerp(a.y, b.y, q)} h={38 + ((i + j) % 2) * 14} c={['#5E8A6A', '#C9D2D8', '#B86A4A'][(i + j) % 3]} k={lerp(a.k, b.k, q) * 0.9} />
                        ))}
                        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#E3EEF4" strokeWidth={9 * a.k} />
                      </g>
                    );
                  })
                : null}
              <polygon points={face} fill="none" stroke="#4E565E" strokeWidth={5} />
            </g>
          );
        })()}
        {/* the hole, once the ceiling gives way */}
        {hole ? <CeilingHole X={hole.X} Z={hole.Z} amt={hole.amt} /> : null}
        {/* contrast: sink the room, keep the fridge's pool and the moon's window */}
        <LightVeil
          id={`${id}veil`}
          lights={[
            [fg.x, fg.y, fg.r * (0.4 + 0.6 * light)],
            [fg.x - 60, p3(0, BACK.y1, 0.42 * DEPTH).y, 360 * light],
            [win[1].x + 30, (win[1].y + win[2].y) / 2, 160],
            [fg.x - 40, p3(0, BACK.y0, 0.3 * DEPTH).y, 300 * light],
          ]}
          o={veil}
        />
        {/* the fridge's cold spill: on the floor in front, up the wall and onto the ceiling */}
        <g opacity={light} style={{ mixBlendMode: 'screen' }}>
          <ellipse cx={fg.x - 40} cy={p3(0, BACK.y1, 0.42 * DEPTH).y} rx={330} ry={90} fill={`url(#${id}pool)`} />
          <ellipse cx={fg.x - 50} cy={p3(0, BACK.y0, 0.3 * DEPTH).y} rx={420} ry={150} fill={`url(#${id}pool)`} opacity={0.45} />
        </g>
        <Glow x={fg.x} y={fg.y} r={300 * (0.3 + 0.7 * light)} kind="cool" o={0.45 * light} />
        <Dust t={t} seed={5} x0={fg.x - 260} y0={fg.y - 300} w={520} h={520} n={26} o={0.35 * light} />
      </g>
    );
  };

  return { VP, ROOM, p3, ceilProj, floorProj, HERO_AT, ABOVE, FRIDGE, fridgeGlow, CeilingHole, Dapur };
};

export const BACK = { x0: 640, x1: 1280, y0: 470, y1: 960 };
export const DEPTH_S = 3.4;
/** world units of depth per unit of w: the room is ~4 m deep at 188 units per metre */
export const DEPTH = 750;
/** the low camera (the hook's): ceiling-heavy */
export const LOW = makeKitchen(880);
/** standing eye level: for action on the floor */
export const EYE = makeKitchen(650);
export const { VP, ROOM, p3, ceilProj, floorProj, HERO_AT, ABOVE, FRIDGE, fridgeGlow, CeilingHole, Dapur } = LOW;

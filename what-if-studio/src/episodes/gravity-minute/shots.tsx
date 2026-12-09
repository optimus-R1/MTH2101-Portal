import React from 'react';
import {
  Hero, basePose, poseAt, faceAt, walkPose, kf, clamp, easeOut, rnd, camT, settle,
  LOOKS, Lounge, LOUNGE, stand, Schematic, SCH, DrawOn, Arrow, SchLabel, Gauge,
  Cookie, Mug, HudChip, Tag, Sparkle, Dust, Glow, ShotProps, Pose,
} from '../../engine';
import { FONT } from '../../engine/fonts';

// "What if gravity halved every minute?" - the 60-second cut. A full-bleed vertical episode (1080x1920): the engine's
// Vertical frame centre-crops the film's middle column (film x 656..1264 is all that survives), so every shot is
// composed for it - text, chips and labels sit in film space outside the camera groups, and Pip never leaves the
// column. The night lounge carries most of the beats: the scale (70 -> 35 KG), the dresser shove (SAME MASS), the
// sprint and slide past the runaway cookie, the floating mug, the slow leap over the floor plant; then the schematic
// halving chain and jump bars, the apartment-facade 16 m jump with its ruler, the Earth with its intact atmosphere
// rim (a slow leak, not a puff), and the laundry-basket landing with the long boing.

const PIP = LOOKS.pipHood;
const GOLD = '#FFD08A';
const BLUE = '#7FD4FF';
const floorY = (w: number) => 500 + 245 * LOUNGE.s(w);

// a small bathroom scale drawn by hand: x, y is the centre of its base on the floor; s scales it.
const ScaleProp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={62} ry={11} fill="#000" opacity={0.3} />
    <path d="M -56 -12 L 56 -12 L 50 8 L -50 8 Z" fill="#3A3644" />
    <rect x={-58} y={-46} width={116} height={36} rx={12} fill="#C9C4BC" stroke="#15141C" strokeWidth={5} />
    <rect x={-52} y={-42} width={104} height={26} rx={9} fill="#8E8A94" />
    <rect x={-58} y={-54} width={116} height={12} rx={6} fill="#DEDBD4" stroke="#15141C" strokeWidth={4} />
    <rect x={-22} y={-38} width={44} height={16} rx={4} fill="#15141C" />
    <text y={-25} textAnchor="middle" fontFamily={FONT.ui} fontSize={13} fill="#FF8A3D">35</text>
  </g>
);

// ---------- S1 (0-78): the title over the night lounge; Pip hops off the sofa and walks to the waiting scale ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const g = stand(LOUNGE, 0.48, 0.5); // his depth line on the rug
  const x = kf(t, [[8, 660], [62, 862]], easeOut);
  const phase = (x - 660) * 0.044;
  const pose = poseAt(t, [
    { f: 0, p: { x: 700, y: 640, scale: 0.9, yaw: 1, legL: { a: 74, b: -30 }, legR: { a: 50, b: -10 }, armL: { a: 30, b: -10 } } },
    { f: 8, p: { x, y: g.y, scale: g.scale } },
    { f: 62, p: { x: 862 } },
    { f: 70, p: { tilt: 6, look: 0.5, armR: { a: 40, b: -24 }, headTilt: 4 } },
  ]);
  const walking = poseAt(t, [
    { f: 0, p: {} },
    { f: 8, p: { legL: { a: 26 * Math.sin(phase), b: -Math.max(0, 40 * Math.sin(phase + 1.2)) }, legR: { a: -26 * Math.sin(phase), b: -Math.max(0, 40 * Math.sin(phase + 1.2 + Math.PI)) }, armL: { a: 24 * Math.sin(phase), b: 12 + 14 * Math.abs(Math.sin(phase)) }, armR: { a: 24 * Math.sin(phase + Math.PI), b: 12 + 14 * Math.abs(Math.sin(phase + Math.PI)) }, sway: 10 * Math.sin(phase + 0.8), tilt: 5, yaw: 1, facing: 1 } },
    { f: 64, p: { legL: { a: 8, b: -2 }, legR: { a: -6, b: 2 }, armL: { a: 14, b: -6 }, armR: { a: 20, b: -8 }, sway: 0 } },
  ]);
  const p: Pose = { ...pose, ...walking, ...faceAt(t, [[0, 'neutral'], [40, 'happy']]), glint: 0.5 };
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 470], [len, 478]]), kf(t, [[0, 0.8], [len, 0.85]]))}>
        <Lounge t={t} id="gm1" veil={0.35} tv={0.55} />
        <ScaleProp x={930} y={floorY(0.45)} s={0.95} />
        <Hero look={PIP} pose={p} rimId="rimBlue" shadow={0.6} />
        <Dust t={t} seed={4} x0={720} y0={560} w={480} h={260} n={9} o={0.25} />
      </g>
      {/* the title, in film space so the vertical crop can't touch it */}
      <g fontFamily={FONT.title} fontWeight={800} textAnchor="middle" style={{ paintOrder: 'stroke' }}>
        <text x={960} y={170} fontSize={48} fill="#FFFFFF" stroke="#15181F" strokeWidth={9} strokeLinejoin="round" opacity={clamp((t - 4) / 6)}>
          WHAT IF GRAVITY
        </text>
        <text x={960} y={252} fontSize={54} fill={GOLD} stroke="#15181F" strokeWidth={10} strokeLinejoin="round" opacity={clamp((t - 12) / 6)}>
          HALVED EVERY
        </text>
        <text x={960} y={334} fontSize={54} fill="#FFFFFF" stroke="#15181F" strokeWidth={10} strokeLinejoin="round" opacity={clamp((t - 20) / 6)}>
          MINUTE?
        </text>
      </g>
    </>
  );
};

// ---------- S2 (78-178): insert - the scale from above, his sneakers come down onto it, 70 rolls down to 35 KG ----------
export const S2: React.FC<ShotProps> = ({ t }) => {
  const land = clamp(t / 26); // the sneakers settle onto the plate
  const sy = 60 + land * (470 - 60) + (t > 26 ? settle(t - 26, 7, 0.9, 9) : 0);
  const digit = t < 80 ? 70 : Math.round(70 + (35 - 70) * easeOut(clamp((t - 80) / 16)));
  const flick = t >= 72 && t < 80 ? (Math.floor(t / 2) % 2 ? 0.35 : 1) : 1;
  return (
    <g>
      <g filter="url(#blur16)">
        <g transform="translate(-620 -700) scale(1.9)">
          <Lounge t={t + 30} id="gm2" veil={0.3} tv={0.5} />
        </g>
      </g>
      <rect x={0} y={0} width={1920} height={1080} fill="#0B0918" opacity={0.34} />
      {/* the floor, full width so it reads as ground under the scale */}
      <rect x={0} y={760} width={1920} height={320} fill="#241E28" />
      <path d="M 0 760 L 1920 760" stroke="#38303C" strokeWidth={5} />
      {/* the scale, seen from just above its front edge */}
      <ellipse cx={960} cy={822} rx={300} ry={26} fill="#000" opacity={0.4} />
      <path d="M 690 812 L 1230 812 L 1210 836 L 710 836 Z" fill="#2E2A36" />
      <rect x={690} y={640} width={540} height={176} rx={34} fill="#C9C4BC" stroke="#15141C" strokeWidth={7} />
      <rect x={710} y={656} width={500} height={120} rx={26} fill="#8E8A94" />
      <rect x={690} y={626} width={540} height={26} rx={13} fill="#DEDBD4" stroke="#15141C" strokeWidth={5} />
      {/* the glass plate the feet land on */}
      <path d="M 720 500 L 1200 500 L 1210 636 L 710 636 Z" fill="#9FB8C4" opacity={0.24} stroke="#9FB8C4" strokeWidth={4} />
      {/* the display: big digits, the film's first big number */}
      <rect x={800} y={668} width={320} height={100} rx={14} fill="#12101A" stroke="#3A3644" strokeWidth={4} />
      <text x={924} y={742} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={78} fill="#FF8A3D" opacity={flick}>{digit}</text>
      <text x={1082} y={742} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={GOLD} opacity={flick}>KG</text>
      {/* his sneakers, coming down out of the top of frame and planting on the glass */}
      {[{ x: 872, r: -5 }, { x: 1044, r: 4 }].map((sh, i) => (
        <g key={i} transform={`translate(${sh.x} ${sy + i * 14}) rotate(${sh.r})`}>
          <rect x={-86} y={-56} width={172} height={112} rx={40} fill="#232633" stroke="#12101A" strokeWidth={7} />
          <path d="M -84 28 L 84 28" stroke="#F2EFE8" strokeWidth={7} strokeLinecap="round" />
          <path d="M -34 -24 L 34 -2 M -34 -2 L 34 -24" stroke="#F2EFE8" strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      <Glow x={960} y={520} r={330} kind="cool" o={0.2} />
      <Dust t={t} seed={8} x0={700} y0={400} w={520} h={300} n={8} o={0.2} />
    </g>
  );
};

// ---------- S3 (178-238): he throws both arms up on the scale; sparkles; the 0.5 G chip pops ----------
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const hopY = kf(t, [[0, 662], [8, 684], [40, 630], [52, 662], [60, 662]]);
  const sq = kf(t, [[0, 0.22], [8, 0.18], [14, -0.16], [40, -0.14], [46, 0.2], [58, 0]]);
  const armUp = kf(t, [[0, 24], [24, 165], [40, 150], [52, 168], [len, 150]]);
  const pose = poseAt(t, [
    { f: 0, p: { x: 930, y: hopY, scale: 1.02, yaw: 0, squash: sq, armL: { a: armUp + 8, b: -18 }, armR: { a: armUp, b: -14 }, legL: { a: 14, b: -6 }, legR: { a: -10, b: 4 }, tilt: -3 } },
    { f: 40, p: { sway: 6, headTilt: 3 } },
    { f: 54, p: { sway: -5 } },
  ]);
  return (
    <>
      <g transform={camT(960, 500, 1.05)}>
        <Lounge t={t} id="gm3" veil={0.35} tv={0.55} />
        <ScaleProp x={930} y={floorY(0.45)} s={0.95} />
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]), glint: 1 }} rimId="rimBlue" shadow={0.5} />
        <Dust t={t} seed={11} x0={760} y0={480} w={420} h={220} n={8} o={0.22} />
      </g>
      {/* sparkles and the chip live in film space */}
      <g>
        <Sparkle x={830} y={420} t={t - 22} />
        <Sparkle x={1092} y={388} t={t - 30} s={0.8} />
        <Sparkle x={902} y={306} t={t - 38} s={0.9} />
        <Sparkle x={1120} y={486} t={t - 46} s={0.7} />
        {t > 30 ? <HudChip x={930} y={140} f={t - 30} label="0.5 G" icon="dot" /> : null}
      </g>
    </>
  );
};

// ---------- S4 (238-379): the dresser shove - same mass, it takes the same push, then glides twice as far ----------
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const shove = kf(t, [[0, 0], [18, 0], [24, 1], [28, 0.2], [34, 0]]); // the push impulse
  const slide = kf(t, [[24, 1240], [58, 1290]], easeOut) + settle(t - 58, 9, 0.8, 10) * (t > 58 ? 1 : 0);
  const g = stand(LOUNGE, 0.6, 0.35);
  const pose = poseAt(t, [
    { f: 0, p: { x: 1080, y: g.y, scale: g.scale, yaw: 1, tilt: 8, armL: { a: 52, b: -18 }, armR: { a: 48, b: -14 }, legL: { a: 26, b: -8 }, legR: { a: 18, b: -4 }, expr: 'worried' } },
    { f: 20, p: { tilt: 12, armL: { a: 66, b: -10 }, armR: { a: 62, b: -8 }, legL: { a: 30, b: -6 } } },
    { f: 26, p: { tilt: 2, armL: { a: 84, b: 6 }, armR: { a: 80, b: 8 } }, ease: easeOut },
    { f: 34, p: { tilt: -4, armL: { a: 40, b: -12 }, armR: { a: 36, b: -10 }, legL: { a: 44, b: -12 }, legR: { a: 30, b: -6 } } },
    { f: 52, p: { x: 1112, tilt: -10, legL: { a: 66, b: -14 }, legR: { a: 40, b: -8 }, armL: { a: 70, b: 14 }, armR: { a: 64, b: 16 } }, ease: easeOut },
    { f: 74, p: { x: 1130, y: g.y - 10, tilt: 6, legL: { a: 30, b: -6 }, legR: { a: 16, b: -2 }, armL: { a: 30, b: -8 }, armR: { a: 26, b: -6 }, squash: 0.18 } },
    { f: 92, p: { y: g.y, squash: 0, tilt: 2 } },
    { f: 112, p: { tilt: -2, headTilt: -3, armL: { a: 18, b: -6 }, armR: { a: 14, b: -4 } } },
    { f: 130, p: { look: 0.35, armR: { a: 26, b: -12 } } },
  ]);
  return (
    <>
      <g transform={camT(1160, 600, 0.95)}>
        <Lounge t={t} id="gm4" veil={0.35} tv={0.55} />
        {/* the dresser on the right, with its drawer pulls */}
        <g>
          <ellipse cx={1244} cy={floorY(0.35) + 6} rx={110} ry={14} fill="#000" opacity={0.35} />
          <rect x={1170} y={672} width={140} height={185} rx={10} fill="#4A3A34" stroke="#241C1A" strokeWidth={5} />
          <rect x={1178} y={684} width={124} height={50} rx={6} fill="#5A463E" />
          <rect x={1178} y={742} width={124} height={50} rx={6} fill="#5A463E" />
          <rect x={1178} y={800} width={124} height={49} rx={6} fill="#5A463E" />
          <path d="M 1230 706 L 1250 706 M 1230 764 L 1250 764 M 1230 822 L 1250 822" stroke="#C9A96A" strokeWidth={6} strokeLinecap="round" />
        </g>
        <g transform={`translate(${slide - 1240} 0)`}>
          <ellipse cx={1244} cy={floorY(0.35) + 6} rx={110} ry={14} fill="#000" opacity={0.3} />
          <rect x={1170} y={672} width={140} height={185} rx={10} fill="#4A3A34" stroke="#241C1A" strokeWidth={5} />
          <rect x={1178} y={684} width={124} height={50} rx={6} fill="#5A463E" />
          <rect x={1178} y={742} width={124} height={50} rx={6} fill="#5A463E" />
          <rect x={1178} y={800} width={124} height={49} rx={6} fill="#5A463E" />
          <path d="M 1230 706 L 1250 706 M 1230 764 L 1250 764 M 1230 822 L 1250 822" stroke="#C9A96A" strokeWidth={6} strokeLinecap="round" />
          {shove > 0 ? <path d={`M ${1152 - shove * 40} 760 L 1152 760`} stroke="#FFD9A0" strokeWidth={4} opacity={shove * 0.8} /> : null}
        </g>
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [40, 'shock'], [72, 'oops'], [104, 'neutral']]), glint: 0.5 }} rimId="rimBlue" shadow={0.55} />
        <Dust t={t} seed={13} x0={980} y0={640} w={440} h={220} n={9} o={0.22} />
      </g>
      {t > 26 ? <Tag x={960} y={150} t={t - 26} text="SAME MASS" w={430} /> : null}
    </>
  );
};

// ---------- S5 (379-441): the cookie rolls off and he sprints after it, coat flapping, dust at his heels ----------
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [len, 1122]]);
  const px = kf(t, [[0, 760], [len, 1012]]);
  const g = floorY(0.32);
  const sc = 0.884;
  const phase = t * 0.85;
  const pose: Pose = {
    ...basePose,
    x: px,
    y: g - 140 * sc - Math.abs(Math.cos(phase)) * 9,
    scale: sc,
    facing: 1,
    yaw: 1,
    tilt: 12,
    headTilt: 3,
    sway: 14 * Math.sin(phase + 0.8),
    legL: { a: 40 + 25 * Math.sin(phase), b: -Math.max(0, 46 * Math.sin(phase + 1.2)) },
    legR: { a: 40 + 25 * Math.sin(phase + Math.PI), b: -Math.max(0, 46 * Math.sin(phase + 1.2 + Math.PI)) },
    armL: { a: 30 + 24 * Math.sin(phase + Math.PI), b: 20 + 16 * Math.abs(Math.sin(phase + Math.PI)) },
    armR: { a: 30 + 24 * Math.sin(phase), b: 20 + 16 * Math.abs(Math.sin(phase)) },
    ...faceAt(t, [[0, 'shock']]),
    glint: 0.6,
  };
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 1050]]), 620, 1.05)}>
      <Lounge t={t} id="gm5" veil={0.35} tv={0.55} />
      {/* dust puffs kicked up at his heels */}
      {Array.from({ length: 5 }).map((_, i) => {
        const q = ((t * 0.9 + i * 13) % 26) / 26;
        return <circle key={`dp${i}`} cx={px - 30 + rnd(17, i) * 40 - q * 30} cy={g - q * 26} r={5 + q * 9} fill="#9C8AA6" opacity={0.4 * (1 - q)} />;
      })}
      <Cookie x={cx} y={g + 2} s={1.35} rot={(cx - 950) * 1.3} />
      <Hero look={PIP} pose={pose} rimId="rimBlue" shadow={0.5} />
      <Dust t={t} seed={19} x0={780} y0={560} w={480} h={220} n={9} o={0.22} />
    </g>
  );
};

// ---------- S6 (441-546): he can't stop - slides right past the cookie, windmilling, while it trundles on out of reach ----------
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const g = floorY(0.32);
  const sc = 0.884;
  const px = kf(t, [[0, 1060], [46, 1240]], easeOut) + settle(t - 46, 6, 0.9, 10) * (t > 46 ? 1 : 0);
  const sliding = t < 46;
  const cx = kf(t, [[0, 1122], [len, 1400]]);
  const wind = 20 + 70 * Math.sin(t / 3);
  const pose = poseAt(t, [
    { f: 0, p: { x: px, y: g - 140 * sc, scale: sc, facing: 1, yaw: 1, tilt: -14, legL: { a: 78, b: -16 }, legR: { a: 66, b: -10 }, armL: { a: wind, b: -22 }, armR: { a: 20 + 70 * Math.sin(t / 3 + Math.PI), b: -22 }, expr: 'shock' } },
    { f: 46, p: { tilt: -12, armL: { a: wind, b: -22 }, armR: { a: 20 + 70 * Math.sin(t / 3 + Math.PI), b: -22 } } },
    { f: 58, p: { tilt: -2, legL: { a: 34, b: -8 }, legR: { a: 20, b: -4 }, armL: { a: 44, b: -14 }, armR: { a: 40, b: -12 } }, ease: easeOut },
    { f: 78, p: { tilt: 3, armL: { a: 16, b: -6 }, armR: { a: 12, b: -4 }, legL: { a: 10, b: -2 }, legR: { a: -6, b: 2 } } },
    { f: 96, p: { headTilt: 4, look: 0.4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1080], [26, 1150], [len, 1150]]), 620, 1.05)}>
      <Lounge t={t} id="gm6" veil={0.35} tv={0.55} />
      {/* the skid streak he leaves on the boards */}
      {sliding ? <path d={`M 1060 ${g + 4} L ${px - 20} ${g + 4}`} stroke="#171420" strokeWidth={9} opacity={0.4} strokeLinecap="round" /> : null}
      <Cookie x={cx} y={g + 2} s={1.35} rot={(cx - 950) * 1.3} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [40, 'oops'], [72, 'tired']]), glint: 0.5 }} rimId="rimBlue" shadow={0.55} />
      {sliding
        ? Array.from({ length: 4 }).map((_, i) => {
            const q = ((t * 1.1 + i * 11) % 22) / 22;
            return <circle key={`sp${i}`} cx={px - 24 - q * 40} cy={g - q * 20} r={4 + q * 8} fill="#9C8AA6" opacity={0.38 * (1 - q)} />;
          })
        : null}
      <Dust t={t} seed={23} x0={880} y0={560} w={440} h={220} n={9} o={0.22} />
    </g>
  );
};

// ---------- S7 (546-647): gravity halves again - the 0.25 G chip pops, the mug eases off its book stack, he hangs ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const hover = kf(t, [[0, 721], [12, 700], [30, 676], [52, 668], [78, 682], [92, 706], [100, 716]]);
  const sq = kf(t, [[0, 0], [10, 0.16], [20, -0.1], [90, 0.1], [98, 0]]);
  const pose = poseAt(t, [
    { f: 0, p: { x: 940, y: hover, scale: 1.015, yaw: 0, squash: sq, legL: { a: 10, b: -4 }, legR: { a: -8, b: 3 }, armL: { a: 20, b: -8 }, armR: { a: 16, b: -6 } } },
    { f: 24, p: { legL: { a: -8, b: 8 }, legR: { a: -14, b: 10 }, armL: { a: 34, b: -16 }, armR: { a: 30, b: -14 } } },
    { f: 56, p: { sway: 6, headTilt: 3 } },
    { f: 88, p: { legL: { a: 16, b: -4 }, legR: { a: -6, b: 3 } } },
  ]);
  const mugY = kf(t, [[0, 800], [20, 796], [76, 686]]) + (t > 76 ? Math.sin((t - 76) / 9) * 6 : 0);
  return (
    <>
      <g transform={camT(960, 610, 1.15)}>
        <Lounge t={t} id="gm7" veil={0.35} tv={0.55} />
        {/* a low stack of books and the mug easing off the top of it */}
        <g transform="translate(1120 0)">
          <rect x={-46} y={836} width={92} height={22} rx={5} fill="#4A5A7A" stroke="#1A1622" strokeWidth={4} />
          <rect x={-40} y={816} width={80} height={20} rx={5} fill="#7A4A4A" stroke="#1A1622" strokeWidth={4} />
          <rect x={-43} y={798} width={86} height={18} rx={5} fill="#4A7A5A" stroke="#1A1622" strokeWidth={4} />
        </g>
        <Mug x={1120} y={mugY} rot={Math.sin(t / 11) * 7 - 4} steam={0} f={t} />
        {/* a few motes drifting up: the room has gone light */}
        {Array.from({ length: 8 }).map((_, i) => {
          const q = ((t * 0.8 + i * 27) % 80) / 80;
          return <circle key={`up${i}`} cx={740 + rnd(7, i) * 440} cy={900 - q * 620} r={2.6 + q * 3.4} fill="#E8F2FF" opacity={0.3 * (1 - q * 0.8)} />;
        })}
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [26, 'happy']]), glint: 1 }} rimId="rimBlue" shadow={t < 20 ? 0.5 : 0.15} />
        <Dust t={t} seed={29} x0={760} y0={520} w={420} h={260} n={8} o={0.2} />
      </g>
      <g>{t > 2 ? <HudChip x={930} y={140} f={t - 2} label="0.25 G" icon="dot" /> : null}</g>
    </>
  );
};

// ---------- S8 (647-738): the slow leap - a tiny hop hangs in the air above the floor plant, then lands lazily ----------
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const g = floorY(0.32);
  const sc = 0.884;
  const x = kf(t, [[0, 1240], [12, 1258], [30, 1150], [44, 1084], [58, 1076], [74, 968], [84, 940]]);
  const y = kf(t, [[0, 688], [8, 700], [14, 660], [30, 484], [44, 410], [58, 410], [74, 562], [84, 688]]);
  const sq = t < 8 ? kf(t, [[0, -0.18], [8, -0.1]]) : t < 14 ? 0.1 : t < 20 ? -0.22 : t < 76 ? -0.08 : kf(t, [[76, 0.05], [84, 0.3], [91, 0.16]]);
  const tuck = kf(t, [[0, 0], [24, 1], [70, 1], [80, 0]]);
  const pose = poseAt(t, [
    {
      f: 0,
      p: {
        x, y, scale: sc, facing: -1, yaw: -1, squash: sq, tilt: -6,
        legL: { a: 10 + 56 * tuck, b: -4 - 56 * tuck }, legR: { a: -6 + 50 * tuck, b: 2 - 48 * tuck },
        armL: { a: 30 + 60 * tuck, b: -20 }, armR: { a: 24 + 56 * tuck, b: -18 },
      },
    },
    { f: 46, p: { tilt: 4, headTilt: -4, look: -0.2 } },
    { f: 84, p: { headTilt: 2, look: 0.2 } },
  ]);
  return (
    <g transform={camT(1040, 560, 0.95)}>
      <Lounge t={t} id="gm8" veil={0.35} tv={0.55} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy'], [30, 'cool'], [78, 'shock'], [86, 'happy']]), glint: 1 }} rimId="rimBlue" shadow={y > 600 ? 0.4 : 0} />
      <Dust t={t} seed={31} x0={860} y0={520} w={380} h={240} n={8} o={0.2} />
    </g>
  );
};

// ---------- S9 (738-949): schematic - the halving chain down to 1/32, then the jump bars 0.5 m -> 16 m ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const act2 = clamp((t - 95) / 15); // act one fades, act two draws
  const vals = ['1/2', '1/4', '1/8', '1/16'];
  const ys = [300, 378, 456, 534];
  const gp = Math.max(0.03125, 1 - easeOut(clamp((t - 40) / 50)) * 0.97); // the gauge drains as the halvings land
  const barB = easeOut(clamp((t - 168) / 37)) * 576; // 16 m at 36 px per metre
  return (
    <g transform={`translate(960 540) scale(${kf(t, [[0, 1], [len, 1.04]])}) translate(-960 -540)`}>
      <Schematic t={t} id="gmsch" />
      {/* act one: the halving chain, one pill per minute, down to the big 1/32 */}
      <g opacity={1 - act2}>
        <SchLabel x={960} y={222} t={t - 2} text="EVERY MINUTE: ÷ 2" size={30} color={SCH.dim} />
        {vals.map((v, i) => (
          <g key={v}>
            <SchLabel x={960} y={ys[i]} t={t - (4 + i * 6)} text={v} size={56} />
            {i < 3 ? <SchLabel x={1084} y={ys[i] + 39} t={t - (7 + i * 6)} text="÷2" size={26} color={SCH.live} /> : null}
          </g>
        ))}
        <SchLabel x={960} y={636} t={t - 28} text="1/32" size={74} color={GOLD} />
        <SchLabel x={1088} y={636} t={t - 34} text="× g" size={30} color={SCH.dim} />
        <Gauge x={720} y={900} w={480} p={gp} label="GRAVITY" danger={1.1} />
      </g>
      {/* act two: the same push-off, measured - a tiny figure, the old bar, the new bar */}
      <g opacity={act2}>
        <DrawOn d="M 700 900 L 1220 900" t={t - 108} dur={12} width={7} color={SCH.dim} />
        <DrawOn d="M 762 900 L 762 884" t={t - 116} dur={6} width={5} color={SCH.dim} />
        <g transform="translate(770 900)">
          <circle cx={0} cy={-52} r={9} fill={SCH.line} />
          <DrawOn d="M 0 -42 L 0 -12" t={t - 118} dur={6} width={7} />
          <DrawOn d="M 0 -38 L -12 -26 M 0 -38 L 12 -26 M 0 -12 L -9 0 M 0 -12 L 9 0" t={t - 124} dur={7} width={5} color={SCH.dim} />
        </g>
        <rect x={826} y={882} width={68} height={18} rx={4} fill={GOLD} opacity={clamp((t - 140) / 10)} />
        <SchLabel x={860} y={852} t={t - 148} text="0.5 M" size={34} color={GOLD} />
        <rect x={1066} y={900 - barB} width={68} height={barB} rx={4} fill={SCH.live} opacity={t > 168 ? 1 : 0} />
        <DrawOn d={`M 1100 ${900 - barB} L 1100 ${900 - barB}`} t={t - 200} dur={2} width={1} color={SCH.live} />
        <SchLabel x={1100} y={872 - barB - 34} t={t - 196} text="≈ 16 M" size={72} color={SCH.live} />
        <SchLabel x={962} y={700} t={t - 182} text="× 32" size={34} color={SCH.dim} />
      </g>
      <Dust t={t} seed={37} x0={700} y0={300} w={520} h={500} n={7} o={0.12} />
    </g>
  );
};

// ---------- S10 (949-1062): extreme wide - his 16 m jump rises past the apartment block, floor by floor, with a ruler ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const feet = kf(t, [[0, 1080], [6, 1078], [50, 205], [78, 198], [len, 198]]); // 55 px per metre, 16 m = y 200
  const hip = feet - 140 * 0.26; // the rig's legs at this scale
  const pose = poseAt(t, [
    { f: 0, p: { x: 980, y: hip, scale: 0.26, facing: 1, yaw: 0, squash: -0.2, legL: { a: 16, b: -4 }, legR: { a: -10, b: 4 }, armL: { a: 26, b: -8 }, armR: { a: 22, b: -6 } } },
    { f: 6, p: { squash: -0.24, legL: { a: 8, b: -2 }, legR: { a: -6, b: 3 } } },
    { f: 30, p: { legL: { a: 62, b: -64 }, legR: { a: 52, b: -56 }, armL: { a: 92, b: -12 }, armR: { a: 84, b: -10 }, tilt: -2 } },
    { f: 50, p: { squash: 0, headTilt: -2, look: -0.2 } },
    { f: 70, p: { armL: { a: 104, b: -10 }, armR: { a: 96, b: -8 }, headTilt: 2 } },
  ]);
  const storeys = [904, 728, 552, 376];
  return (
    <g>
      <defs>
        <linearGradient id="gm10sky" x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#120F2E" />
          <stop offset="55%" stopColor="#3A2250" />
          <stop offset="100%" stopColor="#8A4458" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#gm10sky)" />
      {Array.from({ length: 26 }).map((_, i) => (
        <circle key={`st${i}`} cx={560 + rnd(11, i) * 840} cy={rnd(13, i) * 420} r={1.4 + rnd(17, i) * 1.8} fill="#EAF0FF" opacity={0.35 + 0.4 * Math.abs(Math.sin(t / 13 + i * 1.3))} />
      ))}
      {/* the apartment block: five storeys, warm windows */}
      <rect x={730} y={200} width={500} height={880} fill="#2E2B3E" />
      <rect x={730} y={200} width={500} height={14} fill="#3A3750" />
      {storeys.map((sy, i) => (
        <g key={`fl${i}`}>
          <rect x={730} y={sy} width={500} height={10} fill="#262433" />
          {[770, 930, 1090].map((wx, k) => {
            const lit = rnd(21, i * 3 + k) > 0.42;
            return (
              <g key={wx}>
                <rect x={wx} y={sy + 34} width={100} height={92} rx={8} fill={lit ? '#FFC27A' : '#17152A'} stroke="#1A1828" strokeWidth={4} opacity={lit ? 0.9 : 1} />
                {lit ? <rect x={wx} y={sy + 34} width={100} height={92} rx={8} fill="#FFC27A" opacity={0.22} /> : null}
                <path d={`M ${wx} ${sy + 80} L ${wx + 100} ${sy + 80} M ${wx + 50} ${sy + 34} L ${wx + 50} ${sy + 126}`} stroke="#1A1828" strokeWidth={3} opacity={0.8} />
              </g>
            );
          })}
        </g>
      ))}
      {/* the street at the very bottom */}
      <rect x={620} y={1072} width={760} height={40} fill="#17121F" />
      {/* the ruler: ticks every 2 m (110 px), numbers every 4 m */}
      <line x1={668} y1={80} x2={668} y2={1080} stroke="#F6EFE3" strokeWidth={5} opacity={0.9} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
        <g key={`tk${k}`}>
          <line x1={668} y1={1080 - k * 110} x2={700} y2={1080 - k * 110} stroke="#F6EFE3" strokeWidth={k % 2 ? 3.5 : 5} opacity={k % 2 ? 0.6 : 0.9} />
          {k % 2 === 0 ? (
            <text x={708} y={1080 - k * 110 + 8} fontFamily={FONT.ui} fontSize={22} fill="#F6EFE3" opacity={0.85}>{k * 2}</text>
          ) : null}
        </g>
      ))}
      <DrawOn d="M 700 200 L 1240 200" t={t - 54} dur={9} width={3} color={GOLD} />
      <text x={820} y={310} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={76} fill={GOLD} stroke="#15181F" strokeWidth={9} paintOrder="stroke" opacity={clamp((t - 58) / 7)} style={{ filter: 'drop-shadow(0 0 18px rgba(255,208,138,0.5))' }}>
        ≈ 16 M
      </text>
      {/* Pip, rising floor by floor, hanging at the top */}
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [40, 'cool']]) }} rimId="rimBlue" shadow={0} />
      {/* a faint gold trail under him on the way up */}
      {t < 54 ? <path d={`M 980 1080 L 980 ${feet - 60}`} stroke={GOLD} strokeWidth={6} opacity={0.16} strokeLinecap="round" /> : null}
      <Glow x={980} y={feet} r={220} o={0.12} />
      {t > 58 ? (
        <g>
          <text x={1120} y={560} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill="#F6EFE3" opacity={0.7}>
            SAME PUSH-OFF
          </text>
          <Arrow x0={1120} y0={580} x1={1046} y1={430} t={t - 64} dur={8} bend={0.2} color="#F6EFE3" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- S11 (1062-1261): wide, high - he drifts back down over the curve of the Earth; the rim glows intact,
// a few faint gas dots ease over it. The camera pushes in so his calm face carries the "don't panic". ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const py = kf(t, [[0, 300], [len, 480]]);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: py, scale: 1, yaw: 0, tilt: -2, armL: { a: 118, b: -12 }, armR: { a: 112, b: -10 }, legL: { a: 18, b: -10 }, legR: { a: -12, b: 8 } } },
    { f: 60, p: { sway: 5, headTilt: 3 } },
    { f: 130, p: { sway: -5, armL: { a: 126, b: -14 }, armR: { a: 120, b: -12 } } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 400], [len, 620]]), kf(t, [[0, 0.55], [60, 0.72], [150, 1.1], [len, 1.18]]))}>
        <rect x={-400} y={-400} width={2720} height={1880} fill="#05071A" />
        {Array.from({ length: 44 }).map((_, i) => (
          <circle key={`st${i}`} cx={rnd(9, i) * 2720 - 400} cy={rnd(3, i) * 1880 - 400} r={1.4 + rnd(6, i) * 2.2} fill="#C9D6FF" opacity={0.28 + 0.5 * Math.abs(Math.sin(t / 12 + i * 1.3))} />
        ))}
        {/* the Earth: a huge arc of ocean and cloud below, its atmosphere rim intact */}
        <circle cx={960} cy={2200} r={1500} fill="#123C60" />
        <circle cx={960} cy={2200} r={1500} fill="none" stroke="#2A6A96" strokeWidth={10} opacity={0.6} />
        <path d="M 300 1500 Q 900 1420 1650 1520" stroke="#3E7CA8" strokeWidth={54} fill="none" opacity={0.5} />
        <path d="M 560 1660 Q 1200 1560 1780 1700" stroke="#3E7CA8" strokeWidth={44} fill="none" opacity={0.4} />
        {/* city lights twinkling on the night side */}
        {Array.from({ length: 16 }).map((_, i) => (
          <circle key={`cl${i}`} cx={600 + rnd(14, i) * 760} cy={950 + rnd(15, i) * 300} r={3 + rnd(16, i) * 3} fill="#FFC27A" opacity={0.35 + 0.4 * Math.abs(Math.sin(t / 9 + i * 1.7))} />
        ))}
        {/* the atmosphere rim: a soft glowing band along the curve */}
        <circle cx={960} cy={2200} r={1560} fill="none" stroke="#2A5A8C" strokeWidth={70} opacity={0.5} filter="url(#blur16)" />
        <circle cx={960} cy={2200} r={1526} fill="none" stroke={BLUE} strokeWidth={22} opacity={0.75} filter="url(#blur6)" />
        <circle cx={960} cy={2200} r={1516} fill="none" stroke="#C9E8FF" strokeWidth={7} opacity={0.85} />
        {/* the slow leak: a few faint dots easing over the edge - subtle, not a puff */}
        {[0, 1, 2].map((i) => {
          const q = ((t * 0.5 + i * 53) % 130) / 130;
          const ax = 760 + i * 190 + Math.sin(q * 5 + i) * 16;
          return <circle key={`lk${i}`} cx={ax} cy={1480 - q * 400} r={6 - q * 3} fill="#C9E8FF" opacity={q > 0.02 ? 0.4 * (1 - q * 0.85) : 0} />;
        })}
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool'], [90, 'happy']]), glint: 1 }} rimId="rimBlue" shadow={0} />
        <Dust t={t} seed={43} x0={720} y0={200} w={480} h={420} n={10} o={0.2} />
      </g>
      <g>{t > 6 ? <HudChip x={930} y={140} f={t - 6} label="0.03 G" icon="dot" /> : null}</g>
    </>
  );
};

// ---------- S12 (1261-1414): macro of the atmosphere rim - most of the air stays, a little leaks over, slowly ----------
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={`translate(960 540) scale(${kf(t, [[0, 1], [len, 1.05]])}) translate(-960 -540)`}>
      <rect x={-400} y={-400} width={2720} height={1880} fill="#05071A" />
      {Array.from({ length: 20 }).map((_, i) => (
        <circle key={`st${i}`} cx={rnd(23, i) * 2720 - 400} cy={rnd(24, i) * 700 - 400} r={1.4 + rnd(25, i) * 2} fill="#C9D6FF" opacity={0.25 + 0.45 * Math.abs(Math.sin(t / 14 + i))} />
      ))}
      {/* the rim curve across the middle of the column, its air body flaring out past the frame edges */}
      <defs>
        <linearGradient id="gm12deep" x1="0" y1="700" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A5A8C" />
          <stop offset="55%" stopColor="#1E3A5C" />
          <stop offset="100%" stopColor="#0B1226" />
        </linearGradient>
      </defs>
      <path d="M 560 720 Q 960 610 1360 720 L 1520 900 L 1520 1080 L 400 1080 L 400 900 Z" fill="url(#gm12deep)" />
      <path d="M 560 720 Q 960 610 1360 720 L 1400 830 L 1400 1080 L 520 1080 L 520 830 Z" fill="#2A5A8C" opacity={0.7} />
      <path d="M 560 720 Q 960 610 1360 720" stroke={BLUE} strokeWidth={16} fill="none" opacity={0.8} filter="url(#blur6)" />
      <path d="M 560 720 Q 960 610 1360 720" stroke="#C9E8FF" strokeWidth={5} fill="none" opacity={0.9} />
      {/* the air, sitting fat and calm below the line, scattered not gridded */}
      {Array.from({ length: 22 }).map((_, i) => (
        <circle key={`ad${i}`} cx={660 + rnd(41, i) * 590 + Math.sin(t / 21 + i * 1.7) * 7} cy={830 + rnd(42, i) * 150 + Math.cos(t / 17 + i) * 5} r={9 + rnd(43, i) * 5} fill={GOLD} opacity={0.5} />
      ))}
      {/* the leak: dots easing over the edge one at a time, fading into space */}
      {[8, 46, 92].map((d, i) => {
        const q = clamp((t - d) / 110);
        if (q <= 0) return null;
        const x0 = 820 + i * 150;
        const yTop = 700 - i * 20;
        return <circle key={`lk${i}`} cx={x0 + q * 40} cy={yTop - q * 260} r={9 - q * 5} fill="#C9E8FF" opacity={q < 0.55 ? 0.8 * (1 - q * 0.5) : 0.6 * (1 - q)} />;
      })}
      {t > 40 ? <Arrow x0={900} y0={620} x1={880} y1={380} t={t - 40} dur={10} bend={0.14} color={GOLD} /> : null}
      {t > 88 ? <Arrow x0={1130} y0={640} x1={1160} y1={420} t={t - 88} dur={10} bend={-0.14} color={GOLD} /> : null}
      <Dust t={t} seed={47} x0={700} y0={300} w={520} h={500} n={7} o={0.14} />
      <g fontFamily={FONT.ui} textAnchor="middle">
        <text x={960} y={214} fontSize={34} fill="#F6EFE3" opacity={clamp((t - 24) / 7)}>
          A SLOW LEAK OVER TIME
        </text>
        <text x={960} y={790} fontSize={36} fill={BLUE} opacity={clamp((t - 66) / 7)}>
          MOST OF THE AIR STAYS
        </text>
      </g>
    </g>
  );
};

// ---------- S13 (1414-1663): the world's longest, weirdest landing - he sinks into the laundry, boings, settles ----------
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const hit = 103;
  const pre = clamp(t / hit);
  const hipFall = kf(t, [[0, -120], [hit, 700]]);
  const boing = t > hit ? settle(t - hit, 46, 0.5, 55) : 0;
  const hip = t <= hit ? hipFall : 760 - Math.max(0, boing);
  const sq = t <= hit ? 0 : 0.3 * Math.exp(-(t - hit) / 26) * Math.max(0, Math.cos((t - hit) * 0.5));
  const g = floorY(0.45);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: hip, scale: 1.0, yaw: 0, tilt: 2, squash: sq, legL: { a: 22, b: -12 }, legR: { a: -16, b: 10 }, armL: { a: 96, b: -14 }, armR: { a: 88, b: -12 } } },
    { f: hit, p: { legL: { a: 34, b: -18 }, legR: { a: -22, b: 14 }, armL: { a: 120, b: -16 }, armR: { a: 112, b: -14 }, tilt: -3 } },
    { f: hit + 40, p: { legL: { a: 60, b: -34 }, legR: { a: -44, b: 26 }, armL: { a: 132, b: -18 }, armR: { a: 124, b: -16 }, tilt: -5, headTilt: -4 } },
    { f: hit + 90, p: { legL: { a: 66, b: -40 }, legR: { a: -50, b: 30 }, armL: { a: 140, b: -20 }, armR: { a: 132, b: -18 }, tilt: -6, headTilt: -6, sway: 4 } },
  ]);
  return (
    <g transform={camT(960, 620, 1.35)}>
      <Lounge t={t} id="gm13" veil={0.35} tv={0.55} />
      {/* the laundry basket: woven bands, shirts hanging over the rim, a stray sock */}
      <g>
        <ellipse cx={960} cy={g + 6} rx={150} ry={18} fill="#000" opacity={0.4} />
        <path d="M 830 860 L 842 722 Q 960 700 1078 722 L 1090 860 Q 960 884 830 860 Z" fill="#8A6A48" stroke="#3A2C1E" strokeWidth={6} />
        {[-30, -8, 14, 36].map((dy, i) => (
          <path key={`wb${i}`} d={`M ${836 + dy * 0.9} ${856 + dy} Q 960 ${838 + dy} ${1084 - dy * 0.9} ${856 + dy}`} stroke="#A8865C" strokeWidth={9} fill="none" opacity={0.8} />
        ))}
        {/* the shirts, bulging on the boing */}
        <g transform={`translate(880 712) rotate(${settle(t - hit, 10, 0.6, 40) * (t > hit ? 1 : 0) - 6})`}>
          <path d="M -30 0 L 30 0 L 54 24 L 38 36 L 26 22 L 26 66 L -26 66 L -26 22 L -38 36 L -54 24 Z" fill="#C8E4F0" stroke="#15181F" strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform={`translate(1020 704) rotate(${settle(t - hit, 12, 0.55, 40) * (t > hit ? 1 : 0) + 7})`}>
          <path d="M -26 0 L 26 0 L 44 20 L 30 32 L 20 18 L 20 58 L -20 58 L -20 18 L -30 32 L -44 20 Z" fill="#F2EFE8" stroke="#15181F" strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform={`translate(948 694) rotate(${settle(t - hit, 8, 0.65, 40) * (t > hit ? 1 : 0) - 3}) scale(${1 + (t > hit ? Math.abs(boing) / 120 : 0)})`}>
          <path d="M -28 0 L 28 0 L 48 22 L 34 34 L 24 20 L 24 60 L -24 60 L -24 20 L -34 34 L -48 22 Z" fill="#E8B8C8" stroke="#15181F" strokeWidth={6} strokeLinejoin="round" />
        </g>
        {/* a stray sock on the rug */}
        <g transform="translate(1146 852) rotate(14)">
          <path d="M -14 0 L 14 0 L 12 34 Q 12 44 0 44 Q -12 44 -14 34 Z" fill="#E8E4DC" stroke="#15181F" strokeWidth={5} />
          <rect x={-16} y={-12} width={32} height={12} rx={5} fill="#C9B8D6" />
        </g>
      </g>
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [hit, 'shock'], [hit + 26, 'dizzy']]), glint: t < hit ? 0.6 : 0 }} rimId="rimBlue" shadow={0} />
      <Dust t={t} seed={53} x0={780} y0={480} w={380} h={280} n={8} o={0.2} />
    </g>
  );
};

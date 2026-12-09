import React from 'react';
import {
  Hero, Pose, basePose, poseAt, faceAt, walkPose, kf, clamp, easeOut, rnd, camT, LOOKS, LEG_LEN, HEAD, joints, toWorld,
  Kitchen, KitchenIsland, KITCHEN, KITCHEN_TOP, islandTop, stand, Rooftop, Schematic, SCH, DrawOn, Arrow, SchLabel, CountUp, Gauge, FloatLabel, Cat,
  Foreground, HudChip, TitleCard, Glow, Dust, Bokeh, ShotProps,
} from '../../engine';

// "What if you never needed to breathe?" The long cut, nineteen shots: three demos (the pool floor, a burning kitchen,
// low orbit), the title over the dusk city, the fun part (the freediver's rope, the serene face, the alarm that never
// rings), the turn as a schematic (a kilo of CO2 a day), the two failed theories (the skin, the blood), the quiet costs
// (no words, no smell), the tree that eats a kilo a day, and the burning-sky question. Pip's eyes glint cyan and the NO
// AIR chip names the power; the water and the stars stand still around him. Each shot is a pure function of its own t.

const PIP = LOOKS.pipHood;
const GOLD = '#FFD08A';
const RED = '#FF8A7A';

/** The pool, seen from under the surface: bright water up top, sun shafts, a tiled floor, the drain, a dive ring.
 *  A thin stream of bubbles rises from the drain grate — the only air moving in this world, and none of it his. */
const Pool: React.FC<{ t: number; id: string; o?: number }> = ({ t, id, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2C7E93" />
        <stop offset="0.55" stopColor="#14495C" />
        <stop offset="1" stopColor="#082430" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${id})`} />
    {/* the bright surface above: the shot's light source, waving slowly */}
    <rect x={-400} y={-400} width={2720} height={210} fill="#9FE8F5" opacity={0.5} />
    <path d={`M -400 150 Q 100 ${120 + 14 * Math.sin(t / 14)} 620 150 T 1640 150 T 2660 150 L 2660 -400 L -400 -400 Z`} fill="#C8F2FA" opacity={0.65} />
    <Glow x={700} y={40} r={560} kind="cool" o={0.5} />
    <Glow x={1750} y={20} r={480} kind="cool" o={0.35} />
    {/* sun shafts slanting down from the surface */}
    <polygon points="430,-120 640,-120 300,880 40,880" fill="#BFF0FF" opacity={0.1} />
    <polygon points="980,-120 1120,-120 700,880 480,880" fill="#BFF0FF" opacity={0.14} />
    <polygon points="1560,-120 1700,-120 1420,880 1240,880" fill="#BFF0FF" opacity={0.09} />
    {/* the tiled floor */}
    <rect x={-400} y={850} width={2720} height={630} fill="#0D3644" />
    {Array.from({ length: 18 }).map((_, i) => (
      <rect key={`tg${i}`} x={-400 + i * 180} y={850} width={6} height={630} fill="#0A2C38" opacity={0.9} />
    ))}
    <rect x={-400} y={856} width={2720} height={5} fill="#1E5A6C" opacity={0.7} />
    {/* caustic ripples wandering over the tiles */}
    {[0, 1, 2].map((i) => (
      <path key={`c${i}`} d={`M ${100 + i * 520} 940 Q ${320 + i * 520} ${912 + 10 * Math.sin(t / 11 + i * 2)} 560 940 T 1020 ${944 + 6 * Math.sin(t / 9 + i)}`} stroke="#8FD8E8" strokeWidth={7} fill="none" opacity={0.16} strokeLinecap="round" />
    ))}
    {/* the drain, with its thin stream of rising bubbles */}
    <ellipse cx={1560} cy={905} rx={52} ry={16} fill="#06222C" />
    <ellipse cx={1560} cy={905} rx={52} ry={16} fill="none" stroke="#1E5A6C" strokeWidth={5} />
    {[-18, 0, 18].map((dx, i) => (
      <rect key={`dr${i}`} x={1560 + dx - 3} y={900} width={6} height={11} rx={3} fill="#1E5A6C" />
    ))}
    {Array.from({ length: 7 }).map((_, i) => {
      const p = ((t * 0.9 + i * 29) % 110) / 110;
      return (
        <circle key={`b${i}`} cx={1560 + Math.sin(p * 9 + i * 1.7) * 26} cy={895 - p * 760} r={3.5 + p * 6.5} fill="none" stroke="#BFEAF5" strokeWidth={2.5} opacity={0.5 * (1 - p * 0.75)} />
      );
    })}
    {/* a dive ring on the floor near Pip */}
    <g transform="translate(1210 872)">
      <ellipse cx={0} cy={0} rx={56} ry={18} fill="none" stroke="#C94A3E" strokeWidth={15} />
      <ellipse cx={0} cy={0} rx={56} ry={18} fill="none" stroke="#F2EFE8" strokeWidth={15} strokeDasharray="26 62" strokeDashoffset={-(t * 0.4) % 88} />
      <ellipse cx={0} cy={10} rx={62} ry={12} fill="#041B24" opacity={0.5} />
    </g>
  </g>
);

/** A little silver-blue fish, for the macro insert. Its tail sweeps with t. */
const Fish: React.FC<{ x: number; y: number; s: number; flip?: number }> = ({ x, y, s, flip = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip * s} ${s})`}>
    <path d="M -74 0 Q -30 -34 24 -26 Q 66 -18 74 0 Q 66 18 24 26 Q -30 34 -74 0 Z" fill="#7FA8BC" stroke="#0A2C38" strokeWidth={4} />
    <path d="M -74 0 L -108 -26 L -98 0 L -108 26 Z" fill="#6C97AC" stroke="#0A2C38" strokeWidth={4} strokeLinejoin="round" />
    <path d="M -6 -24 Q 6 -44 26 -40 L 18 -20 Z" fill="#6C97AC" stroke="#0A2C38" strokeWidth={3.5} />
    <path d="M -2 24 Q 8 40 24 38 L 14 18 Z" fill="#6C97AC" stroke="#0A2C38" strokeWidth={3.5} />
    <circle cx={48} cy={-4} r={5.5} fill="#0A2C38" />
    <path d="M 40 -26 Q 52 -34 60 -24" stroke="#C8E4F0" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

/** Low orbit: the Earth's arc below, the sun glaring from the right, stars. Everything drifts with t. */
const Space: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <defs>
      <radialGradient id={id} cx="0.5" cy="0.15" r="1">
        <stop offset="0" stopColor="#2E6FA8" />
        <stop offset="0.55" stopColor="#173B60" />
        <stop offset="1" stopColor="#0A1526" />
      </radialGradient>
    </defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#05060E" />
    {Array.from({ length: 46 }).map((_, i) => (
      <circle key={`s${i}`} cx={rnd(11, i) * 2720 - 400} cy={rnd(12, i) * 1880 - 400} r={1.4 + rnd(13, i) * 2.2} fill="#C9D6FF" opacity={0.35 + 0.5 * Math.abs(Math.sin(t / 12 + i * 1.3))} />
    ))}
    {/* the Earth, huge, lower left: its lit rim is the cool light of the scene */}
    <circle cx={330} cy={1730} r={990} fill={`url(#${id})`} />
    <circle cx={330} cy={1730} r={990} fill="none" stroke="#7FD4FF" strokeWidth={7} opacity={0.85} />
    <Glow x={560} y={780} r={620} kind="cool" o={0.4} />
    {/* a couple of cloud streaks on the day side */}
    <path d="M 620 900 Q 810 862 1030 892" stroke="#E8F2FF" strokeWidth={26} fill="none" opacity={0.18} strokeLinecap="round" />
    <path d="M 760 1020 Q 930 994 1130 1016" stroke="#E8F2FF" strokeWidth={18} fill="none" opacity={0.14} strokeLinecap="round" />
    {/* the sun off frame right */}
    <circle cx={2130} cy={130} r={70} fill="#FFF3D8" />
    <Glow x={2130} y={130} r={760} o={0.8} />
    <Glow x={2130} y={130} r={320} o={0.9} />
  </g>
);

/** Grey smoke, rising and thinning; p walks each puff 0..1. Drawn behind or in front of the cast as needed. */
const Smoke: React.FC<{ t: number; x: number; y: number; n?: number; s?: number; seed?: number }> = ({ t, x, y, n = 6, s = 1, seed = 3 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((t * 0.5 + i * (97 / n)) % 120) / 120;
      const px = x + (Math.sin(p * 6.5 + i * 2.1) * 46 + p * 150) * s;
      const py = y - p * 560 * s;
      return (
        <ellipse key={`sm${i}`} cx={px} cy={py} rx={(34 + p * 105) * s} ry={(24 + p * 62) * s} fill="#5A5468" opacity={0.34 * (1 - p)} />
      );
    })}
  </g>
);

/** The pan fire on the hob, at the hob's own world point. Flames flicker with t; the glow does the lighting. */
const PanFire: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => (
  <g>
    <ellipse cx={x} cy={y + 4} rx={64} ry={14} fill="#1E1E24" />
    {[0, 1, 2].map((i) => {
      const h = [86, 58, 40][i];
      const w = [30, 22, 16][i];
      const f = 1 + 0.14 * Math.sin(t / 2.2 + i * 2.4) + 0.08 * Math.sin(t / 1.1 + i);
      const dx = [-26, 2, 24][i];
      return (
        <path key={`f${i}`} d={`M ${x + dx - w} ${y} Q ${x + dx - w * 0.7} ${y - h * 0.5 * f} ${x + dx + Math.sin(t / 3 + i) * 7} ${y - h * f} Q ${x + dx + w * 0.7} ${y - h * 0.5 * f} ${x + dx + w} ${y} Z`} fill={['#FF9C3A', '#FFC96A', '#FFE8B0'][i]} opacity={0.95} />
      );
    })}
    <Glow x={x} y={y - 60} r={360} kind="warm" o={0.8} />
    <Glow x={x} y={y - 40} r={620} kind="red" o={0.45} />
  </g>
);

/** The freediver's competition rope: a vertical line into the dark, with a depth plate every so often. */
const DeepLine: React.FC<{ t: number; x: number; y0: number; y1: number }> = ({ t, x, y0, y1 }) => (
  <g>
    <line x1={x} y1={y0} x2={x} y2={y1} stroke="#8FD8E8" strokeWidth={7} opacity={0.55} />
    {Array.from({ length: 7 }).map((_, i) => {
      const y = y0 + ((i * 260 + (t * 0.55) % 260) % (y1 - y0));
      return (
        <g key={`tag${i}`} opacity={clamp(1 - Math.abs(y - 620) / 900)}>
          <rect x={x - 46} y={y - 16} width={92} height={32} rx={7} fill="#C8F2FA" opacity={0.85} />
          <rect x={x - 46} y={y - 16} width={92} height={32} rx={7} fill="none" stroke="#0A2C38" strokeWidth={3.5} />
          {[0, 1, 2].map((k) => (
            <rect key={`tk${k}`} x={x - 22 + k * 16} y={y - 4} width={9} height={9} fill="#0A2C38" />
          ))}
        </g>
      );
    })}
  </g>
);

/** A small green frog on a branch, breathing through its skin: the throat pulses, the flanks swell. */
const Frog: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => {
  const breath = 1 + 0.06 * Math.sin(f / 7) + 0.03 * Math.sin(f / 2.6);
  const throat = 1 + 0.35 * Math.abs(Math.sin(f / 4.4));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={26} rx={104} ry={16} fill="#04140C" opacity={0.55} />
      <ellipse cx={0} cy={-8 + (1 - breath) * 10} rx={92 * breath} ry={52 * breath} fill="#4E7D3A" stroke="#12290E" strokeWidth={5} />
      <ellipse cx={0} cy={16} rx={30} ry={20 * throat} fill="#8FBF6A" opacity={0.9} />
      <circle cx={-44} cy={-58} r={26} fill="#4E7D3A" stroke="#12290E" strokeWidth={5} />
      <circle cx={44} cy={-58} r={26} fill="#4E7D3A" stroke="#12290E" strokeWidth={5} />
      <circle cx={-44} cy={-60} r={11} fill="#0E1A0A" />
      <circle cx={44} cy={-60} r={11} fill="#0E1A0A" />
      <circle cx={-40} cy={-64} r={3.5} fill="#E8F2D8" />
      <circle cx={48} cy={-64} r={3.5} fill="#E8F2D8" />
      <path d="M -70 14 Q -30 30 8 26" stroke="#12290E" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -34 52 L -40 74 M -12 54 L -10 76 M 14 53 L 18 74" stroke="#12290E" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// ---------- S1: medium wide, the pool floor: Pip sits cross-legged on the tiles, perfectly still ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 820, y: 796, scale: 1.02, yaw: 0.42, facing: 1, look: 0.45, tilt: 2, legL: { a: 96, b: -96 }, legR: { a: 84, b: -88 }, armL: { a: 48, b: -76 }, armR: { a: 40, b: -68 } } },
    { f: 22, p: { sway: 3, headTilt: 2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 945]]), 560, kf(t, [[0, 1.32], [len, 1.42]]))}>
      <Pool t={t} id="pool1" />
      <ellipse cx={820} cy={868} rx={92} ry={16} fill="#041B24" opacity={0.45} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1, sway: 3 }} rimId="rimBlue" shadow={0} />
      <HudChip f={t} label="NO AIR" icon="dot" />
      <Dust t={t} seed={21} x0={300} y0={200} w={1300} h={600} n={16} o={0.3} />
      <Foreground blur={10}>
        <path d="M -60 1080 L 240 660 L 470 1080 Z" fill="#041B24" />
      </Foreground>
    </g>
  );
};

// ---------- S2: macro insert: a fish drifts huge past his motionless mitten; everything sharp except him ----------
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const fx = kf(t, [[0, 1620], [len, 240]], easeOut);
  return (
    <g transform={camT(960, 540, 1.25)}>
      <g filter="url(#blur16)">
        <g transform="translate(-500 -640) scale(1.6)">
          <Pool t={t} id="pool2" />
          <Hero look={PIP} pose={{ ...basePose, x: 820, y: 796, scale: 1.02, yaw: 0.42, legL: { a: 96, b: -96 }, legR: { a: 84, b: -88 }, armL: { a: 48, b: -76 }, armR: { a: 40, b: -68 }, glint: 0.7 }} rimId="rimBlue" shadow={0} />
        </g>
      </g>
      <Fish x={fx} y={kf(t, [[0, 470], [len, 540]])} s={2.7} />
      <Foreground blur={10}>
        <path d="M 1560 1080 L 1780 560 L 2160 480 L 2160 1080 Z" fill="#041B24" />
      </Foreground>
    </g>
  );
};

// ---------- S3: close-up underwater: the eyes glint cyan; the NO AIR chip pops; he does not blink ----------
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 3.6 * (1 + 0.03 * clamp(t / len));
  const head = { x: 940, y: 600 };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw: 0.3, look: -0.35, tilt: 3, armL: { a: 40, b: -70 }, armR: { a: 34, b: -64 } };
  return (
    <g>
      <g filter="url(#blur16)">
        <g transform="translate(-780 -1020) scale(2.15)">
          <Pool t={t} id="pool3" />
        </g>
      </g>
      <Hero look={PIP} pose={{ ...pose, glint: t > 6 ? 1 : 0.55 }} rimId="rimBlue" shadow={0} />
      {t > 8 ? <HudChip f={t - 8} label="NO AIR" icon="dot" /> : null}
      <Dust t={t} seed={33} x0={200} y0={100} w={1500} h={800} n={20} o={0.35} />
    </g>
  );
};

// ---------- S4: wide, the kitchen on fire: Pip strolls in from the left, small against the smoke ----------
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const h = KITCHEN.P(0.48, KITCHEN_TOP - 0.02, 0.07);
  const x0 = stand(KITCHEN, 0.2, 0.4).x;
  const x1 = stand(KITCHEN, 0.42, 0.4).x;
  const pose = walkPose(kf(t, [[0, x0], [len, x1]]), t * 0.55, stand(KITCHEN, 0.3, 0.4).y, stand(KITCHEN, 0.3, 0.4).scale, { yaw: 0.2, armL: { a: 30, b: -40 }, armR: { a: 26, b: -36 } }, 1);
  return (
    <g transform={camT(960, 540, 1.02)}>
      <Kitchen t={t + 70} id="nbrk4" red={0.85} veil={0.34} />
      <PanFire t={t} x={h.x} y={h.y - 8} />
      <Smoke t={t} x={h.x + 120} y={h.y - 110} n={6} s={1.15} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
      <KitchenIsland />
      <Smoke t={t} x={h.x + 200} y={h.y - 160} n={3} s={1.5} seed={9} />
    </g>
  );
};

// ---------- S5: medium: past camera through the smoke, the cat carried low against his chest ----------
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const sp = stand(KITCHEN, 0.52, 0.4);
  const pose = poseAt(t, [
    { f: 0, p: { x: sp.x + 40, y: sp.y, scale: sp.scale, yaw: 0.55, facing: 1, look: 0.5, tilt: 3, legL: { a: 12, b: -8 }, legR: { a: -8, b: 4 }, armL: { a: 52, b: -94 }, armR: { a: 58, b: -100 } } },
    { f: 26, p: { x: sp.x + 120, headTilt: -3 } },
  ]);
  const j = joints(pose);
  const a = toWorld(pose, j.armL.end);
  const b = toWorld(pose, j.armR.end);
  const hx = (a.x + b.x) / 2;
  const hy = (a.y + b.y) / 2 + 8;
  return (
    <g transform={camT(kf(t, [[0, sp.x + 40], [len, sp.x + 120]]), kf(t, [[0, 560], [len, 575]]), kf(t, [[0, 1.8], [len, 1.9]]))}>
      <Kitchen t={t + 120} id="nbrk5" red={0.7} veil={0.42} />
      <PanFire t={t + 20} x={KITCHEN.P(0.48, KITCHEN_TOP - 0.02, 0.07).x} y={KITCHEN.P(0.48, KITCHEN_TOP - 0.02, 0.07).y - 8} />
      <Smoke t={t} x={sp.x - 320} y={430} n={4} s={1.1} seed={7} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy'], [24, 'cool']]), glint: 0.8 }} rimId="rimR" shadow={0} />
      <Cat x={hx - 4} y={hy + 14} mood="alert" f={t} />
      <HudChip f={t} label="NO AIR" icon="dot" />
      <Foreground blur={10}>
        <path d="M 1420 1080 Q 1300 820 1400 620 Q 1470 850 1660 1080 Z" fill="#241C26" />
      </Foreground>
    </g>
  );
};

// ---------- S6: macro insert: the cat set down on the island top, the fire's glow soft behind ----------
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const top = islandTop(0.62, 0.5);
  return (
    <g transform={camT(top.x - 20, kf(t, [[0, top.y - 105], [len, top.y - 125]]), kf(t, [[0, 3.1], [len, 3.3]]))}>
      <g filter="url(#blur16)">
        <Kitchen t={t + 160} id="nbrk6" red={0.55} veil={0.4} />
        <Glow x={860} y={530} r={420} kind="cool" o={0.4} />
      </g>
      <Cat x={top.x} y={top.y} mood="alert" f={t} />
      <Glow x={top.x - 420} y={top.y - 200} r={420} kind="warm" o={0.3} />
      <Dust t={t} seed={41} x0={top.x - 400} y0={top.y - 320} w={800} h={340} n={12} o={0.3} />
    </g>
  );
};

// ---------- S7: wide, low orbit: the Earth below, the sun right, Pip floating small between them ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 1120, y: 560, scale: 0.78, yaw: 0.5, spin: -0.05, look: -0.45, legL: { a: 14, b: -18 }, legR: { a: 24, b: -10 }, armL: { a: 28, b: -18 }, armR: { a: 36, b: -24 } } },
    { f: 40, p: { y: 540, x: 1150, headTilt: -3, sway: 4 }, ease: easeOut },
  ]);
  return (
    <g transform={camT(1000, 520, kf(t, [[0, 1.12], [len, 1.24]]))}>
      <Space t={t} id="earth7" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1, sway: 4 }} rimId="rimBlue" shadow={0} />
      <HudChip f={t} label="NO AIR" icon="dot" />
    </g>
  );
};

// ---------- S8: extreme close-up: Earth-shine on one cheek, sun on the other; the calm is the unsettling part ----------
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 6.2 * (1 + 0.03 * clamp(t / len));
  const head = { x: 960 + Math.sin(t / 18) * 8, y: 660 };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw: 0.14, look: -0.1, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 } };
  return (
    <g>
      <g filter="url(#blur16)">
        <g transform="translate(-620 -560) scale(2.1)">
          <Space t={t} id="earth8" />
        </g>
      </g>
      <Glow x={1720} y={140} r={520} o={0.4} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1 }} rimId="rimBlue" shadow={0} />
      <Dust t={t} seed={51} x0={300} y0={200} w={1300} h={700} n={10} o={0.25} />
    </g>
  );
};

// ---------- S9: title, wide: the premise over the dusk city, Pip on the parapet ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 940, y: 838 - LEG_LEN * 0.66, scale: 0.66, yaw: 0.15, look: 0.3, armL: { a: 18, b: -6 }, armR: { a: 30, b: -40 } } },
    { f: 36, p: {} },
    { f: 50, p: { armR: { a: 38, b: -50 }, headTilt: 2 }, ease: easeOut },
  ]);
  return (
    <g transform={camT(960, kf(t, [[0, 540], [len, 558]]), kf(t, [[0, 1.0], [len, 1.06]]))}>
      <Rooftop t={t + 90} sunX={1150} sunY={648} low={40} cityLit={1.4} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.55} />
      <TitleCard t={t} lines={['WHAT IF YOU NEVER', 'NEEDED TO BREATHE?']} accent="BREATHE" accentT={40} size={100} y={168} />
    </g>
  );
};

// ---------- S10: wide, underwater: the freediver's rope into the dark; Pip glides down past it, unhurried ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const y = kf(t, [[0, 420], [len, 1150]], easeOut);
  const pose = poseAt(t, [
    { f: 0, p: { x: 1080, y, scale: 0.86, yaw: 0.18, look: 0.4, tilt: -2, armL: { a: 16, b: -10 }, armR: { a: 12, b: 8 }, legL: { a: 8, b: 2 }, legR: { a: -4, b: -2 } } },
    { f: 50, p: { sway: 4, headTilt: -3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 990]]), kf(t, [[0, 620], [len, 700]]), kf(t, [[0, 1.0], [len, 1.1]]))}>
      <Pool t={t} id="pool10" />
      {/* the deeper this goes, the darker the water: the surface light is left behind */}
      <rect x={-400} y={-400} width={2720} height={1880} fill="#04141E" opacity={kf(t, [[0, 0.18], [len, 0.62]])} />
      <DeepLine t={t} x={1330} y0={-200} y1={1500} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1 }} rimId="rimBlue" shadow={0} />
      <Dust t={t} seed={71} x0={400} y0={300} w={1200} h={900} n={14} o={0.3} />
    </g>
  );
};

// ---------- S11: close-up: serene in the blue, back-first; the chip reads URGE: 0 ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 3.3 * (1 + 0.025 * clamp(t / len));
  const head = { x: 920 + Math.sin(t / 16) * 10, y: 560 + 8 * Math.sin(t / 21) };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw: -0.22, look: 0.5, tilt: -4, armL: { a: 20, b: -8 }, armR: { a: 16, b: 6 } };
  return (
    <g>
      <g filter="url(#blur16)">
        <g transform="translate(-700 -960) scale(2.1)">
          <Pool t={t} id="pool11" />
          <rect x={-400} y={-400} width={2720} height={1880} fill="#04141E" opacity={0.3} />
        </g>
      </g>
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1 }} rimId="rimBlue" shadow={0} />
      {t > 10 ? <HudChip f={t - 10} label="URGE: 0" icon="dot" /> : null}
      <Dust t={t} seed={81} x0={200} y0={150} w={1500} h={800} n={18} o={0.3} />
    </g>
  );
};

// ---------- S12: schematic: the alarm that never rings — the CO2 gauge flat on zero, the bell crossed out ----------
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1], [len, 1.06]]);
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <Schematic t={t} id="nbrsch12" />
      <SchLabel x={430} y={120} t={t - 4} text="WHY YOU HOLD YOUR BREATH" size={42} />
      {/* a small chest, breathing or not: the diaphragm never moves */}
      <DrawOn d="M 780 360 Q 900 300 1020 360" t={t - 4} dur={10} width={7} />
      <DrawOn d="M 780 360 C 760 460 760 540 790 610" t={t - 8} dur={9} width={7} />
      <DrawOn d="M 1020 360 C 1040 460 1040 540 1010 610" t={t - 8} dur={9} width={7} />
      <DrawOn d="M 790 610 Q 900 660 1010 610" t={t - 14} dur={8} width={7} />
      <SchLabel x={900} y={720} t={t - 24} text="THE OXYGEN WAS NEVER THE ALARM" size={30} color={SCH.dim} />
      {/* the gauge that stays flat on zero, long after everyone else's would be screaming */}
      <Gauge x={1300} y={330} w={460} p={0.02 + 0.015 * Math.sin(t / 3.3)} label="THE URGE" danger={0.75} />
      <SchLabel x={1530} y={430} t={t - 14} text="EVERYONE ELSE'S, RISING" size={26} color={SCH.dim} />
      {/* the bell: drawn, trying, and crossed out on "ring" */}
      <g transform="translate(1360 620) scale(1.45)">
        <DrawOn d="M -60 -40 Q 0 -110 60 -40 L 60 30 L -60 30 Z" t={t - 30} dur={12} width={6} />
        <DrawOn d="M 0 30 L 0 52" t={t - 40} dur={5} width={6} />
        <circle cx={0} cy={58} r={8} fill={SCH.line} opacity={t > 40 ? 1 : 0} />
        <DrawOn d="M -84 -70 L 84 66" t={t - 192} dur={7} width={10} color={RED} />
        <DrawOn d="M 84 -70 L -84 66" t={t - 198} dur={7} width={10} color={RED} />
        <SchLabel x={0} y={128} t={t - 204} text="YOURS DOESN'T RING" size={26} color={RED} />
      </g>
    </g>
  );
};

// ---------- S13: schematic: the lungs in line drawing; the CO2 streams out and piles up; the counter rolls ----------
const LUNG_L = 'M 918 502 C 848 524 798 604 810 684 C 820 752 880 782 930 760 C 962 744 960 700 950 640 C 944 588 934 528 918 502 Z';
const LUNG_R = 'M 1002 502 C 1072 524 1122 604 1110 684 C 1100 752 1040 782 990 760 C 958 744 960 700 970 640 C 976 588 986 528 1002 502 Z';
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const dots = Array.from({ length: 10 }).map((_, i) => ({ x: 856 + rnd(5, i) * 210, y: 560 + rnd(6, i) * 150, q: rnd(7, i) }));
  const push = kf(t, [[0, 1], [len, 1.05]]);
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <Schematic t={t} id="nbrsch13" />
      <SchLabel x={430} y={140} t={t - 4} text="NO BREATH, NO EXHALE" size={44} />
      {/* the windpipe and the two lobes draw on */}
      <DrawOn d="M 960 296 L 960 448" t={t - 4} dur={7} width={7} />
      <DrawOn d="M 960 448 C 936 478 918 488 918 502" t={t - 9} dur={6} width={6} />
      <DrawOn d="M 960 448 C 984 478 1002 488 1002 502" t={t - 9} dur={6} width={6} />
      <DrawOn d={LUNG_L} t={t - 6} dur={15} width={7} />
      <DrawOn d={LUNG_R} t={t - 10} dur={15} width={7} />
      <DrawOn d="M 880 560 C 902 588 902 640 886 676" t={t - 18} dur={7} width={4} color={SCH.dim} />
      <DrawOn d="M 1040 560 C 1018 588 1018 640 1034 676" t={t - 20} dur={7} width={4} color={SCH.dim} />
      {/* the CO2: made anyway, streaming out, piling up with nowhere to go */}
      {dots.map((d, i) => {
        const q = clamp((t - 30 - i * 5) / 34);
        const cx = d.x + q * (500 + 90 * d.q);
        const cy = d.y + q * (120 + 60 * d.q) + Math.sin(t / 9 + i * 2) * 6 * (1 - q);
        return <circle key={`d${i}`} cx={cx} cy={cy} r={11} fill={GOLD} opacity={0.35 + 0.6 * q} />;
      })}
      <Arrow x0={1130} y0={640} x1={1420} y1={700} t={t - 22} bend={-0.16} color={SCH.dim} />
      <circle cx={1490} cy={760} r={64} fill="#B8862E" opacity={0.5} />
      <circle cx={1520} cy={726} r={44} fill={GOLD} opacity={0.75} />
      <circle cx={1462} cy={722} r={30} fill="#FFE4AE" opacity={0.8} />
      <SchLabel x={1490} y={880} t={t - 34} text="NOWHERE FOR IT TO GO" size={34} color={SCH.live} />
      <CountUp x={430} y={430} t={t - 10} to={1000} dur={104} size={112} suffix=" G" />
      <SchLabel x={430} y={540} t={t - 20} text="OF CARBON DIOXIDE, STILL MADE, EVERY DAY" size={27} color={SCH.dim} />
    </g>
  );
};

// ---------- S14: macro insert, theory one: the skin — the dots rise, bounce off, one in a hundred slips through ----------
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1.06], [len, 1.0]], easeOut);
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <g filter="url(#blur16)">
        <g transform="translate(-900 -700) scale(2)">
          <Pool t={t} id="pool14" />
          <rect x={-400} y={-400} width={2720} height={1880} fill="#04141E" opacity={0.3} />
        </g>
      </g>
      {/* the mitten, huge: the would-be lung — sleeve from off-frame so it can only read as a hand */}
      <g transform="translate(1000 640) rotate(-6)">
        <path d="M -110 620 L 130 620 L 70 170 L -90 175 Z" fill="#2B2F3A" stroke="#15181F" strokeWidth={9} />
        <rect x={-108} y={140} width={196} height={54} rx={20} fill="#E4E0D6" stroke="#15181F" strokeWidth={8} />
        <ellipse cx={20} cy={-10} rx={250} ry={195} fill="#F2EFE8" stroke="#15181F" strokeWidth={9} />
        <g transform="rotate(-34 -175 -125)">
          <ellipse cx={-175} cy={-185} rx={78} ry={118} fill="#F2EFE8" stroke="#15181F" strokeWidth={9} />
          <ellipse cx={-175} cy={-140} rx={60} ry={80} fill="#F2EFE8" />
        </g>
        <path d="M -170 -70 Q 10 -120 200 -60" stroke="#15181F" strokeWidth={5} fill="none" opacity={0.2} />
        <path d="M -185 30 Q 5 -20 205 45" stroke="#15181F" strokeWidth={5} fill="none" opacity={0.2} />
        <path d="M -150 125 Q 10 75 180 135" stroke="#15181F" strokeWidth={5} fill="none" opacity={0.2} />
        {/* pores: three small slits scattered on the back of the hand */}
        <ellipse cx={-45} cy={15} rx={14} ry={7} fill="#2A2E36" transform="rotate(-12 -45 15)" />
        <ellipse cx={95} cy={-85} rx={13} ry={6} fill="#2A2E36" transform="rotate(28 95 -85)" />
        <ellipse cx={35} cy={115} rx={12} ry={6} fill="#2A2E36" transform="rotate(8 35 115)" />
      </g>
      {/* the CO2 arriving from below: most of it bounces off */}
      {Array.from({ length: 9 }).map((_, i) => {
        const q = clamp((t - 8 - i * 11) / 40);
        const px = 500 + rnd(9, i) * 900 + Math.sin(q * 7 + i) * 26;
        const py = 1150 - q * 640;
        const bounced = q > 0.78 ? (q - 0.78) / 0.22 : 0;
        const yy = py - bounced * 190 * (0.6 + rnd(10, i) * 0.6);
        const op = q > 0.78 ? 0.9 * (1 - bounced * 0.7) : 0.55 + 0.35 * q;
        return <circle key={`cd${i}`} cx={px} cy={yy} r={13} fill={GOLD} opacity={op} />;
      })}
      {/* the one dot in a hundred that finds a pore and slips through */}
      {(() => {
        const q = clamp((t - 96) / 34);
        if (q <= 0) return null;
        const cx = 955 - q * 22;
        const cy = 655 - q * 225;
        return <circle cx={cx} cy={cy} r={13} fill={GOLD} opacity={1 - q * 0.55} />;
      })()}
      {t > 112 ? <FloatLabel x={880} y={210} t={t - 112} text="1%" size={110} /> : null}
      <Dust t={t} seed={91} x0={200} y0={150} w={1500} h={700} n={10} o={0.2} />
    </g>
  );
};

// ---------- S15: insert, low angle: the frog on its branch, breathing through its skin; the mitten at the edge ----------
export const S15: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(880, kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 1.35], [len, 1.42]]))}>
      <rect x={-400} y={-400} width={2720} height={1880} fill="#0D1B14" />
      <Glow x={620} y={180} r={520} kind="cool" o={0.3} />
      {/* the branch */}
      <path d="M 300 720 Q 700 640 1080 668 Q 1400 690 1700 640" stroke="#3A2C22" strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d="M 300 720 Q 700 640 1080 668" stroke="#4A3828" strokeWidth={12} fill="none" opacity={0.6} />
      <Frog x={880} y={640} s={1.5} f={t} />
      {/* Pip's mitten leans in at the edge of frame, level with the frog */}
      <g transform="translate(1560 900) rotate(160)">
        <path d="M -130 110 C -165 30 -150 -90 -70 -115 C 15 -140 110 -110 130 -30 C 145 30 130 90 100 110 Z" fill="#F2EFE8" stroke="#15181F" strokeWidth={8} />
      </g>
      <Bokeh seed={12} x0={200} y0={150} w={500} h={300} t={t} o={0.14} />
      <Foreground blur={10}>
        <path d="M -60 1080 L 160 760 L 400 1080 Z" fill="#06120C" />
      </Foreground>
    </g>
  );
};

// ---------- S16: schematic, theory two: the blood — the buffer tries, then the pH slides into the red ----------
export const S16: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1], [len, 1.05]]);
  const acid = clamp((t - 70) / 60);
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <Schematic t={t} id="nbrsch16" />
      <SchLabel x={660} y={120} t={t - 4} text="THEORY TWO: THE BLOOD HANDLES IT" size={38} />
      {/* a vessel across the frame */}
      <DrawOn d="M 260 430 C 560 360 1360 360 1660 430" t={t - 4} dur={12} width={7} />
      <DrawOn d="M 260 610 C 560 680 1360 680 1660 610" t={t - 6} dur={12} width={7} />
      {/* the CO2 dissolving in: dots drift in from the left, then swirl as fizz */}
      {Array.from({ length: 12 }).map((_, i) => {
        const q = clamp((t - 16 - i * 6) / 46);
        const cx = 300 + q * (1160 + rnd(15, i) * 160);
        const cy = 520 + Math.sin(q * 9 + i * 1.9) * (54 - 20 * q);
        return <circle key={`vd${i}`} cx={cx} cy={cy} r={11} fill={GOLD} opacity={0.4 + 0.5 * q} />;
      })}
      {/* after the buffer gives up: it's soda — bubbles rise off the acid */}
      {t > 96 ? Array.from({ length: 7 }).map((_, i) => {
        const q = ((t - 96 - i * 9) % 62) / 62;
        return <circle key={`bb${i}`} cx={760 + i * 130} cy={520 - q * 260} r={7 + q * 10} fill="none" stroke="#E8F2FF" strokeWidth={3.5} opacity={0.5 * (1 - q)} />;
      }) : null}
      <SchLabel x={960} y={250} t={t - 30} text="THE BUFFER TRIES FIRST" size={30} color={SCH.dim} />
      {t > 130 ? <SchLabel x={960} y={310} t={t - 130} text="THEN IT'S SODA. ACID." size={38} color={RED} /> : null}
      <Gauge x={430} y={760} w={520} p={kf(t, [[20, 0.4], [len, 0.93]])} label="BLOOD pH" danger={0.78} />
    </g>
  );
};

// ---------- S17: close-up: the quiet costs — a word that never comes; the waveform draws on and is struck ----------
export const S17: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 4.1 * (1 + 0.03 * clamp(t / len));
  const head = { x: 940, y: 640 };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw: 0.12, look: 0.05, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 }, ...faceAt(t, [[0, 'worried'], [40, 'neutral']]), blink: t > 30 && t < 33 ? 1 : 0 };
  return (
    <g>
      <g filter="url(#blur16)">
        <g transform="translate(-560 -560) scale(2)">
          <Rooftop t={t + 250} sunX={1100} sunY={620} red={0.3 * clamp(t / 16)} low={200} cityLit={1.4} />
        </g>
      </g>
      <rect x={0} y={0} width={1920} height={1080} fill="#160A12" opacity={0.28} />
      <Glow x={1520} y={190} r={620} o={0.35 + 0.2 * clamp(t / len)} />
      <Hero look={PIP} pose={pose} rimId={t > 12 ? 'rimRed' : 'rimR'} shadow={0} />
      {/* the waveform of a word, drawn, then struck: no airflow, no voicing */}
      <g transform="translate(1250 830)">
        <DrawOn d="M 0 0 Q 30 -44 60 0 Q 90 44 120 0 Q 150 -30 180 0" t={t - 16} dur={14} width={7} color={SCH.dim} />
        <DrawOn d="M -24 -52 L 204 52" t={t - 62} dur={8} width={10} color={RED} />
      </g>
      {/* the dust near his lips does not move */}
      {[[700, 760], [760, 820], [680, 860], [820, 780], [740, 900]].map(([x, y], i) => (
        <circle key={`sp${i}`} cx={x} cy={y} r={4} fill="#E8F2FF" opacity={0.3} />
      ))}
    </g>
  );
};

// ---------- S18: wide, the park at dusk: the tree by the streetlamp drinks his kilo ----------
export const S18: React.FC<ShotProps> = ({ t, len }) => {
  const canopyLit = 0.5 + 0.5 * clamp((t - 14) / 40);
  const pose = poseAt(t, [
    { f: 0, p: { x: 560, y: 852 - LEG_LEN * 0.9, scale: 0.9, yaw: 0.3, facing: 1, look: 0.5, armL: { a: 34, b: -30 }, armR: { a: 30, b: -26 } } },
    { f: 40, p: { headTilt: 3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 930]]), 540, kf(t, [[0, 1.05], [len, 1.12]]))}>
      <rect x={-400} y={-400} width={2720} height={1880} fill="#111823" />
      {/* dusk sky over the park, fading down into the dark */}
      <defs>
        <linearGradient id="nbrsky18" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A2E44" />
          <stop offset="0.75" stopColor="#1C2130" />
          <stop offset="1" stopColor="#111823" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2720} height={800} fill="url(#nbrsky18)" />
      <rect x={-400} y={200} width={2720} height={70} fill="#46394E" opacity={0.35} />
      {/* the ground */}
      <rect x={-400} y={860} width={2720} height={620} fill="#1B2418" />
      <ellipse cx={560} cy={864} rx={110} ry={18} fill="#0C140A" opacity={0.6} />
      {/* the streetlamp: the scene's warm practical */}
      <g>
        <rect x={498} y={380} width={14} height={480} fill="#15181F" />
        <path d="M 505 384 Q 560 350 620 384" stroke="#15181F" strokeWidth={12} fill="none" />
        <ellipse cx={626} cy={386} rx={22} ry={12} fill="#FFE9B8" />
        <Glow x={626} y={400} r={420} kind="warm" o={0.55} />
      </g>
      {/* the tree: the only thing here that wants what he's made of */}
      <g>
        <path d="M 1290 866 C 1280 700 1240 640 1260 560 M 1310 866 C 1330 690 1360 660 1350 570" stroke="#2E2218" strokeWidth={30} fill="none" strokeLinecap="round" />
        <circle cx={1300} cy={470} r={190} fill={`rgb(${46 + 16 * canopyLit},${74 + 22 * canopyLit},${50})`} />
        <circle cx={1140} cy={540} r={120} fill={`rgb(${42 + 16 * canopyLit},${68 + 22 * canopyLit},${46})`} />
        <circle cx={1460} cy={545} r={130} fill={`rgb(${44 + 16 * canopyLit},${71 + 22 * canopyLit},${48})`} />
        <Glow x={1300} y={490} r={340} kind="cool" o={0.2 + 0.25 * canopyLit} />
      </g>
      {/* the kilo, on its way across the grass */}
      {Array.from({ length: 12 }).map((_, i) => {
        const q = clamp((t - 10 - i * 6) / 52);
        const cx = 640 + q * (620 + 40 * (i % 3));
        const cy = 700 - Math.sin(q * Math.PI) * 190 - i * 6;
        return <circle key={`td${i}`} cx={cx} cy={cy} r={10} fill={GOLD} opacity={0.3 + 0.55 * q} />;
      })}
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <Bokeh seed={19} x0={200} y0={300} w={500} h={300} t={t} o={0.12} />
      <Foreground blur={10}>
        <path d="M 1660 1080 L 1800 640 L 2040 1080 Z" fill="#0A0E14" />
      </Foreground>
    </g>
  );
};

// ---------- S19: wide, low angle: the sky burns red; Pip stands small against it; nothing leaves him, ever ----------
export const S19: React.FC<ShotProps> = ({ t, len }) => {
  const red = 0.12 + 0.28 * easeOut(clamp((t - 6) / 30));
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 905 - LEG_LEN * 1.06, scale: 1.06, yaw: -0.12, look: 0.55, armL: { a: 20, b: -8 }, armR: { a: 20, b: -8 } } },
    { f: 24, p: { headTilt: 4, look: 0.35 } },
    { f: 48, p: { look: -0.1, headTilt: -2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 945]]), kf(t, [[0, 520], [len, 500]]), kf(t, [[0, 1.0], [len, 1.14]]))}>
      <Rooftop t={t + 300} sunX={1010} sunY={kf(t, [[0, 646], [len, 588]])} red={red} low={40} cityLit={1.4} />
      <Bokeh seed={8} x0={200} y0={700} w={500} h={300} t={t} o={0.15} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [30, 'neutral']]) }} rimId="rimRed" shadow={0} />
      <Dust t={t} seed={61} x0={600} y0={640} w={800} h={300} n={16} o={0.35} />
    </g>
  );
};

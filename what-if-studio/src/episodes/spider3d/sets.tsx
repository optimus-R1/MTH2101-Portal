import React from 'react';
import { clamp, lerp, rnd } from '../../engine/anim';
import { FONT } from '../../engine/fonts';
import { Art, Plane, RED, CYAN, CREAM, INK, GOLD } from './stage';

// The sets for `spider3d`, built as stacks of planes instead of single drawings. Each set is authored at
// 1080 x 1920 and returns its planes directly: far wall, mid furniture, near silhouette. Planes paint in
// depth order (CSS-3D sorts them), so shots can drop the actor at z=0 between them and the parallax does
// the rest. Light is a property of the set: the moon through the bedroom window, the sunrise over the
// street, the dusk that finds a house wrapped in webs. Original art only: no famous emblems, no trade dress.

export const WOOD = '#6B4322';
export const WOOD2 = '#4E3018';
export const WEB = '#EFE7F2';
export const WEB_D = '#C9BED6';

/** A soft radial glow, used for screens, lamps and the sun. */
export const Glow: React.FC<{ id: string; cx: number; cy: number; r: number; color: string; o?: number }> = ({ id, cx, cy, r, color, o = 0.85 }) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={o} />
        <stop offset="55%" stopColor={color} stopOpacity={o * 0.35} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
  </>
);

/** Scatter of tiny stars, fixed per seed. */
const StarField: React.FC<{ seed: number; y0: number; y1: number; n?: number; o?: number; t?: number }> = ({ seed, y0, y1, n = 46, o = 0.8, t = 0 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const x = 40 + rnd(seed, i) * 1000;
      const y = y0 + rnd(seed + 1, i) * (y1 - y0);
      const tw = 0.5 + 0.5 * Math.abs(Math.sin(t / 18 + i));
      return <circle key={i} cx={x} cy={y} r={1.2 + rnd(seed + 2, i) * 2.2} fill="#FFF6E2" opacity={o * tw * (0.35 + rnd(seed + 3, i) * 0.65)} />;
    })}
  </>
);

/** Floating dust motes / chalk flecks / dawn pollen. */
export const Motes: React.FC<{ t: number; seed?: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; color?: string; o?: number }> = ({ t, seed = 5, n = 14, x0 = 60, x1 = 1020, y0 = 300, y1 = 1500, color = '#FFF3D6', o = 0.5 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 + rnd(seed, i) * (x1 - x0) + Math.sin(t / 21 + i * 2.1) * 26;
      const y = y0 + rnd(seed + 1, i) * (y1 - y0) + Math.cos(t / 17 + i) * 20;
      return <circle key={i} cx={x} cy={y} r={2 + rnd(seed + 2, i) * 3.4} fill={color} opacity={o * (0.3 + 0.7 * Math.abs(Math.sin(t / 23 + i * 1.7)))} />;
    })}
  </>
);

/** One radial web patch: spokes + slack rings, our own design. */
export const WebPatch: React.FC<{ cx: number; cy: number; r: number; seed?: number; o?: number; spokes?: number; color?: string }> = ({ cx, cy, r, seed = 3, o = 1, spokes = 9, color = WEB }) => (
  <g opacity={o}>
    {Array.from({ length: spokes }).map((_, i) => {
      const a = (i / spokes) * Math.PI * 2 + rnd(seed, i) * 0.22;
      return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r * 0.86} stroke={color} strokeWidth={2.6} opacity={0.85} />;
    })}
    {Array.from({ length: 4 }).map((_, k) => {
      const rr = r * (0.3 + k * 0.23);
      const pts = Array.from({ length: spokes }).map((_, i) => {
        const a = (i / spokes) * Math.PI * 2;
        const sag = 0.94 + rnd(seed + 10 + k, i) * 0.1;
        return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr * sag}`;
      });
      return <polygon key={`r${k}`} points={pts.join(' ')} fill="none" stroke={color} strokeWidth={2.2} opacity={0.7} />;
    })}
  </g>
);

/** A single sagging strand between two points. */
export const strand = (x1: number, y1: number, x2: number, y2: number, sag = 30, w = 2.6, o = 0.9, color = WEB) => (
  <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`} stroke={color} strokeWidth={w} fill="none" opacity={o} strokeLinecap="round" />
);

/** The friendly thread-spider mascot: our own smiling spider, hanging from a strand of silk. */
export const ThreadSpider: React.FC<{ x: number; y: number; s?: number; t?: number; thread?: number; nap?: boolean; o?: number }> = ({ x, y, s = 1, t = 0, thread = 1, nap = false, o = 1 }) => {
  const sway = Math.sin(t / 13) * 5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${s})`} opacity={o}>
      {thread > 0 ? <line x1={0} y1={-190 * thread} x2={0} y2={-24} stroke={WEB} strokeWidth={2.4} opacity={0.85} /> : null}
      {/* legs: three bendy pairs */}
      {[-1, 1].map((sd) =>
        [0, 1, 2].map((k) => (
          <path
            key={`${sd}${k}`}
            d={`M ${sd * 12} ${-4 + k * 12} Q ${sd * (30 + k * 6)} ${2 + k * 10} ${sd * (34 + k * 9)} ${-8 + k * 12 + (nap ? 6 : Math.sin(t / 9 + k + sd) * 3)}`}
            stroke="#1A1426"
            strokeWidth={4.4}
            fill="none"
            strokeLinecap="round"
          />
        )),
      )}
      {/* the body: a plump teardrop with a cream belly */}
      <ellipse cx={0} cy={8} rx={20} ry={26} fill="#20162E" stroke="#120D1C" strokeWidth={3.4} />
      <ellipse cx={0} cy={15} rx={11} ry={13} fill="#F2B33D" opacity={0.85} />
      <circle cx={0} cy={-18} r={15} fill="#20162E" stroke="#120D1C" strokeWidth={3.4} />
      {nap ? (
        <>
          <path d="M -8 -20 Q -4 -16 0 -20 M 4 -20 Q 8 -16 12 -20" stroke="#F6EFE3" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d="M -3 -12 Q 0 -9.5 3 -12" stroke="#F6EFE3" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-6} cy={-20} r={4.6} fill="#FFFFFF" />
          <circle cx={6} cy={-20} r={4.6} fill="#FFFFFF" />
          <circle cx={-5.4} cy={-19.2} r={2} fill="#120D1C" />
          <circle cx={6.6} cy={-19.2} r={2} fill="#120D1C" />
          <path d="M -4 -11 Q 0 -8 4 -11" stroke="#F6EFE3" strokeWidth={2} fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

/** A cartoon cat, sitting. mad = yowling, happy = purring with shut eyes. */
export const Cat: React.FC<{ x: number; y: number; s?: number; mad?: number; happy?: number; t?: number }> = ({ x, y, s = 1, mad = 0, happy = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={58} ry={9} fill="#000" opacity={0.18} />
    {/* tail */}
    <path d={`M 34 -10 Q 66 ${-14 + Math.sin(t / 7) * 6} 58 ${-52 + Math.sin(t / 7) * 8}`} stroke="#3A3230" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d={`M 34 -10 Q 66 ${-14 + Math.sin(t / 7) * 6} 58 ${-52 + Math.sin(t / 7) * 8}`} stroke="#4A403C" strokeWidth={6} fill="none" strokeLinecap="round" />
    {/* body + head */}
    <ellipse cx={0} cy={-22} rx={42} ry={26} fill="#4A403C" stroke="#241E1C" strokeWidth={4} />
    <ellipse cx={0} cy={-14} rx={24} ry={14} fill="#5C514C" />
    <g>
      <circle cx={0} cy={-58} r={27} fill="#4A403C" stroke="#241E1C" strokeWidth={4} />
      <path d="M -24 -74 L -18 -96 L -4 -80 Z" fill="#4A403C" stroke="#241E1C" strokeWidth={4} />
      <path d="M 24 -74 L 18 -96 L 4 -80 Z" fill="#4A403C" stroke="#241E1C" strokeWidth={4} />
      <path d="M -21 -78 L -17 -89 L -9 -79 Z" fill="#E8A0A8" />
      <path d="M 21 -78 L 17 -89 L 9 -79 Z" fill="#E8A0A8" />
      {happy > 0.5 ? (
        <>
          <path d="M -14 -58 Q -9 -63 -4 -58 M 4 -58 Q 9 -63 14 -58" stroke="#241E1C" strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <path d="M -6 -47 Q 0 -42 6 -47" stroke="#241E1C" strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-10} cy={-60} r={4} fill={mad > 0.5 ? '#F2B33D' : '#241E1C'} />
          <circle cx={10} cy={-60} r={4} fill={mad > 0.5 ? '#F2B33D' : '#241E1C'} />
          <path d="M -5 -48 L 0 -44 L 5 -48" stroke="#241E1C" strokeWidth={3} fill="none" strokeLinecap="round" />
          {mad > 0.5 ? <ellipse cx={0} cy={-42} rx={7} ry={5 + Math.sin(t * 1.4) * 2} fill="#B8544A" /> : null}
        </>
      )}
      <path d="M -3 -55 L -1 -52 M 3 -55 L 1 -52" stroke="#241E1C" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  </g>
);

/** The dog, wrapped like a burrito in web. happy about it. */
export const Dog: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={96} ry={13} fill="#000" opacity={0.2} />
    {/* the roll */}
    <rect x={-84} y={-64} width={168} height={70} rx={34} fill={WEB} stroke={WEB_D} strokeWidth={4} />
    {/* the wrap bands */}
    {[-58, -30, -2, 26].map((dx, i) => (
      <path key={i} d={`M ${dx} -64 Q ${dx + 14} -29 ${dx} 6`} stroke={WEB_D} strokeWidth={5} fill="none" opacity={0.9} />
    ))}
    {/* the head poking out one end */}
    <g transform={`translate(${-78 - 20} ${-34})`}>
      <circle cx={0} cy={0} r={30} fill="#B98A5C" stroke="#241E1C" strokeWidth={4.4} />
      <path d="M -22 -22 L -30 -44 L -10 -32 Z" fill="#B98A5C" stroke="#241E1C" strokeWidth={4} />
      <path d="M 22 -22 L 30 -44 L 10 -32 Z" fill="#B98A5C" stroke="#241E1C" strokeWidth={4} />
      <circle cx={-10} cy={-4} r={4.4} fill="#241E1C" />
      <circle cx={10} cy={-4} r={4.4} fill="#241E1C" />
      <ellipse cx={0} cy={8} rx={8} ry={6} fill="#241E1C" />
      <path d="M -8 14 Q 0 20 8 14" stroke="#241E1C" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M 2 16 Q 4 24 0 27" stroke="#D9736A" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
    {/* the tail tip, wagging out the other end */}
    <path d={`M 82 -32 Q ${104 + Math.sin(t / 5) * 8} ${-40 + Math.sin(t / 5) * 6} ${96 + Math.sin(t / 5) * 10} ${-58 + Math.abs(Math.sin(t / 5)) * 8}`} stroke={WEB_D} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

// ================================================================== the night bedroom

/** The bedroom at night: wall + moon window far, bed + lamp mid, furniture near. `ceil` lights the ceiling
 *  band for the upside-down walk; the thread-spider idles by the window. */
export const NightBed: React.FC<{ t: number; moon?: number; dawn?: number; ceil?: number }> = ({ t, moon = 1, dawn = 0, ceil = 0 }) => (
  <>
    <Plane z={-1000} w={1500} h={2300} fit blur={5} fog="#080714" fogO={0.16}>
      <Art w={1500} h={2300}>
        <defs>
          <linearGradient id="nbWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241B3E" />
            <stop offset="60%" stopColor={dawn > 0.4 ? '#3A2A48' : '#181330'} />
            <stop offset="100%" stopColor="#0B0918" />
          </linearGradient>
          <linearGradient id="nbSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171436" />
            <stop offset="70%" stopColor="#2B2350" />
            <stop offset="100%" stopColor="#3B2E5C" />
          </linearGradient>
        </defs>
        <rect x={-200} y={-200} width={1900} height={2700} fill="url(#nbWall)" />
        {/* the window: night outside, the moon, stars */}
        <rect x={618} y={268} width={330} height={470} rx={10} fill="url(#nbSky)" />
        {moon > 0 ? <Glow id="nbMoonG" cx={796} cy={384} r={150} color="#D9E4FF" o={0.5 * moon} /> : null}
        {moon > 0 ? <circle cx={796} cy={384} r={44} fill="#F4F1E2" opacity={0.95 * moon} /> : null}
        {moon > 0 ? <circle cx={812} cy={368} r={40} fill="#2B2350" opacity={0.55 * moon} /> : null}
        <StarField seed={7} y0={290} y1={700} n={38} t={t} />
        <rect x={618} y={268} width={330} height={470} rx={10} fill="none" stroke="#0A0814" strokeWidth={16} />
        <rect x={775} y={268} width={16} height={470} fill="#0A0814" />
        <rect x={618} y={492} width={330} height={16} fill="#0A0814" />
        {/* an original poster: a spiral of thread, not a logo */}
        <rect x={196} y={330} width={210} height={280} rx={6} fill="#232043" stroke="#0A0814" strokeWidth={8} />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M ${301 - 70 + k * 22} 400 Q 301 470 ${301 + 70 - k * 22} 500 Q ${301 - 40} ${560 - k * 30} 301 ${580 - k * 34}`} stroke="#5BE8FF" strokeWidth={6 - k} fill="none" opacity={0.6} strokeLinecap="round" />
        ))}
        <circle cx={356} cy={384} r={16} fill={GOLD} opacity={0.8} />
        {/* the desk line far enough to haze */}
        <rect x={-200} y={1130} width={1900} height={16} fill="#0A0814" opacity={0.7} />
      </Art>
    </Plane>

    {ceil > 0 ? (
      <Plane z={-80} y={-1090} w={1500} h={880} blur={1.2}>
        <Art w={1500} h={880}>
          {/* the ceiling underside, seen from below: boards receding up, warm lamp light at the edge */}
          <rect x={-300} y={0} width={2100} height={880} fill="#171226" />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={-300} y={i * 118} width={2100} height={10} fill="#0C0A18" opacity={0.8} />
          ))}
          <rect x={-300} y={790} width={2100} height={90} fill="#0A0814" opacity={0.9} />
          <rect x={-300} y={760} width={2100} height={34} fill="#2E2340" opacity={0.5 * ceil} />
        </Art>
      </Plane>
    ) : null}

    <Plane z={-340} w={1300} h={2100} blur={2.2}>
      <Art w={1300} h={2100}>
        <defs>
          <linearGradient id="nbDuvet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A3A6E" />
            <stop offset="100%" stopColor="#2C2246" />
          </linearGradient>
        </defs>
        {/* the bed */}
        <rect x={120} y={900} width={840} height={250} rx={26} fill="#2A2140" stroke="#0A0814" strokeWidth={10} />
        <rect x={96} y={1090} width={890} height={330} rx={34} fill="url(#nbDuvet)" stroke="#0A0814" strokeWidth={10} />
        <rect x={120} y={1060} width={820} height={90} rx={30} fill="#F1E7D6" opacity={0.92} stroke="#0A0814" strokeWidth={8} />
        <path d="M 240 1120 L 240 1400 M 420 1104 L 420 1408 M 620 1104 L 620 1408" stroke="#0A0814" strokeWidth={6} opacity={0.28} />
        {/* side table + the alarm clock, red digits */}
        <rect x={880} y={1120} width={200} height={30} rx={8} fill={WOOD} stroke="#0A0814" strokeWidth={8} />
        <rect x={900} y={1150} width={22} height={190} fill={WOOD2} />
        <rect x={1040} y={1150} width={22} height={190} fill={WOOD2} />
        <rect x={912} y={1052} width={140} height={70} rx={14} fill="#0D1020" stroke="#05060C" strokeWidth={6} />
        <text x={982} y={1098} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={RED} letterSpacing={1}>
          06:00
        </text>
        {/* the rug */}
        <ellipse cx={560} cy={1560} rx={470} ry={90} fill="#1B1630" opacity={0.9} />
        {/* the lamp hanging from the ceiling, warm */}
        <rect x={240} y={0} width={8} height={96} fill="#0A0814" />
        <path d="M 196 96 L 292 96 L 262 148 L 226 148 Z" fill="#241E3A" stroke="#0A0814" strokeWidth={5} />
        <circle cx={244} cy={158} r={14} fill="#FFE9C0" />
        <Glow id="nbLampG" cx={244} cy={170} r={190} color="#FFD79A" o={0.34} />
      </Art>
    </Plane>

    <Plane z={-120}>
      <Art>
        {/* the desk with a chair, at the wall */}
        <rect x={640} y={1140} width={330} height={22} rx={6} fill={WOOD} stroke="#0A0814" strokeWidth={7} />
        <rect x={660} y={1162} width={20} height={200} fill={WOOD2} />
        <rect x={930} y={1162} width={20} height={200} fill={WOOD2} />
        {/* a stack of comic-style books (plain spines) */}
        <rect x={700} y={1096} width={150} height={18} rx={4} fill="#3E3268" />
        <rect x={708} y={1078} width={134} height={18} rx={4} fill="#2C4A6E" />
        <rect x={700} y={1060} width={142} height={18} rx={4} fill="#6E3244" />
        {/* curtains framing the window */}
        <path d="M 560 250 C 520 480 540 720 520 880 L 600 880 C 616 640 610 420 626 250 Z" fill="#100C22" opacity={0.9} />
        <path d="M 1000 250 C 1040 480 1020 720 1040 880 L 960 880 C 944 640 950 420 934 250 Z" fill="#100C22" opacity={0.9} />
      </Art>
    </Plane>

    <Plane z={560} w={1500} h={2300} blur={6.5}>
      <Art w={1500} h={2300}>
        {/* the near silhouette: curtain, plant, door edge - all out of focus */}
        <path d="M -60 -40 L 300 -40 L 250 1900 L -60 1900 Z" fill="#0A0814" opacity={0.94} />
        <path d="M 300 -40 C 190 400 250 900 200 1900 L 340 1900 C 380 900 330 380 400 -40 Z" fill="#100C22" opacity={0.85} />
        <path d="M 1250 -30 C 1150 420 1200 980 1120 1930 L 1560 1930 L 1560 -30 Z" fill="#0A0814" opacity={0.92} />
        <path d="M 1040 1650 C 980 1560 900 1600 880 1700 C 960 1680 1000 1760 1030 1840 Z" fill="#08120C" opacity={0.9} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the street (dawn / dusk / night)

/** The home street. `time`: 0 dawn, 1 dusk, 2 night. `wrap` covers the hero's house in webs (and `bow`
 *  ties a big ribbon on it); `bus` slides a departing school bus across the mid plane. */
export const DawnStreet: React.FC<{ t: number; time?: number; wrap?: number; bow?: number; bus?: number; busDir?: number }> = ({ t, time = 0, wrap = 0, bow = 0, bus = 0, busDir = 1 }) => {
  const night = time === 2;
  const dusk = time === 1;
  return (
    <>
      <Plane z={-1300} w={1800} h={2400} fit blur={6.5} fog={night ? '#0B0C1E' : dusk ? '#2A2140' : '#3A3140'} fogO={0.2}>
        <Art w={1800} h={2400}>
          <defs>
            <linearGradient id="dsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={night ? '#0B0C1E' : dusk ? '#2C2350' : '#1E2B52'} />
              <stop offset="52%" stopColor={night ? '#1A1630' : dusk ? '#7A4A6E' : '#6E4E74'} />
              <stop offset="78%" stopColor={night ? '#241A2C' : dusk ? '#E0714F' : '#E8966B'} />
              <stop offset="100%" stopColor={night ? '#2A1E30' : dusk ? '#FFB86B' : '#FFD9A0'} />
            </linearGradient>
          </defs>
          <rect x={-400} y={-300} width={2600} height={2700} fill="url(#dsSky)" />
          {night ? (
            <>
              <StarField seed={44} y0={40} y1={880} n={52} t={t} o={0.66} />
              <Glow id="dsMoonG" cx={1160} cy={430} r={210} color="#D9E4FF" o={0.42} />
              <circle cx={1160} cy={430} r={58} fill="#F4F1E2" />
            </>
          ) : (
            <>
              <Glow id="dsSunG" cx={dusk ? 260 : 700} cy={1030} r={430} color={dusk ? '#FFB86B' : '#FFC178'} o={0.5} />
              <circle cx={dusk ? 260 : 700} cy={1030} r={94} fill={dusk ? '#FFE0A8' : '#FFE9C4'} opacity={0.95} />
            </>
          )}
          {/* far skyline */}
          {Array.from({ length: 24 }).map((_, i) => {
            const x = -300 + i * 116;
            const h = 120 + rnd(51, i) * 300;
            return <rect key={i} x={x} y={1180 - h} width={98 + rnd(52, i) * 24} height={h} fill={night ? '#0E0D20' : '#3A2A4E'} opacity={0.95} />;
          })}
          {Array.from({ length: 110 }).map((_, i) => {
            const x = -290 + rnd(61, i) * 2280;
            const y = 940 + rnd(62, i) * 250;
            return <rect key={i} x={x} y={y} width={7} height={9} fill="#FFD79A" opacity={0.22 + rnd(63, i) * 0.5} />;
          })}
        </Art>
      </Plane>

      <Plane z={-700} w={1600} h={2200} blur={4}>
        <Art w={1600} h={2200}>
          <defs>
            <linearGradient id="dsHouse" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A574" />
              <stop offset="100%" stopColor="#8A6E4C" />
            </linearGradient>
          </defs>
          {/* the row of neighbour houses */}
          {[-460, 160].map((x, i) => (
            <g key={i} opacity={0.92}>
              <rect x={x} y={760} width={300} height={520} fill={night ? '#2A2438' : '#6E5A70'} stroke="#0A0A18" strokeWidth={8} />
              <path d={`M ${x - 24} 760 L ${x + 150} 660 L ${x + 324} 760 Z`} fill={night ? '#1C1828' : '#4E3A50'} stroke="#0A0A18" strokeWidth={8} />
              <rect x={x + 60} y={860} width={70} height={90} rx={6} fill="#FFD79A" opacity={night ? 0.75 : 0.4} stroke="#0A0A18" strokeWidth={6} />
              <rect x={x + 180} y={860} width={70} height={90} rx={6} fill="#FFD79A" opacity={night ? 0.75 : 0.4} stroke="#0A0A18" strokeWidth={6} />
            </g>
          ))}
          {/* the hero's house, centre: bigger, warmer, and wrappable in webs */}
          <g transform={`translate(640 0)`}>
            <rect x={-90} y={640} width={560} height={640} fill="url(#dsHouse)" stroke="#0A0A18" strokeWidth={10} />
            <path d="M -130 640 L 190 480 L 510 640 Z" fill="#7A3E3A" stroke="#0A0A18" strokeWidth={10} />
            <rect x={30} y={740} width={110} height={120} rx={8} fill="#FFD79A" opacity={night ? 0.85 : 0.45} stroke="#0A0A18" strokeWidth={7} />
            <path d="M 85 740 L 85 860" stroke="#0A0A18" strokeWidth={6} />
            <rect x={300} y={740} width={110} height={120} rx={8} fill="#FFD79A" opacity={night ? 0.85 : 0.45} stroke="#0A0A18" strokeWidth={7} />
            <path d="M 355 740 L 355 860" stroke="#0A0A18" strokeWidth={6} />
            <rect x={140} y={980} width={130} height={300} rx={10} fill="#5A3E2E" stroke="#0A0A18" strokeWidth={9} />
            <circle cx={252} cy={1135} r={9} fill="#F2B33D" />
            {wrap > 0 ? (
              <g opacity={clamp(wrap)}>
                <WebPatch cx={190} cy={430} r={210} seed={21} spokes={10} o={0.95} />
                <WebPatch cx={430} cy={880} r={150} seed={22} spokes={8} o={0.9} />
                <WebPatch cx={0} cy={1060} r={160} seed={23} spokes={8} o={0.9} />
                {strand(-120, 480, 540, 380, 60, 4, 0.95)}
                {strand(-120, 380, 540, 500, -50, 3.4, 0.9)}
                {strand(-120, 560, 540, 620, 40, 3, 0.85)}
                {strand(60, 620, 330, 1200, 70, 3.4, 0.95)}
                {strand(340, 640, 60, 1200, -60, 3.4, 0.95)}
                {strand(-90, 1000, 470, 1080, 30, 3, 0.8)}
                {strand(-90, 1100, 470, 1020, -30, 3, 0.8)}
              </g>
            ) : null}
            {bow > 0 ? (
              <g transform="translate(190 500)" opacity={clamp(bow)}>
                <path d="M 0 0 L -110 -64 L -96 22 Z" fill="#C93B30" stroke="#24141C" strokeWidth={6} />
                <path d="M 0 0 L 110 -64 L 96 22 Z" fill="#C93B30" stroke="#24141C" strokeWidth={6} />
                <circle cx={0} cy={0} r={30} fill="#D8342A" stroke="#24141C" strokeWidth={6} />
                <path d="M -8 -34 Q -16 -60 0 -70 M 8 -34 Q 16 -60 0 -70" stroke="#D8342A" strokeWidth={12} fill="none" strokeLinecap="round" />
              </g>
            ) : null}
          </g>
          {/* the sidewalk */}
          <rect x={-300} y={1280} width={2200} height={640} fill={night ? '#131226' : '#3C3350'} />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={-300} y={1340 + i * 90} width={2200} height={4} fill="#0A0A18" opacity={0.25} />
          ))}
        </Art>
      </Plane>

      <Plane z={-260}>
        <Art>
          {/* street furniture at the actor's depth: lamps, a mailbox, and the departing bus */}
          <rect x={120} y={900} width={14} height={470} fill="#141226" />
          <Glow id="dsLamp1" cx={127} cy={880} r={170} color="#FFD79A" o={night ? 0.5 : 0.3} />
          <circle cx={127} cy={880} r={26} fill="#FFE9C0" opacity={night ? 1 : 0.8} />
          <rect x={960} y={980} width={14} height={400} fill="#141226" />
          <circle cx={967} cy={960} r={24} fill="#FFE9C0" opacity={night ? 1 : 0.8} />
          <g transform={`translate(${880 + bus * 60 * busDir} 1120)`} opacity={bus > 0 ? 1 : 0}>
            {/* the school bus, driving off */}
            <rect x={-190} y={-40} width={380} height={160} rx={18} fill="#F2C03D" stroke="#0A0A18" strokeWidth={8} />
            <rect x={-190} y={-96} width={250} height={64} rx={12} fill="#F2C03D" stroke="#0A0A18" strokeWidth={8} />
            <rect x={-160} y={-84} width={60} height={40} rx={4} fill="#BFE9F5" opacity={0.7} />
            <rect x={-84} y={-84} width={60} height={40} rx={4} fill="#BFE9F5" opacity={0.7} />
            <rect x={-8} y={-84} width={60} height={40} rx={4} fill="#BFE9F5" opacity={0.7} />
            <rect x={-80} y={0} width={160} height={40} rx={6} fill="#2A2A38" opacity={0.7} />
            <circle cx={-110} cy={126} r={34} fill="#0C0C18" stroke="#232A3A" strokeWidth={8} />
            <circle cx={110} cy={126} r={34} fill="#0C0C18" stroke="#232A3A" strokeWidth={8} />
          </g>
          {/* the mailbox */}
          <g transform="translate(300 1240)">
            <rect x={-16} y={0} width={32} height={120} fill="#3A3244" stroke="#0A0A18" strokeWidth={6} />
            <path d="M -34 -28 A 34 24 0 0 1 34 -28 L 34 0 L -34 0 Z" fill="#4A6E9E" stroke="#0A0A18" strokeWidth={6} />
          </g>
        </Art>
      </Plane>

      <Plane z={640} w={1700} h={2400} blur={9}>
        <Art w={1700} h={2400}>
          {/* near: power lines and leaves, thrown out of focus */}
          <path d="M -200 240 Q 650 400 1900 180" stroke="#0A0A18" strokeWidth={10} fill="none" opacity={0.8} />
          <path d="M -200 360 Q 700 540 1900 320" stroke="#0A0A18" strokeWidth={8} fill="none" opacity={0.65} />
          <path d="M 1240 1900 C 1140 1780 1060 1720 960 1720 C 1070 1740 1120 1820 1150 1940 Z" fill="#0A140E" opacity={0.9} />
          <path d="M -80 1500 C 20 1400 120 1360 220 1380 C 120 1420 60 1480 20 1560 Z" fill="#0A140E" opacity={0.85} />
        </Art>
      </Plane>
    </>
  );
};

// ================================================================== the flyover (street from above)

/** Looking straight down mid-swing: roofs and roads below, the hero's shadow sliding across. */
export const RoofsDown: React.FC<{ t: number; shadow?: number }> = ({ t, shadow = 0 }) => (
  <>
    <Plane z={-900} w={1600} h={2300} fit blur={5} fog="#2A2338" fogO={0.18}>
      <Art w={1600} h={2300}>
        {/* the streets and yards, far below */}
        <rect x={-300} y={-300} width={2200} height={2900} fill="#3E4A3E" />
        <rect x={-300} y={340} width={2200} height={240} fill="#4E4E5C" />
        <rect x={-300} y={1140} width={2200} height={240} fill="#4E4E5C" />
        <path d="M 540 -300 L 660 -300 L 660 2600 L 540 2600 Z" fill="#4E4E5C" />
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={-280 + i * 210} y={370} width={120} height={180} rx={6} fill={['#7A4E3E', '#5E6E46', '#6E5A70', '#3E5A6E'][i % 4]} opacity={0.9} />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx={30 + rnd(91, i) * 1520} cy={20 + rnd(92, i) * 2200} r={26 + rnd(93, i) * 40} fill="#2E4A2E" opacity={0.85} />
        ))}
      </Art>
    </Plane>

    <Plane z={-420} w={1400} h={2100} blur={2.4}>
      <Art w={1400} h={2100}>
        {/* the roofs themselves: the nearest layer below the lens */}
        {[
          [-80, 40, 420, 300, '#8A4A3E'],
          [420, 80, 380, 260, '#6E5A70'],
          [880, -20, 460, 340, '#7A6E4E'],
          [-60, 560, 460, 300, '#5E6E46'],
          [500, 600, 420, 280, '#8A4A3E'],
          [1000, 620, 360, 260, '#6E5A70'],
          [40, 1080, 400, 280, '#6E4E5E'],
          [560, 1120, 440, 300, '#3E5A6E'],
          [1080, 1060, 380, 300, '#7A6E4E'],
        ].map(([x, y, w, h, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={h as number} rx={14} fill={c as string} stroke="#141220" strokeWidth={9} />
            <rect x={(x as number) + 24} y={(y as number) + 24} width={(w as number) - 48} height={(h as number) - 48} rx={10} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.12} />
            {i % 3 === 0 ? <rect x={(x as number) + (w as number) / 2 - 26} y={(y as number) - 40} width={52} height={48} rx={6} fill="#3A323E" stroke="#141220" strokeWidth={7} /> : null}
          </g>
        ))}
        {/* tiny cars on the cross street */}
        {[
          [590, 420, '#F2C03D'],
          [630, 700, '#3E8C86'],
          [580, 980, '#D8342A'],
        ].map(([x, y, c], i) => (
          <rect key={i} x={(x as number) - 22} y={(y as number) - 34} width={44} height={68} rx={10} fill={c as string} stroke="#141220" strokeWidth={5} opacity={0.9} transform={`translate(${Math.sin(t / 9 + i) * 6} 0)`} />
        ))}
      </Art>
    </Plane>

    <Plane z={-60}>
      <Art>
        {/* the hero's shadow sweeping over the road below */}
        <ellipse cx={280 + shadow * 520} cy={430 + shadow * 90} rx={90} ry={44} fill="#141220" opacity={0.3} transform={`rotate(${-14 + shadow * 10} ${280 + shadow * 520} ${430 + shadow * 90})`} />
      </Art>
    </Plane>

    <Plane z={420} w={1500} h={2200} blur={8}>
      <Art w={1500} h={2200}>
        {/* near cloud wisps streaking past */}
        {Array.from({ length: 6 }).map((_, i) => {
          const y = 120 + i * 320 + Math.sin(t / 15 + i) * 30;
          return <ellipse key={i} cx={300 + ((t * (2.4 + i * 0.5) + i * 260) % 1700) - 300} cy={y} rx={220 + i * 30} ry={34} fill="#FFFFFF" opacity={0.1} />;
        })}
      </Art>
    </Plane>
  </>
);

// ================================================================== the kitchen

/** Breakfast diorama: dawn window far, cabinets mid, the table near. The juice glass lives in the shot. */
export const Kitchen: React.FC<{ t: number; dawn?: number }> = ({ t, dawn = 1 }) => (
  <>
    <Plane z={-880} w={1600} h={2300} fit blur={9} fog="#241A18" fogO={0.2}>
      <Art w={1600} h={2300}>
        <defs>
          <linearGradient id="ktWin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE9C4" />
            <stop offset="60%" stopColor="#FFC178" />
            <stop offset="100%" stopColor="#E8966B" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={2200} height={2600} fill="#2E2028" />
        {/* the window: morning pouring in */}
        <rect x={520} y={220} width={560} height={620} rx={12} fill="url(#ktWin)" opacity={0.92} />
        <rect x={790} y={220} width={20} height={620} fill="#0A0814" />
        <rect x={520} y={510} width={560} height={20} fill="#0A0814" />
        <rect x={520} y={220} width={560} height={620} rx={12} fill="none" stroke="#0A0814" strokeWidth={18} />
        <Glow id="ktWinG" cx={800} cy={560} r={560} color="#FFE9C4" o={0.24 * dawn} />
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx={60 + rnd(101, i) * 1500} cy={160 + rnd(102, i) * 620} r={20 + rnd(103, i) * 60} fill="#FFC55C" opacity={0.12 + rnd(104, i) * 0.14} />
        ))}
        <rect x={-200} y={900} width={2000} height={20} fill="#3A2A22" opacity={0.75} />
      </Art>
    </Plane>

    <Plane z={-420} w={1400} h={2200} blur={3.6}>
      <Art w={1400} h={2200}>
        {/* the counters and cabinets */}
        <rect x={-200} y={620} width={1800} height={640} fill="#3A2A20" />
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={i} x={-160 + i * 350} y={660} width={300} height={200} rx={10} fill="#4A3A2A" stroke="#241A12" strokeWidth={7} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={`h${i}`} x={-40 + i * 350} y={756} width={90} height={10} rx={5} fill="#D8C9A8" opacity={0.7} />
        ))}
        {/* the floor */}
        <rect x={-200} y={1260} width={1800} height={840} fill="#5A4436" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`f${i}`} x={-200} y={1320 + i * 120} width={1800} height={6} fill="#0A0814" opacity={0.2} />
        ))}
      </Art>
    </Plane>

    <Plane z={-80}>
      <Art>
        {/* the table, edge-on: the big warm plane the whole gag sits on */}
        <rect x={-140} y={1240} width={1400} height={40} rx={8} fill="#8A6E4C" />
        <rect x={-140} y={1280} width={1400} height={560} fill="#6E5A40" />
        <rect x={-140} y={1240} width={1400} height={12} fill="#B8996E" opacity={0.7} />
        {/* the cereal box and the plate */}
        <g transform="translate(300 1030)">
          <rect x={-90} y={-130} width={180} height={300} rx={10} fill="#E8966B" stroke="#24141C" strokeWidth={7} />
          <circle cx={0} cy={-40} r={44} fill="#FFF3D6" stroke="#24141C" strokeWidth={5} />
          <path d="M -18 -48 Q 0 -62 18 -48 Q 4 -36 -18 -48 Z" fill="#C93B30" opacity={0.8} />
          <rect x={-58} y={40} width={116} height={16} rx={8} fill="#FFF3D6" opacity={0.8} />
          <rect x={-40} y={70} width={80} height={12} rx={6} fill="#FFF3D6" opacity={0.55} />
        </g>
        <ellipse cx={620} cy={1310} rx={150} ry={34} fill="#EFE7DA" stroke="#C9BBA6" strokeWidth={4} />
        <ellipse cx={620} cy={1304} rx={100} ry={20} fill="#D8C9A8" opacity={0.6} />
      </Art>
    </Plane>

    <Plane z={560} w={1500} h={2300} blur={8}>
      <Art w={1500} h={2300}>
        {/* near: chair backs and a hanging pan, soft */}
        <rect x={-80} y={1440} width={120} height={480} rx={20} fill="#0E0A0C" opacity={0.9} />
        <rect x={1180} y={1420} width={140} height={520} rx={20} fill="#0E0A0C" opacity={0.9} />
        <ellipse cx={1040} cy={190} rx={110} ry={60} fill="#141414" opacity={0.85} />
        <rect x={1020} y={240} width={16} height={150} fill="#141414" opacity={0.85} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the school gate

/** The gate: school facade far, fence and departing bus mid, hedge near. */
export const SchoolGate: React.FC<{ t: number; bus?: number; kids?: number }> = ({ t, bus = 1, kids = 0 }) => (
  <>
    <Plane z={-1100} w={1700} h={2400} fit blur={6} fog="#3A3148" fogO={0.16}>
      <Art w={1700} h={2400}>
        <defs>
          <linearGradient id="sgWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B08A6E" />
            <stop offset="100%" stopColor="#7A5E4A" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2500} height={2700} fill="#8FB6C9" />
        {/* the school building */}
        <rect x={-200} y={620} width={2100} height={760} fill="url(#sgWall)" stroke="#0A0A18" strokeWidth={10} />
        <path d="M -240 620 L 850 440 L 1940 620 Z" fill="#5A4A3E" stroke="#0A0A18" strokeWidth={10} />
        {/* the door and windows */}
        <rect x={760} y={1000} width={180} height={380} rx={8} fill="#4E3A2E" stroke="#0A0A18" strokeWidth={9} />
        <circle cx={795} cy={1180} r={8} fill="#F2B33D" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={140 + i * 260} y={840} width={150} height={130} rx={8} fill="#BFE9F5" opacity={0.55} stroke="#0A0A18" strokeWidth={7} />
        ))}
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={`l${i}`} x={1100 + i * 260} y={840} width={150} height={130} rx={8} fill="#BFE9F5" opacity={0.55} stroke="#0A0A18" strokeWidth={7} />
        ))}
        {/* a round clock over the door */}
        <circle cx={850} cy={760} r={62} fill="#F6EFE3" stroke="#0A0A18" strokeWidth={8} />
        <line x1={850} y1={760} x2={850} y2={718} stroke="#0A0A18" strokeWidth={7} strokeLinecap="round" />
        <line x1={850} y1={760} x2={882} y2={778} stroke="#0A0A18" strokeWidth={7} strokeLinecap="round" />
      </Art>
    </Plane>

    <Plane z={-560} w={1500} h={2200} blur={3}>
      <Art w={1500} h={2200}>
        {/* the fence and the yard */}
        <rect x={-300} y={1180} width={2100} height={720} fill="#5E8C5A" />
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={i} x={-280 + i * 140} y={1120} width={18} height={640} fill="#3E5A3E" opacity={0.9} />
        ))}
        <rect x={-300} y={1150} width={2100} height={16} fill="#3E5A3E" />
        {/* the gate, open */}
        <rect x={440} y={1060} width={14} height={700} fill="#2A2A38" stroke="#0A0A18" strokeWidth={5} />
        <rect x={620} y={1060} width={14} height={700} fill="#2A2A38" stroke="#0A0A18" strokeWidth={5} />
        <path d="M 440 1080 Q 537 1230 634 1080" stroke="#2A2A38" strokeWidth={12} fill="none" />
        <rect x={-300} y={1780} width={2100} height={420} fill="#4E5A6E" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`p${i}`} x={-300} y={1830 + i * 110} width={2100} height={6} fill="#0A0A18" opacity={0.3} />
        ))}
      </Art>
    </Plane>

    <Plane z={-260}>
      <Art>
        {/* the departing bus on the street behind the fence */}
        <g transform={`translate(${bus * -260} 1210)`} opacity={bus > 0 ? 1 : 0}>
          <rect x={-230} y={-60} width={460} height={190} rx={20} fill="#F2C03D" stroke="#0A0A18" strokeWidth={9} />
          <rect x={-230} y={-124} width={300} height={72} rx={14} fill="#F2C03D" stroke="#0A0A18" strokeWidth={9} />
          {Array.from({ length: 4 }).map((_, i) => (
            <rect key={i} x={-196 + i * 76} y={-108} width={54} height={44} rx={4} fill="#BFE9F5" opacity={0.75} />
          ))}
          <circle cx={-140} cy={136} r={38} fill="#0C0C18" stroke="#232A3A" strokeWidth={8} />
          <circle cx={140} cy={136} r={38} fill="#0C0C18" stroke="#232A3A" strokeWidth={8} />
          <ellipse cx={0} cy={176} rx={280} ry={20} fill="#0A0A18" opacity={0.25} />
        </g>
        {/* a couple of kids waiting at the gate */}
        {kids > 0 ? (
          <g opacity={kids}>
            {[
              [350, 1560, '#3E8C86'],
              [720, 1580, '#6E4E5E'],
            ].map(([x, y, c], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(0.66)`}>
                <circle cx={0} cy={-118} r={34} fill={['#E9C29B', '#C98E68'][i]} stroke="#0A0A18" strokeWidth={5} />
                <rect x={-30} y={-84} width={60} height={110} rx={22} fill={c as string} stroke="#0A0A18" strokeWidth={5} />
                <rect x={-22} y={30} width={44} height={64} rx={16} fill="#2A2A3E" stroke="#0A0A18" strokeWidth={4} />
                <rect x={-16} y={-166} width={32} height={44} rx={6} fill="#3A2A20" />
              </g>
            ))}
          </g>
        ) : null}
      </Art>
    </Plane>

    <Plane z={620} w={1600} h={2400} blur={8}>
      <Art w={1600} h={2400}>
        {/* near hedge and a branch, out of focus */}
        <path d="M -200 1780 C 200 1660 700 1720 1100 1640 C 1500 1600 1800 1680 2000 1620 L 2000 2400 L -200 2400 Z" fill="#0A140E" opacity={0.92} />
        <path d="M 1360 400 C 1240 520 1180 660 1160 800 C 1280 700 1340 560 1400 420 Z" fill="#0A140E" opacity={0.85} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the classroom

/** The classroom: board and windows far, desk rows mid, a ceiling band for the crawl. The seated kids are
 *  simple original classmates. `queue` stands a line of them by the door; `ceil` lights the ceiling band. */
export const Classroom: React.FC<{ t: number; ceil?: number; queue?: number; chalk?: number }> = ({ t, ceil = 0, queue = 0, chalk = 0 }) => (
  <>
    <Plane z={-1000} w={1500} h={2300} fit blur={4.5} fog="#2A2438" fogO={0.14}>
      <Art w={1500} h={2300}>
        <rect x={-200} y={-200} width={1900} height={2700} fill="#3A3448" />
        {/* the blackboard with light chalk work */}
        <rect x={130} y={300} width={820} height={470} rx={12} fill="#22392E" stroke="#4A3A2E" strokeWidth={16} />
        {Array.from({ length: 4 }).map((_, r) => (
          <g key={r} opacity={0.75}>
            <line x1={180} y1={380 + r * 96} x2={180 + 70 + rnd(31, r) * 90} y2={380 + r * 96} stroke="#EFE7DA" strokeWidth={5} strokeLinecap="round" />
            <line x1={280 + rnd(32, r) * 80} y1={380 + r * 96} x2={280 + rnd(32, r) * 80} y2={340 + r * 96} stroke="#EFE7DA" strokeWidth={5} strokeLinecap="round" />
            <circle cx={560 + rnd(33, r) * 220} cy={366 + r * 96} r={10 + rnd(34, r) * 8} fill="none" stroke="#EFE7DA" strokeWidth={4} />
          </g>
        ))}
        {/* the chalk tray */}
        <rect x={118} y={770} width={844} height={26} rx={8} fill="#4A3A2E" stroke="#0A0A18" strokeWidth={6} />
        {/* windows on the left wall */}
        {Array.from({ length: 2 }).map((_, i) => (
          <rect key={i} x={-140 + i * 0} y={340 + i * 420} width={220} height={300} rx={10} fill="#FFE9C4" opacity={0.4} stroke="#0A0A18" strokeWidth={12} />
        ))}
        {/* a clock, high right */}
        <circle cx={1120} cy={330} r={54} fill="#F6EFE3" stroke="#0A0A18" strokeWidth={8} />
        <line x1={1120} y1={330} x2={1120} y2={294} stroke="#0A0A18" strokeWidth={6} strokeLinecap="round" />
        <line x1={1120} y1={330} x2={1148} y2={344} stroke="#0A0A18" strokeWidth={6} strokeLinecap="round" />
      </Art>
    </Plane>

    {ceil > 0 ? (
      <Plane z={-60} y={-1090} w={1500} h={880} blur={1.2}>
        <Art w={1500} h={880}>
          {/* the classroom ceiling: panels and a dangling light */}
          <rect x={-300} y={0} width={2100} height={880} fill="#D8CFC2" opacity={0.9} />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={-300} y={i * 140} width={2100} height={8} fill="#B8AE9E" opacity={0.8} />
          ))}
          <rect x={620} y={60} width={280} height={30} rx={6} fill="#8A8072" />
          <rect x={700} y={90} width={120} height={70} rx={8} fill="#F6EFE3" opacity={0.9} stroke="#8A8072" strokeWidth={6} />
          <rect x={-300} y={790} width={2100} height={90} fill="#A89E8E" opacity={0.9} />
          <rect x={-300} y={760} width={2100} height={34} fill="#FFFFFF" opacity={0.25 * ceil} />
        </Art>
      </Plane>
    ) : null}

    <Plane z={-380} w={1400} h={2200} blur={2.6}>
      <Art w={1400} h={2200}>
        {/* the desk rows, seen from behind */}
        {[1560, 1360].map((y, row) =>
          [140, 520, 900].map((x, col) => (
            <g key={`${row}${col}`} transform={`translate(${x} ${y}) scale(${row === 0 ? 1 : 0.9})`}>
              <rect x={-110} y={-90} width={220} height={30} rx={8} fill={WOOD} stroke="#0A0814" strokeWidth={7} />
              <rect x={-90} y={-60} width={18} height={110} fill={WOOD2} />
              <rect x={72} y={-60} width={18} height={110} fill={WOOD2} />
              {/* a seated classmate: head + shoulders over the chair */}
              <circle cx={0} cy={-140} r={34} fill={['#E9C29B', '#C98E68', '#A06B42'][(row + col) % 3]} stroke="#0A0A18" strokeWidth={5} />
              <path d="M -34 -150 Q 0 -196 34 -150 Q 10 -172 0 -172 Q -10 -172 -34 -150 Z" fill={['#241B15', '#17141A', '#2A1C18'][(row + col) % 3]} />
              <rect x={-36} y={-108} width={72} height={70} rx={18} fill={['#3E8C86', '#6E4E5E', '#33415C'][(row * 2 + col) % 3]} stroke="#0A0A18" strokeWidth={5} />
            </g>
          )),
        )}
      </Art>
    </Plane>

    <Plane z={-120}>
      <Art>
        {/* the teacher at the board: back turned, of course */}
        <g transform="translate(560 1080) scale(0.92)">
          <ellipse cx={0} cy={210} rx={140} ry={26} fill="#000" opacity={0.2} />
          <circle cx={0} cy={-96} r={44} fill="#E9C29B" stroke="#0A0A18" strokeWidth={5} />
          <path d="M -44 -104 Q 0 -158 44 -104 Q 22 -132 0 -132 Q -22 -132 -44 -104 Z" fill="#5A3226" />
          <path d="M -30 -128 Q 0 -96 30 -128" stroke="#5A3226" strokeWidth={12} fill="none" />
          <rect x={-58} y={-56} width={116} height={150} rx={26} fill="#8A5A6A" stroke="#0A0A18" strokeWidth={6} />
          <rect x={-24} y={96} width={20} height={116} fill="#3A3448" />
          <rect x={4} y={96} width={20} height={116} fill="#3A3448" />
          {/* the pointing stick raised at the board */}
          <rect x={54} y={-160} width={10} height={130} rx={5} fill={WOOD2} transform="rotate(-24 54 -160)" opacity={0.9 + 0.1 * chalk} />
        </g>
        {/* the queue of kids by the door, sliding forward slowly */}
        {queue > 0 ? (
          <g opacity={queue}>
            {Array.from({ length: 4 }).map((_, i) => {
              const x = 950 + i * 120 + Math.sin(t / 10 + i) * 3;
              return (
                <g key={i} transform={`translate(${x} ${1520 - i * 8}) scale(0.62)`}>
                  <circle cx={0} cy={-130} r={36} fill={['#C98E68', '#E9C29B', '#A06B42', '#D9B48F'][i]} stroke="#0A0A18" strokeWidth={5} />
                  <rect x={-32} y={-96} width={64} height={116} rx={22} fill={['#3E8C86', '#6E4E5E', '#33415C', '#8A5A3A'][i]} stroke="#0A0A18" strokeWidth={5} />
                  <rect x={-24} y={20} width={48} height={70} rx={14} fill="#2A2A3E" stroke="#0A0A18" strokeWidth={4} />
                </g>
              );
            })}
          </g>
        ) : null}
      </Art>
    </Plane>

    <Plane z={560} w={1500} h={2300} blur={7}>
      <Art w={1500} h={2300}>
        {/* near: a coat hook and a door frame, soft */}
        <rect x={-100} y={-40} width={240} height={1960} fill="#241E30" opacity={0.9} />
        <path d="M 1180 300 C 1120 480 1140 700 1100 900 L 1260 900 C 1280 680 1270 460 1320 300 Z" fill="#1C1828" opacity={0.85} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the school hallway

/** Lockers and doors receding into depth; the catch happens in the wide middle of it. */
export const Hallway: React.FC<{ t: number; warn?: number }> = ({ t, warn = 0 }) => (
  <>
    <Plane z={-1000} w={1600} h={2300} fit blur={5} fog="#2A2438" fogO={0.2}>
      <Art w={1600} h={2300}>
        <rect x={-300} y={-300} width={2200} height={2600} fill="#4E4660" />
        {/* the far end of the hall: a window and an exit door */}
        <rect x={560} y={520} width={480} height={560} rx={10} fill="#FFE9C4" opacity={0.4} stroke="#0A0A18" strokeWidth={14} />
        <rect x={640} y={1180} width={320} height={480} rx={10} fill="#3E5A6E" stroke="#0A0A18" strokeWidth={10} />
        <circle cx={800} cy={1420} r={10} fill="#F2B33D" />
        {/* the floor rushing away */}
        <rect x={-300} y={1180} width={2200} height={720} fill="#5A5268" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={-300} y={1240 + i * 110} width={2200} height={6} fill="#0A0A18" opacity={0.22} />
        ))}
      </Art>
    </Plane>

    <Plane z={-520} w={1500} h={2200} blur={2.8}>
      <Art w={1500} h={2200}>
        {/* the locker bank, both sides */}
        {[-520, 1180].map((x, side) => (
          <g key={side}>
            <rect x={x} y={520} width={540} height={1080} fill={side ? '#5E5670' : '#544C66'} stroke="#141220" strokeWidth={10} />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={x + 16} y={540 + i * 178} width={508} height={164} rx={10} fill={side ? '#6A6280' : '#605874'} stroke="#141220" strokeWidth={6} />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={`v${i}`} x={x + 60} y={570 + i * 178} width={8} height={100} rx={4} fill="#2A2838" opacity={0.9} />
            ))}
          </g>
        ))}
        {/* a hallway poster: plain and original */}
        <rect x={430} y={600} width={220} height={300} rx={8} fill="#3E8C86" opacity={0.85} stroke="#141220" strokeWidth={8} />
        <text x={540} y={700} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#F6EFE3" letterSpacing={2}>
          READ
        </text>
        <text x={540} y={750} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#F6EFE3" letterSpacing={2}>
          MORE
        </text>
        <circle cx={540} cy={830} r={40} fill="#F6EFE3" opacity={0.5} />
      </Art>
    </Plane>

    <Plane z={-120}>
      <Art>
        {/* the floor tiles and a janitor sign, mid depth */}
        <rect x={-200} y={1500} width={1480} height={420} fill="#665E78" />
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={i} x={-200} y={1560 + i * 90} width={1480} height={5} fill="#0A0A18" opacity={0.2} />
        ))}
        {warn > 0 ? (
          <g opacity={clamp(warn)} transform={`translate(430 1370) rotate(${-8})`}>
            <rect x={-110} y={-40} width={220} height={80} rx={12} fill="#F2C03D" stroke="#24141C" strokeWidth={7} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FONT.ui} fontSize={34} fill="#24141C" letterSpacing={2}>
              WET FLOOR
            </text>
          </g>
        ) : null}
      </Art>
    </Plane>

    <Plane z={600} w={1600} h={2400} blur={9}>
      <Art w={1600} h={2400}>
        {/* near lockers looming, out of focus */}
        <rect x={-200} y={200} width={380} height={2200} fill="#1C1828" opacity={0.92} />
        <rect x={1420} y={140} width={380} height={2260} fill="#1C1828" opacity={0.92} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the gym

/** The gym: banners and windows far, the court mid, the hoop BIG and near so the dunk reads in depth. */
export const Gym: React.FC<{ t: number; bend?: number; crowd?: number }> = ({ t, bend = 0, crowd = 0 }) => (
  <>
    <Plane z={-1100} w={1700} h={2400} fit blur={5.5} fog="#2A2438" fogO={0.16}>
      <Art w={1700} h={2400}>
        <rect x={-400} y={-300} width={2500} height={2700} fill="#C9BEA8" />
        {/* high windows */}
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={i} x={-200 + i * 480} y={360} width={300} height={280} rx={10} fill="#FFE9C4" opacity={0.5} stroke="#6E6250" strokeWidth={12} />
        ))}
        {/* original pennant banners: plain felt, no letters */}
        {Array.from({ length: 4 }).map((_, i) => (
          <path key={i} d={`M ${180 + i * 380} 720 L ${180 + i * 380} 940 L ${330 + i * 380} 850 L ${180 + i * 380} 760 Z`} fill={['#8A4A3E', '#3E5A6E', '#5E6E46', '#6E4E5E'][i]} stroke="#141220" strokeWidth={7} opacity={0.92} />
        ))}
        <rect x={-400} y={1100} width={2500} height={60} fill="#6E6250" opacity={0.8} />
      </Art>
    </Plane>

    <Plane z={-520} w={1500} h={2200} blur={3.4}>
      <Art w={1500} h={2200}>
        {/* the court floor with its lines */}
        <path d="M -300 1240 L 1800 1240 L 1800 2100 L -300 2100 Z" fill="#C9A574" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={-300} y={1290 + i * 100} width={2100} height={40} fill="#EFE7DA" opacity={0.08} />
        ))}
        <path d="M -300 1560 Q 750 1500 1800 1560" stroke="#8A4A3E" strokeWidth={12} fill="none" opacity={0.8} />
        <circle cx={750} cy={1560} r={140} fill="none" stroke="#8A4A3E" strokeWidth={10} opacity={0.7} />
        {/* the far bleachers with the crowd */}
        <rect x={-300} y={980} width={2100} height={260} fill="#4E4660" />
        {Array.from({ length: 4 }).map((_, row) => (
          <rect key={row} x={-300} y={1000 + row * 60} width={2100} height={6} fill="#2A2838" opacity={0.6} />
        ))}
        {crowd > 0
          ? Array.from({ length: 90 }).map((_, i) => {
              const x = -260 + rnd(41, i) * 2040;
              const y = 1000 + rnd(42, i) * 230;
              const bob = Math.sin(t / 5 + i) * 5;
              const c = ['#FFC55C', '#5BE8FF', '#FF4D3D', '#F6EFE3', '#7BD88F'][(i * 3) % 5];
              return <circle key={i} cx={x} cy={y + bob} r={9 + rnd(43, i) * 7} fill={c} opacity={(0.3 + 0.5 * rnd(44, i)) * crowd} />;
            })
          : null}
      </Art>
    </Plane>

    <Plane z={-140}>
      <Art>
        {/* the big near hoop: pole, backboard, rim, net. bend tips the rim. */}
        <g transform="translate(660 0)">
          <rect x={-16} y={640} width={32} height={1000} fill="#3A3A48" stroke="#141220" strokeWidth={6} />
          <rect x={-190} y={330} width={380} height={320} rx={12} fill="#F6EFE3" stroke="#141220" strokeWidth={10} opacity={0.96} />
          <rect x={-150} y={370} width={300} height={210} rx={8} fill="none" stroke="#8A4A3E" strokeWidth={8} opacity={0.7} />
          <g transform={`rotate(${bend * 7} 0 650)`}>
            <rect x={-90} y={646} width={180} height={12} rx={6} fill="#D8563E" stroke="#141220" strokeWidth={5} />
            {Array.from({ length: 11 }).map((_, i) => (
              <line key={i} x1={-80 + i * 16} y1={658} x2={-40 + i * 8} y2={658 + 190 - Math.abs(i - 5) * 12} stroke="#EFE7DA" strokeWidth={3.4} opacity={0.85} />
            ))}
            {Array.from({ length: 3 }).map((_, i) => (
              <ellipse key={`n${i}`} cx={0} cy={672 + i * 60} rx={80 - i * 22} ry={12 - i * 2} fill="none" stroke="#EFE7DA" strokeWidth={3.4} opacity={0.8} />
            ))}
          </g>
        </g>
      </Art>
    </Plane>

    <Plane z={620} w={1600} h={2400} blur={9}>
      <Art w={1600} h={2400}>
        {/* near bleacher rail and a wall bar, soft */}
        <rect x={-200} y={1560} width={2000} height={26} rx={12} fill="#141220" opacity={0.9} />
        {Array.from({ length: 13 }).map((_, i) => (
          <rect key={i} x={-160 + i * 158} y={1560} width={16} height={420} fill="#141220" opacity={0.88} />
        ))}
      </Art>
    </Plane>
  </>
);

// ================================================================== the park tree

/** The rescue tree: park far, a big crooked tree mid, the web elevator platform rising to the branch. */
export const ParkTree: React.FC<{ t: number; cat?: number; lift?: number }> = ({ t, cat = 1, lift = 0 }) => (
  <>
    <Plane z={-1200} w={1800} h={2400} fit blur={6} fog="#2A3A38" fogO={0.16}>
      <Art w={1800} h={2400}>
        <defs>
          <linearGradient id="ptSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7EC8D8" />
            <stop offset="70%" stopColor="#BFE9F5" />
            <stop offset="100%" stopColor="#EAF3E2" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2600} height={2700} fill="url(#ptSky)" />
        {/* a park of round trees, far */}
        {Array.from({ length: 9 }).map((_, i) => {
          const x = -260 + i * 240;
          return (
            <g key={i} opacity={0.85}>
              <rect x={x + 40} y={1060} width={26} height={140} fill="#6E4E3E" />
              <circle cx={x + 53} cy={1000} r={90 + rnd(51, i) * 30} fill="#4E7A4E" />
              <circle cx={x + 53} cy={1000} r={90 + rnd(51, i) * 30} fill="none" stroke="#2E4E2E" strokeWidth={6} opacity={0.4} />
            </g>
          );
        })}
      </Art>
    </Plane>

    <Plane z={-560} w={1500} h={2200} blur={3}>
      <Art w={1500} h={2200}>
        {/* the grass */}
        <path d="M -300 1220 L 1800 1220 L 1800 2100 L -300 2100 Z" fill="#5E8C5A" />
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={-300} y={1290 + i * 100} width={2100} height={36} fill="#EFE7DA" opacity={0.06} />
        ))}
        {/* the big crooked tree */}
        <path d="M 300 1240 C 330 960 300 760 360 560 C 400 440 470 400 560 380 L 600 420 C 500 470 460 560 440 680 C 420 900 430 1080 460 1240 Z" fill="#6E4E3E" stroke="#241A14" strokeWidth={10} />
        <path d="M 420 640 C 560 560 700 540 860 560 C 760 620 640 660 520 700 Z" fill="#6E4E3E" stroke="#241A14" strokeWidth={9} />
        <path d="M 460 760 C 620 780 760 840 880 940 C 740 920 600 880 480 840 Z" fill="#5E4436" stroke="#241A14" strokeWidth={8} />
        {/* the canopy */}
        <circle cx={760} cy={430} r={190} fill="#4E7A4E" stroke="#2E4E2E" strokeWidth={9} />
        <circle cx={940} cy={520} r={140} fill="#5E8C5A" stroke="#2E4E2E" strokeWidth={9} />
        <circle cx={620} cy={520} r={120} fill="#3E6E3E" opacity={0.9} />
        {cat > 0 ? <Cat x={316} y={468} s={0.9} mad={1} t={t} /> : null}
      </Art>
    </Plane>

    <Plane z={-160}>
      <Art>
        {/* the web elevator: a platform of strands rising on two lines */}
        {lift > 0 ? (
          <g opacity={clamp(lift * 1.4)}>
            <line x1={430} y1={1240} x2={430} y2={380} stroke={WEB} strokeWidth={5} opacity={0.9} />
            <line x1={610} y1={1240} x2={610} y2={360} stroke={WEB} strokeWidth={5} opacity={0.9} />
            <g transform={`translate(0 ${-lift * 620})`}>
              <rect x={400} y={1140} width={240} height={34} rx={16} fill={WEB} stroke={WEB_D} strokeWidth={5} />
              {Array.from({ length: 5 }).map((_, i) => (
                <line key={i} x1={410 + i * 55} y1={1140} x2={410 + i * 55} y2={1174} stroke={WEB_D} strokeWidth={3} />
              ))}
              {strand(400, 1150, 40, 1240, 20, 3, 0.7)}
              {strand(640, 1150, 960, 1240, 20, 3, 0.7)}
            </g>
          </g>
        ) : null}
        {/* a bench and a path */}
        <g transform="translate(200 1360)">
          <rect x={-120} y={-40} width={240} height={22} rx={8} fill="#8A6E4C" stroke="#0A0A18" strokeWidth={6} />
          <rect x={-104} y={-18} width={20} height={90} fill={WOOD2} />
          <rect x={84} y={-18} width={20} height={90} fill={WOOD2} />
        </g>
        <ellipse cx={540} cy={1700} rx={560} ry={60} fill="#C9BEA8" opacity={0.35} />
      </Art>
    </Plane>

    <Plane z={620} w={1600} h={2400} blur={8}>
      <Art w={1600} h={2400}>
        {/* near bushes and a branch overhead, soft */}
        <path d="M -200 1800 C 240 1690 620 1760 1060 1670 C 1420 1620 1700 1700 2000 1640 L 2000 2400 L -200 2400 Z" fill="#0A140E" opacity={0.92} />
        <path d="M 1100 260 C 980 420 920 580 900 760 C 1040 640 1110 460 1180 300 Z" fill="#0A140E" opacity={0.85} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the webbed rooms

/** The living room, wrapped: web sheet over the fan, draped stairs, the sofa cocooned. */
export const WebRoom: React.FC<{ t: number; fan?: number; glow?: number }> = ({ t, fan = 1, glow = 0 }) => (
  <>
    <Plane z={-950} w={1500} h={2300} fit blur={4.5} fog="#2A2438" fogO={0.18}>
      <Art w={1500} h={2300}>
        <rect x={-200} y={-200} width={1900} height={2700} fill="#4A4258" />
        {/* the window, day outside */}
        <rect x={560} y={280} width={420} height={520} rx={10} fill="#BFE9F5" opacity={0.5} stroke="#0A0A18" strokeWidth={14} />
        <rect x={760} y={280} width={18} height={520} fill="#0A0A18" />
        <rect x={560} y={530} width={420} height={16} fill="#0A0A18" />
        {/* family photo frames, plain */}
        {[
          [200, 380, 110, 140],
          [340, 420, 90, 110],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx={6} fill="#8A6E4C" stroke="#0A0A18" strokeWidth={6} />
        ))}
        <rect x={-200} y={1240} width={1900} height={16} fill="#0A0814" opacity={0.6} />
      </Art>
    </Plane>

    <Plane z={-80} y={-880} w={1500} h={700} blur={1.4}>
      <Art w={1500} h={700}>
        {/* the ceiling strip: the fan spins under a web sheet */}
        <rect x={-300} y={0} width={2100} height={700} fill="#4A4258" />
        <rect x={-300} y={640} width={2100} height={60} fill="#241E30" />
        {/* the web sheet across the ceiling */}
        <g opacity={0.9}>
          {strand(-200, 120, 1900, 220, -60, 3.4, 0.85)}
          {strand(-200, 300, 1900, 200, 60, 3, 0.8)}
          {strand(-200, 420, 1900, 520, -40, 3, 0.8)}
          {strand(-200, 560, 1900, 460, 50, 2.6, 0.7)}
        </g>
        {/* the fan, veiled */}
        <g transform={`translate(750 430) rotate(${fan * t * 3})`} opacity={0.92}>
          <rect x={-12} y={-160} width={24} height={160} fill="#8A8296" />
          <ellipse cx={0} cy={0} rx={40} ry={22} fill="#6A6274" stroke="#241E30" strokeWidth={5} />
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={Math.cos((k * 2 * Math.PI) / 3) * 90} cy={Math.sin((k * 2 * Math.PI) / 3) * 90 * 0.32} rx={78} ry={22} fill="#9A92A6" stroke="#241E30" strokeWidth={5} transform={`rotate(${(k * 360) / 3} 0 0)`} opacity={0.85} />
          ))}
          <ellipse cx={0} cy={16} rx={150} ry={54} fill={WEB} opacity={0.4} />
        </g>
      </Art>
    </Plane>

    <Plane z={-420} w={1400} h={2200} blur={2.8}>
      <Art w={1400} h={2200}>
        {/* the stairs going up, draped */}
        <path d="M 760 1240 L 1360 1240 L 1360 520 L 1180 520 L 1180 1180 L 760 1180 Z" fill="#4E4258" opacity={0.9} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={820 + i * 96} y={1120 - i * 150} width={140} height={26} rx={6} fill="#6A6274" stroke="#241E30" strokeWidth={5} />
            <rect x={960 + i * 96} y={1120 - i * 150} width={30} height={150} fill="#3E3848" />
          </g>
        ))}
        {/* the drape over the banister */}
        {strand(820, 1150, 1290, 560, -80, 5, 0.9)}
        {strand(900, 1160, 1330, 620, -60, 4, 0.8)}
        <WebPatch cx={1240} cy={700} r={120} seed={61} spokes={8} o={0.75} />
        {/* the lamp, shaded by a web hat */}
        <g transform="translate(1080 1240)">
          <rect x={-12} y={-320} width={24} height={320} fill="#3A3244" />
          <path d="M -60 -380 L 60 -380 L 34 -320 L -34 -320 Z" fill="#C9A574" stroke="#0A0A18" strokeWidth={6} />
          {strand(-66, -386, 66, -366, -14, 3, 0.8)}
          {strand(-60, -356, 66, -384, 12, 3, 0.8)}
        </g>
      </Art>
    </Plane>

    <Plane z={-120}>
      <Art>
        {/* floor and a rug */}
        <rect x={-200} y={1260} width={1480} height={660} fill="#4E4558" />
        <ellipse cx={520} cy={1560} rx={420} ry={80} fill="#3E3548" opacity={0.9} />
        <rect x={-200} y={1260} width={1480} height={16} fill="#0A0814" opacity={0.4} />
        {/* the sofa, cocooned on the rug */}
        <g transform="translate(200 1560)">
          <rect x={-200} y={-120} width={400} height={260} rx={40} fill="#6E4E5E" stroke="#24141C" strokeWidth={9} />
          <rect x={-220} y={-180} width={440} height={110} rx={40} fill="#5E3E4E" stroke="#24141C" strokeWidth={9} />
          {strand(-220, -60, 220, -20, 30, 4, 0.85)}
          {strand(-220, 40, 220, 80, -30, 3.4, 0.8)}
          {strand(-180, -160, 180, -80, 20, 3, 0.8)}
        </g>
        {/* loose strands drooping across the room */}
        {strand(560, 900, 1000, 1240, 90, 3.4, 0.75)}
        {strand(860, 880, 1180, 1240, 110, 3, 0.7)}
        {strand(700, 700, 900, 1240, 70, 2.6, 0.6)}
        {glow > 0 ? <rect x={-200} y={-200} width={1480} height={2320} fill="#FFE9C4" opacity={0.12 * glow} /> : null}
      </Art>
    </Plane>

    <Plane z={580} w={1500} h={2300} blur={8}>
      <Art w={1500} h={2300}>
        {/* near: a drooping curtain of webs, out of focus */}
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${80 + i * 130} -20 C ${60 + i * 130} 600 ${140 + i * 130} 1100 ${60 + i * 130} 1940`} stroke={WEB} strokeWidth={7} fill="none" opacity={0.5} />
        ))}
        <rect x={-200} y={1620} width={2000} height={700} fill="#141018" opacity={0.55} />
      </Art>
    </Plane>
  </>
);

/** The hallway at home: doors and the runner; macros (door handle, phone, hair) are drawn in the shots. */
export const WebHall: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Plane z={-950} w={1500} h={2300} fit blur={5} fog="#2A2438" fogO={0.2}>
      <Art w={1500} h={2300}>
        <rect x={-200} y={-200} width={1900} height={2700} fill="#544C66" />
        {/* the far door, shut */}
        <rect x={560} y={560} width={380} height={720} rx={10} fill="#4E3A2E" stroke="#0A0A18" strokeWidth={10} />
        <circle cx={680} cy={940} r={10} fill="#F2B33D" />
        <rect x={-200} y={1280} width={1900} height={16} fill="#0A0814" opacity={0.6} />
      </Art>
    </Plane>

    <Plane z={-420} w={1400} h={2200} blur={2.6}>
      <Art w={1400} h={2200}>
        {/* walls and a picture rail */}
        <rect x={-200} y={300} width={1800} height={1000} fill="#605874" opacity={0.6} />
        <rect x={-200} y={560} width={1800} height={14} fill="#3E3848" />
        {/* a stray strand or two */}
        {strand(80, 560, 480, 300, 60, 3, 0.6)}
        {strand(960, 560, 1300, 340, 50, 3, 0.6)}
      </Art>
    </Plane>

    <Plane z={-120}>
      <Art>
        {/* the runner carpet receding */}
        <path d="M 200 1300 L 880 1300 L 760 1920 L 320 1920 Z" fill="#8A4A3E" />
        <path d="M 260 1340 L 820 1340 L 720 1900 L 360 1900 Z" fill="none" stroke="#F2B33D" strokeWidth={8} opacity={0.6} />
        <rect x={-200} y={1300} width={1480} height={620} fill="#665E78" />
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={i} x={-200} y={1380 + i * 110} width={1480} height={5} fill="#0A0A18" opacity={0.2} />
        ))}
      </Art>
    </Plane>

    <Plane z={620} w={1600} h={2400} blur={9}>
      <Art w={1600} h={2400}>
        {/* near door frame, soft */}
        <rect x={1200} y={-40} width={420} height={2440} fill="#241E30" opacity={0.92} />
        <rect x={-200} y={-40} width={260} height={2440} fill="#241E30" opacity={0.92} />
      </Art>
    </Plane>
  </>
);



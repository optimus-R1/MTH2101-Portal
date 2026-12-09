import React from 'react';
import { clamp, lerp, rnd } from '../../engine/anim';
import { FONT } from '../../engine/fonts';
import { Art, Plane, RED, CYAN, CREAM, INK, GOLD } from './stage';

// The sets for `speed3d`, built as stacks of planes instead of single drawings. Each set is authored at
// 1080 x 1920 and returns its planes directly: far wall, mid furniture, near silhouette. Planes paint in
// depth order (CSS-3D sorts them), so the shots can drop the actor at z=0 between them and the parallax
// does the rest. Light is a property of the set: the phone glow on the bedroom wall, the floodlights over
// the pitch, the low sun on the rooftop.

const NIGHT = ['#141226', '#0C0A18', '#07060F'];
const WOOD = '#6B4322';
const WOOD2 = '#4E3018';

/** A soft radial glow, used for screens, lamps and the sun. */
const Glow: React.FC<{ id: string; cx: number; cy: number; r: number; color: string; o?: number }> = ({ id, cx, cy, r, color, o = 0.85 }) => (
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

// ================================================================== the bedroom

/** The stream bedroom: wall and window far, bed and side table mid, curtain and plant near. */
export const Bedroom: React.FC<{ t: number; phone?: number; dawn?: number; moon?: number }> = ({ t, phone = 1, dawn = 0, moon = 1 }) => (
  <>
    <Plane z={-1000} w={1500} h={2300} fit blur={5} fog="#080714" fogO={0.18}>
      <Art w={1500} h={2300}>
        <defs>
          <linearGradient id="bdWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lerp(1, 0, dawn) ? '#241B3E' : '#241B3E'} />
            <stop offset="60%" stopColor={dawn > 0.4 ? '#3A2A48' : '#181330'} />
            <stop offset="100%" stopColor="#0B0918" />
          </linearGradient>
          <linearGradient id="bdSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171436" />
            <stop offset="70%" stopColor="#2B2350" />
            <stop offset="100%" stopColor="#3B2E5C" />
          </linearGradient>
        </defs>
        <rect x={-200} y={-200} width={1900} height={2700} fill="url(#bdWall)" />
        {/* the window: the night outside, the moon, and a scatter of stars */}
        <rect x={618} y={268} width={330} height={470} rx={10} fill="url(#bdSky)" />
        {moon > 0 ? <Glow id="bdMoonG" cx={832} cy={368} r={150} color="#D9E4FF" o={0.5 * moon} /> : null}
        {moon > 0 ? <circle cx={832} cy={368} r={44} fill="#F4F1E2" opacity={0.95 * moon} /> : null}
        {moon > 0 ? <circle cx={848} cy={352} r={40} fill="#2B2350" opacity={0.55 * moon} /> : null}
        <StarField seed={7} y0={290} y1={700} n={38} t={t} />
        <rect x={618} y={268} width={330} height={470} rx={10} fill="none" stroke="#0A0814" strokeWidth={16} />
        <rect x={775} y={268} width={16} height={470} fill="#0A0814" />
        <rect x={618} y={492} width={330} height={16} fill="#0A0814" />
        {/* posters: original art, no logos */}
        <rect x={196} y={330} width={210} height={280} rx={6} fill="#232043" stroke="#0A0814" strokeWidth={8} />
        <path d="M 216 570 L 296 430 L 386 570 Z" fill="#3E3268" />
        <circle cx={330} cy={392} r={26} fill={GOLD} opacity={0.7} />
        <rect x={180} y={252} width={242} height={96} rx={4} fill="#1A1738" stroke="#0C0A18" strokeWidth={6} />
        <text x={301} y={314} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CYAN} opacity={0.75} letterSpacing={2}>
          STREAM ON
        </text>
        {/* the desk line and a shelf, far enough to haze */}
        <rect x={-200} y={1130} width={1900} height={16} fill="#0A0814" opacity={0.7} />
      </Art>
    </Plane>

    <Plane z={-340} w={1300} h={2100} blur={2.2}>
      <Art w={1300} h={2100}>
        <defs>
          <linearGradient id="bdDuvet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A3A6E" />
            <stop offset="100%" stopColor="#2C2246" />
          </linearGradient>
        </defs>
        {/* the bed: headboard, mattress, duvet, pillow */}
        <rect x={120} y={900} width={840} height={250} rx={26} fill="#2A2140" stroke="#0A0814" strokeWidth={10} />
        <rect x={96} y={1090} width={890} height={330} rx={34} fill="url(#bdDuvet)" stroke="#0A0814" strokeWidth={10} />
        <rect x={120} y={1060} width={820} height={90} rx={30} fill="#F1E7D6" opacity={0.92} stroke="#0A0814" strokeWidth={8} />
        <path d="M 240 1120 L 240 1400 M 420 1104 L 420 1408 M 620 1104 L 620 1408" stroke="#0A0814" strokeWidth={6} opacity={0.28} />
        {/* side table and the clock */}
        <rect x={880} y={1120} width={200} height={30} rx={8} fill={WOOD} stroke="#0A0814" strokeWidth={8} />
        <rect x={900} y={1150} width={22} height={190} fill={WOOD2} />
        <rect x={1040} y={1150} width={22} height={190} fill={WOOD2} />
        <rect x={912} y={1052} width={140} height={70} rx={14} fill="#0D1020" stroke="#05060C" strokeWidth={6} />
        <text x={982} y={1098} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={RED} letterSpacing={1}>
          06:00
        </text>
        {/* the rug */}
        <ellipse cx={560} cy={1560} rx={470} ry={90} fill="#1B1630" opacity={0.9} />
      </Art>
    </Plane>

    <Plane z={-120}>
      <Art>
        {/* the phone on the table, its screen the brightest thing in the room */}
        <Glow id="bdPhoneG" cx={1040} cy={1150} r={330} color="#5BE8FF" o={0.5 * phone} />
        <rect x={1004} y={1016} width={72} height={128} rx={14} fill="#0A0D18" stroke="#05060C" strokeWidth={5} />
        <rect x={1012} y={1026} width={56} height={108} rx={9} fill={CYAN} opacity={0.55 + 0.35 * phone} />
        <rect x={1012} y={1026} width={56} height={26} rx={8} fill={RED} opacity={0.8 * phone} />
        {/* the juice glass left from the morning */}
        <rect x={856} y={1052} width={54} height={72} rx={8} fill="#D6E8F5" opacity={0.28} stroke="#8FA6BE" strokeWidth={3} />
        <rect x={860} y={1078} width={46} height={42} rx={6} fill="#FFB347" opacity={0.55} />
      </Art>
    </Plane>

    <Plane z={560} w={1500} h={2300} blur={6.5}>
      <Art w={1500} h={2300}>
        {/* the near silhouette: curtain, plant, lamp shade - all out of focus, all parallaxing hard */}
        <path d="M -60 -40 L 300 -40 L 250 1900 L -60 1900 Z" fill="#0A0814" opacity={0.94} />
        <path d="M 300 -40 C 190 400 250 900 200 1900 L 340 1900 C 380 900 330 380 400 -40 Z" fill="#100C22" opacity={0.85} />
        <path d="M 1250 -30 C 1150 420 1200 980 1120 1930 L 1560 1930 L 1560 -30 Z" fill="#0A0814" opacity={0.92} />
        <path d="M 1040 1650 C 980 1560 900 1600 880 1700 C 960 1680 1000 1760 1030 1840 Z" fill="#08120C" opacity={0.9} />
        <rect x={120} y={1500} width={40} height={380} rx={16} fill="#0B0918" opacity={0.9} />
        <path d="M 60 1450 L 220 1450 L 190 1560 L 90 1560 Z" fill="#0B0918" opacity={0.9} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the stadium burst

/** The morning that becomes a stadium: stands and floodlights far, the pitch mid, a barrier near. */
export const Stadium: React.FC<{ t: number; cheer?: number; confetti?: number; jumbo?: string; jumboT?: number }> = ({ t, cheer = 1, confetti = 1, jumbo = 'WORLD CUP FINAL', jumboT = 0 }) => (
  <>
    <Plane z={-1200} w={1700} h={2400} fit blur={7} fog="#1A1430" fogO={0.22}>
      <Art w={1700} h={2400}>
        <defs>
          <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A0C22" />
            <stop offset="55%" stopColor="#241C48" />
            <stop offset="100%" stopColor="#3E2A50" />
          </linearGradient>
          <linearGradient id="stStand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1A1C3A" />
            <stop offset="100%" stopColor="#0E1024" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={2300} height={2700} fill="url(#stSky)" />
        <StarField seed={21} y0={40} y1={520} n={54} t={t} o={0.55} />
        {/* the stands, tiers and crowd speckle */}
        <path d="M -300 900 L 2000 900 L 2000 1500 L -300 1500 Z" fill="url(#stStand)" />
        {Array.from({ length: 6 }).map((_, row) => (
          <rect key={row} x={-300} y={920 + row * 92} width={2300} height={6} fill="#2A2E56" opacity={0.5} />
        ))}
        {Array.from({ length: 260 }).map((_, i) => {
          const x = -280 + rnd(11, i) * 2260;
          const y = 930 + rnd(12, i) * 540;
          const c = ['#FFC55C', '#5BE8FF', '#FF4D3D', '#F6EFE3', '#7BD88F'][(i * 3) % 5];
          return <circle key={i} cx={x} cy={y} r={3 + rnd(13, i) * 3} fill={c} opacity={0.28 + 0.4 * rnd(14, i) * cheer} />;
        })}
        {/* floodlight towers */}
        {[180, 900, 1520].map((x, i) => (
          <g key={i}>
            <rect x={x - 8} y={300} width={16} height={580} fill="#0E1024" />
            <rect x={x - 90} y={250} width={180} height={54} rx={6} fill="#141733" stroke="#2C3158" strokeWidth={4} />
            {Array.from({ length: 6 }).map((_, k) => (
              <rect key={k} x={x - 78 + k * 26} y={262} width={18} height={30} rx={3} fill="#FFF4CE" opacity={0.9} />
            ))}
            <Glow id={`stFl${i}`} cx={x} cy={280} r={230} color="#FFF4CE" o={0.22} />
          </g>
        ))}
      </Art>
    </Plane>

    <Plane z={-620} w={1400} h={2200} blur={4}>
      <Art w={1400} h={2200}>
        <defs>
          <linearGradient id="stJumbo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#101430" />
            <stop offset="100%" stopColor="#1E2350" />
          </linearGradient>
        </defs>
        {/* the jumbotron: the gag screen */}
        <g transform={`translate(700 ${560})`}>
          <rect x={-470} y={-210} width={940} height={420} rx={18} fill="url(#stJumbo)" stroke="#3A4278" strokeWidth={8} />
          <rect x={-430} y={-170} width={860} height={286} rx={10} fill="#070A18" />
          <Glow id="stJumboG" cx={0} cy={-20} r={520} color="#5BE8FF" o={0.16} />
          <text y={-60} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CYAN} letterSpacing={7} opacity={0.85}>
            NOW PLAYING
          </text>
          <text y={48} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={78} fill="#FFFFFF" opacity={clamp(jumboT / 6)}>
            {jumbo}
          </text>
          <text y={116} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill={GOLD} letterSpacing={5} opacity={0.9}>
            A GOOD MORNING
          </text>
        </g>
        {/* the goal mouth, seen from behind */}
        <g opacity={0.9}>
          <rect x={150} y={1180} width={780} height={300} rx={8} fill="none" stroke="#E9F3FF" strokeWidth={12} opacity={0.75} />
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={i} x1={150 + i * 50} y1={1180} x2={150 + i * 50} y2={1480} stroke="#E9F3FF" strokeWidth={3} opacity={0.18} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1={150} y1={1180 + i * 50} x2={930} y2={1180 + i * 50} stroke="#E9F3FF" strokeWidth={3} opacity={0.18} />
          ))}
        </g>
      </Art>
    </Plane>

    <Plane z={-200}>
      <Art>
        <defs>
          <linearGradient id="stGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3E8C4E" />
            <stop offset="55%" stopColor="#2F7340" />
            <stop offset="100%" stopColor="#1E4C2C" />
          </linearGradient>
        </defs>
        <path d="M -200 1480 L 1280 1480 L 1280 2100 L -200 2100 Z" fill="url(#stGrass)" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={-200} y={1480 + i * 74} width={1480} height={38} fill="#E9F3FF" opacity={0.05} />
        ))}
        <ellipse cx={540} cy={1700} rx={520} ry={130} fill="#0A1A10" opacity={0.2} />
        {/* confetti, falling from the stands */}
        {confetti > 0
          ? Array.from({ length: 90 }).map((_, i) => {
              const span = 2100;
              const sp = 7 + rnd(31, i) * 6;
              const y = (((t - rnd(32, i) * 40) * sp + rnd(33, i) * span) % span + span) % span - 120;
              const x = 20 + rnd(34, i) * 1040 + Math.sin(t / 12 + i) * 40;
              const c = ['#FF4D3D', '#FFC55C', '#5BE8FF', '#F6EFE3', '#7BD88F'][i % 5];
              return <rect key={i} x={x} y={y} width={11} height={20} rx={2} fill={c} opacity={0.9 * confetti} transform={`rotate(${(t * 4 + i * 30) % 360} ${x} ${y})`} />;
            })
          : null}
      </Art>
    </Plane>

    <Plane z={620} w={1500} h={2300} blur={8}>
      <Art w={1500} h={2300}>
        {/* near barrier and flags, thrown out of focus */}
        <rect x={-100} y={1760} width={1700} height={60} rx={10} fill="#0E1024" opacity={0.9} />
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${-60 + i * 250} 1760 L ${-60 + i * 250} 1560 L ${110 + i * 250} 1610 L ${-60 + i * 250} 1660 Z`} fill={['#FF4D3D', '#FFC55C', '#5BE8FF'][i % 3]} opacity={0.28} />
        ))}
      </Art>
    </Plane>
  </>
);

// ================================================================== the street

/** The quiet street: dusk sky far, facades and sidewalk mid, railing and leaves near. */
export const Street: React.FC<{ t: number; dusk?: number; truck?: number; crowd?: number; night?: number }> = ({ t, dusk = 1, truck = 1, crowd = 0, night = 0 }) => (
  <>
    <Plane z={-1300} w={1800} h={2400} fit blur={6.5} fog="#2A2140" fogO={0.2}>
      <Art w={1800} h={2400}>
        <defs>
          <linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night > 0.5 ? '#0B0C1E' : '#2C2350'} />
            <stop offset="52%" stopColor={night > 0.5 ? '#1A1630' : '#7A4A6E'} />
            <stop offset="78%" stopColor={night > 0.5 ? '#241A2C' : '#E38A5C'} />
            <stop offset="100%" stopColor={night > 0.5 ? '#2A1E30' : '#FFC178'} />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2600} height={2700} fill="url(#sSky)" />
        {/* the low sun on the far end of the street */}
        {night < 0.5 ? (
          <>
            <Glow id="sSunG" cx={700} cy={1030} r={420} color="#FFC178" o={0.5 * dusk} />
            <circle cx={700} cy={1030} r={96} fill="#FFE0A8" opacity={0.95} />
          </>
        ) : (
          <StarField seed={44} y0={40} y1={780} n={40} t={t} o={0.6} />
        )}
        {/* the skyline, two banks of it */}
        {Array.from({ length: 22 }).map((_, i) => {
          const x = -300 + i * 110;
          const h = 120 + rnd(51, i) * 320;
          return <rect key={i} x={x} y={1180 - h} width={96 + rnd(52, i) * 26} height={h} fill={night > 0.5 ? '#0E0D20' : '#3A2A4E'} opacity={0.95} />;
        })}
        {Array.from({ length: 120 }).map((_, i) => {
          const x = -290 + rnd(61, i) * 2280;
          const y = 900 + rnd(62, i) * 270;
          return <rect key={i} x={x} y={y} width={7} height={9} fill="#FFD79A" opacity={0.25 + rnd(63, i) * 0.5} />;
        })}
      </Art>
    </Plane>

    <Plane z={-700} w={1500} h={2200} blur={4}>
      <Art w={1500} h={2200}>
        <defs>
          <linearGradient id="sFacade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night > 0.5 ? '#191632' : '#4A3550'} />
            <stop offset="100%" stopColor={night > 0.5 ? '#0E0C1E' : '#2A1E36'} />
          </linearGradient>
        </defs>
        {/* the row of shopfronts he walks past */}
        <rect x={-240} y={760} width={1980} height={900} fill="url(#sFacade)" opacity={0.97} />
        {Array.from({ length: 5 }).map((_, i) => {
          const x = -180 + i * 380;
          return (
            <g key={i}>
              <rect x={x} y={880} width={300} height={200} rx={6} fill="#0A0A18" stroke="#3A2E4E" strokeWidth={6} />
              <rect x={x + 18} y={902} width={264} height={156} rx={4} fill={['#FFC55C', '#5BE8FF', '#FF9B6B'][i % 3]} opacity={0.16} />
              <rect x={x + 20} y={1120} width={260} height={14} fill="#0A0A18" opacity={0.6} />
            </g>
          );
        })}
        {/* the truck that shows the parallax */}
        {truck > 0 ? (
          <g transform={`translate(${880 + truck * 30} 1180)`} opacity={truck}>
            <rect x={-210} y={-40} width={420} height={150} rx={16} fill="#2F6D7A" stroke="#0A0A18" strokeWidth={8} />
            <rect x={-210} y={-104} width={250} height={70} rx={12} fill="#3A8896" stroke="#0A0A18" strokeWidth={8} />
            <circle cx={-120} cy={116} r={34} fill="#0C0C18" stroke="#232A3A" strokeWidth={8} />
            <circle cx={120} cy={116} r={34} fill="#0C0C18" stroke="#232A3A" strokeWidth={8} />
            <rect x={-150} y={-92} width={80} height={40} rx={4} fill="#BFE9F5" opacity={0.5} />
          </g>
        ) : null}
        {/* the pavement */}
        <rect x={-300} y={1300} width={2100} height={620} fill={night > 0.5 ? '#131226' : '#3C3350'} />
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={-300} y={1360 + i * 90} width={2100} height={4} fill="#0A0A18" opacity={0.25} />
        ))}
      </Art>
    </Plane>

    <Plane z={-260}>
      <Art>
        {/* street furniture at his depth: lamps, a bench, the barriers the fans stand behind */}
        <rect x={150} y={900} width={14} height={470} fill="#141226" />
        <Glow id="sLamp1" cx={157} cy={880} r={170} color="#FFD79A" o={0.4} />
        <circle cx={157} cy={880} r={26} fill="#FFE9C0" />
        <rect x={930} y={940} width={14} height={430} fill="#141226" />
        <Glow id="sLamp2" cx={937} cy={920} r={190} color="#FFD79A" o={0.36} />
        <circle cx={937} cy={920} r={26} fill="#FFE9C0" />
        {crowd > 0 ? (
          <g opacity={crowd}>
            {Array.from({ length: 7 }).map((_, i) => {
              const x = 110 + i * 145;
              const bob = Math.sin(t / 6 + i * 1.9) * 4;
              return (
                <g key={i} transform={`translate(${x} ${1372 + bob}) scale(${0.72 - (i % 2) * 0.06})`}>
                  <circle cx={0} cy={-42} r={24} fill={['#E9C29B', '#C98E68', '#A06B42'][i % 3]} stroke="#0A0A18" strokeWidth={4} />
                  <rect x={-20} y={-16} width={40} height={64} rx={16} fill={['#2FB7A6', '#5E6E46', '#8A5A6A', '#33415C'][i % 4]} stroke="#0A0A18" strokeWidth={4} />
                  <rect x={-9} y={-86} width={18} height={30} rx={4} fill="#10131E" stroke="#0A0A18" strokeWidth={3} />
                </g>
              );
            })}
          </g>
        ) : null}
      </Art>
    </Plane>

    <Plane z={680} w={1600} h={2400} blur={9}>
      <Art w={1600} h={2400}>
        {/* near railing and a tree, soft */}
        <rect x={-100} y={1470} width={1800} height={18} rx={8} fill="#0A0A18" opacity={0.9} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-60 + i * 150} y={1470} width={16} height={330} fill="#0A0A18" opacity={0.86} />
        ))}
        <path d="M 1180 1300 C 1080 1180 1000 1120 900 1120 C 1010 1140 1060 1220 1090 1340 Z" fill="#0A140E" opacity={0.9} />
        <path d="M 1240 1240 C 1180 1120 1120 1060 1040 1020 C 1120 1100 1150 1180 1180 1280 Z" fill="#0A140E" opacity={0.8} />
      </Art>
    </Plane>
  </>
);

// ================================================================== the pitch

/** The friendly shootout pitch: stands far, goal mid, grass and the ball near. */
export const Pitch: React.FC<{ t: number; night?: number; net?: number; ball?: number; keeper?: number; crowd?: number }> = ({ t, night = 0, net = 0, ball = 1, keeper = 1, crowd = 1 }) => (
  <>
    <Plane z={-1150} w={1700} h={2400} fit blur={6.5} fog={night > 0.5 ? '#101024' : '#3A3140'} fogO={0.2}>
      <Art w={1700} h={2400}>
        <defs>
          <linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night > 0.5 ? '#0A0B1E' : '#4C3B62'} />
            <stop offset="60%" stopColor={night > 0.5 ? '#181430' : '#8A5570'} />
            <stop offset="100%" stopColor={night > 0.5 ? '#221A30' : '#F0A070'} />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={2300} height={2700} fill="url(#pSky)" />
        {night > 0.5 ? <StarField seed={71} y0={40} y1={620} n={40} t={t} o={0.55} /> : null}
        {/* the stand */}
        <path d="M -300 840 L 2000 840 L 2000 1320 L -300 1320 Z" fill={night > 0.5 ? '#0D0D22' : '#2A2140'} />
        {Array.from({ length: 5 }).map((_, row) => (
          <rect key={row} x={-300} y={860 + row * 92} width={2300} height={6} fill={night > 0.5 ? '#232850' : '#4A3A60'} opacity={0.45} />
        ))}
        {Array.from({ length: 200 }).map((_, i) => {
          const x = -290 + rnd(81, i) * 2280;
          const y = 870 + rnd(82, i) * 450;
          const c = ['#FFC55C', '#5BE8FF', '#FF4D3D', '#F6EFE3'][(i * 7) % 4];
          return <circle key={i} cx={x} cy={y} r={3.5} fill={c} opacity={(0.2 + 0.4 * rnd(83, i)) * crowd} />;
        })}
        {/* floodlights */}
        {[240, 900, 1460].map((x, i) => (
          <g key={i}>
            <rect x={x - 7} y={220} width={14} height={620} fill="#0C0D1E" />
            <rect x={x - 84} y={180} width={168} height={48} rx={6} fill="#141733" stroke="#2C3158" strokeWidth={4} />
            {Array.from({ length: 5 }).map((_, k) => (
              <rect key={k} x={x - 70 + k * 28} y={190} width={18} height={28} rx={3} fill="#FFF4CE" opacity={0.92} />
            ))}
            <Glow id={`pFl${i}`} cx={x} cy={206} r={210} color="#FFF4CE" o={0.2} />
          </g>
        ))}
      </Art>
    </Plane>

    <Plane z={-560} w={1400} h={2200} blur={3.6}>
      <Art w={1400} h={2200}>
        {/* the goal, net and posts */}
        <rect x={210} y={1000} width={860} height={400} rx={6} fill="#0A1A12" opacity={0.35} />
        <g stroke="#EAF2FF" strokeWidth={14} opacity={0.92} fill="none">
          <line x1={210} y1={1000} x2={210} y2={1400} />
          <line x1={1070} y1={1000} x2={1070} y2={1400} />
          <line x1={210} y1={1000} x2={1070} y2={1000} />
        </g>
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1={210 + i * 48} y1={1000} x2={210 + i * 48} y2={1400} stroke="#EAF2FF" strokeWidth={2.6} opacity={0.16 + 0.1 * net} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h${i}`} x1={210} y1={1000 + i * 50} x2={1070} y2={1000 + i * 50} stroke="#EAF2FF" strokeWidth={2.6} opacity={0.16 + 0.1 * net} />
        ))}
        {keeper > 0 ? <rect x={700} y={1290} width={60} height={10} fill="#000" opacity={0.2} /> : null}
      </Art>
    </Plane>

    <Plane z={-180}>
      <Art>
        <defs>
          <linearGradient id="pGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3F8F4E" />
            <stop offset="50%" stopColor="#2F7640" />
            <stop offset="100%" stopColor="#1C4527" />
          </linearGradient>
        </defs>
        <path d="M -200 1390 L 1280 1390 L 1280 2100 L -200 2100 Z" fill="url(#pGrass)" />
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={-200} y={1390 + i * 74} width={1480} height={36} fill="#EAF2FF" opacity={night > 0.5 ? 0.03 : 0.055} />
        ))}
        {/* the penalty spot and the ball */}
        <ellipse cx={540} cy={1730} rx={74} ry={20} fill="#EAF2FF" opacity={0.5} />
        {ball > 0 ? (
          <g transform={`translate(540 ${1700 - ball * 10}) scale(${1 + ball * 0.05})`} opacity={clamp(ball, 0.2, 1)}>
            <ellipse cx={0} cy={38} rx={44} ry={12} fill="#000" opacity={0.28} />
            <circle r={40} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
            <path d="M -14 -20 L 8 -24 L 20 -4 L 4 14 L -18 4 Z" fill={INK} opacity={0.9} />
            <path d="M -4 -14 L 4 -16 L 9 -5 L 1 4 L -9 0 Z" fill="#FFFFFF" opacity={0.85} />
          </g>
        ) : null}
      </Art>
    </Plane>

    <Plane z={660} w={1600} h={2400} blur={9}>
      <Art w={1600} h={2400}>
        {/* foreground grass blades, thrown wide */}
        {Array.from({ length: 26 }).map((_, i) => {
          const x = -80 + i * 66;
          const h = 90 + rnd(91, i) * 150;
          return <path key={i} d={`M ${x} 1960 C ${x + 12} ${1960 - h * 0.6} ${x + 30} ${1960 - h * 0.9} ${x + 16} ${1960 - h}`} stroke="#0F2E18" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />;
        })}
      </Art>
    </Plane>
  </>
);

// ================================================================== the snack macro

/** The tiny snack on a plate far too big for it: bokeh kitchen far, plate mid, fork near. */
export const Snack: React.FC<{ t: number; bite?: number; steam?: number; meter?: number }> = ({ t, bite = 0, steam = 1, meter = 0 }) => (
  <>
    <Plane z={-880} w={1600} h={2300} fit blur={10} fog="#241A18" fogO={0.24}>
      <Art w={1600} h={2300}>
        <defs>
          <linearGradient id="snWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E2028" />
            <stop offset="100%" stopColor="#150F16" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={2200} height={2600} fill="url(#snWall)" />
        {/* kitchen bokeh: warm bulbs and a shelf of jars, all soft */}
        {Array.from({ length: 16 }).map((_, i) => (
          <circle key={i} cx={80 + rnd(101, i) * 1500} cy={200 + rnd(102, i) * 760} r={24 + rnd(103, i) * 74} fill={['#FFC55C', '#FF8A5C', '#FFE7B8'][i % 3]} opacity={0.13 + rnd(104, i) * 0.16} />
        ))}
        <rect x={-200} y={860} width={2000} height={22} fill="#3A2A22" opacity={0.7} />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={-120 + i * 220} y={700} width={92} height={160} rx={10} fill="#4A3326" opacity={0.55} />
        ))}
      </Art>
    </Plane>

    <Plane z={-420} w={1400} h={2200} blur={4}>
      <Art w={1400} h={2200}>
        {/* the table */}
        <rect x={-200} y={1240} width={1800} height={760} fill="#3A2A20" />
        <rect x={-200} y={1240} width={1800} height={26} fill="#5A4030" opacity={0.8} />
      </Art>
    </Plane>

    <Plane z={-60}>
      <Art>
        <defs>
          <radialGradient id="snPlate" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#FDF7EC" />
            <stop offset="72%" stopColor="#E4D8C6" />
            <stop offset="100%" stopColor="#BFAF9A" />
          </radialGradient>
        </defs>
        {/* the plate, absurdly large for the snack */}
        <ellipse cx={540} cy={1420} rx={470} ry={150} fill="#000" opacity={0.3} />
        <ellipse cx={540} cy={1400} rx={470} ry={152} fill="url(#snPlate)" stroke="#9C8C76" strokeWidth={5} />
        <ellipse cx={540} cy={1400} rx={330} ry={100} fill="none" stroke="#C9BBA6" strokeWidth={4} opacity={0.8} />
        {/* the snack: a small golden pastry with a bite out of it */}
        <g transform={`translate(540 1360) scale(${1.5})`}>
          <ellipse cx={0} cy={22} rx={62} ry={16} fill="#000" opacity={0.25} />
          <path d={`M -58 6 C -58 -30 -30 -46 0 -46 C ${30 - bite * 12} -46 58 -30 58 6 C 58 26 40 36 0 36 C -40 36 -58 26 -58 6 Z`} fill="#E0A44E" stroke={INK} strokeWidth={4} />
          <path d="M -44 -4 C -30 -22 30 -22 44 -4" stroke="#F5D08A" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
          {bite > 0 ? <path d="M 20 -30 C 44 -26 54 -8 52 6 C 40 -2 26 -12 20 -30 Z" fill="#2E2028" /> : null}
          <circle cx={-16} cy={-14} r={3.4} fill="#FFF3D0" opacity={0.8} />
          <circle cx={6} cy={10} r={3} fill="#FFF3D0" opacity={0.6} />
        </g>
        {/* steam of glory */}
        {steam > 0
          ? Array.from({ length: 4 }).map((_, i) => {
              const p = ((t * 1.2 + i * 22) % 88) / 88;
              const x = 470 + i * 46 + Math.sin(t / 9 + i) * 26;
              const y = 1300 - p * 420;
              return <ellipse key={i} cx={x} cy={y} rx={24 + p * 30} ry={16 + p * 22} fill="#FFF3D6" opacity={(1 - p) * 0.16 * steam} />;
            })
          : null}
        {/* the review meter pegged at max */}
        {meter > 0 ? (
          <g opacity={meter}>
            <rect x={190} y={1090} width={700} height={44} rx={22} fill="#0A0A14" opacity={0.75} stroke={GOLD} strokeWidth={3} />
            <rect x={196} y={1096} width={(688 * clamp(meter))} height={32} rx={16} fill={GOLD} />
            <text x={540} y={1180} textAnchor="middle" fontFamily={FONT.ui} fontSize={34} fill={CREAM} letterSpacing={4}>
              REVIEW METER: MAX
            </text>
          </g>
        ) : null}
      </Art>
    </Plane>

    <Plane z={620} w={1500} h={2300} blur={9}>
      <Art w={1500} h={2300}>
        {/* a fork and a knife, near and soft, framing the plate */}
        <g transform="translate(120 1560) rotate(-24)">
          <rect x={0} y={0} width={520} height={26} rx={13} fill="#9AA6B8" opacity={0.55} />
          <path d="M -70 0 L 10 0 L 10 26 L -70 26 Z" fill="#9AA6B8" opacity={0.55} />
          <path d="M -70 -18 L -40 -18 L -40 0 M -34 -18 L -4 -18 L -4 0" stroke="#9AA6B8" strokeWidth={14} opacity={0.5} />
        </g>
        <g transform="translate(1000 1380) rotate(66)">
          <rect x={-10} y={0} width={26} height={620} rx={13} fill="#9AA6B8" opacity={0.4} />
        </g>
      </Art>
    </Plane>
  </>
);

// ================================================================== the rooftop at sunset

/** The rooftop sign-off: the sun and the sky far, the ledge mid, the railing near. */
export const Rooftop: React.FC<{ t: number; sun?: number; night?: number }> = ({ t, sun = 1, night = 0 }) => (
  <>
    <Plane z={-1500} w={2000} h={2500} fit blur={7} fog="#3A2540" fogO={0.18}>
      <Art w={2000} h={2500}>
        <defs>
          <linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night > 0.5 ? '#080A1C' : '#25224E'} />
            <stop offset="38%" stopColor={night > 0.5 ? '#141430' : '#7E3F63'} />
            <stop offset="68%" stopColor={night > 0.5 ? '#1E1832' : '#E0714F'} />
            <stop offset="88%" stopColor={night > 0.5 ? '#241A2E' : '#FFB86B'} />
            <stop offset="100%" stopColor={night > 0.5 ? '#1A1426' : '#FFD9A0'} />
          </linearGradient>
        </defs>
        <rect x={-500} y={-400} width={3000} height={2900} fill="url(#rSky)" />
        {sun > 0 && night < 0.6 ? (
          <>
            <Glow id="rSunG" cx={760} cy={1080} r={520} color="#FFB86B" o={0.55 * sun} />
            <circle cx={760} cy={1080} r={128} fill="#FFE3B0" opacity={0.95 * sun} />
          </>
        ) : null}
        {night > 0.5 ? <StarField seed={88} y0={40} y1={880} n={54} t={t} o={0.7} /> : null}
        {night > 0.5 ? (
          <>
            <Glow id="rMoonG" cx={820} cy={420} r={190} color="#D9E4FF" o={0.45} />
            <circle cx={820} cy={420} r={52} fill="#F4F1E2" />
          </>
        ) : null}
        {/* far city, two banks */}
        {Array.from({ length: 26 }).map((_, i) => {
          const x = -400 + i * 120;
          const h = 90 + rnd(111, i) * 300;
          return <rect key={i} x={x} y={1240 - h} width={100} height={h} fill={night > 0.5 ? '#0A0B1E' : '#3A2848'} opacity={0.92} />;
        })}
        {Array.from({ length: 140 }).map((_, i) => (
          <rect key={i} x={-390 + rnd(121, i) * 2700} y={1000 + rnd(122, i) * 220} width={7} height={9} fill="#FFD79A" opacity={0.2 + rnd(123, i) * 0.5} />
        ))}
      </Art>
    </Plane>

    <Plane z={-620} w={1600} h={2300} blur={4}>
      <Art w={1600} h={2300}>
        {/* the roof deck and its ledge */}
        <rect x={-300} y={1200} width={2200} height={800} fill={night > 0.5 ? '#141226' : '#3A2A3A'} />
        <rect x={-300} y={1200} width={2200} height={40} fill={night > 0.5 ? '#1E1A34' : '#4E3A4C'} />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={-260 + i * 300} y={1240} width={8} height={760} fill="#0A0A18" opacity={0.4} />
        ))}
        {/* the water tank, far right */}
        <g transform="translate(1180 1000)" opacity={night > 0.5 ? 0.6 : 0.5}>
          <rect x={-70} y={-140} width={140} height={140} rx={16} fill="#2A2240" />
          <rect x={-82} y={-160} width={164} height={26} rx={10} fill="#352A4E" />
          <rect x={-14} y={0} width={28} height={210} fill="#241E3A" />
          <rect x={-60} y={210} width={120} height={18} rx={6} fill="#241E3A" />
        </g>
      </Art>
    </Plane>

    <Plane z={640} w={1700} h={2400} blur={9}>
      <Art w={1700} h={2400}>
        {/* near railing across the bottom */}
        <rect x={-200} y={1580} width={2100} height={22} rx={10} fill="#0A0A18" opacity={0.92} />
        <rect x={-200} y={1760} width={2100} height={16} rx={8} fill="#0A0A18" opacity={0.8} />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={-160 + i * 160} y={1560} width={14} height={420} fill="#0A0A18" opacity={0.9} />
        ))}
      </Art>
    </Plane>
  </>
);

// ================================================================== the chat wall

/** Chat as architecture: three depths of chat pills, a dark room and a hard vignette. */
export const ChatWall: React.FC<{ t: number; planes?: number }> = ({ t, planes = 3 }) => (
  <>
    <Plane z={-900} w={1600} h={2300} fit blur={6} fog="#080A16" fogO={0.4}>
      <Art w={1600} h={2300}>
        <defs>
          <radialGradient id="cwBg" cx="50%" cy="45%" r="62%">
            <stop offset="0%" stopColor="#1C2450" />
            <stop offset="100%" stopColor="#05060F" />
          </radialGradient>
        </defs>
        <rect x={-400} y={-300} width={2400} height={2700} fill="url(#cwBg)" />
        {Array.from({ length: 34 }).map((_, i) => {
          const x = 20 + rnd(141, i) * 1560;
          const y = 120 + rnd(142, i) * 1700;
          const w = 200 + rnd(143, i) * 220;
          return <rect key={i} x={x} y={y} width={w} height={70} rx={35} fill="#12162A" opacity={0.5} stroke="#2A3155" strokeWidth={3} />;
        })}
      </Art>
    </Plane>
    <Plane z={-320} w={1300} h={2100} blur={3}>
      <Art w={1300} h={2100}>
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 40 + rnd(151, i) * 1200;
          const y = 140 + rnd(152, i) * 1500;
          return (
            <g key={i}>
              <rect x={x} y={y} width={240} height={76} rx={38} fill="#141A32" opacity={0.8} stroke="#3A4570" strokeWidth={3} />
              <rect x={x + 22} y={y + 26} width={120} height={14} rx={7} fill={CYAN} opacity={0.5} />
              <rect x={x + 22} y={y + 48} width={168} height={12} rx={6} fill={CREAM} opacity={0.4} />
            </g>
          );
        })}
      </Art>
    </Plane>
    <Plane z={260} w={1300} h={2100} blur={7}>
      <Art w={1300} h={2100}>
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 10 + rnd(161, i) * 1100;
          const y = 200 + rnd(162, i) * 1400;
          const c = ['#FF4D3D', '#FFC55C', '#5BE8FF'][i % 3];
          return (
            <g key={i}>
              <rect x={x} y={y} width={300} height={96} rx={48} fill="#1A1A2E" opacity={0.8} stroke={c} strokeWidth={4} />
              <rect x={x + 28} y={y + 34} width={180} height={16} rx={8} fill={c} opacity={0.55} />
            </g>
          );
        })}
      </Art>
    </Plane>
  </>
);

// ================================================================== the cost / the choice

/** Two glowing options at two depths: the last beat, before the end card. */
export const Choice: React.FC<{ t: number; pick?: 0 | 1 | -1 }> = ({ t, pick = -1 }) => (
  <>
    <Plane z={-800} w={1600} h={2300} fit blur={7} fog="#06070F" fogO={0.5}>
      <Art w={1600} h={2300}>
        <defs>
          <radialGradient id="chBg" cx="50%" cy="48%" r="60%">
            <stop offset="0%" stopColor="#101A3A" />
            <stop offset="100%" stopColor="#04050C" />
          </radialGradient>
        </defs>
        <rect x={-400} y={-300} width={2400} height={2700} fill="url(#chBg)" />
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={20 + rnd(171, i) * 1560} cy={100 + rnd(172, i) * 1700} r={1.6 + rnd(173, i) * 2.6} fill="#BFD2FF" opacity={0.16 + rnd(174, i) * 0.4} />
        ))}
      </Art>
    </Plane>
    <Plane z={-360} w={1400} h={2200} blur={3}>
      <Art w={1400} h={2200}>
        <g opacity={pick === 0 ? 1 : 0.75}>
          <rect x={250} y={520} width={600} height={190} rx={26} fill="rgba(12,26,18,0.9)" stroke={CYAN} strokeWidth={6} />
          <text x={550} y={600} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CYAN} letterSpacing={6}>
            KEEP IT ON
          </text>
          <text x={550} y={670} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill="#FFFFFF">
            STREAM ON
          </text>
        </g>
      </Art>
    </Plane>
    <Plane z={240} w={1400} h={2200} blur={2}>
      <Art w={1400} h={2200}>
        <g opacity={pick === 1 ? 1 : 0.75}>
          <rect x={230} y={880} width={640} height={200} rx={26} fill="rgba(26,14,30,0.9)" stroke={GOLD} strokeWidth={6} />
          <text x={550} y={964} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={GOLD} letterSpacing={6}>
            FOR ONE NIGHT
          </text>
          <text x={550} y={1036} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill="#FFFFFF">
            TAKE THE NAP
          </text>
        </g>
      </Art>
    </Plane>
    <Plane z={700} w={1700} h={2400} blur={10}>
      <Art w={1700} h={2400}>
        <path d="M -200 2100 L -200 1560 L 300 1620 L 200 2100 Z" fill="#04050C" opacity={0.9} />
        <path d="M 1500 2100 L 1500 1500 L 1100 1580 L 1200 2100 Z" fill="#04050C" opacity={0.9} />
      </Art>
    </Plane>
  </>
);

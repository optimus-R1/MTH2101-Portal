import React from 'react';
import {
  Hero, poseAt, faceAt, kf, clamp, easeOut, rnd, camT, settle, walkPose,
  LOOKS, Glow, Dust, Stars, CountUp, Sparkle, ShotProps, Look,
} from '../../engine';
import { FONT } from '../../engine/fonts';

// "What if you became IShowSpeed for one day?" - the Barely Makes Sense cut: one fictional, escalating livestream
// day (wake-up, juice replay, IRL walk, friendly penalty shootout, snack review, the stream that would not end,
// the midnight collapse). A full-bleed vertical episode (1080x1920): the engine's Vertical frame centre-crops the
// film's middle column (film x 656..1264 survives), so every shot keeps its action inside that column, in-scene
// type sits at x 960 above film y ~910, and the caption pill owns film y >= 956. The whole day is invented and
// tagged FICTIONAL on screen; the avatar is the studio's original streamer cartoon (LOOKS.speed); the crowd stays
// cheerful, orderly and safe; the football is a friendly, controlled shootout. Every chat message, poster and UI
// string is an original joke drawn for this episode. Chapters: the hook (S1-S3b), morning (S4-S6), the walk
// (S7-S10), football (S11-S15), the snack (S16-S18b), sunset to night (S19-S24), midnight (S25-S28).

const SPEED = LOOKS.speed;
// the keeper: the same rig in a green kit with white trim
const KEEPER: Look = { ...LOOKS.pip, jacket: '#3F8F3A', jacketShade: '#2E6B2F', accent: '#EFEAE0', limb: '#3F8F3A', shoe: '#EFEAE0' };
// the friend: Mo's look recurs as the street friend who mentions football
const FRIEND: Look = { ...LOOKS.mo };

const INK = '#12141F';
const CREAM = '#F6EFE3';
const RED = '#FF4D3D';
const RED2 = '#C23427';
const AMBER = '#FFC55C';
const GOLD = '#E9C46A';
const TEAL = '#2FB7A6';
const CYAN = '#5BE8FF';
const CYAN2 = '#9BF2FF';
const GREEN = '#5FBB4C';
const GREEN2 = '#3F8F3A';
const GREEN3 = '#2E6B2F';
const SKY = '#BFE9F5';
const SUNSET = '#FFB86B';
const WOOD = '#8A5A32';
const WOOD2 = '#6B4322';
const STEEL = '#3A4452';
const WHITE = '#FFFFFF';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Big stroked display type in the title face - the episode's kinetic type (film space). */
const Big: React.FC<{ x?: number; y: number; size: number; text: string; color?: string; o?: number; rot?: number; sw?: number }> = ({ x = 960, y, size, text, color = WHITE, o = 1, rot = 0, sw = 10 }) => (
  <text x={x} y={y} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={size} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" paintOrder="stroke" opacity={o} style={{ filter: 'drop-shadow(0 6px 0 rgba(6,10,18,0.45))' }}>
    {text}
  </text>
);

/** Mono label in a small dark pill - the episode's readouts (film space). */
const Chip: React.FC<{ x?: number; y: number; text: string; t: number; size?: number; color?: string }> = ({ x = 960, y, text, t, size = 34, color = CREAM }) => {
  const s = clamp(t / 6);
  const wdt = text.length * size * 0.62 + 56;
  return s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * s})`} opacity={s}>
      <rect x={-wdt / 2} y={-(size * 0.9 + 14) / 2} width={wdt} height={size * 0.9 + 14} rx={(size * 0.9 + 14) / 2} fill="#101623" opacity={0.8} stroke={color} strokeWidth={3} />
      <text y={size * 0.32} textAnchor="middle" fontFamily={FONT.ui} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};

/** Small mono label, no pill (world or film space). */
const Lbl: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; ls?: number; anchor?: string }> = ({ x, y, text, size = 30, color = CREAM, o = 1, ls = 3, anchor = 'middle' }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT.ui} fontSize={size} fill={color} opacity={o} letterSpacing={ls}>{text}</text>
);

/** Pop scale and opacity: nothing before t=0, then past 1 with a tiny overshoot. */
const popS = (t: number, d = 7): number => (t < 0 ? 0 : t < d ? 0.55 + 0.45 * easeOut(t / d) + settle(t, 0.1, 2.4, 4) : 1);
const popO = (t: number, d = 7): number => (t < 0 ? 0 : t < d ? easeOut(t / d) : 1);

/** A confetti/emoji fall helper: piece i drops on a looping column with its own delay and speed. */
const fallY = (t: number, i: number, seed: number, span = 1160): number => {
  const delay = rnd(seed + 1, i) * 46;
  return ((((t - delay) * (6.5 + rnd(seed + 2, i) * 4) + rnd(seed, i) * span) % span) + span) % span - 80;
};

/** One chat message: a dark pill with a username and a short original joke. */
const ChatMsg: React.FC<{ x: number; y: number; name: string; text: string; t: number; rot?: number; s?: number; hot?: boolean }> = ({ x, y, name, text, t, rot = 0, s = 1, hot = false }) => {
  const sc = popS(t);
  const wdt = Math.max(170, text.length * 16 + 78);
  return sc <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * sc})`} opacity={popO(t)}>
      <rect x={-wdt / 2} y={-31} width={wdt} height={62} rx={31} fill={hot ? '#2A1622' : '#12162A'} opacity={0.93} stroke={hot ? RED : '#3A4468'} strokeWidth={3} />
      <text x={-wdt / 2 + 20} y={-7} fontFamily={FONT.ui} fontSize={16} fill={hot ? RED : CYAN} letterSpacing={1}>{name}</text>
      <text x={-wdt / 2 + 20} y={20} fontFamily={FONT.title} fontWeight={800} fontSize={24} fill={CREAM}>{text}</text>
    </g>
  );
};

const FAN_SKIN = ['#E9C29B', '#C98E68', '#A06B42', '#D9B48F'];
const FAN_KIT = ['#2FB7A6', '#5E6E46', '#8A5A6A', '#33415C', '#B85C38', '#3E8C86'];

/** A friendly cartoon fan: round head, big smile, one arm that lifts a phone or waves. Stays behind barriers. */
const Fan: React.FC<{ x: number; y: number; s?: number; t: number; i: number; phone?: number; wave?: number }> = ({ x, y, s = 1, t, i, phone = 0, wave = 0 }) => {
  const skin = FAN_SKIN[i % FAN_SKIN.length];
  const kit = FAN_KIT[(i * 3 + 1) % FAN_KIT.length];
  const hairC = ['#241B15', '#3A2620', '#5A3226', '#17141A'][i % 4];
  const bob = Math.sin(t / 5 + i * 1.7) * 3;
  const lift = Math.min(1, Math.max(0, t / 14)) * phone;
  const armA = mix(24, -62, lift);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <ellipse cx={0} cy={148} rx={32} ry={7} fill="#000" opacity={0.2} />
      <rect x={-26} y={46} width={52} height={88} rx={20} fill={kit} stroke={INK} strokeWidth={4} />
      <path d="M -20 62 L -38 102" stroke={skin} strokeWidth={11} strokeLinecap="round" />
      <g transform={`rotate(${wave ? Math.sin(t / 4 + i) * 16 : 0} 20 62) rotate(${armA} 20 62)`}>
        <path d="M 20 62 L 20 14" stroke={skin} strokeWidth={11} strokeLinecap="round" />
        {lift > 0.05 ? (
          <g transform="translate(20 12)">
            <rect x={-11} y={-28} width={22} height={40} rx={5} fill="#10131E" stroke={INK} strokeWidth={3} />
            <rect x={-8} y={-24} width={16} height={28} rx={3} fill={CYAN} opacity={0.85} />
          </g>
        ) : <circle cx={20} cy={12} r={7} fill={skin} stroke={INK} strokeWidth={3} />}
      </g>
      <circle cx={0} cy={14} r={30} fill={skin} stroke={INK} strokeWidth={4} />
      <path d="M -27 6 Q -14 -14 0 -14 Q 14 -14 27 6 Q 14 -2 0 -2 Q -14 -2 -27 6 Z" fill={hairC} />
      <path d="M -10 24 Q 0 34 10 24" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** A simple emoji face drawn in code: star-eyes, laughing, heart-eyes, a flame, or clapping hands. */
const Emoji: React.FC<{ x: number; y: number; t: number; kind: 'star' | 'laugh' | 'heart' | 'fire' | 'clap'; s?: number; rot?: number }> = ({ x, y, t, kind, s = 1, rot = 0 }) => {
  const sc = popS(t, 6);
  if (sc <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * sc})`} opacity={popO(t, 6)}>
      {kind === 'fire' ? (
        <path d="M 0 -34 Q 18 -12 12 8 Q 26 2 24 -14 Q 36 6 26 22 Q 14 38 0 34 Q -14 38 -26 22 Q -36 6 -24 -14 Q -26 2 -12 8 Q -18 -12 0 -34 Z" fill="#FF8A3D" stroke={RED2} strokeWidth={4} />
      ) : kind === 'clap' ? (
        <g>
          <circle cx={-15} cy={4} r={13} fill={AMBER} stroke={INK} strokeWidth={4} />
          <circle cx={15} cy={4} r={13} fill={AMBER} stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${-2 - k * 7} ${-15 - k * 3} l 9 -6`} stroke={GOLD} strokeWidth={3} strokeLinecap="round" />)}
        </g>
      ) : (
        <g>
          <circle r={30} fill={GOLD} stroke={INK} strokeWidth={4} />
          {kind === 'star' ? (
            <g>
              {[-13, 13].map((ex, k) => <path key={k} transform={`translate(${ex} -6)`} d="M 0 -9 L 3 -3 L 9 -2 L 4 2 L 5 9 L 0 5 L -5 9 L -4 2 L -9 -2 L -3 -3 Z" fill={INK} />)}
              <path d="M -12 12 Q 0 30 12 12 Q 0 18 -12 12 Z" fill={INK} />
            </g>
          ) : kind === 'laugh' ? (
            <g>
              <path d="M -20 -10 Q -13 -18 -6 -10" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
              <path d="M 6 -10 Q 13 -18 20 -10" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
              <path d="M -13 10 Q 0 28 13 10 Z" fill={INK} />
            </g>
          ) : (
            <g>
              {[-13, 13].map((ex, k) => <path key={k} transform={`translate(${ex} -7) scale(0.55)`} d="M 0 6 C -10 -6 -22 2 -12 14 L 0 24 L 12 14 C 22 2 10 -6 0 6 Z" fill={RED} stroke={INK} strokeWidth={3} />)}
              <path d="M -11 14 Q 0 22 11 14" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** The football: white with a dark pentagon and stubs, cartoon-clean. */
const Ball: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={24} fill={WHITE} stroke={INK} strokeWidth={4} />
    <path d="M 0 -11 L 10 -3 L 6 9 L -6 9 L -10 -3 Z" fill={INK} />
    {[[0, -11], [10, -3], [6, 9], [-6, 9], [-10, -3]].map(([px, py], k) => (
      <path key={k} d={`M ${px * 1.1} ${py * 1.1} L ${px * 1.8} ${py * 1.8}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ))}
  </g>
);

/** A speech bubble with a tail; tail=1 points down-right, -1 down-left. */
const Bubble: React.FC<{ x: number; y: number; t: number; text: string; s?: number; tail?: number; w?: number; color?: string }> = ({ x, y, t, text, s = 1, tail = 1, w = 210, color = WHITE }) => {
  const sc = popS(t);
  if (sc <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sc})`} opacity={popO(t)}>
      <rect x={-w / 2} y={-40} width={w} height={64} rx={18} fill={color} stroke={INK} strokeWidth={4} />
      <path d={`M ${tail * -14} 22 L ${tail * -6} 54 L ${tail * 12} 22 Z`} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${tail * -12} 24 L ${tail * -6} 48 L ${tail * 10} 24 Z`} fill={color} />
      <text y={7} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={31} fill={INK}>{text}</text>
    </g>
  );
};

/** The juice glass, with an `lvl` fill (0 empty, 1 full) for sips and replays. */
const Juice: React.FC<{ x: number; y: number; s?: number; rot?: number; lvl?: number }> = ({ x, y, s = 1, rot = 0, lvl = 0.85 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M ${-25 + (1 - lvl) * 1.5} ${-44 + (1 - lvl) * 88} L -20 42 L 20 42 L ${25 - (1 - lvl) * 1.5} ${-44 + (1 - lvl) * 88} Z`} fill="#FFA63D" />
    <path d="M -26 -44 L -20 44 L 20 44 L 26 -44 Z" fill="#DDEBF2" opacity={0.4} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -17 -28 L -14 28" stroke={WHITE} strokeWidth={5} opacity={0.5} strokeLinecap="round" />
  </g>
);

/** The tiny local snack: a golden bun in a crinkled wrapper; `bite` notches appear against `biteColor`. */
const Snack: React.FC<{ x: number; y: number; s?: number; rot?: number; bite?: number; biteColor?: string }> = ({ x, y, s = 1, rot = 0, bite = 0, biteColor = '#E8E2CE' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -30 18 L -34 40 L -20 32 L -10 42 L 2 32 L 12 42 L 24 32 L 30 40 L 30 16 Z" fill="#C98A4B" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <circle cx={0} cy={0} r={30} fill="#E8B45C" stroke={INK} strokeWidth={4} />
    <path d="M -18 -14 Q 0 -26 18 -14" stroke={INK} strokeWidth={3} fill="none" opacity={0.35} />
    {[[-12, -2], [2, -8], [12, 4], [-4, 10]].map(([px, py], k) => <ellipse key={k} cx={px} cy={py} rx={3} ry={2} fill="#8A5A32" />)}
    {bite > 0 ? <circle cx={23} cy={-15} r={13} fill={biteColor} /> : null}
    {bite > 1 ? <circle cx={-1} cy={-25} r={9} fill={biteColor} /> : null}
  </g>
);

/** The taste-test score card: cream, gold frame, a big number and a FICTIONAL footer. */
const ScoreCard: React.FC<{ x: number; y: number; t: number; big: string; label: string; foot: string; rot?: number; w?: number }> = ({ x, y, t, big, label, foot, rot = 0, w = 380 }) => {
  const sc = popS(t, 8);
  if (sc <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={popO(t, 8)}>
      <rect x={-w / 2} y={-112} width={w} height={224} rx={18} fill={CREAM} stroke={GOLD} strokeWidth={6} />
      <rect x={-w / 2 + 10} y={-102} width={w - 20} height={204} rx={12} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.7} />
      <text y={-56} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill="#6B5A32" letterSpacing={3}>{label}</text>
      <text y={30} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={72} fill={INK}>{big}</text>
      <text y={84} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill={RED2} letterSpacing={2}>{foot}</text>
    </g>
  );
};

/** Replay bars: top and bottom black bands with a REPLAY tag and a sweeping scanline. */
const ReplayBars: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={656} y={128} width={608} height={40} fill="#0A0E1A" opacity={0.85} />
    <rect x={656} y={868} width={608} height={40} fill="#0A0E1A" opacity={0.85} />
    <text x={700} y={156} fontFamily={FONT.ui} fontSize={26} fill={CYAN2} letterSpacing={6}>REPLAY</text>
    <circle cx={1188} cy={148} r={7} fill={RED} opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 5))} />
    <rect x={656} y={884} width={608} height={4} fill={CYAN} opacity={0.5} />
    <rect x={656} y={176 + ((t * 92) % 680)} width={608} height={3} fill={CYAN} opacity={0.25} />
  </g>
);

/** The streamer bedroom: warm wall, the window (exactly the film's middle column), LED strip, ring light, LIVE poster.
 *  `k` warms the room up (0 = pre-dawn dark, 1 = morning); `sunset` turns the window orange instead. */
const RoomBG: React.FC<{ t: number; k?: number; sunset?: boolean }> = ({ t, k = 1, sunset = false }) => (
  <g>
    <rect width={1920} height={1080} fill="#171426" />
    <rect width={1920} height={1080} fill="#3A3556" opacity={0.25 + 0.6 * k} />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={i * 330} y={0} width={4} height={1080} fill="#12101E" opacity={0.5} />
    ))}
    <defs>
      <linearGradient id="sdWin" x1="0" y1="120" x2="0" y2="450" gradientUnits="userSpaceOnUse">
        {sunset ? (
          <React.Fragment>
            <stop offset="0%" stopColor="#2A1E4E" />
            <stop offset="55%" stopColor="#FF8A5C" />
            <stop offset="100%" stopColor="#FFB86B" />
          </React.Fragment>
        ) : (
          <React.Fragment>
            <stop offset="0%" stopColor={k > 0.55 ? SKY : '#0E1430'} />
            <stop offset="100%" stopColor={k > 0.55 ? '#9ED4E8' : '#141B3C'} />
          </React.Fragment>
        )}
      </linearGradient>
    </defs>
    <rect x={700} y={120} width={520} height={330} rx={12} fill="url(#sdWin)" />
    {k < 0.55 && !sunset ? <Stars seed={9} x0={710} y0={130} w={500} h={180} t={t} n={16} o={0.8} /> : null}
    {[[716, 150, 60], [790, 110, 48], [852, 170, 66], [932, 120, 54], [1000, 150, 62], [1076, 100, 58], [1148, 140, 62]].map(([bx, bh, bw], i) => (
      <g key={i}>
        <rect x={bx} y={450 - bh} width={bw} height={bh} fill="#0C0F1E" opacity={0.85} />
        {(k > 0.4 || sunset) && rnd(21, i) < 0.7 ? <rect x={bx + 8} y={450 - bh + 12} width={10} height={12} fill="#FFC27A" opacity={0.5 + 0.3 * Math.sin(t / 9 + i)} /> : null}
      </g>
    ))}
    {sunset ? <circle cx={960} cy={470} r={46} fill="#FFD9A0" opacity={0.9} /> : k > 0.55 ? <circle cx={1080} cy={200} r={34} fill="#FFF3C4" /> : <circle cx={1080} cy={200} r={30} fill="#E8ECF4" opacity={0.9} />}
    <rect x={700} y={120} width={520} height={330} rx={12} fill="none" stroke={INK} strokeWidth={10} />
    <path d="M 960 124 L 960 446 M 704 285 L 1216 285" stroke={INK} strokeWidth={8} />
    <rect x={656} y={470} width={608} height={8} rx={4} fill={RED} opacity={0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t / 7))} />
    <Glow x={960} y={474} r={200} kind="red" o={0.14 + 0.08 * Math.sin(t / 7)} />
    <rect x={640} y={640} width={200} height={14} rx={6} fill={WOOD} stroke={INK} strokeWidth={4} />
    <circle cx={730} cy={600} r={44} fill="none" stroke="#E8ECF4" strokeWidth={10} opacity={0.75} />
    <Glow x={730} y={600} r={90} kind="cool" o={0.2 * (0.4 + 0.6 * k)} />
    <rect x={1120} y={560} width={150} height={190} rx={8} fill="#20263E" stroke={INK} strokeWidth={5} />
    <circle cx={1195} cy={628} r={30} fill={RED} opacity={0.85} />
    <text x={1195} y={638} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={26} fill={CREAM}>LIVE</text>
    <path d="M 1150 700 L 1240 700 M 1150 722 L 1224 722" stroke={CREAM} strokeWidth={5} opacity={0.5} />
    <rect y={840} width={1920} height={240} fill="#241F38" />
    <path d="M 0 840 L 1920 840" stroke="#12101E" strokeWidth={6} />
    <Dust t={t} seed={6} x0={700} y0={520} w={520} h={300} n={7} o={0.1} />
  </g>
);

/** The bed behind the hero: headboard and pillows (drawn before the Hero). */
const BedBack: React.FC = () => (
  <g>
    <rect x={640} y={700} width={640} height={70} rx={16} fill="#4A3B5E" stroke={INK} strokeWidth={6} />
    <ellipse cx={880} cy={742} rx={80} ry={26} fill={CREAM} stroke={INK} strokeWidth={4} />
    <ellipse cx={1030} cy={742} rx={70} ry={24} fill="#EFE8D8" stroke={INK} strokeWidth={4} />
    <rect x={620} y={758} width={700} height={30} rx={10} fill="#8A4A5E" stroke={INK} strokeWidth={5} />
  </g>
);

/** The duvet in front of the hero (drawn after): he sinks behind it when he collapses. It breathes. */
const BedFront: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d={`M 600 842 Q 960 ${802 + Math.sin(t / 9) * 3} 1320 842 L 1320 1080 L 600 1080 Z`} fill="#E8586E" stroke={INK} strokeWidth={6} />
    <path d={`M 600 842 Q 960 ${802 + Math.sin(t / 9) * 3} 1320 842`} fill="none" stroke="#C23B52" strokeWidth={10} opacity={0.55} />
    <rect x={600} y={970} width={720} height={12} fill="#C23B52" opacity={0.5} />
  </g>
);

/** A ringing cartoon alarm clock. */
const AlarmClock: React.FC<{ x: number; y: number; s?: number; t: number; ring?: boolean }> = ({ x, y, s = 1, t, ring = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${ring ? Math.sin(t * 1.6) * 5 : 0} 0 0)`}>
    <circle r={30} fill={RED2} stroke={INK} strokeWidth={4} />
    <circle r={22} fill={CREAM} stroke={INK} strokeWidth={3} />
    <path d="M 0 0 L 0 -14 M 0 0 L 9 4" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    {[-1, 1].map((sd) => <circle key={sd} cx={sd * 30} cy={-26} r={8} fill={STEEL} stroke={INK} strokeWidth={3} />)}
    {ring ? [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 40} -34 Q ${sd * 54} -44 ${sd * 48} -58`} stroke={RED} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 1.6)} />) : null}
  </g>
);

/** The phone macro: LIVE pill, a climbing viewer count, and original chat messages stacking. */
const PhoneUI: React.FC<{ x: number; y: number; s?: number; rot?: number; t: number; ring?: boolean }> = ({ x, y, s = 1, rot = 0, t, ring = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-105} y={-215} width={210} height={430} rx={30} fill="#0B0E1A" stroke={INK} strokeWidth={6} />
    <rect x={-88} y={-198} width={176} height={396} rx={20} fill="#101830" />
    <rect x={-30} y={-212} width={60} height={12} rx={6} fill={INK} />
    {ring ? [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 118} -252 Q ${sd * 138} -272 ${sd * 126} -294`} stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.6))} />) : null}
    <rect x={-70} y={-182} width={110} height={36} rx={18} fill={RED} opacity={0.25 + 0.45 * Math.abs(Math.sin(t / 4))} />
    <circle cx={-50} cy={-164} r={8} fill={WHITE} opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 4))} />
    <text x={-36} y={-155} fontFamily={FONT.title} fontWeight={800} fontSize={22} fill={WHITE}>LIVE</text>
    <CountUp x={0} y={-108} t={t} to={891} dur={50} size={28} color={AMBER} suffix=" watching" />
    {[['fan_01', 'WAKE UP'], ['gm_gm', 'GM GM GM'], ['chat_99', 'FIRST!!']].map(([nm, tx], k) => {
      const sc = popS(t - 10 - k * 13);
      return sc <= 0 ? null : (
        <g key={k} transform={`translate(0 ${-52 + k * 78}) scale(${sc})`} opacity={popO(t - 10 - k * 13)}>
          <rect x={-80} y={-27} width={160} height={54} rx={14} fill="#1A2440" stroke="#3A4468" strokeWidth={2.5} />
          <text x={-68} y={-6} fontFamily={FONT.ui} fontSize={14} fill={CYAN}>{nm}</text>
          <text x={-68} y={17} fontFamily={FONT.title} fontWeight={800} fontSize={20} fill={CREAM}>{tx}</text>
        </g>
      );
    })}
  </g>
);

/** The cartoon stadium: a stand of round-headed fans behind a barrier, floodlights, the grass in front. */
const StadiumBG: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill="#12305A" />
    <rect width={1920} height={1080} fill="#1A3E74" opacity={0.7} />
    {[[320, 0.8], [1600, -0.8]].map(([lx, lr], i) => (
      <g key={i} transform={`translate(${lx} 0) rotate(${lr} 0 90)`}>
        <rect x={-8} y={0} width={16} height={170} fill={STEEL} />
        <rect x={-70} y={-36} width={140} height={40} rx={8} fill="#20283C" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((k) => <circle key={k} cx={-40 + k * 40} cy={-16} r={9} fill="#FFF3C4" />)}
        <Glow x={0} y={0} r={240} kind="warm" o={0.2} />
      </g>
    ))}
    {Array.from({ length: 27 }).map((_, i) => {
      const row = Math.floor(i / 9);
      const x = 620 + (i % 9) * 78 + (row % 2) * 30;
      const y = 300 + row * 62 + Math.sin(t / 5 + i) * 4;
      const skin = FAN_SKIN[i % FAN_SKIN.length];
      const kit = FAN_KIT[(i * 3 + 1) % FAN_KIT.length];
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={24 - row * 2} fill={kit} />
          <circle cx={x} cy={y - 16} r={15 - row * 1.2} fill={skin} stroke={INK} strokeWidth={2.5} />
          <path d={`M ${x - 7} ${y - 13} q 7 6 14 0`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </g>
      );
    })}
    <rect x={520} y={452} width={880} height={16} rx={8} fill={STEEL} stroke={INK} strokeWidth={4} />
    <rect x={520} y={468} width={880} height={232} fill="#22406E" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={560 + i * 210} y={520} width={150} height={60} rx={8} fill="#F2ECDC" opacity={0.85} stroke={INK} strokeWidth={3} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <g key={`d${i}`}>{Array.from({ length: 5 }).map((_, k) => <circle key={k} cx={590 + i * 210 + k * 26} cy={550} r={7} fill={i % 2 ? RED : TEAL} />)}</g>
    ))}
    <rect y={700} width={1920} height={380} fill={GREEN2} />
    <rect y={700} width={1920} height={380} fill={GREEN} opacity={0.35} />
    <path d="M 0 700 L 1920 700" stroke={GREEN3} strokeWidth={6} />
    <Dust t={t} seed={12} x0={680} y0={480} w={560} h={200} n={6} o={0.1} />
  </g>
);

/** The sunny (or night) street: shopfronts, trees, the curb the crowd stays behind, a streetlamp at night. */
const StreetBG: React.FC<{ t: number; night?: boolean }> = ({ t, night = false }) => (
  <g>
    <defs>
      <linearGradient id="sdDay" x1="0" y1="0" x2="0" y2="520" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7FC4E4" />
        <stop offset="100%" stopColor={SKY} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill={night ? '#10142C' : 'url(#sdDay)'} />
    {night ? <Stars seed={13} x0={560} y0={40} w={800} h={280} t={t} n={22} o={0.75} /> : null}
    {([[520, '#C98A9E'], [700, '#7FA8C9'], [880, '#D9B475'], [1060, '#9EC9A6'], [1240, '#C97B5A']] as [number, string][]).map(([bx, bc], i) => (
      <g key={i}>
        <rect x={bx} y={300} width={180} height={300} fill={bc} opacity={night ? 0.5 : 0.95} stroke={INK} strokeWidth={5} />
        <path d={`M ${bx - 10} 300 L ${bx + 190} 300 L ${bx + 170} 260 L ${bx + 10} 260 Z`} fill={i % 2 ? RED : TEAL} opacity={night ? 0.45 : 1} stroke={INK} strokeWidth={4} />
        <rect x={bx + 24} y={340} width={132} height={120} fill={night ? '#FFC27A' : '#DDEBF2'} opacity={night ? 0.6 : 0.9} stroke={INK} strokeWidth={4} />
        {night ? <Glow x={bx + 90} y={400} r={110} kind="warm" o={0.22} /> : null}
      </g>
    ))}
    {[[640, 0.9], [1240, 1.05]].map(([tx, ts], i) => (
      <g key={`t${i}`} transform={`translate(${tx} 620) scale(${ts})`}>
        <rect x={-10} y={-40} width={20} height={120} fill={WOOD2} stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-70} r={52} fill="#4C9E58" stroke={GREEN3} strokeWidth={4} />
        <circle cx={-30} cy={-44} r={30} fill={GREEN} stroke={GREEN3} strokeWidth={3} />
        <circle cx={34} cy={-50} r={26} fill={GREEN} stroke={GREEN3} strokeWidth={3} />
      </g>
    ))}
    <rect y={600} width={1920} height={72} fill={night ? '#1A1E36' : '#8A8FA6'} />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={540 + i * 90} y={628} width={46} height={8} rx={4} fill={CREAM} opacity={0.5} />)}
    <rect y={672} width={1920} height={408} fill={night ? '#2A2E44' : '#CFC5A0'} />
    <path d="M 0 672 L 1920 672" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M ${520 + i * 130} 672 L ${420 + i * 130} 1080`} stroke={night ? '#22263C' : '#B8AE8A'} strokeWidth={4} />
    ))}
    <rect x={480} y={646} width={960} height={26} rx={12} fill={night ? '#3A3F5C' : '#DAD2B0'} stroke={INK} strokeWidth={4} />
    <g transform="translate(700 660)">
      <rect x={-7} y={-420} width={14} height={420} rx={6} fill={STEEL} stroke={INK} strokeWidth={3} />
      <path d="M 0 -420 Q 60 -430 70 -400" stroke={STEEL} strokeWidth={10} fill="none" />
      <circle cx={74} cy={-396} r={12} fill={night ? '#FFF3C4' : '#D8D2C0'} stroke={INK} strokeWidth={3} />
      {night ? (
        <g>
          <path d="M 74 -390 L -30 340 L 190 340 Z" fill="#FFF3C4" opacity={0.14} />
          <Glow x={74} y={-390} r={120} kind="warm" o={0.35} />
        </g>
      ) : null}
    </g>
  </g>
);

/** The pitch: mown grass, the goal with its net on the right, the penalty spot. Floodlight cones at night. */
const PitchBG: React.FC<{ t: number; night?: boolean }> = ({ t, night = false }) => (
  <g>
    <rect width={1920} height={1080} fill={night ? '#0C1024' : '#7FC4E4'} />
    {night ? <Stars seed={17} x0={560} y0={30} w={800} h={260} t={t} n={18} o={0.8} /> : null}
    {night ? [[620, -0.5], [1300, 0.5]].map(([fx, fr], i) => (
      <g key={i} transform={`translate(${fx} 40) rotate(${fr} 0 300)`}>
        <rect x={-10} y={0} width={20} height={320} fill={STEEL} />
        <rect x={-60} y={-40} width={120} height={44} rx={8} fill="#20283C" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((k) => <circle key={k} cx={-34 + k * 34} cy={-18} r={8} fill="#FFF3C4" />)}
        <path d="M 0 0 L -220 840 L 260 840 Z" fill="#FFF3C4" opacity={0.1} />
      </g>
    )) : null}
    <rect y={520} width={1920} height={560} fill={GREEN2} />
    {Array.from({ length: 5 }).map((_, i) => (
      <rect key={i} y={520 + i * 112} width={1920} height={56} fill={GREEN} opacity={0.25} />
    ))}
    <path d="M 0 520 L 1920 520" stroke={GREEN3} strokeWidth={6} />
    <g transform="translate(1160 0)">
      <rect x={-10} y={300} width={16} height={330} fill="#F2F2F2" stroke={INK} strokeWidth={4} />
      <rect x={230} y={300} width={16} height={330} fill="#F2F2F2" stroke={INK} strokeWidth={4} />
      <rect x={-10} y={292} width={256} height={16} rx={6} fill="#F2F2F2" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 8 }).map((_, r) => <path key={`h${r}`} d={`M -6 ${316 + r * 38} L 242 ${316 + r * 38}`} stroke="#F2F2F2" strokeWidth={2.5} opacity={0.4} />)}
      {Array.from({ length: 8 }).map((_, c) => <path key={`v${c}`} d={`M ${-2 + c * 35} 300 L ${-2 + c * 35} 630`} stroke="#F2F2F2" strokeWidth={2.5} opacity={0.4} />)}
    </g>
    <ellipse cx={720} cy={800} rx={16} ry={6} fill="#F2F2F2" stroke={GREEN3} strokeWidth={3} />
    <path d="M 560 920 Q 720 840 880 920" stroke="#F2F2F2" strokeWidth={4} fill="none" opacity={0.6} />
  </g>
);

/** The snack table: warm wood, bokeh, a spotlight cone from above. */
const SnackBG: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill="#4E3220" />
    {Array.from({ length: 7 }).map((_, i) => (
      <rect key={i} x={i * 280} y={0} width={270} height={1080} fill={i % 2 ? '#553824' : '#48301D'} />
    ))}
    <path d="M 960 -20 L 620 940 L 1300 940 Z" fill="#FFF3C4" opacity={0.1} />
    <Glow x={960} y={760} r={420} kind="warm" o={0.3} />
    {Array.from({ length: 6 }).map((_, i) => (
      <circle key={i} cx={660 + rnd(31, i) * 600} cy={200 + rnd(32, i) * 300} r={26 + rnd(33, i) * 30} fill="#FFC27A" opacity={0.08 + 0.06 * Math.sin(t / 8 + i)} />
    ))}
  </g>
);

/** A dim wall of scrolling chat pills - behind the LAST STREAMS counter. */
const ChatWallBG: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill="#0A0D1C" />
    {Array.from({ length: 14 }).map((_, i) => {
      const y = ((((i * 140 - t * 3.2) % 1260) + 1260) % 1260) - 90;
      const x = 620 + (i % 3) * 200;
      return (
        <g key={i} opacity={0.16}>
          <rect x={x} y={y} width={170} height={44} rx={22} fill="#1A2440" stroke="#3A4468" strokeWidth={2} />
          <rect x={x + 12} y={y + 12} width={rnd(34, i) * 120 + 20} height={7} rx={3} fill="#4A5678" />
          <rect x={x + 12} y={y + 26} width={rnd(35, i) * 90 + 30} height={7} rx={3} fill="#333E5E" />
        </g>
      );
    })}
  </g>
);

/** The rooftop at sunset: gradient sky, a low sun, the city, a railing. */
const RooftopBG: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="sdSun" x1="0" y1="0" x2="0" y2="620" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3A2450" />
        <stop offset="55%" stopColor="#B85C78" />
        <stop offset="100%" stopColor={SUNSET} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#sdSun)" />
    <circle cx={960} cy={560} r={64} fill="#FFD9A0" opacity={0.95} />
    <Glow x={960} y={560} r={300} kind="warm" o={0.35} />
    {[[560, 90, 200], [660, 70, 140], [740, 100, 220], [850, 80, 150], [940, 96, 190], [1050, 84, 140], [1140, 105, 210], [1250, 90, 150]].map(([bx, bw, bh], i) => (
      <g key={i}>
        <rect x={bx} y={620 - bh} width={bw} height={bh} fill="#241A38" stroke="#1A1228" strokeWidth={3} />
        {rnd(41, i) < 0.6 ? <rect x={bx + 10} y={620 - bh + 16} width={12} height={14} fill="#FFC27A" opacity={0.4 + 0.3 * Math.sin(t / 7 + i)} /> : null}
      </g>
    ))}
    <rect y={620} width={1920} height={460} fill="#2A2040" />
    <path d="M 0 620 L 1920 620" stroke="#1A1228" strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={540 + i * 74} y={560} width={10} height={62} fill="#3A2E52" />)}
    <rect x={520} y={552} width={880} height={14} rx={7} fill="#3A2E52" stroke="#1A1228" strokeWidth={3} />
    <Dust t={t} seed={11} x0={700} y0={300} w={520} h={280} n={6} o={0.12} />
  </g>
);

// ---------- the hook (S1-S3b) ----------

const WAKE: [string, string][] = [['fan_01', 'WAKE UP'], ['gm_gm', 'GM GM GM'], ['chat_99', 'FIRST!!'], ['mod_ali', 'HE LIVE'], ['lurker', 'HELLO??'], ['day1', 'W STREAM']];

/** S1 (0-26): the hook - the title stamps over the dark bedroom; he sleeps sitting up; the alarm is ringing. */
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 736, scale: 1.04, yaw: 0.12, headTilt: 10, expr: 'tired', armL: { a: 46, b: -58 }, armR: { a: 40, b: -52 }, look: -0.2 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.5], [len, 1.42]]))}>
        <RoomBG t={t} k={0} />
        <rect x={1070} y={800} width={160} height={90} rx={10} fill={WOOD} stroke={INK} strokeWidth={5} />
        <AlarmClock x={1150} y={790} s={0.9} t={t} />
        <BedBack />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.5} />
        <BedFront t={t} />
      </g>
      <Lbl x={960} y={128} text="WHAT IF YOU BECAME..." size={30} o={popO(t - 2) * 0.9} ls={5} />
      <Big y={196} size={62} text="ISHOWSPEED" o={popO(t - 3)} />
      <Big y={262} size={46} text="FOR ONE DAY" color={AMBER} o={popO(t - 7)} />
    </>
  );
};

/** S1b (26-96): the reveal - he jolts bolt upright while a chat column races up beside the bed; the room warms. */
export const S1b: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 736, scale: 1.04, yaw: 0.12, headTilt: 10, expr: 'tired', armL: { a: 46, b: -58 }, armR: { a: 40, b: -52 }, look: -0.2 } },
    { f: 8, p: { y: 716, expr: 'shock', armL: { a: 122, b: 30 }, armR: { a: 118, b: 26 }, squash: 0.12, headTilt: -6 } },
    { f: 26, p: { squash: 0, look: -0.65, headTilt: 4 } },
    { f: 46, p: { look: 0.7, headTilt: -4, expr: 'worried' } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 540], [len, 496]]), kf(t, [[0, 1.24], [len, 1.46]]))}>
        <RoomBG t={t} k={0.12 + clamp(t / 60) * 0.3} />
        <rect x={1070} y={800} width={160} height={90} rx={10} fill={WOOD} stroke={INK} strokeWidth={5} />
        <AlarmClock x={1150} y={790} s={0.9} t={t} ring={t < 20} />
        <BedBack />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.5} />
        <BedFront t={t} />
        {WAKE.map(([nm, tx], i) => {
          const y = 300 + ((((i * 120 - t * 5.5) % 720) + 720) % 720);
          const fade = clamp((y - 280) / 70) * clamp((880 - y) / 70);
          return (
            <g key={i} opacity={fade}>
              <ChatMsg x={1146} y={y} name={nm} text={tx} t={t - 4 - i * 5} rot={i % 2 ? 3 : -3} s={0.78} />
            </g>
          );
        })}
      </g>
      <Chip y={884} text="4:02 AM - ALREADY STREAMING" t={t - 26} size={30} color={CYAN2} />
    </>
  );
};

/** S2 (96-160): the phone macro - LIVE badge, the viewer count climbing, pings stacking, the alarm still ringing. */
export const S2: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 560, kf(t, [[0, 1.85], [len, 2.08]]))}>
      <RoomBG t={t} k={0.12} />
      <rect x={820} y={790} width={300} height={110} rx={12} fill={WOOD} stroke={INK} strokeWidth={6} />
      <rect x={830} y={790} width={280} height={16} rx={8} fill="#A06A3C" />
      <PhoneUI x={960} y={560} s={0.98} rot={-4} t={t} />
    </g>
    <Chip y={884} text="MORNING STREAM, DAY ONE" t={t - 34} size={30} color={AMBER} />
  </>
);

/** S3 (160-193): chat bubbles swarm in around his head; his eyes flick side to side tracking them. */
export const S3: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 742, scale: 1.16, yaw: 0.1, expr: 'shock', look: -0.55, armL: { a: 40, b: -30 }, armR: { a: 40, b: -30 } } },
    { f: 14, p: { look: 0.65, headTilt: 4 } },
    { f: 28, p: { look: -0.4, headTilt: -3 } },
  ]);
  return (
    <g transform={camT(960, 500, 1.34)}>
      <RoomBG t={t} k={0.55} />
      <Hero look={SPEED} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [18, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <ChatMsg x={742} y={380} name="fan_01" text="HE'S UP" t={t} rot={-6} />
      <ChatMsg x={1184} y={340} name="gm_gm" text="GM GM GM" t={t - 8} rot={5} />
      <ChatMsg x={730} y={560} name="chat_99" text="FIRST!!" t={t - 16} rot={4} hot />
      <ChatMsg x={1180} y={590} name="mod_ali" text="CLIP IT" t={t - 24} rot={-4} />
    </g>
  );
};

/** S3b (193-257): the ALREADY LIVE? stamp slams across over the swarm; he holds his head. */
export const S3b: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 742, scale: 1.18, yaw: -0.15, expr: 'shock', armL: { a: 70, b: 40 }, armR: { a: 66, b: 36 }, look: -0.5 } },
    { f: 16, p: { look: 0.5, armL: { a: 96, b: 30 }, armR: { a: 92, b: 26 } } },
    { f: 40, p: { look: -0.35, headTilt: 5 } },
  ]);
  return (
    <>
      <g transform={camT(960, 490, kf(t, [[0, 1.3], [len, 1.44]]))}>
        <RoomBG t={t} k={0.7} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.5} />
        <ChatMsg x={742} y={370} name="chat_99" text="FIRST!!" t={t - 2} rot={-5} hot />
        <ChatMsg x={1184} y={330} name="lurker" text="HELLO??" t={t - 12} rot={5} />
        <ChatMsg x={736} y={580} name="day1" text="W STREAM" t={t - 22} rot={4} />
        <ChatMsg x={1188} y={600} name="gm_gm" text="GM GM GM" t={t - 32} rot={-4} />
      </g>
      <Big y={204} size={58} text="ALREADY LIVE?" color="#FF6E5E" o={popO(t - 2)} rot={-3} />
      <Chip y={884} text="LIVE NOW" t={t - 18} size={30} color={RED} />
    </>
  );
};

// ---------- morning (S4-S6) ----------

const CONF = [RED, AMBER, TEAL, CYAN, GOLD];

/** S4 (257-318): 'good morning' lands - the room bursts into a stadium: fans roar, confetti rains, he waves. */
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 806, scale: 1.1, yaw: 0.1, expr: 'happy', armL: { a: 30, b: -14 }, armR: { a: 148, b: 10 }, squash: -0.04 } },
    { f: 20, p: { armR: { a: 128, b: 16 }, headTilt: 5, squash: 0.03 } },
    { f: 38, p: { armR: { a: 152, b: 8 }, headTilt: -4, squash: -0.04 } },
  ]);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.2], [len, 1.34]]))}>
        <StadiumBG t={t} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.6} />
        {Array.from({ length: 22 }).map((_, i) => {
          const y = fallY(t, i, 51);
          const x = 660 + rnd(53, i) * 580;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${t * (2 + rnd(54, i) * 3) + i * 31})`}>
              <rect x={-6} y={-9} width={13} height={19} rx={3} fill={CONF[i % 5]} opacity={0.85} />
            </g>
          );
        })}
        <ChatMsg x={744} y={360} name="chat_99" text="GOOOAL" t={t - 6} rot={-5} hot />
        <ChatMsg x={1186} y={330} name="day1" text="LET'S GOOO" t={t - 20} rot={4} />
        <ChatMsg x={730} y={590} name="mod_ali" text="W IN CHAT" t={t - 34} rot={4} />
      </g>
      <Chip y={884} text="CHAT REACTS" t={t - 12} size={32} color={AMBER} />
    </>
  );
};

/** S4b (318-379): the jumbotron - YOU JUST SCORED AT SAYING GOOD MORNING, 10.0 from the chat; fireworks pop. */
export const S4b: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 500, kf(t, [[0, 1.22], [len, 1.3]]))}>
      <StadiumBG t={t} />
      <rect width={1920} height={1080} fill="#0A0E1E" opacity={0.28} />
      <rect x={660} y={280} width={600} height={380} rx={22} fill="#0B0F1E" stroke={STEEL} strokeWidth={12} />
      <rect x={682} y={302} width={556} height={336} rx={14} fill="#101832" />
      <Lbl x={960} y={340} text="LIVE ON THE BIG SCREEN" size={24} color={CYAN2} o={popO(t - 4)} />
      <Big y={412} size={46} text="YOU JUST SCORED" o={popO(t - 10)} />
      <Big y={478} size={33} text="AT SAYING GOOD MORNING" color={AMBER} o={popO(t - 18)} />
      <Big x={860} y={568} size={54} text="10.0" color={GOLD} o={popO(t - 28)} />
      <Lbl x={1030} y={558} text="FROM THE CHAT" size={22} color={CREAM} o={popO(t - 30)} />
      {([[720, 300, 24], [1200, 280, 40]] as [number, number, number][]).map(([fx, fy, fd], i) => {
        const ft = t - fd;
        if (ft <= 0 || ft >= 26) return null;
        const r = Math.min(90, ft * 9);
        return (
          <g key={i} opacity={1 - ft / 26}>
            <circle cx={fx} cy={fy} r={r} fill="none" stroke={i ? CYAN : AMBER} strokeWidth={5} />
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const a = (k / 6) * Math.PI * 2;
              return <circle key={k} cx={fx + Math.cos(a) * r} cy={fy + Math.sin(a) * r} r={5} fill={i ? CYAN : AMBER} />;
            })}
          </g>
        );
      })}
      <Sparkle x={700} y={250} t={t - 12} s={1.2} />
      <Sparkle x={1220} y={330} t={t - 30} s={1} />
    </g>
    <Lbl x={960} y={884} text="FICTIONAL - IT'S JUST A GREETING" size={26} color={CYAN2} o={popO(t - 22) * 0.95} />
  </>
);

/** S5 (379-432): one slow sip of juice - the glass rides up to his mouth; a TASTE TEST badge loads. */
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 1030, y: 776, scale: 1.12, yaw: -0.18, expr: 'happy', armL: { a: 22, b: -12 }, armR: { a: 34, b: -22 }, look: -0.5 } },
    { f: 20, p: { armR: { a: 118, b: -20 }, headTilt: -6, expr: 'cool' } },
    { f: 40, p: { armR: { a: 128, b: -14 }, headTilt: -8, look: -0.3 } },
  ]);
  return (
    <>
      <g transform={camT(960, 600, kf(t, [[0, 1.14], [len, 1.3]]))}>
        <RoomBG t={t} k={1} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.55} />
        <Juice x={kf(t, [[0, 1120], [20, 1008], [len, 1004]])} y={kf(t, [[0, 560], [20, 506], [len, 510]])} s={0.9} rot={-14} lvl={kf(t, [[0, 0.9], [len, 0.62]])} />
        <ChatMsg x={738} y={400} name="gm_gm" text="HYDRATION" t={t - 8} rot={-5} />
        <ChatMsg x={1178} y={370} name="chat_99" text="SIP CAM" t={t - 24} rot={5} hot />
      </g>
      <Chip y={884} text="TASTE TEST: LOADING" t={t - 28} size={30} color={CYAN2} />
    </>
  );
};

/** S6 (432-493, the replay look): the sip replays under replay bars; the score card slides in: 9.8/10, FICTIONAL. */
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 950, y: 758, scale: 1.18, yaw: -0.22, expr: 'cool', armL: { a: 24, b: -14 }, armR: { a: 124, b: -16 }, headTilt: -7, look: -0.35 } },
    { f: 30, p: { headTilt: -9, look: -0.2, armR: { a: 120, b: -18 } } },
  ]);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.3], [len, 1.36]]))}>
        <RoomBG t={t} k={1} />
        <rect width={1920} height={1080} fill="#101430" opacity={0.3} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.5} />
        <Juice x={1012} y={522} s={0.9} rot={-18} lvl={0.55} />
        <ReplayBars t={t} />
        <ScoreCard x={kf(t, [[8, 1520], [26, 1024]])} y={640} t={t - 8} big="9.8/10" label="ONE SIP OF JUICE" foot="FICTIONAL TASTE TEST" rot={3} w={400} />
        <Sparkle x={708} y={330} t={t - 30} s={1.1} />
      </g>
    </>
  );
};

// ---------- the walk (S7-S10) ----------

/** S7 (493-565): the calm walk - a wide profile walk down the sunny street; nobody has noticed yet. */
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const x = 740 + clamp(t / 72) * 400;
  const pose = walkPose(x, t / 7, 940, 0.98, { expr: 'happy', look: 0.3 }, 1);
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.08], [len, 1.16]]))}>
        <StreetBG t={t} />
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <Dust t={t} seed={22} x0={700} y0={760} w={520} h={220} n={5} o={0.1} />
      </g>
      <Chip y={884} text="CALM WALK (FOR NOW)" t={t - 10} size={32} color={TEAL} />
    </>
  );
};

/** S8 (565-598): the double-take - 3 SECONDS LATER; he gasps: friendly fans at the end of the street. */
export const S8: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 830, y: 806, scale: 1.06, yaw: 0.5, expr: 'happy', armL: { a: 30, b: -14 }, armR: { a: 30, b: -14 }, look: 0.5 } },
    { f: 10, p: { y: 786, expr: 'shock', armL: { a: 96, b: 24 }, armR: { a: 92, b: 20 }, squash: 0.1, headTilt: -8, look: 0.9 } },
    { f: 24, p: { squash: 0, headTilt: 3 } },
  ]);
  return (
    <>
      <g transform={camT(960, 520, 1.3)}>
        <StreetBG t={t} />
        {[1090, 1210].map((fx, i) => <Fan key={i} x={fx} y={640} s={0.56} t={t - i * 3} i={i} wave={1} />)}
        <Hero look={SPEED} pose={pose} shadow={0.55} />
      </g>
      <Big y={210} size={50} text="3 SECONDS LATER" color={AMBER} o={popO(t - 1)} rot={-2} />
    </>
  );
};

/** S9 (598-680): phones up - the fans lift their phones in a ring from the sidewalk; he plays to the lens. */
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 806, scale: 1.04, yaw: 0.1, expr: 'happy', armL: { a: 40, b: -18 }, armR: { a: 40, b: -18 } } },
    { f: 18, p: { armL: { a: 150, b: 6 }, armR: { a: 146, b: 4 }, headTilt: -5, squash: -0.03 } },
    { f: 44, p: { headTilt: 5, squash: 0.02, armL: { a: 140, b: 12 } } },
    { f: 66, p: { armL: { a: 152, b: 4 }, armR: { a: 140, b: 14 } } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.12], [len, 1.26]]))}>
        <StreetBG t={t} />
        {[[700, 648, 0.6], [810, 630, 0.52], [1120, 632, 0.54], [1230, 650, 0.6], [760, 690, 0.68], [1180, 692, 0.66]].map(([fx, fy, fs], i) => (
          <Fan key={i} x={fx} y={fy} s={fs} t={t - 6 - i * 9} i={i + 2} phone={1} />
        ))}
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <ChatMsg x={742} y={380} name="irl_fan" text="CAUGHT HIM" t={t - 26} rot={-5} />
        <ChatMsg x={1184} y={350} name="streetcam" text="NO WAY" t={t - 40} rot={4} hot />
      </g>
      <Chip y={884} text="PHONES UP - SIDEWALK ONLY" t={t - 20} size={30} color={CYAN2} />
    </>
  );
};

/** S9b (680-748): the counter climbs - the walk is officially an IRL stream; HELLO bubbles pop around him. */
export const S9b: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 806, scale: 1.05, yaw: 0.15, expr: 'happy', armL: { a: 34, b: -14 }, armR: { a: 130, b: 10 } } },
    { f: 30, p: { armR: { a: 148, b: 4 }, headTilt: -4 } },
    { f: 52, p: { armR: { a: 126, b: 16 }, headTilt: 4 } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.2], [len, 1.3]]))}>
        <StreetBG t={t} />
        {[[720, 650, 0.58], [1200, 644, 0.56]].map((fx, i) => <Fan key={i} x={fx[0]} y={fx[1]} s={fx[2]} t={t} i={i + 4} phone={1} />)}
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <Bubble x={760} y={430} t={t - 4} text="HELLO!" tail={-1} w={190} />
        <Bubble x={1170} y={400} t={t - 22} text="HELLO!" tail={1} w={190} />
        <Bubble x={960} y={330} t={t - 42} text="HELLO!!" s={1.1} />
      </g>
      <Lbl x={960} y={150} text="IRL VIEWERS" size={28} color={CYAN2} o={popO(t - 6)} ls={5} />
      <CountUp x={960} y={210} t={t - 6} to={24700} dur={46} size={52} color={AMBER} suffix=" watching" />
    </>
  );
};

/** S10 (748-787): the wave - hellos bounce around; he waves back at everyone at once. */
export const S10: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 800, scale: 1.1, yaw: 0.1, expr: 'happy', armL: { a: 36, b: -14 }, armR: { a: 146, b: 6 } } },
    { f: 12, p: { armR: { a: 122, b: 18 }, headTilt: 5 } },
    { f: 26, p: { armR: { a: 150, b: 2 }, headTilt: -5 } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, 1.28)}>
        <StreetBG t={t} />
        {[[730, 648, 0.6], [1190, 642, 0.58], [840, 690, 0.66], [1080, 692, 0.66]].map((fx, i) => (
          <Fan key={i} x={fx[0]} y={fx[1]} s={fx[2]} t={t - i * 4} i={i + 6} phone={1} />
        ))}
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <Sparkle x={1120} y={300} t={t - 6} s={1.1} />
      </g>
      <Chip y={884} text="IRL STREAM: OFFICIALLY LIVE" t={t - 8} size={30} color={RED} />
    </>
  );
};

// ---------- football (S11-S15) ----------

/** S11 (787-844): the mention - a friend leans in with FOOTBALL?; both heads turn toward the pitch. */
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 830, y: 806, scale: 1.04, yaw: 0.1, expr: 'neutral', armL: { a: 30, b: -12 }, armR: { a: 30, b: -12 }, look: -0.3 } },
    { f: 18, p: { look: 0.85, headTilt: 6, expr: 'shock', squash: 0.06 } },
    { f: 40, p: { squash: 0, expr: 'happy', headTilt: -3 } },
  ]);
  const fr = poseAt(t, [
    { f: 0, p: { x: 1130, y: 812, scale: 0.98, yaw: -0.4, armL: { a: 60, b: -40 }, armR: { a: 40, b: -30 }, look: -0.6 } },
    { f: 24, p: { headTilt: -4 } },
  ]);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.16], [len, 1.28]]))}>
        <StreetBG t={t} />
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <Hero look={FRIEND} pose={fr} shadow={0.5} />
        <Bubble x={1100} y={430} t={t - 10} text="FOOTBALL?" tail={1} w={230} />
      </g>
      <Chip y={884} text="SOMEONE SAID THE WORD" t={t - 30} size={30} color={GOLD} />
    </>
  );
};

/** S12 (844-917): the friendly shootout - ball on the spot, the keeper set, everyone grinning. */
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 640, y: 802, scale: 1.0, yaw: 0.6, expr: 'cool', armL: { a: 34, b: -20 }, armR: { a: 26, b: -34 }, look: 0.6 } },
    { f: 30, p: { y: 796, armR: { a: 40, b: -50 }, headTilt: -4, squash: -0.03 } },
    { f: 56, p: { y: 798, squash: 0.02, headTilt: 2 } },
  ]);
  const kp = poseAt(t, [
    { f: 0, p: { x: 1180, y: 786, scale: 0.95, yaw: -0.55, expr: 'smug', armL: { a: 30, b: -30 }, armR: { a: 28, b: -28 }, legL: { a: 10, b: 0 }, legR: { a: -10, b: 0 }, squash: 0.05 } },
    { f: 40, p: { squash: 0.09, headTilt: 3 } },
  ]);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.1], [len, 1.2]]))}>
        <PitchBG t={t} />
        <Hero look={KEEPER} pose={kp} shadow={0.5} />
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <Ball x={720} y={806} s={1.05} rot={t * 0.4} />
        <Sparkle x={960} y={420} t={t - 20} s={1} />
      </g>
      <Chip y={884} text="FRIENDLY SHOOTOUT - FOR FUN" t={t - 16} size={30} color={GREEN} />
    </>
  );
};

/** S13 (917-962): the goal - the kick, the net ripples, GOAL; he knee-slides away in celebration. */
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const fly = clamp(t / 12);
  const bx = 720 + fly * 470;
  const by = 806 - Math.sin(fly * Math.PI * 0.62) * 330 - fly * 8;
  const slide = clamp((t - 16) / 8);
  const pose = poseAt(t, [
    { f: 0, p: { x: 710, y: 796, scale: 1.02, yaw: 0.6, expr: 'cool', armR: { a: 60, b: -60 }, look: 0.7 } },
    { f: 8, p: { armR: { a: 20, b: -80 }, legR: { a: -40, b: 30 }, squash: -0.05 } },
    { f: 18, p: { x: 810 + slide * 190, y: 862 - slide * 26, legL: { a: 66, b: -70 }, legR: { a: -60, b: 46 }, armL: { a: 148, b: 10 }, armR: { a: 150, b: 8 }, tilt: -10, expr: 'happy', headTilt: -8 } },
    { f: 40, p: { x: 810 + slide * 190, y: 862 - slide * 26, tilt: -12, armL: { a: 156, b: 6 }, armR: { a: 158, b: 4 }, headTilt: 4 } },
  ]);
  return (
    <>
      <g transform={camT(940, 560, kf(t, [[0, 1.12], [len, 1.24]]))}>
        <PitchBG t={t} />
        <Hero look={KEEPER} pose={poseAt(t, [
          { f: 0, p: { x: 1180, y: 786, scale: 0.95, yaw: -0.5, expr: 'smug', squash: 0.05 } },
          { f: 8, p: { x: 1240, y: 776, spin: -18, armL: { a: 130, b: 20 }, armR: { a: 120, b: 26 }, expr: 'shock' } },
          { f: 26, p: { spin: -8, armL: { a: 110, b: 30 } } },
        ])} shadow={0.4} />
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        {t < 40 ? <Ball x={bx} y={by} s={1.05} rot={t * 22} /> : null}
        {t >= 12
          ? [0, 1, 2].map((k) => {
              const rp = clamp((t - 12 - k * 5) / 16);
              return rp <= 0 || rp >= 1 ? null : (
                <path key={k} d={`M 1140 ${500 + k * 26} Q 1180 ${480 + k * 26 + rp * 26} 1220 ${500 + k * 26}`} stroke="#F2F2F2" strokeWidth={3} fill="none" opacity={0.7 * (1 - rp)} />
              );
            })
          : null}
        {slide > 0 && slide < 1 ? (
          <g opacity={0.5}>
            {[0, 1, 2].map((k) => <circle key={k} cx={810 + slide * 190 - 30 - k * 26} cy={940 - k * 8} r={9 - k * 2} fill="#F2F2F2" opacity={0.8 - k * 0.2} />)}
          </g>
        ) : null}
        <ChatMsg x={740} y={370} name="fan_01" text="GOAL CAM" t={t - 30} rot={-5} hot />
      </g>
      <Big y={220} size={72} text="GOAL" color={GOLD} o={popO(t - 13)} rot={-4} sw={12} />
    </>
  );
};

/** S14 (962-1028): the miss - the next kick pings off the post and rolls away; comic, safe, keeper relieved. */
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  const up = clamp(t / 20);
  const hit = clamp((t - 20) / 30);
  const bx = t < 20 ? 760 + up * 390 : 1150 - hit * 400;
  const by = t < 20 ? 900 - up * 590 : 310 + hit * hit * 560;
  const pose = poseAt(t, [
    { f: 0, p: { x: 660, y: 796, scale: 1.0, yaw: 0.6, expr: 'cool', armR: { a: 50, b: -60 }, look: 0.7 } },
    { f: 22, p: { expr: 'shock', armL: { a: 90, b: 30 }, armR: { a: 86, b: 26 }, squash: 0.08, headTilt: -6 } },
    { f: 44, p: { expr: 'worried', armR: { a: 116, b: 30 }, look: 0.8, headTilt: 6, squash: 0 } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.16], [len, 1.28]]))}>
        <PitchBG t={t} />
        <Hero look={KEEPER} pose={poseAt(t, [
          { f: 0, p: { x: 1180, y: 786, scale: 0.95, yaw: -0.5, expr: 'smug', squash: 0.05 } },
          { f: 24, p: { expr: 'happy', armL: { a: 40, b: -20 }, armR: { a: 44, b: -16 }, squash: -0.03 } },
        ])} shadow={0.45} />
        <Hero look={SPEED} pose={pose} shadow={0.55} />
        <Ball x={bx} y={by} s={1.05} rot={t * 18} />
        {t > 18 && t < 34 ? (
          <g opacity={1 - (t - 18) / 16}>
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={`M ${1150 + k * 16} ${300 + k * 20} l 26 0 l -8 -8 M ${1150 + k * 16} ${300 + k * 20} l 26 0`} stroke={AMBER} strokeWidth={4} fill="none" strokeLinecap="round" transform={`rotate(${k * 90 - 45} ${1150 + k * 16} ${300 + k * 20})`} />
            ))}
          </g>
        ) : null}
        {t > 30 ? <Sparkle x={700} y={380} t={t - 30} s={0.9} /> : null}
      </g>
      <Big y={220} size={54} text="THE POST SAYS NO" color={CYAN2} o={popO(t - 21)} rot={3} />
      <Lbl x={960} y={884} text="STILL FRIENDLY - STILL SAFE" size={26} color={GREEN} o={popO(t - 34) * 0.95} />
    </>
  );
};

/** S15 (1028-1078, the replay look): DRAMATIC REPLAY - the miss again in slow motion under the replay bars. */
export const S15: React.FC<ShotProps> = ({ t, len }) => {
  const fly = clamp(t / 34);
  const bx = 900 + fly * 250;
  const by = 700 - fly * 390;
  const pose = poseAt(t, [
    { f: 0, p: { x: 660, y: 796, scale: 1.0, yaw: 0.6, expr: 'shock', armL: { a: 90, b: 30 }, armR: { a: 86, b: 26 }, squash: 0.08, headTilt: -6, look: 0.8 } },
  ]);
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.22], [len, 1.34]]))}>
        <PitchBG t={t} />
        <rect width={1920} height={1080} fill="#101430" opacity={0.28} />
        <Hero look={KEEPER} pose={{ ...poseAt(t, [{ f: 0, p: { x: 1180, y: 786, scale: 0.95, yaw: -0.5, expr: 'smug', squash: 0.05 } }]) }} shadow={0.4} />
        <Hero look={SPEED} pose={pose} shadow={0.5} />
        <Ball x={bx} y={by} s={1.05} rot={t * 6} />
        <ReplayBars t={t} />
      </g>
      <Big y={228} size={52} text="DRAMATIC REPLAY" color={CYAN2} o={popO(t - 2)} rot={-2} />
      <Lbl x={960} y={884} text="SLOW MOTION x0.1 - FICTIONAL" size={26} color={CYAN} o={popO(t - 12) * 0.95} />
    </>
  );
};

// ---------- the snack (S16-S18b) ----------

const NOTES = ['#FFC55C', '#5BE8FF', '#FF6E5E', '#9BF2FF'];

/** A floating music note for the dance beats. */
const Note: React.FC<{ x: number; y: number; t: number; i: number; s?: number }> = ({ x, y, t, i, s = 1 }) => {
  const p = clamp(t / 34);
  if (p <= 0 || p >= 1) return null;
  return (
    <g transform={`translate(${x + Math.sin(p * 5 + i) * 18} ${y - p * 130}) rotate(${Math.sin(p * 4 + i * 2) * 14}) scale(${s})`} opacity={1 - p}>
      <ellipse cx={0} cy={18} rx={11} ry={8} fill={NOTES[i % 4]} transform={`rotate(-18 0 18)`} />
      <path d="M 10 16 L 10 -14 L 22 -10" stroke={NOTES[i % 4]} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** S16 (1078-1149): the arrival - the tiny local snack lands on a plate far too big for it; steam of glory. */
export const S16: React.FC<ShotProps> = ({ t, len }) => {
  const land = clamp((t - 6) / 8);
  const y = 380 + land * land * 350;
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.3], [len, 1.5]]))}>
        <SnackBG t={t} />
        <ellipse cx={960} cy={840} rx={230} ry={66} fill="#EDE8DE" stroke={INK} strokeWidth={6} />
        <ellipse cx={960} cy={834} rx={200} ry={54} fill="#F6F2E6" opacity={0.7} />
        <Snack x={960} y={y} s={1.1 + (1 - land) * 0.1} rot={Math.sin(t * 1.4) * (1 - land) * 10} />
        {[0, 1, 2].map((k) => {
          const sp = ((t + k * 22) % 66) / 66;
          return sp > 0 ? (
            <path key={k} d={`M ${930 + k * 30} ${y - 44 - sp * 60} q 8 -14 0 -26 q -8 -12 2 -22`} stroke="#EDE8DE" strokeWidth={4} fill="none" opacity={0.5 * (1 - sp)} strokeLinecap="round" />
          ) : null;
        })}
        <Sparkle x={780} y={620} t={t - 16} s={1.1} />
        <Sparkle x={1150} y={580} t={t - 30} s={0.9} />
        <Glow x={960} y={780} r={200} kind="warm" o={0.25} />
      </g>
      <Chip y={884} text="THE LOCAL SNACK" t={t - 14} size={32} color={GOLD} />
      <Lbl x={960} y={150} text="SERVED WITH CEREMONY" size={26} color={CREAM} o={popO(t - 26) * 0.9} />
    </>
  );
};

/** S17 (1149-1202): first bite - shock; the shake; crumbs everywhere. */
export const S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 790, scale: 1.3, yaw: -0.15, expr: 'cool', armR: { a: 120, b: -20 }, headTilt: -6, look: -0.4 } },
    { f: 14, p: { expr: 'shock', armR: { a: 128, b: -14 }, headTilt: -14, squash: 0.1, look: -0.6 } },
    { f: 34, p: { squash: 0, headTilt: -8, expr: 'shock' } },
  ]);
  return (
    <>
      <g transform={camT(960, 600, kf(t, [[0, 1.3], [len, 1.42]]))}>
        <SnackBG t={t} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.5} />
        <Snack x={kf(t, [[0, 1010], [14, 992]])} y={kf(t, [[0, 640], [14, 612]])} s={0.95} rot={-10} bite={t > 12 ? 1 : 0} biteColor="#E2B48C" />
        {t > 12
          ? [0, 1, 2, 3, 4].map((k) => {
              const cp = clamp((t - 12 - k * 3) / 30);
              return cp <= 0 || cp >= 1 ? null : (
                <circle key={k} cx={990 + rnd(61, k) * 120 - 60 + cp * 60} cy={580 + cp * cp * 300} r={4 + rnd(62, k) * 4} fill="#E8B45C" opacity={1 - cp} />
              );
            })
          : null}
        <ChatMsg x={742} y={400} name="foodie_9" text="HIS FACE" t={t - 24} rot={-5} hot />
      </g>
      <Big y={210} size={56} text="FIRST BITE: SHOCK" o={popO(t - 14)} rot={-2} />
    </>
  );
};

/** S18 (1202-1279): second bite - dance; the little happy dance with notes floating off him. */
export const S18: React.FC<ShotProps> = ({ t, len }) => {
  const bob = Math.sin(t / 4);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 800, scale: 1.12, yaw: 0.1, expr: 'happy', armL: { a: 40, b: -20 }, armR: { a: 40, b: -20 } } },
    { f: 10, p: { armL: { a: 150, b: 8 }, armR: { a: 26, b: -12 }, headTilt: -8, squash: -0.04, look: -0.3 } },
    { f: 28, p: { armL: { a: 30, b: -16 }, armR: { a: 152, b: 6 }, headTilt: 8, squash: 0.04, look: 0.3 } },
    { f: 46, p: { armL: { a: 150, b: 8 }, armR: { a: 26, b: -12 }, headTilt: -8, squash: -0.04 } },
    { f: 64, p: { armL: { a: 30, b: -16 }, armR: { a: 152, b: 6 }, headTilt: 8, squash: 0.04 } },
  ]);
  return (
    <>
      <g transform={camT(960, 580, kf(t, [[0, 1.24], [len, 1.36]]))}>
        <SnackBG t={t} />
        <Hero look={SPEED} pose={{ ...pose, y: pose.y + bob * 4 }} rimId="rimR" shadow={0.55} />
        <Snack x={840} y={kf(t, [[0, 640], [16, 560]])} s={0.9} rot={-30} bite={t > 6 ? 2 : 1} biteColor="#E2B48C" />
        {[0, 1, 2, 3].map((k) => <Note key={k} x={780 + k * 62} y={430 + (k % 2) * 60} t={t - 12 - k * 14} i={k} s={1 + (k % 2) * 0.2} />)}
        <ChatMsg x={1160} y={380} name="chat_99" text="THE DANCE" t={t - 30} rot={4} />
      </g>
      <Chip y={884} text="SECOND BITE = DANCE" t={t - 10} size={32} color={RED} />
    </>
  );
};

/** S18b (1279-1408): the meter pegs - chat spams emojis while the review meter wobbles past MAX; a 10/10 sticker. */
export const S18b: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 802, scale: 1.06, yaw: 0.1, expr: 'happy', armL: { a: 120, b: 10 }, armR: { a: 116, b: 8 } } },
    { f: 24, p: { armL: { a: 150, b: 6 }, armR: { a: 40, b: -16 }, headTilt: -6, squash: -0.03 } },
    { f: 52, p: { armL: { a: 40, b: -16 }, armR: { a: 150, b: 6 }, headTilt: 6, squash: 0.03 } },
    { f: 80, p: { armL: { a: 150, b: 6 }, armR: { a: 40, b: -16 }, headTilt: -6, squash: -0.03 } },
    { f: 108, p: { armL: { a: 40, b: -16 }, armR: { a: 150, b: 6 }, headTilt: 6, squash: 0.03 } },
  ]);
  const meter = Math.min(1, 0.62 + 0.13 * Math.sin(t / 7) + 0.09 * Math.sin(t / 3) + t / 900);
  const pegged = t > 76;
  const kinds: ('star' | 'laugh' | 'heart' | 'fire' | 'clap')[] = ['star', 'laugh', 'heart', 'fire', 'clap'];
  const spots: [number, number][] = [[740, 400], [1170, 380], [720, 580], [1200, 570], [800, 330], [1120, 320], [760, 700], [1170, 690]];
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.2], [len, 1.32]]))}>
        <SnackBG t={t} />
        <Hero look={SPEED} pose={{ ...pose, y: pose.y + Math.sin(t / 4) * 4 }} rimId="rimR" shadow={0.55} />
        {spots.map(([ex, ey], k) => <Emoji key={k} x={ex} y={ey} t={t - 8 - k * 11} kind={kinds[k % 5]} s={0.8 + (k % 3) * 0.12} rot={k % 2 ? 8 : -8} />)}
        {t > 60 ? <Emoji x={960} y={310} t={t - 60} kind="clap" s={1.2} /> : null}
      </g>
      {/* the review meter, in film space */}
      <g opacity={popO(t - 4)}>
        <rect x={680} y={640} width={560} height={54} rx={27} fill="#101623" stroke={GOLD} strokeWidth={5} />
        <rect x={688} y={648} width={Math.max(8, 544 * meter)} height={38} rx={19} fill={pegged ? RED : AMBER} opacity={pegged ? 0.85 + 0.15 * Math.sin(t / 2) : 1} />
        <Lbl x={960} y={616} text="SNACK REVIEW METER" size={28} color={CREAM} ls={4} />
        <Big x={1200} y={706} size={40} text="MAX" color={RED} o={pegged ? popO(t - 76) : 0} rot={10} sw={7} />
      </g>
      <g transform={`rotate(${Math.sin(t / 6) * 8} 1130 240)`} opacity={popO(t - 30)}>
        <circle cx={1130} cy={240} r={64} fill={GOLD} stroke={INK} strokeWidth={5} />
        <text x={1130} y={252} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={44} fill={INK}>10/10</text>
      </g>
      <Lbl x={960} y={884} text="FICTIONAL REVIEW - REAL BUNS TOO" size={24} color={CYAN2} o={popO(t - 44) * 0.9} />
    </>
  );
};

// ---------- sunset to night (S19-S24) ----------

const SIGN_CHATS: [string, string][] = [['night_owl', 'DON\'T GO'], ['chat_99', 'PLS STAY'], ['gm_gm', 'ONE MORE'], ['day1', 'W DAY'], ['lurker', 'ALREADY?']];

/** S19 (1408-1503): the sign-off - sunset on the rooftop; he waves: STREAM'S OVER; chat keeps rolling anyway. */
export const S19: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 812, scale: 1.06, yaw: 0.1, expr: 'happy', armL: { a: 34, b: -14 }, armR: { a: 140, b: 8 } } },
    { f: 20, p: { armR: { a: 118, b: 18 }, headTilt: 6 } },
    { f: 44, p: { armR: { a: 146, b: 4 }, headTilt: -6 } },
    { f: 68, p: { armR: { a: 120, b: 16 }, headTilt: 5 } },
    { f: 90, p: { armR: { a: 144, b: 6 }, headTilt: -4 } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.14], [len, 1.3]]))}>
        <RooftopBG t={t} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.6} />
        {SIGN_CHATS.map(([nm, tx], i) => {
          const y = 300 + ((((i * 150 - t * 4.5) % 750) + 750) % 750);
          const fade = clamp((y - 280) / 70) * clamp((900 - y) / 70);
          return (
            <g key={i} opacity={fade * 0.95}>
              <ChatMsg x={i % 2 ? 1186 : 734} y={y} name={nm} text={tx} t={t - 6 - i * 6} rot={i % 2 ? 3 : -3} s={0.8} hot={i < 3} />
            </g>
          );
        })}
      </g>
      <Big y={210} size={56} text="STREAM'S OVER" color="#FF8A5C" o={popO(t - 40)} rot={-2} />
      <Chip y={884} text="THE SIGN-OFF (ALLEGEDLY)" t={t - 16} size={30} color={SUNSET} />
    </>
  );
};

/** S20 (1503-1584): chat begs - ONE MORE MINUTE pills swarm; he looks at the phone, torn. */
export const S20: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 806, scale: 1.08, yaw: 0.1, expr: 'happy', armL: { a: 40, b: -18 }, armR: { a: 120, b: -20 }, look: -0.5 } },
    { f: 24, p: { look: -0.75, headTilt: 8, expr: 'worried', armR: { a: 96, b: -30 } } },
    { f: 50, p: { look: 0.6, headTilt: -6, expr: 'cool' } },
    { f: 70, p: { look: -0.6, headTilt: 5, expr: 'worried' } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.2], [len, 1.32]]))}>
        <RooftopBG t={t} />
        <rect width={1920} height={1080} fill="#1A1030" opacity={0.35} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.5} />
        <ChatMsg x={740} y={400} name="night_owl" text="ONE MORE MINUTE" t={t - 4} rot={-4} hot />
        <ChatMsg x={1184} y={440} name="chat_99" text="PLS PLS PLS" t={t - 20} rot={4} hot />
        <ChatMsg x={760} y={590} name="gm_gm" text="DON'T END IT" t={t - 38} rot={-3} />
        <ChatMsg x={1160} y={610} name="day1" text="5 MINUTES ONLY" t={t - 54} rot={3} />
      </g>
      <Big y={210} size={48} text="ONE MORE MINUTE?" color={GOLD} o={popO(t - 8)} rot={-2} />
    </>
  );
};

/** S21 (1584-1605): the tour - one more minute becomes a night food tour; he points at the glowing stall. */
export const S21: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 820, y: 802, scale: 1.02, yaw: 0.55, expr: 'happy', armL: { a: 30, b: -14 }, armR: { a: 96, b: -18 }, look: 0.7 } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, 1.26)}>
        <StreetBG t={t} night />
        <g transform="translate(1120 660)">
          <rect x={-90} y={-160} width={180} height={160} rx={8} fill="#3A2E52" stroke={INK} strokeWidth={5} />
          <path d="M -104 -160 L 104 -160 L 88 -196 L -88 -196 Z" fill={RED} stroke={INK} strokeWidth={4} />
          <rect x={-70} y={-140} width={140} height={80} rx={6} fill="#FFC27A" opacity={0.85} />
          <Glow x={0} y={-100} r={150} kind="warm" o={0.4} />
          {t > 6 ? <Sparkle x={0} y={-210} t={t - 6} s={0.9} /> : null}
        </g>
        <Hero look={SPEED} pose={pose} shadow={0.5} />
      </g>
      <Chip y={884} text="THE TOUR (MINUTE 2)" t={t - 4} size={30} color={AMBER} />
    </>
  );
};

/** S22 (1605-1632): the rematch - the ball, the glove, quick cuts. */
export const S22: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 700, y: 796, scale: 1.0, yaw: 0.6, expr: 'cool', armL: { a: 34, b: -20 }, armR: { a: 26, b: -34 }, look: 0.6, squash: -0.03 } },
    { f: 14, p: { squash: 0.04, headTilt: -3 } },
  ]);
  return (
    <>
      <g transform={camT(960, 540, 1.3)}>
        <PitchBG t={t} night />
        <Hero look={KEEPER} pose={poseAt(t, [
          { f: 0, p: { x: 1180, y: 782, scale: 0.95, yaw: -0.55, expr: 'smug', squash: 0.09, armL: { a: 40, b: -36 }, armR: { a: 38, b: -34 } } },
        ])} shadow={0.4} />
        <Hero look={SPEED} pose={pose} shadow={0.5} />
        <Ball x={720} y={802} s={1.05} rot={t * 0.5} />
      </g>
      <Big y={220} size={64} text="REMATCH" color={GOLD} o={popO(t - 1)} rot={-3} />
      <Lbl x={960} y={884} text="FRIENDLY REMATCH - STILL SAFE" size={26} color={GREEN} o={popO(t - 12) * 0.95} />
    </>
  );
};

/** S23 (1632-1689): the dance - a little dance under the streetlamp, notes drifting up. */
export const S23: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 802, scale: 1.06, yaw: 0.1, expr: 'happy', armL: { a: 40, b: -20 }, armR: { a: 40, b: -20 } } },
    { f: 10, p: { armL: { a: 148, b: 8 }, armR: { a: 28, b: -14 }, headTilt: -8, squash: -0.04, look: -0.3 } },
    { f: 28, p: { armL: { a: 30, b: -16 }, armR: { a: 150, b: 6 }, headTilt: 8, squash: 0.04, look: 0.3 } },
    { f: 46, p: { armL: { a: 148, b: 8 }, armR: { a: 28, b: -14 }, headTilt: -8, squash: -0.04 } },
  ]);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.22], [len, 1.34]]))}>
        <StreetBG t={t} night />
        <Hero look={SPEED} pose={{ ...pose, y: pose.y + Math.sin(t / 4) * 5 }} rimId="rimR" shadow={0.5} />
        {[0, 1, 2, 3, 4].map((k) => <Note key={k} x={780 + (k % 3) * 90} y={420 + (k % 2) * 50} t={t - 10 - k * 9} i={k} s={1 + (k % 2) * 0.15} />)}
      </g>
      <Chip y={884} text="DANCE BREAK #3" t={t - 8} size={30} color={CYAN2} />
    </>
  );
};

/** S24 (1689-1719): the counter - LAST STREAMS: 4 ticks up over the scrolling chat wall. */
export const S24: React.FC<ShotProps> = ({ t }) => (
  <>
    <ChatWallBG t={t} />
    <g transform={camT(960, 540, 1.2)}>
      <rect x={740} y={360} width={440} height={300} rx={20} fill="#0C1122" opacity={0.85} stroke={RED} strokeWidth={6} />
      <Lbl x={960} y={430} text="LAST STREAMS" size={34} color={CYAN2} ls={6} />
      <CountUp x={960} y={540} t={t} to={4} dur={14} size={110} color={RED} />
      <Lbl x={960} y={620} text="AND COUNTING" size={26} color={AMBER} o={popO(t - 16) * 0.9} />
    </g>
    <Chip y={884} text="IT'S NOT THE LAST ONE" t={t - 8} size={30} color={RED} />
  </>
);

// ---------- midnight (S25-S28) ----------

/** S25 (1719-1788): the collapse - midnight; he flops backward onto the bed and the duvet swallows him. */
export const S25: React.FC<ShotProps> = ({ t, len }) => {
  const flop = clamp((t - 12) / 10);
  const settleF = clamp((t - 24) / 12);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 806, scale: 1.04, yaw: 0.1, expr: 'tired', armL: { a: 50, b: -40 }, armR: { a: 46, b: -36 }, headTilt: 8, look: -0.4 } },
    { f: 10, p: { armL: { a: 120, b: 20 }, armR: { a: 116, b: 16 }, expr: 'dizzy', squash: -0.05 } },
    { f: 22, p: { x: 960 - flop * 40, y: 790 + flop * 40, spin: -96 * flop, expr: 'tired', headTilt: 6 } },
  ]);
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.1], [22, 1.02], [len, 1.06]]))}>
        <RoomBG t={t} k={0} />
        <rect x={1070} y={800} width={160} height={90} rx={10} fill={WOOD} stroke={INK} strokeWidth={5} />
        <g opacity={0.9}>
          <rect x={1130} y={812} width={80} height={14} rx={7} fill="#0B0E1A" stroke={INK} strokeWidth={3} />
          <rect x={1138} y={806} width={64} height={8} rx={4} fill={CYAN} opacity={0.35 + 0.2 * Math.sin(t / 5)} />
        </g>
        <BedBack />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.4} />
        <BedFront t={t} />
        {t > 20 && t < 34 ? <Dust t={t - 20} seed={41} x0={820} y0={700} w={280} h={120} n={8} o={0.25} /> : null}
      </g>
      <Chip y={884} text={`MIDNIGHT${settleF >= 1 ? ' - DAY OVER (SORT OF)' : ''}`} t={t - 8} size={30} color={CYAN2} />
      <Big y={220} size={44} text="THE COLLAPSE" color="#8B8FD8" o={popO(t - 3) * (t > 30 ? clamp(1 - (t - 30) / 14) : 1)} rot={-3} />
    </>
  );
};

/** S26 (1788-1835): the chat glow - the phone lights his tired face from below; chat is still awake. */
export const S26: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 940, y: 742, scale: 1.14, yaw: 0.1, expr: 'tired', armL: { a: 80, b: -50 }, armR: { a: 76, b: -46 }, headTilt: 10, look: -0.3 } },
    { f: 26, p: { look: 0.4, headTilt: 6 } },
  ]);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.32], [len, 1.46]]))}>
        <RoomBG t={t} k={0} />
        <rect width={1920} height={1080} fill="#06070F" opacity={0.3} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.35} />
        <g transform="translate(1046 690) rotate(-8)">
          <rect x={-46} y={-84} width={92} height={168} rx={14} fill="#0B0E1A" stroke={INK} strokeWidth={5} />
          <rect x={-38} y={-76} width={76} height={152} rx={10} fill="#13203C" />
          {[[0, 'STILL UP?'], [1, 'GO NAP'], [2, 'noooo stay']].map(([k, tx], i) => (
            <g key={i} transform={`translate(0 ${-58 + Number(k) * 48})`} opacity={popO(t - 6 - i * 10)}>
              <rect x={-32} y={-18} width={64} height={34} rx={10} fill="#1A2440" stroke="#3A4468" strokeWidth={2} />
              <text y={6} textAnchor="middle" fontFamily={FONT.ui} fontSize={12} fill={Number(k) === 2 ? CREAM : CYAN}>{tx as string}</text>
            </g>
          ))}
          <Glow x={0} y={0} r={130} kind="cool" o={0.3} />
        </g>
        {t > 18 ? <Sparkle x={780} y={520} t={t - 18} s={0.8} /> : null}
      </g>
      <Chip y={884} text="CHAT: STILL AWAKE" t={t - 10} size={30} color={CYAN} />
    </>
  );
};

/** S27 (1835-1928): the choice - two glowing options hover; his hand can't decide. */
export const S27: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 838, scale: 0.92, yaw: 0.1, expr: 'tired', armL: { a: 40, b: -20 }, armR: { a: 118, b: -10 }, look: -0.5, headTilt: 8 } },
    { f: 30, p: { look: 0.5, armR: { a: 108, b: -20 } } },
    { f: 56, p: { look: -0.5, armR: { a: 122, b: -4 } } },
    { f: 78, p: { look: 0, headTilt: 0, expr: 'worried', armR: { a: 112, b: -14 } } },
  ]);
  const pick = Math.sin(t / 10);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.24], [len, 1.38]]))}>
        <RoomBG t={t} k={0} />
        <rect width={1920} height={1080} fill="#06070F" opacity={0.25} />
        <Stars seed={27} x0={700} y0={200} w={520} h={260} t={t} n={12} o={0.5} />
        <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.35} />
      </g>
      {/* the two options, in film space */}
      <g>
        {([['STREAM ON', 796, RED, pick > 0], ['TAKE THE NAP', 1124, CYAN, pick <= 0]] as [string, number, string, boolean][]).map(([tx, bx, col, hot], i) => (
          <g key={i} transform={`translate(0 ${(1 - popO(t - 6 - i * 14)) * 30})`} opacity={popO(t - 6 - i * 14)}>
            <rect x={bx - 130} y={380} width={260} height={110} rx={26} fill={hot ? col : '#101623'} opacity={hot ? 0.9 : 0.85} stroke={col} strokeWidth={5} />
            <text x={bx} y={448} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={40} fill={hot ? INK : CREAM}>{tx}</text>
            {hot ? <Glow x={bx} y={435} r={150} kind={col === RED ? 'red' : 'cool'} o={0.35} /> : null}
          </g>
        ))}
        <Lbl x={960} y={330} text="THE CHOICE" size={30} color={CREAM} o={popO(t - 2)} ls={6} />
      </g>
      <Chip y={884} text="PICK ONE - THE COMMENTS DECIDE" t={t - 30} size={30} color={GOLD} />
    </>
  );
};

/** S28 (1928-2258): the end card background - he sleeps, the moon watches, one last ping. The engine draws the card. */
export const S28: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 920, y: 812, scale: 1.04, spin: -96, expr: 'tired', headTilt: 6, armL: { a: 120, b: 20 }, armR: { a: 116, b: 16 } } },
  ]);
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.06], [len, 1.14]]))}>
      <RoomBG t={t} k={0} />
      <rect width={1920} height={1080} fill="#05060E" opacity={0.2} />
      <rect x={1070} y={800} width={160} height={90} rx={10} fill={WOOD} stroke={INK} strokeWidth={5} />
      <rect x={1130} y={812} width={80} height={14} rx={7} fill="#0B0E1A" stroke={INK} strokeWidth={3} />
      <rect x={1138} y={806} width={64} height={8} rx={4} fill={CYAN} opacity={0.3 + 0.25 * Math.abs(Math.sin(t / 40))} />
      <BedBack />
      <Hero look={SPEED} pose={pose} rimId="rimR" shadow={0.3} />
      <BedFront t={t} />
      {t > 40 && t % 90 < 2 ? <Sparkle x={1160} y={780} t={t % 90} s={0.7} /> : null}
    </g>
  );
};

import React from 'react';
import {
  Hero, poseAt, faceAt, kf, clamp, easeOut, rnd, camT, settle, walkPose,
  LOOKS, Glow, Dust, Stars, CountUp, Sparkle, Mug, ShotProps,
} from '../../engine';
import { FONT } from '../../engine/fonts';

// "AI built the boom. Then AI made the memes." - the Barely Makes Sense cut of the Jensen Huang tech roller
// coaster. A full-bleed vertical episode (1080x1920): the engine's Vertical frame centre-crops the film's middle
// column (film x 656..1264 survives), so every shot keeps its action inside that column, in-scene type sits at
// x 960 above film y ~910, and the caption pill owns film y >= 956. The espionage angle stays attributed on screen
// (ACKNOWLEDGED / REPORTED / SUSPECTED - NOT PROVEN / DENIED / INVESTIGATING); the woman is never shown or named;
// every poster, meme and UI string is an original joke drawn for this episode. Chapters: the hook (S1-S3),
// 1993 to the boom (S4-S8), the headlines (S9-S14), the meme wave (S15-S18b), the resignation (S19-S22),
// what happens next (S23-S27), your chair (S28-S31).

const CEO = LOOKS.ceo;
const EXEC = LOOKS.exec;
// the same cartoon, decades earlier: identical rig, dark hair
const FOUNDER: typeof CEO = { ...CEO, hair: '#3A3438' };

const INK = '#0E1220';
const CREAM = '#F6EFE3';
const GREEN = '#6FE04B';
const GREEN2 = '#2E8F3C';
const GREEN3 = '#1B5A28';
const CYAN = '#5BE8FF';
const CYAN2 = '#9BF2FF';
const AMBER = '#FFC55C';
const CORAL = '#FF6E5E';
const CORAL2 = '#FFB199';
const GOLD = '#E9C46A';
const TEAL = '#2FB7A6';
const RED = '#E85D4A';
const NAVY = '#141C30';
const NAVY2 = '#0B101E';
const WALLC = '#1B2540';
const WOOD = '#8A5A32';
const WOOD2 = '#6B4322';
const STEEL = '#3A4452';
const STEEL2 = '#242C38';
const TAN = '#D9B475';
const PAPER = '#F2ECDC';

/** Big stroked display type in the title face - the episode's kinetic type (film space). */
const Big: React.FC<{ x?: number; y: number; size: number; text: string; color?: string; o?: number; rot?: number; sw?: number }> = ({ x = 960, y, size, text, color = '#FFFFFF', o = 1, rot = 0, sw = 10 }) => (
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

/** Wraps a short string into lines of about n characters, for posters and phone screens. */
const wrap = (s: string, n: number): string[] => {
  const out: string[] = [];
  let cur = '';
  for (const w of s.split(' ')) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > n && cur) {
      out.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) out.push(cur);
  return out;
};

/** Pop scale and opacity: nothing before t=0, then past 1 with a tiny overshoot. */
const popS = (t: number, d = 7): number => (t < 0 ? 0 : t < d ? 0.55 + 0.45 * easeOut(t / d) + settle(t, 0.1, 2.4, 4) : 1);
const popO = (t: number, d = 7): number => (t < 0 ? 0 : t < d ? easeOut(t / d) : 1);

// ---------- sets ----------

/** The city seen through the CEO office window (the window is exactly the film's middle column). */
const CityWindow: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="mfWin" x1="0" y1="60" x2="0" y2="640" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#080D26" />
        <stop offset="62%" stopColor="#15224A" />
        <stop offset="100%" stopColor="#3A4478" />
      </linearGradient>
    </defs>
    <rect x={640} y={60} width={608} height={580} fill="url(#mfWin)" />
    <Stars t={t} seed={7} x0={656} y0={80} w={576} h={180} n={24} o={0.7} />
    {Array.from({ length: 7 }).map((_, i) => {
      const bw = 58 + rnd(11, i) * 46;
      const bx = 660 + i * 84 + rnd(12, i) * 10;
      const bh = 140 + rnd(13, i) * 190;
      return (
        <g key={`b${i}`}>
          <rect x={bx} y={640 - bh} width={bw} height={bh} fill="#0E1730" />
          {[0, 1, 2, 3].map((r) =>
            rnd(14, i * 7 + r) < 0.6 ? <rect key={r} x={bx + 10} y={640 - bh + 16 + r * 30} width={12} height={14} fill="#FFC27A" opacity={0.45 + rnd(15, i + r) * 0.5} /> : null,
          )}
        </g>
      );
    })}
    {Array.from({ length: 4 }).map((_, i) => {
      const bw = 92 + rnd(21, i) * 52;
      const bx = 664 + i * 152;
      const bh = 210 + rnd(22, i) * 230;
      return (
        <g key={`f${i}`}>
          <rect x={bx} y={640 - bh} width={bw} height={bh} fill="#0A1126" />
          {[0, 1, 2, 3, 4].map((r) =>
            rnd(23, i * 9 + r) < 0.5 ? <rect key={r} x={bx + 18 + (r % 2) * 44} y={640 - bh + 22 + r * 40} width={16} height={18} fill="#FFD9A0" opacity={0.35 + rnd(24, i * 3 + r) * 0.5} /> : null,
          )}
        </g>
      );
    })}
    <Glow x={960} y={610} r={210} kind="warm" o={0.15} />
  </g>
);

/** The night CEO office: dark walls, the column window, a warm pool of desk light. */
const OfficeBG: React.FC<{ t: number; warm?: number; dim?: number }> = ({ t, warm = 1, dim = 0 }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill={NAVY2} />
    <rect x={0} y={0} width={1920} height={1080} fill={WALLC} opacity={0.72} />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={40 + i * 220} y={0} width={4} height={760} fill="#0E1526" opacity={0.5} />
    ))}
    <CityWindow t={t} />
    <rect x={640} y={60} width={608} height={580} fill="none" stroke={INK} strokeWidth={12} />
    <rect x={944} y={60} width={12} height={580} fill={INK} />
    <rect x={640} y={344} width={608} height={12} fill={INK} />
    <rect x={0} y={740} width={1920} height={340} fill="#10141F" />
    <path d="M 0 740 L 1920 740" stroke="#1C2334" strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${260 + i * 420} 1080 L ${540 + i * 320} 744`} stroke="#161C2B" strokeWidth={5} opacity={0.7} />
    ))}
    <Glow x={960} y={720} r={480} kind="warm" o={0.2 * warm} />
    <rect x={0} y={0} width={1920} height={1080} fill="#05070F" opacity={0.55 * dim} />
    <Dust t={t} seed={4} x0={680} y0={200} w={560} h={520} n={8} o={0.14} />
  </g>
);

/** The CEO desk, front-on: a slab with a modesty panel. */
const CeDesk: React.FC<{ y?: number; x?: number }> = ({ y = 770, x = 960 }) => (
  <g>
    <ellipse cx={x} cy={y + 128} rx={500} ry={22} fill="#000" opacity={0.3} />
    <rect x={x - 470} y={y} width={940} height={30} rx={8} fill={WOOD} stroke={INK} strokeWidth={6} />
    <rect x={x - 470} y={y + 30} width={940} height={86} rx={6} fill={WOOD2} stroke={INK} strokeWidth={6} />
    <rect x={x - 200} y={y + 54} width={400} height={8} rx={4} fill="#4E3018" opacity={0.8} />
  </g>
);

/** The GPU card, the episode's star prop: green PCB, two spinning fans, gold fingers. */
export const Gpu: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number; rot?: number; fanSpeed?: number }> = ({ x, y, s = 1, t, glow = 0, rot = 0, fanSpeed = 8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0.01 ? <circle cx={0} cy={10} r={240} fill={GREEN} opacity={0.15 * glow} /> : null}
    <ellipse cx={0} cy={136} rx={158} ry={15} fill="#000" opacity={0.3} />
    <rect x={-170} y={-128} width={340} height={30} rx={10} fill={STEEL} stroke={INK} strokeWidth={5} />
    <rect x={-170} y={-104} width={340} height={224} rx={14} fill={GREEN2} stroke={INK} strokeWidth={6} />
    <rect x={-170} y={-104} width={340} height={40} rx={14} fill={GREEN3} opacity={0.55} />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={`f${i}`} x={-150 + i * 36} y={-94} width={10} height={24} rx={3} fill={STEEL2} stroke={INK} strokeWidth={2.5} />
    ))}
    {[-86, 86].map((cx, i) => (
      <g key={`fan${i}`}>
        <circle cx={cx} cy={28} r={72} fill="#10151C" stroke={INK} strokeWidth={5} />
        <g transform={`rotate(${t * fanSpeed + i * 40} ${cx} 28)`}>
          {Array.from({ length: 9 }).map((_, k) => (
            <path key={k} transform={`rotate(${k * 40} ${cx} 28)`} d={`M ${cx} 28 Q ${cx + 30} ${-16} ${cx + 46} ${-10} Q ${cx + 26} ${20} ${cx + 12} ${42} Z`} fill={i ? '#39424E' : '#333C48'} stroke="#0B0F15" strokeWidth={2} />
          ))}
        </g>
        <circle cx={cx} cy={28} r={15} fill="#4A5462" stroke={INK} strokeWidth={4} />
        <circle cx={cx} cy={28} r={5} fill={INK} />
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <rect key={`m${i}`} x={126} y={-56 + i * 34} width={32} height={22} rx={4} fill="#151A20" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={-40} y={-140} width={80} height={14} rx={4} fill="#20262E" stroke={INK} strokeWidth={3} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={`p${i}`} x={-60 + i * 16} y={120} width={9} height={18} fill={GOLD} stroke={INK} strokeWidth={2} />
    ))}
    {glow > 0.01 ? <Glow x={0} y={20} r={200} kind="cool" o={0.3 * glow} /> : null}
  </g>
);

/** An office chair; `spin` rotates seat, back and base together (it keeps turning after he leaves). */
const OChair: React.FC<{ x: number; y: number; s?: number; spin?: number; seat?: string }> = ({ x, y, s = 1, spin = 0, seat = '#20283A' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={20} rx={66} ry={10} fill="#000" opacity={0.3} />
    <g transform={`rotate(${spin} 0 -20)`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * 360 + 18;
        const wx = Math.cos((a * Math.PI) / 180) * 58;
        const wy = Math.sin((a * Math.PI) / 180) * 14;
        return (
          <g key={i}>
            <path d={`M 0 6 L ${wx * 0.9} ${6 + wy * 0.9} L ${wx} ${14 + wy} L 0 ${14 + wy} Z`} fill="#151B28" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={wx} cy={16 + wy} r={7} fill="#2A3242" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      <rect x={-9} y={-70} width={18} height={84} rx={6} fill="#2A3242" stroke={INK} strokeWidth={4} />
      <rect x={-52} y={-44} width={104} height={24} rx={12} fill={seat} stroke={INK} strokeWidth={5} />
      <rect x={-44} y={-142} width={88} height={106} rx={16} fill={seat} stroke={INK} strokeWidth={5} />
      <rect x={-30} y={-118} width={60} height={58} rx={10} fill="#2E384E" opacity={0.85} />
    </g>
  </g>
);

// ---------- the 1993 garage set ----------

/** Wood-plank garage wall with a daylight window, stacked boxes and a corkboard. */
const GarageBG: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#4E3220" />
    {Array.from({ length: 10 }).map((_, i) => (
      <rect key={i} x={i * 200} y={0} width={192} height={1080} fill={i % 2 ? '#553824' : '#482E1D'} />
    ))}
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={`s${i}`} d={`M ${i * 340} 0 L ${i * 340} 1080`} stroke="#3A2415" strokeWidth={5} opacity={0.6} />
    ))}
    {/* the daylight window */}
    <defs>
      <linearGradient id="mfDay" x1="0" y1="140" x2="0" y2="360" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#BFE3F2" />
        <stop offset="100%" stopColor="#8FC3DC" />
      </linearGradient>
    </defs>
    <rect x={1096} y={140} width={280} height={220} fill="url(#mfDay)" stroke={INK} strokeWidth={9} />
    <rect x={1230} y={140} width={10} height={220} fill={INK} />
    <rect x={1096} y={244} width={280} height={10} fill={INK} />
    <Glow x={1236} y={250} r={170} kind="warm" o={0.22} />
    {/* stacked cardboard boxes */}
    {[[640, 560], [660, 700], [1150, 690]].map(([bx, by], i) => (
      <g key={`bx${i}`}>
        <rect x={bx} y={by} width={150} height={120} rx={6} fill="#B98A54" stroke={INK} strokeWidth={5} />
        <path d={`M ${bx} ${by + 40} L ${bx + 150} ${by + 40}`} stroke="#8A6234" strokeWidth={4} />
        <rect x={bx + 52} y={by + 18} width={46} height={20} rx={3} fill="#E8DCC0" opacity={0.8} />
      </g>
    ))}
    {/* corkboard with pinned notes */}
    <rect x={700} y={170} width={330} height={230} rx={8} fill="#A97F4E" stroke={INK} strokeWidth={7} />
    {[[716, 190], [800, 196], [884, 188]].map(([nx, ny], i) => (
      <g key={`n${i}`} transform={`rotate(${(i - 1) * 3} ${nx} ${ny})`}>
        <rect x={nx} y={ny} width={82} height={100} fill={i === 1 ? '#F2ECDC' : '#EFE0B8'} stroke="#7A5A32" strokeWidth={3} />
        {[0, 1, 2].map((r) => (
          <path key={r} d={`M ${nx + 10} ${ny + 22 + r * 18} L ${nx + 72} ${ny + 22 + r * 18}`} stroke="#8A8272" strokeWidth={3} />
        ))}
        <circle cx={nx + 41} cy={ny + 6} r={6} fill={CORAL} stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
    <Glow x={960} y={760} r={430} kind="warm" o={0.24} />
    <Dust t={t} seed={8} x0={680} y0={220} w={560} h={480} n={7} o={0.15} />
  </g>
);

/** The beige CRT of 1993: blocky pixels that sharpen and green up as the GPU boosts in (`k` 0..1). */
const CRT: React.FC<{ x: number; y: number; s?: number; t: number; k?: number }> = ({ x, y, s = 1, t, k = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={126} rx={150} ry={13} fill="#000" opacity={0.3} />
    <rect x={-134} y={-124} width={268} height={244} rx={20} fill="#D9CFA8" stroke={INK} strokeWidth={6} />
    <rect x={-134} y={-124} width={268} height={16} rx={8} fill="#C4BA96" />
    <rect x={-112} y={-100} width={224} height={180} rx={12} fill="#C9BFA0" stroke={INK} strokeWidth={4} />
    <rect x={-98} y={-88} width={196} height={156} fill="#0D1A12" stroke={INK} strokeWidth={4} />
    <g>
      {/* the little blocky game: sky, ground, bricks, a hopping square hero, a coin */}
      <rect x={-98} y={-88} width={196} height={156} fill="#12210F" />
      <rect x={-98} y={26} width={196} height={42} fill={k > 0.5 ? GREEN2 : '#2E5A3A'} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={`b${i}`} x={-84 + i * 34} y={-6 - (i % 2) * 22} width={26} height={26} fill={k > 0.5 ? '#3D7A46' : '#35603B'} stroke="#0D1A12" strokeWidth={3} />
      ))}
      {(() => {
        const hop = Math.abs(Math.sin(t / 9)) * 30;
        return (
          <g>
            <rect x={-14 - ((t * 1.1) % 40)} y={8 - hop} width={26} height={26} fill={k > 0.5 ? CYAN2 : '#B8C0B0'} stroke="#0D1A12" strokeWidth={3} />
            <rect x={-8 - ((t * 1.1) % 40)} y={14 - hop} width={5} height={5} fill="#0D1A12" />
          </g>
        );
      })()}
      {(() => {
        const cy = -34 + Math.sin(t / 6) * 3;
        return <g><circle cx={52} cy={cy} r={9} fill={k > 0.5 ? GOLD : '#C9B24A'} stroke="#0D1A12" strokeWidth={3} /><rect x={49} y={cy - 3} width={6} height={6} fill="#0D1A12" opacity={0.4} /></g>;
      })()}
      {/* the GPU boost overlay: brighter fills, a glow, a tiny RES badge */}
      <g opacity={k}>
        <rect x={-98} y={-88} width={196} height={156} fill={CYAN} opacity={0.06} />
        <rect x={-98} y={26} width={196} height={42} fill={CYAN} opacity={0.12} />
        <circle cx={-16} cy={-2} r={44} fill={CYAN} opacity={0.08} />
      </g>
      {/* scanlines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={`sl${i}`} x={-98} y={-82 + i * 20} width={196} height={5} fill="#000" opacity={0.14} />
      ))}
    </g>
    <rect x={64} y={92} width={40} height={12} rx={6} fill="#B4AA88" stroke={INK} strokeWidth={3} />
    <circle cx={118} cy={98} r={7} fill="#8FA03D" stroke={INK} strokeWidth={3} />
    <path d="M 134 40 Q 168 44 170 20" stroke="#2A2E2A" strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

/** The keyboard, the mouse, a mug: the desk clutter of 1993. */
const RetroClutter: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-16} width={190} height={38} rx={8} fill="#CFC5A0" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 4 }).map((_, r) =>
      Array.from({ length: 10 }).map((_, c) => (
        <rect key={`${r}${c}`} x={-142 + c * 17.6} y={-9 + r * 8.4} width={13} height={6} rx={2} fill="#B4AA88" stroke={INK} strokeWidth={1.6} />
      )),
    )}
    <rect x={64} y={-12} width={52} height={30} rx={14} fill="#CFC5A0" stroke={INK} strokeWidth={5} />
    <rect x={-244} y={-30} width={54} height={48} rx={8} fill="#E8E2CE" stroke={INK} strokeWidth={5} />
    <ellipse cx={-217} cy={-34} rx={18} ry={5} fill="#5B3A26" />
  </g>
);

/** A little 1993 chip with gold pins and a tiny die. */
const Chip93: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sd) =>
      [0, 1, 2].map((p) => (
        <rect key={`${sd}${p}`} x={sd * 34 - 4} y={-20 + p * 14} width={8} height={7} fill={GOLD} stroke={INK} strokeWidth={2} />
      )),
    )}
    <rect x={-30} y={-26} width={60} height={52} rx={6} fill="#17181F" stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-13} width={32} height={26} fill="#2E3A2E" stroke="#4A5A4A" strokeWidth={2.5} />
    <text y={7} textAnchor="middle" fontFamily={FONT.ui} fontSize={15} fill="#9BB89B">93</text>
  </g>
);

// ---------- the data hall ----------

/** One server rack with rows of blinking lights; `on` lights it up. */
const Rack: React.FC<{ x: number; y: number; s?: number; t: number; on?: number; seed: number }> = ({ x, y, s = 1, t, on = 1, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={on <= 0 ? 0.35 : 1}>
    <rect x={-84} y={-230} width={168} height={470} rx={10} fill="#131A28" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 8 }).map((_, r) => (
      <g key={r}>
        <rect x={-68} y={-210 + r * 54} width={136} height={44} rx={6} fill="#0D1320" stroke="#232C40" strokeWidth={3} />
        {[0, 1, 2].map((l) => {
          const blink = 0.4 + 0.6 * Math.abs(Math.sin(t / (5 + rnd(seed, r * 3 + l) * 9) + r * 2 + l));
          return <circle key={l} cx={-52 + l * 16} cy={-188 + r * 54} r={4.5} fill={l === 0 ? CYAN : GREEN} opacity={on * blink} />;
        })}
        <rect x={8} y={-198 + r * 54} width={54} height={16} rx={3} fill="#1C2436" stroke="#232C40" strokeWidth={2.5} />
      </g>
    ))}
    {on > 0.02 ? <rect x={-84} y={-230} width={168} height={470} rx={10} fill={CYAN} opacity={0.05 * on} /> : null}
  </g>
);

/** The data hall: two perspective rows that light up as `lit` rises; extra rows rise with `rise`. */
const DataHall: React.FC<{ t: number; lit?: number; rise?: number }> = ({ t, lit = 1, rise = 0 }) => (
  <g>
    <defs>
      <linearGradient id="mfHall" x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0A1120" />
        <stop offset="70%" stopColor="#0E1830" />
        <stop offset="100%" stopColor="#13203E" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill="url(#mfHall)" />
    {/* ceiling strip lights */}
    {[0, 1, 2].map((i) => (
      <rect key={i} x={420 + i * 400} y={40} width={180} height={14} rx={7} fill={CYAN} opacity={0.25 + 0.15 * Math.sin(t / 20 + i)} />
    ))}
    {/* the far row */}
    {Array.from({ length: 5 }).map((_, i) => {
      const x = 560 + i * 200;
      const on = clamp(lit * 6 - (0.6 + i * 0.9));
      return <Rack key={`far${i}`} x={x} y={440} s={0.62} t={t} on={on} seed={31 + i} />;
    })}
    {/* the floor */}
    <rect x={0} y={690} width={1920} height={390} fill="#0B1220" />
    <path d="M 0 690 L 1920 690" stroke="#1B2540" strokeWidth={5} />
    {/* rising extra rows (the hall keeps growing) */}
    {rise > 0.01
      ? Array.from({ length: 5 }).map((_, i) => {
          const x = 596 + i * 190;
          const on = clamp(lit * 6 - i);
          return (
            <g key={`new${i}`} transform={`translate(0 ${400 * (1 - easeOut(rise))})`} opacity={easeOut(rise)}>
              <Rack x={x} y={640} s={0.78} t={t} on={on} seed={47 + i} />
            </g>
          );
        })
      : null}
    {Array.from({ length: 4 }).map((_, i) => {
      const x = 660 + i * 210;
      const on = clamp(lit * 5 - (1.4 + i * 0.8));
      return <Rack key={`fr${i}`} x={x} y={700} s={0.92} t={t} on={on} seed={61 + i} />;
    })}
    {/* cool reflections on the floor */}
    {Array.from({ length: 4 }).map((_, i) => (
      <ellipse key={`rf${i}`} cx={660 + i * 210} cy={760} rx={90} ry={14} fill={CYAN} opacity={0.07 * lit} />
    ))}
    <Glow x={960} y={430} r={420} kind="cool" o={0.2 * lit} />
  </g>
);

// ---------- the news studio ----------

/** The news studio: a dark set with a big powered board (the film's middle column), a ticker band under it. */
const NewsBG: React.FC<{ t: number; on?: number; dim?: number }> = ({ t, on = 1, dim = 0 }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#080C18" />
    {/* studio backdrop panels */}
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={100 + i * 300} y={-40} width={240} height={700} rx={14} fill={i % 2 ? '#10182C' : '#0C1322'} />
    ))}
    <circle cx={330} cy={200} r={260} fill={CYAN} opacity={0.03} />
    <circle cx={1620} cy={260} r={300} fill={AMBER} opacity={0.025} />
    {/* the big board */}
    <rect x={616} y={96} width={688} height={580} rx={24} fill="#050810" stroke={INK} strokeWidth={12} />
    <rect x={640} y={120} width={640} height={532} rx={16} fill={on > 0 ? '#0C1526' : '#080D18'} />
    {on > 0.02 ? <Glow x={960} y={380} r={330} kind="cool" o={0.16 * on} /> : null}
    <rect x={0} y={0} width={1920} height={1080} fill="#04060C" opacity={0.5 * dim} />
    <Dust t={t} seed={6} x0={680} y0={160} w={560} h={520} n={7} o={0.1} />
  </g>
);

/** A scrolling news ticker band, clipped to the column. */
const Ticker: React.FC<{ y: number; t: number; text: string; speed?: number; color?: string }> = ({ y, t, text, speed = 4, color = AMBER }) => (
  <g>
    <defs>
      <clipPath id="mfTick">
        <rect x={656} y={y - 30} width={608} height={60} />
      </clipPath>
    </defs>
    <g clipPath="url(#mfTick)">
      <text x={960 + 300 - ((t * speed) % 1500)} y={y} textAnchor="middle" fontFamily={FONT.ui} fontSize={34} fill={color} letterSpacing={4} opacity={0.9}>
        {`${text}   ${text}`}
      </text>
    </g>
  </g>
);

/** A headline card: attributed, labelled, stamped. `label` is the attribution word; `color` its chip. */
const HeadlineCard: React.FC<{ x: number; y: number; t: number; main: string[]; label: string; color: string; sub?: string; rot?: number; s?: number }> = ({ x, y, t, main, label, color, sub, rot = 0, s = 1 }) => {
  const ps = popS(t, 6) * s;
  if (t < 0) return null;
  const stamp = clamp((t - 9) / 5);
  const w = 560;
  const h = 96 + main.length * 66 + (sub ? 56 : 0) + 74;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + (1 - clamp(t / 6)) * -4}) scale(${ps})`} opacity={popO(t, 5)}>
      <ellipse cx={0} cy={h / 2 + 14} rx={w * 0.55} ry={18} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={PAPER} stroke={INK} strokeWidth={7} />
      <rect x={-w / 2} y={-h / 2} width={w} height={26} rx={13} fill={INK} opacity={0.85} />
      {main.map((m, i) => (
        <text key={i} x={0} y={-h / 2 + 84 + i * 66} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={main.length > 2 ? 46 : 58} fill={INK}>
          {m}
        </text>
      ))}
      {sub ? <text x={0} y={h / 2 - 108} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill="#5A6478" letterSpacing={2}>{sub}</text> : null}
      {/* the attribution chip */}
      <g transform={`translate(0 ${h / 2 - 52})`}>
        <rect x={-(label.length * 15 + 40) / 2} y={-26} width={label.length * 15 + 40} height={52} rx={26} fill={color} stroke={INK} strokeWidth={4} />
        <text y={10} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#10121C" letterSpacing={3}>{label}</text>
      </g>
      {/* the stamp ring when it lands */}
      {t > 8 && t < 26 ? (
        <circle cx={0} cy={0} r={h * 0.62 * (0.5 + easeOut(stamp) * 0.7)} fill="none" stroke={color} strokeWidth={9} opacity={(1 - stamp) * 0.8} />
      ) : null}
    </g>
  );
};

// ---------- the meme wall ----------

/** The meme wall: a dark room, a string of lights, posters pinned at slight angles. */
const WallBG: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#231A38" />
    {Array.from({ length: 5 }).map((_, i) => (
      <rect key={i} x={i * 400} y={-20} width={220} height={780} rx={10} fill="#2A2145" opacity={0.7} />
    ))}
    {/* a string of tiny lights across the top */}
    <path d="M 0 96 Q 480 150 960 96 Q 1440 150 1920 96" stroke="#141020" strokeWidth={6} fill="none" />
    {Array.from({ length: 12 }).map((_, i) => {
      const lx = 120 + i * 152;
      const ly = 96 + Math.sin((i / 11) * Math.PI) * 52 - 14;
      const tw = 0.6 + 0.4 * Math.sin(t / 14 + i * 1.7);
      return <circle key={i} cx={lx} cy={ly} r={7} fill={i % 3 ? GOLD : CORAL2} opacity={0.55 * tw} />;
    })}
    <rect x={0} y={760} width={1920} height={320} fill="#1A1430" />
    <path d="M 0 760 L 1920 760" stroke="#120E24" strokeWidth={6} />
    <Glow x={960} y={420} r={460} kind="warm" o={0.14} />
    <Dust t={t} seed={3} x0={680} y0={180} w={560} h={520} n={8} o={0.12} />
  </g>
);

/** Poster: the rom-com. Two silhouettes, a glowing GPU heart. Entirely invented. */
const PosterRomCom: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number }> = ({ x, y, t, s = 1, rot = 0 }) => {
  const ps = popS(t, 6) * s;
  return t < 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${ps})`} opacity={popO(t, 5)}>
      <ellipse cx={0} cy={196} rx={150} ry={12} fill="#000" opacity={0.3} />
      <rect x={-130} y={-190} width={260} height={380} rx={10} fill={PAPER} stroke={INK} strokeWidth={6} />
      <rect x={-112} y={-172} width={224} height={230} rx={6} fill="#F7D9C4" stroke={INK} strokeWidth={4} />
      {/* the two silhouettes leaning in */}
      <g fill="#1C2233">
        <circle cx={-44} cy={-6} r={30} />
        <path d="M -78 58 Q -44 22 -10 58 L -10 58 Q -44 70 -78 58 Z" />
        <circle cx={52} cy={-14} r={26} />
        <path d="M 20 54 Q 52 24 84 54 Q 52 66 20 54 Z" />
      </g>
      {/* the GPU heart between them */}
      <g>
        <rect x={-26} y={-4} width={52} height={40} rx={7} fill={GREEN2} stroke={INK} strokeWidth={4} />
        <path d="M 0 30 Q -16 16 -8 4 Q 0 -4 8 4 Q 16 16 0 30 Z" fill={CORAL} stroke={INK} strokeWidth={3} />
        <Glow x={0} y={8} r={70} kind="cool" o={0.3} />
      </g>
      <text y={104} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={40} fill={INK}>LATENCY</text>
      <text y={148} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={34} fill={CORAL}>OF LOVE</text>
      <text y={176} textAnchor="middle" fontFamily={FONT.ui} fontSize={19} fill="#5A6478" letterSpacing={2}>A CHIP ROMANCE · 100% FICTION</text>
    </g>
  );
};

/** Poster: the spy thriller. A leather-jacket silhouette, a chip, a target ring - and the not-proven tag. */
const PosterSpy: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number }> = ({ x, y, t, s = 1, rot = 0 }) => {
  const ps = popS(t, 6) * s;
  return t < 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${ps})`} opacity={popO(t, 5)}>
      <ellipse cx={0} cy={196} rx={150} ry={12} fill="#000" opacity={0.3} />
      <rect x={-130} y={-190} width={260} height={380} rx={10} fill="#111A2E" stroke={INK} strokeWidth={6} />
      <rect x={-112} y={-172} width={224} height={230} rx={6} fill="#0C1424" stroke={INK} strokeWidth={4} />
      {/* the target rings */}
      {[110, 74, 38].map((r, i) => (
        <circle key={i} cx={0} cy={-64} r={r} fill="none" stroke={i === 2 ? RED : AMBER} strokeWidth={5} opacity={0.75} strokeDasharray={i === 1 ? '18 12' : undefined} />
      ))}
      {/* the jacket silhouette with a glinting glasses bar */}
      <g>
        <path d="M -52 58 L -40 6 Q -18 -14 0 -14 Q 18 -14 40 6 L 52 58 Z" fill="#1A1E2A" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-64} r={30} fill="#151A28" stroke={INK} strokeWidth={4} />
        <path d="M -18 -70 L 18 -70" stroke={CYAN2} strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* the chip */}
      <g transform="translate(0 22)">
        <rect x={-30} y={-26} width={60} height={52} rx={6} fill={GREEN2} stroke={INK} strokeWidth={4} />
        <rect x={-14} y={-12} width={28} height={24} fill="#0F2418" stroke={INK} strokeWidth={3} />
      </g>
      <text y={106} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={38} fill={CREAM}>CODE NAME:</text>
      <text y={148} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={44} fill={RED}>GPU</text>
      <text y={176} textAnchor="middle" fontFamily={FONT.ui} fontSize={19} fill={AMBER} letterSpacing={2}>A PARODY · NOTHING PROVEN</text>
    </g>
  );
};

/** Poster: the dramatic AI music video thumbnail. A singing GPU with sound waves. */
const PosterBallad: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number }> = ({ x, y, t, s = 1, rot = 0 }) => {
  const ps = popS(t, 6) * s;
  return t < 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${ps})`} opacity={popO(t, 5)}>
      <ellipse cx={0} cy={186} rx={140} ry={12} fill="#000" opacity={0.3} />
      <rect x={-116} y={-166} width={232} height={344} rx={10} fill="#2A1E4E" stroke={INK} strokeWidth={6} />
      {/* spotlight cone */}
      <path d="M 0 -150 L -84 96 L 84 96 Z" fill="#8F7AD8" opacity={0.16} />
      {/* the singing GPU: a mini card with an open mouth and closed happy eyes */}
      <g transform="translate(0 -34)">
        <rect x={-52} y={-40} width={104} height={84} rx={10} fill={GREEN2} stroke={INK} strokeWidth={4.5} />
        <circle cx={-18} cy={-12} r={5} fill={INK} />
        <circle cx={18} cy={-12} r={5} fill={INK} />
        <ellipse cx={0} cy={14} rx={10} ry={13} fill={INK} />
        <path d="M -26 34 Q 0 44 26 34" stroke={INK} strokeWidth={3.5} fill="none" />
      </g>
      {/* sound waves */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${70 + i * 16} ${-60 + i * 14} q 12 ${20 + i * 10} 0 ${44 + i * 18}`} stroke={GOLD} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85 - i * 0.22} />
      ))}
      {/* the mic stand */}
      <path d="M 0 50 L 0 120 M -22 120 L 22 120" stroke={STEEL} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={0} cy={44} rx={16} ry={12} fill="#333C48" stroke={INK} strokeWidth={4} />
      {/* play button */}
      <circle cx={0} cy={126} r={0} fill="none" />
      <path d="M -14 116 L 16 134 L -14 152 Z" fill={CREAM} stroke={INK} strokeWidth={4} />
      <text y={-122} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={30} fill={CREAM}>BALLAD FOR</text>
      <text y={-88} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={30} fill={GOLD}>MY GPU</text>
    </g>
  );
};

// ---------- phones, screens, folder, dock ----------

/** The original meme jokes the panels carry - written for this episode, no real memes. */
const JOKES = [
  'LEATHER JACKET ROMANCE',
  'CHIP OF DESTINY',
  'GPU ASMR: FAN SOUNDS',
  "THE CEO'S JACKET, RATED",
  'SPY OR FAN? VOTE NOW',
  'PLAYING THE BALLAD ON MAX FANS',
  "HE'S LITERALLY JUST A CEO",
  'BREAKING: CHIP GOES VIRAL',
];

/** A phone-shaped meme panel that pops in: a rounded phone with an original joke on screen. */
const PhonePanel: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number; i?: number; tone?: string }> = ({ x, y, t, s = 1, rot = 0, i = 0, tone = '#1A2340' }) => {
  const ps = popS(t, 6) * s;
  const joke = JOKES[i % JOKES.length];
  const lines = wrap(joke, 13);
  const ic = i % 3;
  return t < 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${ps})`} opacity={popO(t, 5)}>
      <rect x={-84} y={-140} width={168} height={280} rx={26} fill="#0B0F1C" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-124} width={140} height={248} rx={18} fill={tone} />
      <rect x={-26} y={-134} width={52} height={8} rx={4} fill="#232C42" />
      {/* the joke */}
      {lines.map((l, k) => (
        <text key={k} x={0} y={-38 + k * 34} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={26} fill={CREAM}>
          {l}
        </text>
      ))}
      {/* a tiny icon */}
      {ic === 0 ? <path d={`M 0 66 Q -20 46 -10 30 Q 0 20 10 30 Q 20 46 0 66 Z`} fill={CORAL} stroke={INK} strokeWidth={3} /> : null}
      {ic === 1 ? <g transform="translate(0 48)"><rect x={-16} y={-16} width={32} height={32} rx={5} fill={GREEN2} stroke={INK} strokeWidth={3} /><rect x={-7} y={-7} width={14} height={14} fill="#0F2418" /></g> : null}
      {ic === 2 ? <g><circle cx={0} cy={48} r={22} fill={CREAM} stroke={INK} strokeWidth={3} /><path d="M -7 38 L 12 48 L -7 58 Z" fill={INK} /></g> : null}
      <text y={104} textAnchor="middle" fontFamily={FONT.ui} fontSize={17} fill="#8FA0BF" letterSpacing={2}>FAN-MADE · NOT REAL</text>
    </g>
  );
};

/** The GPU die face, rendering tiny meme panels across it as it works. */
const MemeDie: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-240} y={-220} width={480} height={440} rx={26} fill={GREEN2} stroke={INK} strokeWidth={8} />
    {/* circuit traces */}
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${-220 + i * 70} -220 L ${-220 + i * 70} ${-60 - (i % 3) * 40} q 0 -30 34 -30 L 240 ${-90 - (i % 2) * 30}`} stroke={GOLD} strokeWidth={4} fill="none" opacity={0.4} />
    ))}
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={`h${i}`} d={`M -240 ${-140 + i * 84} L ${-120 - (i % 2) * 40} ${-140 + i * 84} q 30 0 30 26 L -90 ${120 - (i % 3) * 30}`} stroke={GOLD} strokeWidth={4} fill="none" opacity={0.32} />
    ))}
    {/* the working screen at the die's heart: meme panels scrolling past */}
    <rect x={-190} y={-120} width={380} height={240} rx={16} fill="#0A1020" stroke={INK} strokeWidth={6} />
    <defs>
      <clipPath id="mfDie">
        <rect x={-182} y={-112} width={364} height={224} rx={12} />
      </clipPath>
    </defs>
    <g clipPath="url(#mfDie)">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 960 - ((i * 220 - t * 6) % 1600) - 320;
        return (
          <g key={i} transform={`translate(${x - 960} ${((i % 3) - 1) * 64})`}>
            <rect x={-84} y={-58} width={168} height={116} rx={14} fill="#1A2340" stroke={INK} strokeWidth={4} />
            {wrap(JOKES[i % JOKES.length], 11).map((l, k) => (
              <text key={k} x={0} y={-18 + k * 28} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={20} fill={CREAM}>{l}</text>
            ))}
            <text y={44} textAnchor="middle" fontFamily={FONT.ui} fontSize={13} fill="#8FA0BF" letterSpacing={1}>FAN-MADE · NOT REAL</text>
          </g>
        );
      })}
    </g>
    {/* corner pads */}
    {[-1, 1].map((sx) =>
      [-1, 1].map((sy) => (
        <circle key={`${sx}${sy}`} cx={sx * 208} cy={sy * 188} r={13} fill={GOLD} stroke={INK} strokeWidth={4} />
      )),
    )}
    <Glow x={0} y={0} r={340} kind="cool" o={0.22} />
  </g>
);

/** A status row on the ops screens: the value ticks green with a check when the row's time arrives. */
const StatusRow: React.FC<{ y: number; t: number; label: string; val: string; w?: number }> = ({ y, t, label, val, w = 380 }) => (
  <g transform={`translate(0 ${y})`}>
    <text x={-w / 2} y={10} textAnchor="start" fontFamily={FONT.ui} fontSize={30} fill="#9FB2D8" letterSpacing={2}>{label}</text>
    {t > 0 ? (
      <g opacity={clamp(t / 5)}>
        <text x={w / 2 - 46} y={10} textAnchor="end" fontFamily={FONT.ui} fontSize={30} fill={GREEN} letterSpacing={2}>{val}</text>
        <path d={`M ${w / 2 - 34} 4 L ${w / 2 - 26} 12 L ${w / 2 - 10} -8`} stroke={GREEN} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={44} strokeDashoffset={44 * (1 - clamp((t - 2) / 6))} />
      </g>
    ) : (
      <text x={w / 2 - 46} y={10} textAnchor="end" fontFamily={FONT.ui} fontSize={30} fill="#4A5878" letterSpacing={2}>...</text>
    )}
  </g>
);

/** One big ops monitor with a header and status rows. `rows[].at` is the shot-local frame it ticks on. */
const OpsScreen: React.FC<{ x: number; y: number; s?: number; title: string; rows: Array<{ at: number; label: string; val: string }>; t: number }> = ({ x, y, s = 1, title, rows, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-224} y={-170} width={448} height={340} rx={14} fill="#0A0F1A" stroke={INK} strokeWidth={7} />
    <rect x={-206} y={-152} width={412} height={286} rx={10} fill="#0D1424" stroke="#1E2A44" strokeWidth={3} />
    <rect x={-206} y={-152} width={412} height={46} rx={10} fill="#132036" />
    <text x={0} y={-121} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CYAN2} letterSpacing={4}>{title}</text>
    <rect x={-224} y={170} width={448} height={18} rx={8} fill={STEEL2} stroke={INK} strokeWidth={4} />
    {rows.map((r, i) => (
      <StatusRow key={i} y={-56 + i * 66} t={t - r.at} label={r.label} val={r.val} />
    ))}
  </g>
);

/** The back of a monitor on the desk (the wide shots see their faces turned away). */
const MonitorBack: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-96} y={-70} width={192} height={140} rx={12} fill="#0C1120" stroke={INK} strokeWidth={6} />
    <rect x={-84} y={-58} width={168} height={116} rx={8} fill="#131A2C" />
    <rect x={-10} y={70} width={20} height={26} fill={STEEL2} stroke={INK} strokeWidth={4} />
    <rect x={-46} y={96} width={92} height={12} rx={5} fill={STEEL2} stroke={INK} strokeWidth={4} />
  </g>
);

/** The manila investigation folder, top-down: papers, a tab, a red stamp. */
const FolderTop: React.FC<{ t: number; tab: string; tabT?: number; stampT?: number }> = ({ t, tab, tabT = 8, stampT = 16 }) => (
  <g>
    {/* the desk under it */}
    <rect x={0} y={0} width={1920} height={1080} fill="#20293E" />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={0} y={i * 190} width={1920} height={4} fill="#182032" opacity={0.8} />
    ))}
    <Glow x={960} y={470} r={430} kind="cool" o={0.12} />
    <ellipse cx={960} cy={540} rx={330} ry={16} fill="#000" opacity={0.35} />
    <g transform={`rotate(${-1.4} 960 540)`}>
      <rect x={650} y={310} width={620} height={460} rx={14} fill={TAN} stroke={INK} strokeWidth={8} />
      <rect x={650} y={310} width={620} height={92} rx={14} fill="#C9A468" />
      {/* the tab */}
      <g transform={`translate(960 338) scale(${popS(t - tabT, 6)})`} opacity={popO(t - tabT, 5)}>
        <rect x={-(tab.length * 17 + 44) / 2} y={-30} width={tab.length * 17 + 44} height={60} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} />
        <text y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={tab.length > 10 ? 26 : 34} fill={INK} letterSpacing={2}>{tab}</text>
      </g>
      {/* the papers inside */}
      {[[690, 420, -1.6], [830, 452, 0.8], [770, 500, -0.4]].map(([px, py, pr], i) => (
        <g key={i} transform={`translate(${px} ${py}) rotate(${pr}) scale(${popS(t - 2 - i * 3, 5)})`} opacity={popO(t - 2 - i * 3, 4)}>
          <rect x={-110} y={-140} width={220} height={280} rx={6} fill={PAPER} stroke="#C9BFA8" strokeWidth={4} />
          {Array.from({ length: 9 }).map((_, r) => (
            <path key={r} d={`M ${-88} ${-108 + r * 28} L ${88 - (r % 3) * 22} ${-108 + r * 28}`} stroke="#9AA2B2" strokeWidth={4} />
          ))}
          {i === 1 ? <path d="M -70 40 L 70 40" stroke={RED} strokeWidth={6} opacity={0.7} /> : null}
        </g>
      ))}
      {/* the red stamp */}
      {t > stampT ? (
        <g transform={`translate(960 640) rotate(-9) scale(${popS(t - stampT, 5)})`} opacity={popO(t - stampT, 4) * 0.92}>
          <rect x={-158} y={-44} width={316} height={88} rx={12} fill="none" stroke={RED} strokeWidth={9} />
          <rect x={-146} y={-32} width={292} height={64} rx={8} fill="none" stroke={RED} strokeWidth={4} opacity={0.7} />
          <text y={14} textAnchor="middle" fontFamily={FONT.ui} fontSize={40} fill={RED} letterSpacing={6}>ONGOING</text>
        </g>
      ) : null}
      {/* the paperclip */}
      <path d="M 640 560 q -18 4 -14 22 q 4 16 22 12 l 26 -8" stroke={STEEL} strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
    <Dust t={t} seed={9} x0={700} y0={200} w={520} h={500} n={6} o={0.1} />
  </g>
);

/** A GPU shipping box: green, with a chip icon and a "GPU" mark. Original artwork. */
const GpuBox: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-86} y={-64} width={172} height={128} rx={8} fill={GREEN2} stroke={INK} strokeWidth={5} />
    <rect x={-86} y={-64} width={172} height={34} rx={8} fill={GREEN3} />
    <rect x={-22} y={-30} width={44} height={40} rx={5} fill="#0F2418" stroke={INK} strokeWidth={3.5} />
    <rect x={-11} y={-19} width={22} height={18} fill={GREEN} opacity={0.8} />
    <text x={54} y={44} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill={CREAM}>GPU</text>
    <path d="M -78 -18 L -46 -18 M -78 -2 L -46 -2" stroke="#0F2418" strokeWidth={4} />
  </g>
);

/** A pallet carrying three boxes. */
const Pallet: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-18} width={240} height={22} rx={4} fill={WOOD} stroke={INK} strokeWidth={4} />
    {[-100, -40, 20, 80].map((px, i) => (
      <rect key={i} x={px} y={4} width={22} height={16} rx={3} fill={WOOD2} stroke={INK} strokeWidth={3} />
    ))}
    <GpuBox x={-52} y={-84} s={0.9} />
    <GpuBox x={58} y={-84} s={0.9} />
    <GpuBox x={4} y={-140} s={0.8} />
  </g>
);

/** The shipping dock: a roller door opening (`open` 0..1), pallets, a crossing forklift. */
const DockBG: React.FC<{ t: number; open?: number }> = ({ t, open = 0 }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#171E30" />
    {Array.from({ length: 7 }).map((_, i) => (
      <rect key={i} x={i * 300} y={-20} width={260} height={640} rx={8} fill="#1C2438" />
    ))}
    <rect x={0} y={620} width={1920} height={460} fill="#232B3E" />
    <path d="M 0 620 L 1920 620" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 4 }).map((_, i) => (
      <path key={`l${i}`} d={`M ${340 + i * 360} 1080 L ${440 + i * 360} 640`} stroke={AMBER} strokeWidth={9} opacity={0.35} strokeDasharray="40 30" />
    ))}
    {/* the roller door */}
    <rect x={656} y={150} width={608} height={470} rx={10} fill="#0D1322" stroke={INK} strokeWidth={9} />
    <g>
      <clipPath id="mfDoor">
        <rect x={664} y={158} width={592} height={454} rx={8} />
      </clipPath>
      <g clipPath="url(#mfDoor)">
        {/* the bright yard outside */}
        <rect x={664} y={158} width={592} height={454} fill="#8FB4D8" />
        <rect x={664} y={420} width={592} height={192} fill="#5E7EA0" />
        <rect x={700} y={330} width={130} height={90} fill="#42506A" />
        <rect x={960} y={300} width={110} height={120} fill="#3A465E" />
        {/* the slats riding up */}
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={664} y={158 + i * 66 - open * 470} width={592} height={60} rx={6} fill={i % 2 ? '#2E3850' : '#283248'} stroke={INK} strokeWidth={3.5} />
        ))}
      </g>
    </g>
    {/* the SHIPPING sign */}
    <g transform="translate(960 108)">
      <rect x={-120} y={-30} width={240} height={60} rx={10} fill={AMBER} stroke={INK} strokeWidth={5} />
      <text y={12} textAnchor="middle" fontFamily={FONT.ui} fontSize={34} fill="#10121C" letterSpacing={5}>SHIPPING</text>
    </g>
    <Glow x={960} y={430} r={330} kind="cool" o={0.14 + 0.1 * open} />
    <Dust t={t} seed={2} x0={680} y0={200} w={560} h={440} n={7} o={0.12} />
  </g>
);

/** A forklift, side view, carrying a pallet. */
const Forklift: React.FC<{ x: number; y: number; s?: number; flip?: number }> = ({ x, y, s = 1, flip = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={34} rx={110} ry={12} fill="#000" opacity={0.3} />
    <rect x={-84} y={-42} width={140} height={70} rx={10} fill={AMBER} stroke={INK} strokeWidth={5} />
    <rect x={-84} y={-42} width={140} height={22} rx={10} fill="#C99A3C" />
    <rect x={-56} y={-96} width={64} height={58} rx={8} fill="#2A3242" stroke={INK} strokeWidth={4.5} />
    <rect x={-48} y={-88} width={48} height={40} rx={6} fill="#9FC8E8" stroke={INK} strokeWidth={3.5} />
    <path d="M 56 -108 L 56 20" stroke={STEEL} strokeWidth={9} strokeLinecap="round" />
    <path d="M 76 -108 L 76 20" stroke={STEEL} strokeWidth={9} strokeLinecap="round" />
    <circle cx={-44} cy={30} r={18} fill="#151B28" stroke={INK} strokeWidth={4.5} />
    <circle cx={38} cy={30} r={18} fill="#151B28" stroke={INK} strokeWidth={4.5} />
    <circle cx={-8} cy={-64} r={6} fill={RED} stroke={INK} strokeWidth={3} />
  </g>
);

/** A mitten hand (the viewer's), palm down: for the armrests and the button choice. */
const Mitten: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: number; press?: number }> = ({ x, y, s = 1, rot = 0, flip = 0, press = 0 }) => (
  <g transform={`translate(${x} ${y + press * 10}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={press * 6} rx={54} ry={44} fill="#E9C29B" stroke={INK} strokeWidth={6} />
    <ellipse cx={-30} cy={-26} rx={17} ry={26} transform={`rotate(-24 -30 -26)`} fill="#E9C29B" stroke={INK} strokeWidth={5.5} />
    <path d="M -8 16 L -8 28 M 8 17 L 8 29" stroke={INK} strokeWidth={3} opacity={0.4} strokeLinecap="round" />
  </g>
);

/** One arcade choice button on its console pedestal: a lit dome, a label plate. */
const ButtonUnit: React.FC<{ x: number; y: number; s?: number; color: string; label: string[]; t: number; litT?: number; blink?: boolean; press?: number }> = ({ x, y, s = 1, color, label, t, litT = 10, blink = false, press = 0 }) => {
  const lit = popS(t - litT, 6);
  const pulse = blink ? (t % 14 < 7 ? 1 : 0.45) : 0.75 + 0.25 * Math.sin(t / 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={128} rx={130} ry={14} fill="#000" opacity={0.3} />
      <rect x={-120} y={30} width={240} height={96} rx={16} fill="#141B2C" stroke={INK} strokeWidth={6} />
      <rect x={-104} y={-64} width={208} height={104} rx={18} fill="#1B2438" stroke={INK} strokeWidth={6} />
      {/* the dome */}
      <ellipse cx={0} cy={-44} rx={62} ry={20} fill="#0E1424" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={-58 - press * 14} rx={54} ry={38} fill={color} opacity={0.35 + 0.65 * lit * pulse} stroke={INK} strokeWidth={5} />
      <ellipse cx={-16} cy={-74 - press * 14} rx={20} ry={12} fill="#FFFFFF" opacity={0.5 * lit * pulse} />
      {lit > 0.02 ? <Glow x={0} y={-58} r={130} kind={color === GREEN ? 'cool' : 'red'} o={0.3 * lit * pulse} /> : null}
      {/* the label plate */}
      {label.map((l, i) => (
        <text key={i} x={0} y={64 + i * 26} textAnchor="middle" fontFamily={FONT.ui} fontSize={l.length > 12 ? 21 : 24} fill={lit > 0.3 ? CREAM : '#6A7894'} letterSpacing={2}>
          {l}
        </text>
      ))}
    </g>
  );
};

// ---------- S1 (0-60): the hook - the CEO cartoon beside a glowing GPU, the title stamps ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 830, y: 800, scale: 1.05, yaw: 0.3, armL: { a: 16, b: -10 }, armR: { a: 40, b: -26 }, look: 0.45 } },
    { f: 16, p: { armR: { a: 74, b: -18 }, headTilt: -4 } },
    { f: 34, p: { armR: { a: 88, b: -12 }, tilt: -2, look: 0.6 } },
  ]);
  const glow = 0.55 + 0.25 * Math.sin(t / 11);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.02], [len, 1.1]]))}>
        <OfficeBG t={t} warm={0.9} />
        {/* the GPU standing like a monolith */}
        <Gpu x={1052} y={756} s={1.22} t={t} glow={glow} rot={-2} />
        <Hero look={CEO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [14, 'smug'], [36, 'happy']]) }} rimId="rimBlue" shadow={0.6} />
      </g>
      {/* the title and the channel mark, in film space */}
      <g style={{ paintOrder: 'stroke' }}>
        <text x={960} y={92} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CREAM} opacity={clamp((t - 20) / 8) * 0.9} letterSpacing={6}>
          BARELY MAKES SENSE
        </text>
        <Big y={214} size={46} text="AI BUILT THE BOOM" o={clamp((t - 6) / 6)} />
      </g>
      <Chip y={892} text="A TRUE STORY, EXPLAINED" t={t - 30} size={30} color={AMBER} />
    </>
  );
};

// ---------- S2 (60-110): push in - the first meme panels swirl past his head ----------
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 810, scale: 1.08, yaw: 0.15, armL: { a: 14, b: -8 }, armR: { a: 14, b: -8 }, look: 0.5 } },
    { f: 18, p: { look: -0.65, headTilt: -5 } },
    { f: 36, p: { look: 0.7, headTilt: 4 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 610], [len, 560]]), kf(t, [[0, 1.16], [len, 1.5]]))}>
        <OfficeBG t={t} warm={0.9} />
        {/* panels swirling past: behind, then past his face */}
        <PhonePanel x={kf(t, [[0, 1450], [len, 420]])} y={kf(t, [[0, 300], [len, 210]])} t={t - 4} s={0.72} rot={-16 + t * 0.5} i={0} tone="#231A38" />
        <PhonePanel x={kf(t, [[0, 430], [len, 1420]])} y={kf(t, [[0, 620], [len, 500]])} t={t - 16} s={0.6} rot={12 - t * 0.4} i={2} tone="#2A1E4E" />
        <PhonePanel x={kf(t, [[0, 1380], [len, 500]])} y={kf(t, [[0, 760], [len, 640]])} t={t - 28} s={0.5} rot={-10 + t * 0.3} i={4} tone="#0C1424" />
        <Hero look={CEO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [20, 'worried'], [40, 'shock']]) }} rimId="rimBlue" shadow={0.6} />
      </g>
      <Big y={170} size={46} text="AI MADE THE MEMES" o={clamp((t - 8) / 6)} color={AMBER} />
    </>
  );
};

// ---------- S3 (110-198): over the shoulder - a ring of meme phones pops around his head ----------
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 760, scale: 1.5, yaw: -0.25, armL: { a: 20, b: -12 }, armR: { a: 20, b: -12 }, look: -0.4 } },
    { f: 30, p: { look: 0.5, headTilt: 4, squash: -0.03 } },
    { f: 48, p: { look: -0.3, headTilt: -3 } },
  ]);
  const ring = [
    { a: -90, dt: 4 }, { a: -30, dt: 14 }, { a: 30, dt: 24 }, { a: 90, dt: 34 }, { a: 150, dt: 44 }, { a: 210, dt: 54 },
  ];
  const jx = t > 46 ? Math.sin(t * 1.4) * 5 : 0;
  return (
    <>
      <g transform={camT(960, 470, kf(t, [[0, 1.42], [len, 1.5]]))}>
        <OfficeBG t={t} warm={0.8} dim={0.12} />
        {/* the ring of phones around his head */}
        {ring.map((r, i) => {
          const ang = (r.a * Math.PI) / 180 + (t > 46 ? Math.sin(t / 5 + i) * 0.03 : 0);
          const rx = 960 + jx + Math.cos(ang) * 250;
          const ry = 430 + Math.sin(ang) * 250;
          return <PhonePanel key={i} x={rx} y={ry} t={t - r.dt} s={0.66} rot={Math.cos(ang) * 14} i={i} tone={['#231A38', '#0C1424', '#2A1E4E', '#1A2340', '#231A38', '#0C1424'][i]} />;
        })}
        <Hero look={CEO} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [22, 'shock'], [48, 'dizzy']]) }} rimId="rimBlue" shadow={0} />
      </g>
      <Chip y={880} text="EVERY PANEL: 100% FAN-MADE" t={t - 40} size={30} color={CYAN2} />
    </>
  );
};

// ---------- S4 (198-309): 1993 - the young founder at a beige CRT in the garage ----------
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  // seated at the CRT: hips on the chair, legs forward, hands typing
  const pose = poseAt(t, [
    { f: 0, p: { x: 940, y: 726, scale: 0.95, yaw: 0.2, legL: { a: 76, b: -84 }, legR: { a: 64, b: -74 }, armL: { a: 30, b: -48 }, armR: { a: 36, b: -44 }, headTilt: 3, look: 0.35 } },
    { f: 30, p: { armL: { a: 38, b: -52 }, armR: { a: 28, b: -40 } } },
    { f: 60, p: { armL: { a: 26, b: -42 }, armR: { a: 40, b: -50 }, headTilt: -2 } },
    { f: 90, p: { armL: { a: 36, b: -50 }, armR: { a: 30, b: -44 } } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.02], [len, 1.14]]))}>
        <GarageBG t={t} />
        {/* the workbench desk */}
        <rect x={470} y={690} width={980} height={30} rx={8} fill={WOOD} stroke={INK} strokeWidth={6} />
        <rect x={470} y={720} width={980} height={80} rx={6} fill={WOOD2} stroke={INK} strokeWidth={6} />
        <ellipse cx={960} cy={826} rx={520} ry={18} fill="#000" opacity={0.3} />
        <CRT x={1000} y={586} s={1.02} t={t} k={0} />
        <RetroClutter x={760} y={676} s={0.94} />
        <Chip93 x={1180} y={666} s={1} />
        <OChair x={930} y={770} s={0.9} spin={0} />
        <Hero look={FOUNDER} pose={{ ...pose, ...faceAt(t, [[0, 'happy'], [50, 'cool'], [88, 'happy']]) }} rimId="rimR" shadow={0.5} />
      </g>
      <Big y={206} size={76} text="1993" o={clamp((t - 8) / 6)} color={AMBER} sw={11} />
      <Chip y={878} text="TWO GUYS, ONE GARAGE CHIP" t={t - 40} size={30} />
    </>
  );
};

// ---------- S5 (309-365): the CRT macro - blocky game pixels ----------
export const S5: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 500, kf(t, [[0, 1.9], [len, 2.05]]))}>
      <GarageBG t={t} />
      <CRT x={1000} y={586} s={1.35} t={t} k={0} />
    </g>
    <Chip y={856} text="CHIPS FOR VIDEO GAMES" t={t - 6} size={30} color={CREAM} />
  </>
);

// ---------- S5b (365-441): from below - the green GPU slides into its slot, the picture lifts ----------
export const S5b: React.FC<ShotProps> = ({ t, len }) => {
  const gy = kf(t, [[0, 350], [46, 560], [58, 548]], easeOut) + (t > 58 ? settle(t - 58, 5, 2.2, 8) : 0);
  return (
    <>
      <g transform={camT(960, 560, 1.42)}>
        <GarageBG t={t} />
        {/* the slot housing under the CRT */}
        <rect x={656} y={620} width={608} height={130} rx={16} fill="#3E3C34" stroke={INK} strokeWidth={7} />
        <rect x={690} y={660} width={540} height={40} rx={10} fill="#23221C" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={i} x={712 + i * 46} y={668} width={26} height={24} fill={GOLD} opacity={0.75} />
        ))}
        <Gpu x={960} y={gy} s={1.05} t={t} glow={clamp((t - 40) / 14) * 0.8} rot={0} fanSpeed={11} />
        {/* the screen glow warming the desk */}
        <Glow x={960} y={620} r={kf(t, [[0, 200], [56, 430]])} kind="cool" o={0.16 + 0.14 * clamp((t - 40) / 16)} />
      </g>
      <Chip y={872} text="THE PICTURE GETS SHARP" t={t - 44} size={30} color={CYAN2} />
    </>
  );
};

// ---------- S6 (441-466): the GPU flares - an AI shockwave bursts out ----------
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const ring = easeOut(clamp(t / 16));
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.3], [len, 1.5]]))}>
        <rect x={0} y={0} width={1920} height={1080} fill="#05070F" />
        <g transform={`translate(${Math.sin(t * 1.7) * 4 * clamp(t / 4)} 0)`}>
          <Gpu x={960} y={560} s={1.7} t={t} glow={1} fanSpeed={22} rot={Math.sin(t * 0.9) * 1.5} />
        </g>
        {/* the shockwave */}
        {t < 24 ? (
          <>
            <circle cx={960} cy={540} r={90 + ring * 640} fill="none" stroke={GREEN} strokeWidth={16 * (1 - ring)} opacity={1 - ring} />
            <circle cx={960} cy={540} r={60 + ring * 480} fill="none" stroke={CYAN2} strokeWidth={8 * (1 - ring)} opacity={1 - ring} />
          </>
        ) : null}
        <Glow x={960} y={540} r={480} kind="cool" o={0.35} />
      </g>
      <Big y={200} size={64} text="AI EXPLODED" o={clamp((t - 2) / 4)} color={GREEN} />
    </>
  );
};

// ---------- S7 (466-512): GPU cards stream past like a highway; the chart spikes behind ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.02], [len, 1.2]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#070B16" />
      {/* the spiking chart behind */}
      <g opacity={0.9}>
        <rect x={656} y={140} width={608} height={330} rx={14} fill="#0C1424" stroke="#1E2A44" strokeWidth={5} />
        <path d="M 680 430 L 760 414 L 830 424 L 900 360 L 970 372 L 1040 290 L 1110 252 L 1180 196 L 1240 168" stroke={GREEN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp(t / 20)} />
        <circle cx={1240} cy={168} r={11} fill={GREEN} opacity={clamp(t / 20)} />
        <Glow x={1240} y={168} r={90} kind="cool" o={0.25 * clamp(t / 20)} />
      </g>
      {/* the highway of cards, three depths */}
      {[0, 1, 2, 3, 4].map((i) => {
        const depth = i % 3;
        const sp = [26, 17, 11][depth];
        const sc = [0.42, 0.6, 0.85][depth];
        const yy = [430, 620, 830][depth];
        const x = 1500 - (((i * 480 + t * sp) % 2100) - 300);
        return <Gpu key={i} x={x} y={yy + Math.sin(t / 7 + i) * 8} s={sc} t={t} glow={0.35} rot={-2} fanSpeed={16} />;
      })}
      <rect x={0} y={980} width={1920} height={100} fill="#05070F" />
    </g>
    <Big y={150} size={48} text="THE ENGINES" o={clamp((t - 4) / 6)} />
    <Big y={214} size={48} text="EVERYONE WANTED" o={clamp((t - 10) / 6)} color={CYAN2} />
  </>
);

// ---------- S8 (512-571): the data hall lights up rack by rack ----------
export const S8: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 520], [len, 500]]), kf(t, [[0, 1.02], [len, 1.18]]))}>
      <DataHall t={t} lit={clamp(t / 40)} />
    </g>
    <Chip y={852} text="DATA CENTRES: 88% OF REVENUE" t={t - 14} size={30} color={CYAN2} />
  </>
);

// ---------- S9 (571-622): the news board powers on ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const flicker = t < 12 ? (Math.floor(t / 2) % 2 ? 0.35 : 1) * clamp(t / 3) : 1;
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 540], [len, 520]]), kf(t, [[0, 1.05], [len, 1.16]]))}>
        <NewsBG t={t} on={flicker} />
        <Big y={330} size={62} text="THE HEADLINES" o={clamp((t - 5) / 5)} color={CREAM} />
        <Lbl x={960} y={420} text="ATTRIBUTED · NOT DECIDED" size={27} color="#8FA0BF" o={clamp((t - 16) / 6) * 0.9} ls={2} />
        {/* the ticker band */}
        <rect x={640} y={700} width={640} height={62} rx={12} fill="#0B1322" stroke={INK} strokeWidth={5} />
        <Ticker y={738} t={t} text="PUBLIC REPORTING > SOURCES ON THE RECORD > " speed={3.4} />
      </g>
    </>
  );
};

// ---------- S10 (622-718): card 1 - the affair, acknowledged ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 480, 1.06)}>
      <NewsBG t={t} on={0.4} dim={0.1} />
      <HeadlineCard x={960} y={430} t={t - 2} main={['AN AFFAIR']} label="ACKNOWLEDGED" color={CORAL} sub="HUANG SAID IT PUBLICLY" rot={-1} />
    </g>
    <Chip y={872} text="HE SAID IT HIMSELF" t={t - 30} size={30} color={CORAL2} />
  </>
);

// ---------- S11 (718-815): card 2 - intelligence links, reported, suspected - not proven ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 480, 1.06)}>
      <NewsBG t={t} on={0.4} dim={0.1} />
      <g transform={`translate(${kf(t, [[0, 420], [22, 0]], easeOut)} 0)`}>
        <HeadlineCard x={960} y={420} t={t - 2} main={['INTELLIGENCE LINKS?']} label="REPORTED" color={AMBER} sub="U.S. OFFICIALS · REPORTEDLY" rot={1.2} />
      </g>
    </g>
    <Chip y={872} text="SUSPECTED — NOT PROVEN" t={t - 26} size={32} color={RED} />
  </>
);

// ---------- S12 (815-922): card 3 - Beijing rejects the claim ----------
export const S12: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 480, 1.06)}>
      <NewsBG t={t} on={0.4} dim={0.1} />
      <g transform={`translate(0 ${kf(t, [[0, 560], [18, 0]], easeOut)})`}>
        <HeadlineCard x={960} y={420} t={t - 2} main={['BEIJING:', 'CLAIM REJECTED']} label="DENIED" color={TEAL} rot={-1} />
      </g>
    </g>
    <Chip y={872} text="THE CLAIM: DENIED" t={t - 34} size={30} color={TEAL} />
  </>
);

// ---------- S13 (922-957): board corner - no evidence of leaks, investigating stamps ----------
export const S13: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 500], [len, 470]]), kf(t, [[0, 1.18], [len, 1.3]]))}>
      <NewsBG t={t} on={0.4} dim={0.16} />
      <HeadlineCard x={900} y={400} t={t - 2} main={['BOARD:', 'NO EVIDENCE', 'OF LEAKS']} label="INVESTIGATING" color={GOLD} s={0.94} rot={1} />
    </g>
    <Chip y={872} text="AND AN INVESTIGATION OPENS" t={t - 12} size={30} color={GOLD} />
  </>
);

// ---------- S14 (957-1010): the folder lands, top-down, tab stamped ONGOING ----------
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  const drop = Math.min(1, t / 5);
  return (
    <>
      <g transform={camT(960, 500, 1.02)}>
        <g transform={`translate(0 ${(1 - easeOut(drop)) * -500})`}>
          <FolderTop t={t} tab="ONGOING" tabT={9} stampT={15} />
        </g>
        <rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={0.35 * (1 - drop)} />
      </g>
      <Chip y={872} text="THE SECRETS QUESTION" t={t - 20} size={30} color={RED} />
    </>
  );
};

// ---------- S15 (1010-1092): the rom-com poster pops onto the wall ----------
export const S15: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 460, kf(t, [[0, 1.2], [len, 1.32]]))}>
      <WallBG t={t} />
      <PosterRomCom x={960} y={440} t={t - 6} s={1.08} rot={-1.5} />
      {/* a pin and a tape corner */}
      <circle cx={960} cy={252} r={9} fill={CORAL} stroke={INK} strokeWidth={3} />
      <path d="M 838 250 L 866 262 L 862 274 L 834 262 Z" fill="#E8DCC0" opacity={0.8} />
    </g>
    <Big y={172} size={36} text="THE INTERNET CASTS HIM" o={clamp((t - 10) / 6)} color={CREAM} />
    <Chip y={880} text="ORIGINAL POSTER · NOT A REAL FILM" t={t - 34} size={28} color="#B9A8D8" />
  </>
);

// ---------- S16 (1092-1189): pan across the wall - spy thriller + AI ballad pop in beside it ----------
export const S16: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 460], [len, 440]]), 1.04)}>
      <WallBG t={t} />
      <PosterRomCom x={768} y={450} t={t} s={0.78} rot={-2.5} />
      <PosterSpy x={972} y={430} t={t - 4} s={0.84} rot={1.6} />
      <PosterBallad x={1160} y={470} t={t - 20} s={0.72} rot={3} />
      <circle cx={972} cy={242} r={8} fill={AMBER} stroke={INK} strokeWidth={3} />
      <circle cx={1160} cy={278} r={8} fill={TEAL} stroke={INK} strokeWidth={3} />
      <Sparkle x={1160} y={300} t={t - 22} s={1.1} />
    </g>
    <Chip y={880} text="EVERY GENRE, BY DINNER TIME" t={t - 30} size={30} color={GOLD} />
  </>
);

// ---------- S17 (1189-1222): freeze - the wall holds, the record-scratch stillness ----------
export const S17: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 450, kf(t, [[0, 1.08], [len, 1.02]]))}>
      <WallBG t={t} />
      <PosterRomCom x={768} y={450} t={2} s={0.78} rot={-2.5} />
      <PosterSpy x={972} y={430} t={2} s={0.84} rot={1.6} />
      <PosterBallad x={1160} y={470} t={2} s={0.72} rot={3} />
      {/* the stillness: a cold veil settles */}
      <rect x={0} y={0} width={1920} height={1080} fill="#0A0E1E" opacity={0.28 * clamp(t / 8)} />
    </g>
    <Big y={190} size={50} text="THE PUNCHLINE?" o={clamp((t - 6) / 5)} color={AMBER} />
  </>
);

// ---------- S18 (1222-1262): the GPU die macro, meme panels scrolling across it ----------
export const S18: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 470, 1.3)}>
      <rect x={0} y={0} width={1920} height={1080} fill="#05070F" />
      <g transform={`translate(960 460) rotate(${Math.sin(t / 10) * 1.2})`}>
        <MemeDie t={t} />
      </g>
    </g>
    <Chip y={852} text="MADE WITH NVIDIA-POWERED AI" t={t - 14} size={30} color={GREEN} />
  </>
);

// ---------- S18b (1262-1358): pulled back - the GPU floats in the swarm it renders ----------
export const S18b: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 470], [len, 450]]), kf(t, [[0, 1.34], [len, 1.02]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#05070F" />
      {/* orbiting mini panels */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + t / 44;
        const rr = 340 + (i % 2) * 90;
        return <PhonePanel key={i} x={960 + Math.cos(a) * rr * 1.5} y={470 + Math.sin(a) * rr * 0.62} t={t - 2 - i * 4} s={0.5} rot={Math.sin(a) * 12} i={i} tone={['#231A38', '#0C1424', '#2A1E4E', '#1A2340'][i % 4]} />;
      })}
      <Gpu x={960} y={470} s={0.95} t={t} glow={0.7} fanSpeed={13} />
    </g>
    <Big y={176} size={46} text="THE PUNCHLINE:" o={clamp(t / 6)} color={CYAN2} />
    <Chip y={884} text="THE SAME CHIPS, ON BOTH ENDS" t={t - 22} size={30} />
  </>
);

// ---------- S19 (1358-1386): he walks out; the chair keeps spinning; NOV 12 2026 ----------
export const S19: React.FC<ShotProps> = ({ t, len }) => {
  const walk = t < 26;
  const pose = walk
    ? walkPose(kf(t, [[0, 880], [26, 1420]], easeOut), t * 0.55, 940, 1.02)
    : poseAt(t, [{ f: 0, p: { x: 1500, y: 760, scale: 1.02, yaw: 1 } }]);
  return (
    <>
      <g transform={camT(960, 580, kf(t, [[0, 1.04], [len, 1.12]]))}>
        <OfficeBG t={t} warm={0.7} dim={0.1} />
        <OChair x={830} y={806} s={0.98} spin={t * 16} />
        <Hero look={CEO} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [10, 'neutral']]) }} rimId="rimBlue" shadow={0.6} />
        <CeDesk y={770} />
        {/* the trophy GPU on the desk */}
        <Gpu x={1130} y={701} s={0.5} t={t} glow={0.5} />
      </g>
      <Big y={206} size={54} text="NOV 12 2026" o={clamp((t - 5) / 5)} color={CORAL2} />
      <Chip y={880} text="RESIGNED · IMMEDIATE EFFECT" t={t - 8} size={30} color={CORAL} />
    </>
  );
};

// ---------- S20 (1386-1506): the interim exec walks in and sits at the control desk ----------
export const S20: React.FC<ShotProps> = ({ t, len }) => {
  const walking = t < 46;
  const pose = walking
    ? walkPose(kf(t, [[0, 560], [46, 900]], easeOut), t * 0.6, 940, 0.98)
    : poseAt(t, [
        { f: 0, p: { x: 900, y: 742, scale: 0.98, yaw: 0.1, legL: { a: 72, b: -80 }, legR: { a: 60, b: -70 }, armL: { a: 34, b: -30 }, armR: { a: 30, b: -26 }, headTilt: -3 } },
        { f: 14, p: { armL: { a: 40, b: -34 }, armR: { a: 26, b: -22 } } },
        { f: 30, p: { armL: { a: 30, b: -26 }, armR: { a: 36, b: -30 } } },
      ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.06], [len, 1.16]]))}>
        <OfficeBG t={t} warm={0.95} />
        <OChair x={860} y={800} s={0.95} spin={-4} seat="#242E44" />
        <Hero look={EXEC} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [40, 'cool'], [70, 'happy']]) }} rimId="rimR" shadow={0.6} />
        <CeDesk y={774} />
        {/* the two monitors, backs to us */}
        <MonitorBack x={790} y={666} s={0.9} />
        <MonitorBack x={1130} y={666} s={0.9} />
        <Mug x={960} y={774} rot={0} f={t} steam={1} />
      </g>
      <Chip y={880} text="INTERIM CEO · THE CFO" t={t - 48} size={30} color={GOLD} />
    </>
  );
};

// ---------- S21 (1506-1534): ops screen macro - OPERATIONS: NORMAL ticks green ----------
export const S21: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 480, kf(t, [[0, 1.32], [len, 1.44]]))}>
      <OfficeBG t={t} warm={0.9} dim={0.25} />
      <g transform="translate(0 -10)">
        <OpsScreen x={960} y={490} s={1.2} title="HQ STATUS" rows={[{ at: 2, label: 'OPERATIONS', val: 'NORMAL' }, { at: 14, label: 'DATA FLOW', val: 'STEADY' }]} t={t} />
      </g>
    </g>
    <Chip y={880} text="OPERATIONS: NORMAL" t={t - 6} size={32} color={GREEN} />
  </>
);

// ---------- S22 (1534-1591): the second screen - roadmap and customers tick on ----------
export const S22: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 480, 1.38)}>
      <OfficeBG t={t} warm={0.9} dim={0.25} />
      <g transform="translate(0 -10)">
        <OpsScreen x={960} y={490} s={1.2} title="HQ STATUS" rows={[{ at: -20, label: 'OPERATIONS', val: 'NORMAL' }, { at: 3, label: 'ROADMAP', val: 'ON TRACK' }, { at: 16, label: 'CUSTOMERS', val: 'COVERED' }]} t={t} />
      </g>
      <Sparkle x={1150} y={310} t={t - 18} s={1.2} />
    </g>
    <Chip y={880} text="ROADMAP: ON TRACK" t={t - 5} size={32} color={GREEN} />
  </>
);

// ---------- S23 (1591-1650): pull back - the quiet office, the question hangs ----------
export const S23: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 900, y: 742, scale: 0.98, yaw: 0.1, legL: { a: 72, b: -80 }, legR: { a: 60, b: -70 }, armL: { a: 36, b: -32 }, armR: { a: 32, b: -28 } } },
    { f: 24, p: { armL: { a: 42, b: -36 }, armR: { a: 26, b: -22 }, headTilt: -3 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 540], [len, 560]]), kf(t, [[0, 1.5], [len, 1.02]]))}>
        <OfficeBG t={t} warm={1} dim={0.05} />
        <OChair x={860} y={800} s={0.95} spin={-2} seat="#242E44" />
        <Hero look={EXEC} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [30, 'worried']]) }} rimId="rimR" shadow={0.6} />
        <CeDesk y={774} />
        <MonitorBack x={790} y={666} s={0.9} />
        <MonitorBack x={1130} y={666} s={0.9} />
        <Mug x={960} y={774} rot={0} f={t} steam={0.7} />
      </g>
      <Big y={206} size={38} text="SO WHAT HAPPENS NEXT?" o={clamp((t - 4) / 6)} />
    </>
  );
};

// ---------- S24 (1650-1704): the folder again - investigation: ongoing ----------
export const S24: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 500, 1.02)}>
      <FolderTop t={t} tab="INVESTIGATION: ONGOING" tabT={2} stampT={-1} />
    </g>
    <Chip y={872} text="STILL OPEN" t={t - 18} size={32} color={RED} />
  </>
);

// ---------- S25 (1704-1771): the dock - pallets of GPU boxes roll out, a forklift crosses ----------
export const S25: React.FC<ShotProps> = ({ t, len }) => {
  const open = clamp(t / 26);
  const roll = (d: number, x0: number, x1: number, y0: number, y1: number, s0: number, s1: number) => {
    const p = easeOut(clamp((t - d) / 40));
    return p <= 0 ? null : { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p, s: s0 + (s1 - s0) * p };
  };
  const p1 = roll(16, 960, 780, 540, 780, 0.62, 1.0);
  const p2 = roll(28, 960, 990, 520, 800, 0.55, 0.94);
  const p3 = roll(40, 960, 1130, 500, 806, 0.5, 0.85);
  const fx = kf(t, [[22, 1460], [58, 460]], easeOut);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 540], [len, 560]]), kf(t, [[0, 1.04], [len, 1.14]]))}>
        <DockBG t={t} open={open} />
        {p1 ? <Pallet x={p1.x} y={p1.y} s={p1.s} /> : null}
        {p2 ? <Pallet x={p2.x} y={p2.y} s={p2.s} /> : null}
        {p3 ? <Pallet x={p3.x} y={p3.y} s={p3.s} /> : null}
        <Forklift x={fx} y={820} s={0.9} flip={1} />
      </g>
      <Chip y={852} text="CUSTOMERS STILL NEED CHIPS" t={t - 6} size={30} color={GOLD} />
    </>
  );
};

// ---------- S26 (1771-1805): the hall keeps growing; the meme counter ticks absurdly ----------
export const S26: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 520], [len, 500]]), kf(t, [[0, 1.1], [len, 1.2]]))}>
      <DataHall t={t} lit={1} rise={clamp((t - 3) / 18)} />
    </g>
    <Chip y={812} text="MEMES THIS WEEK" t={t - 6} size={28} color={AMBER} />
    <CountUp x={960} y={872} t={t - 8} to={12847063} dur={26} size={38} color={CREAM} />
  </>
);

// ---------- S27 (1805-1898): the swarm again, faster - headline in, meme out ----------
export const S27: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 480], [len, 500]]), kf(t, [[0, 1.12], [len, 1.22]]))}>
      <WallBG t={t} />
      {Array.from({ length: 11 }).map((_, i) => (
        <PhonePanel
          key={i}
          x={720 + rnd(51, i) * 440}
          y={210 + rnd(52, i) * 560}
          t={t - 4 - i * 8}
          s={0.62}
          rot={(rnd(53, i) - 0.5) * 26}
          i={i}
          tone={['#231A38', '#0C1424', '#2A1E4E', '#1A2340'][i % 4]}
        />
      ))}
    </g>
    <Ticker y={126} t={t} text="ANOTHER HEADLINE > ANOTHER MEME > " speed={6} />
  </>
);

// ---------- S28 (1898-1969): POV - your chair spins to face the desk and the two buttons ----------
export const S28: React.FC<ShotProps> = ({ t, len }) => {
  const ang = kf(t, [[0, -148], [32, -22], [46, 2]], easeOut) + (t > 46 ? settle(t - 46, 3, 1.8, 9) : 0);
  return (
    <>
      <g transform={`rotate(${ang} 960 540)`}>
        <g transform={camT(960, 540, 1.12)}>
          <OfficeBG t={t} warm={0.9} dim={0.08} />
          {/* the desk ahead, with the console and the plaque */}
          <CeDesk y={700} />
          <rect x={760} y={612} width={400} height={110} rx={16} fill="#141B2C" stroke={INK} strokeWidth={6} />
          <ellipse cx={860} cy={648} rx={30} ry={12} fill="#0E1424" stroke={INK} strokeWidth={4} />
          <ellipse cx={860} cy={642} rx={26} ry={20} fill="#20304A" stroke={INK} strokeWidth={4} />
          <ellipse cx={1060} cy={648} rx={30} ry={12} fill="#0E1424" stroke={INK} strokeWidth={4} />
          <ellipse cx={1060} cy={642} rx={26} ry={20} fill="#4A2028" stroke={INK} strokeWidth={4} />
          <g transform="translate(960 700)">
            <rect x={-110} y={-26} width={220} height={52} rx={10} fill={GOLD} stroke={INK} strokeWidth={4} />
            <text y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#10121C" letterSpacing={4}>YOUR DESK</text>
          </g>
        </g>
      </g>
      {/* your hands stay fixed to the camera */}
      <Mitten x={740} y={856} s={0.85} rot={-16} />
      <Mitten x={1180} y={856} s={0.85} rot={16} flip={1} />
    </>
  );
};

// ---------- S29 (1969-2022): the two choices light up ----------
export const S29: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 520, kf(t, [[0, 1.16], [len, 1.26]]))}>
      <OfficeBG t={t} warm={0.85} dim={0.15} />
      {/* the console deck */}
      <rect x={640} y={620} width={640} height={150} rx={20} fill="#131A2C" stroke={INK} strokeWidth={8} />
      <rect x={640} y={620} width={640} height={26} rx={13} fill="#1E2740" />
      <ButtonUnit x={800} y={560} s={1.02} color={GREEN} label={['BUILD THE', 'NEXT GPU']} t={t} litT={8} />
      <ButtonUnit x={1120} y={560} s={1.02} color="#C23A44" label={['MUTE THE', 'INTERNET']} t={t} litT={16} />
      {/* your hand hovers, undecided */}
      <Mitten x={960 + Math.sin(t / 9) * 30} y={kf(t, [[0, 250], [20, 320], [len, 308]])} s={0.8} rot={Math.sin(t / 7) * 6} />
    </g>
    <Chip y={880} text="TWO BUTTONS. ONE DESK." t={t - 12} size={30} color={CREAM} />
  </>
);

// ---------- S30 (2022-2111): the mute button blinks; the hand drifts, then picks the GPU ----------
export const S30: React.FC<ShotProps> = ({ t, len }) => {
  const hx = kf(t, [[0, 1000], [36, 1140], [52, 1140], [64, 810]], easeOut);
  const hy = kf(t, [[0, 280], [40, 300], [58, 270], [66, 392]], easeOut);
  const press = clamp((t - 66) / 3);
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.34], [len, 1.48]]))}>
        <OfficeBG t={t} warm={0.85} dim={0.15} />
        <rect x={640} y={620} width={640} height={150} rx={20} fill="#131A2C" stroke={INK} strokeWidth={8} />
        <rect x={640} y={620} width={640} height={26} rx={13} fill="#1E2740" />
        <ButtonUnit x={800} y={560} s={1.02} color={GREEN} label={['BUILD THE', 'NEXT GPU']} t={t} litT={-5} press={press} />
        <ButtonUnit x={1120} y={560} s={1.02} color="#C23A44" label={['MUTE THE', 'INTERNET']} t={t} litT={-5} blink />
        {/* the hand: drifts toward mute... then the choice */}
        <Mitten x={hx} y={hy} s={0.8} rot={press ? 0 : Math.sin(t / 5) * 4} press={0} />
        {/* impact on the green button */}
        {t > 66 ? (
          <>
            <circle cx={800} cy={500} r={20 + easeOut(clamp((t - 66) / 16)) * 120} fill="none" stroke={GREEN} strokeWidth={9} opacity={1 - clamp((t - 66) / 16)} />
            <circle cx={800} cy={500} r={10 + easeOut(clamp((t - 66) / 16)) * 70} fill="none" stroke={CYAN2} strokeWidth={5} opacity={1 - clamp((t - 66) / 16)} />
            <Sparkle x={800} y={470} t={t - 68} s={1.3} />
          </>
        ) : null}
      </g>
      <Big y={190} size={44} text="WHAT WOULD YOU DO?" o={clamp((t - 56) / 5)} color={AMBER} />
    </>
  );
};

// ---------- S31 (2111-2351): the office glows under the end card ----------
export const S31: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 900, y: 742, scale: 0.98, yaw: 0.1, legL: { a: 72, b: -80 }, legR: { a: 60, b: -70 }, armL: { a: 36, b: -32 }, armR: { a: 32, b: -28 } } },
    { f: 30, p: { armL: { a: 42, b: -36 }, armR: { a: 26, b: -22 }, headTilt: -2 } },
    { f: 80, p: { armL: { a: 34, b: -30 }, armR: { a: 34, b: -30 } } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.02], [len, 1.14]]))}>
        <OfficeBG t={t} warm={1.25} />
        <OChair x={860} y={800} s={0.95} spin={-1} seat="#242E44" />
        <Hero look={EXEC} pose={{ ...pose, ...faceAt(t, [[0, 'happy'], [60, 'cool']]) }} rimId="rimR" shadow={0.6} />
        <CeDesk y={774} />
        <MonitorBack x={790} y={666} s={0.9} />
        <MonitorBack x={1130} y={666} s={0.9} />
        <Mug x={960} y={774} rot={0} f={t} steam={1} />
        <Gpu x={960} y={676} s={0.62} t={t} glow={0.75 + 0.2 * Math.sin(t / 13)} />
        <Glow x={960} y={640} r={kf(t, [[0, 380], [120, 520]])} kind="warm" o={0.16 + 0.1 * clamp(t / 120)} />
      </g>
      <text x={960} y={112} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CREAM} opacity={clamp((t - 30) / 10) * 0.85} letterSpacing={6}>
        BARELY MAKES SENSE
      </text>
    </>
  );
};

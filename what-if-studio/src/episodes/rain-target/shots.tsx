import React from 'react';
import {
  Hero, poseAt, faceAt, kf, clamp, easeOut, rnd, camT, settle,
  LOOKS, Schematic, SCH, DrawOn, Arrow, SchLabel, CountUp, Sparkle, Dust, Glow, Foreground,
  joints, toWorld, ShotProps,
} from '../../engine';
import { FONT } from '../../engine/fonts';

// "Every raindrop in your city just picked you." - the Barely Makes Sense cut. A full-bleed vertical episode
// (1080x1920): the engine's Vertical frame centre-crops the film's middle column (film x 656..1264 survives), so
// every shot is composed inside it - type sits at x 960 within ~548 px, the caption pill owns film y >= 956, and
// in-scene labels stay above y ~910. Palette: storm blues, electric-cyan water, warm coral accents, thick outlines.
// Chapters: the bend (S1-S2), the map (S3-S5), the numbers (S6-S7), the physics (S8), the waterfall (S9-S10),
// the WHAM (S11), the flood and the absurdly dry block (S12-S13), the question (S14).

const PIP = LOOKS.pipHood;
const MO = LOOKS.mo;
const INK = '#111827';
const CYAN = '#4DE8FF';
const CYAN2 = '#7FD4FF';
const WATER = '#1E7FB8';
const DEEPW = '#155E88';
const SPRAY = '#EAF9FF';
const CORAL = '#FF6E5E';
const CORAL2 = '#FFB199';
const STORM = '#0F1D3A';
const STORM2 = '#1B2F55';
const WALLC = '#22345E';
const CREAM = '#F6EFE3';

/** Big stroked display type in the title face - the episode's kinetic type. */
const Big: React.FC<{ x?: number; y: number; size: number; text: string; color?: string; o?: number; rot?: number; sw?: number }> = ({ x = 960, y, size, text, color = '#FFFFFF', o = 1, rot = 0, sw = 10 }) => (
  <text x={x} y={y} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={size} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" paintOrder="stroke" opacity={o} style={{ filter: `drop-shadow(0 6px 0 rgba(6,10,18,0.45))` }}>
    {text}
  </text>
);

/** Mono label in a small dark pill - the episode's readouts. */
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

/** Rain streaks that fall, then bend toward a target as `bend` goes 0..1. */
const Rain: React.FC<{ t: number; seed: number; n?: number; x0: number; x1: number; y0?: number; y1?: number; bend: number; tx?: number; ty?: number; speed?: number; color?: string; w?: number; o?: number }> = ({ t, seed, n = 26, x0, x1, y0 = -80, y1 = 1080, bend, tx, ty = 700, speed = 22, color = '#9FC8E8', w = 4, o = 0.55 }) => {
  const drops = [];
  for (let i = 0; i < n; i++) {
    const bx = x0 + rnd(seed, i) * (x1 - x0);
    const ph = (((t / speed + rnd(seed + 1, i)) % 1) + 1) % 1;
    const y = y0 + ph * (y1 - y0);
    const L = 58 + rnd(seed + 2, i) * 34;
    const k = bend * clamp(ph * 1.7 - 0.25);
    const ex = bx + ((tx ?? bx) - bx) * k;
    const ey = y + ((ty ?? y) - y) * k * 0.16;
    drops.push(
      <path key={i} d={`M ${bx} ${y - L} Q ${bx + (ex - bx) * 0.2} ${y - L * 0.3} ${ex} ${ey}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" opacity={o * (1 - ph * 0.25)} />
    );
  }
  return <g>{drops}</g>;
};

/** Top-down rain: dots landing on the map with a ripple ring each; `reroute` bends them into the ring instead. */
const MapRain: React.FC<{ t: number; seed: number; cells: Array<[number, number, number, number]>; reroute?: { x: number; y: number; k: number }; n?: number; o?: number }> = ({ t, seed, cells, reroute, n = 30, o = 0.9 }) => {
  const dots = [];
  for (let i = 0; i < n; i++) {
    const c = cells[Math.floor(rnd(seed, i) * cells.length)];
    const ph = (((t / 16 + rnd(seed + 1, i)) % 1) + 1) % 1;
    const sx = c[0] + rnd(seed + 2, i) * c[2];
    const sy = c[1] + rnd(seed + 3, i) * c[3];
    if (!reroute) {
      dots.push(
        <g key={i} opacity={o * (1 - ph * 0.5)}>
          <circle cx={sx} cy={sy} r={4.5} fill={CYAN} />
          <circle cx={sx} cy={sy} r={4 + ph * 16} fill="none" stroke={CYAN2} strokeWidth={2.5} opacity={(1 - ph) * 0.8} />
        </g>
      );
    } else {
      // the dot leaves its block and arcs into the ring
      const k = easeOut(clamp(ph / 0.62));
      const ax = sx + (reroute.x - sx) * k;
      const ay = sy + (reroute.y - sy) * k - Math.sin(k * Math.PI) * 46 * (0.5 + rnd(seed + 4, i) * 0.5);
      const rr = 4.5 - ph * 2;
      dots.push(
        <g key={i} opacity={o * (1 - clamp((ph - 0.62) / 0.38))}>
          <circle cx={ax} cy={ay} r={Math.max(1.4, rr)} fill={CYAN} />
          {ph < 0.2 ? <circle cx={sx} cy={sy} r={4 + ph * 20} fill="none" stroke={CYAN2} strokeWidth={2.5} opacity={(1 - ph / 0.2) * 0.7} /> : null}
        </g>
      );
    }
  }
  return <g>{dots}</g>;
};

/** Pip's coral umbrella, held at (x, y): a bold dome with a scalloped rim, ribs, a tip and a hooked pole. */
const Umbrella: React.FC<{ x: number; y: number; s?: number; r?: number; flip?: number }> = ({ x, y, s = 1, r = 0, flip = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M 0 44 L 0 -110" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M 0 44 q 0 18 16 15" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    <g transform={`scale(1 ${1 - flip * 0.55})`}>
      <path d="M -124 0 Q -120 -86 0 -114 Q 120 -86 124 0 Q 82 20 81 0 Q 49 20 48 0 Q 24 18 24 0 Q 0 16 0 0 Q -24 18 -24 0 Q -49 20 -50 0 Q -82 20 -83 0 Q -112 18 -124 0 Z" fill={CORAL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[-83, -50, -24, 0, 24, 50, 83].map((rx2, i) => (
        <path key={i} d={`M 0 -36 Q ${rx2 * 0.55} -72 ${rx2} ${i % 2 ? 4 : -3}`} stroke={INK} strokeWidth={4.5} fill="none" opacity={0.8} />
      ))}
      <path d="M -92 -40 Q 0 -98 92 -40" stroke={CORAL2} strokeWidth={6} fill="none" opacity={0.65} />
      <path d="M 0 -114 L 0 -126" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  </g>
);

/** The six-metre waterfall: a churning cyan column from `top` (often off-screen) down to `bot`, width w at x. */
const Falls: React.FC<{ x: number; w: number; top: number; bot: number; t: number; id: string; o?: number }> = ({ x, w, top, bot, t, id, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <linearGradient id={`${id}fall`} x1="0" y1={top} x2="0" y2={bot} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={DEEPW} />
        <stop offset="42%" stopColor={WATER} />
        <stop offset="80%" stopColor={CYAN} />
        <stop offset="100%" stopColor={SPRAY} />
      </linearGradient>
    </defs>
    <rect x={x - w / 2 - 10} y={top} width={w + 20} height={bot - top} rx={26} fill={`url(#${id}fall)`} stroke={INK} strokeWidth={8} />
    {/* churn streaks scrolling down */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const ph = (((t / 9 + i * 0.37) % 1) + 1) % 1;
      const yy = top + ph * (bot - top - 30);
      const sx = x - w / 2 + 18 + rnd(7, i) * (w - 60);
      return (
        <path key={i} d={`M ${sx} ${yy} q ${14 + rnd(8, i) * 20} ${26} ${rnd(9, i) * 30 - 12} ${58}`} stroke={SPRAY} strokeWidth={6 + rnd(10, i) * 5} fill="none" strokeLinecap="round" opacity={0.5 + ph * 0.4} />
      );
    })}
  </g>
);

/** White foam mound where the water lands: a bumpy outlined crest with churn highlights and burst droplets. */
const FoamBase: React.FC<{ x: number; y: number; w: number; t: number; spread?: number; o?: number }> = ({ x, y, w, t, spread = 0, o = 1 }) => {
  const rx = w / 2 + spread;
  const n = 10;
  const edge = Array.from({ length: n + 1 }).map((_, i) => {
    const k = i / n;
    const bx = x - rx + k * rx * 2;
    const bump = (1 - Math.abs(k - 0.5) * 1.6) * 26 + Math.sin(t / 4 + i * 2.2) * 7 + rnd(57, i) * 9;
    return `L ${bx} ${y - 10 - bump}`;
  }).join(' ');
  return (
    <g opacity={o}>
      <path d={`M ${x - rx} ${y + 16} ${edge} L ${x + rx} ${y + 16} Q ${x + rx * 0.6} ${y + 34} ${x} ${y + 34} Q ${x - rx * 0.6} ${y + 34} ${x - rx} ${y + 16} Z`} fill={SPRAY} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={x - rx * 0.2} cy={y - 16} rx={rx * 0.3} ry={9} fill="#FFFFFF" opacity={0.85} />
      <ellipse cx={x + rx * 0.24} cy={y - 12} rx={rx * 0.22} ry={7} fill="#FFFFFF" opacity={0.7} />
      <path d={`M ${x - rx * 0.5} ${y - 4} q ${rx * 0.14} ${-16} ${rx * 0.32} ${-6}`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
      {[0, 1, 2, 3, 4].map((i) => {
        const ph = (((t / 9 + i * 0.27) % 1) + 1) % 1;
        return <circle key={i} cx={x + (rnd(21, i) - 0.5) * rx * 1.9} cy={y - 16 - ph * (46 + spread * 0.4)} r={4 + ph * 7} fill={SPRAY} opacity={(1 - ph) * 0.85} />;
      })}
    </g>
  );
};

/** A splash crown bursting outward: arcs of spray, radius grows over ~26 frames. */
const SplashCrown: React.FC<{ x: number; y: number; t: number; r?: number; n?: number }> = ({ x, y, t, r = 330, n = 9 }) =>
  t < 0 || t > 30 ? null : (
    <g opacity={clamp((30 - t) / 14)}>
      {Array.from({ length: n }).map((_, i) => {
        const a = Math.PI * (0.08 + (i / (n - 1)) * 0.84);
        const L = r * easeOut(clamp(t / 18)) * (0.7 + rnd(31, i) * 0.5);
        const ex = x - Math.cos(a) * L;
        const ey = y - Math.sin(a) * L * 0.9;
        const cx2 = x - Math.cos(a) * L * 0.4;
        const cy2 = y - Math.sin(a) * L * 1.25;
        return <path key={i} d={`M ${x} ${y} Q ${cx2} ${cy2} ${ex} ${ey}`} stroke={SPRAY} strokeWidth={8 + rnd(32, i) * 8} fill="none" strokeLinecap="round" opacity={0.85} />;
      })}
    </g>
  );

/** Background building row for the street shots (parallax layer): the blocks, then their lit windows. */
const BK: React.FC<{ t: number; seed: number; y: number; h: number; x0?: number; x1?: number; color?: string; lit?: string; dense?: number }> = ({ t, seed, y, h, x0 = 0, x1 = 1920, color = '#16294D', lit = '#FFC27A', dense = 0.55 }) => (
  <g>
    {Array.from({ length: 9 }).map((_, b) => {
      const bw = 120 + rnd(seed, b) * 150;
      const bx = x0 + (b / 9) * (x1 - x0);
      const bh = h * (0.6 + rnd(seed + 1, b) * 0.55);
      return (
        <g key={b}>
          <rect x={bx} y={y - bh} width={bw} height={bh + 6} fill={color} stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) =>
              rnd(seed + 2, b * 9 + r * 3 + c) < dense ? (
                <rect key={`${r}${c}`} x={bx + 24 + c * ((bw - 48) / 3)} y={y - bh + 26 + r * 44} width={26} height={32} rx={4} fill={lit} opacity={0.5 + rnd(seed + 3, b * 3 + r) * 0.5} />
              ) : null
            )
          )}
        </g>
      );
    })}
  </g>
);

/** A street lamp with its cone of light. */
const LampPost: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={26} ry={7} fill="#000" opacity={0.35} />
    <path d="M 0 0 L 0 -210 Q 0 -244 34 -244 L 52 -244" stroke="#1A2337" strokeWidth={13} fill="none" strokeLinecap="round" />
    <ellipse cx={58} cy={-240} rx={17} ry={10} fill="#FFD9A0" stroke={INK} strokeWidth={5} />
    <Glow x={58} y={-234} r={120} kind="warm" o={0.5} />
    <path d={`M 58 -230 L -30 0 L 146 0 Z`} fill="#FFE9C4" opacity={0.14} />
  </g>
);

/** A parked car, side view; bob makes it float and slosh in the flood. */
const CarSide: React.FC<{ x: number; y: number; s?: number; color?: string; bob?: number; tilt?: number }> = ({ x, y, s = 1, color = '#31415F', bob = 0, tilt = 0 }) => (
  <g transform={`translate(${x} ${y - bob}) rotate(${tilt}) scale(${s})`}>
    <ellipse cx={0} cy={bob ? 8 : 30} rx={104} ry={bob ? 10 : 12} fill="#000" opacity={bob ? 0 : 0.4} />
    <path d="M -96 6 L -96 -18 Q -96 -34 -74 -36 L -46 -38 Q -20 -66 14 -66 L 40 -64 Q 70 -60 82 -36 L 94 -30 Q 100 -26 100 -12 L 98 6 Q 98 14 88 14 L -88 14 Q -96 14 -96 6 Z" fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -42 -36 L -20 -60 L 10 -60 L 10 -36 Z M 18 -36 L 20 -58 L 40 -56 L 56 -36 Z" fill="#9FC8E8" stroke={INK} strokeWidth={5} />
    <circle cx={-56} cy={14} r={19} fill="#141B2B" stroke={INK} strokeWidth={6} />
    <circle cx={62} cy={14} r={19} fill="#141B2B" stroke={INK} strokeWidth={6} />
    <rect x={86} y={-26} width={16} height={12} rx={4} fill="#FFE27A" stroke={INK} strokeWidth={4} />
  </g>
);

/** A storm drain in the roadway; choke > 0 makes it overflow around the grate. */
const DrainGrate: React.FC<{ x: number; y: number; s?: number; choke?: number; t: number }> = ({ x, y, s = 1, choke = 0, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-64} y={-10} width={128} height={22} rx={6} fill="#1A2337" stroke={INK} strokeWidth={5} />
    {[-38, -13, 12, 37].map((dx, i) => <path key={i} d={`M ${dx} -6 L ${dx} 8`} stroke="#0B1120" strokeWidth={6} />)}
    {choke > 0 ? (
      <g>
        <ellipse cx={0} cy={-14} rx={64 + choke * 30} ry={12 + choke * 8} fill={CYAN2} opacity={0.85} stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => {
          const ph = (((t / 8 + i * 0.33) % 1) + 1) % 1;
          return <circle key={i} cx={(rnd(41, i) - 0.5) * 90} cy={-16 - ph * 26} r={4 + ph * 5} fill={SPRAY} opacity={(1 - ph) * 0.85} />;
        })}
      </g>
    ) : null}
  </g>
);

/** The storm sky with drifting clouds and a faint far rain. */
const StormSky: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0B1530" />
        <stop offset="55%" stopColor={STORM2} />
        <stop offset="100%" stopColor="#2A3D66" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill={`url(#${id}sky)`} />
    {[0, 1, 2, 3].map((i) => {
      const cx = 200 + i * 480 + Math.sin(t / 40 + i) * 22;
      const cy = 120 + (i % 2) * 70;
      return (
        <g key={i} opacity={0.75}>
          <ellipse cx={cx} cy={cy} rx={190 + rnd(51, i) * 90} ry={54 + rnd(52, i) * 22} fill="#1A2A52" stroke={INK} strokeWidth={5} />
          <ellipse cx={cx + 70} cy={cy - 22} rx={110} ry={40} fill="#22345E" />
        </g>
      );
    })}
  </g>
);

// ---------- S1 (0-89): the street; every raindrop bends toward Pip under his coral umbrella ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const bend = kf(t, [[0, 0.12], [40, 0.12], [50, 1]], easeOut);
  const g = { x: 960, y: 762, scale: 1.02 };
  const pose = poseAt(t, [
    { f: 0, p: { x: g.x, y: g.y, scale: g.scale, yaw: 0.25, armL: { a: 12, b: -8 }, armR: { a: 158, b: -14 }, legL: { a: 7, b: -2 }, legR: { a: -5, b: 2 }, sway: 6 } },
    { f: 44, p: { tilt: -2, look: -0.5, headTilt: -3 } },
    { f: 56, p: { look: -0.75, headTilt: -5, squash: -0.04 } },
  ]);
  const hand = toWorld(pose, joints(pose).armR.end);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 500], [len, 486]]), kf(t, [[0, 0.98], [len, 1.04]]))}>
        <StormSky t={t} id="rt1" />
        <BK t={t} seed={12} y={640} h={360} color="#14234A" />
        <BK t={t} seed={19} y={720} h={280} color={WALLC} lit={CORAL2} />
        <Rain t={t} seed={3} n={40} x0={600} x1={1340} y0={-60} y1={760} bend={bend} tx={960} ty={700} color="#7FA8D8" w={5} o={0.5} speed={18} />
        <Rain t={t} seed={5} n={30} x0={660} x1={1280} y0={-40} y1={740} bend={bend} tx={960} ty={690} color={CYAN2} w={6} o={0.85} speed={14} />
        {/* the road, wet, with cyan reflections */}
        <rect x={0} y={880} width={1920} height={200} fill="#141B2B" stroke={INK} strokeWidth={6} />
        <path d="M 0 980 L 1920 980" stroke="#2A3A54" strokeWidth={8} strokeDasharray="90 70" />
        <ellipse cx={960} cy={930} rx={150} ry={14} fill={CYAN} opacity={0.16} />
        <ellipse cx={780} cy={990} rx={90} ry={10} fill={CYAN2} opacity={0.12} />
        <ellipse cx={1160} cy={1000} rx={110} ry={12} fill={CYAN2} opacity={0.12} />
        <CarSide x={742} y={842} s={0.72} color="#2E3D5C" />
        <LampPost x={700} y={884} s={0.86} />
        <LampPost x={1210} y={884} s={0.86} />
        <Glow x={960} y={640} r={210} kind="cool" o={0.32} />
        {/* Pip under the umbrella */}
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [40, 'worried'], [56, 'shock']]) }} rimId="rimBlue" shadow={0.5} />
        <Umbrella x={hand.x} y={hand.y} s={0.94} r={Math.sin(t / 17) * 2} />
        {/* rain pinging off the canopy */}
        {Array.from({ length: 5 }).map((_, i) => {
          const ph = (((t / 6 + i * 0.37) % 1) + 1) % 1;
          const px = hand.x - 88 + i * 44 + rnd(61, i) * 16;
          return ph < 0.4 ? <circle key={i} cx={px} cy={hand.y - 176} r={3.5} fill={SPRAY} opacity={(1 - ph / 0.4) * 0.8} /> : null;
        })}
        <Dust t={t} seed={9} x0={700} y0={520} w={520} h={260} n={9} o={0.2} />
        <Foreground blur={10}>
          <rect x={1250} y={0} width={670} height={1080} fill="#0A0F1E" opacity={0.9} />
        </Foreground>
      </g>
      {/* the kinetic caption, in film space */}
      <g style={{ paintOrder: 'stroke' }}>
        <Big y={148} size={54} text="ALL CITY RAIN" o={clamp((t - 6) / 6)} />
        {/* the arrow curving down to YOU */}
        <DrawOn d="M 960 176 Q 1096 210 1044 316" t={t - 32} dur={12} color={CYAN} width={9} />
        <path d="M 1066 298 L 1044 316 L 1045 287" stroke={CYAN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((t - 46) / 3)} />
        <Big y={372} size={86} text="YOU" color={CORAL} o={clamp((t - 50) / 6)} sw={12} />
      </g>
    </>
  );
};

// ---------- S2 (89-156): push in on Pip as the river wall rises behind him ----------
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const rise = kf(t, [[0, 1080], [14, 1080], [46, 236], [58, 208]], easeOut) + (t > 58 ? settle(t - 58, 6, 0.7, 9) : 0);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 820, scale: 1.5, yaw: 0.2, armL: { a: 16, b: -10 }, armR: { a: 156, b: -12 }, legL: { a: 9, b: -3 }, legR: { a: -7, b: 3 }, sway: 10 } },
    { f: 30, p: { look: -0.7, headTilt: -4 } },
    { f: 46, p: { squash: -0.06, tilt: -3 } },
  ]);
  const hand = toWorld(pose, joints(pose).armR.end);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 610], [len, 566]]), kf(t, [[0, 1.42], [len, 1.58]]))}>
        <StormSky t={t} id="rt2" />
        <BK t={t} seed={12} y={640} h={360} color="#14234A" />
        <BK t={t} seed={19} y={720} h={280} color={WALLC} lit={CORAL2} />
        <Rain t={t} seed={5} n={16} x0={660} x1={1280} y0={-40} y1={720} bend={0.9} tx={960} ty={rise} color={CYAN2} w={5} o={0.6} speed={13} />
        {/* the river wall, rising behind him */}
        <g>
          <rect x={560} y={rise} width={800} height={1080 - rise + 80} fill={`url(#rt2fall)`} stroke={INK} strokeWidth={9} />
          <defs>
            <linearGradient id="rt2fall" x1="0" y1={rise} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={CYAN} />
              <stop offset="45%" stopColor={WATER} />
              <stop offset="100%" stopColor={DEEPW} />
            </linearGradient>
          </defs>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
          const ph = (((t / 8 + i * 0.23) % 1) + 1) % 1;
          const yy = rise + 40 + ph * (1000 - rise);
          return <path key={i} d={`M ${620 + i * 74} ${yy} q 22 30 ${rnd(63, i) * 26 - 12} 64`} stroke={SPRAY} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />;
        })}
        {[0, 1, 2, 3].map((i) => {
          const ph = (((t / 10 + i * 0.29) % 1) + 1) % 1;
          return <circle key={`b${i}`} cx={660 + i * 190 + Math.sin(t / 7 + i) * 20} cy={rise + 60 + ph * 500} r={9 + ph * 10} fill={SPRAY} opacity={(1 - ph) * 0.5} />;
        })}
        {(() => {
          const wave = Array.from({ length: 8 }).map((_, i) => {
            const x0 = 560 + i * 100;
            return `Q ${x0 + 50} ${rise - (i % 2 ? 24 : 42) - Math.sin(t / 5 + i) * 4} ${x0 + 100} ${rise - (i % 2 ? 6 : 14)}`;
          }).join(' ');
          return <path d={`M 560 ${rise + 4} ${wave} L 1360 ${rise + 28} L 1360 ${rise + 52} L 560 ${rise + 52} Z`} fill={SPRAY} stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
        })()}
        </g>
        {/* the road */}
        <rect x={0} y={920} width={1920} height={160} fill="#141B2B" stroke={INK} strokeWidth={6} />
        <Glow x={960} y={640} r={230} kind="cool" o={0.3} />
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [26, 'shock']]) }} rimId="rimBlue" shadow={0.55} />
        <Umbrella x={hand.x} y={hand.y} s={0.62} r={-6 + Math.sin(t / 9) * 3} flip={clamp((t - 40) / 40) * 0.2} />
        <Dust t={t} seed={13} x0={700} y0={560} w={520} h={280} n={8} o={0.22} />
      </g>
    </>
  );
};

// ---------- the map set (S3-S7): blocks in the crop column ----------
const MAPX = 726;
const MAPY = 190;
const MAPW = 468;
const MAPH = 590;
const CELLS: Array<[number, number, number, number]> = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) CELLS.push([MAPX + 8 + c * 92, MAPY + 8 + r * 146, 84, 130]);

const CityMap: React.FC<{ t: number; k?: number; o?: number }> = ({ t, k = 1, o = 1 }) => {
  const blocks = [];
  let i = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const bx = MAPX + 8 + c * 92;
      const by = MAPY + 8 + r * 146;
      const on = clamp((t - (4 + i * 2.4)) / 7);
      const kind = rnd(71, i);
      const cells = (
        <g opacity={on}>
          <rect x={bx} y={by} width={84} height={130} rx={10} fill={kind < 0.3 ? '#1E3A33' : '#1B2A44'} stroke={CREAM} strokeWidth={4} opacity={0.95} />
          {kind < 0.3 ? (
            // park: trees and a pond
            <g>
              <circle cx={bx + 26} cy={by + 40} r={13} fill="#2E5A44" stroke={CREAM} strokeWidth={3} />
              <circle cx={bx + 58} cy={by + 74} r={16} fill="#2E5A44" stroke={CREAM} strokeWidth={3} />
              <ellipse cx={bx + 40} cy={by + 106} rx={20} ry={12} fill={WATER} stroke={CREAM} strokeWidth={3} />
            </g>
          ) : kind < 0.62 ? (
            // homes: two little houses
            <g>
              <rect x={bx + 12} y={by + 26} width={26} height={22} fill="#2A3C60" stroke={CREAM} strokeWidth={3} />
              <path d={`M ${bx + 8} ${by + 26} L ${bx + 25} ${by + 12} L ${bx + 42} ${by + 26} Z`} fill={CORAL2} stroke={CREAM} strokeWidth={3} />
              <rect x={bx + 46} y={by + 62} width={26} height={22} fill="#2A3C60" stroke={CREAM} strokeWidth={3} />
              <path d={`M ${bx + 42} ${by + 62} L ${bx + 59} ${by + 48} L ${bx + 76} ${by + 62} Z`} fill={CORAL2} stroke={CREAM} strokeWidth={3} />
            </g>
          ) : kind < 0.85 ? (
            // rooftops: a flat with AC boxes
            <g>
              <rect x={bx + 14} y={by + 30} width={56} height={70} rx={6} fill="#33436A" stroke={CREAM} strokeWidth={3} />
              <rect x={bx + 24} y={by + 44} width={16} height={14} fill="#22345E" stroke={CREAM} strokeWidth={2.5} />
              <rect x={bx + 46} y={by + 66} width={16} height={14} fill="#22345E" stroke={CREAM} strokeWidth={2.5} />
            </g>
          ) : (
            // a lot with a parked car top-down
            <g>
              <rect x={bx + 18} y={by + 34} width={22} height={44} rx={8} fill="#31415F" stroke={CREAM} strokeWidth={3} />
              <rect x={bx + 48} y={by + 58} width={22} height={44} rx={8} fill="#4A3040" stroke={CREAM} strokeWidth={3} />
            </g>
          )}
        </g>
      );
      blocks.push(<g key={`bk${i}`}>{on > 0 ? cells : null}</g>);
      i++;
    }
  }
  return (
    <g transform={`translate(${960 - (MAPX + MAPW / 2)} ${470 - (MAPY + MAPH / 2)}) scale(${k}) translate(${-(960 - (MAPX + MAPW / 2))} ${-(470 - (MAPY + MAPH / 2))})`} opacity={o}>
      {/* roads */}
      <rect x={MAPX} y={MAPY} width={MAPW} height={MAPH} fill="#16233C" stroke={CREAM} strokeWidth={5} opacity={clamp(t / 6)} />
      {Array.from({ length: 4 }).map((_, r) => (
        <path key={`hr${r}`} d={`M ${MAPX + 6} ${MAPY + 148 + r * 146} L ${MAPX + MAPW - 6} ${MAPY + 148 + r * 146}`} stroke="#2C3E5E" strokeWidth={10} opacity={clamp(t / 6)} />
      ))}
      {Array.from({ length: 5 }).map((_, c) => (
        <path key={`vr${c}`} d={`M ${MAPX + 92 + c * 92} ${MAPY + 6} L ${MAPX + 92 + c * 92} ${MAPY + MAPH - 6}`} stroke="#2C3E5E" strokeWidth={10} opacity={clamp(t / 6)} />
      ))}
      {blocks}
    </g>
  );
};

// ---------- S3 (156-293): the 10 km x 10 km map draws on; rain sweeps every block ----------
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const person = { x: 960, y: 470 };
  return (
    <>
      <Schematic t={t} id="rt3" />
      <g transform={camT(960, 470, kf(t, [[0, 1.0], [len, 1.06]]))}>
        <CityMap t={t} />
        {/* rain landing everywhere, seen from above */}
        <MapRain t={t} seed={23} cells={CELLS} n={34} />
        {/* the person dot, dry for now in the story but standing in it */}
        <circle cx={person.x} cy={person.y} r={11} fill={CORAL} stroke={INK} strokeWidth={4} />
        <path d={`M ${person.x - 16} ${person.y - 12} Q ${person.x} ${person.y - 30} ${person.x + 16} ${person.y - 12}`} stroke={CORAL} strokeWidth={5} fill="none" />
        <SchLabel x={person.x} y={person.y - 52} t={t - 108} text="YOU" size={26} color={CORAL2} />
      </g>
      <Chip y={110} text="10 KM × 10 KM" t={t - 28} />
      <Chip y={868} text="10 MM / HOUR" t={t - 84} />
      {/* the scale bar */}
      <g opacity={clamp((t - 96) / 8)}>
        <path d={`M 812 928 L 1108 928`} stroke={CREAM} strokeWidth={5} />
        <path d={`M 812 918 L 812 938 M 1108 918 L 1108 938`} stroke={CREAM} strokeWidth={5} />
        <text x={960} y={912} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={CREAM}>10 KM</text>
      </g>
    </>
  );
};

// ---------- S4 (293-374): the whole map; rain lands evenly on every block ----------
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <>
      <Schematic t={t} id="rt4" />
      <g transform={camT(960, 470, kf(t, [[0, 1.06], [len, 0.9]]))}>
        <CityMap t={t + 137} k={0.94} />
        <MapRain t={t} seed={29} cells={CELLS} n={40} o={0.95} />
        <circle cx={960} cy={470} r={10} fill={CORAL} stroke={INK} strokeWidth={4} />
      </g>
      <Chip y={872} text="EVERY BLOCK GETS RAIN" t={t - 6} size={30} />
    </>
  );
};

// ---------- S5 (374-465): the reroute - every drop arcs into one glowing ring ----------
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const ring = 40 + Math.sin(t / 5) * 7;
  return (
    <>
      <Schematic t={t} id="rt5" />
      <g transform={camT(960, kf(t, [[0, 470], [len, 460]]), kf(t, [[0, 0.9], [len, 1.16]]))}>
        <CityMap t={t + 218} k={0.94} o={0.92} />
        <MapRain t={t} seed={23} cells={CELLS} n={52} reroute={{ x: 960, y: 470, k: 1 }} />
        {/* the glowing target ring */}
        <circle cx={960} cy={470} r={ring} fill="none" stroke={CYAN} strokeWidth={7} opacity={0.9} style={{ filter: 'drop-shadow(0 0 18px rgba(77,232,255,0.6))' }} />
        <circle cx={960} cy={470} r={ring} fill="none" stroke={CREAM} strokeWidth={3} strokeDasharray="16 22" transform={`rotate(${t * 5} 960 470)`} />
        <circle cx={960} cy={470} r={13} fill={CORAL} stroke={INK} strokeWidth={4} />
        <path d={`M ${960 - 17} ${457} Q ${960} ${438} ${960 + 17} ${457}`} stroke={CORAL} strokeWidth={5} fill="none" />
        {Array.from({ length: 5 }).map((_, i) => <Sparkle key={i} x={960 + Math.cos(i * 2.2) * 130} y={470 + Math.sin(i * 1.8) * 110} t={t - 28 - i * 7} s={0.8} />)}
      </g>
      <Chip y={112} text="REROUTED" t={t - 2} color={CYAN2} />
    </>
  );
};

// ---------- S6 (465-543): the point swells; 1,000,000 m3 / HOUR counts up ----------
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const ball = 96 + Math.sin(t / 4) * 6;
  return (
    <>
      <Schematic t={t} id="rt6" />
      {/* streams pouring in from every edge */}
      {[[240, 300], [240, 640], [1680, 300], [1680, 640], [960, -40], [960, 980]].map(([sx, sy], i) => (
        <g key={i}>
          <Arrow x0={sx} y0={sy} x1={960 + (sx - 960) * 0.24} y1={470 + (sy - 470) * 0.24} t={t - 2 - i * 2} dur={20} color={CYAN} bend={0.1} />
        </g>
      ))}
      <g transform={camT(960, 470, 1.06)}>
        <circle cx={960} cy={470} r={13} fill={CORAL} stroke={INK} strokeWidth={4} />
        <path d={`M ${960 - 17} ${457} Q ${960} ${438} ${960 + 17} ${457}`} stroke={CORAL} strokeWidth={5} fill="none" />
        {/* the seething ball */}
        <circle cx={960} cy={470} r={ball} fill={`url(#rt6ball)`} stroke={INK} strokeWidth={8} />
        <defs>
          <radialGradient id="rt6ball" cx="0.38" cy="0.3" r="0.95">
            <stop offset="0%" stopColor={SPRAY} />
            <stop offset="34%" stopColor={CYAN} />
            <stop offset="100%" stopColor={DEEPW} />
          </radialGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = t / 6 + i * 1.6;
          return <path key={i} d={`M ${960 - 64 + i * 32} ${470 - 40 + Math.sin(a) * 30} q 24 ${12 + Math.sin(a * 1.4) * 14} ${48} ${8}`} stroke={SPRAY} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9} />;
        })}
        <circle cx={960} cy={470} r={ball + 12} fill="none" stroke={CYAN2} strokeWidth={4} opacity={0.5} />
      </g>
      <CountUp x={960} y={224} t={t - 4} to={1000000} dur={42} size={84} color={CREAM} format={(v) => Math.round(v).toLocaleString('en-US')} />
      <Chip y={312} text="m³ / HOUR" t={t - 50} size={40} color={CYAN2} />
    </>
  );
};

// ---------- S7 (543-630): 278 stamps in - TONNES / SECOND, with tonne cubes raining past ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const pop = t < 24 ? 0 : 1 + settle(t - 24, 7, 0.8, 10) * 0.16;
  return (
    <>
      <Schematic t={t} id="rt7" />
      <Rain t={t} seed={37} n={16} x0={680} x1={1240} y0={-60} y1={1140} bend={0} color="#5A7CB8" w={4} o={0.35} speed={16} />
      {/* tonne cubes raining past */}
      {Array.from({ length: 6 }).map((_, i) => {
        const ph = (((t / 22 + i * 0.19) % 1) + 1) % 1;
        const cx = 720 + rnd(43, i) * 460;
        const cy = -70 + ph * 1250;
        const rr = (1 - ph) * 0.4 + 0.6;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rnd(44, i) * 40 - 20}) scale(${0.5 + rnd(45, i) * 0.5})`} opacity={rr}>
            <rect x={-34} y={-34} width={68} height={68} rx={12} fill={CYAN} opacity={0.8} stroke={INK} strokeWidth={6} />
            <text y={12} textAnchor="middle" fontFamily={FONT.ui} fontSize={34} fill={INK} fontWeight={700}>t</text>
          </g>
        );
      })}
      <g transform={`translate(960 330) scale(${pop})`}>
        <text y={0} transform="translate(0 0)" textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={200} fill={CORAL} stroke={INK} strokeWidth={16} strokeLinejoin="round" paintOrder="stroke" style={{ filter: 'drop-shadow(0 10px 0 rgba(6,10,18,0.5))' }}>
          278
        </text>
      </g>
      <Chip y={452} text="TONNES / SECOND" t={t - 34} size={40} color={CREAM} />
      <Big y={560} size={30} text="A TRUCK, EVERY SECOND" color={CYAN2} o={clamp((t - 52) / 6) * 0.9} sw={7} />
    </>
  );
};

// ---------- S8 (630-797): the physics - a tiny jet can't carry this; the flow spreads ----------
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const jetW = kf(t, [[70, 16], [96, 18], [104, 42], [114, 92], [124, 148], [132, 156]], easeOut);
  const crossK = clamp((t - 96) / 8);
  return (
    <>
      <Schematic t={t} id="rt8" />
      {/* the point feeding the stream */}
      <circle cx={960} cy={168} r={30 + Math.sin(t / 4) * 4} fill={`url(#rt8ball)`} stroke={INK} strokeWidth={7} />
      <defs>
        <radialGradient id="rt8ball" cx="0.4" cy="0.32" r="0.95">
          <stop offset="0%" stopColor={SPRAY} />
          <stop offset="40%" stopColor={CYAN} />
          <stop offset="100%" stopColor={DEEPW} />
        </radialGradient>
      </defs>
      {/* the stream: thin jet that swells into the broad column */}
      <path d={`M 960 196 L 960 836`} stroke={CYAN} strokeWidth={jetW} strokeLinecap="round" opacity={0.95} />
      <path d={`M 960 196 L 960 836`} stroke={DEEPW} strokeWidth={jetW * 0.4} strokeLinecap="round" opacity={0.5} />
      {jetW > 30
        ? Array.from({ length: 6 }).map((_, i) => {
            const ph = (((t / 7 + i * 0.3) % 1) + 1) % 1;
            const yy = 220 + ph * 590;
            const sx = 960 - jetW / 2 + 16 + rnd(73, i) * (jetW - 40);
            return <path key={i} d={`M ${sx} ${yy} q ${12 + rnd(74, i) * 16} 22 ${rnd(75, i) * 20 - 8} 44`} stroke={SPRAY} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />;
          })
        : null}
      <FoamBase x={960} y={852} w={jetW * 1.6 + 40} t={t} spread={jetW > 100 ? (jetW - 100) * 1.4 : 0} />
      {/* the cross-out on the tiny jet */}
      <g opacity={crossK}>
        <path d={`M 892 380 L 1028 560 M 1028 380 L 892 560`} stroke={CORAL} strokeWidth={13} strokeLinecap="round" strokeDasharray={480} strokeDashoffset={480 * (1 - crossK)} />
      </g>
      <SchLabel x={960} y={228} t={t - 84} text="A TINY JET?" size={34} color={CREAM} />
      <Arrow x0={1108} y0={470} x1={1152} y1={470} t={t - 108} dur={9} color={CREAM} />
      <SchLabel x={1130} y={438} t={t - 112} text="SAME FLOW" size={26} color={CREAM} />
      <Arrow x0={806} y0={620} x1={862} y1={620} t={t - 122} dur={9} color={CORAL2} />
      <SchLabel x={840} y={678} t={t - 126} text="WIDER COLUMN" size={26} color={CORAL2} />
      <text x={960} y={906} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill={SCH.dim} opacity={clamp((t - 130) / 8)}>
        278 m³/s ÷ 9 m/s ≈ 31 m² OF COLUMN
      </text>
    </>
  );
};

// ---------- S9 (797-935): the six-metre waterfall on the street, Pip beside it for scale ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 1180, y: 808, scale: 0.42, yaw: -0.5, armL: { a: 150, b: -12 }, armR: { a: 10, b: -6 }, legL: { a: 8, b: -2 }, legR: { a: -6, b: 2 }, look: -0.6, headTilt: -4 } },
    { f: 40, p: { x: 1196, tilt: -3, squash: -0.03 } },
    { f: 100, p: { x: 1192, look: -0.8, headTilt: -5 } },
  ]);
  const hand = toWorld(pose, joints(pose).armL.end);
  return (
    <>
      <g transform={camT(940, kf(t, [[0, 520], [len, 500]]), kf(t, [[0, 1.04], [len, 1.12]]))}>
        <StormSky t={t} id="rt9" />
        <BK t={t} seed={12} y={620} h={380} color="#14234A" />
        <BK t={t} seed={19} y={700} h={300} color={WALLC} lit={CORAL2} />
        <Rain t={t} seed={5} n={18} x0={660} x1={1280} y0={-40} y1={700} bend={0.75} tx={960} ty={200} color={CYAN2} w={5} o={0.55} speed={13} />
        {/* the road */}
        <rect x={0} y={872} width={1920} height={208} fill="#141B2B" stroke={INK} strokeWidth={6} />
        <path d="M 0 972 L 1920 972" stroke="#2A3A54" strokeWidth={8} strokeDasharray="90 70" />
        {/* the waterfall, six metres wide, from above the frame */}
        <Falls x={880} w={396} top={-90} bot={876} t={t} id="rt9f" />
        <FoamBase x={880} y={884} w={430} t={t} spread={30 + t * 0.8} />
        {/* the sheet creeping across the road */}
        <path d={`M ${880 - 215 - 30 - t * 0.8} 872 L ${880 + 215 + 30 + t * 0.8} 872 L ${880 + 260 + t * 0.6} 1080 L ${880 - 260 - t * 0.6} 1080 Z`} fill={CYAN2} opacity={0.24} stroke={WATER} strokeWidth={4} />
        <Glow x={880} y={700} r={200} kind="cool" o={0.28} />
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [40, 'shock']]) }} rimId="rimBlue" shadow={0.5} />
        <Umbrella x={hand.x} y={hand.y} s={0.4} r={-8 + Math.sin(t / 8) * 3} />
        <Dust t={t} seed={15} x0={700} y0={560} w={480} h={260} n={8} o={0.2} />
      </g>
      {/* the 6 m ruler */}
      <g opacity={clamp((t - 6) / 8)}>
        <path d={`M 682 336 L 1078 336`} stroke={CREAM} strokeWidth={5} />
        <path d={`M 682 324 L 682 348 M 1078 324 L 1078 348`} stroke={CREAM} strokeWidth={5} />
        <text x={880} y={322} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={CREAM}>6 M</text>
      </g>
      {/* the force */}
      <g style={{ paintOrder: 'stroke' }} opacity={clamp((t - 92) / 6)}>
        <Big y={404} size={46} text="≈ 2.5 MILLION" color={CORAL2} sw={8} />
        <Big y={458} size={46} text="NEWTONS" color={CORAL} sw={8} />
      </g>
    </>
  );
};

// ---------- S10 (935-1008): the umbrella flips inside out in rising wind; then the crest curls in ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const flip = kf(t, [[0, 0], [38, 0], [52, 1]], easeOut);
  const wind = kf(t, [[0, 0], [26, 0.2], [44, 1], [58, 1], [66, 0]]);
  const lip = clamp((t - 58) / 14);
  const ribs = [20, 26, 32, 38];
  const broken = ribs.filter((r) => t > r).length / 5;
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 1010, scale: 1.5, yaw: 0, armL: { a: 12, b: -8 }, armR: { a: 160, b: -10 }, sway: 8 } },
    { f: 30, p: { look: -0.4, headTilt: -3 } },
    { f: 58, p: { look: -0.9, headTilt: -7, squash: -0.05 } },
  ]);
  const hand = toWorld(pose, joints(pose).armR.end);
  return (
    <>
      <g transform={camT(960, 560, kf(t, [[0, 1.3], [len, 1.36]]))}>
        <StormSky t={t} id="rt10" />
        <BK t={t} seed={12} y={640} h={360} color="#14234A" />
        {/* wind streaks */}
        {wind > 0
          ? Array.from({ length: 10 }).map((_, i) => {
              const ph = (((t / 5 + i * 0.23) % 1) + 1) % 1;
              const yy = 90 + i * 74 + Math.sin(t / 9 + i) * 8;
              return <path key={i} d={`M ${620 + ph * 700} ${yy} q 60 ${rnd(81, i) * 10 - 5} 150 0`} stroke={SPRAY} strokeWidth={5} fill="none" strokeLinecap="round" opacity={wind * 0.6} />;
            })
          : null}
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [30, 'shock'], [58, 'shock']]) }} rimId="rimBlue" shadow={0.4} />
        {/* the huge umbrella from below */}
        <g transform={`translate(${hand.x} ${hand.y})`}>
          <path d={`M 0 0 L 0 -240`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <path d={`M 0 0 q 0 20 18 17`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = -180 + (i * 180) / 7;
            const rad = (a * Math.PI) / 180;
            const R = 320 - flip * 60;
            const kink = broken > i / 8;
            const ex = Math.cos(rad) * R;
            const ey = Math.sin(rad) * R * 0.42 - 240 + (kink ? -14 : 0);
            return (
              <g key={i}>
                <path d={`M 0 -240 Q ${Math.cos(rad) * R * 0.5} ${-240 + Math.sin(rad) * R * 0.5 + (flip ? -30 : 0)} ${ex} ${ey}`} stroke={INK} strokeWidth={7} fill="none" />
                <path d={`M 0 -240 Q ${Math.cos(rad) * R * 0.5} ${-240 + Math.sin(rad) * R * 0.5 - flip * 40} ${ex} ${ey}`} fill={i % 2 ? CORAL : CORAL2} stroke={INK} strokeWidth={6} opacity={0.94} />
              </g>
            );
          })}
          <circle cx={0} cy={-240} r={10} fill={CORAL2} stroke={INK} strokeWidth={5} />
        </g>
        {/* the crest hangs from the top of frame and curls down (the dread beat) */}
        {lip > 0 ? (
          <g opacity={lip}>
            <path d={`M 520 -420 Q 560 ${-60 + 520 * lip} 760 ${20 + 380 * lip} Q 960 ${90 + 420 * lip} 1160 ${20 + 380 * lip} Q 1360 ${-60 + 520 * lip} 1400 -420 L 1400 -640 L 520 -640 Z`} fill={CYAN2} opacity={0.94} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d={`M 700 ${40 + 380 * lip} Q 960 ${110 + 420 * lip} 1220 ${40 + 380 * lip}`} stroke={SPRAY} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.85} />
            {Array.from({ length: 5 }).map((_, i) => {
              const ph = (((t / 6 + i * 0.33) % 1) + 1) % 1;
              return <circle key={i} cx={700 + i * 130} cy={60 + 400 * lip + ph * 60} r={7 + ph * 9} fill={CYAN} opacity={(1 - ph) * 0.9} />;
            })}
          </g>
        ) : null}
        <Glow x={960} y={300} r={180} kind="cool" o={0.2} />
      </g>
    </>
  );
};

// ---------- S11 (1008-1152): WHAM - the wall lands; the whitewater hides him; the splash blasts across ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const drop = kf(t, [[0, -560], [4, -30]], easeOut);
  const sheet = kf(t, [[8, 120], [26, 400], [60, 560], [110, 640], [len, 660]], easeOut);
  const punch = t < 4 ? 1.15 : 1.15 + (4 <= t && t < 12 ? (t - 4) * 0.025 : 0.2) - (t >= 12 ? Math.min(0.2, (t - 12) * 0.006) : 0);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 700, scale: 0.9, yaw: 0, spin: -0.2, tilt: -14, legL: { a: 60, b: -70 }, legR: { a: -20, b: -30 }, armL: { a: 130, b: -30 }, armR: { a: 150, b: -20 }, squash: -0.1 } },
    { f: 10, p: { y: 810, spin: -0.5, tilt: -30, squash: 0.3 } },
    { f: 16, p: { y: 836, spin: -0.7, tilt: -60, squash: 0.42, x: 930 } },
    { f: 26, p: { y: 856, spin: -0.8, tilt: -80, squash: 0.45, x: 900 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 520], [len, 500]]), punch)}>
        <StormSky t={t} id="rt11" />
        <BK t={t} seed={12} y={620} h={380} color="#14234A" />
        <BK t={t} seed={19} y={700} h={300} color={WALLC} lit={CORAL2} />
        <rect x={0} y={872} width={1920} height={208} fill="#141B2B" stroke={INK} strokeWidth={6} />
        {/* the falling wall, then the sheet */}
        {t < 8 ? (
          <g>
            <rect x={656} y={drop} width={608} height={1200} fill={`url(#rt11w)`} stroke={INK} strokeWidth={9} />
            <defs>
              <linearGradient id="rt11w" x1="0" y1={drop} x2="0" y2={drop + 900} gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={CYAN} />
                <stop offset="60%" stopColor={WATER} />
                <stop offset="100%" stopColor={DEEPW} />
              </linearGradient>
            </defs>
            <path d={`M 656 ${drop} Q 860 ${drop - 30} 1060 ${drop - 10} Q 1180 ${drop - 24} 1264 ${drop}`} stroke={SPRAY} strokeWidth={22} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [10, 'oops']]) }} rimId="rimBlue" shadow={0.4} />
        {/* the whitewater sheet covers the street and hides him */}
        <path d={`M 0 ${872 + 40} Q 480 ${872 - sheet * 0.5} 960 ${872 - sheet * 0.62} Q 1440 ${872 - sheet * 0.5} 1920 ${872 + 40} L 1920 1080 L 0 1080 Z`} fill={`url(#rt11s)`} stroke={INK} strokeWidth={8} />
        <defs>
          <linearGradient id="rt11s" x1="0" y1="740" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={SPRAY} />
            <stop offset="45%" stopColor={CYAN} />
            <stop offset="100%" stopColor={WATER} />
          </linearGradient>
        </defs>
        {/* churn on the sheet */}
        {Array.from({ length: 14 }).map((_, i) => {
          const ph = (((t / 6 + i * 0.27) % 1) + 1) % 1;
          const yy = 780 + ph * 260;
          const sx = 680 + rnd(83, i) * 560;
          return <path key={i} d={`M ${sx} ${yy} q ${16 + rnd(84, i) * 20} 18 ${rnd(85, i) * 24 - 10} 40`} stroke={SPRAY} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.75} />;
        })}
        <SplashCrown x={960} y={800} t={t - 4} r={360} n={10} />
        <FoamBase x={960} y={868} w={620} t={t} spread={sheet * 0.5} />
        <Glow x={960} y={780} r={260} kind="cool" o={0.35} />
        <Dust t={t} seed={17} x0={700} y0={600} w={520} h={300} n={10} o={0.28} />
      </g>
      {/* WHAM */}
      <g style={{ paintOrder: 'stroke' }}>
        <Big y={340} size={172} text="WHAM" color={CORAL} rot={-7} sw={16} o={clamp((t - 4) / 2) * clamp((26 - t) / 8)} />
      </g>
    </>
  );
};

// ---------- S12 (1152-1269): the road is a river; the drain chokes; cars bob; the umbrella floats by ----------
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const drift = kf(t, [[0, 0], [len, -70]]);
  const carFloat = kf(t, [[0, 0], [80, 0], [96, 10], [112, 16]]);
  return (
    <>
      <g transform={camT(960 + drift * 0.4, 520, kf(t, [[0, 1.12], [len, 1.2]]))}>
        <StormSky t={t} id="rt12" />
        <BK t={t} seed={12} y={600} h={400} color="#14234A" />
        <BK t={t} seed={19} y={690} h={310} color={WALLC} lit={CORAL2} />
        <rect x={0} y={760} width={1920} height={320} fill="#141B2B" stroke={INK} strokeWidth={6} />
        {/* the river road */}
        <path d={`M 0 788 Q 480 764 960 772 Q 1440 780 1920 764 L 1920 1080 L 0 1080 Z`} fill={`url(#rt12r)`} stroke={INK} strokeWidth={8} />
        <defs>
          <linearGradient id="rt12r" x1="0" y1="760" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={CYAN} />
            <stop offset="50%" stopColor={WATER} />
            <stop offset="100%" stopColor={DEEPW} />
          </linearGradient>
        </defs>
        {Array.from({ length: 16 }).map((_, i) => {
          const ph = (((t / 7 + i * 0.21) % 1) + 1) % 1;
          const yy = 800 + ph * 260;
          const sx = 640 + rnd(91, i) * 640 - ((t * 1.4 + i * 40) % 120);
          return <path key={i} d={`M ${sx} ${yy} q ${20 + rnd(92, i) * 22} 16 ${54 + rnd(93, i) * 20} 4`} stroke={SPRAY} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />;
        })}
        <ellipse cx={780} cy={936} rx={130} ry={14} fill={SPRAY} opacity={0.22} />
        <ellipse cx={1120} cy={952} rx={110} ry={12} fill={SPRAY} opacity={0.2} />
        <DrainGrate x={800} y={948} s={1.15} choke={clamp((t - 16) / 10)} t={t} />
        {/* the snapped umbrella drifting by */}
        <g transform={`translate(${1180 - t * 3.4} ${860 + Math.sin(t / 7) * 8}) rotate(${t * 2}) scale(0.5)`}>
          <path d={`M -96 0 Q 0 -110 96 0 Q 70 -30 48 -8 Q 24 -34 0 -10 Q -24 -34 -48 -8 Q -70 -30 -96 0 Z`} fill={CORAL} stroke={INK} strokeWidth={7} />
          <path d={`M 0 6 L 0 46 q 0 14 12 12`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <CarSide x={780} y={880} s={0.9} color="#31415F" bob={carFloat + Math.sin(t / 6) * 5} tilt={Math.sin(t / 9) * 2.4} />
        <CarSide x={1120} y={902} s={0.78} color="#4A3040" bob={carFloat * 0.8 + Math.sin(t / 7 + 1) * 4} tilt={-Math.sin(t / 8) * 2} />
        <LampPost x={660} y={780} s={0.9} />
        <LampPost x={1260} y={780} s={0.9} />
        <Glow x={960} y={840} r={300} kind="cool" o={0.3} />
        <Foreground blur={10}>
          <rect x={1240} y={600} width={700} height={480} fill="#0A0F1E" opacity={0.85} />
        </Foreground>
      </g>
    </>
  );
};

// ---------- S13 (1269-1385): the reveal - this street drowns, the next one over is absurdly dry ----------
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const slide = kf(t, [[0, 0], [44, 1]], easeOut);
  const seam = 1046 - slide * 210;
  const walk = 1310 - clamp((t - 40) / 54) * 150;
  const phase = walk * 0.045;
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.14], [len, 1.06]]))}>
        <StormSky t={t} id="rt13" />
        <BK t={t} seed={12} y={600} h={400} color="#14234A" />
        {/* the dry side's sky, brighter */}
        <rect x={seam} y={0} width={1920 - seam} height={1080} fill="#3A5580" opacity={0.5} />
        <BK t={t} seed={19} y={690} h={310} color={WALLC} lit={CORAL2} x0={seam + 40} />
        {/* the corner building sweeping across as the reveal slides */}
        <rect x={seam - 132} y={60} width={264} height={780} fill="#0E1730" stroke={INK} strokeWidth={8} />
        <rect x={seam - 108} y={110} width={54} height={70} fill={CORAL2} opacity={0.7} />
        <rect x={seam - 108} y={230} width={54} height={70} fill={CORAL2} opacity={0.5} />
        <rect x={seam - 108} y={350} width={54} height={70} fill={CORAL2} opacity={0.7} />
        <rect x={seam - 30} y={110} width={54} height={70} fill="#22345E" opacity={0.8} />
        <rect x={seam - 30} y={230} width={54} height={70} fill="#22345E" opacity={0.6} />
        <rect x={seam - 30} y={350} width={54} height={70} fill="#22345E" opacity={0.8} />
        {/* left: the flooded street (continuity of S12) */}
        <g>
          <path d={`M 0 760 L ${seam} 760 L ${seam} 1080 L 0 1080 Z`} fill="#141B2B" stroke={INK} strokeWidth={6} />
          <path d={`M 0 792 Q 260 772 560 780 L ${seam} 788 L ${seam} 1080 L 0 1080 Z`} fill={`url(#rt13f)`} stroke={INK} strokeWidth={7} />
          <defs>
            <linearGradient id="rt13f" x1="0" y1="760" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={CYAN} />
              <stop offset="50%" stopColor={WATER} />
              <stop offset="100%" stopColor={DEEPW} />
            </linearGradient>
          </defs>
          {Array.from({ length: 8 }).map((_, i) => {
            const ph = (((t / 7 + i * 0.24) % 1) + 1) % 1;
            const yy = 810 + ph * 250;
            const sx = 660 + rnd(95, i) * (seam - 700);
            return <path key={i} d={`M ${sx} ${yy} q 18 14 ${44 + rnd(96, i) * 16} 4`} stroke={SPRAY} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />;
          })}
          <CarSide x={760} y={868} s={0.8} color="#31415F" bob={Math.sin(t / 6) * 5} tilt={Math.sin(t / 9) * 2} />
          <DrainGrate x={880} y={950} s={0.9} choke={0.7} t={t} />
        </g>
        {/* right: the dry street */}
        <g>
          <path d={`M ${seam + 132} 760 L 1920 760 L 1920 1080 L ${seam + 132} 1080 Z`} fill="#3A3648" stroke={INK} strokeWidth={6} />
          <path d={`M ${seam + 132} 804 L 1920 804`} stroke="#4A4556" strokeWidth={10} strokeDasharray="80 60" />
          <ellipse cx={seam + 420} cy={930} rx={130} ry={16} fill="#55505F" opacity={0.5} />
          <CarSide x={seam + 430} y={842} s={0.72} color="#5A4A52" />
          {/* Mo strolling by, bone dry, umbrella furled */}
          <g transform={`translate(${walk} 0)`}>
            <Hero look={MO} pose={poseAt(t, [
              { f: 0, p: { x: 0, y: 826, scale: 0.6, facing: -1, yaw: -0.9, legL: { a: 26 * Math.sin(phase), b: -Math.max(0, 40 * Math.sin(phase + 1.2)) }, legR: { a: -26 * Math.sin(phase), b: -Math.max(0, 40 * Math.sin(phase + 1.2 + Math.PI)) }, armL: { a: 24 * Math.sin(phase), b: 10 }, armR: { a: 30, b: -20 }, sway: 8 * Math.sin(phase) } },
            ]) } rimId="rimR" shadow={0.5} />
          </g>
          <path d={`M ${walk - 30} 826 L ${walk - 30} 764`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${walk - 30} 764 q -4 -14 8 -16 q 10 -2 8 12 l -6 8`} fill={CORAL2} stroke={INK} strokeWidth={4} />
        </g>
        <Glow x={seam + 380} y={600} r={220} kind="warm" o={0.3} />
        <Dust t={t} seed={21} x0={seam + 200} y0={520} w={300} h={240} n={7} o={0.2} />
      </g>
      {/* STILL DRY, with a tick */}
      <g transform={`translate(${1020} ${842}) scale(${clamp((t - 54) / 6) * 0.3 + 0.7 + 0.3 * clamp((t - 54) / 6)})`} opacity={clamp((t - 54) / 6)}>
        <rect x={-118} y={-32} width={236} height={64} rx={32} fill="#101623" opacity={0.78} stroke={CREAM} strokeWidth={3} />
        <text y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={CREAM}>STILL DRY</text>
        <path d={`M 138 -6 L 150 10 L 176 -24`} stroke={CORAL} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={92} strokeDashoffset={92 * (1 - clamp((t - 62) / 5))} />
      </g>
    </>
  );
};

// ---------- S14 (1385-1715): back to the giant waterfall; the question and the end card hold ----------
export const S14: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 470], [len, 430]]), kf(t, [[0, 1.02], [len, 0.94]]))}>
        <StormSky t={t} id="rt14" />
        <BK t={t} seed={12} y={600} h={420} color="#14234A" />
        <BK t={t} seed={19} y={680} h={330} color={WALLC} lit={CORAL2} />
        <Rain t={t} seed={5} n={20} x0={660} x1={1280} y0={-40} y1={640} bend={0.8} tx={960} ty={120} color={CYAN2} w={5} o={0.5} speed={13} />
        <rect x={0} y={856} width={1920} height={224} fill="#141B2B" stroke={INK} strokeWidth={6} />
        <Falls x={960} w={500} top={-90} bot={860} t={t} id="rt14f" />
        <FoamBase x={960} y={872} w={560} t={t} spread={60} />
        <path d={`M 0 872 Q 480 850 960 852 Q 1440 854 1920 844 L 1920 1080 L 0 1080 Z`} fill={CYAN2} opacity={0.2} stroke={WATER} strokeWidth={4} />
        {Array.from({ length: 9 }).map((_, i) => {
          const ph = (((t / 7 + i * 0.24) % 1) + 1) % 1;
          const yy = 880 + ph * 180;
          const sx = 660 + rnd(97, i) * 600;
          return <path key={i} d={`M ${sx} ${yy} q 20 14 ${50 + rnd(98, i) * 18} 4`} stroke={SPRAY} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />;
        })}
        <Glow x={960} y={760} r={280} kind="cool" o={0.32} />
        <Dust t={t} seed={25} x0={700} y0={560} w={520} h={280} n={9} o={0.22} />
      </g>
      {/* the channel mark */}
      <text x={960} y={140} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill={CREAM} opacity={clamp((t - 26) / 8) * 0.85} letterSpacing={5}>
        BARELY MAKES SENSE
      </text>
    </>
  );
};

import React from 'react';
import { kf, clamp, lerp } from '../../engine/anim';
import { FONT } from '../../engine/fonts';
import { KitDefs } from '../../engine/kit';

// The 2.5D stage for `spider3d`: a diorama of flat planes hung at different depths inside a real CSS-3D
// perspective. Everything is still drawn as SVG in code (the studio's rule), but the camera now dollies,
// pans and turns through the set, near planes parallax hard against far ones, and depth becomes readable:
// far planes get fog and depth-of-field blur, near ones go soft the other way, and light sheets sit between
// the planes. The broadcast HUD lives outside the 3D world, so it stays perfectly sharp over the diorama.
//
// Screen: 1080 x 1920 (the vertical film). Art is authored in that space; a plane's `z` is its distance in
// px from the lens plane. Captions own the bottom ~300 px, so in-scene type stays above y 1540.

export type Cam = { x: number; y: number; z: number; rx: number; ry: number; fov: number };
export const cam = (o: Partial<Cam> = {}): Cam => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, fov: 1500, ...o });

/** A camera move: a value that rides a few keys across the shot's clock. */
export const ride = (t: number, keys: [number, number][], ease = (x: number) => x) => kf(t, keys, ease);

/** Depth of field: blur in px for a plane at this depth, focused at `focus`. Far and near both soften. */
export const dof = (z: number, focus = 0, k = 0.0055, max = 11) => Math.min(max, Math.abs(z - focus) * k);

/** The camera reaches every plane through context, so a plane can size itself for its depth. */
const CamCtx = React.createContext<Cam>(cam());

/** The lens. Children are planes; the whole world moves under the camera. */
export const Stage: React.FC<{ cam: Cam; bg?: string; children: React.ReactNode }> = ({ cam: c, bg = '#07060E', children }) => (
  <CamCtx.Provider value={c}>
  <div
    style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      backgroundColor: bg,
      perspective: `${c.fov}px`,
      perspectiveOrigin: '50% 50%',
    }}
  >
    {/* the shared filters and gradients: declared once, referenced by every plane's art */}
    <svg width={0} height={0} style={{ position: 'absolute' }}>
      <KitDefs />
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        transformStyle: 'preserve-3d',
        transformOrigin: '540px 960px',
        transform: `translate3d(${-c.x}px, ${-c.y}px, ${c.z}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg)`,
      }}
    >
      {children}
    </div>
  </div>
  </CamCtx.Provider>
);

/** One plane of the diorama. `blur` is the depth-of-field, `fog` a coloured haze laid over the art.
 *  `fit`: hold the art at screen size for its depth (backgrounds), so a dolly doesn't shrink the wall;
 *  the plane still parallaxes, because translation is not compensated. */
export const Plane: React.FC<{
  z: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  blur?: number;
  dim?: number;
  fog?: string;
  fogO?: number;
  light?: number;
  fit?: boolean;
  children?: React.ReactNode;
}> = ({ z, x = 0, y = 0, w = 1080, h = 1920, blur = 0, dim = 0, fog, fogO = 0, light = 0, fit, children }) => {
  const c = React.useContext(CamCtx);
  const depth = z + c.z;
  const fitK = fit === true ? (c.fov - depth) / c.fov : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: (1080 - w) / 2 + x,
        top: (1920 - h) / 2 + y,
        width: w,
        height: h,
        transform: fitK === 1 ? `translateZ(${z}px)` : `translateZ(${z}px) scale(${fitK})`,
        filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
        willChange: 'transform',
      }}
    >
      {children}
      {fog ? <div style={{ position: 'absolute', inset: 0, background: fog, opacity: fogO }} /> : null}
      {dim > 0 ? <div style={{ position: 'absolute', inset: 0, background: '#05060C', opacity: dim }} /> : null}
      {light > 0 ? <div style={{ position: 'absolute', inset: 0, background: '#FFF3D6', opacity: light, mixBlendMode: 'soft-light' }} /> : null}
    </div>
  );
};

/** An SVG canvas at the film's size, for a plane's art. */
export const Art: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 1080, h = 1920 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
    {children}
  </svg>
);

/** A soft volumetric sheet between two planes: the light in the room, the beam over the pitch. */
export const Beam: React.FC<{ z: number; d: string; o?: number; color?: string; blur?: number }> = ({ z, d, o = 0.5, color = '#FFE7B8', blur = 18 }) => (
  <Plane z={z} w={1400} h={2100} blur={blur}>
    <svg width={1400} height={2100} viewBox="0 0 1400 2100">
      <defs>
        <linearGradient id={`bm${d.length}${z}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={o} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#bm${d.length}${z})`} />
    </svg>
  </Plane>
);

// ------------------------------------------------------------------ the broadcast HUD (screen space, sharp)

export const RED = '#FF4D3D';
export const CYAN = '#5BE8FF';
export const CREAM = '#F6EFE3';
export const INK = '#0B0D16';
export const GOLD = '#FFC55C';

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/** The viewer count: climbs over the shot, ticking like a live figure rather than a clean ramp. */
export const viewers = (t: number, from: number, to: number, jitter = 1) => {
  const p = clamp(t / 40);
  const wobble = Math.sin(t * 0.7) * 40 * jitter + Math.sin(t * 2.3) * 12 * jitter;
  return Math.max(0, lerp(from, to, p) + (p < 1 ? wobble : 0));
};

/** The corner chrome: LIVE pill, elapsed clock, viewer count, and the required FICTIONAL tag. */
export const Hud: React.FC<{
  f: number;
  t?: number;
  live?: number; // 0..1 how present the chrome is
  count?: number;
  label?: string;
  fictional?: boolean;
  record?: boolean;
}> = ({ f, t = 0, live = 1, count, label = 'LIVE', fictional = true, record = false }) => {
  const o = clamp(live);
  if (o <= 0) return null;
  const dot = 0.55 + 0.45 * Math.abs(Math.sin(f / 5));
  const secs = Math.floor(f / 30) + 12 * 60;
  const clock = `${String(Math.floor(secs / 3600)).padStart(2, '0')}:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: o }}>
      <div style={{ position: 'absolute', left: 46, top: 54, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: record ? 'rgba(20,8,12,0.82)' : 'rgba(24,8,10,0.82)',
            border: `3px solid ${RED}`,
            borderRadius: 999,
            padding: '10px 22px 10px 16px',
            boxShadow: '0 8px 26px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ width: 18, height: 18, borderRadius: 9, background: RED, opacity: dot }} />
          <div style={{ fontFamily: FONT.ui, fontSize: 26, fontWeight: 700, letterSpacing: 4, color: CREAM }}>{label}</div>
        </div>
        <div style={{ fontFamily: FONT.ui, fontSize: 24, color: CREAM, opacity: 0.72, letterSpacing: 2, textShadow: '0 2px 8px #000' }}>
          {clock}
        </div>
      </div>
      {count !== undefined ? (
        <div
          style={{
            position: 'absolute',
            right: 46,
            top: 52,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(8,12,24,0.72)',
            border: '2px solid rgba(91,232,255,0.45)',
            borderRadius: 999,
            padding: '10px 22px 10px 18px',
          }}
        >
          <svg width={30} height={22} viewBox="0 0 30 22">
            <path d="M2 11 C7 3 23 3 28 11 C23 19 7 19 2 11 Z" fill="none" stroke={CYAN} strokeWidth={2.6} />
            <circle cx={15} cy={11} r={4.4} fill={CYAN} />
          </svg>
          <div style={{ fontFamily: FONT.ui, fontSize: 30, fontWeight: 700, color: CREAM, letterSpacing: 1 }}>{fmt(count)}</div>
        </div>
      ) : null}
      {fictional ? (
        <div
          style={{
            position: 'absolute',
            left: 46,
            bottom: 330,
            fontFamily: FONT.ui,
            fontSize: 20,
            letterSpacing: 5,
            color: CREAM,
            opacity: 0.62,
            border: '2px solid rgba(246,239,227,0.35)',
            borderRadius: 8,
            padding: '6px 12px',
          }}
        >
          FICTIONAL
        </div>
      ) : null}
    </div>
  );
};

/** One chat line as a floating pill. Used at three depths so chat itself has parallax. */
export const ChatPill: React.FC<{ x: number; y: number; name: string; text: string; s?: number; rot?: number; hot?: boolean; o?: number }> = ({ x, y, name, text, s = 1, rot = 0, hot = false, o = 1 }) => {
  const w = Math.max(250, text.length * 19 + 150);
  const h = 86;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={hot ? '#2A1622' : '#12162A'} opacity={0.94} stroke={hot ? RED : '#39405F'} strokeWidth={3} />
      <text x={-w / 2 + 26} y={-8} fontFamily={FONT.ui} fontSize={18} fill={hot ? RED : CYAN} letterSpacing={1.5}>
        {name}
      </text>
      <text x={-w / 2 + 26} y={24} fontFamily={FONT.title} fontWeight={800} fontSize={28} fill={CREAM}>
        {text}
      </text>
    </g>
  );
};

const CHAT: [string, string][] = [
  ['moonlit_mo', 'he is LIVE again'],
  ['clip_it_now', 'CLIPPED'],
  ['not_asleep', 'it is 4 am chat'],
  ['turf_goblin', 'goal of the century'],
  ['snack_reviewer', '10/10 would bite'],
  ['nap_arc', 'one more minute'],
  ['bracketeer', 'chat is not okay'],
  ['lamp_post', 'this is cinema'],
  ['small_plate', 'the plate is bigger than him'],
  ['refund_please', 'do not end the stream'],
  ['quiet_fan', 'wholesome speedrun'],
  ['second_bite', 'he is dancing again'],
];

/** The chat column: lines rise, stagger and fade, each at its own depth band. */
export const ChatCol: React.FC<{ t: number; n?: number; seed?: number; o?: number; x?: number }> = ({ t, n = 4, seed = 1, o = 0.92, x = 806 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }} opacity={o}>
    {Array.from({ length: n }).map((_, i) => {
      const period = 96 + ((i * 37 + seed * 13) % 40);
      const born = (t + i * (period / n) + seed * 11) % period;
      const k = born / period;
      const [name, text] = CHAT[(i * 5 + seed * 3) % CHAT.length];
      return (
        <ChatPill
          key={i}
          x={x - i * 26}
          y={420 + i * 190 - k * 120}
          name={name}
          text={text}
          s={0.78 - i * 0.06}
          rot={i % 2 ? 1.4 : -1.2}
          hot={(i + seed) % 4 === 0}
          o={Math.min(1, Math.sin(Math.PI * clamp(k)) * 2.2)}
        />
      );
    })}
  </svg>
);

/** An emoji-ish burst: original little glyphs (no font emoji), thrown outward and falling. */
export const EmojiBurst: React.FC<{ t: number; x?: number; y?: number; n?: number; seed?: number }> = ({ t, x = 540, y = 1100, n = 14, seed = 2 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + seed;
      const life = ((t * 0.9 + i * 7 + seed * 5) % 54) / 54;
      const r = 60 + life * 420;
      const px = x + Math.cos(a) * r * 1.1;
      const py = y + Math.sin(a) * r * 0.8 + life * life * 260;
      const sz = 26 + (i % 3) * 10;
      const kind = i % 4;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${sz / 26}) rotate(${a * 57 + t * 2})`} opacity={Math.sin(Math.PI * life) * 0.95}>
          {kind === 0 ? <path d="M0 -16 L5 -4 L18 -2 L8 6 L10 19 L0 12 L-10 19 L-8 6 L-18 -2 L-5 -4 Z" fill={GOLD} stroke={INK} strokeWidth={2} /> : null}
          {kind === 1 ? (
            <g>
              <circle r={14} fill={RED} stroke={INK} strokeWidth={2.5} />
              <circle cx={-5} cy={-4} r={2.6} fill={INK} />
              <circle cx={5} cy={-4} r={2.6} fill={INK} />
              <path d="M -7 5 Q 0 12 7 5" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
          {kind === 2 ? <path d="M0 -15 C 10 -15 15 -6 15 2 C 15 12 8 16 0 16 C -8 16 -15 12 -15 2 C -15 -6 -10 -15 0 -15 Z" fill={CYAN} stroke={INK} strokeWidth={2.5} /> : null}
          {kind === 3 ? (
            <g>
              <circle r={13} fill={CREAM} stroke={INK} strokeWidth={2.5} />
              <path d="M -6 -2 L -2 3 M 6 -2 L 2 3" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      );
    })}
  </svg>
);

/** A hard stamp across the diorama: a chat verdict, a grade, a warning. Sharp, screen-space. */
export const Stamp: React.FC<{ t: number; text: string; sub?: string; y?: number; color?: string; rot?: number; size?: number; x?: number; d?: number }> = ({ t, text, sub, y = 620, color = RED, rot = -7, size = 92, x = 540, d = 6 }) => {
  if (t < 0) return null;
  const k = clamp(t / d);
  const s = 1.35 - 0.35 * clamp(t / 4) + (t < d ? 0 : 0);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={clamp(k * 3) * clamp((60 - t) / 12)}>
        <rect x={-470} y={-62} width={940} height={124} rx={18} fill="rgba(8,8,16,0.82)" stroke={color} strokeWidth={6} />
        <text y={sub ? -6 : 16} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={size} fill={color} letterSpacing={2}>
          {text}
        </text>
        {sub ? (
          <text y={44} textAnchor="middle" fontFamily={FONT.ui} fontSize={28} fill={CREAM} letterSpacing={4}>
            {sub}
          </text>
        ) : null}
      </g>
    </svg>
  );
};

/** Big stroked display type, in the title face. Screen space, over the diorama. */
export const Big: React.FC<{ t: number; text: string; x?: number; y: number; size: number; color?: string; o?: number; rot?: number; sw?: number; d?: number }> = ({ t, text, x = 540, y, size, color = '#FFFFFF', o = 1, rot = 0, sw = 12, d = 5 }) => {
  if (t < 0 || o <= 0) return null;
  const k = clamp(t / d);
  const s = 0.84 + 0.16 * k;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <text
        x={x}
        y={y}
        transform={`rotate(${rot} ${x} ${y}) translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}
        textAnchor="middle"
        fontFamily={FONT.title}
        fontWeight={800}
        fontSize={size}
        fill={color}
        stroke={INK}
        strokeWidth={sw}
        strokeLinejoin="round"
        paintOrder="stroke"
        opacity={o * k}
        style={{ filter: 'drop-shadow(0 8px 0 rgba(4,6,12,0.5))' }}
      >
        {text}
      </text>
    </svg>
  );
};

/** A small mono readout in a pill. */
export const Chip: React.FC<{ t: number; text: string; x?: number; y: number; size?: number; color?: string; d?: number }> = ({ t, text, x = 540, y, size = 30, color = CREAM, d = 5 }) => {
  if (t < 0) return null;
  const k = clamp(t / d);
  const w = text.length * size * 0.63 + 56;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${0.78 + 0.22 * k})`} opacity={k}>
        <rect x={-w / 2} y={-(size * 0.9 + 16) / 2} width={w} height={size * 0.9 + 16} rx={(size * 0.9 + 16) / 2} fill="#0C1020" opacity={0.86} stroke={color} strokeWidth={3} />
        <text y={size * 0.32} textAnchor="middle" fontFamily={FONT.ui} fontSize={size} fill={color} letterSpacing={2}>
          {text}
        </text>
      </g>
    </svg>
  );
};

/** Pop scale/opacity with a small overshoot; nothing before t=0. */
export const pop = (t: number, d = 7) => (t < 0 ? 0 : t < d ? 0.6 + 0.4 * Math.sin((t / d) * Math.PI * 0.62) : 1);

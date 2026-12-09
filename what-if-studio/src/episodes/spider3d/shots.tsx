import React from 'react';
import { clamp, lerp, rnd, poseAt, walkPose, basePose, Hero, LOOKS, Look, Pose, ShotProps } from '../../engine';
import { FONT } from '../../engine/fonts';
import { Art, Plane, Stage, cam, ride, Beam, Stamp, Big, Chip, EmojiBurst, pop, RED, CYAN, CREAM, INK, GOLD } from './stage';
import { NightBed, DawnStreet, RoofsDown, Kitchen, SchoolGate, Classroom, Hallway, Gym, ParkTree, WebRoom, WebHall, ThreadSpider, Cat, Dog, Motes, WebPatch, strand, Glow, WEB_D } from './sets';

// "What if you become spiderman for 1 day?" - the 2.5D cut, told with a wholly original cartoon: the web kid,
// a crimson-and-amber suit with big rounded lenses and our own smiling thread-spider badge. No web-pattern
// print, no famous emblem, no trade dress, and the name of any existing hero never appears on screen or in
// the voice. The camera lives inside each set: stacks of planes, a lens that dollies and pans, near planes
// blurring against far ones. Fun first, webs-everywhere cleanup second, and FICTIONAL tags ride the cards.

const KID = LOOKS.webkid;

/** A standing pose: give the x, where the feet land, the scale, and anything else. */
const P = (x: number, feet: number, scale = 1.1, extra: Partial<Pose> = {}): Partial<Pose> => ({ x, y: feet - 140 * scale, scale, ...extra });

/** The actor on his own plane. */
const Actor: React.FC<{ pose: Pose; look?: Look; z?: number; blur?: number; shadow?: number }> = ({ pose, look = KID, z = 0, blur = 0, shadow = 1 }) => (
  <Plane z={z} blur={blur}>
    <Art>
      <Hero pose={pose} look={look} shadow={shadow} />
    </Art>
  </Plane>
);

/** The replay chrome: bars, a tag, and the FICTIONAL note. The `replay` look adds the grade. */
const Replay: React.FC<{ t: number; label: string }> = ({ t, label }) => {
  const k = clamp(t / 6);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 78, background: 'rgba(6,10,18,0.86)', borderBottom: `3px solid ${CYAN}` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 78, background: 'rgba(6,10,18,0.86)', borderTop: `3px solid ${CYAN}` }} />
      <div style={{ position: 'absolute', left: 46, top: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 12, height: 34, background: CYAN }} />
        <div style={{ width: 12, height: 34, background: CYAN }} />
        <div style={{ fontFamily: FONT.title, fontWeight: 800, fontSize: 40, color: CYAN, letterSpacing: 4 }}>REPLAY</div>
      </div>
      <div style={{ position: 'absolute', right: 46, top: 22, fontFamily: FONT.ui, fontSize: 26, color: CREAM, letterSpacing: 3 }}>{label}</div>
      <div style={{ position: 'absolute', left: 46, bottom: 20, fontFamily: FONT.ui, fontSize: 20, color: CREAM, opacity: 0.7, letterSpacing: 4, border: '2px solid rgba(246,239,227,0.4)', borderRadius: 8, padding: '4px 10px' }}>
        FICTIONAL
      </div>
    </div>
  );
};

/** A small bordered FICTIONAL tag for the card shots. */
const Tag: React.FC<{ t: number; y?: number }> = ({ t, y = 1560 }) => {
  if (t < 0) return null;
  return (
    <div style={{ position: 'absolute', left: 46, top: y, fontFamily: FONT.ui, fontSize: 20, letterSpacing: 5, color: CREAM, opacity: 0.62 * clamp(t / 8), border: '2px solid rgba(246,239,227,0.35)', borderRadius: 8, padding: '6px 12px' }}>
      FICTIONAL
    </div>
  );
};

/** An expanding dust ring for landings. */
const DustRing: React.FC<{ t: number; x?: number; y?: number; delay?: number }> = ({ t, x = 540, y = 1600, delay = 0 }) => {
  const k = clamp((t - delay) / 22);
  if (k <= 0) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <ellipse cx={x} cy={y} rx={40 + k * 260} ry={(40 + k * 260) * 0.24} fill="none" stroke="#EFE7DA" strokeWidth={8 * (1 - k)} opacity={0.75 * (1 - k)} />
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2;
        const r = 60 + k * 300 + rnd(7, i) * 60;
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.24} r={5 + k * 9} fill="#EFE7DA" opacity={0.7 * (1 - k)} />;
      })}
    </svg>
  );
};

/** A web line with a splat where it grips. */
const WebLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; o?: number }> = ({ x1, y1, x2, y2, w = 5, o = 1 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={WEB_SPLAT_COLOR} strokeWidth={w} strokeLinecap="round" opacity={o} />
    <g opacity={o}>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return <line key={i} x1={x1} y1={y1} x2={x1 + Math.cos(a) * 26} y2={y1 + Math.sin(a) * 26} stroke={WEB_SPLAT_COLOR} strokeWidth={w * 0.6} strokeLinecap="round" />;
      })}
    </g>
  </svg>
);
const WEB_SPLAT_COLOR = '#F2ECF6';

// ================================================================== the hook: S1 - S2b

/** S1: the dark bedroom, the promise lands on a thread, the title stamps in. */
export const S1: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -170], [87, -30]]), x: ride(t, [[0, 14], [87, -8]]), ry: ride(t, [[0, -3.4], [87, 0.6]]) });
  const drop = clamp((t - 8) / 40);
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <NightBed t={t} moon={1} />
        <Plane z={-120}>
          <Art>
            {/* the sleeper: plain kid in pyjamas, breathing */}
            <g transform={`translate(500 1200) scale(2.0) rotate(${-4})`}>
              <ellipse cx={0} cy={96} rx={168} ry={44} fill="#F1E7D6" opacity={0.96} stroke={INK} strokeWidth={5} />
              <circle cx={0} cy={0} r={82} fill="#E9C29B" stroke={INK} strokeWidth={6} />
              <path d="M -82 -6 Q -56 -74 0 -78 Q 56 -74 82 -6 Q 50 -36 0 -36 Q -50 -36 -82 -6 Z" fill="#241B15" />
              <path d="M -44 4 Q -30 12 -16 4" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d="M 16 4 Q 30 12 44 4" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
              <ellipse cx={0} cy={36} rx={15} ry={10} fill="#5A2A22" opacity={0.7} />
              <rect x={-120} y={112} width={240} height={60} rx={26} fill="#D8342A" opacity={0.9} stroke={INK} strokeWidth={4} />
            </g>
          </Art>
        </Plane>
        <Plane z={60} blur={0.4}>
          <Art>
            {/* the mascot lowering on its thread by the window */}
            <ThreadSpider x={880} y={300 + drop * 180} s={1.15} t={t} thread={0.5 + drop * 0.5} o={0.95} />
          </Art>
        </Plane>
        <Beam z={-40} d="M 620 -100 L 760 1920 L 1080 1920 L 960 -100 Z" o={0.14} color="#BFD2FF" blur={24} />
      </Stage>
      <Big t={t - 6} y={492} size={96} text="SPIDER POWERS" />
      <Big t={t - 16} y={604} size={56} text="FOR ONE DAY" color={GOLD} />
      <Chip t={t - 26} y={690} text="A FICTIONAL DAY" />
    </>
  );
};

/** S1b: macro - the hand presses the wall and STICKS; the tug fails. */
export const S1b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [56, 200]]), x: ride(t, [[0, -40], [56, -110]]), y: ride(t, [[0, 60], [56, 120]]) });
  // the arm: reaches, presses, then tugs while the hand stays put
  const press = clamp(t / 10);
  const tug = clamp((t - 22) / 8) * (0.5 + 0.5 * Math.sin((t - 22) / 3.4));
  const hx = 620 + press * 130 - tug * 60;
  const hy = 900 + press * 40 - tug * 10;
  const spread = 1 - press * 0.35;
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <Plane z={-700} w={1600} h={2200} fit blur={4} fog="#080714" fogO={0.14}>
          <Art w={1600} h={2200}>
            {/* the wall he sticks to */}
            <rect x={-300} y={-200} width={2200} height={2600} fill="#241B3E" />
            <rect x={-300} y={1560} width={2200} height={40} fill="#0A0814" opacity={0.8} />
            <rect x={-300} y={620} width={2200} height={10} fill="#3A2E58" opacity={0.7} />
          </Art>
        </Plane>
        <Plane z={-60}>
          <Art>
            {/* the arm in the crimson sleeve, and the hand splayed on the wall */}
            <path d={`M -80 1500 Q ${300} ${1400 - tug * 30} ${hx - 90} ${hy + 130}`} stroke="#B02A22" strokeWidth={98} fill="none" strokeLinecap="round" />
            <path d={`M -80 1500 Q ${300} ${1400 - tug * 30} ${hx - 90} ${hy + 130}`} stroke="#D8342A" strokeWidth={86} fill="none" strokeLinecap="round" />
            <g transform={`translate(${hx} ${hy}) rotate(${-8 + tug * 4})`}>
              <ellipse cx={0} cy={0} rx={96} ry={82 * spread} fill="#D8342A" stroke="#14101C" strokeWidth={7} />
              {[-56, -20, 16, 52].map((dx, i) => (
                <ellipse key={i} cx={dx * spread} cy={-96 - (i % 2) * 14} rx={21} ry={56 * spread} fill="#D8342A" stroke="#14101C" strokeWidth={6} transform={`rotate(${dx / 4.4} ${dx * spread} -96)`} />
              ))}
              <ellipse cx={-92} cy={14} rx={24} ry={46} fill="#D8342A" stroke="#14101C" strokeWidth={6} transform="rotate(40 -92 14)" />
              {/* the squish rings where it grips */}
              <ellipse cx={0} cy={-6} rx={112} ry={72} fill="none" stroke="#F2ECF6" strokeWidth={4} opacity={0.35 * press} />
            </g>
          </Art>
        </Plane>
        <Plane z={560} w={1400} h={2100} blur={9}>
          <Art w={1400} h={2100}>
            <rect x={-100} y={1500} width={1600} height={700} fill="#0A0814" opacity={0.85} />
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 10} y={420} text="THEY STICK" color={GOLD} />
      <Chip t={t - 30} y={500} text="TUG ALL YOU WANT" color={CREAM} size={24} />
    </>
  );
};

/** S2: the wall, then the whole ceiling walk, upside down under the lamp. */
export const S2: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -80], [104, 20]]), x: ride(t, [[0, -10], [104, 30]]), rx: ride(t, [[0, 3], [104, 0.6]]), ry: ride(t, [[0, -2], [104, 1.4]]) });
  const S = 1.08;
  // climb: feet rise up the wall; flip: the spin onto the ceiling; walk: inverted across
  const climb = poseAt(t, [
    { f: 0, p: P(190, 1560, S, { expr: 'happy', facing: 1, tilt: 8, armL: { a: 150, b: -60 }, armR: { a: 30, b: -20 }, legL: { a: 20, b: -30 }, legR: { a: -20, b: -10 } }) },
    { f: 26, p: { y: 480 - 140 * S, legL: { a: -24, b: -46 }, legR: { a: 26, b: -40 }, armL: { a: 140, b: -70 }, armR: { a: 40, b: -30 }, tilt: 4 } },
    { f: 44, p: { y: 656, spin: 180, tilt: 0, squash: 0.05, expr: 'happy', armL: { a: 160, b: -20 }, armR: { a: 160, b: -20 }, legL: { a: 30, b: -60 }, legR: { a: -30, b: -60 }, headTilt: 0 } },
  ]);
  const wk = clamp((t - 44) / 60);
  const phase = wk * 9;
  const s = Math.sin(phase);
  const walk: Pose = {
    ...basePose,
    x: 190 + wk * 620,
    y: 656,
    scale: S,
    spin: 180,
    tilt: 2 * s,
    headTilt: 2 * s,
    facing: 1,
    yaw: 0,
    expr: 'happy',
    armL: { a: 150 + 24 * s, b: -18 },
    armR: { a: 150 - 24 * s, b: -18 },
    legL: { a: 26 * s, b: -40 * Math.max(0, s) },
    legR: { a: -26 * s, b: -40 * Math.max(0, -s) },
  };
  const pose: Pose = t < 44 ? climb : walk;
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <NightBed t={t} moon={0.9} dawn={t > 60 ? clamp((t - 60) / 44) : 0} ceil={1} />
        {/* grip dabs on the ceiling line where hands and feet land */}
        <Plane z={30} blur={0.3}>
          <Art>
            {Array.from({ length: 9 }).map((_, i) => {
              const x = 210 + wk * 620 - i * 62;
              if (x < 160) return null;
              return <ellipse key={i} cx={x} cy={316} rx={13} ry={5} fill="#F2ECF6" opacity={0.5 - i * 0.04} />;
            })}
          </Art>
        </Plane>
        <Actor pose={pose} shadow={0} />
        <Beam z={-30} d="M 180 -100 L 300 1920 L 460 1920 L 320 -100 Z" o={0.2} color="#FFD79A" blur={22} />
        {t > 70 ? <Motes t={t} seed={9} n={8} y0={200} y1={1300} o={0.3} /> : null}
      </Stage>
      <Chip t={t - 6} y={380} text="TEST ONE: THE WALL" color={GOLD} />
      <Chip t={t - 46} y={460} text="NOW THE CEILING" color={CYAN} />
    </>
  );
};

/** S2b: the window bursts and he dives out into the dawn. */
export const S2b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -60], [13, 60]]), y: ride(t, [[0, -20], [13, 30]]) });
  const dive = clamp(t / 8);
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <NightBed t={t} moon={1 - dive * 0.7} dawn={dive} />
        <Plane z={-100}>
          <Art>
            {/* the panes bursting outward */}
            {Array.from({ length: 6 }).map((_, i) => {
              const a = -2.4 + i * 0.32;
              const r = dive * (90 + i * 22);
              return <rect key={i} x={790 + Math.cos(a) * r} y={470 + Math.sin(a) * r * 0.7} width={40} height={28} rx={4} fill="#BFE9F5" opacity={0.8 * (1 - dive * 0.4)} transform={`rotate(${dive * 180 + i * 40} ${790 + Math.cos(a) * r} ${470 + Math.sin(a) * r * 0.7})`} />;
            })}
          </Art>
        </Plane>
        <Plane z={0} blur={0.5}>
          <Art>
            {/* the diving silhouette, stretching out the window */}
            <g transform={`translate(${760 + dive * 260} ${560 + dive * 220}) rotate(${dive * 58}) scale(0.85)`}>
              <circle cx={0} cy={-64} r={34} fill="#D8342A" stroke="#14101C" strokeWidth={5} />
              <ellipse cx={0} cy={-6} rx={30} ry={48} fill="#D8342A" stroke="#14101C" strokeWidth={5} />
              <path d="M -18 -78 L -60 -110 M 18 -78 L 66 -96" stroke="#D8342A" strokeWidth={16} strokeLinecap="round" />
              <path d="M -14 40 L -30 96 M 14 40 L 34 100" stroke="#D8342A" strokeWidth={16} strokeLinecap="round" />
              <ellipse cx={-30} cy={-84} rx={12} ry={9} fill="#FFFFFF" stroke="#14101C" strokeWidth={3} />
              <ellipse cx={30} cy={-84} rx={12} ry={9} fill="#FFFFFF" stroke="#14101C" strokeWidth={3} />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Big t={t - 2} y={820} size={110} text="WHOOSH" color="#FFE9C4" rot={-8} />
    </>
  );
};

/** S3: the money shot - the web line arcs over the whole street at sunrise. */
export const S3: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -60], [28, 40]]), y: ride(t, [[0, 30], [28, -40]]), rx: ride(t, [[0, -1.5], [28, 1.2]]) });
  // the pendulum: in from the left, low over the roofs, out to the right
  const k = t / 28;
  const hx = 170 + k * 760;
  const hy = 420 + Math.sin(k * Math.PI) * 330;
  const pose = poseAt(t, [
    { f: 0, p: { ...P(hx, hy + 140 * 1.1, 1.1), tilt: -14, expr: 'happy', facing: 1, yaw: 0.4, armR: { a: 150, b: -10 }, armL: { a: 60, b: 30 }, legL: { a: -30, b: -70 }, legR: { a: 10, b: -50 }, squash: -0.08 } },
    { f: 14, p: { tilt: 4, armR: { a: 160, b: 0 }, headTilt: -6, legL: { a: -14, b: -40 }, legR: { a: 24, b: -30 } } },
    { f: 28, p: { tilt: 16, armR: { a: 168, b: 6 }, headTilt: 8, legL: { a: 16, b: -24 }, legR: { a: 40, b: -14 } } },
  ]);
  const handY = hy + 140 * 1.1 - 330 * 1.1; // the raised right hand, roughly
  return (
    <>
      <Stage cam={c} bg="#2A2140">
        <DawnStreet t={t} time={0} />
        <Plane z={-60} blur={0.4}>
          <Art>
            {/* the web line up to its anchor on the tower */}
            <line x1={1005} y1={170} x2={clamp(hx + 60, 200, 1000)} y2={clamp(handY, 240, 1200)} stroke={WEB_SPLAT_COLOR} strokeWidth={6} opacity={0.95} strokeLinecap="round" />
            <g transform="translate(1005 170)">
              <circle r={22} fill={WEB_SPLAT_COLOR} opacity={0.9} />
              {Array.from({ length: 7 }).map((_, i) => {
                const a = (i / 7) * Math.PI * 2;
                return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 44} y2={Math.sin(a) * 44} stroke={WEB_SPLAT_COLOR} strokeWidth={4} strokeLinecap="round" />;
              })}
            </g>
          </Art>
        </Plane>
        <Actor pose={pose} />
        <Beam z={-40} d="M 240 -100 L 420 1920 L 780 1920 L 560 -100 Z" o={0.22} color="#FFE9C4" blur={26} />
        <Plane z={300} blur={6}>
          <Art>
            <Motes t={t} seed={12} n={10} y0={200} y1={1400} o={0.4} />
          </Art>
        </Plane>
      </Stage>
      <Big t={t - 2} y={1330} size={92} text="SWINGING" color="#FFE9C4" rot={-5} />
    </>
  );
};

/** S3b: straight down - roofs, a bus stop, his shadow crossing the road. */
export const S3b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 100], [25, 260]]), y: ride(t, [[0, 60], [25, -120]]), rx: ride(t, [[0, -3], [25, -1]]) });
  return (
    <>
      <Stage cam={c} bg="#2A2140">
        <RoofsDown t={t} shadow={clamp(t / 25)} />
        <Plane z={280} blur={7}>
          <Art>
            {/* the crimson streak flashing past the lens */}
            <g transform={`translate(${-200 + t * 78} ${420 + t * 26}) rotate(16)`}>
              <ellipse cx={0} cy={0} rx={110} ry={26} fill="#D8342A" opacity={0.65} />
              <line x1={-120} y1={-14} x2={-460} y2={-90} stroke={WEB_SPLAT_COLOR} strokeWidth={7} opacity={0.6} />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 2} y={400} text="STRAIGHT DOWN" color={CYAN} />
    </>
  );
};

/** S4: breakfast - the glass sticks to the palm and lifts with the hand. */
export const S4: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 50], [38, 140]]), x: ride(t, [[0, -20], [38, 30]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(540, 1380, 1.06, { expr: 'neutral', yaw: 0.15, look: -0.3, armR: { a: 26, b: -12 }, armL: { a: 24, b: 14 } }) },
    { f: 14, p: { armR: { a: 148, b: -96 }, headTilt: 7, expr: 'shock', blink: 0.9, squash: -0.03 } },
    { f: 24, p: { armR: { a: 142, b: -104 }, headTilt: -7, expr: 'shock', blink: 0 } },
    { f: 38, p: { armR: { a: 136, b: -100 }, headTilt: 5, expr: 'worried', look: 0.4 } },
  ]);
  // the glass rides the hand: from the table up with the arm
  const lift = clamp((t - 8) / 10);
  const wig = Math.sin(t / 2.2) * (t > 18 ? 5 : 0);
  return (
    <>
      <Stage cam={c} bg="#241A18">
        <Kitchen t={t} dawn={1} />
        <Actor pose={pose} z={-160} blur={1.1} />
        <Plane z={-150} blur={1}>
          <Art>
            {/* the juice glass, welded to the palm */}
            <g transform={`translate(${640 + lift * 30 + wig} ${1180 - lift * 210}) rotate(${wig * 0.6})`}>
              <rect x={-44} y={-72} width={88} height={110} rx={10} fill="#D6E8F5" opacity={0.32} stroke="#8FA6BE" strokeWidth={4} />
              <rect x={-36} y={-38} width={72} height={70} rx={7} fill="#FFB347" opacity={0.66} />
              <ellipse cx={0} cy={-72} rx={44} ry={9} fill="#EAF3FA" opacity={0.4} />
              {/* the crimson palm flattened under it */}
              <ellipse cx={0} cy={44} rx={58} ry={22} fill="#D8342A" stroke="#14101C" strokeWidth={5} />
              <ellipse cx={0} cy={40} rx={66} ry={14} fill="none" stroke="#F2ECF6" strokeWidth={3} opacity={0.3} />
            </g>
          </Art>
        </Plane>
        <Plane z={560} w={1400} h={2100} blur={8}>
          <Art w={1400} h={2100}>
            <rect x={-100} y={1580} width={1600} height={620} fill="#0E0A0C" opacity={0.8} />
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 8} y={400} text="STUCK ALREADY?" color={GOLD} />
    </>
  );
};

/** S4b: the rules card - STICKY / TINGLE / MIDNIGHT light up as they are spoken; the mascot swings by. */
export const S4b: React.FC<ShotProps> = ({ t }) => {
  const rules: [string, string, number][] = [
    ['STICKY', 'HANDS GRIP ANYTHING', 2],
    ['TINGLE', 'TROUBLE LIGHTS UP', 34],
    ['MIDNIGHT', 'WEBS RUN OUT', 87],
  ];
  return (
    <>
      <Stage cam={cam({ z: ride(t, [[0, -40], [110, 60]]), x: ride(t, [[0, -10], [110, 10]]) })} bg="#06070F">
        <Plane z={-900} w={1600} h={2300} fit blur={5} fog="#06070F" fogO={0.4}>
          <Art w={1600} h={2300}>
            <defs>
              <radialGradient id="rbg" cx="50%" cy="44%" r="62%">
                <stop offset="0%" stopColor="#1C1A3E" />
                <stop offset="100%" stopColor="#04050C" />
              </radialGradient>
            </defs>
            <rect x={-400} y={-300} width={2400} height={2700} fill="url(#rbg)" />
            {Array.from({ length: 36 }).map((_, i) => (
              <circle key={i} cx={20 + rnd(21, i) * 1560} cy={90 + rnd(22, i) * 1700} r={1.6 + rnd(23, i) * 2.4} fill="#BFD2FF" opacity={0.14 + rnd(24, i) * 0.36} />
            ))}
          </Art>
        </Plane>
        <Plane z={-260}>
          <Art>
            {/* the mascot trundles across on its thread, riding it like a zip line */}
            <line x1={-80 + clamp((t - 14) / 86) * 1240} y1={-60} x2={-80 + clamp((t - 14) / 86) * 1240} y2={244} stroke={WEB_SPLAT_COLOR} strokeWidth={3} opacity={0.8} />
            <ThreadSpider x={-80 + clamp((t - 14) / 86) * 1240} y={434 + Math.sin(t / 9) * 10} s={1.35} t={t} o={0.95} />
          </Art>
        </Plane>
        <Plane z={160} blur={2.6}>
          <Art>
            {/* the three rules, each popping on its word */}
            {rules.map(([word, sub, at], i) => {
              const k = pop(t - at, 9);
              const y = 700 + i * 250;
              return (
                <g key={i} transform={`translate(540 ${y})`} opacity={k}>
                  <rect x={-360} y={-74} width={720} height={148} rx={30} fill="#12162A" opacity={0.94} stroke={i === 1 ? CYAN : i === 2 ? GOLD : '#F2B33D'} strokeWidth={5} />
                  <circle cx={-280} cy={0} r={44} fill="#0C1020" stroke={i === 1 ? CYAN : i === 2 ? GOLD : '#F2B33D'} strokeWidth={4} />
                  {i === 0 ? (
                    <g transform="translate(-280 0) scale(0.5)">
                      <ellipse cx={0} cy={0} rx={56} ry={48} fill="#F2B33D" />
                      {[-30, -10, 10, 30].map((dx, j) => (
                        <ellipse key={j} cx={dx} cy={-52} rx={11} ry={26} fill="#F2B33D" />
                      ))}
                    </g>
                  ) : i === 1 ? (
                    <path d="M -280 -34 L -266 -8 L -238 -4 L -258 14 L -254 42 L -280 28 L -306 42 L -302 14 L -322 -4 L -294 -8 Z" fill={CYAN} />
                  ) : (
                    <g>
                      <path d="M -262 -30 A 34 34 0 1 0 -238 26 A 40 40 0 1 1 -262 -30 Z" fill={GOLD} />
                      <text x={-272} y={16} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill="#12162A">
                        12
                      </text>
                    </g>
                  )}
                  <text x={-190} y={-6} fontFamily={FONT.title} fontWeight={800} fontSize={54} fill="#FFFFFF" letterSpacing={2}>
                    {word}
                  </text>
                  <text x={-190} y={44} fontFamily={FONT.ui} fontSize={26} fill={CREAM} opacity={0.75} letterSpacing={3}>
                    {sub}
                  </text>
                </g>
              );
            })}
          </Art>
        </Plane>
      </Stage>
      <Big t={t - 3} y={560} size={64} text="THE RULES" color="#FFFFFF" />
      <Tag t={t - 6} y={1560} />
    </>
  );
};

// ================================================================== school: S5 - S7b

/** S5: he swings in low over the departing bus and sticks a superhero landing at the gate. */
export const S5: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -60], [53, 60]]), x: ride(t, [[0, 20], [53, -30]]), ry: ride(t, [[0, -2], [53, 1.6]]) });
  const pose = poseAt(t, [
    { f: 0, p: { ...P(150, 980, 1.14), tilt: -16, expr: 'happy', facing: 1, armR: { a: 156, b: -6 }, armL: { a: 70, b: 30 }, legL: { a: -34, b: -80 }, legR: { a: 14, b: -50 }, squash: -0.08 } },
    { f: 20, p: { x: 420, y: 1180 - 140 * 1.14, tilt: 6, armR: { a: 150, b: 10 }, legL: { a: -10, b: -40 }, legR: { a: 30, b: -20 } } },
    { f: 32, p: { x: 640, y: 1490 - 140 * 1.14, spin: 26, tilt: 10, squash: 0.14, expr: 'cool', armR: { a: 40, b: -30 }, armL: { a: 46, b: 40 }, legL: { a: 60, b: -70 }, legR: { a: -40, b: -80 }, headTilt: -6 } },
    { f: 44, p: { spin: 0, tilt: 0, squash: 0.02, expr: 'happy', armR: { a: 30, b: -10 }, armL: { a: 28, b: 12 }, legL: { a: 6, b: -6 }, legR: { a: -6, b: -6 }, headTilt: 0 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#8FB6C9">
        <SchoolGate t={t} bus={t / 53} kids={1} />
        <Plane z={-80} blur={0.4}>
          <Art>
            <line x1={-40} y1={140} x2={clamp(150 + t * 12, 200, 660)} y2={clamp(680 + t * 16, 300, 1300)} stroke={WEB_SPLAT_COLOR} strokeWidth={5.4} opacity={t < 34 ? 0.95 : 0.95 * (1 - clamp((t - 34) / 10))} strokeLinecap="round" />
          </Art>
        </Plane>
        <Actor pose={pose} />
        <Plane z={280} blur={5}>
          <Art>
            {t > 24 ? <Motes t={t} seed={14} n={9} x0={300} x1={900} y0={1200} y1={1700} o={0.5} /> : null}
          </Art>
        </Plane>
      </Stage>
      <DustRing t={t} x={640} y={1636} delay={30} />
      <Chip t={t - 4} y={400} text="BEFORE THE BUS" color={GOLD} />
    </>
  );
};

/** S6: the ceiling shortcut - crawling upside-down past a queue that never looks up. */
export const S6: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [35, 110]]), x: ride(t, [[0, -30], [35, 20]]) });
  const wk = clamp(t / 35);
  const phase = wk * 7;
  const s = Math.sin(phase);
  const S = 1.02;
  const pose: Pose = {
    ...basePose,
    x: 300 + wk * 420,
    y: 310 + 320 * S,
    scale: S,
    spin: 180,
    tilt: 3 * s,
    headTilt: 2 * s,
    facing: 1,
    expr: 'happy',
    armL: { a: 150 + 22 * s, b: -16 },
    armR: { a: 150 - 22 * s, b: -16 },
    legL: { a: 24 * s, b: -36 * Math.max(0, s) },
    legR: { a: -24 * s, b: -36 * Math.max(0, -s) },
  };
  return (
    <>
      <Stage cam={c} bg="#3A3448">
        <Classroom t={t} ceil={1} queue={1} />
        <Actor pose={pose} shadow={0} />
      </Stage>
      <Chip t={t - 4} y={400} text="SHORTCUT" color={CYAN} />
    </>
  );
};

/** S6b: macro - the upside-down face peeks at the lens, delighted; chalk dust drifts. */
export const S6b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -60], [60, 160]]), y: ride(t, [[0, 40], [60, 10]]), ry: ride(t, [[0, -3], [60, 1.6]]) });
  const S = 2.2;
  const pose: Pose = {
    ...basePose,
    x: 540,
    y: 310 + 320 * S + 60,
    scale: S,
    spin: 180,
    tilt: Math.sin(t / 12) * 3,
    headTilt: 6,
    facing: 1,
    expr: 'happy',
    armL: { a: 165, b: -10 },
    armR: { a: 165, b: -10 },
    legL: { a: 8, b: -20 },
    legR: { a: -8, b: -20 },
    blink: t % 44 < 3 ? 1 : 0,
  };
  return (
    <>
      <Stage cam={c} bg="#3A3448">
        <Classroom t={t} ceil={1} queue={0} />
        <Actor pose={pose} shadow={0} />
        <Plane z={260} blur={5}>
          <Art>
            <Motes t={t} seed={16} n={9} y0={400} y1={1600} color="#FFF6E2" o={0.5} />
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 5} y={1430} text="NEVER LOOKS UP" color={CREAM} size={26} />
    </>
  );
};

/** S7: someone trips - the tingle fires, and the web line is already on its way. */
export const S7: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -40], [51, 70]]), x: ride(t, [[0, 30], [51, -20]]), ry: ride(t, [[0, 2], [51, -1.6]]) });
  const trip = poseAt(Math.min(t, 30), [
    { f: 0, p: { ...walkPose(680 + t * 2.2, t * 0.6, 1640, 0.74, {}, -1), expr: 'neutral' } },
    { f: 16, p: { tilt: -18, headTilt: 10, expr: 'shock', armL: { a: 150, b: -20 }, armR: { a: 120, b: -30 }, legL: { a: -30, b: -60 }, legR: { a: 20, b: -20 }, squash: -0.05 } },
    { f: 30, p: { x: 600, y: 1280 - 140 * 0.74, spin: 70, tilt: -10, expr: 'shock', armL: { a: 170, b: -10 }, armR: { a: 140, b: -20 }, legL: { a: -50, b: -80 }, legR: { a: -20, b: -60 } } },
  ]);
  const kid = trip as Pose;
  const hero = poseAt(t, [
    { f: 8, p: { ...P(120, 1580, 1.1), expr: 'neutral', facing: 1, glint: 0, glintColor: CYAN } },
    { f: 16, p: { tilt: -8, armR: { a: 158, b: -8 }, expr: 'cool', glint: 1, glintColor: CYAN, headTilt: -4 } },
    { f: 34, p: { tilt: 0, armR: { a: 150, b: -6 }, glint: clamp(1 - (t - 34) / 12), glintColor: CYAN } },
  ]);
  const heroPose = hero as Pose;
  const fY = 1580 - 140 * 1.1 - 330 * 1.1;
  return (
    <>
      <Stage cam={c} bg="#4E4660">
        <Hallway t={t} warn={1} />
        <Actor pose={kid} look={LOOKS.pip} z={-80} blur={0.5} />
        <Actor pose={heroPose} />
        <Plane z={40} blur={0.3}>
          <Art>
            {/* the bag and the phone, flying */}
            {t > 14 ? (
              <g transform={`translate(${640 + clamp((t - 14) / 16) * 150} ${1080 - Math.sin(clamp((t - 14) / 16) * Math.PI) * 260}) rotate(${t * 9})`}>
                <rect x={-40} y={-34} width={80} height={68} rx={12} fill="#8A5A3A" stroke="#24141C" strokeWidth={5} />
                <path d="M -40 -20 Q 0 -74 40 -20" stroke="#24141C" strokeWidth={5} fill="none" />
              </g>
            ) : null}
            {t > 16 ? (
              <g transform={`translate(${740 + clamp((t - 16) / 15) * 210} ${1040 - Math.sin(clamp((t - 16) / 15) * Math.PI) * 300}) rotate(${t * 14})`}>
                <rect x={-16} y={-32} width={32} height={64} rx={7} fill="#0A0D18" stroke="#39405F" strokeWidth={3} />
                <rect x={-12} y={-26} width={24} height={50} rx={4} fill={CYAN} opacity={0.6} />
              </g>
            ) : null}
            {/* the line, fired from off-screen right where the hero stands */}
            {t > 17 ? (
              <line x1={120} y1={1120} x2={clamp(640 - (t - 17) * 30, 460, 640)} y2={clamp(1120 - (t - 17) * 34, 700, 1120)} stroke={WEB_SPLAT_COLOR} strokeWidth={5} strokeLinecap="round" opacity={0.95} />
            ) : null}
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 3} y={400} text="TINGLE!" color={CYAN} />
    </>
  );
};

/** S7b: DRAMATIC REPLAY - everything lands in one hand: the kid, the bag, the phone. */
export const S7b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -80], [106, 40]]), x: ride(t, [[0, -20], [106, 30]]), ry: ride(t, [[0, -2], [106, 1.4]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(560, 1620, 1.2, { expr: 'cool', yaw: 0.1, armR: { a: 152, b: -10 }, armL: { a: 40, b: 20 } }) },
    { f: 12, p: { armR: { a: 158, b: -12 }, headTilt: -5, blink: 0.6 } },
    { f: 30, p: { armR: { a: 158, b: -12 }, expr: 'smug', headTilt: 4 } },
    { f: 70, p: { armR: { a: 156, b: -12 }, headTilt: 6 } },
    { f: 106, p: { armR: { a: 154, b: -10 }, headTilt: 5, expr: 'happy' } },
  ]);
  // the fist sits at roughly (640, 1070) on the raised right arm; the catch hangs off it
  const swing = Math.sin(t / 6) * 3;
  return (
    <>
      <Stage cam={c} bg="#4E4660">
        <Hallway t={t} warn={0.4} />
        <Actor pose={pose} />
        <Plane z={-60} blur={0.5}>
          <Art>
            {/* the whole catch, in one raised hand */}
            <g transform={`translate(640 1075) rotate(${swing})`}>
              {/* the kid, hanging from the fist with both hands up */}
              <g>
                <path d="M -16 10 Q -30 -30 -8 -52 M 16 10 Q 30 -30 8 -52" stroke="#E9C29B" strokeWidth={13} fill="none" strokeLinecap="round" />
                <circle cx={-8} cy={-58} r={9} fill="#E9C29B" stroke="#0A0A18" strokeWidth={3} />
                <circle cx={8} cy={-58} r={9} fill="#E9C29B" stroke="#0A0A18" strokeWidth={3} />
                <circle cx={0} cy={22} r={34} fill="#E9C29B" stroke="#0A0A18" strokeWidth={5} />
                <circle cx={-11} cy={18} r={4} fill="#0A0A18" />
                <circle cx={11} cy={18} r={4} fill="#0A0A18" />
                <path d="M -7 32 Q 0 27 7 32" stroke="#0A0A18" strokeWidth={3} fill="none" strokeLinecap="round" />
                <path d="M -26 -6 Q 0 -50 26 -6 Q 10 -22 0 -22 Q -10 -22 -26 -6 Z" fill="#241B15" />
                <rect x={-32} y={48} width={64} height={78} rx={20} fill="#3E8C86" stroke="#0A0A18" strokeWidth={5} />
                {/* the phone, stuck flat to the kid's shirt */}
                <g transform="translate(2 84) rotate(-10)">
                  <rect x={-14} y={-28} width={28} height={56} rx={6} fill="#0A0D18" stroke="#39405F" strokeWidth={3} />
                  <rect x={-10} y={-22} width={20} height={42} rx={4} fill={CYAN} opacity={0.6} />
                </g>
                <path d="M -20 126 L -26 170 M 20 126 L 27 168" stroke="#2A2A3E" strokeWidth={13} strokeLinecap="round" />
                <path d="M -30 176 Q -36 186 -44 190 M 31 174 Q 37 184 46 188" stroke="#E9C29B" strokeWidth={9} strokeLinecap="round" />
              </g>
              {/* the school bag, swinging from the same wrist on its strap */}
              <g transform="translate(120 120) rotate(14)">
                <path d="M 0 -110 Q 26 -60 6 -6" stroke="#5A3E2E" strokeWidth={7} fill="none" />
                <rect x={-38} y={-8} width={76} height={62} rx={12} fill="#8A5A3A" stroke="#24141C" strokeWidth={5} />
                <rect x={-38} y={10} width={76} height={10} fill="#6E462C" opacity={0.8} />
              </g>
            </g>
          </Art>
        </Plane>
      </Stage>
      <Replay t={t} label="ONE HAND" />
      <Chip t={t - 8} y={640} text="NOT ONE SPILL" color={GOLD} />
    </>
  );
};

// ================================================================== the gym: S8 - S8b

/** S8: the jump - the whole court, rim and net, in one leap. */
export const S8: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -40], [101, 60]]), x: ride(t, [[0, 20], [101, -30]]), rx: ride(t, [[0, 1.5], [101, -1]]) });
  const jump = poseAt(t, [
    { f: 0, p: { ...walkPose(320, t * 0.9, 1640, 1.12, { expr: 'happy' }, 1) } },
    { f: 16, p: { x: 360, y: 1500 - 140 * 1.12, squash: -0.12, expr: 'happy', legL: { a: 30, b: -60 }, legR: { a: -20, b: -30 }, armL: { a: 100, b: 20 }, armR: { a: 40, b: -20 }, tilt: -10 } },
    { f: 50, p: { x: 600, y: 660 - 140 * 1.12, squash: -0.14, expr: 'cool', legL: { a: 60, b: -100 }, legR: { a: -30, b: -80 }, armR: { a: 172, b: -6 }, armL: { a: 120, b: 30 }, tilt: -6, headTilt: -6 } },
    { f: 62, p: { y: 760 - 140 * 1.12, tilt: 8, armR: { a: 150, b: -20 }, legL: { a: 30, b: -50 }, legR: { a: 10, b: -30 }, headTilt: 6 } },
    { f: 84, p: { x: 840, y: 1490 - 140 * 1.12, squash: 0.16, expr: 'happy', legL: { a: 40, b: -70 }, legR: { a: -30, b: -70 }, armL: { a: 40, b: 30 }, armR: { a: 36, b: -30 }, headTilt: -4 } },
    { f: 101, p: { x: 860, y: 1580 - 140 * 1.12, squash: 0.02, armL: { a: 150, b: 10 }, armR: { a: 146, b: 14 }, headTilt: -8, expr: 'happy' } },
  ]);
  const bend = t > 52 && t < 72 ? clamp((t - 52) / 5) * (1 - clamp((t - 62) / 10)) : 0;
  return (
    <>
      <Stage cam={c} bg="#C9BEA8">
        <Gym t={t} bend={bend} crowd={0.4} />
        <Actor pose={jump} />
        <Plane z={-80} blur={0.4}>
          <Art>
            {/* the ball, carried up and pushed through */}
            {t < 58 ? (
              <g transform={`translate(${340 + clamp(t / 58) * 320} ${1500 - clamp(t / 58) * 850}) rotate(${t * 8})`}>
                <circle r={30} fill="#E8833A" stroke="#24141C" strokeWidth={5} />
                <path d="M -30 0 L 30 0 M 0 -30 L 0 30" stroke="#24141C" strokeWidth={4} opacity={0.7} />
              </g>
            ) : (
              <g transform={`translate(${660 + (t - 58) * 8} ${700 + (t - 58) * 26}) rotate(${t * 8})`} opacity={clamp(1 - (t - 58) / 16)}>
                <circle r={26} fill="#E8833A" stroke="#24141C" strokeWidth={5} />
              </g>
            )}
          </Art>
        </Plane>
      </Stage>
      <Big t={t - 44} y={400} size={86} text="RIM" color={GOLD} rot={-6} />
      <Chip t={t - 64} y={480} text="NET" color={CREAM} />
    </>
  );
};

/** S8b: the roar - the bleachers burst up, emoji and confetti at three depths. */
export const S8b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [83, 140]]), y: ride(t, [[0, 0], [83, -60]]), ry: ride(t, [[0, -2], [83, 2]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(540, 1600, 1.3, { expr: 'happy', armL: { a: 150, b: 10 }, armR: { a: 146, b: 14 }, headTilt: -8, squash: -0.04 }) },
    { f: 30, p: { armL: { a: 140, b: 18 }, armR: { a: 138, b: 20 }, headTilt: -12, tilt: -6 } },
    { f: 60, p: { armL: { a: 156, b: 6 }, armR: { a: 152, b: 8 }, headTilt: -6, tilt: 6 } },
    { f: 83, p: { armL: { a: 148, b: 12 }, armR: { a: 144, b: 14 }, headTilt: -10 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#C9BEA8">
        <Gym t={t} bend={0} crowd={clamp(t / 8)} />
        <Actor pose={pose} />
        <Plane z={-300} blur={3}>
          <EmojiBurst2 t={t} y={980} n={8} seed={4} />
        </Plane>
        <Plane z={320} blur={7}>
          <EmojiBurst2 t={t} y={1120} n={10} seed={7} />
        </Plane>
      </Stage>
      <Stamp t={t - 3} text="GYM EXPLODES" sub="PE: 1 - FLOOR: 0" y={640} color={GOLD} rot={-6} size={84} />
    </>
  );
};

/** A tiny emoji burst helper that works inside a Stage plane (the stage one is screen-space). */
const EmojiBurst2: React.FC<{ t: number; x?: number; y?: number; n?: number; seed?: number }> = ({ t, x = 540, y = 1080, n = 12, seed = 2 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + seed;
      const life = ((t * 0.9 + i * 7 + seed * 5) % 54) / 54;
      const r = 60 + life * 420;
      const px = x + Math.cos(a) * r * 1.1;
      const py = y + Math.sin(a) * r * 0.8 + life * life * 260;
      const sz = 24 + (i % 3) * 9;
      const kind = i % 3;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${sz / 24}) rotate(${a * 57 + t * 2})`} opacity={Math.sin(Math.PI * life) * 0.95}>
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
        </g>
      );
    })}
  </svg>
);

// ================================================================== the cat: S9 - S9b

/** S9: a cat up a tree - one web elevator, rising. */
export const S9: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 20], [61, 120]]), x: ride(t, [[0, -20], [61, 30]]) });
  const lift = clamp((t - 12) / 34);
  const pose = poseAt(t, [
    { f: 0, p: P(260, 1640, 1.1, { expr: 'neutral', yaw: 0.4, look: 0.5, armR: { a: 30, b: -10 } }) },
    { f: 18, p: { expr: 'cool', armR: { a: 140, b: -20 }, headTilt: -6, look: 0.6 } },
    { f: 50, p: { armR: { a: 120, b: -30 }, headTilt: -8, look: 0.6, tilt: -6 } },
    { f: 61, p: { armR: { a: 110, b: -30 }, headTilt: -6, look: 0.5 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#7EC8D8">
        <ParkTree t={t} cat={1} lift={lift} />
        <Actor pose={pose} />
      </Stage>
      <Chip t={t - 4} y={400} text="WEB ELEVATOR" color={CYAN} />
    </>
  );
};

/** S9b: the cat steps off happy; the fan club is instant. */
export const S9b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 40], [28, 130]]), x: ride(t, [[0, 30], [28, -40]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(780, 1640, 1.16, { expr: 'happy', yaw: -0.4, look: -0.5, armR: { a: 130, b: -20 }, armL: { a: 60, b: 20 } }) },
    { f: 14, p: { armR: { a: 120, b: -24 }, headTilt: 6 } },
    { f: 28, p: { armR: { a: 110, b: -28 }, headTilt: 8 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#7EC8D8">
        <ParkTree t={t} cat={0} lift={0} />
        {/* the cat, happy on the grass */}
        <Plane z={-140} blur={0.5}>
          <Art>
            <Cat x={560} y={1560} s={0.8} happy={1} t={t} />
          </Art>
        </Plane>
        <Actor pose={pose} />
        {/* the fan club: phones up, hearts rising */}
        <Plane z={-300} blur={1.2}>
          <Art>
            {[
              [180, 1500, '#3E8C86'],
              [340, 1560, '#6E4E5E'],
            ].map(([x, y, c2], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(0.78)`}>
                <circle cx={0} cy={-118} r={34} fill={['#C98E68', '#A06B42'][i]} stroke="#0A0A18" strokeWidth={5} />
                <path d="M -30 -84 Q 0 -196 34 -96" stroke={['#C98E68', '#A06B42'][i]} strokeWidth={11} fill="none" strokeLinecap="round" />
                <rect x={-30} y={-84} width={60} height={110} rx={22} fill={c2 as string} stroke="#0A0A18" strokeWidth={5} />
                <rect x={6} y={-226} width={46} height={76} rx={9} fill="#0A0D18" stroke="#F6EFE3" strokeWidth={4} transform={`rotate(${i ? 12 : -12} 29 -188)`} />
                <rect x={12} y={-216} width={34} height={56} rx={5} fill={CYAN} opacity={0.55} transform={`rotate(${i ? 12 : -12} 29 -188)`} />
              </g>
            ))}
          </Art>
        </Plane>
        <Plane z={200} blur={1.4}>
          <Art>
            {Array.from({ length: 7 }).map((_, i) => {
              const p = ((t * 1.4 + i * 13) % 60) / 60;
              return (
                <g key={i} transform={`translate(${180 + i * 120 + Math.sin(p * 6 + i) * 30} ${1480 - p * 520}) scale(${1.1 + (i % 3) * 0.3})`} opacity={Math.sin(Math.PI * p) * 0.95}>
                  <path d="M 0 6 C -10 -4 -16 -10 -16 -18 C -16 -26 -8 -30 -2 -24 C 4 -30 12 -26 12 -18 C 12 -10 8 -4 0 6 Z" fill={['#FF8AB0', '#F2B33D', '#FF5A4E'][i % 3]} stroke="#FFFFFF" strokeWidth={2} opacity={0.95} />
                </g>
              );
            })}
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 3} y={400} text="ONE NEW FAN CLUB" color={GOLD} />
    </>
  );
};

// ================================================================== home, wrapped: S10 - S14b

/** S10: the swing home at dusk - the landing is fine, the smile is not. */
export const S10: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -80], [40, 60]]), y: ride(t, [[0, 20], [40, -20]]), ry: ride(t, [[0, -1.6], [40, 1.4]]) });
  const pose = poseAt(t, [
    { f: 0, p: { ...P(180, 900, 1.12), tilt: -14, expr: 'happy', facing: 1, armR: { a: 152, b: -8 }, armL: { a: 70, b: 30 }, legL: { a: -30, b: -70 }, legR: { a: 12, b: -46 }, squash: -0.08 } },
    { f: 18, p: { x: 520, y: 1480 - 140 * 1.12, spin: 20, squash: 0.14, expr: 'happy', legL: { a: 60, b: -70 }, legR: { a: -30, b: -70 }, armR: { a: 40, b: -30 }, armL: { a: 46, b: 40 } } },
    { f: 28, p: { spin: 0, squash: 0.02, expr: 'happy', armR: { a: 30, b: -10 }, armL: { a: 28, b: 12 } } },
    { f: 36, p: { expr: 'shock', blink: 0, headTilt: -8, look: 0.5, armR: { a: 60, b: -20 }, armL: { a: 40, b: 10 }, tilt: -4 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#2C2350">
        <DawnStreet t={t} time={1} />
        <Plane z={-80} blur={0.4}>
          <Art>
            <line x1={-60} y1={120} x2={clamp(180 + t * 20, 240, 540)} y2={clamp(700 + t * 24, 300, 1240)} stroke={WEB_SPLAT_COLOR} strokeWidth={5} opacity={t < 22 ? 0.95 : 0.95 * (1 - clamp((t - 22) / 8))} strokeLinecap="round" />
          </Art>
        </Plane>
        <Actor pose={pose} />
      </Stage>
      <Chip t={t - 2} y={400} text="GOOD TO BE HOME" color={GOLD} />
    </>
  );
};

/** S10b: the reveal - the whole house, gift-wrapped in webs, with a bow. */
export const S10b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [107, -60]]), y: ride(t, [[0, -20], [107, 10]]) });
  const wrap = clamp(t / 40);
  const pose = poseAt(t, [
    { f: 0, p: P(200, 1700, 1.05, { expr: 'neutral', yaw: 0.5, look: 0.6, armR: { a: 30, b: -10 } }) },
    { f: 30, p: { expr: 'shock', blink: 0, headTilt: -10, armR: { a: 120, b: -30 }, armL: { a: 90, b: 30 }, tilt: -6, look: 0.7 } },
    { f: 70, p: { headTilt: -6, armR: { a: 100, b: -24 }, armL: { a: 70, b: 26 }, look: 0.6 } },
    { f: 107, p: { expr: 'oops', headTilt: 4, armR: { a: 40, b: -10 }, armL: { a: 30, b: 14 }, look: 0.5 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#2C2350">
        <DawnStreet t={t} time={1} wrap={wrap} bow={t > 70 ? clamp((t - 70) / 10) : 0} />
        <Actor pose={pose} z={40} />
      </Stage>
      <Chip t={t - 10} y={400} text="GIFT-WRAPPED" color={CYAN} />
      <Stamp t={t - 62} text="BY WHO?" sub="PAST YOU, PROBABLY" y={640} color={GOLD} rot={-6} size={76} />
    </>
  );
};

/** S11: inside - the fan turns under its sheet, the stairs are draped. */
export const S11: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 20], [54, 110]]), x: ride(t, [[0, 30], [54, -30]]), ry: ride(t, [[0, 2], [54, -1.8]]) });
  return (
    <>
      <Stage cam={c} bg="#4A4258">
        <WebRoom t={t} fan={1} glow={clamp(t / 20)} />
        <Actor pose={{ ...basePose, ...P(680, 1660, 0.98, { expr: 'worried', yaw: 0.4, look: 0.5, armR: { a: 40, b: -20 }, headTilt: 8 }) }} z={-40} blur={0.6} />
      </Stage>
      <Chip t={t - 4} y={400} text="EVERYTHING IS WEBBED" color={CREAM} />
    </>
  );
};

/** S11b: macro - the fridge, sealed with an X, and something pushing from inside. */
export const S11b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 40], [62, 170]]), x: ride(t, [[0, -20], [62, 20]]), ry: ride(t, [[0, -2], [62, 1.4]]) });
  const bulge = t > 30 ? Math.abs(Math.sin((t - 30) / 4)) * (1 - clamp((t - 50) / 12)) : 0;
  return (
    <>
      <Stage cam={c} bg="#4A4258">
        <WebRoom t={t} fan={0.6} glow={1} />
        <Plane z={120} blur={0.8}>
          <Art>
            {/* the fridge, close */}
            <g transform="translate(560 980)">
              <rect x={-210} y={-420} width={420} height={900} rx={26} fill="#D8DDE2" stroke="#8A93A0" strokeWidth={8} />
              <rect x={-210} y={-420} width={420} height={330} rx={26} fill="#E4E8EC" stroke="#8A93A0" strokeWidth={8} />
              <rect x={150} y={-300} width={18} height={110} rx={9} fill="#9AA3B0" />
              <rect x={150} y={-40} width={18} height={140} rx={9} fill="#9AA3B0" />
              <g transform={`scale(1 ${1 + bulge * 0.012})`}>
                <rect x={-200} y={-410} width={400} height={310} rx={22} fill="none" stroke="#C9D2DA" strokeWidth={4} opacity={0.6} />
              </g>
              {/* the web X sealing it */}
              {strand(-190, -400, 190, -120, 20, 9, 0.95, '#F2ECF6')}
              {strand(190, -400, -190, -120, -20, 9, 0.95, '#F2ECF6')}
              {strand(-190, -260, 190, -260, 8, 4, 0.7, '#F2ECF6')}
              {strand(-190, -180, 190, -180, -8, 4, 0.7, '#F2ECF6')}
              <WebPatch cx={0} cy={-260} r={120} seed={71} spokes={7} o={0.5} />
              {/* the sticky note */}
              <g transform="translate(-120 320) rotate(-6)">
                <rect x={-90} y={-64} width={180} height={128} rx={6} fill="#FFE9A8" stroke="#C9A54E" strokeWidth={4} />
                <text x={0} y={-8} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#24141C" letterSpacing={1}>
                  DO NOT
                </text>
                <text x={0} y={30} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#24141C" letterSpacing={1}>
                  OPEN
                </text>
              </g>
            </g>
          </Art>
        </Plane>
        <Plane z={520} w={1400} h={2100} blur={10}>
          <Art w={1400} h={2100}>
            <rect x={-100} y={1620} width={1600} height={600} fill="#141018" opacity={0.6} />
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 5} y={400} text="SEALED" color={GOLD} />
    </>
  );
};

/** S12: the dog, wrapped like a burrito, thrilled about it. */
export const S12: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [114, 160]]), x: ride(t, [[0, 30], [114, -30]]), y: ride(t, [[0, 10], [114, -30]]) });
  return (
    <>
      <Stage cam={c} bg="#4A4258">
        <WebRoom t={t} fan={0.5} glow={1} />
        <Plane z={-60} blur={0.5}>
          <Art>
            <g transform="translate(560 1240) scale(1.7)">
              <Dog x={0} y={0} s={1} t={t} />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 6} y={420} text="HE'S NOT EVEN MAD" color={GOLD} />
      <Stamp t={t - 70} text="BURRITO DOG" y={620} color={CYAN} rot={-7} size={72} />
    </>
  );
};

/** S13: the door - his own hand stuck to the handle. */
export const S13: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [31, 180]]), x: ride(t, [[0, 20], [31, -30]]) });
  const tug1 = t > 10 && t < 20 ? Math.sin(((t - 10) / 10) * Math.PI) : 0;
  const tug2 = t > 22 ? Math.sin(((t - 22) / 9) * Math.PI) : 0;
  const tug = Math.max(tug1, tug2);
  return (
    <>
      <Stage cam={c} bg="#544C66">
        <WebHall t={t} />
        <Plane z={160} blur={0.7}>
          <Art>
            {/* the door, close and dark */}
            <g transform="translate(700 960)">
              <rect x={-240} y={-640} width={480} height={1280} rx={16} fill="#4E3A2E" stroke="#241A12" strokeWidth={10} />
              <rect x={-200} y={-580} width={400} height={520} rx={10} fill="#5A4436" opacity={0.7} />
              <rect x={-200} y={20} width={400} height={560} rx={10} fill="#5A4436" opacity={0.7} />
              {/* his hand, welded around the handle */}
              <g transform={`translate(${-150 - tug * 26} ${120 - tug * 8})`}>
                <ellipse cx={0} cy={0} rx={64} ry={56} fill="#D8342A" stroke="#14101C" strokeWidth={6} />
                {[-40, -14, 12, 38].map((dx, i) => (
                  <ellipse key={i} cx={dx * 0.9} cy={-40 - (i % 2) * 10} rx={14} ry={30} fill="#D8342A" stroke="#14101C" strokeWidth={5} transform={`rotate(${-16 + i * 10} ${dx * 0.9} -40)`} />
                ))}
                <ellipse cx={58} cy={16} rx={16} ry={30} fill="#D8342A" stroke="#14101C" strokeWidth={5} transform="rotate(-30 58 16)" />
                {/* the arm pulling */}
                <path d={`M 40 60 Q ${300 + tug * 60} ${300 + tug * 40} ${560 + tug * 90} 420`} stroke="#B02A22" strokeWidth={64} fill="none" strokeLinecap="round" />
                <path d={`M 40 60 Q ${300 + tug * 60} ${300 + tug * 40} ${560 + tug * 90} 420`} stroke="#D8342A" strokeWidth={50} fill="none" strokeLinecap="round" />
              </g>
              {/* the handle, over the fingers so the hardware reads */}
              <g transform={`translate(-150 120) rotate(${tug * 14})`}>
                <circle r={36} fill="#C9A54E" stroke="#24141C" strokeWidth={5} />
                <circle r={20} fill="#E8C878" />
                <rect x={-116} y={-11} width={104} height={22} rx={11} fill="#C9A54E" stroke="#24141C" strokeWidth={5} />
              </g>
            </g>
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 4} y={420} text="THE DOOR WON" color={GOLD} />
    </>
  );
};

/** S13b: the phone stuck to the palm - it wobbles like jelly. */
export const S13b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 80], [39, 200]]), x: ride(t, [[0, -20], [39, 20]]) });
  const shake = Math.sin(t / 1.7) * (t > 8 ? clamp(1 - (t - 8) / 40, 0.25, 1) : 0);
  return (
    <>
      <Stage cam={c} bg="#544C66">
        <WebHall t={t} />
        <Plane z={140} blur={0.8}>
          <Art>
            <g transform={`translate(560 1000) rotate(${shake * 7})`}>
              {/* the forearm up from the bottom */}
              <path d="M -40 900 Q 20 500 0 130" stroke="#B02A22" strokeWidth={120} fill="none" strokeLinecap="round" />
              <path d="M -40 900 Q 20 500 0 130" stroke="#D8342A" strokeWidth={94} fill="none" strokeLinecap="round" />
              {/* the palm up, phone welded to it */}
              <g transform={`translate(0 60) rotate(${shake * 10})`}>
                <ellipse cx={0} cy={0} rx={110} ry={62} fill="#D8342A" stroke="#14101C" strokeWidth={7} />
                {[-70, -24, 24, 70].map((dx, i) => (
                  <ellipse key={i} cx={dx} cy={-40} rx={17} ry={44} fill="#D8342A" stroke="#14101C" strokeWidth={5} transform={`rotate(${-14 + i * 9} ${dx} -40)`} />
                ))}
                <g transform="translate(0 -86)">
                  <rect x={-62} y={-120} width={124} height={240} rx={20} fill="#0A0D18" stroke="#39405F" strokeWidth={5} />
                  <rect x={-50} y={-100} width={100} height={180} rx={8} fill={CYAN} opacity={0.55} />
                  <circle cx={0} cy={-96} r={6} fill="#39405F" />
                </g>
                {/* the wobble lines */}
                {[-1, 1].map((sd) => (
                  <path key={sd} d={`M ${sd * 120} ${-40} Q ${sd * 160} ${-56 + shake * 8} ${sd * 190} ${-30 - shake * 6}`} stroke={CYAN} strokeWidth={5} fill="none" opacity={0.6 * clamp(1 - t / 34)} />
                ))}
              </g>
            </g>
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 4} y={420} text="LIKE JELLY" color={CYAN} />
    </>
  );
};

/** S13c: one strand of his own hair, stuck to his own hand. */
export const S13c: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [52, 170]]), y: ride(t, [[0, -10], [52, 20]]) });
  const peel = clamp((t - 18) / 16);
  const snap = t > 40 ? clamp((t - 40) / 6) : 0;
  return (
    <>
      <Stage cam={c} bg="#544C66">
        <WebHall t={t} />
        <Plane z={120} blur={0.8}>
          <Art>
            <g transform="translate(520 960)">
              {/* the head leaning in from the left, big */}
              <circle cx={-260} cy={40} r={230} fill="#E9C29B" stroke="#14101C" strokeWidth={10} />
              <path d="M -470 -60 Q -400 -260 -220 -180 Q -320 -170 -400 -60 Z" fill="#241B15" />
              <path d="M -60 -80 Q -140 -240 -280 -170 Q -140 -180 -90 -60 Z" fill="#241B15" />
              <circle cx={-330} cy={20} r={16} fill="#14101C" />
              <circle cx={-190} cy={20} r={16} fill="#14101C" />
              <path d="M -320 90 Q -260 130 -200 90" stroke="#14101C" strokeWidth={8} fill="none" strokeLinecap="round" />
              {/* the hand, up, with the hair strand stuck to the palm */}
              <g transform={`translate(${140 + peel * 90} ${-60 - peel * 30}) rotate(${-14 + peel * 10})`}>
                <ellipse cx={0} cy={0} rx={104} ry={62} fill="#D8342A" stroke="#14101C" strokeWidth={7} />
                {[-66, -22, 22, 66].map((dx, i) => (
                  <ellipse key={i} cx={dx} cy={-42} rx={16} ry={44} fill="#D8342A" stroke="#14101C" strokeWidth={5} transform={`rotate(${-12 + i * 8} ${dx} -42)`} />
                ))}
                {/* the hair strand, stretching back to the head, then snapping free */}
                <path
                  d={`M 0 -30 Q ${-170 - peel * 40} ${-20 + peel * 60} ${-350 - peel * 90} ${-165 + peel * 30}`}
                  stroke="#241B15"
                  strokeWidth={7}
                  fill="none"
                  strokeLinecap="round"
                  opacity={1 - snap}
                />
                {snap > 0 ? (
                  <g opacity={1 - clamp((t - 46) / 8)}>
                    <circle cx={-250} cy={-140} r={7} fill="#241B15" />
                    <circle cx={-330} cy={-95} r={5} fill="#241B15" />
                  </g>
                ) : null}
                {/* the little oops marks */}
                {t > 12 && t < 34 ? (
                  <g opacity={0.7}>
                    <path d="M -140 -120 L -170 -160 M -120 -170 L -100 -210 M -190 -80 L -230 -100" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
                  </g>
                ) : null}
              </g>
            </g>
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 4} y={420} text="NOT THE HAIR" color={GOLD} />
    </>
  );
};

/** S14: mom, a web ball bigger than her head, one eyebrow up. */
export const S14: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [49, 130]]), x: ride(t, [[0, -20], [49, 20]]), ry: ride(t, [[0, 2], [49, -1.4]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(600, 1640, 1.0, { expr: 'neutral', yaw: -0.15, armR: { a: 140, b: -24 }, armL: { a: 140, b: 24 } }) },
    { f: 12, p: { armR: { a: 146, b: -26 }, armL: { a: 146, b: 26 }, headTilt: -4 } },
    { f: 30, p: { headTilt: -6, expr: 'worried', look: -0.2 } },
    { f: 49, p: { headTilt: -5, expr: 'worried' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#544C66">
        <WebHall t={t} />
        <Actor pose={pose} look={LOOKS.mom} />
        {/* the web ball, in her hands, bigger than her head */}
        <Plane z={-40} blur={0.4}>
          <Art>
            <g transform="translate(600 1140)">
              <circle r={104} fill="#F2ECF6" opacity={0.96} stroke={WEB_D} strokeWidth={6} />
              {strand(-96, -40, 96, 44, 18, 4, 0.9, WEB_D)}
              {strand(-90, 44, 90, -44, -16, 4, 0.9, WEB_D)}
              {strand(-60, -86, 70, 84, 12, 3.4, 0.85, WEB_D)}
              {strand(70, -80, -70, 86, -10, 3.4, 0.85, WEB_D)}
              <ellipse cx={-30} cy={-34} rx={26} ry={16} fill="#FFFFFF" opacity={0.8} />
              <circle cx={44} cy={40} r={4} fill="#241E1C" opacity={0.6} />
              <circle cx={-44} cy={54} r={3} fill="#241E1C" opacity={0.5} />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 4} y={420} text="MOM, CALM AS EVER" color={GOLD} />
    </>
  );
};

/** S14b: the cleanup list, multiplying; the web kid shrinks beside it. */
export const S14b: React.FC<ShotProps> = ({ t }) => {
  const items = ['CEILING', 'STAIRS', 'FRIDGE', 'THE DOG', 'THE DOOR', 'THE PHONE', 'MY HAIR', 'THE GARAGE?'];
  const shown = Math.min(items.length, Math.floor(t / 8));
  const shrink = 1 - clamp((t - 10) / 50) * 0.55;
  return (
    <>
      <Stage cam={cam({ z: ride(t, [[0, -20], [70, 60]]), x: ride(t, [[0, 10], [70, -14]]) })} bg="#06070F">
        <Plane z={-800} w={1600} h={2300} fit blur={5} fog="#06070F" fogO={0.4}>
          <Art w={1600} h={2300}>
            <defs>
              <radialGradient id="cbg" cx="50%" cy="44%" r="64%">
                <stop offset="0%" stopColor="#241C34" />
                <stop offset="100%" stopColor="#04050C" />
              </radialGradient>
            </defs>
            <rect x={-400} y={-300} width={2400} height={2700} fill="url(#cbg)" />
            {Array.from({ length: 30 }).map((_, i) => (
              <circle key={i} cx={20 + rnd(31, i) * 1560} cy={90 + rnd(32, i) * 1700} r={1.6 + rnd(33, i) * 2.2} fill="#BFD2FF" opacity={0.12 + rnd(34, i) * 0.3} />
            ))}
          </Art>
        </Plane>
        <Plane z={-240}>
          <Art>
            {/* the list, scrolling long */}
            <g transform="translate(680 980)">
              <rect x={-320} y={-640} width={640} height={1500} rx={22} fill="#F6EFE3" stroke="#C9BBA6" strokeWidth={8} />
              <rect x={-260} y={-560} width={520} height={90} rx={10} fill="none" stroke="#C9BBA6" strokeWidth={4} opacity={0.6} />
              <text x={0} y={-498} textAnchor="middle" fontFamily={FONT.ui} fontSize={44} fill="#24141C" letterSpacing={3}>
                CLEANUP
              </text>
              {items.slice(0, shown).map((it, i) => (
                <g key={i} opacity={pop(t - 6 - i * 8, 6)}>
                  <circle cx={-250} cy={-400 + i * 118} r={13} fill="#F2B33D" />
                  <text x={-218} y={-388 + i * 118} fontFamily={FONT.ui} fontSize={40} fill="#24141C" letterSpacing={1}>
                    {it}
                  </text>
                </g>
              ))}
            </g>
          </Art>
        </Plane>
        <Plane z={60} blur={0.6}>
          <Art>
            {/* the web kid, next to the list, smaller every second */}
            <g transform={`translate(180 1560) scale(${shrink})`}>
              <Hero
                pose={{
                  ...basePose,
                  ...P(0, 0, 1.0),
                  expr: 'oops',
                  headTilt: 6,
                  armL: { a: 20, b: 10 },
                  armR: { a: 20, b: -10 },
                }}
                look={KID}
              />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Big t={t - 3} y={300} size={58} text="THE CLEANUP LIST" color="#FFFFFF" />
      <Chip t={t - 14} y={760} x={210} text="IT GROWS" color={GOLD} size={26} />
      <Tag t={t - 8} y={1560} />
    </>
  );
};

// ================================================================== midnight and the ask: S15 - S17

/** S15: midnight - the tingle stops, the webs dissolve, the ceiling lets him go. */
export const S15: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -40], [76, 60]]), x: ride(t, [[0, 10], [76, -20]]), ry: ride(t, [[0, -1.4], [76, 1.2]]) });
  const gone = clamp((t - 10) / 40);
  const pose = poseAt(t, [
    { f: 0, p: { ...P(880, 860, 1.08), tilt: -6, expr: 'neutral', facing: 1, yaw: -0.4, armL: { a: 150, b: -40 }, armR: { a: 140, b: -40 }, legL: { a: 20, b: -50 }, legR: { a: -14, b: -30 } } },
    { f: 24, p: { y: 1180 - 140 * 1.08, tilt: 8, expr: 'shock', armL: { a: 120, b: -20 }, armR: { a: 110, b: -20 }, legL: { a: -20, b: -40 }, legR: { a: 16, b: -30 } } },
    { f: 52, p: { x: 900, y: 1490 - 140 * 1.08, squash: 0.16, expr: 'shock', legL: { a: 50, b: -70 }, legR: { a: -40, b: -70 }, armL: { a: 160, b: -10 }, armR: { a: 150, b: -14 } } },
    { f: 66, p: { squash: 0.02, expr: 'neutral', legL: { a: 6, b: -6 }, legR: { a: -6, b: -6 }, armL: { a: 30, b: 10 }, armR: { a: 30, b: -10 } } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0B0C1E">
        <DawnStreet t={t} time={2} wrap={1 - gone} bow={t > 10 ? Math.max(0, 1 - (t - 10) / 20) : 1} />
        {/* the clock, striking twelve */}
        <Plane z={-100} blur={0.4}>
          <Art>
            <g transform="translate(160 300)">
              <circle r={86} fill="#F6EFE3" stroke="#14101C" strokeWidth={9} />
              <line x1={0} y1={0} x2={0} y2={-50} stroke="#14101C" strokeWidth={9} strokeLinecap="round" />
              <line x1={0} y1={0} x2={0} y2={-30} stroke="#14101C" strokeWidth={13} strokeLinecap="round" />
              <circle r={7} fill="#14101C" />
            </g>
          </Art>
        </Plane>
        {/* the webs, becoming dust */}
        <Plane z={-40} blur={0.6}>
          <Art>
            {gone > 0 ? (
              <Motes t={t} seed={19} n={22} x0={180} x1={980} y0={420} y1={1240} color="#F2ECF6" o={0.7 * Math.sin(gone * Math.PI)} />
            ) : null}
          </Art>
        </Plane>
        <Actor pose={pose} />
      </Stage>
      <Chip t={t - 3} y={400} text="12:00" color={GOLD} />
      <Big t={t - 12} y={480} size={72} text="GONE" color="#9BF2FF" rot={-4} />
    </>
  );
};

/** S15b: plain hands again - the tingle is gone, the streetlight hums. */
export const S15b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 40], [67, 150]]), y: ride(t, [[0, -10], [67, 20]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(560, 1620, 1.24, { expr: 'neutral', yaw: 0.1, look: 0.3, armR: { a: 160, b: -16 }, headTilt: -6 }) },
    { f: 20, p: { armR: { a: 166, b: -10 }, headTilt: -8, look: 0.4, blink: 0.8 } },
    { f: 40, p: { armR: { a: 162, b: -12 }, headTilt: -6, expr: 'worried', blink: 0 } },
    { f: 67, p: { armR: { a: 156, b: -14 }, headTilt: -4, expr: 'neutral' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0B0C1E">
        <DawnStreet t={t} time={2} wrap={0.08} />
        <Actor pose={pose} />
        <Plane z={280} blur={7}>
          <Art>
            <Motes t={t} seed={23} n={7} y0={500} y1={1500} color="#BFD2FF" o={0.3} />
          </Art>
        </Plane>
      </Stage>
      <Chip t={t - 6} y={400} text="PLAIN HANDS" color={CREAM} size={26} />
    </>
  );
};

/** S16: the shrug, in front of the half-clean house. */
export const S16: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [30, 110]]), x: ride(t, [[0, -16], [30, 16]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(540, 1620, 1.18, { expr: 'neutral', armL: { a: 30, b: 20 }, armR: { a: 30, b: -20 } }) },
    { f: 10, p: { armL: { a: -36, b: 14 }, armR: { a: -36, b: -14 }, headTilt: -6, tilt: -3, expr: 'smug', squash: -0.02 } },
    { f: 22, p: { headTilt: 5, tilt: 3 } },
    { f: 30, p: { headTilt: -4, tilt: -2 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0B0C1E">
        <DawnStreet t={t} time={2} wrap={0.16} />
        <Actor pose={pose} />
      </Stage>
      <Chip t={t - 3} y={400} text="ONE WEEK OF CLEANUP" color={GOLD} size={26} />
    </>
  );
};

/** S16b: the choice - two glowing options at two depths. */
export const S16b: React.FC<ShotProps> = ({ t }) => {
  const k1 = pop(t, 8);
  const k2 = pop(t - 36, 8);
  return (
    <>
      <Stage cam={cam({ z: ride(t, [[0, -30], [69, 50]]), y: ride(t, [[0, -16], [69, 16]]), ry: ride(t, [[0, -3], [69, 2.4]]) })} bg="#04050C">
        <Plane z={-900} w={1600} h={2300} fit blur={5} fog="#04050C" fogO={0.5}>
          <Art w={1600} h={2300}>
            <defs>
              <radialGradient id="chbg" cx="50%" cy="48%" r="60%">
                <stop offset="0%" stopColor="#101A3A" />
                <stop offset="100%" stopColor="#04050C" />
              </radialGradient>
            </defs>
            <rect x={-400} y={-300} width={2400} height={2700} fill="url(#chbg)" />
            {Array.from({ length: 40 }).map((_, i) => (
              <circle key={i} cx={20 + rnd(41, i) * 1560} cy={100 + rnd(42, i) * 1700} r={1.6 + rnd(43, i) * 2.6} fill="#BFD2FF" opacity={0.16 + rnd(44, i) * 0.4} />
            ))}
          </Art>
        </Plane>
        {/* the far option: the cleanup */}
        <Plane z={-420} blur={2} y={k2 > 0 ? 0 : -80}>
          <Art>
            <g transform={`translate(540 ${1180 - (1 - k2) * 120}) scale(${0.9 + 0.1 * k2})`} opacity={k2}>
              <rect x={-430} y={-92} width={860} height={184} rx={40} fill="#1C1424" stroke={GOLD} strokeWidth={6} />
              <text y={-8} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill={GOLD} letterSpacing={2}>
                ONE WEEK
              </text>
              <text y={52} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={CREAM} letterSpacing={6} opacity={0.8}>
                OF CLEANUP
              </text>
            </g>
          </Art>
        </Plane>
        {/* the near option: the powers */}
        <Plane z={200} blur={4.4}>
          <Art>
            <g transform={`translate(540 760) scale(${0.9 + 0.12 * k1})`} opacity={k1}>
              <rect x={-440} y={-100} width={880} height={200} rx={44} fill="#101830" stroke={CYAN} strokeWidth={6} />
              <text y={-6} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={60} fill="#FFFFFF" letterSpacing={2}>
                ONE DAY
              </text>
              <text y={56} textAnchor="middle" fontFamily={FONT.ui} fontSize={32} fill={CYAN} letterSpacing={6} opacity={0.9}>
                OF POWERS
              </text>
            </g>
          </Art>
        </Plane>
      </Stage>
      <Tag t={t - 6} y={1560} />
    </>
  );
};

/** S17: the end card scene - the quiet street, the mascot napping on its thread. */
export const S17: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -60], [202, 30]]), x: ride(t, [[0, -10], [202, 10]]), ry: ride(t, [[0, -1.2], [202, 0.8]]) });
  return (
    <>
      <Stage cam={c} bg="#0B0C1E">
        <DawnStreet t={t} time={2} wrap={0.1} />
        <Plane z={40} blur={0.5}>
          <Art>
            {/* the mascot, napping on its thread by the porch light */}
            <line x1={860} y1={0} x2={860} y2={300} stroke={WEB_SPLAT_COLOR} strokeWidth={2.6} opacity={0.85} />
            <ThreadSpider x={860} y={430} s={1.5} t={t} thread={0} nap />
            {/* a few leftover strands, swaying */}
            {strand(120, 620, 420, 520, 26 + Math.sin(t / 17) * 8, 3, 0.5)}
            {strand(620, 700, 940, 600, -22 + Math.sin(t / 15) * 8, 3, 0.5)}
          </Art>
        </Plane>
        <Beam z={-40} d="M 780 -100 L 900 1920 L 1120 1920 L 980 -100 Z" o={0.16} color="#FFD79A" blur={24} />
      </Stage>
    </>
  );
};




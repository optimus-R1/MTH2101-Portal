import React from 'react';
import {
  Hero, Pose, basePose, poseAt, faceAt, kf, clamp, easeOut, rnd, camT, LOOKS, LEG_LEN, HEAD,
  Kitchen, KitchenIsland, KITCHEN, KITCHEN_TOP, islandTop, stand, Rooftop, Schematic, SCH, DrawOn, Arrow, SchLabel,
  Gauge, FloatLabel, Cat, Foreground, HudChip, Glow, Dust, Bokeh, ShotProps,
} from '../../engine';
import { FONT } from '../../engine/fonts';

// "What if gravity halved every minute?" A full-bleed vertical episode (1080x1920): the kitchen jump, the sneakers under
// the ceiling, the serene float, the cat on the ceiling, the water climbing out of its glass, the title over the dusk
// city with Pip floating cross-legged, the world adrift ten halvings deep, the atmosphere schematic (each halving puffs
// the air higher and thinner), the sky leaking into space, the mitten letting go of the lamppost, and the slow drift up
// into the stars. Every shot is composed for the vertical middle column of the 1920x1080 world (x about 660 to 1260):
// the engine's Vertical frame centre-crops that column, so nothing important ever leaves it.

const PIP = LOOKS.pipHood;
const GOLD = '#FFD08A';
const RED = '#FF8A7A';

/** A fat wobbling blob of water, rising: the ellipse squashes as it climbs. */
const Blob: React.FC<{ x: number; y: number; r: number; q: number; s?: number }> = ({ x, y, r, q, s = 1 }) => (
  <g transform={`translate(${x} ${y - q * 620}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={r * (1 + 0.16 * Math.sin(q * 9))} ry={r * (1 - 0.14 * Math.sin(q * 9 + 1))} fill="#9FD4E8" stroke="#5D8CA0" strokeWidth={5} opacity={0.92} />
    <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.28} ry={r * 0.2} fill="#E2F4FA" opacity={0.85} />
  </g>
);

// ---------- S1: medium, the kitchen: Pip crouches to jump, then launches out of the top of frame ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const ground = stand(KITCHEN, 0.52, 0.4);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: ground.y - 8, scale: ground.scale * 1.15, yaw: 0.08, look: 0.15, tilt: 4, legL: { a: 74, b: -110 }, legR: { a: 62, b: -96 }, armL: { a: 66, b: -34 }, armR: { a: 52, b: -28 } } },
    { f: 10, p: { y: ground.y - 8, legL: { a: 20, b: -4 }, legR: { a: 10, b: 2 }, armL: { a: 30, b: -6 }, armR: { a: 24, b: -4 }, tilt: -2 }, ease: easeOut },
    { f: 17, p: { y: ground.y - 500, x: 960, tilt: -4, armL: { a: 12, b: -4 }, armR: { a: 10, b: 2 } }, ease: easeOut },
    { f: len, p: { y: ground.y - 1400, x: 955 }, ease: easeOut },
  ]);
  return (
    <g transform={camT(960, kf(t, [[0, 700], [14, 660], [len, 620]]), 1.9)}>
      <Kitchen t={t} id="gh1" red={0.18} veil={0.1} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [9, 'happy']]), glint: t > 9 ? 1 : 0.4 }} rimId="rimR" shadow={0.5} />
      <Dust t={t} seed={4} x0={700} y0={700} w={520} h={300} n={10} o={0.3} />
    </g>
  );
};

// ---------- S2: insert, low angle: looking straight up at the soles of his shoes, far too high ----------
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  // one sneaker sole seen from below: trouser cuff, sock ring, dark sole with tread, white midsole
  const Sole: React.FC<{ x: number; y: number; r: number; s: number; f: number }> = ({ x, y, r, s, f }) => (
    <g transform={`translate(${x} ${y + 6 * Math.sin(f / 14)}) rotate(${r}) scale(${s})`}>
      <rect x={-34} y={-72} width={68} height={44} rx={14} fill="#232633" stroke="#12101A" strokeWidth={7} />
      <rect x={-30} y={-38} width={60} height={18} rx={9} fill="#F2EFE8" stroke="#12101A" strokeWidth={5} />
      <rect x={-42} y={-26} width={84} height={52} rx={22} fill="#2B2F3A" stroke="#12101A" strokeWidth={7} />
      <rect x={-42} y={-26} width={84} height={14} rx={7} fill="#F2EFE8" />
      {[0, 1, 2].map((k) => (
        <path key={`tr${k}`} d={`M ${-26} ${-2 + k * 9} Q 0 ${4 + k * 9} 26 ${-2 + k * 9}`} stroke="#171A22" strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx={0} cy={16} rx={13} ry={9} fill="none" stroke="#171A22" strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`translate(960 540) scale(${kf(t, [[0, 1.95], [len, 2.05]])}) translate(-960 -300)`}>
      <g filter="url(#blur16)">
        <g transform="translate(-500 -520) scale(1.7)">
          <Kitchen t={t + 40} id="gh2" red={0.2} veil={0.28} />
        </g>
      </g>
      {/* the ceiling and its pendant lamp: the context that says how high he is */}
      <rect x={420} y={-60} width={1080} height={95} fill="#241C26" />
      <rect x={420} y={26} width={1080} height={12} fill="#382C38" />
      <line x1={866} y1={38} x2={866} y2={96} stroke="#15181F" strokeWidth={9} />
      <path d="M 836 96 L 896 96 L 882 132 L 850 132 Z" fill="#FFE9B8" stroke="#15181F" strokeWidth={6} />
      <Glow x={866} y={124} r={210} kind="warm" o={0.55} />
      {/* the soles of his sneakers, toes down, drifting */}
      <Sole x={905} y={330} r={-14} s={1.55} f={t} />
      <Sole x={1015} y={392} r={11} s={1.45} f={t + 9} />
      {/* his sleeve reaching up after them, mitten open */}
      <g transform="translate(955 620)">
        <path d="M -62 90 L 62 90 L 40 -40 L -40 -40 Z" fill="#2E2B3D" stroke="#12101A" strokeWidth={8} />
        <path d="M -36 -44 Q 0 -78 36 -44" stroke="#F2EFE8" strokeWidth={30} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- S3: close-up: Pip floating, delighted; the 0.5 G chip pops ----------
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 2.9 * (1 + 0.02 * clamp(t / len));
  const head = { x: 960 + Math.sin(t / 17) * 8, y: 560 + 10 * Math.sin(t / 23) };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw: -0.1, look: 0.1, tilt: -3, armL: { a: 30, b: -20 }, armR: { a: 26, b: -16 }, legL: { a: 16, b: -10 }, legR: { a: -8, b: 6 } };
  return (
    <g>
      <g filter="url(#blur16)">
        <g transform="translate(-520 -640) scale(2)">
          <Kitchen t={t + 80} id="gh3" red={0.2} veil={0.3} />
        </g>
      </g>
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]), glint: 1 }} rimId="rimR" shadow={0} />
      {t > 10 ? <HudChip x={985} y={230} f={t - 10} label="0.5 G" icon="dot" /> : null}
      {/* dust and lint drifting UP: the tell that the world has changed */}
      {Array.from({ length: 9 }).map((_, i) => {
        const q = ((t * 1.1 + i * 31) % 90) / 90;
        return <circle key={`up${i}`} cx={700 + rnd(5, i) * 520 + Math.sin(q * 7 + i) * 22} cy={980 - q * 800} r={3 + q * 4} fill="#E8F2FF" opacity={0.35 * (1 - q * 0.7)} />;
      })}
    </g>
  );
};

// ---------- S4: wide, high angle: the cat crouched upside-down on the ceiling, staring down ----------
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 520, 1.95)}>
      <g filter="url(#blur16)">
        <g transform="translate(-460 -560) scale(1.55)">
          <Kitchen t={t + 60} id="gh4" red={0.2} veil={0.22} />
        </g>
      </g>
      {/* the ceiling, seen from below: a warm-lit plane with boards, meeting the cat's back */}
      <polygon points="480,140 1440,140 1390,385 530,385" fill="#332834" />
      {[0, 1, 2, 3].map((i) => (
        <line key={`b${i}`} x1={530 + i * 290} y1={385} x2={510 + i * 310} y2={140} stroke="#241B28" strokeWidth={8} opacity={0.85} />
      ))}
      <Glow x={960} y={250} r={320} kind="warm" o={0.5} />
      <Glow x={960} y={350} r={240} kind="warm" o={0.4} />
      {/* the cat, upside-down on the ceiling, staring down at us */}
      <g transform="translate(960 330) rotate(180) scale(1.15)">
        <Cat x={0} y={0} mood="alert" f={t} />
      </g>
      {/* the seam where the cat's back meets the ceiling */}
      <ellipse cx={960} cy={383} rx={140} ry={13} fill="#0E0A12" opacity={0.55} />
      {/* a mug drifting up past the cat */}
      {(() => {
        const q = clamp((t - 2) / 60);
        return (
          <g transform={`translate(${880 + q * 70} ${700 - q * 330}) rotate(${q * 44})`} opacity={q > 0 ? 1 : 0}>
            <rect x={-34} y={-30} width={68} height={60} rx={10} fill="#F2EFE8" stroke="#15181F" strokeWidth={6} />
            <path d="M 34 -12 Q 62 -6 34 22" stroke="#15181F" strokeWidth={6} fill="none" />
          </g>
        );
      })()}
      <Dust t={t} seed={9} x0={700} y0={400} w={520} h={400} n={9} o={0.3} />
    </g>
  );
};

// ---------- S5: macro insert: the water climbs out of its tipped glass, in fat blobs ----------
export const S5: React.FC<ShotProps> = ({ t, len }) => {
  const top = islandTop(0.5, 0.5);
  const gx = top.x - 150;
  const gy = top.y - 30;
  return (
    <g transform={camT(gx, kf(t, [[0, gy - 10], [len, gy - 30]]), kf(t, [[0, 2.8], [len, 2.95]]))}>
      <g filter="url(#blur16)">
        <Kitchen t={t + 140} id="gh5" red={0.2} veil={0.34} />
      </g>
      {/* the counter top */}
      <rect x={gx - 560} y={gy + 66} width={1120} height={420} fill="#3A323E" />
      <rect x={gx - 560} y={gy + 66} width={1120} height={14} fill="#544A5C" />
      <Glow x={gx} y={gy + 80} r={300} kind="warm" o={0.25} />
      {/* the tipped glass */}
      <g transform={`translate(${gx} ${gy + 10}) rotate(64)`}>
        <path d="M -52 -80 L 52 -80 L 40 80 L -40 80 Z" fill="#C8E4F0" opacity={0.28} stroke="#9FB8C4" strokeWidth={6} />
        <ellipse cx={0} cy={-80} rx={52} ry={14} fill="none" stroke="#9FB8C4" strokeWidth={6} />
      </g>
      {/* the water: first a bead at the lip, then blobs climbing */}
      {Array.from({ length: 4 }).map((_, i) => {
        const q = clamp((t - 2 - i * 8) / 40);
        if (q <= 0) return null;
        return <Blob key={`bl${i}`} x={gx + q * 40 + Math.sin(q * 8 + i * 2) * 18} y={gy - 30} r={26 - i * 4} q={q} />;
      })}
      <Bokeh seed={3} x0={gx - 420} y0={gy - 300} w={500} h={260} t={t} o={0.16} />
      <Dust t={t} seed={13} x0={gx - 300} y0={gy - 320} w={600} h={400} n={9} o={0.25} />
    </g>
  );
};

// ---------- S6: title, wide: the premise over the dusk city, Pip floating cross-legged above the parapet ----------
export const S6: React.FC<ShotProps> = ({ t, len }) => {
  const rise = kf(t, [[0, 730], [len, 670]], easeOut);
  const pose = poseAt(t, [
    { f: 0, p: { x: 950, y: rise, scale: 0.85, yaw: 0.06, look: 0.2, tilt: 2, legL: { a: 96, b: -96 }, legR: { a: 84, b: -88 }, armL: { a: 26, b: -18 }, armR: { a: 22, b: 14 } } },
    { f: 30, p: { sway: 3, headTilt: 2 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 475], [len, 460]]), 1.85)}>
        <Rooftop t={t + 100} sunX={1160} sunY={860} low={40} cityLit={1.3} />
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1 }} rimId="rimR" shadow={0} />
        <Dust t={t} seed={21} x0={720} y0={540} w={480} h={280} n={10} o={0.3} />
      </g>
      {/* the title in film space, so the vertical crop can't cut it */}
      <g fontFamily={FONT.title} fontWeight={800} textAnchor="middle" style={{ paintOrder: 'stroke' }}>
        <text x={960} y={316} fontSize={58} fill="#FFFFFF" stroke="#15181F" strokeWidth={10} strokeLinejoin="round" opacity={clamp((t - 4) / 6)}>
          WHAT IF
        </text>
        <text x={960} y={412} fontSize={60} fill={GOLD} stroke="#15181F" strokeWidth={12} strokeLinejoin="round" opacity={clamp((t - 12) / 6)}>
          GRAVITY HALVED
        </text>
        <text x={960} y={508} fontSize={60} fill="#FFFFFF" stroke="#15181F" strokeWidth={12} strokeLinejoin="round" opacity={clamp((t - 20) / 6)}>
          EVERY MINUTE?
        </text>
      </g>
    </>
  );
};

// ---------- S7: wide: everything floats — leaves, a bicycle, laundry, the cat, all rising past Pip ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const rise = (v: number, o: number) => 1080 - (((t * v + o) % 1300) + 1300) % 1300;
  const rot = (v: number) => t * v;
  return (
    <g transform={camT(960, kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 1.95], [len, 2.05]]))}>
      <Rooftop t={t + 300} sunX={900} sunY={1160} red={0.5} low={260} cityLit={1.1} />
      <Hero look={PIP} pose={{ ...basePose, x: 960, y: 620 + 8 * Math.sin(t / 15), scale: 0.85, yaw: 0.05, look: 0.3, tilt: -2, armL: { a: 40, b: -50 }, armR: { a: 36, b: 44 }, ...faceAt(t, [[0, 'cool']]), glint: 1 }} rimId="rimR" shadow={0} />
      {/* leaves */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={`lf${i}`} cx={740 + i * 140 + Math.sin(t / 9 + i) * 30} cy={rise(0.5 + i * 0.13, 200 + i * 260)} rx={16} ry={9} fill="#7A9A4E" opacity={0.85} transform={`rotate(${rot(0.4 + i * 0.2)} ${740 + i * 140} ${rise(0.5 + i * 0.13, 200 + i * 260)})`} />
      ))}
      {/* a bicycle drifting up, slowly turning */}
      <g transform={`translate(${810 + 20 * Math.sin(t / 11)} ${rise(0.22, 780)}) rotate(${rot(0.08)})`} opacity={0.92}>
        <circle cx={-52} cy={0} r={34} fill="none" stroke="#0D0B14" strokeWidth={8} />
        <circle cx={52} cy={0} r={34} fill="none" stroke="#0D0B14" strokeWidth={8} />
        <path d="M -52 0 L -14 0 L 8 -26 L 52 -26 M -14 0 L 8 -26 M -14 0 L -26 -34 M 8 -26 L 44 -34 L 52 -26" stroke="#E86A4E" strokeWidth={8} fill="none" strokeLinejoin="round" />
      </g>
      {/* laundry off a line: two shirts, sleeves out */}
      <g transform={`translate(${780 + 14 * Math.sin(t / 13)} ${rise(0.35, 420)})`}>
        <path d="M -30 0 L 30 0 L 52 22 L 38 34 L 26 20 L 26 66 L -26 66 L -26 20 L -38 34 L -52 22 Z" fill="#C8E4F0" stroke="#15181F" strokeWidth={6} strokeLinejoin="round" />
      </g>
      <g transform={`translate(${1130 + 14 * Math.sin(t / 10)} ${rise(0.42, 640)}) rotate(${Math.sin(t / 17) * 8})`}>
        <path d="M -26 0 L 26 0 L 40 20 L 28 30 L 20 18 L 20 56 L -20 56 L -20 18 L -28 30 L -40 20 Z" fill="#F2EFE8" stroke="#15181F" strokeWidth={6} strokeLinejoin="round" />
      </g>
      {/* the cat, drifting up, unbothered */}
      <g transform={`translate(${1150 + 10 * Math.sin(t / 12)} ${rise(0.28, 900)})`}>
        <circle cx={0} cy={0} r={74} fill="#F2EFE8" opacity={0.16} />
        <Cat x={0} y={0} mood="alert" f={t} />
      </g>
      <Dust t={t} seed={31} x0={700} y0={200} w={520} h={700} n={14} o={0.3} />
    </g>
  );
};

// ---------- S8: schematic: the atmosphere — each halving puffs the air band higher and thinner ----------
export const S8: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1], [len, 1.05]]);
  const step = (k: number) => clamp((t - (26 + k * 30)) / 12); // each halving
  const halvings = step(0) + step(1) + step(2) + step(3);
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <Schematic t={t} id="ghsch8" />
      <SchLabel x={960} y={150} t={t - 4} text="THE AIR IS ONLY HERE" size={40} />
      <SchLabel x={960} y={216} t={t - 14} text="GRAVITY HOLDS IT DOWN" size={28} color={SCH.dim} />
      {/* the ground and a little house on it */}
      <DrawOn d="M 690 780 L 1230 780" t={t - 4} dur={10} width={8} />
      <DrawOn d="M 900 780 L 900 706 L 1020 706 L 1020 780 M 884 706 L 960 656 L 1036 706 M 944 780 L 944 736 L 976 736 L 976 780" t={t - 10} dur={12} width={7} color={SCH.dim} />
      {/* the band of air: every halving, the column puffs higher and thins out */}
      {Array.from({ length: 30 }).map((_, i) => {
        const c = i % 6;
        const r = Math.floor(i / 6);
        const x = 730 + c * 94 + Math.sin(t / 19 + i * 1.7) * 9;
        const yBase = 720 - r * 80;
        const y = yBase - halvings * 92;
        const op = Math.max(0.1, 0.65 * Math.pow(0.75, halvings)) * clamp((t - 10 - (r * 7 + c * 3)) / 14);
        return <circle key={`ad${i}`} cx={x} cy={y} r={10} fill={GOLD} opacity={op} />;
      })}
      {/* the gravity gauge, halving stepwise */}
      <Gauge x={720} y={900} w={480} p={Math.max(0.03, 0.5 - halvings * 0.118)} label="GRAVITY" danger={0.95} />
      <SchLabel x={960} y={836} t={t - 40} text="TEN MINUTES IN: 1/1024" size={26} color={SCH.live} />
    </g>
  );
};

// ---------- S9: schematic, extreme close: the top of the sky — dots stream up through it and out ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1.05], [len, 1.12]], easeOut);
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <Schematic t={t} id="ghsch9" />
      {/* the boundary: the edge of the sky, hatched on the space side */}
      <line x1={600} y1={300} x2={1320} y2={300} stroke={SCH.line} strokeWidth={9} opacity={0.9} />
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={`hh${i}`} x1={640 + i * 70} y1={292} x2={672 + i * 70} y2={264} stroke={SCH.line} strokeWidth={4} opacity={0.4} />
      ))}
      <SchLabel x={960} y={382} t={t - 4} text="THE TOP OF THE SKY" size={34} />
      <SchLabel x={960} y={640} t={t - 30} text="NOTHING HOLDS IT" size={40} color={RED} />
      {/* the air, streaming through and out */}
      {Array.from({ length: 16 }).map((_, i) => {
        const q = ((t * 1.5 + i * 9) % 70) / 70;
        const cx = 660 + (i % 16) * 40 + Math.sin(q * 6 + i) * 14;
        const cy = 620 - q * 460;
        const past = cy < 300;
        return <circle key={`sd${i}`} cx={cx} cy={cy} r={9} fill={GOLD} opacity={q > 0.02 ? (past ? 0.4 * (1 - q) : 0.75) : 0} />;
      })}
      <Arrow x0={960} y0={560} x1={960} y1={210} t={t - 40} bend={0.3} color={RED} />
      <Dust t={t} seed={41} x0={700} y0={350} w={520} h={400} n={8} o={0.2} />
    </g>
  );
};

// ---------- S10: close-up: the mitten around the lamppost, the fingers opening one by one ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1.02], [len, 1.1]]);
  const open = (i: number) => clamp((t - 10 - i * 6) / 7);
  const lift = clamp((t - 22) / 9); // the hand drifts up once the last finger lets go
  return (
    <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}>
      <g filter="url(#blur16)">
        <g transform="translate(-480 -620) scale(1.9)">
          <Rooftop t={t + 260} sunX={1100} sunY={900} red={0.7} low={340} cityLit={1.2} />
        </g>
      </g>
      <rect x={0} y={0} width={1920} height={1080} fill="#0C0A18" opacity={0.32} />
      <g transform={`translate(0 ${-lift * 90})`}>
        {/* the lamppost */}
        <rect x={930} y={-40} width={64} height={1160} rx={14} fill="#1E222C" stroke="#10131B" strokeWidth={6} />
        <rect x={942} y={-40} width={14} height={1160} fill="#2C313E" opacity={0.6} />
        {/* the mitten: palm pressed against the right side of the pole, cuff hanging below */}
        <rect x={956} y={478} width={92} height={130} rx={34} fill="#F2EFE8" stroke="#15181F" strokeWidth={9} />
        <path d="M 972 490 Q 1000 470 1030 492" stroke="#E4E0D6" strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={962} y={604} width={84} height={48} rx={18} fill="#2E2B3D" stroke="#15181F" strokeWidth={8} />
        {/* four fingers wrapped across the pole, opening upward one by one */}
        {[0, 1, 2, 3].map((i) => {
          const o = open(i);
          const fy = 498 + i * 30;
          return (
            <g key={`fg${i}`} transform={`rotate(${-o * 66} 962 ${fy + 12})`} opacity={1 - o * 0.25}>
              <rect x={906} y={fy} width={62} height={26} rx={13} fill="#F2EFE8" stroke="#15181F" strokeWidth={7} />
            </g>
          );
        })}
      </g>
      <Glow x={1120} y={120} r={430} o={0.3} />
      <Dust t={t} seed={51} x0={700} y0={200} w={520} h={500} n={10} o={0.28} />
    </g>
  );
};

// ---------- S11: wide, low angle: Pip drifts up into the stars; the rooftop shrinks below ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const y = kf(t, [[0, 700], [len, 560]], easeOut);
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y, scale: 0.8, yaw: 0.05, look: 0.4, tilt: -2, armL: { a: 30, b: -22 }, armR: { a: 26, b: -18 }, legL: { a: 14, b: -8 }, legR: { a: -6, b: 4 } } },
    { f: 40, p: { headTilt: 3, sway: 3 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 610], [len, 590]]), kf(t, [[0, 1.9], [len, 2.0]]))}>
        <rect x={-400} y={-400} width={2720} height={1880} fill="#0A0A1C" />
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={`st${i}`} cx={rnd(7, i) * 2720 - 400} cy={rnd(8, i) * 1880 - 400} r={1.6 + rnd(9, i) * 2.4} fill="#C9D6FF" opacity={0.3 + 0.5 * Math.abs(Math.sin(t / 12 + i * 1.3))} />
        ))}
        {/* the moon, huge, right behind him, bitten at the top-left */}
        <circle cx={960} cy={520} r={330} fill="#E8E4D8" />
        <circle cx={700} cy={260} r={200} fill="#0A0A1C" opacity={0.87} />
        <Glow x={960} y={520} r={520} o={0.35} />
        <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]), glint: 1 }} rimId="rimR" shadow={0} />
        {/* the rooftop shrinking below */}
        <rect x={-400} y={892} width={2720} height={600} fill="#0E0C1A" />
        <rect x={620} y={862} width={700} height={40} fill="#131020" />
        <rect x={880} y={836} width={30} height={34} fill="#131020" />
        <circle cx={935} cy={830} r={11} fill={RED} opacity={0.8} />
        <Dust t={t} seed={61} x0={720} y0={360} w={480} h={400} n={12} o={0.3} />
      </g>
      {/* the chip in film space, sized for the vertical crop */}
      {t > 14 ? <HudChip x={930} y={120} f={t - 14} label="0.001 G" icon="dot" /> : null}
    </>
  );
};

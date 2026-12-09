import React from 'react';
import { clamp, lerp, poseAt, walkPose, Hero, LOOKS, Look, Pose, ShotProps, Phone, AlarmClock, kf } from '../../engine';
import { FONT } from '../../engine/fonts';
import { Art, Plane, Stage, cam, ride, Beam, Hud, ChatCol, ChatPill, EmojiBurst, Stamp, Big, Chip, viewers, RED, CYAN, CREAM, INK, GOLD } from './stage';
import { Bedroom, Stadium, Street, Pitch, Snack, Rooftop, ChatWall, Choice } from './sets';

// "What if you became IShowSpeed for one day?" - the 2.5D cut. The same fictional day, but now the camera
// lives inside the set: each shot is a stack of planes in perspective, the lens dollies and pans through
// them, near planes blur and parallax against far ones, and the live-broadcast HUD sits sharp over the top.
// Everything is still SVG in code. The avatar is the studio's original streamer cartoon; the crowd stays
// cheerful and orderly, the football is a controlled friendly, and every frame carries the FICTIONAL tag.

const SPEED = LOOKS.speed;
const KEEPER: Look = { ...LOOKS.pip, jacket: '#3F8F3A', jacketShade: '#2E6B2F', accent: '#EFEAE0', limb: '#3F8F3A', shoe: '#EFEAE0' };
const FRIEND: Look = { ...LOOKS.mo };

/** A standing pose: give the x, where the feet land, the scale, and anything else. */
const P = (x: number, feet: number, scale = 1.1, extra: Partial<Pose> = {}): Partial<Pose> => ({ x, y: feet - 140 * scale, scale, ...extra });

/** The actor on his own plane. */
const Actor: React.FC<{ pose: Pose; look?: Look; z?: number; blur?: number }> = ({ pose, look = SPEED, z = 0, blur = 0 }) => (
  <Plane z={z} blur={blur}>
    <Art>
      <Hero pose={pose} look={look} />
    </Art>
  </Plane>
);

/** Asleep: a head on the pillow, breathing, twists fanned on the case. */
const Sleeper: React.FC<{ t: number; x?: number; y?: number; s?: number; awake?: number }> = ({ t, x = 520, y = 1200, s = 2.1, awake = 0 }) => {
  const br = Math.sin(t / 15) * 0.014;
  const lid = 1 - awake;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + br)})`}>
      <ellipse cx={0} cy={96} rx={168} ry={44} fill="#F1E7D6" opacity={0.96} stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={96} rx={168} ry={44} fill="none" stroke="#C9BBA6" strokeWidth={2} opacity={0.7} />
      <circle cx={0} cy={0} r={82} fill={SPEED.skin} stroke={SPEED.line} strokeWidth={6} />
      <path d="M -82 -6 Q -56 -70 0 -74 Q 56 -70 82 -6 Q 50 -34 0 -34 Q -50 -34 -82 -6 Z" fill={SPEED.hair} />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M ${-58 + i * 20} -56 C ${-72 + i * 20} -96 ${-46 + i * 20} -104 ${-40 + i * 20} -78`} stroke={SPEED.hair} strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      <path d={`M -40 ${lid > 0.5 ? 4 : 0} Q -28 ${lid > 0.5 ? 10 : -8} -16 ${lid > 0.5 ? 4 : 0}`} stroke={SPEED.line} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M 16 ${lid > 0.5 ? 4 : 0} Q 28 ${lid > 0.5 ? 10 : -8} 40 ${lid > 0.5 ? 4 : 0}`} stroke={SPEED.line} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={34} rx={16} ry={lid > 0.5 ? 7 : 11} fill="#5A2A22" opacity={0.75} />
      {lid <= 0.5 ? <circle cx={0} cy={4} r={3} fill="#FFF" opacity={0.6} /> : null}
    </g>
  );
};

/** Drifting music notes: the dance beats. */
const Notes: React.FC<{ t: number; x?: number; y?: number; n?: number; seed?: number }> = ({ t, x = 540, y = 1000, n = 7, seed = 3 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((t * 1.1 + i * 19 + seed * 7) % 90) / 90;
      const px = x + Math.sin(p * 6 + i) * 130 + (i - n / 2) * 44;
      const py = y - p * 520;
      const sz = 22 + (i % 3) * 10;
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(p * 5 + i) * 18}) scale(${sz / 24})`} opacity={Math.sin(Math.PI * p) * 0.9}>
          <ellipse cx={-8} cy={22} rx={9} ry={6.5} fill={[CYAN, GOLD, CREAM][i % 3]} stroke={INK} strokeWidth={2} />
          <rect x={0} y={-22} width={3.4} height={44} fill={[CYAN, GOLD, CREAM][i % 3]} />
          <path d="M 0 -22 C 10 -20 14 -10 16 -2" stroke={[CYAN, GOLD, CREAM][i % 3]} strokeWidth={4} fill="none" />
        </g>
      );
    })}
  </svg>
);

/** The replay chrome: bars, a tag, a score. The `replay` look adds the scanlines and the grade. */
const Replay: React.FC<{ t: number; label: string; score?: string }> = ({ t, label, score }) => {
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
      {score ? (
        <div style={{ position: 'absolute', right: 46, bottom: 14, fontFamily: FONT.title, fontWeight: 800, fontSize: 34, color: GOLD, letterSpacing: 2 }}>
          {score}
        </div>
      ) : null}
    </div>
  );
};

/** A speech bubble that pops over the diorama. */
const Bubble: React.FC<{ t: number; text: string; x?: number; y?: number; color?: string; s?: number }> = ({ t, text, x = 540, y = 700, color = CYAN, s = 1 }) => {
  if (t < 0) return null;
  const k = clamp(t / 7);
  const w = text.length * 32 + 90;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${s * (0.7 + 0.3 * k)})`} opacity={k}>
        <path d="M -18 46 L 6 92 L 26 46 Z" fill="#0C1020" stroke={color} strokeWidth={4} />
        <rect x={-w / 2} y={-46} width={w} height={92} rx={30} fill="#0C1020" opacity={0.94} stroke={color} strokeWidth={4} />
        <text y={14} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={44} fill={CREAM}>
          {text}
        </text>
      </g>
    </svg>
  );
};

// ================================================================== the hook: S1 - S2b

export const S1: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -170], [82, -30]]), x: ride(t, [[0, 14], [82, -8]]), ry: ride(t, [[0, -3.4], [82, 0.6]]) });
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <Bedroom t={t} phone={0.3} moon={1} />
      </Stage>
      <Hud f={t} live={clamp(t / 16) * 0.6} count={viewers(t, 8000, 41000)} />
      <Big t={t - 5} y={492} size={104} text="ISHOWSPEED" />
      <Big t={t - 13} y={604} size={58} text="FOR ONE DAY" color={RED} />
      <Chip t={t - 22} y={690} text="A FICTIONAL STREAM DAY" />
    </>
  );
};

export const S1b: React.FC<ShotProps> = ({ t }) => {
  const ring = Math.sin(t * 1.9) * 0.9;
  const c = cam({ z: ride(t, [[0, 40], [69, 300]]), x: ride(t, [[0, -90], [69, -170]]), ry: ride(t, [[0, 6], [69, -2]]), y: ride(t, [[0, 40], [69, 130]]) });
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <Bedroom t={t} phone={0} moon={0.8} />
        <Plane z={180} blur={0.6}>
          <Art>
            <g transform={`translate(560 1280) rotate(${ring * 2}) scale(2.3)`}>
              <AlarmClock x={0} y={0} s={1} text="06:00" on={1} />
            </g>
            <g stroke={GOLD} strokeWidth={7} opacity={0.55}>
              <path d={`M 300 1010 Q 350 960 400 1010`} fill="none" strokeLinecap="round" />
              <path d={`M 820 1010 Q 870 960 920 1010`} fill="none" strokeLinecap="round" />
            </g>
          </Art>
        </Plane>
        <Plane z={700} blur={13}>
          <Art>
            <ellipse cx={540} cy={1830} rx={620} ry={90} fill="#08070F" opacity={0.7} />
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={0.6} count={viewers(t, 40000, 52000)} />
      <Big t={t - 4} y={380} size={76} text="06:00" color={GOLD} />
      <Chip t={t - 10} y={470} text="THE ALARM HAS NOT FINISHED" color={RED} />
    </>
  );
};

export const S1c: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [75, 210]]), x: ride(t, [[0, 30], [75, -20]]), ry: ride(t, [[0, 5], [75, 2]]) });
  const rows = [
    ['clip_it_now', 'CLIPPED'],
    ['not_asleep', 'he is live at 6am'],
    ['moonlit_mo', 'forty thousand??'],
    ['refund_please', 'do not end yet'],
    ['turf_goblin', 'we are so back'],
  ];
  return (
    <>
      <Stage cam={c} bg="#04060E">
        <Bedroom t={t} phone={1} moon={0.7} />
        <Plane z={220} blur={0.4}>
          <Art>
            <g transform="translate(540 1000)">
              <rect x={-330} y={-560} width={660} height={1120} rx={54} fill="#080A14" stroke="#1E2440" strokeWidth={10} />
              <rect x={-300} y={-530} width={600} height={1060} rx={40} fill="#0B0F22" />
              <rect x={-300} y={-530} width={600} height={120} rx={40} fill="#120A14" />
              <circle cx={-250} cy={-470} r={13} fill={RED} opacity={0.55 + 0.45 * Math.abs(Math.sin(t / 4))} />
              <text x={-220} y={-458} fontFamily={FONT.ui} fontSize={30} fill={CREAM} letterSpacing={5}>
                LIVE
              </text>
              <text x={280} y={-456} textAnchor="end" fontFamily={FONT.ui} fontSize={30} fill={CYAN}>
                {`${Math.floor(viewers(t, 41000, 58000) / 1000)}K`}
              </text>
              {rows.map(([n, m], i) => {
                const k = clamp((t - 6 - i * 8) / 8);
                return (
                  <g key={i} opacity={k} transform={`translate(${-260 + (1 - k) * 40} ${-360 + i * 110})`}>
                    <rect x={0} y={0} width={520} height={84} rx={42} fill="#151A32" stroke={i === 0 ? RED : '#2E3658'} strokeWidth={3} />
                    <text x={24} y={30} fontFamily={FONT.ui} fontSize={19} fill={i === 0 ? RED : CYAN} letterSpacing={1}>
                      {n}
                    </text>
                    <text x={24} y={62} fontFamily={FONT.title} fontWeight={800} fontSize={29} fill={CREAM}>
                      {m}
                    </text>
                  </g>
                );
              })}
              <rect x={-300} y={400} width={600} height={130} rx={30} fill="#0E1428" stroke="#2E3658" strokeWidth={3} />
              <text x={0} y={452} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill={CYAN} letterSpacing={4}>
                STREAMING NOW
              </text>
              <text x={0} y={508} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={44} fill={CREAM}>
                SLEEPING. LIVE.
              </text>
            </g>
          </Art>
        </Plane>
        <Beam z={-40} d="M 300 -100 L 520 1920 L 900 1920 L 700 -100 Z" o={0.16} color={CYAN} blur={26} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 41000, 58000)} />
      <Big t={t - 6} y={340} size={62} text="ALREADY LIVE" color={RED} />
    </>
  );
};

export const S2: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -50], [63, 40]]), rx: ride(t, [[0, 2.2], [63, 0.4]]), x: ride(t, [[0, -16], [63, 10]]) });
  return (
    <>
      <Stage cam={c} bg="#05060E">
        <Bedroom t={t} phone={0.55} moon={1} />
        <Plane z={-30}>
          <Art>
            <Sleeper t={t} x={500} y={1210} s={2.1} />
          </Art>
        </Plane>
        <Plane z={200} blur={2.4}>
          <ChatCol t={t} n={3} seed={4} o={0.5} x={880} />
        </Plane>
      </Stage>
      <Hud f={t} live={0.85} count={viewers(t, 58000, 74000)} />
      <Chip t={t - 4} y={360} text="NOT EVEN AWAKE" color={CYAN} />
    </>
  );
};

export const S2b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -110], [64, 70]]), ry: ride(t, [[0, -3], [64, 3]]), x: ride(t, [[0, 40], [64, -40]]) });
  return (
    <>
      <Stage cam={c} bg="#05060F">
        <ChatWall t={t} />
        <Plane z={120} blur={1.6}>
          <ChatCol t={t} n={5} seed={2} o={0.95} x={560} />
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 74000, 96000)} />
      <Stamp t={t - 8} text="CLIPPED" sub="CHAT ALREADY HAS IT" y={700} color={RED} rot={-8} />
      <EmojiBurst t={t} y={1080} n={10} seed={6} />
    </>
  );
};

// ================================================================== morning: S3 - S4b

export const S3: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -90], [110, 110]]), x: ride(t, [[0, -26], [110, 14]]), ry: ride(t, [[0, -2], [110, 1.6]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(540, 1560, 1.18, { expr: 'happy', armL: { a: 30, b: -14 }, armR: { a: 40, b: -20 } }) },
    { f: 12, p: { armL: { a: 132, b: 22 }, armR: { a: 128, b: 18 }, headTilt: -6, squash: -0.05 } },
    { f: 30, p: { armL: { a: 118, b: 30 }, armR: { a: 124, b: 26 }, headTilt: 8, squash: 0.04 } },
    { f: 50, p: { armL: { a: 140, b: 12 }, armR: { a: 136, b: 16 }, headTilt: -8 } },
    { f: 76, p: { armL: { a: 120, b: 28 }, armR: { a: 118, b: 24 }, headTilt: 6 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0A0B1E">
        <Stadium t={t} jumbo="WORLD CUP FINAL" jumboT={t - 10} confetti={1} />
        <Actor pose={pose} />
        <Plane z={520} blur={8}>
          <Art>
            {Array.from({ length: 30 }).map((_, i) => {
              const span = 2100;
              const y = (((t * 8 + i * 97) % span) + span) % span - 100;
              return <rect key={i} x={40 + ((i * 137) % 1000)} y={y} width={12} height={22} rx={2} fill={['#FF4D3D', '#FFC55C', '#5BE8FF', '#F6EFE3'][i % 4]} opacity={0.8} transform={`rotate(${(t * 3 + i * 40) % 360} ${40 + ((i * 137) % 1000)} ${y})`} />;
            })}
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 96000, 240000)} />
      <Big t={t - 3} y={330} size={84} text="GOOD MORNING" />
      <EmojiBurst t={t} y={1140} n={16} seed={1} />
      <Stamp t={t - 26} text="GOAL!" sub="FOR SAYING GOOD MORNING" y={860} color={GOLD} rot={-6} />
    </>
  );
};

export const S3b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 120], [66, 320]]), y: ride(t, [[0, 40], [66, -260]]), x: ride(t, [[0, -10], [66, 10]]) });
  return (
    <>
      <Stage cam={c} bg="#0A0B1E">
        <Stadium t={t} jumbo="WORLD CUP FINAL" jumboT={66} confetti={0.6} />
        <Plane z={300} blur={7}>
          <Art>
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i / 24) * Math.PI * 2 + t / 40;
              const r = 180 + ((t * 6 + i * 40) % 420);
              return <circle key={i} cx={540 + Math.cos(a) * r} cy={900 + Math.sin(a) * r * 0.7} r={7 + (i % 3) * 4} fill={['#FFC55C', '#FF4D3D', '#5BE8FF'][i % 3]} opacity={0.7} />;
            })}
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 240000, 310000)} />
      <Big t={t - 2} y={1500} size={64} text="AT SAYING GOOD MORNING" />
    </>
  );
};

export const S4: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 70], [63, 160]]), x: ride(t, [[0, 20], [63, -30]]), ry: ride(t, [[0, 3], [63, -1]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(600, 1580, 1.2, { expr: 'neutral', yaw: -0.2, look: -0.4, armR: { a: 34, b: -22 } }) },
    { f: 14, p: { armR: { a: 138, b: -98 }, headTilt: 6, expr: 'cool', blink: 0.7 } },
    { f: 30, p: { armR: { a: 132, b: -104 }, headTilt: 8, blink: 0 } },
    { f: 46, p: { armR: { a: 40, b: -24 }, headTilt: 0, expr: 'happy' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#06070F">
        <Bedroom t={t} phone={0.2} dawn={0.35} moon={0.4} />
        <Actor pose={pose} />
        <Plane z={260} blur={2.2}>
          <Art>
            <g transform="translate(300 1420)">
              <rect x={-96} y={-190} width={192} height={260} rx={16} fill="#D6E8F5" opacity={0.3} stroke="#9FB6C8" strokeWidth={5} />
              <rect x={-84} y={-150} width={168} height={200} rx={10} fill="#FFB347" opacity={0.62} />
              <ellipse cx={0} cy={-190} rx={96} ry={22} fill="#EAF3FA" opacity={0.35} />
              <rect x={34} y={-320} width={12} height={150} rx={6} fill={RED} opacity={0.85} transform="rotate(12 40 -250)" />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 310000, 330000)} />
      <Big t={t - 2} y={340} size={78} text="ONE SIP" color={GOLD} />
    </>
  );
};

export const S4b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [57, 170]]), x: ride(t, [[0, -20], [57, 20]]), ry: ride(t, [[0, -2.4], [57, 2.4]]) });
  const pose = poseAt(Math.min(t, 20), [
    { f: 0, p: P(600, 1580, 1.28, { expr: 'cool', yaw: -0.2, headTilt: 7, armR: { a: 136, b: -100 }, blink: 0.5 }) },
    { f: 20, p: { armR: { a: 132, b: -104 }, headTilt: 9, blink: 0 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#06070F">
        <Bedroom t={t} phone={0.2} dawn={0.35} moon={0.4} />
        <Actor pose={pose} />
        <Plane z={260} blur={1.4}>
          <Art>
            <g transform="translate(320 1420) rotate(-4)">
              <rect x={-96} y={-190} width={192} height={260} rx={16} fill="#D6E8F5" opacity={0.32} stroke="#9FB6C8" strokeWidth={5} />
              <rect x={-84} y={-150} width={168} height={200} rx={10} fill="#FFB347" opacity={0.64} />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 330000, 352000)} />
      <Replay t={t} label="TASTE TEST CAM" score="9.8 / 10" />
      <Big t={t - 10} y={1640} size={54} text="INSTANT REPLAY" color={CYAN} />
    </>
  );
};

// ================================================================== the walk: S5 - S6b

export const S5: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -40], [64, 60]]), x: ride(t, [[0, 60], [64, -50]]), ry: ride(t, [[0, 2], [64, -1.4]]) });
  const pose = walkPose(560 - t * 1.6, t * 0.26, 1560, 1.08, { expr: 'happy', look: 0.3 }, -1);
  return (
    <>
      <Stage cam={c} bg="#231A36">
        <Street t={t} dusk={1} truck={1} />
        <Actor pose={pose} />
        <Plane z={640} blur={9}>
          <Art>
            <rect x={-100} y={1900} width={1300} height={120} fill="#0A0A18" opacity={0.8} />
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 352000, 358000)} />
      <Chip t={t - 3} y={352} text="A CALM WALK" color={CYAN} />
    </>
  );
};

export const S5b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [35, 170]]), x: ride(t, [[0, -20], [35, 12]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(540, 1580, 1.28, { expr: 'happy', yaw: -0.15, look: 0.4 }) },
    { f: 6, p: { expr: 'shock', armL: { a: 92, b: 24 }, armR: { a: 88, b: 20 }, headTilt: -8, squash: -0.06, look: -0.6 } },
    { f: 22, p: { armL: { a: 74, b: 34 }, armR: { a: 70, b: 30 }, headTilt: -4 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#231A36">
        <Street t={t} dusk={1} truck={0.8} crowd={0.9} />
        <Actor pose={pose} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 358000, 402000)} />
      <Big t={t - 1} y={620} size={96} text="3 SECONDS" color={GOLD} />
      <Chip t={t - 8} y={720} text="LATER" color={CREAM} />
    </>
  );
};

export const S6: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 20], [54, 90]]), x: ride(t, [[0, 60], [54, -60]]), ry: ride(t, [[0, -1.6], [54, 1.6]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(540, 1590, 1.22, { expr: 'shock', yaw: -0.1, armL: { a: 60, b: 20 }, armR: { a: 66, b: 24 }, headTilt: -6 }) },
    { f: 16, p: { expr: 'happy', armL: { a: 96, b: 30 }, armR: { a: 100, b: 28 }, headTilt: 6, squash: -0.03 } },
    { f: 34, p: { armL: { a: 112, b: 26 }, armR: { a: 108, b: 30 }, headTilt: -4 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#231A36">
        <Street t={t} dusk={1} truck={0} crowd={1} />
        <Actor pose={pose} />
        <Plane z={480} blur={7}>
          <Art>
            {Array.from({ length: 8 }).map((_, i) => {
              const x = 120 + i * 118;
              const lift = clamp((t - i * 4) / 12);
              return (
                <g key={i} transform={`translate(${x} ${1250 - lift * 190})`} opacity={0.55 + 0.45 * lift}>
                  <rect x={-30} y={-56} width={60} height={104} rx={12} fill="#0D1120" stroke="#05060C" strokeWidth={4} />
                  <rect x={-23} y={-48} width={46} height={80} rx={7} fill={CYAN} opacity={0.75} />
                  <circle cx={0} cy={-6} r={12} fill={CREAM} opacity={0.6} />
                </g>
              );
            })}
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 402000, 486000)} />
      <Big t={t - 3} y={360} size={80} text="PHONES UP" color={CYAN} />
    </>
  );
};

export const S6b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 40], [55, 130]]), x: ride(t, [[0, -30], [55, 30]]) });
  return (
    <>
      <Stage cam={c} bg="#231A36">
        <Street t={t} dusk={0.8} truck={0} crowd={1} />
        <Plane z={-60}>
          <Art>
            <g transform="translate(540 1560)">
              <ellipse cx={0} cy={10} rx={150} ry={26} fill="#000" opacity={0.3} />
            </g>
          </Art>
        </Plane>
        <Plane z={180} blur={1.2}>
          <ChatCol t={t} n={4} seed={7} o={0.95} x={760} />
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 486000, 640000)} />
      <Stamp t={t - 4} text="IRL STREAM" sub="CHAT LOCKED IN" y={520} color={CYAN} rot={-5} />
      <EmojiBurst t={t} y={1080} n={12} seed={9} />
    </>
  );
};

// ================================================================== football: S7 - S9b

export const S7: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [62, 110]]), x: ride(t, [[0, -30], [62, 20]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(680, 1580, 1.16, { expr: 'neutral', yaw: -0.3, look: -0.5 }) },
    { f: 26, p: { headTilt: -9, expr: 'shock', yaw: 0.2, look: 0.5, armL: { a: 52, b: 18 } } },
    { f: 44, p: { headTilt: -4, expr: 'happy', armR: { a: 76, b: 26 } } },
  ]);
  const friend = poseAt(t, [
    { f: 0, p: P(330, 1600, 1.1, { expr: 'happy', facing: -1, yaw: 0.6, armR: { a: 62, b: 40 } }) },
    { f: 20, p: { armR: { a: 84, b: 30 }, headTilt: 5 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#231A36">
        <Street t={t} dusk={1} truck={0} crowd={0.5} />
        <Actor pose={friend} look={FRIEND} z={-40} />
        <Actor pose={hero} z={20} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 640000, 690000)} />
      <Bubble t={t - 14} text="football." x={330} y={1230} color={GOLD} s={0.92} />
    </>
  );
};

export const S7b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -80], [48, 80]]), x: ride(t, [[0, 30], [48, -20]]), ry: ride(t, [[0, 3], [48, -2]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(430, 1580, 1.16, { expr: 'happy', yaw: 0.2, look: 0.4 }) },
    { f: 18, p: { look: 0.6, headTilt: 4 } },
  ]);
  const keeper = poseAt(t, [
    { f: 0, p: P(760, 1400, 0.78, { expr: 'neutral', facing: -1, armL: { a: 46, b: 10 }, armR: { a: 46, b: 10 } }) },
    { f: 24, p: { squash: 0.06, armL: { a: 62, b: 24 }, armR: { a: 62, b: 20 } } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#3A2B48">
        <Pitch t={t} keeper={1} ball={1} net={0.4} crowd={1} />
        <Actor pose={keeper} look={KEEPER} z={-320} blur={1.4} />
        <Actor pose={hero} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 690000, 712000)} />
      <Chip t={t - 2} y={360} text="FRIENDLY SHOOTOUT" color={GOLD} />
      <Big t={t - 8} y={470} size={64} text="ALREADY AT THE PITCH" />
    </>
  );
};

export const S8: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -20], [40, 90], [65, 40]]), x: ride(t, [[0, 20], [65, -30]]), rx: ride(t, [[0, 0], [65, -1.4]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(430, 1590, 1.2, { expr: 'cool', yaw: 0.25, legR: { a: -18, b: -34 }, armL: { a: 46, b: -30 } }) },
    { f: 8, p: { legR: { a: -84, b: -18 }, tilt: -6, expr: 'shock', squash: -0.05 } },
    { f: 20, p: { legR: { a: -6, b: 0 }, tilt: 0, expr: 'happy', armL: { a: 122, b: 20 }, armR: { a: 118, b: 24 }, squash: -0.08 } },
    { f: 40, p: { y: 1590 - 140 * 1.2 + 40, tilt: -22, legL: { a: 34, b: -66 }, legR: { a: -14, b: -10 }, armL: { a: 96, b: 20 }, armR: { a: 40, b: -10 }, expr: 'happy' } },
    { f: 62, p: { tilt: -24, headTilt: -6 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#3A2B48">
        <Pitch t={t} keeper={1} ball={t > 10 ? 0 : 1} net={t > 10 ? 1 : 0.3} crowd={1} />
        <Actor pose={hero} />
        <Plane z={520} blur={7}>
          <Art>
            <ellipse cx={540} cy={1700} rx={420} ry={70} fill="#000" opacity={0.16} />
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 712000, 860000)} />
      <Big t={t - 18} y={400} size={136} text="GOAL" color={GOLD} rot={-5} sw={16} />
      <EmojiBurst t={Math.max(0, t - 18)} y={1080} n={18} seed={3} />
    </>
  );
};

export const S8b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 40], [26, 140]]), y: ride(t, [[0, 0], [26, -60]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(540, 1580, 1.32, { expr: 'happy', armL: { a: 148, b: 14 }, armR: { a: 144, b: 18 }, headTilt: -8, squash: -0.04 }) },
    { f: 26, p: { armL: { a: 136, b: 22 }, armR: { a: 140, b: 16 }, headTilt: -12 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#3A2B48">
        <Pitch t={t} keeper={0} ball={0} net={1} crowd={1} />
        <Actor pose={hero} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 860000, 940000)} />
      <Stamp t={t - 2} text="WON THE PLANET" y={700} color={GOLD} rot={-6} size={86} />
    </>
  );
};

export const S9: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 60], [27, 150]]), x: ride(t, [[0, -20], [27, 30]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(430, 1590, 1.2, { expr: 'cool', yaw: 0.2, legR: { a: -30, b: -40 } }) },
    { f: 8, p: { legR: { a: -78, b: -22 }, expr: 'shock', squash: -0.04 } },
    { f: 16, p: { expr: 'oops', headTilt: 6, armL: { a: 20, b: -10 }, armR: { a: 18, b: -8 }, legR: { a: 0, b: 0 } } },
    { f: 26, p: { expr: 'oops', headTilt: 10, look: -0.5 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#3A2B48">
        <Pitch t={t} keeper={1} ball={0} net={0.2} crowd={0.9} />
        <Plane z={-30} blur={0.6}>
          <Art>
            <g transform={`translate(${820 + t * 6} ${1240 - t * 5}) rotate(${t * 12})`}>
              <ellipse cx={0} cy={40} rx={30} ry={9} fill="#000" opacity={0.2} />
              <circle r={28} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
              <path d="M -10 -14 L 6 -17 L 14 -3 L 3 10 L -13 3 Z" fill={INK} opacity={0.9} />
            </g>
            <rect x={1010} y={1000} width={18} height={400} fill="#EAF2FF" opacity={0.9} />
          </Art>
        </Plane>
        <Actor pose={hero} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 940000, 962000)} />
      <Big t={t - 10} y={420} size={72} text="OFF THE POST" color={CYAN} />
    </>
  );
};

export const S9b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [43, 150]]), x: ride(t, [[0, 40], [43, -50]]), ry: ride(t, [[0, -2], [43, 2]]) });
  const hero = poseAt(Math.min(t, 20), [
    { f: 0, p: P(500, 1590, 1.26, { expr: 'oops', headTilt: 8, look: -0.5, armL: { a: 22, b: -12 }, armR: { a: 20, b: -10 } }) },
    { f: 20, p: { headTilt: 11, look: -0.6 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#3A2B48">
        <Pitch t={t} keeper={1} ball={0} net={0.2} crowd={0.6} />
        <Plane z={-30} blur={0.6}>
          <Art>
            <g transform="translate(880 1180) rotate(22)">
              <circle r={30} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
              <path d="M -11 -15 L 6 -18 L 15 -3 L 3 11 L -14 3 Z" fill={INK} opacity={0.9} />
            </g>
          </Art>
        </Plane>
        <Actor pose={hero} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 962000, 980000)} />
      <Replay t={t} label="THE MISS" score="FICTIONAL" />
      <Big t={t - 8} y={1640} size={52} text="DRAMATIC REPLAY" color={CYAN} />
    </>
  );
};

// ================================================================== the snack: S10 - S11b

export const S10: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -50], [66, 60]]), y: ride(t, [[0, 20], [66, -30]]), ry: ride(t, [[0, -1.6], [66, 1.6]]) });
  return (
    <>
      <Stage cam={c} bg="#1A1218">
        <Snack t={t} steam={1} bite={0} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 980000, 1010000)} />
      <Chip t={t - 2} y={340} text="A TINY LOCAL SNACK" color={GOLD} />
      <Big t={t - 12} y={470} size={66} text="ONE BITE REVIEW" />
    </>
  );
};

export const S10b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 50], [42, 150]]), x: ride(t, [[0, -30], [42, 20]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(700, 1700, 1.34, { expr: 'neutral', yaw: -0.25, look: -0.4, armR: { a: 40, b: -30 } }) },
    { f: 6, p: { armR: { a: 146, b: -96 }, headTilt: 8, blink: 0.9 } },
    { f: 14, p: { expr: 'shock', armL: { a: 104, b: 26 }, armR: { a: 96, b: 30 }, headTilt: -12, squash: -0.06, blink: 0 } },
    { f: 28, p: { headTilt: -6, armL: { a: 84, b: 34 }, armR: { a: 80, b: 30 }, look: 0.4 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#1A1218">
        <Snack t={t} steam={0.6} bite={1} />
        <Actor pose={hero} z={40} />
        <Plane z={300} blur={4}>
          <Art>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = -0.4 + (i / 12) * 2.4;
              const r = 60 + ((t * 9 + i * 30) % 260);
              return <circle key={i} cx={540 + Math.cos(a) * r} cy={1320 + Math.sin(a) * r * 0.6 - r * 0.5} r={4 + (i % 3) * 2} fill="#E0A44E" opacity={0.8} />;
            })}
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1010000, 1040000)} />
      <Big t={t - 12} y={420} size={104} text="SHOCK" color={CYAN} rot={-4} />
    </>
  );
};

export const S11: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [67, 110]]), x: ride(t, [[0, 40], [67, -40]]), ry: ride(t, [[0, 2], [67, -2]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(600, 1660, 1.24, { expr: 'happy', yaw: 0.1, armR: { a: 40, b: -24 } }) },
    { f: 10, p: { armR: { a: 140, b: -92 }, headTilt: 8, blink: 0.8 } },
    { f: 22, p: { armL: { a: 116, b: 24 }, armR: { a: 62, b: -10 }, tilt: -8, headTilt: -8, expr: 'happy' } },
    { f: 34, p: { armL: { a: 52, b: 20 }, armR: { a: 118, b: 26 }, tilt: 8, headTilt: 8 } },
    { f: 46, p: { armL: { a: 124, b: 18 }, armR: { a: 70, b: -6 }, tilt: -6, headTilt: -6 } },
    { f: 60, p: { armL: { a: 60, b: 22 }, armR: { a: 120, b: 22 }, tilt: 6, headTilt: 6 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#1A1218">
        <Snack t={t} steam={0.4} bite={1} />
        <Actor pose={hero} z={40} />
        <Notes t={t} x={600} y={1200} n={7} seed={2} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1040000, 1120000)} />
      <Chip t={t - 2} y={330} text="SECOND BITE" color={GOLD} />
      <Big t={t - 14} y={450} size={92} text="THE DANCE" color={GOLD} rot={-4} />
    </>
  );
};

export const S11b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 20], [83, 120]]), x: ride(t, [[0, -50], [83, 40]]), ry: ride(t, [[0, -2], [83, 2]]) });
  const hero = poseAt(Math.min(t, 40), [
    { f: 0, p: P(520, 1680, 1.2, { expr: 'happy', armL: { a: 90, b: 24 }, armR: { a: 86, b: 20 } }) },
    { f: 20, p: { armL: { a: 120, b: 18 }, armR: { a: 116, b: 22 }, headTilt: 6 } },
    { f: 40, p: { armL: { a: 96, b: 28 }, armR: { a: 92, b: 24 }, headTilt: -4 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#1A1218">
        <Snack t={t} steam={0.3} bite={1} meter={clamp((t - 6) / 30)} />
        <Actor pose={hero} z={40} />
        <Plane z={240} blur={1.6}>
          <ChatCol t={t} n={4} seed={11} o={0.9} x={790} />
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1120000, 1310000)} />
      <EmojiBurst t={t} y={1120} n={20} seed={5} />
      <Stamp t={t - 32} text="10 / 10" sub="LOUDEST REVIEW EVER" y={620} color={GOLD} rot={7} size={120} />
    </>
  );
};

// ================================================================== sunset to midnight: S12 - S16

export const S12: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -60], [83, 40]]), x: ride(t, [[0, -30], [83, 24]]), ry: ride(t, [[0, 2], [83, -1]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(540, 1560, 1.16, { expr: 'happy', yaw: -0.25, look: -0.5, armR: { a: 40, b: -20 } }) },
    { f: 14, p: { armR: { a: 146, b: 10 }, headTilt: -6 } },
    { f: 26, p: { armR: { a: 128, b: 22 }, headTilt: 4 } },
    { f: 38, p: { armR: { a: 148, b: 8 }, headTilt: -6 } },
    { f: 52, p: { armR: { a: 126, b: 24 }, headTilt: 4 } },
    { f: 70, p: { armR: { a: 40, b: -18 }, headTilt: 0, expr: 'smug' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#3A2540">
        <Rooftop t={t} sun={1} night={0} />
        <Actor pose={hero} />
        <Beam z={-200} d="M 560 900 L 980 900 L 1240 1920 L 340 1920 Z" o={0.22} color="#FFB86B" blur={24} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1310000, 1340000)} />
      <Big t={t - 16} y={420} size={86} text="STREAM'S OVER" color={GOLD} />
      <Chip t={t - 40} y={520} text="HE MEANS IT THIS TIME" />
    </>
  );
};

export const S12b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 30], [93, 120]]), x: ride(t, [[0, 30], [93, -20]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(540, 1570, 1.26, { expr: 'worried', yaw: 0.2, look: 0.5, armR: { a: 56, b: -40 } }) },
    { f: 22, p: { headTilt: 8, expr: 'worried', armR: { a: 96, b: -66 } } },
    { f: 54, p: { headTilt: -6, armR: { a: 60, b: -46 }, expr: 'oops' } },
    { f: 82, p: { headTilt: 6, expr: 'worried' } },
  ]);
  const t2 = t;
  return (
    <>
      <Stage cam={c} bg="#2A1C34">
        <Rooftop t={t} sun={0.4} night={0.35} />
        <Actor pose={hero} />
        <Plane z={180} blur={1.4}>
          <Art>
            <g transform="translate(700 1330) rotate(-10)">
              <Phone x={0} y={0} w={120} on={1} caller="CHAT" buzz={Math.sin(t / 5)} f={t2} />
            </g>
          </Art>
        </Plane>
        <Plane z={320} blur={1.8}>
          <ChatCol t={t} n={5} seed={13} o={0.95} x={790} />
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1340000, 1500000)} />
      <Stamp t={t - 8} text="ONE MORE MINUTE" sub="CHAT, BEGGING" y={560} color={GOLD} rot={-6} size={78} />
    </>
  );
};

export const S13: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 20], [21, 100]]), x: ride(t, [[0, -40], [21, 40]]), ry: ride(t, [[0, 3], [21, -3]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(430, 1580, 1.2, { expr: 'happy', yaw: -0.3, armR: { a: 84, b: 8 }, handR: 'point' }) },
    { f: 21, p: { armR: { a: 96, b: 4 }, headTilt: 6, look: -0.5 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0B0C1E">
        <Street t={t} dusk={0.2} truck={0} crowd={0.4} night={1} />
        <Plane z={-140}>
          <Art>
            <g transform="translate(820 1330)">
              <rect x={-120} y={-120} width={240} height={190} rx={10} fill="#3A2418" stroke="#0A0A18" strokeWidth={6} />
              <rect x={-104} y={-104} width={208} height={110} rx={6} fill="#FFC55C" opacity={0.35} />
              <circle cx={-50} cy={30} r={12} fill="#FFE9C0" opacity={0.9} />
              <circle cx={0} cy={30} r={12} fill="#FF4D3D" opacity={0.8} />
              <circle cx={50} cy={30} r={12} fill="#5BE8FF" opacity={0.8} />
            </g>
          </Art>
        </Plane>
        <Actor pose={hero} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1500000, 1540000)} />
      <Chip t={t - 1} y={352} text="AND A NIGHT TOUR" color={GOLD} />
    </>
  );
};

export const S13b: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 10], [28, 90]]), x: ride(t, [[0, 24], [28, -18]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(430, 1580, 1.2, { expr: 'cool', yaw: 0.2, legR: { a: -26, b: -32 } }) },
    { f: 28, p: { legR: { a: -6, b: 0 }, armL: { a: 70, b: 20 }, expr: 'happy' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0C0D1E">
        <Pitch t={t} keeper={1} ball={1} net={0.3} crowd={0.8} night={1} />
        <Actor pose={hero} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1540000, 1610000)} />
      <Chip t={t - 1} y={340} text="REMATCH" color={CYAN} />
    </>
  );
};

export const S13c: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 10], [53, 100]]), x: ride(t, [[0, -30], [53, 30]]), ry: ride(t, [[0, 2], [53, -2]]) });
  const hero = poseAt(t, [
    { f: 0, p: P(540, 1590, 1.24, { expr: 'happy', armL: { a: 88, b: 24 }, armR: { a: 84, b: 20 } }) },
    { f: 14, p: { armL: { a: 124, b: 16 }, armR: { a: 62, b: -8 }, tilt: -8, headTilt: -8 } },
    { f: 28, p: { armL: { a: 58, b: 20 }, armR: { a: 122, b: 18 }, tilt: 8, headTilt: 8 } },
    { f: 42, p: { armL: { a: 126, b: 14 }, armR: { a: 66, b: -6 }, tilt: -6, headTilt: -6 } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#0B0C1E">
        <Street t={t} dusk={0.2} truck={0} crowd={0.5} night={1} />
        <Actor pose={hero} />
        <Notes t={t} x={540} y={1150} n={6} seed={5} />
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1610000, 1690000)} />
      <Chip t={t - 1} y={330} text="AND A DANCE" color={GOLD} />
    </>
  );
};

export const S14: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -70], [32, 40]]), x: ride(t, [[0, 30], [32, -20]]) });
  const n = Math.min(4, Math.floor(t / 6) + 1);
  return (
    <>
      <Stage cam={c} bg="#05060F">
        <ChatWall t={t} />
        <Plane z={200} blur={0.8}>
          <Art>
            <g transform="translate(540 1000)">
              <rect x={-380} y={-260} width={760} height={520} rx={34} fill="#0A0E1E" stroke={CYAN} strokeWidth={5} opacity={0.96} />
              <text y={-170} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill={CYAN} letterSpacing={7}>
                LAST STREAMS
              </text>
              <text y={40} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={200} fill="#FFFFFF">
                {n}
              </text>
              <text y={130} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fill={GOLD} letterSpacing={5}>
                AND COUNTING
              </text>
              {Array.from({ length: 4 }).map((_, i) => (
                <circle key={i} cx={-120 + i * 80} cy={200} r={15} fill={i < n ? RED : '#232A44'} />
              ))}
            </g>
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={1} count={viewers(t, 1690000, 1730000)} />
    </>
  );
};

export const S15: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -70], [80, 30]]), rx: ride(t, [[0, 3], [80, 0]]), x: ride(t, [[0, 20], [80, -14]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(560, 1560, 1.2, { expr: 'tired', yaw: 0.1 }) },
    { f: 10, p: { y: 1560 - 140 * 1.2 + 30, spin: -40, squash: 0.1, expr: 'shock' } },
    { f: 26, p: { spin: -84, y: 1250, tilt: 0, expr: 'tired', armL: { a: 130, b: 10 }, armR: { a: 126, b: 14 }, legL: { a: 18, b: -10 }, legR: { a: -18, b: -6 } } },
    { f: 50, p: { spin: -88, armL: { a: 140, b: 6 }, armR: { a: 136, b: 10 }, blink: 0.6 } },
    { f: 76, p: { blink: 1, expr: 'tired' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#04050C">
        <Bedroom t={t} phone={0.4} moon={1} />
        <Actor pose={pose} z={-20} />
        <Plane z={300} blur={3}>
          <ChatCol t={t} n={2} seed={17} o={0.4} x={880} />
        </Plane>
      </Stage>
      <Hud f={t} live={0.9} count={viewers(t, 1730000, 1760000)} />
      <Big t={t - 6} y={330} size={88} text="MIDNIGHT" color={CYAN} />
    </>
  );
};

export const S16: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, 70], [46, 190]]), x: ride(t, [[0, -20], [46, 10]]), ry: ride(t, [[0, 2], [46, -1]]) });
  const pose = poseAt(t, [
    { f: 0, p: P(600, 1660, 1.45, { expr: 'tired', yaw: -0.3, look: -0.6, blink: 0.7 }) },
    { f: 18, p: { blink: 0.1, look: -0.5, headTilt: 4 } },
    { f: 34, p: { blink: 0.9, headTilt: 7, expr: 'tired' } },
  ]);
  return (
    <>
      <Stage cam={c} bg="#04050C">
        <Bedroom t={t} phone={1} moon={0.8} />
        <Actor pose={pose} z={-10} />
        <Plane z={90} blur={2.4}>
          <Art>
            <defs>
              <radialGradient id="s16g">
                <stop offset="0%" stopColor="#5BE8FF" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#5BE8FF" stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={330} cy={1400} r={330} fill="url(#s16g)" />
            <g transform="translate(300 1470) rotate(-8)">
              <rect x={-46} y={-80} width={92} height={160} rx={16} fill="#0A0D18" stroke="#05060C" strokeWidth={5} />
              <rect x={-38} y={-70} width={76} height={140} rx={10} fill={CYAN} opacity={0.55} />
            </g>
          </Art>
        </Plane>
      </Stage>
      <Hud f={t} live={0.9} count={viewers(t, 1760000, 1785000)} />
      <Big t={t - 2} y={380} size={72} text="CHAT'S STILL AWAKE" color={CYAN} />
    </>
  );
};

// ================================================================== the choice and the card: S17 - S18

export const S17: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -80], [46, 40]]), x: ride(t, [[0, -20], [46, 20]]), ry: ride(t, [[0, -2.4], [46, 2.4]]) });
  const pick = t > 34 ? 1 : t > 24 ? 0 : -1;
  return (
    <>
      <Stage cam={c} bg="#04050C">
        <Choice t={t} pick={pick as 0 | 1 | -1} />
        <Beam z={-560} d="M 480 300 L 700 300 L 820 1500 L 360 1500 Z" o={0.1} color={CYAN} blur={30} />
      </Stage>
      <Hud f={t} live={0.8} count={viewers(t, 1785000, 1790000)} />
      <Big t={t - 4} y={330} size={64} text="SO: WHAT'S IT GONNA BE?" />
    </>
  );
};

export const S18: React.FC<ShotProps> = ({ t }) => {
  const c = cam({ z: ride(t, [[0, -40], [300, 70]]), rx: ride(t, [[0, 1.4], [300, 0]]), x: ride(t, [[0, 10], [300, -8]]) });
  return (
    <>
      <Stage cam={c} bg="#04050C">
        <Bedroom t={t} phone={0.18} moon={1} />
        <Plane z={-30}>
          <Art>
            <Sleeper t={t} x={520} y={1230} s={2.0} awake={0} />
          </Art>
        </Plane>
        <Plane z={300} blur={3}>
          <ChatCol t={t} n={2} seed={19} o={0.32} x={890} />
        </Plane>
      </Stage>
      <Hud f={t} live={0.55} fictional />
    </>
  );
};

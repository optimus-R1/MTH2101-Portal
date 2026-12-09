import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Hero, Rooftop, HudChip, Glow, LOOKS, LEG_LEN, camT, faceAt, poseAt } from '../../engine';
import { FONT } from '../../engine/fonts';

// The YouTube thumbnail: 1280 x 720, one frame. The closing scene's burning sky, Pip small against the sun with his
// eyes glinting cyan, the NO AIR chip beside his head, and the premise in huge stroked type. Drawn in the same
// 1920x1080 world as the film, scaled two-thirds into the thumbnail frame.

const PIP = LOOKS.pipHood;
const GOLD = '#FFD08A';
const INK = '#15181F';

export const NoBreathThumb: React.FC = () => {
  const t = useCurrentFrame() + 40;
  const pose = poseAt(t, [
    {
      f: 0,
      p: { x: 960, y: 880 - LEG_LEN * 0.98, scale: 1.0, yaw: -0.1, look: 0.4, armL: { a: 18, b: -8 }, armR: { a: 18, b: -8 } },
    },
  ]);
  return (
    <div style={{ width: 1280, height: 720, position: 'relative', overflow: 'hidden', background: '#0E0C1E' }}>
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        <defs>
          <radialGradient id="thumbVig" cx="50%" cy="45%" r="80%">
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.6} />
          </radialGradient>
        </defs>
        {/* the world, two-thirds scale */}
        <g transform="scale(0.6667)">
          <g transform={camT(960, 560, 1.12)}>
            <Rooftop t={t + 120} sunX={980} sunY={700} red={0.34} low={40} cityLit={1.4} />
            <Glow x={980} y={640} r={560} o={0.75} />
            <Glow x={980} y={640} r={260} o={0.85} />
            <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried']]), glint: 1 }} rimId="rimRed" shadow={0.4} />
            <HudChip x={1220} y={880 - LEG_LEN * 0.98 - 260} f={t} label="NO AIR" icon="dot" />
          </g>
        </g>
        <rect width={1280} height={720} fill="url(#thumbVig)" />
        {/* a soft top shade so the type never fights the sun, then the type over it */}
        <rect width={1280} height={310} fill="#0E0C1E" opacity={0.26} />
        <g fontFamily={FONT.title} fontWeight={800} textAnchor="middle" style={{ paintOrder: 'stroke' }}>
          <text x={640} y={118} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={12} strokeLinejoin="round" letterSpacing={2}>
            WHAT IF YOU NEVER
          </text>
          <text x={640} y={238} fontSize={104} fill={GOLD} stroke={INK} strokeWidth={18} strokeLinejoin="round" letterSpacing={1}>
            NEEDED TO BREATHE?
          </text>
        </g>
      </svg>
    </div>
  );
};

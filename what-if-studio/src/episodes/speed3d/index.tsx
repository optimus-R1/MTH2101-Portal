import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { clamp, LookDef, ShotMap, ShotProps, Timeline, clockAt, fxAt, lookRuns, segAt } from '../../engine';
import { FONT } from '../../engine/fonts';
import timelineJson from './timeline.json';
import wordsRaw from './words.json';
import { S1, S1b, S1c, S2, S2b, S3, S3b, S4, S4b, S5, S5b, S6, S6b, S7, S7b, S8, S8b, S9, S9b, S10, S10b, S11, S11b, S12, S12b, S13, S13b, S13c, S14, S15, S16, S17, S18 } from './shots';

// "What if you became IShowSpeed for one day?" - the 2.5D cut. Same fictional day, staged as a diorama the camera
// flies through: every shot hands the engine a stack of planes in perspective (see stage.tsx), so the lens dollies
// and pans for real and the near planes blur against the far ones. This entry adds what the vertical cut needs on
// top: large high-contrast captions from the voice's own word timings, the replay look on the two inserts, and the
// end card with the question and the call to action. It is a 1080x1920 film, so it does not use the engine's 16:9
// Vertical wrapper or ShotFrame - it draws at the film's size directly.

const tl = timelineJson as unknown as Timeline;

const SHOTS: ShotMap = { S1, S1b, S1c, S2, S2b, S3, S3b, S4, S4b, S5, S5b, S6, S6b, S7, S7b, S8, S8b, S9, S9b, S10, S10b, S11, S11b, S12, S12b, S13, S13b, S13c, S14, S15, S16, S17, S18 };

/** The TTS hands closing quotes over as standalone `'` tokens; merge them onto the word before so no caption
 *  starts with a hanging apostrophe. */
const captions = (wordsRaw as { w: string; s: number; e: number; p?: string }[])
  .map((w) => ({ ...w }))
  .filter((w, i, all) => {
    if (w.w === "'") {
      const prev = all[i - 1];
      if (prev) prev.p = (prev.p ?? '') + "'";
      return false;
    }
    return true;
  });

// The replay: a warm push, a scanline sheet and a REC clock. Used on the juice taste-test and the miss.
const replay: LookDef = {
  grade: (lv) => `saturate(${1 + 0.34 * lv}) contrast(${1 + 0.16 * lv}) hue-rotate(${-9 * lv}deg)`,
  jitter: 1.4,
  Overlay: ({ f }) => (
    <g>
      {Array.from({ length: 52 }).map((_, i) => (
        <rect key={i} y={(i * 40 + f * 2.4) % 1920} width={1080} height={2.6} fill="#9BF2FF" opacity={0.1} />
      ))}
      <rect x={0} y={(f * 4) % 1920} width={1080} height={64} fill="#5BE8FF" opacity={0.06} />
      <text x={1034} y={194} textAnchor="end" fontFamily={FONT.ui} fontSize={24} fill="#9BF2FF" opacity={0.85} letterSpacing={3}>
        {`REC ${String(Math.floor(f / 30 / 60)).padStart(2, '0')}:${String(Math.floor(f / 30) % 60).padStart(2, '0')}`}
      </text>
      <circle cx={1000} cy={186} r={7} fill="#FF4D3D" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 4))} />
    </g>
  ),
};

// ------------------------------------------------------------------ captions (vertical, big, high contrast)

type Cue = { words: typeof captions; a: number; b: number };

const buildCues = (words: typeof captions): Cue[] => {
  const cues: Cue[] = [];
  let cur: typeof captions = [];
  const flush = () => {
    if (cur.length) cues.push({ words: cur, a: cur[0].s, b: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    const p = w.p ?? '';
    if (/[.?!]/.test(p) || cur.length >= 5 || (/[,]/.test(p) && cur.length >= 3)) flush();
  }
  flush();
  return cues;
};

const Captions: React.FC<{ words: typeof captions; fps: number }> = ({ words, fps }) => {
  const f = useCurrentFrame();
  const t = f / fps;
  const cues = React.useMemo(() => buildCues(words), [words]);
  const cue = cues.find((c) => t >= c.a - 0.12 && t <= c.b + 0.32);
  if (!cue) return null;
  const pop = clamp((t - (cue.a - 0.12)) / 0.12);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 74, display: 'flex', justifyContent: 'center', pointerEvents: 'none', opacity: pop, transform: `translateY(${(1 - pop) * 12}px)` }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: '0.3em',
          rowGap: 2,
          maxWidth: 900,
          padding: '16px 34px 18px',
          background: 'rgba(4, 5, 12, 0.62)',
          border: '2px solid rgba(255,255,255,0.10)',
          borderRadius: 18,
          fontFamily: FONT.title,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.14,
        }}
      >
        {cue.words.map((w, i) => {
          const spoken = t >= w.s;
          const now = spoken && t < w.e + 0.04;
          return (
            <span key={i} style={{ color: now ? '#FF5A4E' : '#FFFFFF', opacity: spoken ? 1 : 0.7, textShadow: '0 3px 10px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)' }}>
              {w.w}
              {w.p ?? ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ the end card

const EndCard: React.FC<{ f: number; from: number }> = ({ f, from }) => {
  const veil = clamp((f - from) / 16);
  if (veil <= 0) return null;
  const lines: [string, number, string][] = [
    ['STREAM ON OR NAP?', 96, '#FFFFFF'],
    ['TELL US IN THE COMMENTS', 52, '#FF5A4E'],
    ['A FICTIONAL DAY - ORIGINAL CARTOON', 26, 'rgba(246,239,227,0.66)'],
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(70% 55% at 50% 48%, rgba(4,5,12,0.78) 0%, rgba(4,5,12,0.94) 100%)', opacity: veil }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, opacity: veil, transform: `translateY(${(1 - veil) * 22 + Math.sin(f / 16) * 3}px)` }}>
        {lines.map(([l, size, color], i) => (
          <div
            key={i}
            style={{
              fontFamily: FONT.title,
              fontWeight: 800,
              fontSize: size,
              letterSpacing: i === 2 ? 4 : 1,
              color,
              textAlign: 'center',
              maxWidth: 940,
              lineHeight: 1.06,
              textShadow: '0 6px 26px rgba(0,0,0,0.7)',
              opacity: clamp((f - from - 8 - i * 12) / 9),
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ the film

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="s3dVig" cx="50%" cy="50%" r="72%">
          <stop offset="52%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.52} />
        </radialGradient>
        <filter id="s3dGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(f / 2) % 97} />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.055 0" />
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#s3dVig)" />
      <rect width={1080} height={1920} filter="url(#s3dGrain)" />
    </svg>
  </AbsoluteFill>
);

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const seg = segAt(tl, f);
  const Shot = SHOTS[seg.shot];
  const info = tl.shots.find((s) => s.id === seg.shot);
  const run = lookRuns(tl).find((r) => f >= r.a && f < r.b);
  const def = run ? (run.look === 'replay' ? replay : undefined) : undefined;
  const lv = run ? Math.min(clamp((f - run.a + 1) / 2), clamp((run.b - f) / 2)) : 0;
  const jitter = def?.jitter && lv > 0 ? Math.sin(f * 13.7) * def.jitter * lv : 0;
  const { flash, x, y } = fxAt(tl, f);
  const A = tl.audio;
  const props: ShotProps = { t: clockAt(seg, f), len: info?.len ?? seg.b - seg.a, f };
  return (
    <AbsoluteFill style={{ backgroundColor: '#05060E' }}>
      <AbsoluteFill style={{ transform: `translate(${x + jitter}px, ${y}px) scale(${x || y ? 1.015 : 1})`, filter: def?.grade && lv > 0 ? def.grade(lv) : undefined }}>
        {Shot ? <Shot {...props} /> : null}
      </AbsoluteFill>
      <Grain f={f} />
      {def?.Overlay && run ? (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: lv }}>
          <def.Overlay f={f} lv={lv} p={clamp((f - run.a) / (run.b - run.a))} n={run.n} />
        </svg>
      ) : null}
      {flash ? <AbsoluteFill style={{ backgroundColor: flash.color, opacity: flash.o }} /> : null}
      <Captions words={captions} fps={tl.fps} />
      <EndCard f={f} from={1930} />
      {A.voice ? <Audio src={staticFile(A.voice)} volume={A.voiceVol ?? 1} /> : null}
      {A.sfx ? <Audio src={staticFile(A.sfx)} volume={A.sfxVol ?? 1} /> : null}
      {A.music ? <Audio src={staticFile(A.music)} volume={A.musicVol ?? 1} /> : null}
    </AbsoluteFill>
  );
};

/** The storyboard: one frame per shot at its key frame. */
const Board: React.FC = () => {
  const f = useCurrentFrame();
  const info = tl.shots[Math.min(f, tl.shots.length - 1)];
  const Shot = SHOTS[info.id];
  return (
    <AbsoluteFill style={{ backgroundColor: '#05060E' }}>
      {Shot ? <Shot t={info.key} len={info.len} f={info.first + info.key} /> : null}
      <Grain f={info.key} />
    </AbsoluteFill>
  );
};

export const speed3D = {
  id: 'Speed3D',
  total: tl.total,
  shotCount: tl.shots.length,
  vertical: true,
  Main: Film,
  Board,
};

import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { clamp, lerp } from './anim';
import { FONT } from './fonts';
import { KitDefs } from './kit';
import { SetDefs } from './light';

// The episode engine. An episode is a set of shots plus a timeline (written by scripts/plan.py from the voice's word
// timings). Each shot is a pure function of its own clock t, so the edit can cut back to a shot, hold it, or play it
// backwards: a segment just says which stretch of the shot's clock it shows.

export type Seg = {
  shot: string; // shot id (S1, S2...)
  a: number; // first global frame
  b: number; // first frame after it
  t0: number; // the shot's clock at a
  t1: number; // the shot's clock at b (smaller than t0 when the segment plays backwards)
  look?: string; // a named power look (rewind, freeze...) the episode defines: grade + overlay while it runs
  line?: string; // the words spoken over it (for the storyboard)
};
export type ShotInfo = { id: string; size: string; key: number; len: number; first: number; line?: string; note?: string };
export type Fx = { f: number; kind: 'flash' | 'shake'; color?: string; o?: number; len?: number; amp?: number };
export type Timeline = {
  slug: string;
  title: string;
  fps: number;
  total: number;
  segments: Seg[];
  shots: ShotInfo[];
  fx: Fx[];
  audio: { voice?: string; sfx?: string; music?: string; voiceVol?: number; sfxVol?: number; musicVol?: number };
};

/** What every shot receives: its own clock t, how long its clock runs (len), and the global frame f. */
export type ShotProps = { t: number; len: number; f: number };
export type ShotMap = Record<string, React.FC<ShotProps>>;

/** A power look: a CSS grade on the picture and an overlay on top while segments with this look run. */
export type LookDef = {
  grade?: (lv: number) => string;
  jitter?: number; // sideways picture jitter in px at full strength
  Overlay?: React.FC<{ f: number; lv: number; p: number; n: number }>; // p: progress through this run, n: which run (0, 1, 2...)
};

export const segAt = (tl: Timeline, f: number) => tl.segments.find((s) => f >= s.a && f < s.b) ?? tl.segments[tl.segments.length - 1];
export const clockAt = (s: Seg, f: number) => (s.t1 - s.t0 === s.b - s.a ? s.t0 + (f - s.a) : lerp(s.t0, s.t1, (f - s.a) / (s.b - s.a)));

/** Runs of neighbouring segments sharing a look, so a look spanning two shots doesn't blink at the cut. */
export const lookRuns = (tl: Timeline) => {
  const runs: { look: string; a: number; b: number; n: number }[] = [];
  const count: Record<string, number> = {};
  for (const s of tl.segments) {
    if (!s.look) continue;
    const last = runs[runs.length - 1];
    if (last && last.look === s.look && last.b === s.a) last.b = s.b;
    else {
      runs.push({ look: s.look, a: s.a, b: s.b, n: count[s.look] ?? 0 });
      count[s.look] = (count[s.look] ?? 0) + 1;
    }
  }
  return runs;
};

export const fxAt = (tl: Timeline, f: number) => {
  let flash: { color: string; o: number } | null = null;
  let x = 0;
  let y = 0;
  for (const e of tl.fx) {
    if (e.kind === 'flash') {
      if (f === e.f) flash = { color: e.color ?? '#FFFFFF', o: e.o ?? 0.85 };
      else if (f === e.f + 1) flash = { color: e.color ?? '#FFFFFF', o: (e.o ?? 0.85) * 0.35 };
    } else if (e.kind === 'shake') {
      const len = e.len ?? 8;
      const amp = e.amp ?? 12;
      if (f >= e.f && f < e.f + len) {
        const k = amp * (1 - (f - e.f) / len);
        x += Math.sin(f * 2.9) * k;
        y += Math.cos(f * 3.7) * k * 0.7;
      }
    }
  }
  return { flash, x, y };
};

/** Vignette and a fine grain that changes on twos, to take the vector edge off (the genre's finish). */
const Grade: React.FC<{ f: number; grain: boolean; vignette: boolean }> = ({ f, grain, vignette }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    <defs>
      <radialGradient id="epVig" cx="50%" cy="50%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
      </radialGradient>
      <filter id="epGrain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 97} />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0" />
      </filter>
    </defs>
    {vignette ? <rect width="1920" height="1080" fill="url(#epVig)" /> : null}
    {grain ? <rect width="1920" height="1080" filter="url(#epGrain)" /> : null}
  </svg>
);

/** One shot drawn in the shared defs (filters, gradients), in a 1920 x 1080 world. */
export const ShotFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <KitDefs />
    <SetDefs />
    {children}
  </svg>
);

export type EndCardDef = { lines: string[]; from: number }; // from: the global frame the card rises in on
export type EpisodeProps = { timeline: Timeline; shots: ShotMap; looks?: Record<string, LookDef>; grain?: boolean; vignette?: boolean; bg?: string; captions?: CaptionWord[]; captionAccent?: string; captionMaxWidth?: number; endCard?: EndCardDef; endCardMaxWidth?: number };

// ------------------------------------------------------------------ captions

/** One word of the voice track, as words.json records it: the text, its start and end, and the punctuation after it. */
export type CaptionWord = { w: string; s: number; e: number; p?: string };

type Cue = { words: CaptionWord[]; a: number; b: number };

/** Group the words into caption cues: break at sentence ends, at commas past three words, and hard-cap at five words. */
const buildCues = (words: CaptionWord[]): Cue[] => {
  const cues: Cue[] = [];
  let cur: CaptionWord[] = [];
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

/** The captions: the voice's own words at the bottom, karaoke-style — the word being spoken lights up in the accent.
 *  `maxW` is the pill's width limit in px (the vertical cut passes ~600). */
const Captions: React.FC<{ words: CaptionWord[]; fps: number; accent: string; maxW: number }> = ({ words, fps, accent, maxW }) => {
  const f = useCurrentFrame();
  const t = f / fps;
  const cues = React.useMemo(() => buildCues(words), [words]);
  const cue = cues.find((c) => t >= c.a - 0.14 && t <= c.b + 0.35);
  if (!cue) return null;
  const pop = clamp((t - (cue.a - 0.14)) / 0.14); // fade/slide in over ~4 frames
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 44,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: pop,
        transform: `translateY(${(1 - pop) * 10}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: '0.3em',
          rowGap: 4,
          maxWidth: maxW,
          padding: '12px 30px 14px',
          background: 'rgba(8, 8, 16, 0.55)',
          borderRadius: 16,
          fontFamily: FONT.title,
          fontWeight: 800,
          fontSize: 46,
          lineHeight: 1.18,
        }}
      >
        {cue.words.map((w, i) => {
          const spoken = t >= w.s;
          const now = spoken && t < w.e + 0.04;
          return (
            <span
              key={i}
              style={{
                color: now ? accent : '#FFFFFF',
                opacity: spoken ? 1 : 0.72,
                textShadow: '0 2px 8px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.9)',
              }}
            >
              {w.w}
              {w.p ?? ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** The end card: a veil over the last shot and the call to action, big, rising in as the voice finishes. `maxW` is the
 *  widest a line may be, in px (the vertical cut passes ~600 so the card fits the narrow frame). */
const EndCard: React.FC<{ lines: string[]; from: number; f: number; accent: string; maxW: number }> = ({ lines, from, f, accent, maxW }) => {
  const veil = clamp((f - from) / 14);
  if (veil <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundColor: '#060610', opacity: 0.62 * veil }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          opacity: veil,
          transform: `translateY(${(1 - veil) * 18 + Math.sin(f / 14) * 3}px)`,
        }}
      >
        {lines.map((l, i) => {
          const size = Math.min(74, maxW / (0.58 * l.length));
          return (
          <div
            key={i}
            style={{
              fontFamily: FONT.title,
              fontWeight: 800,
              fontSize: size,
              letterSpacing: 1,
              color: i === 0 ? '#FFFFFF' : accent,
              textShadow: '0 4px 20px rgba(0,0,0,0.65)',
              opacity: clamp((f - from - 6 - i * 10) / 8),
            }}
          >
            {l}
          </div>
          );
        })}
      </div>
    </div>
  );
};

export const Episode: React.FC<EpisodeProps> = ({ timeline: tl, shots, looks = {}, grain = true, vignette = true, bg = '#0E0C1E', captions, captionAccent = '#FFD08A', captionMaxWidth = 1480, endCard, endCardMaxWidth = 1700 }) => {
  const f = useCurrentFrame();
  const seg = segAt(tl, f);
  const Shot = shots[seg.shot];
  const info = tl.shots.find((s) => s.id === seg.shot);
  const run = lookRuns(tl).find((r) => f >= r.a && f < r.b);
  const def = run ? looks[run.look] : undefined;
  const lv = run ? Math.min(clamp((f - run.a + 1) / 2), clamp((run.b - f) / 2)) : 0;
  const jitter = def?.jitter && lv > 0 ? Math.sin(f * 13.7) * def.jitter * lv : 0;
  const { flash, x, y } = fxAt(tl, f);
  const A = tl.audio;
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <AbsoluteFill style={{ transform: `translate(${x + jitter}px, ${y}px) scale(${x || y ? 1.02 : 1})`, filter: def?.grade && lv > 0 ? def.grade(lv) : undefined }}>
        <ShotFrame>{Shot ? <Shot t={clockAt(seg, f)} len={info?.len ?? seg.b - seg.a} f={f} /> : null}</ShotFrame>
      </AbsoluteFill>
      <Grade f={f} grain={grain} vignette={vignette} />
      {def?.Overlay && run ? (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, opacity: lv }}>
          <def.Overlay f={f} lv={lv} p={clamp((f - run.a) / (run.b - run.a))} n={run.n} />
        </svg>
      ) : null}
      {flash ? <AbsoluteFill style={{ backgroundColor: flash.color, opacity: flash.o }} /> : null}
      {captions && captions.length ? <Captions words={captions} fps={tl.fps} accent={captionAccent} maxW={captionMaxWidth} /> : null}
      {endCard ? <EndCard lines={endCard.lines} from={endCard.from} f={f} accent={captionAccent} maxW={endCardMaxWidth} /> : null}
      {A.voice ? <Audio src={staticFile(A.voice)} volume={A.voiceVol ?? 1} /> : null}
      {A.sfx ? <Audio src={staticFile(A.sfx)} volume={A.sfxVol ?? 1} /> : null}
      {A.music ? <Audio src={staticFile(A.music)} volume={A.musicVol ?? 1} /> : null}
    </AbsoluteFill>
  );
};

/** The storyboard: frame i is shot i at its key frame, no audio, no look. Render it with scripts/stills.mjs. */
export const Board: React.FC<{ timeline: Timeline; shots: ShotMap; grain?: boolean; vignette?: boolean; bg?: string }> = ({ timeline: tl, shots, grain = true, vignette = true, bg = '#0E0C1E' }) => {
  const f = useCurrentFrame();
  const info = tl.shots[Math.min(f, tl.shots.length - 1)];
  const Shot = shots[info.id];
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <ShotFrame>{Shot ? <Shot t={info.key} len={info.len} f={info.first + info.key} /> : null}</ShotFrame>
      <Grade f={info.key} grain={grain} vignette={vignette} />
    </AbsoluteFill>
  );
};

/** The 9:16 Shorts frame: the film as a sharp 16:9 card on a dark vertical gradient, phone-first. The audio and the
 * captions come from the film itself, so the vertical cut is always in sync with the horizontal one. */
const ShortsFrame: React.FC<{ p: EpisodeProps }> = ({ p }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(130% 55% at 50% 0%, #201D40 0%, rgba(32,29,64,0) 60%), radial-gradient(130% 55% at 50% 100%, #0B0918 0%, rgba(11,9,24,0) 60%), ${p.bg ?? '#0E0C1E'}`,
    }}
  >
    <div style={{ position: 'absolute', top: 588, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 1080, height: 607.5, overflow: 'hidden', borderRadius: 20, boxShadow: '0 18px 64px rgba(0,0,0,0.55)' }}>
        <div style={{ width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: 'top left' }}>
          <Episode {...p} />
        </div>
      </div>
    </div>
  </AbsoluteFill>
);

/** The vertical frame: the 16:9 film centre-cropped to a full-bleed 1080x1920. The film's shots are composed for it
 *  (action kept inside the world's middle column, cameras zoomed to the vertical field), so nothing important is cut.
 *  Audio and captions come from the film itself, so the vertical cut stays in sync. */
export const Vertical: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = '#0E0C1E' }) => (
  <div style={{ width: 1080, height: 1920, overflow: 'hidden', position: 'relative', backgroundColor: bg }}>
    <div style={{ position: 'absolute', width: 1920, height: 1080, left: '50%', top: '50%', margin: '-540px 0 0 -960px', transform: 'scale(1.77778)', transformOrigin: 'center' }}>
      {children}
    </div>
  </div>
);

/** Bundle an episode for the registry: the main composition and its storyboard. `shorts: true` adds a 1080x1920 cut,
 * `Thumb` a 1280x720 YouTube thumbnail composition, `vertical: true` makes the main composition a full-bleed 1080x1920
 * (then pass `captionMaxWidth: 600` so the captions fit the narrow frame). */
export const defineEpisode = (id: string, p: EpisodeProps & { shorts?: boolean; Thumb?: React.FC; vertical?: boolean }) => {
  const { shorts, Thumb, vertical, ...ep } = p;
  return {
    id,
    total: p.timeline.total,
    shotCount: p.timeline.shots.length,
    vertical: !!vertical,
    width: vertical ? 1080 : undefined,
    height: vertical ? 1920 : undefined,
    Main: () => (vertical ? <Vertical><Episode {...ep} /></Vertical> : <Episode {...ep} />),
    Board: () => <Board timeline={p.timeline} shots={p.shots} grain={p.grain} vignette={p.vignette} bg={p.bg} />,
    ...(shorts ? { Shorts: () => <ShortsFrame p={ep} /> } : {}),
    ...(Thumb ? { Thumb } : {}),
  };
};
export type EpisodeDef = ReturnType<typeof defineEpisode>;

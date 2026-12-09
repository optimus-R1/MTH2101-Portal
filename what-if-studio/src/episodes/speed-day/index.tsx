import React from 'react';
import { defineEpisode, Timeline, LookDef } from '../../engine';
import { FONT } from '../../engine/fonts';
import timeline from './timeline.json';
import wordsRaw from './words.json';
import {
  S1, S1b, S2, S3, S3b, S4, S4b, S5, S6, S7, S8, S9, S9b, S10, S11, S12, S13, S14, S15,
  S16, S17, S18, S18b, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28,
} from './shots';

// "What if you became IShowSpeed for one day?" - the Barely Makes Sense cut: one fictional, escalating livestream
// day as a full-bleed vertical episode. Captions are the voice's own word timings capped to 600 px; the `replay`
// look grades the two replay inserts (the juice taste-test and the dramatic miss) with a warm push and scanlines;
// the end card rises over the sleeping bedroom at 64.3 s with the fictional-day note as its third line.
// Captions are the voice's own word timings. The TTS hands the closing quotes over as standalone `'` tokens; they
// merge back onto the word before them so the caption reads `'good morning.'` instead of an orphan `'` on the next cue.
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

const replay: LookDef = {
  grade: (lv) => `saturate(${1 + 0.32 * lv}) contrast(${1 + 0.14 * lv}) hue-rotate(${-8 * lv}deg)`,
  jitter: 1.2,
  Overlay: ({ f }) => (
    <g>
      {Array.from({ length: 26 }).map((_, i) => (
        <rect key={i} y={(i * 42 + f * 2.2) % 1080} width={1920} height={2} fill="#9BF2FF" opacity={0.1} />
      ))}
      <rect x={0} y={(f * 3) % 1080} width={1920} height={54} fill="#5BE8FF" opacity={0.05} />
      <text x={1210} y={96} fontFamily={FONT.ui} fontSize={26} fill="#9BF2FF" opacity={0.85} letterSpacing={3}>
        {`REC ${String(Math.floor(f / 30 / 60)).padStart(2, '0')}:${String(Math.floor(f / 30) % 60).padStart(2, '0')}`}
      </text>
      <circle cx={1180} cy={88} r={7} fill="#FF4D3D" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 4))} />
    </g>
  ),
};

export const speedDay = defineEpisode('SpeedDay', {
  timeline: timeline as Timeline,
  shots: {
    S1, S1b, S2, S3, S3b, S4, S4b, S5, S6, S7, S8, S9, S9b, S10, S11, S12, S13, S14, S15,
    S16, S17, S18, S18b, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28,
  },
  captions,
  captionAccent: '#FF5A4E',
  captionMaxWidth: 600,
  endCard: {
    lines: ['STREAM ON OR NAP?', 'TELL US IN THE COMMENTS', 'FICTIONAL DAY - ORIGINAL CARTOON'],
    from: 1930,
  },
  endCardMaxWidth: 420,
  looks: { replay },
  vertical: true,
});

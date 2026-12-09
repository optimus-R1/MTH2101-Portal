import React from 'react';
import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import wordsRaw from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 } from './shots';

// "Every raindrop in your city just picked you." - a full-bleed vertical episode (1080x1920): the engine's Vertical
// frame centre-crops the film's middle column, and every shot in shots.tsx is composed to live inside it. Captions
// are the voice's own word timings, capped to 600 px so the pill fits the narrow frame; the narration's numbers
// (1,000,000, 278, 6 M, 2.5 MILLION NEWTONS) are staged as big type in the scenes themselves. The end card rises in
// over the waterfall once the last caption clears.
const captions = wordsRaw as { w: string; s: number; e: number; p?: string }[];
export const rainTarget = defineEpisode('RainTarget', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 },
  captions,
  captionMaxWidth: 600,
  endCard: { lines: ['WHAT WOULD YOU DO?', 'COMMENT BELOW'], from: 1408 },
  endCardMaxWidth: 420,
  vertical: true,
});

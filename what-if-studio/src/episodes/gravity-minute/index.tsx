import React from 'react';
import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import wordsRaw from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 } from './shots';

// The 60-second cut of "What if gravity halved every minute?" - a full-bleed vertical episode (1080x1920): the engine's
// Vertical frame centre-crops the film's middle column, and every shot in shots.tsx is composed to live inside it.
// Captions are the voice's own word timings, capped to 600 px so the pill fits the narrow frame; the numbers the
// narration calls out (70 -> 35 KG, 1/32, ~16 m) are emphasized in the scenes themselves as big numerals on the scale
// display, the halving chain and the facade ruler. The end card rises in after the last caption clears.
const captions = wordsRaw as { w: string; s: number; e: number; p?: string }[];
export const gravityMinute = defineEpisode('GravityMinute', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 },
  captions,
  captionMaxWidth: 600,
  endCard: { lines: ['COMMENT BELOW', 'FOLLOW FOR MORE'], from: 1548 },
  endCardMaxWidth: 460,
  vertical: true,
});

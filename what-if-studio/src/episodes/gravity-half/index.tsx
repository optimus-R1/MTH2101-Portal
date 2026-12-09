import React from 'react';
import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import wordsRaw from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11 } from './shots';

// A full-bleed vertical episode (1080x1920): the engine's Vertical frame centre-crops the film's middle column, and
// every shot in shots.tsx is composed to live inside it. Captions are the voice's own word timings, capped to 600 px so
// the pill fits the narrow frame; the end card rises in after the last caption clears. The power's look lives in the
// shots: Pip's eyes glint cyan and the GRAVITY chip ticks down (0.5 G, then 0.001 G), while dust, fur and water drift
// upward around him.
const captions = wordsRaw as { w: string; s: number; e: number; p?: string }[];
export const halfGravity = defineEpisode('HalfGravity', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11 },
  captions,
  captionMaxWidth: 600,
  endCard: { lines: ['COMMENT BELOW', 'FOLLOW FOR MORE'], from: 702 },
  endCardMaxWidth: 460,
  vertical: true,
});

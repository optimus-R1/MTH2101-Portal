import React from 'react';
import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import wordsRaw from './words.json';
import { NoBreathThumb } from './thumb';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19 } from './shots';

// The power's look lives in the shots themselves: Pip's eyes glint cyan (pose.glint) and the NO AIR chip pops beside
// him at the end of every demo, while the water, the smoke and the stars stand still around him. No engine grade: each
// scene lights itself — the pool's surface, the pan fire's red, Earth-shine and sun. Captions are the voice's own word
// timings (words.json, from voice.py), so the lit word is always the word being heard. The end card rises in after the
// last caption clears (frame 1744), over the burning sky, and holds through the extended tail.
const captions = wordsRaw as { w: string; s: number; e: number; p?: string }[];
export const noBreath = defineEpisode('NoBreath', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19 },
  captions,
  endCard: { lines: ['COMMENT WHAT YOU THINK', 'FOLLOW FOR MORE'], from: 1744 },
  shorts: true,
  Thumb: NoBreathThumb,
});

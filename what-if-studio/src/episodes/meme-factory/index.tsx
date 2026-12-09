import React from 'react';
import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import wordsRaw from './words.json';
import {
  S1, S2, S3, S4, S5, S5b, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17,
  S18, S18b, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31,
} from './shots';

// "AI built the boom. Then AI made the memes." - the Barely Makes Sense cut: the Jensen Huang tech roller
// coaster (origin, boom, the meme wave, the resignation, and the playful what-next choice) as a full-bleed
// vertical episode. Captions are the voice's own word timings capped to 600 px; the end card rises over the
// last shot once the voice hands over, with the fictionalized-explainer note as its third line.
const captions = wordsRaw as { w: string; s: number; e: number; p?: string }[];
export const memeFactory = defineEpisode('MemeFactory', {
  timeline: timeline as Timeline,
  shots: {
    S1, S2, S3, S4, S5, S5b, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17,
    S18, S18b, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31,
  },
  captions,
  captionMaxWidth: 600,
  endCard: {
    lines: ['WHAT WOULD YOU DO?', 'TELL US IN THE COMMENTS', 'FICTIONALIZED EXPLAINER · PUBLIC REPORTING'],
    from: 2100,
  },
  endCardMaxWidth: 420,
  vertical: true,
});

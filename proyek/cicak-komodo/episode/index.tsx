import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 } from './shots';

// "Cicak sebesar komodo" (9:16). Plain subtitles, one line of up to 29 characters at 50 px, centred at 71.5% of the
// height: the longest line stays clear of the right 14% and the bottom 25% (the platform buttons and caption).
export const cicakKomodo = defineEpisode('CicakKomodo', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 },
  format: '9x16',
  bg: '#07060A',
  captions: { words, maxChars: 29, size: 50, y: 0.715, tail: 0.45 },
});

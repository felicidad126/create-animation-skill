import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 } from './shots';

// "Cicak sebesar komodo" (9:16). Plain subtitles at 74% of the height, one line of up to 29 characters.
export const cicakKomodo = defineEpisode('CicakKomodo', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 },
  format: '9x16',
  bg: '#07060A',
  captions: { words, maxChars: 29 },
});

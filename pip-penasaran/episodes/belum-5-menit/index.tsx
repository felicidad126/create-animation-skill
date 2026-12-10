import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11 } from './shots';

// "Benarkah belum 5 menit itu aman?" (PIP Penasaran ep 2). Lab mode lives inside the shots (LabDark), so no look here.
export const belum5Menit = defineEpisode('Belum5Menit', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11 },
  format: '9x16',
  captions: { words, maxChars: 28, y: 0.71, x: 0.45, size: 58, holdLast: true },
});

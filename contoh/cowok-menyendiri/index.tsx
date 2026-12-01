import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33 } from './shots';

// "Kenapa cowok suka menyendiri?" 9:16, plain subtitles from words.json (estimated until the narration is recorded:
// then run voice_local.py with the recording and plan.py again).
export const cowokMenyendiri = defineEpisode('CowokMenyendiri', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33 },
  format: '9x16',
  captions: { words, maxChars: 22 },
});

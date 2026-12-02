import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16 } from './shots';

// Cicak sebesar komodo (v2), 9:16. The headline (upper third) is drawn inside each shot from hud.tsx; the plain
// subtitles come from words.json.
export const cicakKomodo = defineEpisode('CicakKomodo', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16 },
  format: '9x16',
  captions: { words, y: 0.715 },
});

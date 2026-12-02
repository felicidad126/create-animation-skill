import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 } from './shots';

// "Jangan telepon": a wordless 9:16 film to "Merry Christmas, Please Don't Call". No narration, so no captions;
// the song itself is added in the app (Reels / TikTok music library), not in this file.
export const janganTelepon = defineEpisode('JanganTelepon', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 },
  format: '9x16',
});

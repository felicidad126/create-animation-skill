import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9 } from './shots';

// Add each new shot to the map. A power or mood look (grade + overlay while it runs) goes in `looks`, see
// episodes/rewind/index.tsx. The format sets the frame: 16x9, 9x16, 1x1 or 4x5. Captions are plain subtitles from
// words.json (voice.py / voice_local.py write it); delete the line for a film without them.
export const freezeTime = defineEpisode('FreezeTime', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9 },
  format: '9x16',
  captions: { words, maxChars: 30 },
});

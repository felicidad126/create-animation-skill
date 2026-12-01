import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import { STUDIO } from '../studio.config';

// Three faces: a heavy display face for the title card, a mono for on-screen readouts (timers, labels, chips),
// and a handwriting face for chalk and notes. All three ship in public/fonts/ (SIL Open Font License, see the
// OFL-*.txt files there), so renders work offline and never wait on a font CDN. Latin subset: covers English,
// Indonesian and most Western European text. For other scripts, add a face to public/fonts/ and load it here.
// A brand title face from studio.config.ts (titleFont) loads from public/ the same way.

const FACES: { family: string; file: string; weight: string }[] = [
  { family: 'Bricolage Grotesque', file: 'fonts/BricolageGrotesque-latin.woff2', weight: '600 800' },
  { family: 'Fragment Mono', file: 'fonts/FragmentMono-Regular-latin.woff2', weight: '400' },
  { family: 'Kalam', file: 'fonts/Kalam-Regular-latin.woff2', weight: '400' },
  { family: 'Kalam', file: 'fonts/Kalam-Bold-latin.woff2', weight: '700' },
];
for (const f of FACES) loadFont({ family: f.family, url: staticFile(f.file), weight: f.weight });
if (STUDIO.titleFont) loadFont({ family: STUDIO.titleFont.family, url: staticFile(STUDIO.titleFont.file), weight: STUDIO.titleFont.weight });

export const FONT = {
  title: STUDIO.titleFont ? STUDIO.titleFont.family : 'Bricolage Grotesque',
  ui: 'Fragment Mono',
  hand: 'Kalam',
};

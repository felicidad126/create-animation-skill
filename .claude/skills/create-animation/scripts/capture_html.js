// node capture_html.js <page.html> <out.mp4> [fps=30] [seconds=3] [width=1080] [height=1920]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const { once } = require('events');
const path = require('path');

(async () => {
  const [page_, out, fpsA = '30', secA = '3', wA = '1080', hA = '1920'] = process.argv.slice(2);
  const fps = Number(fpsA), seconds = Number(secA), W = Number(wA), H = Number(hA);
  const frames = Math.round(fps * seconds);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(page_));
  await page.evaluate(() => document.fonts.ready);
  if (!(await page.evaluate(() => typeof window.__renderAt === 'function'))) throw new Error('page has no window.__renderAt(t)');

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.__renderAt(t), i / fps);   // awaits a returned promise too
    const png = await page.screenshot({ type: 'png' });           // a fresh paint of exactly this state
    if (!ff.stdin.write(png)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  const [code] = await once(ff, 'close');
  await browser.close();
  if (code !== 0) throw new Error('ffmpeg exited ' + code);
  console.log(`wrote ${out}: ${frames} frames at ${fps} fps`);
})().catch((e) => { console.error(e); process.exit(1); });

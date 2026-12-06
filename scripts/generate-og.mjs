// Builds public/og.png from the thermal poster and the same type faces as the site.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const display = await fs.readFile(
  path.join(root, 'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'),
);
const text = await fs.readFile(
  path.join(root, 'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2'),
);
const poster = await fs.readFile(path.join(root, 'public/media/thermal-poster.jpg'));
const dataUri = (buffer, type) => `data:${type};base64,${buffer.toString('base64')}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face {
  font-family: 'Bricolage';
  src: url('${dataUri(display, 'font/woff2')}') format('woff2');
  font-weight: 200 800;
}
@font-face {
  font-family: 'Instrument';
  src: url('${dataUri(text, 'font/woff2')}') format('woff2');
  font-weight: 400 700;
}
* { box-sizing: border-box; }
html, body { margin: 0; width: 1200px; height: 630px; }
body {
  position: relative;
  overflow: hidden;
  background: #0B0C0A;
  color: #EDE7DA;
  font-family: 'Instrument', sans-serif;
}
.thermal {
  position: absolute;
  inset: 0 0 0 42%;
  background-image: url('${dataUri(poster, 'image/jpeg')}');
  background-size: cover;
  background-position: center;
  opacity: 0.55;
  mix-blend-mode: screen;
  mask-image: linear-gradient(to right, transparent, #000 42%, #000 100%);
}
.grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(237,231,218,0.08) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(237,231,218,0.08) 1px, transparent 1px);
  background-size: 80px 80px;
  mask-image: linear-gradient(to bottom, #000, transparent 90%);
}
.top, .bottom {
  position: absolute;
  left: 64px;
  right: 64px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Bricolage', sans-serif;
  font-size: 15px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.top { top: 44px; padding-bottom: 18px; border-bottom: 1px solid rgba(237,231,218,0.24); }
.bottom { bottom: 40px; padding-top: 18px; border-top: 1px solid rgba(237,231,218,0.24); color: rgba(237,231,218,0.64); }
.mark {
  display: grid; place-items: center; width: 42px; height: 42px;
  border: 1px solid #EDE7DA; font-size: 12px; letter-spacing: 0;
}
.top-right { color: #F0562B; }
.name {
  position: absolute;
  left: 58px;
  top: 164px;
  font-family: 'Bricolage', sans-serif;
  font-size: 186px;
  line-height: 0.78;
  font-weight: 500;
  letter-spacing: -0.07em;
  text-transform: uppercase;
}
.name span:last-child { display: block; margin-left: 130px; }
.role {
  position: absolute;
  left: 66px;
  bottom: 120px;
  max-width: 500px;
  font-size: 24px;
  line-height: 1.25;
  letter-spacing: -0.015em;
}
.role strong { display: block; margin-bottom: 10px; color: #F0562B; font-family: 'Bricolage', sans-serif; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; }
.accent { color: #F0562B; }
</style>
</head>
<body>
  <div class="thermal"></div>
  <div class="grid"></div>
  <div class="top"><span class="mark">BK</span><span>Field survey / portfolio</span><span class="top-right">00 / Signal</span></div>
  <div class="name"><span>Barath</span><span>Kumar</span></div>
  <div class="role"><strong>Second-year B.Tech / AI and ML</strong>Small systems where the data has a job to do.</div>
  <div class="bottom"><span>Fire risk / retrieval / queue software</span><span>2026</span></div>
</body>
</html>`);
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(root, 'public/og.png') });
await browser.close();
console.log('public/og.png written');

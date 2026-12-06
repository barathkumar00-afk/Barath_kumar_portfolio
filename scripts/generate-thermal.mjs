// Generates the thermal film and poster used by the hero and project field.
// Run with: node scripts/generate-thermal.mjs
// Requires ffmpeg on PATH for the MP4 transcode.
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'public', 'media');
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

await page.setContent(`<!doctype html>
<html>
<body style="margin:0;background:#0B0C0A">
<canvas id="thermal" width="1280" height="720"></canvas>
<script>
const canvas = document.getElementById('thermal');
const ctx = canvas.getContext('2d');
const field = document.createElement('canvas');
field.width = 320;
field.height = 180;
const fieldCtx = field.getContext('2d');
const image = fieldCtx.createImageData(field.width, field.height);
const data = image.data;
const duration = 8;

function hash(x, y) {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
}
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a * (1 - ux) * (1 - uy) + b * ux * (1 - uy) + c * (1 - ux) * uy + d * ux * uy;
}
function fbm(x, y) {
  let value = 0, amp = 0.56;
  for (let i = 0; i < 3; i++) {
    value += noise(x, y) * amp;
    x = x * 2.04 + 9.3;
    y = y * 2.04 + 4.7;
    amp *= 0.5;
  }
  return value;
}
function mix(a, b, t) {
  return a + (b - a) * t;
}

const sources = [
  { x: 0.26, y: 0.58, r: 0.17, amp: 1.0, phase: 0.3, drift: 0.12 },
  { x: 0.6, y: 0.36, r: 0.22, amp: 0.88, phase: 2.1, drift: 0.1 },
  { x: 0.78, y: 0.7, r: 0.14, amp: 0.7, phase: 4.4, drift: 0.16 },
  { x: 0.42, y: 0.22, r: 0.11, amp: 0.5, phase: 1.2, drift: 0.08 },
  { x: 0.88, y: 0.18, r: 0.1, amp: 0.45, phase: 3.6, drift: 0.12 },
  { x: 0.12, y: 0.2, r: 0.12, amp: 0.4, phase: 5.2, drift: 0.09 }
];

function render(time) {
  const angle = (time / duration) * Math.PI * 2;
  for (let py = 0; py < field.height; py++) {
    const ny = py / field.height;
    for (let px = 0; px < field.width; px++) {
      const nx = px / field.width;
      let heat = fbm(nx * 2.7 + Math.cos(angle) * 0.08, ny * 2.7 + Math.sin(angle) * 0.08) * 0.34 - 0.04;
      for (let s = 0; s < sources.length; s++) {
        const source = sources[s];
        const sx = source.x + Math.sin(angle + source.phase) * source.drift;
        const sy = source.y + Math.cos(angle * 0.9 + source.phase) * source.drift * 0.72;
        const dx = nx - sx, dy = (ny - sy) * 0.72;
        const d2 = dx * dx + dy * dy;
        heat += source.amp * Math.exp(-d2 / (2 * source.r * source.r)) * (0.76 + Math.sin(angle * 2 + source.phase) * 0.12);
      }
      heat = Math.max(0, Math.min(1, heat * 0.84));
      const band = Math.abs(heat * 9 - Math.round(heat * 9));
      const contour = band < 0.075 && heat > 0.14 ? 0.16 : 0;
      const scanY = ((time / duration) * 1.25) % 1.15 - 0.06;
      const scan = Math.max(0, 1 - Math.abs(ny - scanY) / 0.075);
      let r, g, b;
      if (heat < 0.2) {
        const t = heat / 0.2;
        r = mix(11, 34, t); g = mix(12, 17, t); b = mix(10, 12, t);
      } else if (heat < 0.62) {
        const t = (heat - 0.2) / 0.42;
        r = mix(34, 240, t); g = mix(17, 86, t); b = mix(12, 43, t);
      } else {
        const t = (heat - 0.62) / 0.38;
        r = mix(240, 255, t); g = mix(86, 206, t); b = mix(43, 162, t);
      }
      const grain = (hash(px + time * 7.1, py - time * 3.7) - 0.5) * 10;
      const accent = contour + scan * 0.4;
      r = Math.min(255, Math.max(0, r + grain + accent * 80));
      g = Math.min(255, Math.max(0, g + grain + accent * 26));
      b = Math.min(255, Math.max(0, b + grain + accent * 8));
      const i = (py * field.width + px) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  fieldCtx.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(field, 0, 0, canvas.width, canvas.height);

  const scanY = (((time / duration) * 1.25) % 1.15 - 0.06) * canvas.height;
  const glow = ctx.createLinearGradient(0, scanY - 80, 0, scanY + 80);
  glow.addColorStop(0, 'rgba(240,86,43,0)');
  glow.addColorStop(0.5, 'rgba(240,86,43,0.2)');
  glow.addColorStop(1, 'rgba(240,86,43,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, scanY - 80, canvas.width, 160);
  ctx.fillStyle = 'rgba(240,86,43,0.55)';
  ctx.fillRect(0, scanY, canvas.width, 1);

  ctx.strokeStyle = 'rgba(237,231,218,0.12)';
  ctx.lineWidth = 1;
  for (let x = 80; x < canvas.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 80; y < canvas.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  const vignette = ctx.createRadialGradient(640, 360, 160, 640, 360, 760);
  vignette.addColorStop(0, 'rgba(11,12,10,0)');
  vignette.addColorStop(1, 'rgba(11,12,10,0.82)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

window.__renderAt = (time) => render(time);
window.__record = async () => {
  const stream = canvas.captureStream(30);
  let mime = 'video/webm;codecs=vp9';
  if (!MediaRecorder.isTypeSupported(mime)) mime = 'video/webm;codecs=vp8';
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1100000 });
  const chunks = [];
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
  const done = new Promise((resolve) => { recorder.onstop = resolve; });
  const start = performance.now();
  render(0);
  recorder.start(250);
  await new Promise((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= duration) {
        render(duration - 0.001);
        resolve();
        return;
      }
      render(elapsed);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  recorder.stop();
  await done;
  const blob = new Blob(chunks, { type: mime.split(';')[0] });
  const buffer = await blob.arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const step = 32768;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
};
window.__poster = () => {
  render(2.4);
  return canvas.toDataURL('image/jpeg', 0.88).split(',')[1];
};
</script>
</body>
</html>`);

await page.waitForTimeout(300);
const posterBase64 = await page.evaluate(() => window.__poster());
await fs.writeFile(path.join(outDir, 'thermal-poster.jpg'), Buffer.from(posterBase64, 'base64'));

const webmBase64 = await page.evaluate(() => window.__record());
await fs.writeFile(path.join(outDir, 'thermal.webm'), Buffer.from(webmBase64, 'base64'));

await browser.close();

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const source = path.join(outDir, 'thermal.webm');
const target = path.join(outDir, 'thermal.mp4');
const result = spawnSync(
  ffmpeg,
  ['-y', '-i', source, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', target],
  { encoding: 'utf8' },
);

if (result.status !== 0) {
  console.error(result.stderr);
  process.exit(result.status ?? 1);
}

const files = await Promise.all(
  ['thermal.webm', 'thermal.mp4', 'thermal-poster.jpg'].map(async (name) => {
    const stat = await fs.stat(path.join(outDir, name));
    return `${name}: ${(stat.size / 1024 / 1024).toFixed(2)} MB`;
  }),
);
console.log(files.join('\n'));

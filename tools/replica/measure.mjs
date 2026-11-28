// Measure the built ink assets: alpha bounds and head metrics, in the frame space regions.json uses.
//   node tools/replica/measure.mjs [dir]
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const dir = path.resolve(ROOT, process.argv[2] ?? 'assets/character-kimi');

const out = {};
for (const name of ['f_bust', 'f_profile', 'f_reach', 'f_eye', 'boy_bust', 'man_bust', 'cat_bust', 'cat_paws']) {
  const f = path.join(dir, name + '.png');
  if (!fs.existsSync(f)) continue;
  const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let i = 0; i < W * H; i++) {
    if (data[i * 4 + 3] <= 128) continue;
    const x = i % W, y = (i - x) / W;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  // widest row in the top 4..16 % of the figure = head (or shoulders, for a bust) width
  const figH = maxY - minY + 1;
  let best = { w: 0, y: 0, x0: 0, x1: 0 };
  for (let fr = 0.04; fr <= 0.16; fr += 0.01) {
    const y = Math.round(minY + figH * fr);
    let x0 = -1, x1 = -1;
    for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 128) { if (x0 < 0) x0 = x; x1 = x; }
    if (x0 < 0) continue;
    if (x1 - x0 + 1 > best.w) best = { w: x1 - x0 + 1, y, x0, x1 };
  }
  out[name] = {
    size: [W, H], figure: [minX, minY, maxX - minX + 1, maxY - minY + 1],
    headTop: minY, headWidth: best.w, headCenterX: Math.round((best.x0 + best.x1) / 2), headBandY: best.y,
  };
  console.log(`${name.padEnd(10)} ${W}x${H}  figure ${JSON.stringify(out[name].figure).padEnd(24)} headTop ${minY}  headWidth ${best.w}  headCX ${out[name].headCenterX}  (band y ${best.y})`);
}
fs.writeFileSync(path.join(dir, 'measured.json'), JSON.stringify(out, null, 2));

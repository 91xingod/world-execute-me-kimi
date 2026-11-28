// Contact sheet of the ink plates, on a paper-coloured ground, one cell per asset with its name.
//   node tools/replica/sheet.mjs <out.png> <cell height> <file1> [file2 ...]
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');
import path from 'node:path';

const [outFile, cellArg, ...files] = process.argv.slice(2);
const CH = +cellArg || 420;
const PAD = 10;
const tiles = [];
for (const f of files) {
  const { width, height } = await sharp(f).metadata();
  const w = Math.round((CH * width) / height);
  const buf = await sharp(f).resize(w, CH, { fit: 'fill' }).png().toBuffer();
  tiles.push({ f, w, buf });
}
const cols = Math.min(4, tiles.length), rows = Math.ceil(tiles.length / cols);
const colW = Math.max(...tiles.map((t) => t.w)) + PAD;
const W = cols * colW + PAD, H = rows * (CH + 30 + PAD) + PAD;
const comps = [];
tiles.forEach((t, i) => {
  const cx = PAD + (i % cols) * colW, cy = PAD + Math.floor(i / cols) * (CH + 30 + PAD);
  comps.push({ input: t.buf, left: cx, top: cy });
  const label = path.basename(t.f, '.png');
  comps.push({
    input: Buffer.from(`<svg width="${t.w}" height="30" xmlns="http://www.w3.org/2000/svg"><text x="0" y="21" font-family="Consolas,monospace" font-size="18" fill="#111">${label}</text></svg>`),
    left: cx, top: cy + CH + 2,
  });
});
await sharp({ create: { width: W, height: H, channels: 4, background: '#F4F0E6' } })
  .composite(comps).png().toFile(outFile);
console.log(JSON.stringify({ outFile, W, H, tiles: tiles.length }));

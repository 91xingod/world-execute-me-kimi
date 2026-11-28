// Draw regions.json back onto the assets it describes: every box, circle and point with its key,
// so a measured coordinate can be checked by eye instead of trusted.
//   node tools/replica/check-regions.mjs [dir] [only-name]
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const dir = path.resolve(ROOT, process.argv[2] ?? 'assets/character-kimi');
const only = process.argv[3] ?? null;
const reg = JSON.parse(fs.readFileSync(path.join(dir, 'regions.json'), 'utf8'));

for (const [name, R] of Object.entries(reg)) {
  if (name.startsWith('_') || !R?.size) continue;
  if (only && name !== only) continue;
  const file = path.join(dir, name + '.png');
  if (!fs.existsSync(file)) continue;
  const [W, H] = R.size;
  const items = [];
  const walk = (obj, prefix) => {
    for (const [k, v] of Object.entries(obj)) {
      if (['size', 'crops', 'source', 'notes', '_doc'].includes(k)) continue;
      const key = prefix ? `${prefix}.${k}` : k;
      if (Array.isArray(v) && typeof v[0] === 'number') {
        if (v.length === 4) items.push({ key, kind: 'box', v });
        else if (v.length === 3) items.push({ key, kind: 'circle', v });
        else if (v.length === 2) items.push({ key, kind: 'point', v });
      } else if (Array.isArray(v)) v.forEach((vv, i) => { if (Array.isArray(vv) && typeof vv[0] === 'number') items.push({ key: `${key}.${i}`, kind: vv.length === 2 ? 'point' : vv.length === 3 ? 'circle' : 'box', v: vv }); });
      else if (v && typeof v === 'object') walk(v, key);
    }
  };
  walk(R, '');
  let svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
  for (const it of items) {
    const col = it.kind === 'point' ? '#ff3355' : it.kind === 'circle' ? '#ffaa00' : '#00e0a0';
    if (it.kind === 'box') {
      svg += `<rect x="${it.v[0]}" y="${it.v[1]}" width="${it.v[2]}" height="${it.v[3]}" fill="none" stroke="${col}" stroke-width="3"/>`;
      svg += `<text x="${it.v[0] + 4}" y="${it.v[1] + 22}" font-family="Consolas" font-size="22" fill="${col}" stroke="#000" stroke-width="3" paint-order="stroke">${it.key}</text>`;
    } else if (it.kind === 'circle') {
      svg += `<circle cx="${it.v[0]}" cy="${it.v[1]}" r="${it.v[2]}" fill="none" stroke="${col}" stroke-width="3"/>`;
      svg += `<text x="${it.v[0] + it.v[2] + 4}" y="${it.v[1] + 6}" font-family="Consolas" font-size="22" fill="${col}" stroke="#000" stroke-width="3" paint-order="stroke">${it.key}</text>`;
    } else {
      svg += `<line x1="${it.v[0] - 22}" y1="${it.v[1]}" x2="${it.v[0] + 22}" y2="${it.v[1]}" stroke="${col}" stroke-width="4"/>`;
      svg += `<line x1="${it.v[0]}" y1="${it.v[1] - 22}" x2="${it.v[0]}" y2="${it.v[1] + 22}" stroke="${col}" stroke-width="4"/>`;
      svg += `<text x="${it.v[0] + 26}" y="${it.v[1] - 8}" font-family="Consolas" font-size="22" fill="${col}" stroke="#000" stroke-width="3" paint-order="stroke">${it.key}</text>`;
    }
  }
  svg += `</svg>`;
  const out = path.join(ROOT, '..', '.tmp', 'replica', `regions-${name}.png`);
  const fig = await sharp(file).png().toBuffer();
  await sharp({ create: { width: W, height: H, channels: 4, background: '#6a6a6a' } })
    .composite([{ input: fig }, { input: Buffer.from(svg) }]).png().toFile(out);
  console.log(`${name}: ${items.length} marks -> ${path.relative(ROOT, out)}`);
}

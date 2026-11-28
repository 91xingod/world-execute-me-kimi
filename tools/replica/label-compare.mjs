import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');
const src = process.argv[2], out = process.argv[3];
const { width: W, height: H } = await sharp(src).metadata();
const LW = 300;
const label = (text, y, col) => Buffer.from(`<svg width="${LW}" height="120" xmlns="http://www.w3.org/2000/svg"><text x="24" y="52" font-family="Inter, Arial" font-size="34" font-weight="700" fill="${col}">${text}</text><text x="24" y="92" font-family="Inter, Arial" font-size="22" fill="#8a8880">${text === 'original' ? 'Claude / orange' : 'Kimi / blue'}</text></svg>`);
await sharp({ create: { width: W + LW, height: H, channels: 4, background: '#101010' } })
  .composite([
    { input: await sharp(src).png().toBuffer(), left: LW, top: 0 },
    { input: label('original', 0, '#d97757'), left: 0, top: H / 4 - 60 },
    { input: label('Kimi replica', 0, '#0085FF'), left: 0, top: 3 * H / 4 - 60 },
  ]).png().toFile(out);
console.log('wrote', out);

// Draw a labelled coordinate grid over a transparent PNG, on a flat mid-grey plate, so that
// crop boxes and region centres can be read off the picture visually.
//   node tools/replica/grid.mjs <in.png> <out.png> [step=128] [flop=0] [cx,cy,cr ...]
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');

const args = process.argv.slice(2);
const [inFile, outFile, stepArg = '128', flopArg = '0'] = args;
const marks = args.slice(4);            // optional circles, "x,y,r"
const step = +stepArg, flop = flopArg === '1';

const { width: W, height: H } = await sharp(inFile).metadata();
let fig = sharp(inFile);
if (flop) fig = fig.flop();
const figBuf = await fig.png().toBuffer();

const grid = (s) => {
  let svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
  for (let x = 0; x <= W; x += step) {
    const major = x % (step * 2) === 0;
    svg += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${major ? '#ffffff' : '#dddddd'}" stroke-opacity="${major ? 0.5 : 0.2}" stroke-width="1"/>`;
  }
  for (let y = 0; y <= H; y += step) {
    const major = y % (step * 2) === 0;
    svg += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${major ? '#ffffff' : '#dddddd'}" stroke-opacity="${major ? 0.5 : 0.2}" stroke-width="1"/>`;
  }
  for (let x = 0; x <= W; x += step * 2) for (let y = 0; y <= H; y += step * 2) {
    svg += `<text x="${x + 5}" y="${y + 24}" font-family="Consolas,monospace" font-size="24" fill="#ffdd55" stroke="#000" stroke-width="3.5" paint-order="stroke">${x},${y}</text>`;
  }
  for (const m of marks) {
    const [x, y, r = 16] = m.split(',').map(Number);
    svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ff3355" stroke-width="4"/>`;
    svg += `<line x1="${x - 24}" y1="${y}" x2="${x + 24}" y2="${y}" stroke="#ff3355" stroke-width="2"/>`;
    svg += `<line x1="${x}" y1="${y - 24}" x2="${x}" y2="${y + 24}" stroke="#ff3355" stroke-width="2"/>`;
  }
  svg += `</svg>`;
  return Buffer.from(svg);
};

await sharp({ create: { width: W, height: H, channels: 4, background: '#6a6a6a' } })
  .composite([{ input: figBuf }, { input: grid(step) }])
  .png()
  .toFile(outFile);
console.log(JSON.stringify({ inFile, outFile, W, H, step, flop, marks }));

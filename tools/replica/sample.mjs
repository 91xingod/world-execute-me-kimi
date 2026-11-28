import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');
const [inFile] = process.argv.slice(2);
const { data, info } = await sharp(inFile).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const px = (x, y) => { const i = (y * W + x) * 4; return [data[i], data[i+1], data[i+2], data[i+3]]; };
const avg = (x, y, r = 4) => { let s=[0,0,0,0], n=0; for (let dy=-r; dy<=r; dy++) for (let dx=-r; dx<=r; dx++) { const p = px(Math.min(W-1,Math.max(0,x+dx)), Math.min(H-1,Math.max(0,y+dy))); if (p[3] > 128) { s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++; n++; } } return n ? [Math.round(s[0]/n), Math.round(s[1]/n), Math.round(s[2]/n)] : null; };
const pts = process.argv.slice(3).map((s) => s.split(',').map(Number));
for (const [x, y] of pts) {
  const a = avg(x, y);
  const l = a ? 0.2126*a[0] + 0.7152*a[1] + 0.0722*a[2] : 0;
  const mx = a ? Math.max(...a) : 0, mn = a ? Math.min(...a) : 0;
  console.log(`${x},${y} rgb=${a ? a.join(',') : 'transparent'} l=${l.toFixed(0)} sat=${mx-mn} b-r=${a ? a[2]-a[0] : 0}`);
}
// luma histogram of opaque pixels, and share of "bluish" pixels per luma bucket
const buckets = new Array(16).fill(0), blue = new Array(16).fill(0);
for (let i = 0; i < W*H; i++) {
  if (data[i*4+3] <= 128) continue;
  const r = data[i*4], g = data[i*4+1], b = data[i*4+2];
  const l = 0.2126*r + 0.7152*g + 0.0722*b, k = Math.min(15, Math.floor(l/16));
  buckets[k]++; if (b - r > 12) blue[k]++;
}
console.log('luma buckets (lo..hi): count, %bluish');
buckets.forEach((c, k) => { if (c) console.log(`  ${k*16}-${k*16+15}: ${c}  ${(100*blue[k]/c).toFixed(0)}%`); });

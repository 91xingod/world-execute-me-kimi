// Kimi 三墨分版（Kimi three-ink separations）
//
// Take an accepted transparent Kimi asset and print it in exactly three inks, at the frame size the
// original film's character art uses (1086x1448 busts, 1254x1254 eye crop). Every scene in the replica
// then keeps the original coordinate system; only regions.json has to be measured again.
//
// Ink rule (tuned on 04-reach, see tools/replica/README.md):
//   luma < BLACK_MAX                       -> near-black  (outlines, eyes, deep shadow)
//   b - r > BLUE_MIN  and luma < BLUE_MAX  -> Kimi blue    (the navy cloak, her body mass, cool shadows)
//   otherwise                              -> cream        (hair, face, hands, white cloth)
//
//   node tools/replica/plate.mjs <in.png> <out.png> [--crop l,t,w,h] [--size 1086x1448] [--flop]
//                                  [--cream #F4F0E6] [--blue #007CFF] [--black #101820]
//                                  [--black-max 40] [--blue-min 8] [--blue-max 210]
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Admin/Documents/deepseek-harness/default-workspace/kimi-image-tools/package.json');
const sharp = require('sharp');
const { PNG } = require('pngjs');
import fs from 'node:fs';
import path from 'node:path';

export const INKS = { cream: '#F4F0E6', blue: '#007CFF', black: '#101820' };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/**
 * Print one asset in three inks.
 * @param {{inFile:string,outFile:string,crop?:number[],size:number[],flop?:boolean,
 *          inks?:{cream:string,blue:string,black:string},thresholds?:{blackMax:number,blueMin:number,blueMax:number}}} o
 */
export async function plate3(o) {
  const [CW, CH] = o.size;
  const cream = hex(o.inks?.cream ?? INKS.cream), blue = hex(o.inks?.blue ?? INKS.blue), black = hex(o.inks?.black ?? INKS.black);
  const blackMax = o.thresholds?.blackMax ?? 40, blueMin = o.thresholds?.blueMin ?? 8, blueMax = o.thresholds?.blueMax ?? 210;
  let img = sharp(o.inFile);
  if (o.crop) img = img.extract({ left: o.crop[0], top: o.crop[1], width: o.crop[2], height: o.crop[3] });
  if (o.flop) img = img.flop();
  const { data } = await img.resize(CW, CH, { fit: 'fill', kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  /**
   * Some generated plates arrive on a WHITE background instead of transparency. Key it out from the
   * borders inwards (flood fill through near-white pixels only, so a cream blouse at 230 is safe) and
   * give the cut edge a short alpha ramp. White pockets enclosed by the figure are left alone: those
   * are highlights, not background.
   */
  const keyWhite = () => {
    const N = CW * CH, bg = new Uint8Array(N), stack = [];
    const white = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) >= 244;
    const push = (i) => { if (!bg[i] && white(i)) { bg[i] = 1; stack.push(i); } };
    const tb = o.trimBorder ?? 0;
    if (tb > 0) {
      // clear faint generator edge artifacts on top/left/right borders and seed flood-fill just inside
      for (let y = 0; y < tb; y++) for (let x = 0; x < CW; x++) { bg[y * CW + x] = 1; data[(y * CW + x) * 4 + 3] = 0; }
      for (let y = 0; y < CH; y++) {
        for (let x = 0; x < tb; x++) { bg[y * CW + x] = 1; data[(y * CW + x) * 4 + 3] = 0; }
        for (let x = CW - tb; x < CW; x++) { bg[y * CW + x] = 1; data[(y * CW + x) * 4 + 3] = 0; }
      }
      for (let x = tb; x < CW - tb; x++) { push(tb * CW + x); push((CH - 1) * CW + x); }
      for (let y = tb; y < CH; y++) { push(y * CW + tb); push(y * CW + CW - 1 - tb); }
    } else {
      for (let x = 0; x < CW; x++) { push(x); push((CH - 1) * CW + x); }
      for (let y = 0; y < CH; y++) { push(y * CW); push(y * CW + CW - 1); }
    }
    if (o.keySeeds) {
      for (const [x0, y0, x1, y1] of o.keySeeds) {
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const i = y * CW + x;
          if (Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) >= 248) push(i);
        }
      }
    }
    while (stack.length) {
      const i = stack.pop(), x = i % CW;
      if (x > 0) push(i - 1);
      if (x < CW - 1) push(i + 1);
      if (i >= CW) push(i - CW);
      if (i < N - CW) push(i + CW);
    }
    let removed = 0;
    for (let i = 0; i < N; i++) {
      if (!bg[i]) continue;
      if (data[i * 4 + 3] === 0) { removed++; continue; }
      const m = Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
      data[i * 4 + 3] = Math.max(0, Math.min(255, Math.round(((250 - m) * 255) / 14)));   // 250 -> 0, 236 -> 255
      removed++;
    }
    return +(removed / N).toFixed(3);
  };
  const keyed = o.keyWhite ? keyWhite() : null;

  const png = new PNG({ width: CW, height: CH });
  const counts = { cream: 0, blue: 0, black: 0, clear: 0 };
  for (let i = 0; i < CW * CH; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3], j = i * 4;
    if (a < 17) { png.data[j] = png.data[j + 1] = png.data[j + 2] = png.data[j + 3] = 0; counts.clear++; continue; }
    if (o.keyOnly) {                                   // 只抠底、不压三墨：交给引擎自己的分版去拆
      png.data[j] = r; png.data[j + 1] = g; png.data[j + 2] = b; png.data[j + 3] = a;
      counts.cream++;
      continue;
    }
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let ink;
    if (l < blackMax) { ink = black; counts.black++; }
    else if (b - r > blueMin && l < blueMax) { ink = blue; counts.blue++; }
    else { ink = cream; counts.cream++; }
    png.data[j] = ink[0]; png.data[j + 1] = ink[1]; png.data[j + 2] = ink[2]; png.data[j + 3] = a;
  }
  fs.mkdirSync(path.dirname(o.outFile), { recursive: true });
  fs.writeFileSync(o.outFile, PNG.sync.write(png));
  const total = CW * CH;
  return {
    size: [CW, CH], crop: o.crop ?? null, flop: !!o.flop, keyed,
    share: { cream: +(counts.cream / total).toFixed(3), blue: +(counts.blue / total).toFixed(3), black: +(counts.black / total).toFixed(3), clear: +(counts.clear / total).toFixed(3) },
  };
}

if (process.argv[1] && import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  const args = process.argv.slice(2);
  const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
  const [inFile, outFile] = args;
  const res = await plate3({
    inFile, outFile,
    crop: opt('crop', null)?.split(',').map(Number),
    size: opt('size', '1086x1448').split('x').map(Number),
    flop: args.includes('--flop'),
    keyWhite: args.includes('--key-white'),
    keyOnly: args.includes('--key-only'),
    inks: { cream: opt('cream', INKS.cream), blue: opt('blue', INKS.blue), black: opt('black', INKS.black) },
    thresholds: { blackMax: +opt('black-max', 40), blueMin: +opt('blue-min', 8), blueMax: +opt('blue-max', 210) },
  });
  console.log(JSON.stringify({ inFile, outFile, ...res }));
}

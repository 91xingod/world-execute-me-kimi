// Build assets/character-kimi: the eight ink silhouettes the film's engine loads
// (src/engine/art.js -> INK_NAMES), printed in Kimi's three inks at the original frame sizes.
//
// Sources are the accepted transparent assets (see KIMI-MV-BACKGROUND-STATUS.md). Crops are chosen in
// source pixels so that each frame keeps the original's framing: a bust is head-at-top, cut at the
// chest; f_reach keeps her face and her open palm (the heart lands there); f_eye keeps the eye line at
// 42 % of the frame height, as f_eye has it.
//
//   node tools/replica/build-character.mjs [--out assets/character-kimi]
//
// boy_bust / man_bust have no Kimi artwork yet (KIMI-MV-REPLICATION-MAP.md §3): they are built from the
// 01 bust as marked placeholders, so that the engine can load all eight names. Nothing in the first
// sample shot uses them.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { plate3, INKS } from './plate.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const GEN = path.resolve(ROOT, '..', 'kimi-generated');
const outArg = process.argv.indexOf('--out');
const OUT = path.resolve(ROOT, outArg > 0 ? process.argv[outArg + 1] : 'assets/character-kimi');

const SRC = {
  bust: path.join(GEN, '01-neutral-magenta-final', '01_neutral_cutout.png'),
  back: path.join(GEN, 'replica-3ink', 'f_profile_3ink_v2.png'),     // 低头左侧脸三墨版画半身像（left-offline / alone / outro 用）
  reach: path.join(GEN, 'replica-3ink', '01_3ink_v4_recolor.png'),   // v2 换色版：人物没换，头发实心蓝、暗部近黑
  reachColor: path.join(GEN, 'replica-3ink', 'f_reach_color_v1.png'), // 全彩对齐版伸手立绘（c1-happy 第 4 遍刷色用）
  eye: path.join(GEN, 'replica-3ink', '07_eye_3ink_v1.png'),      // 单眼极近特写（alone-eye 用）
  eyeClimax: path.join(GEN, 'replica-3ink', '07_eye_3ink_v2.png'), // 高潮三墨倾斜中近景眼特写（cx-eye 用）
  cat: path.join(GEN, '08-cat', '08_cat_transparent.png'),
  proof: path.join(GEN, 'replica-3ink', 'f_bust_proof_v1.png'),         // 缺版印样：紫蓝头发 + 黑脸（无五官）
  boy: path.join(GEN, 'replica-3ink', 'boy_bust_v2.png'),               // 男版 Kimi v2（银白紫影短发 + 深午夜蓝西装，风格对齐 01）
  man: path.join(GEN, 'replica-3ink', 'man_bust_3ink_v1.png'),          // 成年男性变体
};

const BUST = [1086, 1448];
const JOBS = [
  // head height in frame ≈ the original's (f_bust chin-headTop 611/1448 = 42 %, f_reach 524/1448 = 36 %)
  { name: 'f_bust', src: SRC.bust, crop: [388, 0, 1272, 1696], size: BUST, keyOnly: true, note: '01 neutral full colour, chest cut (engine splits the inks)' },
  { name: 'f_profile', src: SRC.back, crop: null, size: BUST, keyWhite: true, trimBorder: 3, keySeeds: [[0, 0, 1086, 1448]], thresholds: { blackMax: 60, blueMax: 200 }, note: 'bowed left-facing 3-ink Kimi side profile (white + enclosed hair gaps keyed)' },
  { name: 'f_reach', src: SRC.reach, crop: null, size: BUST, keyWhite: true, keySeeds: [[0, 340, 355, 1140], [860, 500, 1086, 920]], thresholds: { blackMax: 60, blueMax: 200 }, note: '3ink v4 recolor, face + open palm, white keyed (including enclosed hair gaps)' },
  { name: 'f_reach_color', src: SRC.reachColor, crop: null, size: BUST, keyOnly: true, note: 'full-color aligned reaching Kimi for c1-happy 4th color reveal pass' },
  { name: 'f_eye', src: SRC.eye, crop: null, size: [1254, 1254], thresholds: { blackMax: 60, blueMax: 200 }, note: 'single eye, face fills the frame' },
  { name: 'f_eye_climax', src: SRC.eyeClimax, crop: null, size: [1920, 1080], thresholds: { blackMax: 60, blueMax: 200 }, note: 'Kimi 3-ink close-up eye for cx-eye climax' },
  { name: 'f_bust_proof', src: SRC.proof, crop: null, size: BUST, keyWhite: true, trimBorder: 4, keySeeds: [[0, 340, 355, 1140], [820, 500, 1086, 1050]], thresholds: { blackMax: 60, blueMax: 200 }, note: 'two-ink proof: violet hair, black void face (for the god/proof shot)' },
  { name: 'boy_bust', src: SRC.boy, crop: null, size: BUST, keyWhite: true, keyOnly: true, note: 'boy variant: short cream hair, blazer (keyed only: the engine splits the tones, pre-quantising flattened the hair)' },
  { name: 'man_bust', src: SRC.man, crop: [124, 0, 1382, 1843], size: BUST, keyWhite: true, keyOnly: true, note: 'man variant: short cream hair, broad shoulders (keyed only)' },
  { name: 'cat_bust', src: SRC.cat, crop: [673, 0, 675, 900], size: BUST, keyOnly: true, note: '08 cat full colour, ears + head' },
  { name: 'cat_paws', src: SRC.cat, crop: [350, 0, 1350, 1800], size: BUST, keyOnly: true, note: '08 cat full colour, paws + tail' },
];

const manifest = { generated: new Date().toISOString(), inks: INKS, assets: {} };
for (const job of JOBS) {
  const outFile = path.join(OUT, job.name + '.png');
  if (!fs.existsSync(job.src)) throw new Error(`missing source for ${job.name}: ${job.src}`);
  const res = await plate3({ inFile: job.src, outFile, crop: job.crop, size: job.size, keyWhite: job.keyWhite, keyOnly: job.keyOnly, trimBorder: job.trimBorder, keySeeds: job.keySeeds, thresholds: job.thresholds });
  manifest.assets[job.name] = { source: path.relative(ROOT, job.src), crop: job.crop, ...res, placeholder: !!job.placeholder, note: job.note };
  console.log(`${job.name.padEnd(10)} ${job.size.join('x').padEnd(10)} cream ${res.share.cream}  blue ${res.share.blue}  black ${res.share.black}  clear ${res.share.clear}  ${job.placeholder ? '[placeholder]' : ''}`);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\nwrote ${Object.keys(manifest.assets).length} assets to ${path.relative(ROOT, OUT)}`);

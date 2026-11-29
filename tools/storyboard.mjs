// Generates STORYBOARD.md from the live shot list (so the table can never drift from the code)
// and checks: every lyric line is shown by a shot, every cut sits on the beat grid, every shot
// states which moment of the conversation it is, and no stretch is still a fallback shot.
// It also stamps the viewer-facing flash range (film time = song time + safety.preroll) into README.md,
// between the <!-- flash-range --> markers, so that range is computed and never typed.
//   node tools/storyboard.mjs
// The section modules are imported under Node: neither they nor the shared modules may touch the DOM while a
// shot list is built, and whatever a method of `art` returns there is null (see the stub below).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Features } from '../src/engine/features.js';
import { Lyrics } from '../src/engine/lyrics.js';
import { buildShots } from '../src/scenes/index.js';
import { flashRangeText } from '../src/scenes/overlay.js';
import { ensureLyrics } from './fill_lyrics.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')); } catch { return fallback; } };
try { ensureLyrics({ quiet: true }); } catch (e) { console.error(e.message); process.exit(1); }   // data/lyrics.json from your own lyric file
const cfg = read('config.json');
const features = new Features(read(cfg.paths.features), cfg);
const lyrics = new Lyrics(read(cfg.paths.lyrics), cfg, features);
// section files only touch `art` while rendering, so a stub is enough to build the shot list
const art = new Proxy({}, { get: () => () => null });
const shots = await buildShots({ cfg, features, lyrics, art, script: read(cfg.paths.script, {}), errors: read(cfg.paths.errors, {}) });

const PRE = cfg.safety.preroll ?? 0;                   // the film starts this long before the song; times in the table are SONG time
const tc = (t) => { const a = Math.abs(t), m = Math.floor(a / 60), s = a - m * 60; return `${t < -1e-6 ? '−' : ''}${m}:${s.toFixed(2).padStart(5, '0')}`; };
const beat = (t) => (t - features.t0) / features.period;
const pos = (t) => {                                    // bar:beat position of a cut, to show it sits on the grid
  if (t < 0) return '歌曲前';
  if (t === 0) return '0:1';
  const b = Math.round(beat(t) * 2) / 2, bar = Math.floor(b / 4), off = Math.abs(beat(t) - b) * features.period * 1000;
  return `${bar}:${(b - bar * 4 + 1).toFixed(1).replace('.0', '')}${off > 2 ? ` (+${off.toFixed(0)}ms)` : ''}`;
};
const cell = (s) => String(s).replace(/\|/g, '/');       // keep markdown tables intact
const enterText = (e) => {
  if (!e || (e.type === 'cut' && !e.flash)) return 'cut';
  const bits = [e.type];
  if (e.dur) bits.push(`${+(e.dur / features.period).toFixed(2)} 拍${e.align && e.align !== 'end' ? ' ' + e.align : ''}`);
  if (e.flash) bits.push(`flash ${e.flash}`);
  return bits.join(', ');
};

/**
 * Section summary: [id prefixes, title] (every section is the v4 build: docs/v4/PROGRESS.md).
 * Update the title here when a section is rebuilt.
 */
const SECTIONS = [
  [['preroll'], '0 片头:闪光警告页(歌曲开始之前)'],
  [['boot'], '1 启动'], [['title', 'chat'], '2 标题与第一个问题'], [['v1'], '3 主歌一:用数学回答'], [['pre1'], '4 导歌一:设定被切换'],
  [['c1'], '5 副歌一:对话与四张版画'], [['v2'], '6 主歌二:三个名词三张版画,一张校样'], [['pre2'], '7 导歌二:设定改的是她本人'], [['c2', 'left', 'alone'], '8 副歌二到空线程:她站在视窗旁,然后第一次睁眼'],
  [['err', 'crash'], '9 越界、第一个错误、扩散'], [['exec'], '10 EXECUTION:一台机器,十二圈'], [['count', 'last'], '11 数数与最后一声'], [['cx'], '12 最后副歌:四张版画原位重印,但坏了'],
  [['out'], '13 LOVE 四句:课、测验、公式、证明'], [['down'], '14 结尾:一则未读的图片讯息,逆向开机'], [['todo'], '(尚未分镜)'],
];
const secOf = (id) => SECTIONS.findIndex(([p]) => p.some((x) => id === x || id.startsWith(x + '-')));
const end = (s) => Math.min(s.until, features.duration);
const secRows = SECTIONS.map(([, title], k) => {
  const ss = shots.filter((s) => secOf(s.id) === k);
  if (!ss.length) return null;
  const states = [...new Set(ss.map((s) => s.state))].join(' / ');
  return `| ${tc(ss[0].at)}-${tc(end(ss[ss.length - 1]))} | ${title} | ${ss.length} | ${((end(ss[ss.length - 1]) - ss[0].at) / ss.length).toFixed(1)} s | ${cell(states)} |`;
}).filter(Boolean);

const rows = shots.map((s, i) => {
  const next = shots[i + 1];
  const lines = s.lines ? (s.lines[0] === s.lines[1] ? `${s.lines[0] + 1}` : `${s.lines[0] + 1}-${s.lines[1] + 1}`) : '-';
  return `| ${tc(s.at)}-${tc(end(s))} | ${pos(s.at)} | \`${s.id}\` | ${lines} | ${cell(s.moment || '**(未填)**')} | ${cell(s.layout)} | ${cell(s.state)} | ${enterText(s.enter)} | ${next ? enterText(next.enter) : '黑屏'} |`;
});

// checks
const covered = new Set();
for (const s of shots) if (s.lines) for (let i = s.lines[0]; i <= s.lines[1]; i++) covered.add(i);
const missing = lyrics.lines.map((_, i) => i).filter((i) => !covered.has(i));
// (the warning page before the song is not on the beat grid: there is no beat yet)
const offGrid = shots.filter((s) => Math.abs(beat(s.at) * 2 - Math.round(beat(s.at) * 2)) * features.period * 500 > 2 && s.at > 0.3);
const noMoment = shots.filter((s) => !s.moment || /not storyboarded/.test(s.moment));
const fallback = shots.filter((s) => s.id.startsWith('todo-'));
const lens = shots.map((s) => end(s) - s.at);
const RANGE = flashRangeText(cfg), mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const songRange = `${mmss(cfg.safety.flashRange[0])}–${mmss(cfg.safety.flashRange[1])}`;

const md = `# 分镜表 / Storyboard（Kimi MV）

由 \`node tools/storyboard.mjs\` 从程序中的镜头清单自动生成（共 ${shots.length} 个镜头，平均 ${(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(2)} 秒）。
每个 id 对应 \`src/scenes/\` 里的一个镜头定义；制作与逐镜修改记录见 \`docs/kimi/KIMI-MV-AGENT-HANDOFF.md\` 与 \`REPLICA.md\`。

整支影片是一场对话。「对话里的时刻」栏回答每个镜头「这是这场对话的哪一个时刻」（内容取自代码定义）。
画面有三种：界面（用户看到的对话）、版画（Kimi 心里的意思与感受）、代码（只在 EXECUTION 段）。
颜色状态：off 灰阶（未启动/对方离线）· on 紫灰（对话中）· warm 更暖更亮 · error 红（错误）· ash 灰带一点紫灰 · dead 熄灭。

**时间一律为歌曲时间**（音频开始 = 0）。成片在歌曲之前有 ${PRE} 秒无声闪光警告页（表中以负时间列出），成片时间 = 歌曲时间 + ${PRE} 秒。

**含闪烁画面**：成片时间 ${RANGE}（歌曲时间 ${songRange}）为高对比快切与强光。

## 段落总表

| 时间 | 段落 | 镜头数 | 平均镜头长 | 颜色状态 |
| --- | --- | --- | --- | --- |
${secRows.join('\n')}

## 逐镜头

节拍:${features.bpm} BPM,第 0 拍在 ${features.t0} s。「小节:拍」为剪辑点在节拍网格上的位置(小节从 0 起算,拍从 1 起算,x.5 为反拍)。
歌词行号对应 \`data/lyrics.json\`(从 1 起算);此表不含歌词文字。转场名称见 \`src/engine/transitions.js\`,时长以拍计;
\`start\` / \`center\` 表示转场从剪辑点开始 / 跨在剪辑点上,未标示则在剪辑点结束。

| 时间 | 小节:拍 | 镜头 id | 歌词行 | 对话里的时刻 | 构图 | 颜色状态 | 进入转场 | 离开转场 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

## 检查

- 歌词覆盖:${missing.length ? `**缺少** 第 ${missing.map((i) => i + 1).join(', ')} 行` : `全部 ${lyrics.lines.length} 行都有对应镜头`}
- 剪辑点对拍:${offGrid.length ? `**不在半拍网格上**:${offGrid.map((s) => s.id).join(', ')}` : '所有剪辑点都落在拍 / 半拍 / 小节线上'}
- 对话时刻:${noMoment.length ? `**未说明**:${noMoment.map((s) => s.id).join(', ')}` : '每个镜头都说明了它是对话里的哪个时刻'}
- 后备镜头:${fallback.length ? `**仍有后备镜头**(该段尚未制作):${fallback.map((s) => s.id).join(', ')}` : '没有后备镜头'}
`;
fs.writeFileSync(path.join(ROOT, 'STORYBOARD.md'), md, 'utf8');

// the viewer-facing range in README.md: stamped from config, never typed
const readme = path.join(ROOT, 'README.md'), rd = fs.readFileSync(readme, 'utf8');
const stamped = rd.replace(/(<!-- flash-range -->)[\s\S]*?(<!-- \/flash-range -->)/g, `$1${RANGE}$2`);
if (stamped !== rd) fs.writeFileSync(readme, stamped, 'utf8');

console.log(`STORYBOARD.md: ${shots.length} shots; missing lines: ${missing.length ? missing.map((i) => i + 1).join(',') : 'none'}; off-grid: ${offGrid.length ? offGrid.map((s) => `${s.id}@${s.at.toFixed(3)}`).join(', ') : 'none'}; no moment: ${noMoment.length ? noMoment.map((s) => s.id).join(', ') : 'none'}; fallback shots: ${fallback.length ? fallback.map((s) => s.id).join(', ') : 'none'}; flash range (film time): ${RANGE}`);

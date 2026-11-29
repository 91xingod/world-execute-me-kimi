# world.execute(me); — Kimi MV

非官方二创同人作品 / Unofficial Fan MV by **xingod**

[![封面 / cover](docs/images/cover.jpg)](https://www.bilibili.com/video/BV1de1LzPEvE)

**[▶ Bilibili 观看成片（2K 60fps）](https://www.bilibili.com/video/BV1de1LzPEvE)**　|　**[中文](#中文)**　|　**[English](#english)**　|　**[分镜表 / Storyboard](STORYBOARD.md)**　|　**[制作台账 / Handoff](docs/kimi/KIMI-MV-AGENT-HANDOFF.md)**　|　**[致谢与授权 / Credits](CREDITS.md)**

> [!WARNING]
> **闪光警告 / PHOTOSENSITIVITY WARNING**
>
> 本片含有高对比的快速切换与强光（成片时间 <!-- flash-range -->2:33 – 3:17<!-- /flash-range -->），可能不适合光敏性癫痫患者或对闪光敏感的观众。
> 成片在歌曲开始之前有 5 秒无声警告页（中英文），并在开机前 6.5 秒以界面提示再次提醒；公开分享成片时请务必在标题或简介中标明。
>
> This film contains fast high-contrast cuts and strong light (film time <!-- flash-range -->2:33 – 3:17<!-- /flash-range -->) and may not be suitable for viewers with photosensitive epilepsy or sensitivity to flashing. It opens with a silent 5-second warning page; please include a warning when sharing any exported video.

---

## 中文

### 项目简介

Mili《world.execute(me);》的 **娘化 Kimi（月之暗面 / Moonshot AI）** 主题歌词 MV 确定性渲染工程，基于开源 MIT 项目 [`Nyankomintsu/world-execute-me-lyric-mv`](https://github.com/Nyankomintsu/world-execute-me-lyric-mv) 的 14 段 87 镜节拍骨架与 Canvas 2D + WebGL2 渲染管线深度改编重构：

- **主角与视觉体系**：全片角色立绘替换为自制 **娘化 Kimi** 资产（共 11 张，涵盖三墨丝网版画风与全彩立绘），主色板采用取自 Kimi 发色的 **紫灰体系**（`#9B94B8` / `#A79FC4`），状态语义（`off / on / warm / error / errWarm / ash / dead`）与米白用户视角完整保留。
- **核心母题**：将品牌与思考符号全面替换为 **月相循环（月之暗面）**——包含空对话缓变月相、思考加载月相、高潮段 8 月相公转星盘光环，以及画心曲线随进度从残月盈满至满月的笔尖月亮。
- **确定性逐帧渲染**：整片并非传统剪辑，每一帧完全由歌曲时间驱动，在浏览器（Canvas 2D + WebGL2）实时绘制，并可通过无头 Chromium / Edge + FFmpeg 精确导出 1080p60 / 2K60 / 4K60 成片。
- **关键定制镜头**：
  - `c1-happy`（`"what do you look like?"`）：三墨逐版印制后，在掌心爱心点亮瞬间以掌心为圆心扩散双层柔光涟漪环，无缝染成全彩 Kimi；
  - `v2-proof`（`"ok, now be god"`）：按连通形状自然轮廓分组从四面八方飞入拼合；
  - `alone-eye` / `cx-eye` / `cx-bust` / `cx-fall`：中段冷灰阶眼神特写与高潮段全幅三墨丝网版画、月相星盘光环及无脸剪影无限套娃坠落跨段呼应；
  - `out-formula`：代数字心曲线的月亮笔尖随进度从细残月盈满至满月。

详细资产台账与 25 项逐镜审美修改记录见 [docs/kimi/KIMI-MV-AGENT-HANDOFF.md](docs/kimi/KIMI-MV-AGENT-HANDOFF.md)。

### 仓库结构

| 路径 | 说明 |
| --- | --- |
| `src/` | 渲染引擎（`engine/`）、UI 与月相组件（`components/`）与全部 14 段场景（`scenes/`） |
| `assets/character-kimi/` | 供引擎加载的 11 张 Kimi 角色资产与实测区域坐标（`regions.json`、`manifest.json`） |
| `sources/character/` | 用于重建 `assets/character-kimi/` 的 10 张原始角色源图 |
| `data/` | 音频节拍/频谱特征（`audio_features.json`）与不含歌词文本的时间轴（`lyric_timing.json`） |
| `docs/` | 封面图（`images/cover.jpg`）、运行时对话/报错剧本（`v4/chat_script.json`、`v4/errors.json`）与 Kimi 制作文档（`kimi/`） |
| `export/` | 本地预览服务器（`server.mjs`）与逐帧视频/静帧导出脚本（`export.mjs`） |
| `tools/` | 资产构建管线（`tools/replica/`）、歌词填充（`fill_lyrics.mjs`）、防闪烁检测（`check_flash.py`）与分镜表生成 |

### 仓库里不含的文件：歌曲与歌词

**本仓库不包含原曲音频，也不包含歌词文本**（版权归 Mili 及相关权利人所有）。本地预览或导出前请自备并放入 `音频&歌词/`（已被 `.gitignore` 忽略，详见 [音频&歌词/README.md](音频&歌词/README.md)）：

| 文件 | 默认路径（`config.json → paths`） | 说明 |
| --- | --- | --- |
| 原曲音频 | `音频&歌词/Mili - world.execute (me) ;.wav` | 自行准备的原曲音频文件；若片头静音长度不同可在 `config.json → timing.offset` 校准 |
| 歌词文件 | `音频&歌词/Mili - world.execute (me) ;.lrc` | 任意时间轴的 `.lrc` 或纯文本，启动预览/导出时由 `tools/fill_lyrics.mjs` 自动写入本地 `data/lyrics.json` |

### 快速开始

环境要求：[Node.js](https://nodejs.org/) 20+；导出视频需本机安装 Chrome 或 Edge 及 `ffmpeg`（Windows 11 实测通过）。

```bash
# 1. 安装依赖
npm install

# 2. 启动本地交互预览（http://localhost:5173/）
npm run preview

# 3. 导出 1080p60 或原生 2K 60fps 全片
npm run export:preview
node export/export.mjs --width 2560 --height 1440 --fps 60 --out out/world_execute_me_kimi_2k60.mp4

# 4. 导出单段预览或静帧拼图
node export/export.mjs --start 66.0 --end 71.0 --width 1280 --height 720 --fps 60 --out out/clip.mp4
node export/export.mjs --sheet out/qa.png --times "68.5,163.0,174.8,187.2" --cols 2 --width 960 --height 540

# 5. 安全防闪烁检测（需 Python + numpy + opencv/imageio）
python tools/check_flash.py out/world_execute_me_kimi_2k60.mp4
```

完整原生 **2K 60fps** 成片（裸片与硬烧中文字幕版）请前往本仓库 [Releases](../../releases) 下载。

### 致谢与声明

- **上游引擎来源**：本工程基于 [Nyankomintsu/world-execute-me-lyric-mv](https://github.com/Nyankomintsu/world-execute-me-lyric-mv)（MIT License）改造，原片作者为 Nyankomint（[Bilibili 原作](https://www.bilibili.com/video/BV186pc65E68)）。
- **角色与素材**：本仓库中的全部 Kimi 角色资产均为全新二创绘制/AI 辅助生成，未沿用上游任何角色剪影图。
- **版权与 AI 说明**：详见 [CREDITS.md](CREDITS.md) 与 [LICENSE](LICENSE)。本作品为非官方、非商业个人同人创作，与 Moonshot AI（月之暗面 / Kimi）及 Mili 无关，包含 AI 辅助生成内容。

---

## English

### Overview

An unofficial **Kimi (Moonshot AI)** fan-made MV renderer for Mili's *world.execute(me);*, adapted and rebuilt by **xingod** from the MIT-licensed deterministic rendering codebase [`Nyankomintsu/world-execute-me-lyric-mv`](https://github.com/Nyankomintsu/world-execute-me-lyric-mv):

- **Character & Palette**: Replaces all character silhouettes with 11 newly created Kimi illustrations (3-ink risograph plates + full-color artwork) and shifts the AI palette to Kimi's signature **lavender-grey** (`#9B94B8` / `#A79FC4`).
- **Motif**: Replaces all asterisk motifs with **moon phases** (Moonshot / Dark Side of the Moon), including idle lunar cycles, moon-phase thinking indicators, an 8-phase orbiting lunar astrolabe halo in the climax, and a waxing crescent-to-full-moon pen tracing the algebraic heart curve.
- **Deterministic Renderer**: Every frame is computed purely from song time in Canvas 2D + WebGL2 and exported frame-by-frame via headless Chromium/Edge + FFmpeg (1080p60 / 2K60 / 4K60).

### Audio & Lyrics (Bring Your Own)

Neither the song audio nor lyric text is included in this repository (all rights belong to Mili). Place your own `.wav` and `.lrc` into `音频&歌词/` (gitignored), then run:

```bash
npm install
npm run preview          # Interactive preview at http://localhost:5173/
npm run export:preview   # Export 1080p60 MP4 to out/world_execute_me_kimi_1080p60.mp4
node export/export.mjs --width 2560 --height 1440 --fps 60 --out out/world_execute_me_kimi_2k60.mp4
```

Watch the finished 2K 60fps video on **[Bilibili (BV1de1LzPEvE)](https://www.bilibili.com/video/BV1de1LzPEvE)**, or download pre-rendered **2K 60fps** exports (clean master & Chinese-subtitled edition) under [Releases](../../releases). See [CREDITS.md](CREDITS.md) and [LICENSE](LICENSE) for full licensing, upstream MIT attribution, and AI disclosure.

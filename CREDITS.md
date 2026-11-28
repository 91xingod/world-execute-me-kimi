# CREDITS

**中文**（以下）| **[English summary](#english-summary)**（文末）

本项目为 **xingod** 制作的**非官方同人二创作品**。

- 与 **Mili** 及其所属公司 / 发行方无关，未获官方授权或背书。
- 与 **Moonshot AI（月之暗面 / Kimi）** 无关，未获其授权或背书。**Kimi 是月之暗面的商标**；片中以娘化角色、月相视觉母题与聊天界面的形式出现，仅作非商业同人创作指涉。
- 本项目的渲染引擎与分镜代码框架改自开源项目 [Nyankomintsu/world-execute-me-lyric-mv](https://github.com/Nyankomintsu/world-execute-me-lyric-mv)（MIT License，原作者 Nyankomint）。本仓库不包含上游的任何角色剪影图，全部 Kimi 角色美术均为全新制作。
- 片尾黑屏处附有同等的英文版权与上游开源致谢声明；成片歌曲开始前附有 5 秒无声闪光警告页（中英文）。

## 授权一览

| 内容 | 授权 |
| --- | --- |
| 代码框架与改造代码（`src/`、`export/`、`tools/`、`index.html`、`config.json`）及脚本/文档 | MIT License，见 [LICENSE](LICENSE)（上游版权归 Nyankomint，Kimi 改编部分版权归 xingod） |
| Kimi 角色资产与源图（`assets/character-kimi/*.png`、`sources/character/*.png`、`docs/images/cover.jpg`） | 非商业同人二创素材（作者：xingod），不得用于商业用途；分享衍生作品请标明出处与 AI 辅助生成说明 |
| 歌曲录音、音乐与歌词 | **不在本仓库内**。版权归 Mili 及相关权利人所有，上述授权均不涵盖 |
| 字体 | 不在本仓库内，由 npm 安装获取，全部为 SIL OFL 1.1（见下表） |
| Kimi / Moonshot AI 名称与商标 | 月之暗面商标；上述授权不涉及任何商标权利 |

## AI 使用说明

- 本项目的改编代码调试、逐镜视觉微调与部分 Kimi 角色立绘/三墨版画资产使用了 AI 编程助手与 AI 图像生成工具辅助制作；整体审美方向、筛选、修图验收与制作决策由 **xingod** 完成。
- 成片因此含有 AI 辅助生成内容；公开发布影片或截图时请明确标示。

## 原曲

- 曲名：`world.execute(me);`
- 演唱 / 乐团：Mili
- 收录：专辑《Miracle Milk》（2016）
- 音乐、歌词与录音版权归 Mili 及相关权利人所有。

**本仓库不含原曲音频，也不含歌词文本。** 仓库内仅保存不含歌词正文的时间与频谱分析数据：
- `data/lyric_timing.json`：每行歌词的起止时间、段落、词数与核对哈希（不含歌词文本）。
- `data/audio_features.json`：音频节拍格、起音时间与逐帧响度/频带能量数据（用于画面律动，非录音本身）。

依据 [Mili 官方著作权指引](https://projectmili.com/copyright-guidelines)：非营利个人二创可自由进行，含 AI 参与的作品须明确标示为 AI 生成。本仓库与导出的视频仅供非商业同人创作使用。

## Kimi 角色资产（11 张）

- 全部角色资产位于 `assets/character-kimi/`（对应源图位于 `sources/character/`），包含：`f_bust`、`f_bust_proof`、`f_reach`、`f_reach_color`、`f_profile`、`f_eye`、`f_eye_climax`、`boy_bust`、`man_bust`、`cat_bust`、`cat_paws`。
- 聊天界面、月相循环母题（`src/components/motif.js`）、代数心形曲线 `(x² + y² − 1)³ − x²y³ = 0`、代码终局与转场着色器均由代码实时绘制。

## 字体（SIL Open Font License 1.1）

| 字体 | 用途 | npm 包 |
| --- | --- | --- |
| Source Serif 4 | AI 歌词与关键词大字 | `@fontsource/source-serif-4` |
| Inter | 聊天界面与用户消息 | `@fontsource/inter` |
| JetBrains Mono | 系统日志与代码段落 | `@fontsource/jetbrains-mono` |
| Noto Serif / Sans KR | 倒数卡韩文 | `@fontsource/noto-serif-kr` / `@fontsource/noto-sans-kr` |
| Noto Serif / Sans TC | 倒数卡中文与片头警告页中文 | `@fontsource/noto-serif-tc` / `@fontsource/noto-sans-tc` |

## 第三方软件

- `playwright-core`（Apache-2.0）、`ffmpeg-static` / `FFmpeg`（GPL-3.0-or-later）、`sharp`（Apache-2.0）、`librosa`（ISC）、`NumPy` / `SciPy`（BSD-3-Clause）、`Chrome` / `Edge`（本地渲染环境）。

---

## English Summary

This project is an **unofficial, non-commercial fan work** by **xingod**.

- Not affiliated with, authorized, or endorsed by **Mili** or **Moonshot AI (Kimi)**. *Kimi* is a trademark of Moonshot AI.
- Built upon the MIT-licensed rendering engine from [Nyankomintsu/world-execute-me-lyric-mv](https://github.com/Nyankomintsu/world-execute-me-lyric-mv) by Nyankomint. All upstream character silhouettes have been removed and replaced with newly created Kimi fan artwork.
- AI-assisted coding and image generation tools were used during development; any public upload of rendered videos should disclose AI usage in accordance with Mili's copyright guidelines.
- Song audio and lyrics are **not** included in this repository.

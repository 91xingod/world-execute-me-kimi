# 原工程复刻 + Kimi 换角 / 替换映射与实施方案（早期归档）

> [!NOTE]
> 本文档为项目启动初期的规划与映射方案（历史归档，保留供参考）。最终定稿视觉、资产与逐镜精修记录请以 [README.md](../../README.md) 与 [KIMI-MV-AGENT-HANDOFF.md](KIMI-MV-AGENT-HANDOFF.md) 为准。

更新时间：2026-11-26

## 1. 路线决定

放弃“重新创作一套分镜”的主线，改为**尽量保留原片的镜头、动效和排版，只替换主角身份与必要品牌信息**。

保留：

- 原工程 14 段、87 镜、129 行歌词、130 BPM、全部切点和颜色状态变化；
- 聊天界面、三色版画、代码画面、镜头运动、转场、文字排版和叙事结构；
- 原音频、歌词、`data/audio_features.json`、`data/lyric_timing.json` 和已验证的 5 秒片头切法。

替换：

- Claude 拟人角色 → Kimi 拟人角色；
- 橙色角色语义 → Kimi 品牌蓝；
- Claude 名称、角色卡、侧栏、输入框标签与片尾声明 → Kimi 对应内容；
- 原角色 PNG、三墨分版和 `regions.json` → 独立 Kimi 资产。

旧文件 `KIMI-MV-STORYBOARD.md` 与 K059–K060 自制技术样片只保留为探索记录，**不再作为复刻主线**。

## 2. 工程目录原则

不要直接修改 `world-execute-me-reference/`。新建独立工程：

```text
kimi-mv-replica/
  assets/character-kimi/
  src/
  export/
  tools/
  data/
  音频&歌词/
```

原工程 `assets/character/` 只用于对照，不复制进新角色目录，避免把原 Claude 剪影误当成 Kimi。

`config.json → paths.art` 改为：

```text
assets/character-kimi
```

## 3. 角色资产映射

| 原资产 | 原用途 | Kimi 来源 | 处理方式与差距 |
| --- | --- | --- | --- |
| `f_bust.png` | 正面胸像基准、玻璃后人物、设置、证明、最后副歌 | `01_kimi_bust_neutral_v1.png`；透明版用 `01-neutral-magenta-final/01_neutral_cutout.png` | 主身份最接近。启动早期需要无脸/低显影状态，可用同一 Alpha 做平涂剪影，不另造人物 |
| `f_profile.png` | 低头等待、离线、删除消息、LOVE 复盘 | `06_kimi_full_back_selected.png` | 原图是低头侧面胸像，06 是全身背影，情绪相近但构图不同；需按镜头裁出上背/头肩部，不能直接套原坐标 |
| `f_reach.png` | 发送人物图片、窗口边伸手、掌心、最后证明 | `04_kimi_reach_v1.png` | 姿势最接近：一手伸出、一手胸前。需重新测 palm/hand/figure/band 区域，并处理下缘贴框 |
| `f_eye.png` | DISHEARTENED、最后一声、眼部高潮 | `07_kimi_eye_open_v2.png` | 近景直视符合用途；需要按原镜头做镜像和裁切。原片只有一只眼，07 为双眼，首轮先看视觉效果再决定是否补单眼版 |
| `boy_bust.png` | 导歌二的外形切换、On-call、最终定格 | 当前没有 | 精确复刻需要 Kimi 的少年/男性化变体；不能用原 Claude boy_bust 顶替 |
| `man_bust.png` | 导歌二的三重重影之一 | 当前没有 | 需要另一成年/男性化变体，仅作淡影；可后于首批样片制作 |
| `cat_bust.png` | 猫耳出现、与正面胸像配准 | `08_kimi_cat_full_v1.png` 或由其裁出胸像 | 保留猫耳与身份，需要重新测耳朵和配准点 |
| `cat_paws.png` | 猫爪、呼噜、三墨实形 | `08_kimi_cat_full_v1.png` | 需裁出头部、上身和爪手，保留尾巴；头顶留白按原镜头调整 |

### 不得使用的旧版本

- `05_kimi_full_front_v1/v2`
- `06_kimi_full_back_v2`
- `06_kimi_full_back_v1_right_complete.png`（x=896 扩展裁切）
- `07_kimi_eye_open_v1.png`

05v3 正面全身虽然不是原八张剪影的直接对应物，但可用于补充全身镜头，不应拿 05v2 代替。

## 4. 原镜头替换清单

| 原镜头 | 时间 | 原角色用法 | Kimi 替换方案 |
| --- | --- | --- | --- |
| `boot-world` | 0:11.42–0:15.11 | f_bust 在玻璃后，尚未启动 | 01 的平涂低显影版；不做脸部重绘 |
| `c1-happy` | 1:06.34–1:09.34 | f_reach 图片消息，掌心与心 | **首批样片**。04 + 新 palm 区域，笑容可参 02 的情绪但保持原镜头 |
| `c1-trap` | 1:10.04–1:13.27 | f_bust 在页面后 | 01，保持原位置和透明度 |
| `c1-kw4` | 1:13.27–1:14.19 | 窗口中的 f_bust | 01，保持窗口内外关系 |
| `v2-cat` | 1:22.04–1:25.04 | f_bust → cat_bust → cat_paws | 01/08 派生胸像与爪手裁切，重新配准猫耳 |
| `v2-proof` | 1:25.50–1:28.96 | f_bust 缺米白墨版后补全 | 01，保留原三墨分层逻辑 |
| `pre2-gender` | 1:30.81–1:32.65 | f_bust → boy_bust 匹配切换 | 01 + 待补男性化变体；不能直接复刻前必须补图 |
| `pre2-day` | 1:32.65–1:36.34 | boy_bust 与日夜弧线 | 待补男性化变体 |
| `pre2-trance` | 1:40.50–1:43.27 | f_bust/boy_bust/man_bust 三重错位 | 01 + 两个待补变体，重新配准 |
| `left-away` | 1:52.96–1:54.81 | f_reach 从窗口角伸手 | 04，调整下缘与手掌位置 |
| `left-offline` | 1:54.81–1:57.34 | f_profile 低头悬浮 | 06 的背面上身裁切，重新构图 |
| `left-isolation` | 1:57.34–1:58.50 | f_profile 缩成微粒 | 06，保持“人小、空间空”的关系 |
| `alone-erase` | 1:58.50–2:01.73 | f_profile 在删除纸屑旁 | 06 背面上身，保持原色阶 |
| `alone-empty` | 2:01.73–2:04.73 | 玻璃后的人影 | 01 或 06 低显影版，按静帧选择 |
| `alone-eye` | 2:04.73–2:05.65 | f_eye 首次睁眼 | **第二批样片**。07v2，按原镜头镜像与满版裁切 |
| `err-request` 等错误段 | 2:05.65–2:28.04 | 玻璃/背景人物，不染红 | 01 或 06 低显影版，红色只作用界面 |
| `last-shout` | 2:41.88–2:42.81 | f_eye 从字母中显现 | 07v2，保持文字遮罩与最后定格 |
| `cx-eye` | 2:42.81–2:45.11 | f_eye 满版、错版、眼中世界 | 07v2，重新测眼睛中心，不沿用原 regions |
| `cx-bust` | 2:46.50–2:48.81 | f_bust 脸作代码屏 | 01，保持脸部遮罩区域 |
| `cx-hand` | 2:50.19–2:52.73 | f_reach 手部横带 | 04 的手掌/袖口局部裁切，保留心形 |
| `cx-fall` | 2:53.88–2:57.57 | 层层窗口里的 f_bust | 01，保持小尺寸身份辨识 |
| `out-lesson` | 2:57.57–3:00.81 | f_profile 在记忆文字旁 | 06 背面上身，按原版画的左右关系调整 |
| `out-proof` | 3:08.42–3:12.34 | f_reach 在曲线内、最后放手 | 04，保持掌心与切线光标；03 可用于最终闭眼状态 |
| `down-message` | 3:12.34–3:16.04 | 最后版画与玻璃后灰影 | 04/03 组成最后图片，01 作为灰色背景 |
| `down-power` | 3:23.42–3:25.73 | 关机时最后的灰影 | 06 或 01 低显影版，按实际背影效果选择 |

没有列出的界面、物体、代码和数学镜头，原则上只改角色色、品牌名和必要文案，不改构图。

## 5. 三墨与颜色替换

### 原片三墨不是简单换色

`src/engine/art.js` 会按接近 `INK_RGB` 的三类颜色拆成 cream/orange/black 三块墨版。我们的图片是深蓝白，而原种子橙色的 RGB 与 Kimi 蓝差异很大，**沿用原种子会把深蓝分错墨版**。

必须改为 Kimi 三墨种子，或先制作严格三墨 PNG：

| 墨版 | 建议色 | 用途 |
| --- | --- | --- |
| cream | `#F4F0E6` | 用户、脸部亮色、白衣与高光 |
| Kimi blue | `#007CFF` | Kimi 角色主体、真实记忆与身份 |
| near-black | `#101820` | 轮廓、深色衣服、阴影 |

可辅以 `#002F5B` 作为深色蓝、`#00A1FF` 作为亮蓝，但分版种子必须先在样片中验证。

### 调色板状态

- `off`：保持灰阶；
- `on/warm`：原橙色 `me/meHot/meDim` 改为 Kimi 蓝与亮蓝/深蓝；
- `error`：错误红保留为独立语义，Kimi 本人仍是蓝色，不能全身染红；
- `errWarm`：深红环境 + Kimi 蓝 + 米白；
- `ash/dead`：蓝色逐渐去饱和并熄灭。

官方 Kimi Logo 只使用原始比例与原色，不把 Logo 本身染成版画色。

## 6. `regions.json` 与配准要求

**不能复制原 `regions.json`。**原文件按 1086×1448/1254×1254 的原人物坐标编写，我们的是 2048×2048 及不同裁切，姿势也不同。

至少重新测量：

- `f_bust`：figure、face、chin、flower/brooch、avatar/bust crops；
- `f_reach`：figure、face、palm、hand、chestHand、band；
- `f_eye`：figure、eye、chin，以及镜像后的眼睛中心；
- `cat_bust`：figure、ears、flower/chin；
- `cat_paws`：paws、tail、eyes；
- 男性化变体：各自 figure/face/chin 和 `REGISTER` 缩放、偏移。

`art.fit()` 中 `REGISTER` 也必须按新图实测，不能沿用 boy/man/cat 的原值。

## 7. 品牌与文案替换点

已定位的直接名称依赖：

- `src/components/chat.js`：`brand = 'Claude'`、composer 的 `label = 'Claude'`；
- `src/scenes/01_boot.js`：角色卡 `name`；
- `src/scenes/10_error.js`：单独 `Claude` 文本；
- `src/scenes/13_shutdown.js`：composer 标签与角色卡 `name`；
- `src/scenes/overlay.js`：Anthropic/Claude 声明；
- `docs/v4/PLAN.md` 与片尾 credits：改为本复刻版的实际来源说明。

其他聊天内容以保留原叙事为主，不逐句重写。声明应改成：非官方同人复刻，与 Moonshot AI、Mili、Nyankomint 及原作者均无关；保留原仓库和原视频链接、MIT 版权说明、Mili 歌曲信息与 AI 生成内容说明。

## 8. 首批复刻样片

### A. `c1-happy`

- 时间：**66.34–69.34 秒**（3 秒）
- 验证：04 是否适合原图片消息构图、掌心区域、三墨显影、Kimi 蓝与暖色界面。
- 前置：04 的三墨版、palm/hand 区域、透明与下缘检查。

### B. `alone-eye`

- 时间：**124.73–125.65 秒**（0.92 秒）
- 验证：07v2 的近景、镜像、睁眼瞬间与原片情绪是否匹配。
- 前置：07 的三墨版、镜像与 eye/chin 区域。

先 A 后 B。A 通过后再做 B；两个都通过才进入批量 87 镜替换。男性化变体不阻塞这两个样片。

## 9. 实施顺序

1. 新建 `kimi-mv-replica`，复制原工程代码与已验证音频/歌词；
2. 建立 `assets/character-kimi`，先做 01、04、07 三墨资产和最小 regions；
3. 修改 `paths.art`、三墨种子、Kimi 品牌名与初步色板；
4. 渲 A、检查并修正，再渲 B；
5. 补 06/08 及男性化变体，完成其余角色相关镜头；
6. 批量替换全部镜头并做整片音画、闪光、缺帧和视觉验收。

不要先渲全片再检查角色配准。

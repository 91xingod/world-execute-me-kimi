# kimi-mv-replica — 早期制作与换角笔记（历史归档）

> [!NOTE]
> 本文档为项目早期开发阶段的原始工程笔记（历史归档，保留供参考）。其中部分早期方案（如 Kimi 蓝配色、早期侧脸占位图等）已在后续迭代中全面升级为紫灰主色板、全新三墨/全彩立绘与月相星盘等最终效果；最新定稿说明请以 [README.md](README.md) 与 [docs/kimi/KIMI-MV-AGENT-HANDOFF.md](docs/kimi/KIMI-MV-AGENT-HANDOFF.md) 为准。

这份工程是 `world-execute-me-reference/world-execute-me-lyric-mv-main/` 的副本（原仓库未改动），
按 `KIMI-MV-REPLICATION-MAP.md` 的路线做：**保留原片 14 段 87 镜的镜头、切点、歌词时间、动效、排版和叙事结构，
只换主角、三墨种子、品牌名和色板。**

不采用 `KIMI-MV-STORYBOARD.md` 的重拍方案。

## 1. 改了什么

| 文件 | 改动 | 为什么 |
| --- | --- | --- |
| `config.json → paths.art` | `assets/character` → `assets/character-kimi` | 新角色独立目录，不碰原 Claude 剪影 |
| `config.json → video` | `3840×2160` → `1920×1080`，60 fps | 交接规格是 1080p60；分辨率只改采样密度，虚拟坐标仍是 1920×1080 |
| `config.json → palettes` | `on` / `warm` / `error` / `errWarm` 的 `me` / `meHot` / `meDim` / `bloom` 换成 Kimi 蓝家族 | 原片"橙色 = AI"的语义整体换成品牌蓝 |
| 同上 | `errRed` 里她本人 `#F4F0E6` 米白；`errCream` 用 `#002F5B` 深蓝；`ash` 用低饱和蓝 | 满场红里蓝色会糊，米白保住可读性；灰化时蓝按比例褪 |
| 同上 | 她的墨：**紫灰** `on.me #9B94B8` / `warm.me #A79FC4`，hot `#BDB6D8` / `#C9C2E0`，dim `#4A4560` / `#585370`；`errCream.me #3E3A52`、`ash.me #6E6A80` 同步 | 验收定稿：不再用品牌蓝，改用娘化 Kimi 发色里的低饱和紫灰；界面米白、暖底与红色语义一律不动 |
| 同上（未动） | `bg` / `panel` / `raised` / `text` / `sub` / `err` 全部保持原值 | 界面米白、暖底、红=错误的语义是原片叙事的一部分 |
| `src/engine/art.js` | `INK_RGB` → `#F4F0E6` / `#007CFF` / `#101820` | 原种子（cream / orange / near-black）会把 Kimi 的深蓝拆到米白+黑，三墨全错版 |
| `src/engine/art.js` | `REGISTER` → 全部 `[1, 0, 0]` | 资产都按原画幅重建；boy/man 占位就是 01 本身；cat 的配准待实测（见 §4） |
| `src/components/chat.js` | `brand` / `label` 默认 `'Claude'` → `'Kimi'` | 侧栏品牌名、composer 右下角模型标签 |
| `src/scenes/01_boot.js` | 角色卡 `name: 'Kimi'` | 片头身份卡 |
| `src/scenes/10_error.js` | 单独那段 `Kimi` 文本 | err-drawer 里的名字 |
| `src/scenes/13_shutdown.js` | composer 标签 + 角色卡 `name` | 关机段 |
| `src/scenes/overlay.js` | 片尾声明四行 | 非官方同人复刻；与 Moonshot AI / Mili / Nyankomint / 原作者无关；保留原仓库 MIT 与歌曲信息；说明角色图为 AI 生成 |

**没改**：每一场场景文件（`src/scenes/*`）的构图、时序、动效、过渡、`cues`、`plates_*`；
`data/`（音频特征、歌词时间）、`音频&歌词/`、`export/`、`tools/check_*.py`。
`05_chorus.js` 的 `c1-happy` 一个字没改——它通过 `art.region('f_reach','palm')` 拿掌心，靠的正是新 `regions.json`。

## 2. 角色资产（`assets/character-kimi/`）

引擎只认 8 个固定名字（`INK_NAMES`），所以 8 张都要在，全部按原片画幅重建：
bust 类 1086×1448，眼特写 1254×1254。这样场景里 `1086 / 1448` 的常量、`regions.json` 坐标系、
`art.fit()` 的配准全部沿用原坐标系，不用改任何场景代码。

| 资产 | 源图 | 裁切（源像素） | 头高/画幅 | 说明 |
| --- | --- | --- | --- | --- |
| `f_bust` | `01-neutral-magenta-final/01_neutral_cutout.png` | 388,0,1272,1696 | 41 % | 正面胸像，切在胸口 |
| `f_reach` | `kimi-generated/replica-3ink/01_3ink_v4_recolor.png`（百炼 `bl image edit` 换色版） | 无（白底已 key 透明） | 39 % | 脸 + 张开的掌心都在画内，手在左下 |
| `f_eye` | `kimi-generated/replica-3ink/07_eye_3ink_v1.png`（单眼极近特写） | 无 | — | 一只眼塞满画面，脸满版 |
| `f_profile` | `06_back_transparent.png`（**全彩原图**，只裁切） | 0,0,1024,1365 | 39 % | 06 是全身背影，取头肩 |
| `cat_bust` | `08_cat_transparent.png`（**全彩原图**） | 673,0,675,900 | — | 猫耳 + 头 |
| `cat_paws` | 同上（**全彩原图**） | 350,0,1350,1800 | — | 头 + 双爪 + 尾巴 |
| `boy_bust` | `kimi-generated/replica-3ink/boy_bust_3ink_v1.png`（`bl image edit` 少年变体） | 无（白底抠透明，**不压三墨**） | 40 % | 短发、西装，米白发；与 f_bust 硬切对齐 |
| `man_bust` | `kimi-generated/replica-3ink/man_bust_3ink_v1.png`（成年男性变体） | 124,0,1382,1843（白底抠透明，**不压三墨**） | 40 % | 宽肩、短发，只作淡影 |

三墨由**引擎自己分**（`art.js` 的 `_prepareInk`）。是否需要先压三墨**按图定**（见 `tools/replica/README.md`）：
层次多的图（01 / 06 / 08 / 少年 / 男性变体）只抠底、喂全彩原图；已经很干净的换色图（`f_reach` / `f_eye`，离三墨超标 < 5 %）
先压三墨更硬。两边都实测过，对照图在 `export/boy_bust.pipeline-AB.png` 与 `export/f_reach.pipeline-AB.png`。

### 角色图迭代记录（f_reach 这一张）

`f_reach` 是第一个决定"人物像不像"的资产，前后试了四张（都存 `kimi-generated/replica-3ink/`）：

| 版本 | 做法 | 结果 |
| --- | --- | --- |
| `01_3ink_v1` | 只给 01 当参考，要求严格三墨 | 构图不对（自己加了书和碗），金色第四色，淡蓝渐变 |
| `01_3ink_v2_pose` | 01（身份）+ 原片 f_reach（姿势构图）双参考 | 姿势对了，人物还是她；仍有金色与渐变 |
| `01_3ink_v3_bluehair` | 在 v2 基础上要求"头发实心蓝" | **人物被重画**：发型变了，不可用 |
| `01_3ink_v4_recolor` | **以 v2 为底图只做换色**，明确"不许改任何形状" | 采用：发型/头饰/脸/姿态全保持，头发实心蓝、暗部近黑，离三墨超标只剩 4.9 % |

教训写在这里，免得下次重犯：**要"同一张图换色"，就把上一版当底图做 edit，并且明写"不许改形状"**；
一旦把配色要求写成"重新画一张"，模型会连人物一起重画。

生成的图是白底，导入前由 `plate3 --key-white` 从四边泛洪抠掉（阈值 244，米白衣 230 不受影响），
再压三墨、量坐标。

`regions.json` 是**实测**的，不是抄原片的（原片按 1086×1448 的 Claude 剪影写，姿势和裁切都不同）。
关键一条：`f_reach.palm = [908, 879]`，正好落在 04 掌心自带的空心心形轮廓上，所以用户那颗心是"填进她掌心的心"。
核对方法：`node tools/replica/check-regions.mjs assets/character-kimi f_reach` 会把每个区域画回图上。

## 3. 首批样片：`c1-happy`

- 文件：`out/c1-happy_66.35-69.35_1080p60.mp4`
- 规格：3.000 s / 180 帧 / 1920×1080 / 60 fps / H.264 + AAC 320k
- 轨道起点：**66.35 s**——镜头切点在 66.34 s，60 fps 下 66.34 落在两帧之间（3980.4），
  第一帧取切点后的 3981 帧，所以样片里不含上一镜（`c1-kw2`）的尾巴。
- 音画：片段音轨与源曲 `66.333 s` 起的三秒做互相关，**最佳偏移 0 采样（0.00 ms），相关系数 0.9999**。
- 安全检查（`tools/check_flash.py`）：一般闪烁最差 1 秒窗口 0.5 次（上限 3）；饱和红 0 次；无单帧跳变 → PASS
- 对照图：`export/c1-happy.compare.png`（上＝原片，下＝Kimi 复刻，同一批时间点 66.5 / 67.5 / 68.5 / 69.3）

复现：

    cd kimi-mv-replica
    node export/export.mjs --start 66.35 --end 69.35 --width 1920 --height 1080 --fps 60 \
      --out out/c1-happy_66.35-69.35_1080p60.mp4

### 这一镜里验证到的东西

- 04 的伸手姿势装得进原片那张 3:4 图片卡，脸和掌心都没被切掉（手掌在画幅右侧，原片在左侧）；
- 三墨按 kick 逐层显影（蓝 → 黑 → 米白）正常，每层下扫的那道亮边也在；
- Kimi 蓝在 `warm` 状态里能同时当"她的话"和"她的画"，与界面米白不打架；
- 掌心坐标准，心、`1` 反馈片和粒子都落在手上，不压字、不出画。

## 3b. 第二批样片：`alone-eye`

- 文件：`out/alone-eye_124.88-125.65_1080p60.mp4`，46 帧 / 0.767 s / 1080p60
- 切点实测在 **124.88 s**（`09_alone.js` 里 `DARK = Bt(269.5)`），不是 MAP §8 写的 124.73——
  124.73–124.88 那 0.15 s 还属于上一镜（`alone-empty`），所以样片从切点起算。
- 这一镜调色板是 `off`（灰阶），颜色不起作用，要验的是**构图 / 镜像 / 睁眼时机**。
- 为这一镜新做了 `f_eye`：`kimi-generated/replica-3ink/07_eye_3ink_v1.png`（`bl image edit` 以 07 为原型，
  单眼极近特写）。原来的 07 整张脸满版后眼睛太小、对比被冲淡，和原片"一只眼塞满画面"不是一个力度。
- 正则化：`art.inks` 始终 `flip: true`，且从最后一声呼喊起用 `src/scenes/shared.js → EYE` 的固定配准。
  新资产的眼睛在 1254 画幅的 `[600, 555]`，镜像后映射到那段配准里的屏幕坐标 **`[914, 802]`**，
  所以 `EYE.eye` 从 `[712, 748]` 改成了 `[914, 802]`（其他用到 `EYE.eye` 做虹膜圆心/文字窗口的镜头随之自洽）。
- 帧差自检：45 个帧差里只有第 1 帧是 101（切点本身，暗场→亮脸），其余全部 ≤ 9，无单帧跳变。
- `tools/check_flash.py` 跑不了这么短的片段（它按 1 秒窗口统计，会 numpy 空序列报错）；这一镜没有闪，
  `enter: { type: 'cut' }`，不必按闪烁片处理。

## 4. 已知差异与待办1. **`f_bust` / `f_profile` / `cat_bust` / `cat_paws` 还是"白发"那套**（01 / 06 / 08 的三墨版）。`f_reach` 与 `f_eye` 已经换成蓝发三墨，**批量之前必须把剩下这几张也换色统一**，否则她会在同一部片里一会白发一会蓝发。做法同上：`bl image edit` 以原图为底图、只换色不改形状。
2. **`boy_bust` / `man_bust` 已换成真图**（短发少年 / 宽肩成年男性，米白发），`REGISTER` 按头高实测为 `[1.031,-34,-5]` / `[1.035,-58,-26]`；`pre2-gender` 的 F→M 硬切已渲图确认对得上。
3. **`cat_bust` / `cat_paws` 未做配准**（`REGISTER` 先给 1:1）。做 `v2-cat` 之前必须实测猫耳与 f_bust 的对位（MAP §6）。
4. **`f_profile` 用 06 的背影**代替原片的低头侧脸，情绪接近但构图不同，每个用到它的镜头要单独裁。
5. **房间光由橙转蓝**是 MAP §5 的直接结果（`page()` 用 `meDim` 打光）。如果验收时想保"暖房 + 蓝人"，只改 `config.json → palettes.warm.meDim` 一处即可回退。

## 5. 目录

    kimi-mv-replica/
      assets/character-kimi/     8 张三墨资产 + regions.json + manifest.json + measured.json
      src/                       原工程代码（art.js / 品牌名 已改）
      export/                    原导出管线（Playwright + ffmpeg，未改）
      data/ audio/ 音频&歌词/     原工程已验证的音频特征与歌词
      out/                       样片
      tools/replica/             Kimi 换角资产流水线（见其 README）
      docs/                      原工程文档（v4 的 PLAN.md 顶部加了复刻说明横幅）

## 6. 本机环境的两处偏离（复刻时踩过）

1. **ffmpeg 是 2018 年的构建**（`N-92722-gf22fcd4483`），`adelay=...:all=1` 这个 4.2 才有的写法它不认，
   整片导出会直接失败（`Option 'all' not found`）。`export/export.mjs` 已改成逐声道写法
   `adelay=220500S|220500S`（`features.meta.channels` 决定写几组），新旧 ffmpeg 都能跑。
   顺带：`node_modules/ffmpeg-static/ffmpeg.exe` 是坏的（不是 Windows 可执行文件），不能用，只能走系统 ffmpeg。
2. **本机没有 Chrome**，只有 Edge；`export.mjs` 的浏览器尝试链是 `chrome → msedge`，落到 msedge 正常，
   GPU 是 ANGLE/D3D11（RTX 5060 Ti），不是软件渲染。

整片渲染：

    node export/export.mjs --width 1920 --height 1080 --fps 60 --out out/world_execute_me_kimi_1080p60.mp4

约 8 fps，13017 帧 ≈ 26 分钟。

## 7. 月相：把"思考动画"从 Claude 的星芒换成 Kimi 的月

原片的思考指示器是十二花瓣星芒（`motif.js` 的 `spark()`）——那正是 Claude 的 spinner 形状。
Kimi（Moonshot = 月之暗面）的思考指示是**月相循环**（`kimi-cli` 里就是个 moon spinner）。所以在复刻里：

| 位置 | 改动 |
| --- | --- |
| `motif.js` | 新增 `moon()`（按相位填充的月面，含未照亮的暗盘）、`thinkingMoon()`（相位循环）、`moonTips()`（月缘上的 n 个点）；`thinking()` 改为画月亮，旧星芒版保留成 `thinkingSpark()` 备查 |
| `01_boot.js` | 启动加载器：月亮随百分比从新月长到满月（原来是花瓣逐个点亮）；"新对话"空窗中央：暗新月 |
| `02_title.js` | 标题那颗（压在 launch command 上）改成月亮；`chat-open` / `chat-type` 空窗中央那颗改成月亮；`chat-think` 的 spinner 是月亮，并且**一路长到满屏都是月亮**（不再中途换成花瓣） |
| `03_verse1.js` | 点阵的 12 个点改成从**月亮边缘**取（`moonTips`），开场那一下是月亮淡出、把边缘交给点阵（原来是从花瓣尖飞出去） |
| `chat.js` | 侧栏品牌图标（"Kimi" 左边）与消息头像：小月亮 |

月亮全是代码画的，颜色走调色板角色，所以灰阶段、错误红段会自动跟着变，没有引入任何图片素材。

**仍然保留星芒的地方**：`burst()` 的 32 处撞击/点击爆点——月牙＋环、纯细环两种替代都渲给用户看过，
用户选择**保留花瓣**（它只闪 0.2–0.5 秒，读起来是"被点到了"，不是 logo）。`burst()` 内留了 `BURST_STYLE`
开关（`petals` / `moon` / `ring`），想换是一行；`04_pre1` / `07_pre2` / `plates_*` / `climax` 里当作"她的花饰"印出的星形也保留。

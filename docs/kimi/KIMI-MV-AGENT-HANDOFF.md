# 接手须知 — Kimi MV 原工程复刻

> 写给下一个接手的 agent。先读这份，再读 `kimi-mv-replica/REPLICA.md`（工程细节）和
> `KIMI-MV-REPLICATION-MAP.md`（原始替换方案）。读完你应该能直接渲、直接改、不会把已经定下的东西推翻。

## 0. 一句话现状

`kimi-mv-replica/` 是原片工程（`world-execute-me-lyric-mv`）的副本：14 段 87 镜、切点、歌词时间、动效、排版
全部保留，只换主角（Claude 拟人 → 娘化 Kimi）、品牌名、色板和"她的标记"（星芒 → 月相）。
**整片已经能用一条命令渲完**，现在处于"逐镜审美修正"阶段。

## 1. 什么是现行的，什么是废弃的（最容易搞错的地方）

| 东西 | 状态 |
| --- | --- |
| `out/world_execute_me_kimi_1080p60.mp4` | **现行纯净母版**（3:37，13,017 帧，530.6 MB，2026-11-29 已含下方 1–23 全部修改并通过 `check_flash.py`）；另附高码率硬字幕版 `out/world_execute_me_kimi_1080p60_zhsub.mp4`（586.1 MB，CRF 15）与外挂字幕 `world_execute_me_kimi_zh.srt/.ass` |
| `kimi-mv-replica/REPLICA.md` | 现行工程说明（改动清单、资产表、环境坑、月相一节） |
| `kimi-mv-replica/IMAGE-SPECS.md` | 生图要求模板（三墨色值、禁止项、构图约束） |
| `kimi-mv-replica/tools/replica/README.md` | 资产流水线 + "压不压三墨"的判据 |
| `export/*.png` | 每次取舍的证据图，**注意有的是一次性试作**（见下） |
| `export/palette-options-with-blue.png` | 试验。**蓝色方案已废弃**，现行是紫灰 |
| `export/burst-options.png` | 试验。替身方案（月牙＋环 / 细环）**未采用**，花瓣保留 |
| `KIMI-MV-STORYBOARD.md`、K059–K060 | 旧路线（重拍）。**不作为制作依据** |

## 2. 资产台账（`assets/character-kimi/`，10 张三墨 + 1 张原画）

引擎只认 `src/engine/art.js → INK_NAMES`（三墨）与 `RAW_NAMES`（纯原画）里的名字，所以**加资产必须同时改对应数组**，并把文件放进目录。

| 资产 | 来源 | 构建 | 用在 |
| --- | --- | --- | --- |
| `f_bust` | `01-neutral-magenta-final/01_neutral_cutout.png` | 裁 388,0,1272,1696 → 1086×1448，**全彩原图不压色** | 她的默认形象，两个段落的多数镜头 |
| `f_bust_proof` | `replica-3ink/f_bust_proof_v1.png`（`bl image edit` 生成） | 同上，三墨压色+清白边/发缝白洞；**无脸**：脸是一整块近黑，只留一条米白下巴线 | `v2-proof`、`pre2-trance`、`cx-bust`、`cx-fall` |
| `f_reach` | `replica-3ink/01_3ink_v4_recolor.png` | 白底抠透明 → **压三墨**（4.9 % 偏色，压完更硬） | `c1-happy` 前 3 遍印版、留手镜头 |
| `f_reach_color` | `replica-3ink/f_reach_color_v1.png`（基于 `f_reach` + `f_bust` 风格上色） | `RAW_NAMES` 原画加载，1086×1448 像素对齐（IoU 96.1%），保线稿抠白底 | `c1-happy` 第 4 遍刷色变全彩、`c1-trap` 缩略图 |
| `f_eye` | `replica-3ink/07_eye_3ink_v1.png` | 单眼极近特写，压三墨，1254×1254 | `alone-eye` 独处睁眼 |
| `f_eye_climax` | `replica-3ink/07_eye_3ink_v2.png`（GPT 三墨丝网版画风） | 1920×1080 压三墨（米白 9.7% / 紫蓝 60.5% / 近黑 29.8%） | `11_count` 倒数字母镂空、`cx-eye` 高潮特写、`cover` |
| `f_profile` | `replica-3ink/f_profile_3ink_v2.png`（生成） | 1086×1448 压三墨+抠白底与闭合发缝洞（低头向左三墨版画侧脸） | `left-offline`、`left-isolation`、`09_alone`、`12_outro` |
| `cat_bust` / `cat_paws` | `08_cat_transparent.png` | 两个裁切，全彩 | verse 2 猫化 |
| `boy_bust` | `replica-3ink/boy_bust_v2.png`（生成） | 白底抠透明，**不压色**（银白短发 + 深午夜蓝西装，风格对齐 01） | `pre2-gender` 的 F→M 硬切 |
| `man_bust` | `replica-3ink/man_bust_3ink_v1.png`（生成） | 裁 124,0,1382,1843 | 三重错位的淡影 |

`regions.json` 全部是**实测值**（`tools/replica/check-regions.mjs` 会把区域画回图上核对）。
`REGISTER`（`art.js`）是 1:1（`f_bust_proof`/`cat`）或实测（`boy_bust [0.90, 63, 32]`、`man_bust [1.035,-58,-26]`）。

**"压不压三墨"按图定**：离三墨超标 < 5 % 的图（v4 换色版、眼特写）先压更硬；有真实灰阶层次的图（01/06/08/少年/成年）
只抠底、喂全彩，让引擎自己拆。两边都试过，对照图在 `export/*.pipeline-AB.png`。

## 3. 决策记录（为什么这样，以及怎么改回去）

1. **配色 = 紫灰**（`on.me #9B94B8`、`warm.me #A79FC4`、`meHot #BDB6D8/#C9C2E0`、`meDim #4A4560/#585370`）。
   用户在"品牌蓝 / 淡紫 / 紫灰 / 藏青"四轮对比后选了紫灰（取自娘化 Kimi 发色）。界面米白、暖棕底、红=错误一律没动。
   改回蓝色只需改 `config.json → palettes` 的 `me/meHot/meDim/bloom`。
2. **她的标记 = 月相**（Kimi = 月之暗面）。`motif.js` 里 `moon()` / `idleMoon()` / `thinkingMoon()` / `moonTips()`；
   `thinking()` 现在画月亮，旧的星芒版保留成 `thinkingSpark()`。
   - 空对话的大月亮：`idleMoon` 9 s 一轮完整月相 + 呼吸；
   - "Thinking" 小标记：`thinkingMoon` 在**半月↔满月**之间摆（不进新月，否则小尺寸像在闪）；
   - 长成满屏那颗：随放大收敛到满月，第 3 段点阵由 `moonTips` 从月缘取点；
   - 滑杆圆点、消息头像、侧栏品牌、关机加载器、错误段标记、`Shared memory` 合体图、`STIMULATIONS`/`EXECUTION` 版画：都是月亮。
3. **撞击/点击爆点保留花瓣**（`burst()`，32 处）。试过"月牙＋环""纯细环"，用户看过对比后选保留花瓣。
   开关在 `motif.js → export const BURST_STYLE = 'petals' | 'moon' | 'ring'`，切换不碰任何镜头代码。
4. **`f_bust_proof` 是专为"缺版"镜头做的**：原片那个角色本来无脸，抽掉米白版就剩"彩色头发 + 黑洞脸"；
   我们的 `f_bust` 有脸，抽掉米白版会让太阳从眼睛透出来，读成"紫色大头笑脸"。
5. **圆形裁切**：她的胸像是**齐腰直切**的，直接贴在面板中间会露出直角边（`pre2-gender`、`pre2-trance` 都踩过）。
   现在这两处都裁进那个"纸灯光"圆里，读成圆形肖像/牌位。
6. **`pre2-day` 的太阳与人物**：圆盘 + 十二根**三角射线**（不是花瓣）；拖到 PM 时太阳交叉淡化成**月亮**（阴影射线按 `(1 - mk)²` 同步淡出，不再残留黑刺）；人物改用女性 Kimi `f_bust`，放大至 `bust: 620` 并裁在地平线以上，且随 AM→PM 进度 `u` 连续渐暗直至黄昏剪影。
7. **紫灰辉光门槛**：`config.json → glow.satKnee` 由 `[0.28, 0.62]` 下调至 `[0.10, 0.24]`，让低饱和紫灰（饱和度 0.13–0.20）重新触发 WebGL 辉光，同时米白界面字保持锐利不糊。
8. **`out-formula`（3:05）笔尖**：`plates_love.js:233-243` 从 12 瓣星芒换成发光月亮，月相随爱心曲线绘制进度 `kk` 从细残月（`0.09`）连续盈满至满月（`0.50`），在爱心闭合瞬间正好圆满，并保留投影。
9. **`pre2-trance` 踩点与收拢形态**：`07_pre2.js` 将 `steps` 从 `tranceA/B` 改为与字幕/人声起始同步的 `tranceWordA/B`（`101.59s` / `102.52s`），`settle` 调整为 `[cBack - 0.35, cBack - 0.12]`；`plates_pre2.js` 在每次踩点加入相位步进与缩放脉冲，全程保持紫发 `f_bust_proof` 三色板并在结尾原地归零重合（不再切换人物）。
10. **`c1-trap` 背景大 Kimi 强制位图模式**：`05_chorus.js:206` 给 `f_bust` 加上 `vector: false`，避免镜头初段放大超过 `MAX_UNTREATED (1.75)` 时落入粗糙矢量路径而在拉远中途突然跳回位图。
11. **`f_bust_proof` 白边/发缝白洞清除与 `v2-proof` 自然轮廓分块拼合**：`plate.mjs` / `build-character.mjs` 增加 `trimBorder: 4` 与发缝 `keySeeds` 彻底清除 `f_bust_proof.png` 四周白边与闭合白洞；`art.js` 新增 `inkGroups()` + `pathClip()` 按连通形状自然轮廓分组；`plates_verse2.js` 中 `plateProof` 改为纯黑无脸剪影基底 + 双层神圣光环，紫灰长发整片完整从上方微缩降临，米白层按 8 组完整独立形状（发带、月牙三角 K 发饰、立领、胸前衬衫、左右肩蕾丝、左右袖摆）沿真实轮廓从四面八方飞入，在 `EXISTENCE` 一拍锁死并触发神光环脉冲。
12. **`cx-eye` 与 `11_count` 换用三墨丝网版画新特写 `f_eye_climax`**：新增 1920×1080 丝网飞白三墨版画资产 `f_eye_climax`（`07_eye_3ink_v2.png`，娘化 Kimi 荷叶边发带 + 右上角月牙三角 K 蝴蝶结音符 + 针尖小瞳孔 + 褶皱立领肩线），更新 `shared.js` `EYE`（`eye: [974, 455]`）与 `11_count.js` / `12_chorusx.js` 使 `161.88s → 162.81s` 无缝一镜衔接，并将瞳孔世界收到 `ir = 10` 完整保留针尖小瞳孔的冷冽眼神。
13. **彻底清除背景墙残余 Claude 菊花**：`src/components/chat.js:69-70` 将 `room()` 右上和左下两处暗色 `spark()` 替换为 Kimi 的暗调月相（`idleMoon` / `moon`）配细轨环。
14. **玻璃背后 Kimi（`glassFigure`）改用柔和原画**：`art.js` 缓存 `raw` 原图并支持 `art.picture(..., { filter })`；`kit.js:147` 改用原版 `f_bust` 柔和灰阶/低饱和滤镜融入玻璃后（覆盖 `01_boot` / `02_title` / `10_error` / `13_shutdown`），消除原先强压二墨+踩破矢量阈值导致的五官斑块与锯齿。
15. **`f_reach` 头发闭合白洞抠净**：`build-character.mjs` 给 `f_reach` 加上左右发缕区域的 `keySeeds`，清除了 `01_3ink_v4_recolor.png` 头发与肩袖之间的 15 块闭合纯白背景缝隙（同步修复 `c1-happy` 与 `left-away`）。
16. **`cx-bust`（`166.50s`）换用无脸版 `f_bust_proof`**：`12_chorusx.js:233` 改为 `f_bust_proof`（`vector: false`），让死循环代码真正滚在无脸黑面孔上，配合红紫错版与背后字符地球+日轮拉满庄严压迫感。
17. **`f_profile` 替换为低头左侧脸三墨版画新图 `f_profile_3ink_v2`**：对齐原片侧脸情绪构图（低头面向左侧、刘海遮眼、荷叶边发带 + 月牙三角 K 蝴蝶结音符 + 长卷紫灰发 + 褶皱立领与胸口 K 徽章），同步升级 `left-offline`、`left-isolation`、`09_alone` 与 `12_outro`。
18. **`cx-fall`（`173.88s`）嵌套窗口换用无脸版 `f_bust_proof`**：`plates_chorus.js` 的 `windowBox` 增加可选 `fig` 参数（默认仍为 `f_bust`，保持第一段副歌 `c1-kw4` 不变），`12_chorusx.js:180` 传入 `fig: 'f_bust_proof'`，让高潮坠落段的无限套娃窗口与前镜 `cx-bust` 保持一致的紫灰发+无脸黑面孔压迫感。
19. **`c1-happy`（`"what do you look like?"`）增加第 4 遍掌心爱心涟漪扩散变全彩**：新增原位像素对齐全彩资产 `f_reach_color`（接入 `art.js → RAW_NAMES` 与 `build-character.mjs`）；`05_chorus.js` 在 `Bt(144) 紫 → Bt(145) 黑 → Bt(146) 米白` 机械三遍扫描之后，于 `Bt(147)` 用户点亮掌心爱心的同一拍以掌心为圆心扩散双层柔光涟漪环（0.36s），将三墨版画由掌心染活成全彩 Kimi，并同步更新 `c1-trap` 聊天缩略图。
20. **侧栏左下角用户名为 `xingod`**：`src/components/chat.js:107` 将 `sidebar()` 默认 `user` 由 `'you'` 改为 `'xingod'`，同步更新全片所有带侧栏界面的头像首字母（`X`）与用户名显示。
21. **片尾声明升级为中英双语并更新仓库地址为 `github.com/91xingod/world-execute-me-kimi`**：`src/scenes/overlay.js:74-100` 改为上简体中文 + 细分隔线 + 下英文对称居中排版（含 `xingod` 署名、本仓库地址与上游 MIT 改编致谢），并在 `config.json` `tcSans` 预加载全部中文字符。
22. **片头 5 秒警告页改为简体中文并对齐英文语义**：`config.json` 中 `safety.warningLine` 与 `fonts.cjk → tcSans.text` 改为 `注意：本片含高对比闪烁与强光，可能影响光敏感观众`。
23. **清除全片最后一处 Claude 菊花：`climax.js` `sunburst()` 改为 Kimi 月相星盘光环**：`src/scenes/climax.js:131-170` 移除 `spark()`，改绘三层同心星轨环 + 32 道星盘刻度 + 8 枚环绕公转的月相圆盘，同步升级 `cx-bust` 与 `cx-hand`。
24. **`alone-eye`（`124.89s` `DISHEARTENED`）换用冷灰阶新版 `f_eye_climax`**：`src/scenes/09_alone.js:196,330-335` 替换旧版粗线条 `f_eye`，以 `off` 冷灰阶三墨渲染新版丝网版画 `f_eye_climax`（`vector: false` + 聚焦眼眸的微推镜头），与高潮 `cx-eye` 实现跨段画风统一与宿命伏笔呼应。
25. **原生 2K 60fps 成片交付（裸片 + 硬烧中字版）**：`config.json` `export.x264` 预设由 `slow` 调整为 `medium`（保留 `crf 16`）；导出原生 `2560×1440 @ 60fps` 裸片 `out/world_execute_me_kimi_2k60.mp4`（838.65 MiB，32.1 Mbps，13,017 帧，`check_flash.py` PASS：general 2.5/3、red 0.0/3、pops: none），并以 `libx264 -preset fast -crf 15` 烧录中字版 `out/world_execute_me_kimi_2k60_zhsub.mp4`（967.57 MiB，37.1 Mbps）。

## 4. 未完清单

**已知未改（未定）**

- `plates_chorus/love/pre2` 里当作"花饰"印出的星——未定。

**下一步（用户会一个个提）**

- 每提一条：改 → 渲受影响的时间段（`--start/--end`，960 或 1920）→ 出静帧给用户看 → 记进这份清单。
- 用户攒够一次后说"渲染一下"，就整片一次性重渲（不要拼接）。

## 5. 环境与命令

```powershell
cd kimi-mv-replica

# 整片（约 25 分钟，～7.5 fps，13017 帧）
node export/export.mjs --width 1920 --height 1080 --fps 60 --out out/world_execute_me_kimi_1080p60.mp4

# 单段样片（看改动用）
node export/export.mjs --start 66.35 --end 69.35 --width 1920 --height 1080 --fps 60 --out out/x.mp4

# 静帧拼图（最快的检查方式，别每次都渲视频）
node export/export.mjs --sheet ..\.tmp\qa.png --times 68.6,86.6 --width 960 --height 540 --cols 2

# 资产重建 / 量坐标 / 核对区域
node tools/replica/build-character.mjs
node tools/replica/measure.mjs
node tools/replica/check-regions.mjs assets/character-kimi f_reach

# 安全与同步检查（整片或 ≥1 s 的片段）
python tools/check_flash.py out/world_execute_me_kimi_1080p60.mp4
```

**本机环境坑（都已在代码里绕过）**

- 没有 Chrome，只有 Edge；`export.mjs` 的浏览器链 `chrome → msedge` 落到 msedge，GPU 是 ANGLE/D3D11（RTX 5060 Ti）。
- 系统 ffmpeg 是 2018 年构建，不认 `adelay=...:all=1`；`export.mjs` 已改成逐声道写法。`node_modules/ffmpeg-static/ffmpeg.exe` 是坏的（非 Windows 可执行），不要用。
- `check_flash.py` 按 1 秒窗口统计，**短于 1 秒的片段会崩**（numpy 空序列），这种片段改用帧差自检。

## 6. 踩过的坑（改之前先看）

| 症状 | 原因 | 解法 |
| --- | --- | --- |
| 她的脸变成"紫色大头笑脸" | 抽掉米白版后，脸的皮肤是米白，于是太阳从脸上透出来 | 用 `f_bust_proof`（脸是黑版） |
| 面板中间露出一块直角"照片" | 人物图是齐腰直切，贴在面板中间 | 裁进圆/弧/面板边 |
| 三张脸叠成"浮空的眼睛" | 黑版包含眼睛，三个 bust 错位叠加 | 三块墨都用无脸版 |
| 月亮小尺寸下"在闪" | 相位走到新月就没了 | `thinkingMoon` 只在半月↔满月之间摆 |
| 满月像个纯圆片 | 没有明暗参照 | 走完整月相（前后有弦月），或临时开 `craters` |
| 花瓣仍然出现在某处 | `spark()` 或 `burst()` 的调用点没换 | `grep -n "spark(\|burst(" src/scenes/*.js` |

## 7. 用户的工作方式（很重要）

- 他**一次只提一个问题**，附一张静帧截图；改完要先给静帧，不要直接渲整片。
- 生图前要说明：改哪张、几张、用 `generate` 还是 `edit`（`bl image edit` 以现有图为底图，能保住人物）。
- 他连着看过好几轮"颜色对比"，说明他对**颜色和对比度**很敏感——改色一定要给同一帧的 A/B。
- 他不喜欢"为了换图标而换图标"：能顺带把语义做出来（月亮朝着用户、日落变月亮、缺版印样）他才会满意。

# tools/replica — Kimi 换角资产流水线

这一组脚本只做一件事：把**已验收的 Kimi 角色图**压成原片引擎认的三墨剪影，并给出重建、测量、核对用的工具。
它们不生成角色图，也不改源图（源图在 `../../kimi-generated/`，一直只读）。

需要 `sharp` 与 `pngjs`，从 `kimi-image-tools/node_modules` 借（脚本里写了解析路径），不必在本工程再装一遍。

## 常用命令

    cd kimi-mv-replica
    node tools/replica/build-character.mjs          # 重建 assets/character-kimi 全部 8 张 + manifest.json
    node tools/replica/measure.mjs                  # 量 alpha bbox / 头宽 / 头心，写 measured.json
    node tools/replica/check-regions.mjs assets/character-kimi f_reach   # 把 regions.json 画回图上核对
    node tools/replica/grid.mjs <in.png> <out.png> 64 0                  # 带坐标标签的网格图
    node tools/replica/zoom.mjs <in.png> <out.png> <l> <t> <w> <h> 2     # 局部放大 + 细网格
    node tools/replica/sheet.mjs <out.png> 520 <png...>                  # 资产对照表

## 三墨规则（plate.mjs）

原片引擎（`src/engine/art.js`）把每张图按三墨种子拆成 cream / 角色墨 / 近黑三块版。
Kimi 的源图是彩色插画，所以先在这里**硬分版**成恰好三种颜色，再让引擎去拆——这样拆分是精确的，
不会出现"深蓝被拆到米白+黑"的错版。

    luma < 40                        -> 近黑 #101820 （轮廓、瞳孔、深阴影）
    b - r > 8 且 luma < 210          -> Kimi 蓝 #007CFF （藏青披风、主体色块、冷阴影）
    其余                              -> 米白 #F4F0E6 （白发、脸、手、白衣）

阈值是在 04-reach 上量出来的：藏青披风 luma 约 40–65、b-r 约 55–60；白发 luma 195–240、b-r 约 0；
脸与手 luma 大于 235。分布约 cream 33 % / blue 28 % / black 4 % / 透明 36 %。

## 画幅与裁切

引擎和全部场景代码都按原片画幅工作（bust 1086×1448，眼特写 1254×1254），所以每张资产都裁到这两个尺寸，
场景里的 `1086 / 1448` 常量、`regions.json` 坐标、`art.fit()` 配准全部沿用原坐标系。

裁切表在 `build-character.mjs` 的 `JOBS` 里，逐张写明源文件与裁切框；`manifest.json` 记录实际用的值。
裁切原则：头高占画幅的比例向原片看齐（f_bust 约 42 %、f_reach 约 36 %），
f_reach 必须同时装下发呆的脸与张开的掌心（心要落在掌上），f_eye 把眼线放在 42 % 高度。

## 压不压三墨：按图定

引擎装载（`src/engine/art.js` 的 `_prepareInk`）本来就会把每张图拆成三块版：它按"像素落在哪两条墨之间的混色线上"来分。
所以喂进去的图**不需要**提前压成纯三色，只要背景是透明的。

- **接近三色的图**（离三墨超标 < 5 %）：先压三墨更干净，块面硬、没有脏边。`f_reach`（v4 换色版）就是这样，压过比不压好。
- **有真实层次的图**（灰色过渡、外套深浅、头发阴影，超标 30 % 以上）：**只抠底、不要压**。压成纯三色会把层次提前丢掉，
  头发会变成一块白、脸只剩眼睛。`boy_bust` / `man_bust` 是这样：`--key-white --key-only` 出来的版本比压过的明显更像人。

对照图在 `export/boy_bust.pipeline-AB.png`（上＝只抠底，下＝压三墨）和 `export/f_reach.pipeline-AB.png`（结论相反）。

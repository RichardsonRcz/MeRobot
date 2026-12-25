# 星海市 2D 美术资源

| 内容 | 来源 | 加载策略 |
| --- | --- | --- |
| 维港中心大道 | 内置 imagegen 以确认过的概念图为参考，输出 1672 × 941 的无人街景 | 进入大道时请求 forum-3840.avif |
| 世界图 | 原 world_map.jpg，1344 × 756 | 离开街景时请求 harbour-3840.avif |
| 缩略图 | 同一世界图 | 首屏仅用 harbour-480.webp 绘制小地图 |
| 7 处室内场景（`assets/rooms/`） | 与维港中心大道同风格的手绘 2D 室内插画（`nexus`、`observatory`、`school`、`gallery`、`food`、`mall`、`crystal`） | 进入室内时按需加载 `*-7680.webp`（7680 × 4320），省流或解码失败回退 `*-3840.webp`（3840 × 2160） |

两张原画经过离线 RDN 三倍超分辨率处理（@upscalerjs/esrgan-slim 的 x3 权重），再以 3840 × 2160 输出 AVIF 和 WebP。细节包含算法重建的内容。两个 1920 × 1080 WebP 仅供节流和兼容回退。浏览器无需加载超分辨率模型。切换图片尺寸不会改变 city.js 的逻辑坐标。

街景生成提示词摘要

> Convert the approved concept into a clean empty hand-painted 2D RPG environment plate. Preserve the bakery, teal clocktower, canal, astrolabe fountain, bench, cherry tree and sunlit colors. Remove interface, text, robot and characters. Keep the central compass rose clear. Simplify flowers and retain sharp ink detail.

## 旧版室外 3D 图集

三张原创图集用内置 imagegen 生成，以 WebP 数据打包，便于直接打开本地网页。每张图按左上、右上、左下、右下排列。裁切坐标和材质配置见 ../harbour.js。

## 生成提示词摘要

- surfaces.js — Square 2×2 hand-painted fantasy MMORPG texture atlas. Flat orthographic seamless surfaces, terracotta scalloped roof shingles, cream limestone masonry, honey cobblestone paving, spring meadow with clover. Even lighting, no frames or text.
- facades.js — Four flat orthographic elevations of a sunny timber-frame fantasy town. Shop with striped awning, plaster and chestnut beams with turquoise shutters, gothic stained glass with star motifs, double oak arched gates. Fine watercolor detail, no signage.
- garden.js — Transparent 2×2 fantasy seaside JRPG sprite sheet. Twisting deciduous tree, cherry blossom tree, low flowering shrub and wrought-iron gold lantern with flower basket. Elevated view, crisp ink lines and cool shadows.

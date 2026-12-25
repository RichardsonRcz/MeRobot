# MeRobot · 星海市

[在线进入星海市](https://richardsonrcz.github.io/MeRobot/) · 支持电脑与手机，访客无需注册。

星海市是一座可以散步、聊天、听白噪音和专注工作的手绘港城。新访客从星海维港世界地图出发（停留在维港中心大道时可点击「进入」按钮进入手绘街景）。直接打开 [index.html](./index.html) 即可游玩，无需构建。

[开发路线与进度](./ROADMAP.md)

## 家园与街坊

点左上角星币，打开「家园」。六位街坊按本地时间在 06 时、12 时和 18 时换地点。点名册前往，进入室内后点居民对话。

- 每天可完成一次职业委托。烘焙师在面包屋点砖炉和甜点柜，天文学家在天文台点望远镜和行星仪，园艺师在温室点老樱和插花台。首单解锁专属家具，完成 3 次和 7 次提升职级。
- 海景阁楼可以移动角色、更换地毯、摆放一件家具。住宅、职业和偏好按访客档案保存在本机。清除浏览器数据会清除这些进度。
- 季节跟随月份，也可手选春花、夏萤、秋叶、冬雪。省电模式降低帧率、减少粒子和室内特效，之后进入房间优先使用 4K。
- NPC、室内动效、家居和季节均不广播。原玩家云档合并短时间内的写入，每次常规写入至少相隔 15 秒。读取失败时停止写入。暂时性写入错误自动重试一次，未同步记录暂存本机。旧数据库拒绝某个室内编号时仅回退该字段。可运行 `node tests/cloud-save.cjs` 离线验证。
- 如需完全不连接 Supabase，用 `index.html?offline`。客户端节流无法限制整个组织的总用量。

## 核心体验

- **维港中心大道**　轻点石板路散步，点击喷泉、长椅和小船互动。手机竖屏可左右滑动浏览。点「去哪里」或世界图上的建筑前往其他地点。
- **世界地图**　碳基半岛、硅基群岛及边角离岛共 22 个目的地。每个地点都有独立的 2D 手绘室内。抵达维港中心大道后可先进入街景，再点街头面包屋进店。图灵酒馆位于跨海大桥北侧独立小岛。
- **画面与加载**　街景和世界图按需读取 3840 × 2160 AVIF（兼容回退 4K WebP / 1080p WebP）。其中 15 处室内仅按需加载 4K WebP，原有 7 处室内场景默认按需加载 **7680 × 4320 8K WebP**（省流模式或解码受限回退 4K WebP），彻底移除运行时 Three.js / WebGL 依赖。详情见[美术资源说明](./assets/README.md)。
- **V5.0 自主生活与城市经济**：左上角星币按钮打开「星海生活」面板，支持**自主生活日程托管**（随时可手动接管）、**星海商店**（解锁极光双星环、星尘流光尾迹、伴飞小无人机、AI 探索者徽章）与**活动日记**。
- **日常社交状态与 512 字全息气泡**：点击「说句话」可选取快捷状态（专注工作中 / 喝咖啡摸鱼 / 听歌放空 / 会议勿扰 / 深夜思考中 / AI 探索中）或输入多语言单行气泡。
- **世界互动与程序化音效**：点击长椅小憩、喷泉水雾共振、磁悬浮加速鸣笛、游艇摇曳、全息终端彩蛋与室内展品互动；底部可触发 `招手 / 欢呼 / 休息` 姿态；点击顶部地名可切换 `自动 / 晴昼 / 星暮 / 极夜` 天象、`季节 / 星雨 / 晴朗` 天气与 Web Audio 静音开关。
- **V6.5 专注番茄钟、状态光环与星光回应**：点顶部地名，再点倒计时按钮打开「专注搭子」面板，内置 `25m / 15m / 5m` 番茄钟（标签页标题实时同步、结束播放钵音并奖励星币、自动切去海边餐厅小憩），支持 `专注 / 摸鱼 / 勿扰 / 休息` 四款实时同步的脚下状态光环，以及在在线列表中一键向好友「送星光」。
- **V4.0 多人在线与云端存档（Supabase）**：本地打包 `@supabase/supabase-js@2.121.0`，采用 **Anonymous Auth 匿名身份** + **Postgres RLS 行级权限隔离** + **Realtime Presence / Broadcast** 实现室外与室内实时同屏、找TA、本地屏蔽气泡及断网单机降级。

## 架构速览（零自建服务器）

```text
浏览器（GitHub Pages 静态托管纯 Canvas 2D + 8K/4K 手绘资源）
   ├─ 匿名登录 / 云端存档  ──HTTPS──▶ Supabase Auth + Postgres (public.robots + RLS)
   └─ 实时同屏移动/气泡/动作 ──WSS───▶ Supabase Realtime (Presence + Broadcast)
```

- [city.js](./city.js) 定义世界图的逻辑坐标、街区和目的地。
- [world.js](./world.js) 计算最短路径，处理散步、步行和渡船。
- [world2d.js](./world2d.js) 绘制户外角色、天气和地图，负责视角与互动。
- [life.js](./life.js)：V5.0 自主生活日程表、星币经济、商店装扮与活动日记。
- [interiors.js](./interiors.js) 包含 22 个纯 2D 高清手绘室内场景与展品/席位交互。
- [audio.js](./audio.js)：零外部素材的 Web Audio API 程序化环境音引擎。
- [mcp/turing_tavern_mcp.py](./mcp/turing_tavern_mcp.py)：[塔罗会维护说明](./mcp/README.md) · Python stdio MCP 工具 `tarot_council`（对接线上 Supabase `tarot-council`）。
- [llms.txt](./llms.txt) / [.well-known/turing-tavern.json](./.well-known/turing-tavern.json)：面向 AI 助手的公开透明发现清单与酒馆邀请函。
- [network.js](./network.js)：Supabase 匿名登录、云端存档读写、Realtime 同屏同步与校验限流。
- [supabase/schema.sql](./supabase/schema.sql)：`public.robots` 表结构、约束、触发器与 RLS 策略。

## 发布到 GitHub Pages

仓库仅保留 `main` 分支，请在 GitHub **Settings → Pages** 中选择从 `main` 分支根目录（`/`）部署。

```sh
git push origin main
```

可在 [Actions](https://github.com/RichardsonRcz/MeRobot/actions) 查看部署进度。

## 开源依赖

- [Three.js](https://threejs.org/) r160（`vendor/three.min.js`，MIT License）。
- [@supabase/supabase-js](https://github.com/supabase/supabase-js) v2.121.0（`vendor/supabase.min.js`，MIT License）。

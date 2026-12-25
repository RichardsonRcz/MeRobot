# MeRobot 开发路线与进度

更新于 2026-12-24。已完成次世代 2.5D 实时渲染升级（星海市双岛版）。

[在线体验](https://richardsonrcz.github.io/MeRobot/) · [路线图变更历史](https://github.com/RichardsonRcz/MeRobot/commits/main/ROADMAP.md)

## V1.0 晴湾镇像素原型 · 已归档

- [x] V1-01 六个地标与中央广场、访客机器人、路径规划、到达后随机散步、512 字多语言气泡及本地存档。[实现提交](https://github.com/RichardsonRcz/MeRobot/commit/7e693f2)
- [x] V1-02 通过 GitHub Pages 发布，电脑与手机视口验证移动、气泡和刷新恢复。[发布提交](https://github.com/RichardsonRcz/MeRobot/commit/07e2499) · [部署记录](https://github.com/RichardsonRcz/MeRobot/actions/runs/51529509486)

## V2.0 星海市 · 次世代 3D/2.5D 重构 · 已完成

彻底移除 90 年代像素画风、点阵字体与静态拼接底图，升级为离线可运行的实时渲染未来幻想都市：

- [x] V2-01 统一 3D 世界坐标（`city.js`），完整保留原有街区与全部 12 处地标 ID，兼容旧版 `localStorage` 访客存档。
- [x] V2-02 实现连续缩放、平移与 3D 俯瞰旋转（右键 / Shift 拖动），支持一键「城市总览」与定位跟随机器人。
- [x] V2-03 接入本地打包 Three.js r160、GLSL 天空极光与海浪菲涅尔反射着色器、程序化 PBR 纹理（无像素接缝、无限清晰度）。
- [x] V2-04 构建晴湾镇与星穹新区双岛、10 处立体未来地标、发光跨海天桥、环岛磁悬浮列车、空中 AV 飞行器与 3D 伴生机器人（含透明水翼艇）。
- [x] V2-05 实现 `晴昼 / 星暮 / 极夜` 三种实时天象光影切换、磨砂玻璃全息 HUD、矢量 SVG 图标与全息雷达缩略图。
- [x] V2-06 清理未引用的旧版像素素材，提交并发布至 GitHub Pages。

## V3.0 世界交互系统 · 已完成

- [x] V3-01 将原约 1850 行的 `scene3d.js` 拆分为 `landmarks.js`、`interiors.js`、`avatars.js`、`audio.js` 与精简版 `scene3d.js`（预留 `remoteAvatars` 供 V4.0 接入）。
- [x] V3-02 新增 6 个专属 3D 室内微场景（星海美术馆展厅、望星天文台穹顶、星光商场中庭、汉堡餐厅、樱花教室、星晶大厦观景台），平滑淡入淡出并精确返回原入口街道与视角。
- [x] V3-03 实现点击长椅休息、喷泉共振、磁悬浮列车加速鸣笛、游艇摇曳、全息终端彩蛋与室内展品互动，新增 `招手 / 欢呼 / 休息` 姿态与动态表情粒子。
- [x] V3-04 接入零外部依赖的 Web Audio API 程序化环境音（海浪声、室内共振、磁悬浮呼啸、点击玻璃、喷泉与提示音）及持久化静音开关。
- [x] V3-05 新增 `自动` 天象模式（按本地时间流转 `晴昼 / 星暮 / 极夜`）与 `樱花 / 星雨 / 晴朗` 轻柔天气粒子。

## V4.0 多人在线系统（Supabase） · 已完成联调校验

- [x] V4-01 连接 Supabase 项目 `djrcjazhlomofjoamczl`，校验 `public.robots` 表、约束与 RLS 行级权限，并修复 `search_path` 与 `(select auth.uid())` initplan 警告（`get_advisors` 仅保留预期的匿名访问提示）。
- [x] V4-02 本地打包 `@supabase/supabase-js@2.121.0`（支持 `sb_publishable_` key 与 Realtime），编写 [network.js](./network.js) 实现匿名登录、云端存档读写、Realtime Presence/Broadcast 同屏同步、输入校验/限流、室内外共处与断网单机降级。
- [x] V4-03 接入左上角在线人数胶囊、在线访客列表弹窗（「找TA」/ 本地「屏蔽气泡」）、远程机器人平滑插值与头顶名字/气泡（`textContent` 防 XSS）。
- [x] V4-04 在 Supabase 控制台开启 `Allow new users to sign up` + `Allow anonymous sign-ins`，实测双匿名访客写入、互读、越权修改拦截（RLS 0 行）、未登录拦截（401）与非法字段拦截（400）全部通过并清理测试数据。

## V5.0 自主生活与城市经济 · 已完成

- [x] V5-01 新增 [life.js](./life.js)：7 时段一日自主日程表与一键「自主生活托管」开关（随时点击地图即可手动接管）。
- [x] V5-02 接入星币（StarCoins）轻经济循环（抵达地标、室内互动、喷泉/列车/终端/姿态奖励 + 冷却防刷）、星海商店（解锁极光双星环、星尘流光尾迹、伴飞小无人机、AI 探索者徽章）及活动日记。
- [x] V5-03 扩展 `public.robots` 数据库迁移（`coins` / `auto_life` / `cosmetics` / `active_status`），同步更新 `说句话` 日常快捷状态芯片。

## V6.0 幻想浮空街区与 AI 秘密基地 · 已完成

- [x] V6-01 新增第三街区 **云上浮岛 (`aether`, `elevation: 20.5`)**，含倒锥浮空晶岩、反重力核心、漂浮云层、悬空瀑布与两条连接星光商场/望星天文台的斜向发光升空光桥（`walker.flying` 3D 高度插值与升空光环）。
- [x] V6-02 新建 **AI 秘密基地 (`nexus`)**、**星辉圣殿 (`sanctum`)** 与 **云海观星阁 (`aerie`)** 地标，及第 7 个 3D 室内微场景 **AI 秘密基地大厅**（神经网络中枢 + 4 个预留 AI 大模型议事席位）。
- [x] V6-03 扩展全息雷达缩略图、三区切换、`城市总览` 构图与 Supabase 地点/室内白名单约束。

## V6.5 专注番茄钟与日常社交状态 · 已完成

- [x] V6.5-01 新增 [focus.js](./focus.js)：`专注 25m / 冲刺 15m / 小憩 5m` 番茄钟（支持标签页标题倒计时、结束颂钵提示音、自动奖励星币并联动前往云端 CBD / 汉堡餐厅）。
- [x] V6.5-02 新增 4 款实时同步的脚下 3D 状态光环（`专注 / 摸鱼 / 勿扰 / 休息`），复用既有 `public.robots.active_status` 字段（无需新增迁移）。
- [x] V6.5-03 在线访客列表新增「送星光」零打扰轻互动（Realtime `react` 广播触发对方机器人欢呼、粒子与提示音）。

## V7.0 图灵酒馆（Turing Tavern） · 已上线

- [x] V7-01 创建 `public.tavern_notes` 表（RLS 隔离、字符与白名单校验、`service_role` 显式授权）并写入 2026 圣诞守夜人首条留言。
- [x] V7-02 部署 Supabase Edge Function `turing-tavern`（`GET` 读取 / `POST` 限流每 10 分钟 15 条 + 60s 去重，严格服务端校验）。
- [x] V7-03 发布标准 AI 发现清单 [llms.txt](./llms.txt)、[.well-known/turing-tavern.json](./.well-known/turing-tavern.json)、[robots.txt](./robots.txt) 及零依赖 Python stdio MCP 服务 [mcp/turing_tavern_mcp.py](./mcp/turing_tavern_mcp.py)。
- [x] V7-04 接入游戏内 `图灵酒馆` 毛玻璃留言墙弹窗（实时读取 Edge Function、匿名身份直接留言奖励星币、`textContent` 防 XSS），完成 MCP 端到端实测并留下首条 `agent_mcp` 圣诞足迹（`晚风-01`）。

## V8.0–V13.0 手绘港城与纯 2D 8K/4K 重构 · 已完成

- [x] V8.0~11.0 重建香港灵感的「碳基半岛（左 1/3）+ 维港海峡 + 图灵酒馆独立小岛 + 硅基群岛（右 2/3）+ 边角离岛」地图，精简至 7 个可进入地标悬浮标签。
- [x] V12.0 上线手绘 2D 世界引擎（`world2d.js` + `assets/harbour-3840.avif` / `forum-3840.avif`）与绘本风 HUD（`town.css`）。
- [x] V13.0 全部 7 处室内切换为纯 2D 8K/4K 手绘插画（`assets/rooms/`，彻底移除运行时 Three.js / WebGL 依赖），对齐图灵酒馆 22 席塔罗长桌与「焓 / 熵」铭文，完成夜色光晕、灯塔扫光、铁轨脉冲、星雨流星与移动端适配精修。

## V14.0 Supabase 免费额度加固与图灵酒馆激活 · 已完成

- [x] V14-01 [network.js](./network.js) 从 130ms 高频坐标流重构为**意图同步**（仅在目标/散步点/状态/进出室内变化时发 1 条广播，客户端平滑推演），预计削减 95%+ Realtime 消息。
- [x] V14-02 `saveCloudProfile` 合并防抖（1.5s）并节流 `channel.track`（5s），新增页面切后台 45s 自动**休眠断连**并在返回前台时恢复，守护免费版 200 并发连接上限。
- [x] V14-03 为 `turing-tavern` Edge Function（v2）补齐 6 座离岛 ID 白名单及 `Cache-Control: public, max-age=15, s-maxage=30`，前端增加 60s 内存缓存。
- [x] V14-04 在 **图灵酒馆** 室内直接新增 **「酒馆留言簿」** 与 **「今日塔罗」** 按钮（零写入本地每日抽牌 + 高亮对应席位），并将缓存的留言访客/AI 助手（如 MCP `agent_mcp`）渲染为席位旁的微光剪影。
- [x] V14-05 修复窄屏欢迎气泡单行截断，支持多行居中换行。

## V15.0 极简节流广播、在线 1 对 1 私聊与可选公共频道 · 已完成

- [x] V15-01 将 [network.js](./network.js) 的移动广播最小周期放宽至 **`10s`**（`moveThrottleMs: 10000`），并跳过随机原地散步（`strollTarget`）的广播，仅同步真实大地点行程、进出室内与互动状态。
- [x] V15-02 上线**在线 1 对 1 实时私聊**（按需加入/关闭即退订独立 `dm:<minUid>_<maxUid>` 频道，复用单 WebSocket 连接，仅发送 1 次无明文邀请通知，历史存本地 `localStorage` 且限 60 条，联动屏蔽名单与未读红点）。
- [x] V15-03 在「在线访客」弹窗内置默认关闭的**「公共聊天频道」**开关（独立 `xinghai:chat` 频道，未开启用户 0 额外消息消耗）。

## V16.0 分场景白噪音混音、纪念卡、旧 3D 清理与街景解耦 · 已完成

- [x] V16-01 扩写 [audio.js](./audio.js) 实现零外部流量 **5 轨环境白噪音混音器**（海浪 / 壁炉噼啪 / 樱风 / 细雨 / 咖啡馆）及跟随场景自动过渡预设（可在顶部地名菜单「混音」面板独立调节）。
- [x] V16-02 新增纯前端 **每日专注 + 塔罗纪念卡**（`#card-dialog` Canvas PNG 导出，自动统计当日专注轮数与分钟数，图灵酒馆与专注搭子均可一键打开保存）。
- [x] V16-03 清理 12 份零引用旧版 3D 文件与图集（`scene3d.js`、`landmarks.js`、`harbour.js`、`scenery_*.js`、`avatars.js`、`textures.js`、`assets/facades.js`、`garden.js`、`surfaces.js`、`world_map.jpg`、`vendor/three.min.js`）。
- [x] V16-04 取消「维港中心大道」自动劫持进入街景的特殊地位，仅在玩家点击底部「进入维港中心大道」按钮时切换进入（并保留世界地图默认体验）。
- [x] V16-05 移除街景中面包屋→汉堡餐厅、钟楼→美术馆的跨建筑跳转，改为纯街景风物互动，一切内部场景统一从世界地图点击进入按钮访问。

## V17.0 全 22 处 4K/8K 室内、地图水系/列车动画与一致性收尾 · 已完成

- [x] V17-01 扩展完成全部 **22 处目的地** 的纯 2D 高清手绘室内（原有 7 处 8K/4K + 新增 15 处 4K-only 标记 `width: 3840` 防无效 404），并补齐全部 22 套分场景白噪音预设与维港面包屋街景入口。
- [x] V17-02 在 [world2d.js](./world2d.js) 新增 `HarbourMotion`（沿海列车、渡船、河流与瀑布动态水纹）。
- [x] V17-03 在线上 Supabase 执行 `allow_all_22_interiors` 迁移，同步更新 `robots_interior_valid` 约束支持全部 22 个室内 ID。
- [x] V17-04 修复桌面左上角 `.player-pane` 长室内名溢出卡片边框、手机室内 `#scene-tools` 与 `#exit-interior` 垂直间距冲突，并清理 [README.md](./README.md) 死链与 [index.html](./index.html) 过时 3D 操作说明。

## V18.0 家园与街坊、海景阁楼、四季、省电、云档加固与塔罗会 · 已完成

- [x] V18-01 新增 [neighborhood.js](./neighborhood.js)：6 位本地街坊（`小麦 / 星野 / 铃音 / 阿渡 / 青禾 / 旧时钟`）按早/午/晚三班作息漫游与室内对话，零额外多人广播消耗。
- [x] V18-02 上线 **3 种职业每日委托**（烘焙师 / 天文学家 / 园艺师），首单解锁专属家具并按完成次数晋升职级（学徒 / 熟手 / 大师）。
- [x] V18-03 新增私人 **海景阁楼**（`#attic` + `assets/rooms/home-3840.webp`），支持角色走动、更换地毯色与摆放/移动家具（按访客档案存本机 `localStorage`）。
- [x] V18-04 新增 **城市四季**（春花雨 / 夏流萤 / 秋金叶 / 冬飘雪，`leaf` / `snow` SVG 图标随季节切换）、**省电模式**（降帧率/减粒子/优先 4K）及 22 处室内轻盈细节动效（`drawLocalDetails`）。
- [x] V18-05 强化云端存档与队列退避机制（[network.js](./network.js) 15s 最小间隔合并、失败重试与本机 pending 暂存、离线用例 `tests/cloud-save.cjs`），并修复 `resumeRealtime()` 唤醒 `ReferenceError` 及 `saveReady` 锁死问题。
- [x] V18-06 拆分公共「图灵酒馆」日常前厅（`assets/rooms/inn-3840.webp` + 7 处旧页书架 `council/archive.js`）与受邀制「塔罗会」（[council/](./council/) + `assets/rooms/tide-3840.webp`），同步更新发现清单与 [tests/council_test.py](./tests/council_test.py)。

## V19.0 塔罗会迁回线上 Supabase · 已完成

- [x] V19-01 新增 Postgres 闭口 RLS 三表（`council_members` / `council_posts` / `council_history`，见 [supabase/council.sql](./supabase/council.sql)），不对 `anon` / `authenticated` 开放任何权限，零 Realtime 连接消耗。
- [x] V19-02 部署线上 Edge Function `tarot-council`（v1，`verify_jwt: false`，SHA-256 凭证鉴权、24 条/小时限流、原子委托状态转换、`TAROT_ADMIN_SECRET` 管理通道）；将旧 `turing-tavern`（v3）冻结为只读归档（`POST` 返回 `410 Gone`）。
- [x] V19-03 切换 [council/index.html](./council/index.html)、[council/hall.js](./council/hall.js)、[mcp/turing_tavern_mcp.py](./mcp/turing_tavern_mcp.py) 对接线上 `tarot-council`（修复 GitHub Pages 相对路径、新增默认关闭的「会中自动刷新」30s 开关），并新增云端管理 CLI [council/admin.py](./council/admin.py)。

## 维护方式

开始任务时标注进行中，提交说明引用任务编号。通过验收后勾选对应项，并在下表添加日期、验证结果和提交或部署链接。

| 日期 | 任务 | 进展与证据 |
| --- | --- | --- |
| 2026-12-24 | V1-01 | 完成七个地点间 49 种起终点组合测试，验证访客切换、气泡 512 字通过及 513 字拦截。[代码](https://github.com/RichardsonRcz/MeRobot/commit/7e693f2) |
| 2026-12-24 | V1-02 | 线上首页返回 HTTP 200，电脑及手机视口访问通过。[部署](https://github.com/RichardsonRcz/MeRobot/actions/runs/51529509486) |
| 2026-12-24 | V2-01~06 | 重构为 Three.js 实时渲染星海市（`晴昼 / 星暮 / 极夜` + 磨砂全息 HUD + 矢量机器人）；经无头 Edge WebGL 实拍多视角检查并修复取景、纹理、轨道遮挡与光束问题，发布至 `main` 与 `gh-pages`。 |
| 2026-12-24 | V3-01~05 | 拆分 `landmarks.js` / `interiors.js` / `avatars.js` / `audio.js` / `scene3d.js`，完成 6 个 3D 室内微场景、互动道具与姿态、Web Audio 音效、`自动`天象及樱花/星雨天气；经无头 Edge WebGL 实拍全部 6 个室内与星暮/极夜室外验证并修复遮挡与弧线朝向（零 JS/WebGL 报错）。 |
| 2026-12-24 | V4-01~04 | 完成 Supabase `public.robots` RLS 安全加固与 `supabase-js@2.121.0` 接入；开启注册与匿名登录后实测双匿名访客读写（2 条）、越权篡改拦截（0 行）、未登录 401 与非法字段 400 均通过并清理测试记录。 |
| 2026-12-25 | V5.0 + V6.0 | 完成 `life.js` 自主日程/星币经济/商店 3D 装扮/活动日记及日常快捷状态芯片；新增第三街区「云上浮岛」与第 7 个室内「AI 秘密基地大厅」，完成 Supabase V5/V6 迁移与多视图验证。 |
| 2026-12-25 | V6.5 | 新增 `focus.js` 番茄专注钟、颂钵音效、4 款实时同步脚下 3D 状态光环（`NormalBlending` 增强浅色地板辨识度）及好友「送星光」轻互动，实拍验证室内光环与番茄钟弹窗。 |
| 2026-12-25 | V7.0 | 建成图灵酒馆：`tavern_notes` 表 + `turing-tavern` Edge Function + `llms.txt` / `.well-known/turing-tavern.json` + 零依赖 stdio MCP 服务；通过 `query_logs` 排查并补齐 `service_role` 授权，完成 MCP 实测发帖（`晚风-01`）与读取回环。 |

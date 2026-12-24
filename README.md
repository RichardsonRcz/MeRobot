# MeRobot · 晴湾镇

[在线进入晴湾镇](https://richardsonrcz.github.io/MeRobot/) · 支持手机和电脑，访客无需注册。

一座可自由探索的 2.5D 像素海滨小镇。用现代浏览器打开 [index.html](./index.html) 即可进入。地图、字体和脚本都随项目提供，可以离线运行。

[开发路线与进度](./ROADMAP.md)

## 玩法

- 初次进入自动创建访客和一台机器人。点机器人或头像更换名字与配色。在「切换访客」中可以创建新访客，或回到已有存档。
- 点地标或「去哪里」，选择樱花学校、云端 CBD、星光商场、喷泉公园、汉堡餐厅、海角灯塔或中央广场。途中可改道。机器人到达六处地标后会在附近随机散步，回到中央广场后原地休息。
- 点「说句话」编辑头顶气泡。支持汉字、日语假名、英语与西班牙语字母、俄语字母、空格和常用标点。限单行，按 NFC 规范化后的 Unicode 码点计数，最多 512 个。长消息可滚动，清空保存可隐藏。
- 拖动地图，滚轮或双指缩放，点击定位键重新跟随机器人。

## 存档与扩展

访客无需注册。每个本地访客拥有一台机器人，其名字、配色、气泡和最近的目的地保存在浏览器的 localStorage 中。同一浏览器下可切换访客，清除网站数据将删除存档。不同浏览器、设备和站点地址各自保存。当前版本为单机世界。

[world.js](./world.js) 中的道路节点、连线和地标共用底图的 1672 × 941 坐标。扩展场景时，在 `roads` 和 `streets` 接入新路径，在 `places` 填写地名、标签位置和散步点，并在 [art.js](./art.js) 添加同名图标。地图按钮和目的地菜单会自动读取这些数据。

## 发布到 GitHub Pages

GitHub Pages 从 `gh-pages` 分支根目录发布。要上线新版，先在 `main` 分支提交改动，再运行 `git push origin main main:gh-pages`。可在 [Actions](https://github.com/RichardsonRcz/MeRobot/actions) 查看部署进度。

## 素材

[方舟像素字体](https://github.com/TakWolf/ark-pixel-font) 使用 [SIL Open Font License 1.1](./assets/OFL.txt)。机器人和交互图标由 Canvas 绘制。[晴湾镇底图](./assets/bay.png) 使用内置 ImageGen 生成。

<details>
<summary>地图生成提示词</summary>

Wide 16:9 landscape, a beautiful detailed PIXEL ART overworld background for an original cozy town exploration game. Entire image is the actual map, full bleed, sunny Japanese seaside town in high angle 2.5D three-quarter top down JRPG view. No sky or horizon. Exquisite professional, highly coherent, crisp hand placed pixel clusters and stepped pixel edges at a consistent resolution, rich jewel colors and layered cel shaded depth, dark colored pixel contour lines. Vibrant fresh spring green, warm ivory paved paths, coral roofs, aqua blue ocean, cobalt blue shadows. Luminous bright, charming summer holiday atmosphere. NO UI NO text NO markers NO characters.
The map shows precisely SIX distinct, iconic, moderately large landmarks, around a spacious EMPTY sunny pale warm tiled pedestrian square in the exact center of image, plenty of walkable open ground with paths between them. Compact lush green coastal island district, water around edges especially right and bottom and top left. Clear spatial layout, please follow closely:
UPPER LEFT at 22% x 29% y: handsome Japanese ivory SCHOOL with red roofs, clock tower, a small fenced sports area, pink cherry trees.
UPPER MIDDLE at 49% x 22% y: a tight cluster of several tall sparkling sky-blue glass CBD skyscrapers, roof antenna, greenery at base. Keep the tops inside frame.
UPPER RIGHT at 77% x 29% y: cheerful broad cream and peach SHOPPING MALL with large glass windows, bright pink striped awnings, giant pink shopping bag sculpture on roof.
LOWER LEFT at 21% x 66% y: pretty landscaped green PARK with a small round stone fountain spraying blue water, curved footpaths, flower beds, benches, lush round trees.
LOWER MID RIGHT at 60% x 68% y: cute cozy single restaurant with a big red and white striped awning, terracotta roof, giant burger rooftop sign, patio parasols and tables.
LOWER RIGHT at 83% x 65% y: a scenic tall red and white striped LIGHTHOUSE on a low grassy rocky promontory overlooking the sea, wooden jetty.
Make all six clearly distinct with gaps and plenty of room to walk between them. Broad interconnected light beige paths with a few steps, flowerpots, benches and elegant street lights along their edges link each landmark to the open central town square at x47% y48%. At the very center keep a wide uncluttered flat EMPTY plaza of sunlit cream square paving for adding player later. No central monument. Fill space between districts with flower bushes, picket fences, lots of beautifully textured clusters of deciduous trees and some pink blossoms casting cool shadows. Framing the town: sparkling turquoise sea with white pixel wavelets, little white sailing boats, rocky sea walls, soft sandy beach along bottom, small wooden marina. Keep bottom middle by the beach quiet for game controls to be added later. Cropped coastline and trees at edges, interesting detail all the way to the corners. Consistent masterful retro 32-bit video game pixel art throughout. NOT vector, no blur, no signs with words, zero text anywhere, no numbers or letters, no borders, no overlay, no people.

</details>

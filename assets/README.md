# 星海市 2D 美术资源

| 内容 | 来源 | 加载策略 |
| --- | --- | --- |
| 维港中心大道 | 内置 imagegen 以确认过的概念图为参考，输出 1672 × 941 的无人街景 | 点击「进入维港中心大道」时请求 forum-3840.avif |
| 世界图 | 1344 × 756 手绘港城底图 | 首页默认加载 harbour-3840.avif |
| 缩略图 | 同一世界图 | 首屏仅用 harbour-480.webp 绘制小地图 |
| 10 处室内 | 听荷茶室、暮樱琴室、椰风果吧、街头面包屋、林间驿站、云端灯室、玻璃风铃坊、月光贝窟、海底研究室、花岛温室 | 进入时仅加载对应的 3840 × 2160 WebP |
| 5 处室内 | 宫殿、莲池佛殿、高铁站、云端会客厅、风车工坊 | 仅进入时加载对应的 3840 × 2160 WebP，无 8K 请求 |
| 7 处室内场景（`assets/rooms/`） | 与维港中心大道同风格的手绘 2D 室内插画（`nexus`、`observatory`、`school`、`gallery`、`food`、`mall`、`crystal`） | 进入室内时按需加载 `*-7680.webp`（7680 × 4320），省流或解码失败回退 `*-3840.webp`（3840 × 2160） |

两张原画经过离线 RDN 三倍超分辨率处理（@upscalerjs/esrgan-slim 的 x3 权重），再以 3840 × 2160 输出 AVIF 和 WebP。细节包含算法重建的内容。两个 1920 × 1080 WebP 仅供节流和兼容回退。浏览器无需加载超分辨率模型。切换图片尺寸不会改变 city.js 的逻辑坐标。

街景生成提示词摘要

> Convert the approved concept into a clean empty hand-painted 2D RPG environment plate. Preserve the bakery, teal clocktower, canal, astrolabe fountain, bench, cherry tree and sunlit colors. Remove interface, text, robot and characters. Keep the central compass rose clear. Simplify flowers and retain sharp ink detail.

*（旧版 3D 纹理图集 `surfaces.js` / `facades.js` / `garden.js` 与 `world_map.jpg` 已于 V16.0 清理，历史版本可从 Git 提交记录回溯。）*

室内插画由内置图像生成工具生成，原图 1672 × 941，经离线超分辨率处理后输出。已有数据库可执行 [室内地点迁移](../supabase/interiors.sql) 以保存新增房间编号。

<details>
<summary>室内生成提示词（通用段 + 地点描述 + 结尾）</summary>

Create ONE independent, new, full-bleed interior background plate for a playable 2D hand-drawn JRPG in the same town as the reference. Reference is for the painting style ONLY. Use the same gorgeous Japanese gouache, precise ink line art and clear shapes as the reference. New scene entirely indoors, not the reference architecture. Wide landscape 16:9, maximum possible resolution, 3840x2160 if supported, high clarity, crisp fine detail with no blur. Slightly elevated three-quarter overhead 2D game view looking down at the floor at 38 degrees, back wall horizontal across top. No perspective vanishing point. Specific room: （原七处使用 7680x4320）

- gallery — The Starsea fine art museum gallery. White limestone arcades with pale turquoise and indigo accents, warm sunlight through clerestory windows onto an ivory inlaid marble floor. Show one sculptural twisted gold Möbius ribbon loop on a low stone plinth slightly LEFT of center at x 38%, y 40%. Across the rear wall three distinct LARGE paintings in ornate gold frames, one ocean waves, another luminous pink blossoms and another golden sunset over the harbour. Plants and a single velvet bench on the edges. Tiny gold seashell inlay at the center of the floor.
- observatory — A magical midnight mountain observatory under a sapphire blue glass dome with golden brass ribs. Through curved windows see a deep starry navy sky, delicate spiral galaxy and distant mountains. An ornate gold orrery with tiny jewel planets on a low pedestal LEFT of center at x36% y42%; a single large magnificent brass and blue telescope on tripod at x74% y36% pointing up through the dome. Warm candle lanterns, a few rolled charts and books at the edges. Open midnight blue stone floor, fine gold constellation and compass inlays.
- mall — The radiant star arcade, an elegant fantasy shopping mall under a sunlit vaulted glass roof. Exactly three inviting, distinct boutique storefronts across the upper half, each with a charming striped awning: left soft pink fashion boutique with dress and hats, center teal magical clockwork and winged craft shop, right butter yellow patisserie with cakes. A single ornate sparkling gold and pastel crystal chandelier hangs above the central arch. Saffron light on pale polished terrazzo with a small floral star pattern, some planters at edges. No kiosks on open floor.
- food — A cozy sunlit vintage burger bistro on the seaside, golden oak beams, brass lanterns, small windows with the blue bay beyond. A long wooden serving counter with teal tile, high stools, a brass bell, TWO clearly drawn plated tall cheeseburgers, fries and a red soda fountain in the upper middle. A painted hamburger pictogram on a wooden circular sign high over the counter. Red gingham tablecloths on dining tables only at the far side edges and red leather booth seats. Sunny terracotta and warm ivory small checkerboard tile floor.
- school — A sunny classroom at the cherry blossom academy. Mint-green trim, honey maple wood, music of soft spring light. Long row of tall windows on the left overlooking pink blooming cherry trees. An emerald chalkboard with a few white chalk diagrams of planets and orbital geometry, centered on the back wall, wall clock above, teacher desk and books beneath. A few student desks and chairs in neat rows ONLY along left and right edges. Spacious EMPTY broad center aisle of sunlit maple floorboards with delicate window shadows, a scattering of pink petals.
- crystal — Inside the Star Crystal Tower: a breathtaking luminous fantasy observatory lounge high above the coastal city at golden sunset. Panoramic floor-to-ceiling arched windows framing distant orange clouds, islands, and the sunset city. Central rear focus is one big floating faceted elongated cyan magic crystal, held between curling gold filigree rings above a raised round pedestal (at 50% horizontally and 35% vertically). Luminous blue and gold geometric inlaid round magic circle on the polished pale blue floor, two jewel blue velvet sofas and planters framing the extreme edges.
- nexus — The interior of a quiet, old round harbour tavern at twilight. Enchanting bronze and dark honey wood panels, bottle shelves along back wall, warm lanterns, high arched windows with view of bay, a cozy stone hearth and copper kettle on the far right and bar with barrels to the left. The focal point MUST be one very long, narrow HORIZONTAL bronze-topped rectangular banquet table stretching across the MIDDLE of the picture from x=18% to x=82%, short ends on left and right, top edge y=38%, bottom edge y=52%. Around it a neat row of TEN small simple dark wooden chairs on each long side and ONE at each short end. No place settings, just a couple of candles. Leave the entire lower third empty warm wood planks for walking. No overt magic or sci-fi. Keep the scene bright and easy to see.
- plaza — Imperial Chinese palace audience hall, vermilion columns, elaborate turquoise bracket sets, centered carved golden throne on raised dais before a silk mountain screen, bronze crane incense burners, side openings onto a Chinese garden, red woven runner on pale jade tiled floor.
- sanctum — Thai Buddhist sanctuary with a serene respectful golden Buddha seated high on lotus pedestal at center, red and gold stepped Thai gables, slim decorated pillars and pink lotus pools on either side of ivory marble central aisle, blue sky and Thai golden spires beyond.
- station — Pearl high speed railway station, airy huge arched steel and glass train shed, a sleek white bullet train with blue stripes at platform across background nose to right, central hanging round clock, ticket machines left and wooden platform benches right, sunlight and cool blue shadows over clean terrazzo.
- cbd — Elegant sky lounge penthouse in futuristic waterfront business district, panorama floor to ceiling curved windows overlooking a dense skyline with pearl sphere tower and twisting glass spire above wisps of clouds, low teal velvet sofas and coffee table at left, brass telescope on right, dark navy marble floor with delicate gold inlay.
- sunfield — Inside the working wooden mill workshop of a sunny wheat island, giant interlocking oak gears and flour millstone left, huge open barn doors onto golden wheat and a white windmill with red cap beside a sparkling blue sea center, tied wheat sheaves, sacks and hand tools on workbench right, honey wood plank floor.

 Leave a large clean walkable FLOOR at bottom center spanning from y=60% to bottom of image, place furniture along the perimeter. Framed yet uncluttered. No people, no characters, no animals, no robots, no UI, no words, no text, no lettering, no watermark, no chart labels, no border. Not 3D rendered, no pixel art. Fill the frame.
</details>

<details>
<summary>补齐全地图的十处室内地点描述（沿用上述 4K 通用段和结尾）</summary>

- park — Chinese lakeside tea pavilion interior in summer, pale bamboo and celadon, moon gate framing lotus pond and arched bridge in center, low tea table left, hanging landscape scroll right, pale jade floor.
- tower — Japanese cherry blossom ocean viewing pavilion, vermilion beams, pink lanterns, wide panoramic bay sunset and flowering sakura branches, koto instrument left and folding paper fan screen right, tatami floor.
- everwood — Tropical coconut grove open-sided thatched juice bar hut, palm trees and turquoise surf, baskets of coconuts left, bamboo counter with fruit juices center, surfboards right, wooden floor.
- forum — Cozy European harbor bakery interior, blue arched window with clock tower outside center, round brick oven left, pastry display right, honey checker floor, golden bread.
- aetherGate — Alpine trail ranger log cabin, central large handpainted mountain trail map without text, boots and hiking packs left, stone fireplace right, window to deep forest, rustic planks.
- aerie — Inside a soaring mountaintop white lighthouse lantern room with huge central golden Fresnel lens, wraparound glass windows overlooking ocean cliffs and clouds, ship wheel left, signal flags right, nautical blue floor.
- bellport — Coastal wind chime maker workshop full of luminous hanging blown glass Japanese wind bells with colorful paper tails across upper third, harbor and sailboats through center window, glass crafts bench left, shelves right, mint floor.
- moonbay — Magical midnight seashell grotto sanctuary, glowing giant open pearl shell left, natural rock arch framing full moon and moonlit ocean center, luminous jellyfish aquarium right, smooth midnight blue stone floor.
- starhill — Underground crystal reef cavern observatory, radiant violet amethyst clusters left, huge circular underwater glass porthole looking into blue coral reef at center, brass mineral laboratory with cut gemstones right, dark indigo tiled floor.
- roseport — Romantic rose and cherry blossom island Victorian glass conservatory, delicate white wrought iron arches, red climbing roses left, pink cherry tree center under glass dome, flower arranging bench right, ivory tiled floor.

</details>

### 海景阁楼

内置 imagegen 使用相同的维港画风参考和 4K 通用提示词。1672 × 941 原图经离线超分辨率处理，输出 `rooms/home-3840.webp`，仅打开住宅时加载。

> Cozy private attic home for a little robot overlooking the harbor, golden oak vaulted ceiling, large central round window overlooking blue sea and clocktower, deep teal comfy bed with patchwork quilt on left, beautiful bookcase and writing desk right, gorgeous potted plants on the edges, amber reading lamp. Empty honey oak floor across lower center for a movable rug and furniture.

## 酒馆双景

内置 imagegen 参考维港街景，1672 × 941 原画经离线超分辨率输出 3840 × 2160 WebP。`inn` 为日常酒馆，`tide` 为塔罗会背景（随 GitHub Pages 公开托管，省去 Supabase Storage 流量）。旧 `nexus` 图保留以便回溯。

> Create ONE independent, new, full-bleed interior background plate for a playable 2D hand-drawn JRPG in the same town as the reference. Reference is for the painting style ONLY. Use the same gorgeous Japanese gouache, precise ink line art and clear shapes as the reference. New scene entirely indoors, not the reference architecture. Wide landscape 16:9, maximum possible resolution, 3840x2160 if supported, high clarity, crisp fine detail with no blur. Slightly elevated three-quarter overhead 2D game view looking down at the floor at 38 degrees, back wall horizontal across top. No perspective vanishing point. Specific room: warm ordinary medieval seaside pub, arched windows over harbor at sunset center, oak bar barrels left, brass pendulum wall clock, old ledger, glowing fireplace right, sleeping black cat by hearth, long horizontal communal wooden table with chairs at mid height, golden lanterns, cozy oak floor. No symbols or magic. Leave a large clean walkable FLOOR at bottom center spanning from y=60% to bottom of image, place furniture along the perimeter. Framed yet uncluttered. No people, no characters, one black cat, no robots, no UI, no words, no text, no lettering, no watermark, no chart labels, no border. Not 3D rendered, no pixel art. Fill the frame.

> Create ONE independent, new, full-bleed interior background plate for a playable 2D hand-drawn JRPG in the same town as the reference. Reference is for the painting style ONLY. Use the same gorgeous Japanese gouache, precise ink line art and clear shapes as the reference. New scene entirely indoors, not the reference architecture. Wide landscape 16:9, maximum possible resolution, 3840x2160 if supported, high clarity, crisp fine detail with no blur. Slightly elevated three-quarter overhead 2D game view looking down at the floor at 38 degrees, back wall horizontal across top. No perspective vanishing point. Specific room: a majestic mysterious submerged bronze council hall. perfectly symmetrical, midnight navy vaulted gothic arches, tall windows revealing underwater stars, enormous distant silhouette of whale, soft moon rays, tiny cyan flames. One LONG EMPTY narrow antique bronze conference table oriented VERTICALLY up the center, from 20% to 84% height, width 32%, blank dark inlaid writing surface, clear wide floor on both sides. NO CHAIRS, seats added by game. no lettering, no characters. full bleed 16:9.

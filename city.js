'use strict';

// V16.0 2D Illustrated Harbour Metropolis — exact coordinates measured from assets/harbour-3840 / harbour-1920 (1344 x 756 logical space).
// Preserves ALL 22 Supabase place IDs & strictly 7 floating pin labels on the 7 enterable interior buildings!
const worldBounds = { width: 1344, depth: 756, minX: 0, maxX: 1344, minZ: 0, maxZ: 756 };
const px = (u, v) => [Math.round(u * 13.44), Math.round(v * 7.56)];

const districts = {
  bay: {
    id: 'bay',
    name: '碳基半岛',
    subtitle: '山水与古文明',
    symbol: 'cloud',
    center: 'plaza',
    origin: px(25, 52),
    radius: [320, 340],
    elevation: 0,
    nodes: {
      observatory: px(14.2, 13.5),  // ENTERABLE + LABELED: 望星天文台
      northE:      px(26.8, 28.5),  // Trail up to mountain observatory
      chineseGate: px(27.0, 42.5),  // Chinese palace gate
      bridgeChina: px(29.8, 45.8),  // Stone bridge into Chinese courtyard
      plaza:       px(31.2, 54.0),  // Heritage riverside road before harbour bridge
      bridgeW:     px(36.2, 55.6),  // West end of cable-stayed harbour bridge
      park:        px(24.8, 56.5),  // Thai temple crossroads
      sanctum:     px(28.5, 62.5),  // Thai golden Chedis & lotus pool
      bayDock:     px(37.4, 67.2),  // Peninsula ferry pier
      tower:       px(28.8, 81.5),  // SW sakura gazebo lookout
      southBridge: px(20.4, 65.5),  // River bridge toward Giza pyramids
      west:        px(17.8, 63.0),  // Egyptian oasis
      south:       px(12.2, 66.5),  // Great Pyramids terrace
      mayaBridge:  px(18.6, 54.0),  // Bridge toward Mayan pyramid
      northW:      px(10.5, 44.5),  // Mayan stepped pyramid
      everwood:    px(7.2, 78.5)    // SW tropical palm forest
    },
    paths: [
      ['bridgeW', 'bridgeMid', 'bridgeE'],
      ['observatory', 'northE', 'chineseGate', 'bridgeChina', 'plaza', 'bridgeW'],
      ['plaza', 'park', 'sanctum', 'bayDock'],
      ['park', 'tower'],
      ['park', 'southBridge', 'west', 'south', 'everwood'],
      ['park', 'mayaBridge', 'northW'],
      ['west', 'mayaBridge']
    ],
    landmarks: {
      observatory: {
        name: '望星天文台',
        icon: 'observatory',
        pin: [...px(14.2, 8.8).slice(0, 1), 0, px(14.2, 8.8)[1]],
        anchor: px(14.2, 13.5),
        interior: 'observatory',
        stroll: [px(14.2, 13.5), px(15.2, 14.2), px(13.2, 14.0)]
      },
      plaza: {
        interior: 'plaza',
        name: '古韵御苑广场',
        icon: 'logo',
        anchor: px(27.0, 42.5),
        stroll: [px(26.5, 41.5), px(28.0, 42.8), px(25.0, 42.0)]
      },
      park: {
        interior: 'park',
        name: '清溪莲池',
        icon: 'park',
        anchor: px(24.8, 56.5),
        stroll: [px(24.8, 56.5), px(23.5, 57.5), px(26.2, 57.0)]
      },
      sanctum: {
        interior: 'sanctum',
        name: '金塔佛苑',
        icon: 'crystal',
        anchor: px(28.5, 62.5),
        stroll: [px(28.5, 62.5), px(30.0, 62.0), px(27.5, 64.0)]
      },
      tower: {
        interior: 'tower',
        name: '樱花观海亭',
        icon: 'tower',
        anchor: px(28.8, 81.5),
        stroll: [px(28.8, 81.5), px(27.5, 83.0), px(30.2, 82.8)]
      },
      everwood: {
        interior: 'everwood',
        name: '常青椰林',
        icon: 'park',
        anchor: px(7.2, 78.5),
        stroll: [px(7.2, 78.5), px(8.8, 77.5), px(6.2, 80.0)]
      }
    }
  },
  spire: {
    id: 'spire',
    name: '硅基群岛',
    subtitle: '21世纪海滨都会',
    symbol: 'tower',
    center: 'forum',
    origin: px(73, 52),
    radius: [340, 340],
    elevation: 0,
    nodes: {
      bridgeE:     px(58.0, 55.4),  // East end of cable-stayed harbour bridge
      tavernFoot:  px(57.2, 46.8),  // Waterfront entrance to Turing Tavern footbridge
      nexus:       px(46.8, 37.8),  // ENTERABLE + LABELED: 图灵酒馆
      spireDock:   px(55.4, 69.2),  // Ferry dock beside port/Liberty
      spLanding:   px(59.8, 67.2),  // Harbourfront corner by museum & station

      forum:       px(66.5, 51.2),  // Central sunny avenue between apartments & school
      school:      px(72.2, 52.8),  // ENTERABLE + LABELED: 樱花学校
      gallery:     px(66.0, 62.6),  // ENTERABLE + LABELED: 星海美术馆
      food:        px(74.2, 66.8),  // ENTERABLE + LABELED: 汉堡餐厅 (next to boba cup!)
      mall:        px(80.6, 65.8),  // ENTERABLE + LABELED: 星光商场
      crystal:     px(70.5, 31.8),  // ENTERABLE + LABELED: 星晶大厦 (CBD tower)
      cbd:         px(72.2, 39.2),  // Supertall plaza & Disney entrance
      themePark:   px(74.0, 40.8),  // Disney castle & Universal globe
      residential: px(64.8, 45.2),  // Pastel high-rise residential avenue
      station:     px(69.5, 74.2),  // High-speed glass train station
      portRoad:    px(64.2, 84.5),  // Container port & red-white lighthouse
      factory:     px(70.2, 82.0),  // Solar panel factory
      aetherGate:  px(80.8, 73.5),  // Victoria Peak foot path
      aerie:       px(81.6, 68.4),  // Victoria Peak lookout deck
      bellport:    px(88.5, 48.0)   // East coast near Eiffel / Petronas
    },
    paths: [
      ['bridgeE', 'tavernFoot', 'nexus'],
      ['bridgeE', 'forum', 'school', 'mall', 'food', 'gallery', 'bridgeE'],
      ['forum', 'residential', 'cbd', 'crystal'],
      ['cbd', 'themePark', 'bellport', 'mall'],
      ['tavernFoot', 'residential'],
      ['bridgeE', 'spLanding', 'gallery'],
      ['spireDock', 'spLanding', 'station', 'food'],
      ['station', 'portRoad', 'factory', 'aetherGate', 'aerie'],
      ['aetherGate', 'mall']
    ],
    landmarks: {
      nexus: {
        name: '图灵酒馆',
        icon: 'nexus',
        pin: [...px(46.8, 34.5).slice(0, 1), 0, px(46.8, 34.5)[1]],
        anchor: px(46.8, 37.8),
        interior: 'nexus',
        stroll: [px(46.8, 37.8), px(45.2, 38.6), px(48.4, 38.5)]
      },
      crystal: {
        name: '星晶大厦',
        icon: 'crystal',
        pin: [...px(70.2, 19.5).slice(0, 1), 0, px(70.2, 19.5)[1]],
        anchor: px(70.5, 31.8),
        interior: 'crystal',
        stroll: [px(70.5, 31.8), px(71.8, 32.5), px(69.2, 32.5)]
      },
      school: {
        name: '樱花学校',
        icon: 'school',
        pin: [...px(72.2, 47.0).slice(0, 1), 0, px(72.2, 47.0)[1]],
        anchor: px(72.2, 52.8),
        interior: 'school',
        stroll: [px(72.2, 52.8), px(70.8, 53.6), px(73.8, 53.4)]
      },
      gallery: {
        name: '星海美术馆',
        icon: 'gallery',
        pin: [...px(65.6, 56.4).slice(0, 1), 0, px(65.6, 56.4)[1]],
        anchor: px(66.0, 62.6),
        interior: 'gallery',
        stroll: [px(66.0, 62.6), px(64.8, 63.2), px(67.2, 63.4)]
      },
      food: {
        name: '汉堡餐厅',
        icon: 'food',
        pin: [...px(72.8, 60.2).slice(0, 1), 0, px(72.8, 60.2)[1]],
        anchor: px(74.2, 66.8),
        interior: 'food',
        stroll: [px(74.2, 66.8), px(73.0, 67.6), px(75.5, 67.4)]
      },
      mall: {
        name: '星光商场',
        icon: 'mall',
        pin: [...px(80.6, 59.0).slice(0, 1), 0, px(80.6, 59.0)[1]],
        anchor: px(80.6, 65.8),
        interior: 'mall',
        stroll: [px(80.6, 65.8), px(79.4, 66.8), px(81.8, 66.8)]
      },
      forum: {
        interior: 'forum',
        name: '维港中心大道',
        icon: 'star',
        streetScene: true,
        anchor: px(66.5, 51.2),
        stroll: [px(66.5, 51.2), px(67.8, 52.2), px(65.4, 51.6)]
      },
      cbd: {
        interior: 'cbd',
        name: '中央商务区',
        icon: 'cbd',
        anchor: px(72.2, 39.2),
        stroll: [px(72.2, 39.2), px(73.2, 40.2), px(71.2, 40.0)]
      },
      station: {
        interior: 'station',
        name: '明珠高铁站',
        icon: 'station',
        anchor: px(69.5, 74.2),
        stroll: [px(69.5, 74.2), px(68.2, 73.6), px(70.8, 75.0)]
      },
      aetherGate: {
        interior: 'aetherGate',
        name: '山腰步道',
        icon: 'sparkle',
        anchor: px(80.8, 73.5),
        stroll: [px(80.8, 73.5), px(81.6, 72.5)]
      },
      aerie: {
        interior: 'aerie',
        name: '凌霄观海台',
        icon: 'cloud',
        anchor: px(81.6, 68.4),
        stroll: [px(81.6, 68.4), px(82.4, 69.2)]
      },
      bellport: {
        interior: 'bellport',
        name: '风铃东岸',
        icon: 'tower',
        anchor: px(88.5, 48.0),
        stroll: [px(88.5, 48.0), px(87.5, 47.0), px(89.2, 49.0)]
      }
    }
  }
};

// Outer scenic edge islets (all 4 compatibility IDs preserved, zero floating pins!)
const islands = [
  ['moonbay',  '月白湾',     48.5, 5.5,  'moon'],
  ['sunfield', '风车牧场',   91.0, 10.5, 'sun'],
  ['starhill', '繁星水晶礁', 92.6, 25.5, 'star'],
  ['roseport', '蔷薇樱花岛', 25.0, 86.2, 'sakura']
];

const seaNodes = {
  buoy:     px(47.2, 68.5),
  northSea: px(52.0, 18.0),
  eastSea:  px(93.8, 36.0)
};
const ferries = [
  ['bayDock', 'buoy'],
  ['buoy', 'spireDock'],
  ['buoy', 'roseport'],
  ['northSea', 'moonbay'],
  ['northSea', 'sunfield'],
  ['bellport', 'eastSea'],
  ['eastSea', 'starhill']
];
const skyNodes = { bridgeMid: px(46.8, 55.4) };
const skyLinks = [];

const coast = districts.coast = {
  id: 'coast',
  name: '边角离岛',
  subtitle: '四处海岛风光',
  origin: px(91.0, 15.0),
  radius: [180, 180],
  center: 'sunfield',
  symbol: 'star',
  nodes: {},
  paths: [],
  landmarks: {}
};

for (const [id, name, u, v, icon] of islands) {
  coast.nodes[id] = px(u, v);
  coast.landmarks[id] = {
    interior: id,
    name,
    icon,
    anchor: px(u, v),
    stroll: [px(u, v), px(u + 0.8, v + 0.5), px(u - 0.8, v + 0.4)]
  };
}

// Also link northSea to tavern / bridgeE via sea ferry for complete graph connectivity!
ferries.push(['tavernFoot', 'northSea'], ['buoy', 'northSea']);

const nodeElevation = {};
for (const d of Object.values(districts)) {
  for (const n of Object.keys(d.nodes)) nodeElevation[n] = 0;
}
for (const key of Object.keys(seaNodes)) nodeElevation[key] = 0;
nodeElevation.bridgeMid = 0;

function districtAt([x, z]) {
  const u = (x / worldBounds.width) * 100;
  const v = (z / worldBounds.depth) * 100;
  if (u < 42) return districts.bay;
  if (v < 16 || (u > 87 && v < 34)) return coast;
  return districts.spire;
}

function worldToMinimap([x, z]) {
  return [
    (x / worldBounds.width) * 100,
    (z / worldBounds.depth) * 100
  ];
}

function minimapToWorld(u, v) {
  return [
    u * worldBounds.width,
    v * worldBounds.depth
  ];
}

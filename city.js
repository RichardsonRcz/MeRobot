'use strict';

// V10.0 Full-Canvas Hong Kong–inspired Harbour Metropolis:
// Left 1/3 (`bay`): 碳基半岛 — Colossal continental landmass running FULL North-to-South off the west/north/south edges!
// Narrow Strait (x: -68..-42): Twin-pylon cable-stayed bridge + standalone HD-2D 图灵酒馆 sanctuary islet + Liberty islet.
// Right 2/3 (`spire`): 硅基群岛 — Expansive 238x230 Hong Kong–style modern main island with generous urban districts.
// 3 Asymmetric Corner Islets: 蔷薇樱花岛 (S harbour mouth), 风车牧场岛 (SE headland), 繁星水晶礁 (NE bay).
// All 22 Supabase place IDs remain valid & reachable. Minimal labels policy: ONLY the 7 enterable interiors show pins.
const worldBounds = { width: 420, depth: 300, minX: -210, maxX: 210, minZ: -150, maxZ: 150 };

const districts = {
  bay: {
    id: 'bay',
    name: '碳基半岛',
    subtitle: '纵贯南北大陆半岛',
    symbol: 'cloud',
    center: 'plaza',
    origin: [-116, 4],
    radius: [74, 145],
    elevation: 0,
    nodes: {
      plaza: [-84, -2],          // Heritage riverside courtyard facing the narrow strait bridge
      bridgeW: [-70, -2],
      bayDock: [-69, 24],        // Peninsula ferry pier
      jetty: [-78, 24],
      tower: [-78, 42],          // SE Thai cape lookout (unlabeled)
      park: [-106, 12],          // Riverside lotus fountain garden (unlabeled)
      sanctum: [-88, 38],        // Thai golden temple courtyard (unlabeled)
      west: [-118, 26],          // Egyptian oasis crossroads (unlabeled)
      south: [-138, 36],         // Great Pyramids terrace (unlabeled)
      northW: [-132, -22],       // Mayan jungle pyramid plaza (unlabeled)
      northE: [-98, -24],        // Foothill trail toward observatory
      observatory: [-106, -42],  // ENTERABLE + LABELED: 望星天文台 (elev 10.2)
      moonbay: [-144, -68],      // NW alpine snow-valley cove (unlabeled)
      everwood: [-152, 74]       // SW southern evergreen forest (unlabeled)
    },
    paths: [
      ['bridgeW', 'bridgeMid', 'bridgeE'],
      ['bridgeW', 'plaza', 'park', 'west', 'south'],
      ['plaza', 'northE', 'observatory'],
      ['northE', 'northW', 'west'],
      ['northW', 'moonbay'],
      ['south', 'everwood'],
      ['park', 'sanctum', 'tower', 'jetty', 'bayDock'],
      ['plaza', 'jetty']
    ],
    landmarks: {
      observatory: {
        name: '望星天文台',
        icon: 'observatory',
        pin: [-106, 22, -42],
        anchor: [-106, -42],
        interior: 'observatory',
        stroll: [[-106, -42], [-109, -40], [-103, -40], [-106, -38]]
      },
      plaza: {
        name: '古韵御苑广场',
        icon: 'logo',
        anchor: [-84, -2],
        stroll: [[-84, -2], [-88, 2], [-80, -5], [-83, 3]]
      },
      park: {
        name: '清溪莲池',
        icon: 'park',
        anchor: [-106, 12],
        stroll: [[-106, 12], [-110, 10], [-102, 14], [-105, 9]]
      },
      sanctum: {
        name: '金塔佛苑',
        icon: 'crystal',
        anchor: [-88, 38],
        stroll: [[-88, 38], [-92, 36], [-84, 40], [-89, 42]]
      },
      tower: {
        name: '南角望海台',
        icon: 'tower',
        anchor: [-78, 42],
        stroll: [[-78, 42], [-81, 40], [-75, 44]]
      },
      moonbay: {
        name: '月白湾',
        icon: 'moon',
        anchor: [-144, -68],
        stroll: [[-144, -68], [-147, -66], [-141, -67]]
      },
      everwood: {
        name: '常青林',
        icon: 'park',
        anchor: [-152, 74],
        stroll: [[-152, 74], [-155, 76], [-149, 72]]
      }
    }
  },
  spire: {
    id: 'spire',
    name: '硅基群岛',
    subtitle: '21世纪海滨主岛',
    symbol: 'tower',
    center: 'forum',
    origin: [66, 0],
    radius: [118, 108],
    elevation: 0,
    nodes: {
      bridgeE: [-40, -2],
      spireDock: [-41, 24],
      spLanding: [-28, 24],

      forum: [16, 2],            // Wide sunlit harbourfront fountain boulevard
      gallery: [-12, 24],        // ENTERABLE + LABELED: 星海美术馆 (Museum / Gallery)
      mall: [38, 16],            // ENTERABLE + LABELED: 星光商场 (Modern Retail Atrium)
      crystal: [46, -12],        // ENTERABLE + LABELED: 星晶大厦 (CBD Crystal Tower)
      cbd: [58, -32],            // Supertall landmark plaza
      food: [64, 24],            // ENTERABLE + LABELED: 汉堡餐厅 (beside Bubble Tea Shop!)
      station: [86, 32],         // High-speed Rail Station (unlabeled exterior)
      portRoad: [6, 56],         // Container port & lighthouse promenade
      school: [110, 8],          // ENTERABLE + LABELED: 樱花学校 (Modern Campus)
      themePark: [138, -46],     // Grand Disney castle + Universal globe area (unlabeled)
      residential: [142, 4],     // High-rise sea-view apartments (unlabeled)
      factory: [166, 34],        // Clean tech factory park (unlabeled)
      bellport: [184, -4],       // East sea-breeze pier (unlabeled)

      // Victoria Peak scenic lookout trail
      aetherGate: [94, 52],      // Peak Tram mid terrace (elev 6.5, unlabeled)
      aerie: [144, 58],          // Peak East lookout (elev 11.5, unlabeled)

      // Standalone sanctuary islet centered in the narrow strait between Carbon & Silicon!
      nexus: [-55, -28]          // ENTERABLE + LABELED: 图灵酒馆 (elev 0.85)
    },
    paths: [
      ['bridgeE', 'forum', 'mall', 'food', 'station'],
      ['forum', 'crystal', 'cbd', 'themePark', 'residential', 'factory'],
      ['residential', 'bellport'],
      ['spLanding', 'gallery', 'mall'],
      ['spLanding', 'portRoad', 'food'],
      ['spireDock', 'spLanding'],
      ['mall', 'school', 'residential'],
      ['themePark', 'school'],
      ['food', 'school'],
      ['station', 'aetherGate', 'aerie'],
      ['school', 'aetherGate'],
      ['bridgeMid', 'nexus']
    ],
    landmarks: {
      crystal: {
        name: '星晶大厦',
        icon: 'crystal',
        pin: [46, 26, -12],
        anchor: [46, -12],
        interior: 'crystal',
        stroll: [[46, -12], [50, -10], [42, -10], [46, -7]]
      },
      mall: {
        name: '星光商场',
        icon: 'mall',
        pin: [38, 13.5, 16],
        anchor: [38, 16],
        interior: 'mall',
        stroll: [[38, 16], [42, 18], [34, 18], [38, 20]]
      },
      gallery: {
        name: '星海美术馆',
        icon: 'gallery',
        pin: [-12, 11.5, 24],
        anchor: [-12, 24],
        interior: 'gallery',
        stroll: [[-12, 24], [-16, 22], [-8, 23], [-12, 27]]
      },
      food: {
        name: '汉堡餐厅',
        icon: 'food',
        pin: [64, 11.2, 24],
        anchor: [64, 24],
        interior: 'food',
        stroll: [[64, 24], [60, 23], [68, 23], [64, 27]]
      },
      school: {
        name: '樱花学校',
        icon: 'school',
        pin: [110, 13.2, 8],
        anchor: [110, 8],
        interior: 'school',
        stroll: [[110, 8], [106, 10], [114, 10], [110, 12]]
      },
      nexus: {
        name: '图灵酒馆',
        icon: 'nexus',
        pin: [-55, 15.2, -28],
        anchor: [-55, -28],
        interior: 'nexus',
        stroll: [[-55, -28], [-58, -25], [-52, -25], [-55, -23]]
      },
      forum: {
        name: '维港中心大道',
        icon: 'star',
        anchor: [16, 2],
        stroll: [[16, 2], [20, 5], [12, -1], [16, 6]]
      },
      cbd: {
        name: '中央商务区',
        icon: 'cbd',
        anchor: [58, -32],
        stroll: [[58, -32], [62, -29], [54, -29], [58, -27]]
      },
      station: {
        name: '明珠高铁站',
        icon: 'station',
        anchor: [86, 32],
        stroll: [[86, 32], [82, 31], [90, 31], [86, 35]]
      },
      aetherGate: {
        name: '山腰缆车站',
        icon: 'sparkle',
        anchor: [94, 52],
        stroll: [[94, 52], [91, 50], [97, 54]]
      },
      aerie: {
        name: '山顶观海阁',
        icon: 'cloud',
        anchor: [144, 58],
        stroll: [[144, 58], [141, 56], [147, 60]]
      },
      bellport: {
        name: '风铃港',
        icon: 'tower',
        anchor: [184, -4],
        stroll: [[184, -4], [181, -2], [187, -2]]
      }
    }
  }
};

// Three distinct, asymmetric corner islets tucked neatly off the outer sea corners
const islands = [
  ['roseport', '蔷薇樱花岛', -26, 122, 'sakura', 23, 15, 0.2],
  ['sunfield', '风车牧场岛', 176, 118, 'sun', 26, 18, -0.18],
  ['starhill', '繁星水晶礁', 182, -114, 'star', 22, 16, 0.34]
];

const seaNodes = {
  buoy: [-55, 24],
  southSea: [-55, 92],
  eastSea: [194, -4]
};
const ferries = [
  ['bayDock', 'buoy'],
  ['buoy', 'spireDock'],
  ['buoy', 'southSea'],
  ['bellport', 'eastSea']
];

const skyNodes = { bridgeMid: [-55, -2] };
const skyLinks = [];

const coast = districts.coast = {
  id: 'coast',
  name: '边角离岛',
  subtitle: '三座风情小岛',
  origin: [176, 118],
  radius: [28, 20],
  center: 'sunfield',
  symbol: 'star',
  nodes: {},
  paths: [],
  landmarks: {}
};

for (const [id, name, x, z, icon] of islands) {
  const dock = id + 'Dock';
  const sea = id + 'Sea';
  const dy = id === 'starhill' ? 14 : -13;
  coast.nodes[dock] = [x, z + dy];
  coast.nodes[id] = [x, z];
  coast.paths.push([dock, id]);
  if (id === 'roseport') {
    seaNodes[sea] = [x - 10, 92];
    ferries.push(['southSea', sea], [sea, dock]);
  } else if (id === 'sunfield') {
    seaNodes[sea] = [x - 20, 92];
    ferries.push(['southSea', sea], [sea, dock]);
  } else {
    seaNodes[sea] = [194, z + 18];
    ferries.push(['eastSea', sea], [sea, dock]);
  }
  coast.landmarks[id] = {
    name,
    icon,
    anchor: [x, z],
    stroll: [[x, z], [x - 3, z + 2], [x + 3, z + 1]]
  };
}

const nodeElevation = {};
for (const d of Object.values(districts)) {
  for (const n of Object.keys(d.nodes)) nodeElevation[n] = d.elevation || 0;
}
for (const key of Object.keys(seaNodes)) nodeElevation[key] = -0.95;
Object.assign(nodeElevation, {
  buoy: -0.95,
  bridgeW: 1.6,
  bridgeMid: 2.35,
  bridgeE: 1.6,
  observatory: 10.2,
  northE: 2.8,
  aetherGate: 6.5,
  aerie: 11.5,
  nexus: 0.85
});

function districtAt([x, z]) {
  if (islands.some(([, , cx, cz, , rx, rz]) => Math.hypot((x - cx) / (rx + 10), (z - cz) / (rz + 10)) <= 1.1)) {
    return coast;
  }
  return Object.values(districts).find(d => {
    if (d === coast) return false;
    const dx = (x - d.origin[0]) / (d.radius[0] + 6);
    const dz = (z - d.origin[1]) / (d.radius[1] + 6);
    return dx * dx + dz * dz <= 1.08;
  });
}

function worldToMinimap([x, z]) {
  return [
    ((x - worldBounds.minX) / worldBounds.width) * 100,
    ((z - worldBounds.minZ) / worldBounds.depth) * 100
  ];
}

function minimapToWorld(u, v) {
  return [
    worldBounds.minX + u * worldBounds.width,
    worldBounds.minZ + v * worldBounds.depth
  ];
}

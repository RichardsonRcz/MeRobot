'use strict';

// V9.0 Hong Kong–inspired Harbour Metropolis:
// Left 1/3 (`bay`): 碳基半岛 — Continental peninsula extending off the western frame edge.
// Narrow Strait (x: -42..-18): Cable-stayed bridge + standalone HD-2D 图灵酒馆 sanctuary islet + Liberty islet.
// Right 2/3 (`spire`): 硅基群岛 — Spacious curved Hong Kong Island–style modern metropolis.
// 3 Asymmetric Corner Islets: 蔷薇樱花岛 (SW), 风车牧场岛 (SE), 繁星水晶礁岛 (NE).
// All 22 Supabase place IDs remain valid & reachable. Minimal labels policy: ONLY the 7 enterable interiors show pins.
const worldBounds = { width: 320, depth: 224, minX: -160, maxX: 160, minZ: -112, maxZ: 112 };

const districts = {
  bay: {
    id: 'bay',
    name: '碳基半岛',
    subtitle: '大陆山水与古文明',
    symbol: 'cloud',
    center: 'plaza',
    origin: [-82, 2],
    radius: [50, 44],
    elevation: 0,
    nodes: {
      plaza: [-58, -2],          // Heritage riverside courtyard facing the narrow strait bridge
      bridgeW: [-44, -2],
      bayDock: [-43, 22],        // Peninsula ferry pier
      jetty: [-50, 22],
      tower: [-50, 32],          // SE Thai cape lookout (unlabeled)
      park: [-77, 10],           // Riverside lotus fountain garden (unlabeled)
      sanctum: [-62, 28],        // Thai golden temple courtyard (unlabeled)
      west: [-86, 18],           // Egyptian oasis crossroads (unlabeled)
      south: [-102, 22],         // Great Pyramids terrace (unlabeled)
      northW: [-98, -14],        // Mayan jungle pyramid plaza (unlabeled)
      northE: [-72, -18],        // Foothill trail toward observatory
      observatory: [-78, -36],   // ENTERABLE + LABELED: 望星天文台 (elev 10.2)
      moonbay: [-112, -32],      // Compatibility coastal cove node (NW peninsula shore, unlabeled)
      everwood: [-124, 6]        // Compatibility forest valley node (W peninsula pines, unlabeled)
    },
    paths: [
      ['bridgeW', 'bridgeMid', 'bridgeE'],
      ['bridgeW', 'plaza', 'park', 'west', 'south'],
      ['plaza', 'northE', 'observatory'],
      ['northE', 'northW', 'west'],
      ['northW', 'moonbay'],
      ['west', 'everwood'],
      ['park', 'sanctum', 'tower', 'jetty', 'bayDock'],
      ['plaza', 'jetty']
    ],
    landmarks: {
      observatory: {
        name: '望星天文台',
        icon: 'observatory',
        pin: [-78, 21.5, -36],
        anchor: [-78, -36],
        interior: 'observatory',
        stroll: [[-78, -36], [-80.8, -34.2], [-75.2, -34.5], [-78, -32.5]]
      },
      plaza: {
        name: '古韵御苑广场',
        icon: 'logo',
        anchor: [-58, -2],
        stroll: [[-58, -2], [-61, 1.5], [-55, -4.5], [-57, 2]]
      },
      park: {
        name: '清溪莲池',
        icon: 'park',
        anchor: [-77, 10],
        stroll: [[-77, 10], [-80, 8.5], [-74, 11.5], [-76, 7.5]]
      },
      sanctum: {
        name: '金塔佛苑',
        icon: 'crystal',
        anchor: [-62, 28],
        stroll: [[-62, 28], [-65, 26], [-59, 29], [-63, 31]]
      },
      tower: {
        name: '南角望海台',
        icon: 'tower',
        anchor: [-50, 32],
        stroll: [[-50, 32], [-52, 30], [-48, 33]]
      },
      moonbay: {
        name: '月白湾',
        icon: 'moon',
        anchor: [-112, -32],
        stroll: [[-112, -32], [-115, -30], [-109, -31]]
      },
      everwood: {
        name: '常青林',
        icon: 'park',
        anchor: [-124, 6],
        stroll: [[-124, 6], [-126, 8], [-122, 4]]
      }
    }
  },
  spire: {
    id: 'spire',
    name: '硅基群岛',
    subtitle: '21世纪海滨主岛',
    symbol: 'tower',
    center: 'forum',
    origin: [46, -2],
    radius: [68, 48],
    elevation: 0,
    nodes: {
      bridgeE: [-16, -2],
      spireDock: [-17, 22],
      spLanding: [-10, 22],

      forum: [14, 0],            // Open sunlit harbourfront fountain boulevard (clean starting vista!)
      gallery: [2, 18],          // ENTERABLE + LABELED: 星海美术馆 (Museum / Gallery)
      mall: [28, 8],             // ENTERABLE + LABELED: 星光商场 (Modern Retail Atrium)
      crystal: [34, -8],         // ENTERABLE + LABELED: 星晶大厦 (CBD Crystal Tower)
      cbd: [42, -20],            // Supertall landmark plaza (BoC / Empire State / Twin Towers)
      food: [46, 15],            // ENTERABLE + LABELED: 汉堡餐厅 (beside Bubble Tea Shop!)
      station: [60, 20],         // High-speed Rail Station (unlabeled exterior)
      portRoad: [12, 34],        // Container port & lighthouse promenade
      school: [74, 4],           // ENTERABLE + LABELED: 樱花学校 (Modern Campus)
      themePark: [92, -22],      // Disney castle + Universal globe area (unlabeled)
      residential: [96, 2],      // High-rise sea-view apartments (unlabeled)
      factory: [112, 14],        // Clean tech factory park (unlabeled)
      bellport: [118, -2],       // Compatibility east sea-breeze pier (unlabeled)

      // Victoria Peak scenic lookout trail
      aetherGate: [68, 28],      // Peak Tram mid terrace (elev 5.8, unlabeled)
      aerie: [96, 28],           // Peak East lookout (elev 10.6, unlabeled)

      // Standalone sanctuary islet centered in the narrow strait between Carbon & Silicon!
      nexus: [-30, -25]          // ENTERABLE + LABELED: 图灵酒馆 (elev 0.85)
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
        pin: [34, 24.5, -8],
        anchor: [34, -8],
        interior: 'crystal',
        stroll: [[34, -8], [37, -6.5], [31, -6], [35, -4.5]]
      },
      mall: {
        name: '星光商场',
        icon: 'mall',
        pin: [28, 12.6, 8],
        anchor: [28, 8],
        interior: 'mall',
        stroll: [[28, 8], [31, 9.5], [25, 9.5], [28, 11.2]]
      },
      gallery: {
        name: '星海美术馆',
        icon: 'gallery',
        pin: [2, 10.8, 18],
        anchor: [2, 18],
        interior: 'gallery',
        stroll: [[2, 18], [-1, 17], [5, 17.5], [2, 20.5]]
      },
      food: {
        name: '汉堡餐厅',
        icon: 'food',
        pin: [46, 10.6, 15],
        anchor: [46, 15],
        interior: 'food',
        stroll: [[46, 15], [43, 14], [49, 14], [46, 17.5]]
      },
      school: {
        name: '樱花学校',
        icon: 'school',
        pin: [74, 12.5, 4],
        anchor: [74, 4],
        interior: 'school',
        stroll: [[74, 4], [71, 5.8], [77, 5.5], [74, 7.5]]
      },
      nexus: {
        name: '图灵酒馆',
        icon: 'nexus',
        pin: [-30, 14.8, -25],
        anchor: [-30, -25],
        interior: 'nexus',
        stroll: [[-30, -25], [-32.8, -22.5], [-27.2, -22.5], [-30, -20.5]]
      },
      forum: {
        name: '维港中心大道',
        icon: 'star',
        anchor: [14, 0],
        stroll: [[14, 0], [17, 2.2], [11, -1.8], [14, 3.0]]
      },
      cbd: {
        name: '中央商务区',
        icon: 'cbd',
        anchor: [42, -20],
        stroll: [[42, -20], [45, -18], [39, -18], [42, -16]]
      },
      station: {
        name: '明珠高铁站',
        icon: 'station',
        anchor: [60, 20],
        stroll: [[60, 20], [57, 19], [63, 19], [60, 22]]
      },
      aetherGate: {
        name: '山腰缆车站',
        icon: 'sparkle',
        anchor: [68, 28],
        stroll: [[68, 28], [66, 26.5], [70, 29.5]]
      },
      aerie: {
        name: '山顶观海阁',
        icon: 'cloud',
        anchor: [96, 28],
        stroll: [[96, 28], [94, 26.5], [98, 29.5]]
      },
      bellport: {
        name: '风铃港',
        icon: 'tower',
        anchor: [118, -2],
        stroll: [[118, -2], [116, 0], [120, 0]]
      }
    }
  }
};

// Three distinct, asymmetric corner islets (SW, SE, NE) — zero floating pins for a crisp skyline!
const islands = [
  ['roseport', '蔷薇樱花岛', -86, 78, 'sakura', 26, 18, 0.22],
  ['sunfield', '风车牧场岛', 84, 82, 'sun', 28, 19, -0.18],
  ['starhill', '繁星水晶礁', 124, -74, 'star', 20, 15, 0.35]
];

const seaNodes = {
  buoy: [-30, 22],
  southSea: [-30, 58],
  eastSea: [132, -2]
};
const ferries = [
  ['bayDock', 'buoy'],
  ['buoy', 'spireDock'],
  ['buoy', 'southSea'],
  ['bellport', 'eastSea']
];

const skyNodes = { bridgeMid: [-30, -2] };
const skyLinks = [];

const coast = districts.coast = {
  id: 'coast',
  name: '边角离岛',
  subtitle: '三座风情小岛',
  origin: [84, 82],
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
  const dy = id === 'starhill' ? 13 : -15;
  coast.nodes[dock] = [x, z + dy];
  coast.nodes[id] = [x, z];
  coast.paths.push([dock, id]);
  if (id === 'roseport') {
    seaNodes[sea] = [x + 12, 58];
    ferries.push(['southSea', sea], [sea, dock]);
  } else if (id === 'sunfield') {
    seaNodes[sea] = [x - 16, 60];
    ferries.push(['southSea', sea], [sea, dock]);
  } else {
    seaNodes[sea] = [132, z + 18];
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
  aetherGate: 5.8,
  aerie: 10.6,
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

'use strict';

// V11.0 1000-Citizen Metropolis — Exact match to user's hand-drawn geography sketch!
// World canvas: 600 x 360 (minX:-300, maxX:300, minZ:-180, maxZ:180).
// - Left ~28% (`bay` 碳基半岛): Full North-to-South continent flaring into a wide SW cape.
// - Narrow Strait (x:-132..-36, z=-10): Bold horizontal cable-stayed bridge + standalone 图灵酒馆 islet + Liberty islet.
// - Right ~54% (`spire` 硅基群岛): Colossal 320x298 Hong Kong–style main island built for 1,000 citizens!
// - Edge Landmasses & Islets matching sketch positions:
//     * Top-center headland peeking from north edge (`moonbay` 月白湾)
//     * Top-right headland peeking from NE edge (`sunfield` 风车牧场)
//     * Tiny east-NE pearl islet (`starhill` 繁星水晶礁)
//     * Lower-left southern bay pocket islet (`roseport` 蔷薇樱花岛)
// All 22 Supabase place IDs remain valid & reachable. Minimal labels policy: ONLY the 7 enterable interiors show pins.
const worldBounds = { width: 600, depth: 360, minX: -300, maxX: 300, minZ: -180, maxZ: 180 };

const districts = {
  bay: {
    id: 'bay',
    name: '碳基半岛',
    subtitle: '纵贯南北大陆半岛',
    symbol: 'cloud',
    center: 'plaza',
    origin: [-192, -6],
    radius: [80, 175],
    elevation: 0,
    nodes: {
      plaza: [-156, -10],         // Heritage courtyard facing the strait bridge
      bridgeW: [-134, -10],
      bayDock: [-138, 34],        // Peninsula ferry pier
      jetty: [-148, 34],
      tower: [-146, 56],          // SE Thai cape lookout (unlabeled)
      park: [-176, 12],           // Riverside lotus fountain garden (unlabeled)
      sanctum: [-158, 48],        // Thai golden temple courtyard (unlabeled)
      west: [-196, 26],           // Egyptian oasis crossroads (unlabeled)
      south: [-216, 42],          // Great Pyramids terrace (unlabeled)
      northW: [-202, -32],        // Mayan jungle pyramid plaza (unlabeled)
      northE: [-168, -32],        // Foothill trail toward observatory
      observatory: [-176, -54],   // ENTERABLE + LABELED: 望星天文台 (elev 10.2)
      everwood: [-226, 118]       // SW southern coastal forest cape (unlabeled)
    },
    paths: [
      ['bridgeW', 'bridgeMid', 'bridgeE'],
      ['bridgeW', 'plaza', 'park', 'west', 'south'],
      ['plaza', 'northE', 'observatory'],
      ['northE', 'northW', 'west'],
      ['south', 'everwood'],
      ['park', 'sanctum', 'tower', 'jetty', 'bayDock'],
      ['plaza', 'jetty']
    ],
    landmarks: {
      observatory: {
        name: '望星天文台',
        icon: 'observatory',
        pin: [-176, 23, -54],
        anchor: [-176, -54],
        interior: 'observatory',
        stroll: [[-176, -54], [-180, -52], [-172, -52], [-176, -49]]
      },
      plaza: {
        name: '古韵御苑广场',
        icon: 'logo',
        anchor: [-156, -10],
        stroll: [[-156, -10], [-160, -6], [-152, -14], [-155, -5]]
      },
      park: {
        name: '清溪莲池',
        icon: 'park',
        anchor: [-176, 12],
        stroll: [[-176, 12], [-180, 10], [-172, 14], [-175, 9]]
      },
      sanctum: {
        name: '金塔佛苑',
        icon: 'crystal',
        anchor: [-158, 48],
        stroll: [[-158, 48], [-162, 46], [-154, 50], [-159, 52]]
      },
      tower: {
        name: '南角望海台',
        icon: 'tower',
        anchor: [-146, 56],
        stroll: [[-146, 56], [-149, 54], [-143, 58]]
      },
      everwood: {
        name: '常青林',
        icon: 'park',
        anchor: [-226, 118],
        stroll: [[-226, 118], [-230, 120], [-222, 116]]
      }
    }
  },
  spire: {
    id: 'spire',
    name: '硅基群岛',
    subtitle: '千人海滨大都市',
    symbol: 'tower',
    center: 'forum',
    origin: [118, 12],
    radius: [158, 148],
    elevation: 0,
    nodes: {
      bridgeE: [-34, -10],
      spireDock: [-34, 34],
      spLanding: [-18, 34],

      forum: [34, 0],             // Grand sunlit harbourfront fountain avenue
      gallery: [2, 34],           // ENTERABLE + LABELED: 星海美术馆 (Museum)
      mall: [62, 22],             // ENTERABLE + LABELED: 星光商场 (Modern Retail Atrium)
      crystal: [76, -16],         // ENTERABLE + LABELED: 星晶大厦 (CBD Core Tower)
      cbd: [96, -46],             // Supertall world landmark plaza
      food: [106, 30],            // ENTERABLE + LABELED: 汉堡餐厅 (beside Bubble Tea Shop!)
      station: [134, 40],         // High-speed Rail Station (unlabeled)
      portRoad: [24, 84],         // Deep-water container port & lighthouse promenade
      school: [158, 6],           // ENTERABLE + LABELED: 樱花学校 (Campus)
      themePark: [192, -62],      // Grand Disney + Universal Theme Park (unlabeled)
      residential: [204, 8],      // Massive high-rise residential neighborhoods (unlabeled)
      factory: [234, 52],         // Clean-tech solar factory park (unlabeled)
      bellport: [266, -10],       // East coastal harbour pier (unlabeled)

      // Victoria Peak scenic lookout trail
      aetherGate: [144, 78],      // Peak Tram mid terrace (elev 6.5, unlabeled)
      aerie: [206, 86],           // Peak East lookout (elev 11.5, unlabeled)

      // Standalone sanctuary islet centered in the narrow strait north of the bridge!
      nexus: [-84, -56]           // ENTERABLE + LABELED: 图灵酒馆 (elev 0.85)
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
        pin: [76, 29, -16],
        anchor: [76, -16],
        interior: 'crystal',
        stroll: [[76, -16], [80, -14], [72, -14], [76, -10]]
      },
      mall: {
        name: '星光商场',
        icon: 'mall',
        pin: [62, 15, 22],
        anchor: [62, 22],
        interior: 'mall',
        stroll: [[62, 22], [66, 24], [58, 24], [62, 26]]
      },
      gallery: {
        name: '星海美术馆',
        icon: 'gallery',
        pin: [2, 13, 34],
        anchor: [2, 34],
        interior: 'gallery',
        stroll: [[2, 34], [-2, 32], [6, 33], [2, 37]]
      },
      food: {
        name: '汉堡餐厅',
        icon: 'food',
        pin: [106, 12.5, 30],
        anchor: [106, 30],
        interior: 'food',
        stroll: [[106, 30], [102, 29], [110, 29], [106, 34]]
      },
      school: {
        name: '樱花学校',
        icon: 'school',
        pin: [158, 15, 6],
        anchor: [158, 6],
        interior: 'school',
        stroll: [[158, 6], [154, 8], [162, 8], [158, 11]]
      },
      nexus: {
        name: '图灵酒馆',
        icon: 'nexus',
        pin: [-84, 16, -56],
        anchor: [-84, -56],
        interior: 'nexus',
        stroll: [[-84, -56], [-88, -53], [-80, -53], [-84, -50]]
      },
      forum: {
        name: '维港中心大道',
        icon: 'star',
        anchor: [34, 0],
        stroll: [[34, 0], [38, 4], [30, -3], [34, 5]]
      },
      cbd: {
        name: '中央商务区',
        icon: 'cbd',
        anchor: [96, -46],
        stroll: [[96, -46], [100, -43], [92, -43], [96, -40]]
      },
      station: {
        name: '明珠高铁站',
        icon: 'station',
        anchor: [134, 40],
        stroll: [[134, 40], [130, 38], [138, 38], [134, 43]]
      },
      aetherGate: {
        name: '山腰缆车站',
        icon: 'sparkle',
        anchor: [144, 78],
        stroll: [[144, 78], [140, 76], [148, 80]]
      },
      aerie: {
        name: '山顶观海阁',
        icon: 'cloud',
        anchor: [206, 86],
        stroll: [[206, 86], [202, 84], [210, 88]]
      },
      bellport: {
        name: '风铃港',
        icon: 'tower',
        anchor: [266, -10],
        stroll: [[266, -10], [262, -8], [270, -8]]
      }
    }
  }
};

// Exact sketch edge headlands & islets:
// [id, name, x, z, icon, rx, rz, rot]
const islands = [
  ['moonbay',  '月白湾',     -10,  -170, 'moon',   48, 28, 0.0],    // Top-center headland peeking down from top edge
  ['sunfield', '风车牧场',   272,  -164, 'sun',    54, 40, -0.22],  // Top-right headland peeking down from NE edge
  ['starhill', '繁星水晶礁', 262,  -88,  'star',   14, 17, 0.2],    // Tiny pearl sea-stack islet east-NE of main island
  ['roseport', '蔷薇樱花岛', -80,  112,  'sakura', 26, 30, 0.14]    // Cozy lower-left bay pocket islet
];

const seaNodes = {
  buoy: [-84, 34],
  northSea: [-84, -124],
  eastSea: [284, -10],
  southSea: [-84, 76]
};
const ferries = [
  ['bayDock', 'buoy'],
  ['buoy', 'spireDock'],
  ['buoy', 'southSea'],
  ['buoy', 'northSea'],
  ['bellport', 'eastSea']
];

const skyNodes = { bridgeMid: [-84, -10] };
const skyLinks = [];

const coast = districts.coast = {
  id: 'coast',
  name: '边角离岛',
  subtitle: '四座外海风情地',
  origin: [-80, 112],
  radius: [28, 30],
  center: 'roseport',
  symbol: 'star',
  nodes: {},
  paths: [],
  landmarks: {}
};

for (const [id, name, x, z, icon] of islands) {
  const dock = id + 'Dock';
  const sea = id + 'Sea';
  const dy = id === 'moonbay' ? 24 : id === 'sunfield' ? 32 : id === 'starhill' ? 14 : -24;
  coast.nodes[dock] = [x, z + dy];
  coast.nodes[id] = [x, z];
  coast.paths.push([dock, id]);
  if (id === 'moonbay') {
    seaNodes[sea] = [x, -128];
    ferries.push(['northSea', sea], [sea, dock]);
  } else if (id === 'sunfield') {
    seaNodes[sea] = [284, -122];
    ferries.push(['eastSea', sea], [sea, dock]);
  } else if (id === 'starhill') {
    seaNodes[sea] = [284, z + 16];
    ferries.push(['eastSea', sea], [sea, dock]);
  } else {
    seaNodes[sea] = [-84, 76];
    ferries.push(['southSea', sea], [sea, dock]);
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
    const dx = (x - d.origin[0]) / (d.radius[0] + 8);
    const dz = (z - d.origin[1]) / (d.radius[1] + 8);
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

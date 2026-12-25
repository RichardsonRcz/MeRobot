'use strict';

// Single source of truth for the Hong Kong–inspired East–West Harbour Metropolis.
// West (`bay` ID kept for cloud save compatibility): 碳基半岛 (Mountains, winding river, Chinese/Egyptian/Mayan/Thai heritage).
// East (`spire` ID kept for cloud save compatibility): 硅基群岛 (21st-century world landmarks, theme park, full urban life, Peak AI Base).
// Minimal labels policy: ONLY the 7 enterable interior landmarks define `pin` so the skyline stays crisp and uncluttered.
const worldBounds = { width: 488, depth: 296, minX: -244, maxX: 244, minZ: -148, maxZ: 148 };

const districts = {
  bay: {
    id: 'bay',
    name: '碳基半岛',
    subtitle: '山水与古文明',
    symbol: 'cloud',
    center: 'plaza',
    origin: [-62, 2],
    radius: [48, 42],
    elevation: 0,
    nodes: {
      // Waterfront & bridge approach (east coast of peninsula facing the harbour)
      plaza: [-32, -2],          // Heritage riverside plaza near the harbour bridge
      bridgeW: [-20, -2],
      bayDock: [-17.5, 22],      // Peninsula ferry pier
      jetty: [-24, 22],
      tower: [-26, 30],          // Thai waterfront cape node (unlabeled exterior)

      // Winding river bridge & cultural plazas
      park: [-52, 8],            // Central riverside lotus garden (unlabeled)
      sanctum: [-38, 28],        // Thai golden temple courtyard (unlabeled)
      west: [-64, 18],           // Egyptian oasis crossroads (unlabeled)
      south: [-78, 20],          // Great Pyramids terrace (unlabeled)
      northW: [-76, -14],        // Mayan jungle pyramid plaza (unlabeled)
      northE: [-46, -18],        // Mountain foot trail toward observatory
      observatory: [-50, -34]    // ENTERABLE + LABELED: 望星天文台 on peninsula mountain peak (elev 10.2)
    },
    paths: [
      ['bridgeW', 'bridgeMid', 'bridgeE'],
      ['bridgeW', 'plaza', 'park', 'west', 'south'],
      ['plaza', 'northE', 'observatory'],
      ['northE', 'northW', 'west'],
      ['park', 'sanctum', 'tower', 'jetty', 'bayDock'],
      ['plaza', 'jetty']
    ],
    landmarks: {
      observatory: {
        name: '望星天文台',
        icon: 'observatory',
        pin: [-50, 21.5, -34],
        anchor: [-50, -34],
        interior: 'observatory',
        stroll: [[-50, -34], [-52.8, -32.2], [-47.2, -32.5], [-50, -30.5]]
      },
      plaza: {
        name: '古韵御苑广场',
        icon: 'logo',
        anchor: [-32, -2],
        stroll: [[-32, -2], [-35, 1.5], [-29, -5], [-31, 2]]
      },
      park: {
        name: '清溪莲池',
        icon: 'park',
        anchor: [-52, 8],
        stroll: [[-52, 8], [-55, 6.5], [-49, 10], [-51, 5.5]]
      },
      sanctum: {
        name: '金塔佛苑',
        icon: 'crystal',
        anchor: [-38, 28],
        stroll: [[-38, 28], [-41, 26], [-35, 29], [-39, 31]]
      },
      tower: {
        name: '南角望海台',
        icon: 'tower',
        anchor: [-26, 30],
        stroll: [[-26, 30], [-28, 28], [-24, 31]]
      }
    }
  },
  spire: {
    id: 'spire',
    name: '硅基群岛',
    subtitle: '21世纪海滨都会',
    symbol: 'tower',
    center: 'forum',
    origin: [64, -2],
    radius: [48, 44],
    elevation: 0,
    nodes: {
      // Harbour bridge & ferry arrivals (west coast of modern island)
      bridgeE: [20, -2],
      spireDock: [17.5, 22],
      spLanding: [24, 22],

      // Modern harbourfront & cultural belt
      forum: [34, -2],           // Central harbourfront boulevard (Arc de Triomphe / IFC)
      gallery: [32, 18],         // ENTERABLE + LABELED: 星海美术馆 (Museum / Gallery)
      mall: [42, 6],             // ENTERABLE + LABELED: 星光商场 (Shopping Mall)
      crystal: [44, -10],        // ENTERABLE + LABELED: 星晶大厦 (CBD Core Tower)
      cbd: [48, -18],            // Supertall landmark plaza (BoC / Empire State / Twin Towers)
      food: [54, 14],            // ENTERABLE + LABELED: 汉堡餐厅 (beside Bubble Tea Shop!)
      station: [62, 20],         // High-speed Rail Station (unlabeled exterior)
      portRoad: [36, 32],        // Container port & lighthouse promenade
      school: [74, 4],           // ENTERABLE + LABELED: 樱花学校 (Modern Campus)
      themePark: [88, -22],      // Disney castle + Universal globe area (unlabeled)
      residential: [92, 2],      // High-rise sea-view apartments (unlabeled)
      factory: [100, 12],        // Clean tech factory park (unlabeled)

      // Victoria Peak scenic lookout trail
      aetherGate: [68, 26],      // Peak Tram mid terrace (elev 5.8, unlabeled)
      aerie: [94, 26],           // Peak East lookout (elev 10.6, unlabeled)
      nexus: [0, -22.5]            // ENTERABLE + LABELED: 图灵酒馆 (Standalone Harbour Sanctuary Islet between Carbon & Silicon!)
    },
    paths: [
      ['bridgeE', 'forum', 'mall', 'food', 'station'],
      ['forum', 'crystal', 'cbd', 'themePark', 'residential', 'factory'],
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
        pin: [44, 21, -15.7],
        anchor: [44, -10],
        interior: 'crystal',
        stroll: [[44, -10], [47, -8.5], [41, -8], [45, -6.5]]
      },
      mall: {
        name: '星光商场',
        icon: 'mall',
        pin: [43, 10, 1],
        anchor: [42, 6],
        interior: 'mall',
        stroll: [[42, 6], [45, 7.5], [39, 7.5], [42, 9.2]]
      },
      gallery: {
        name: '星海美术馆',
        icon: 'gallery',
        pin: [31, 11, 12],
        anchor: [32, 18],
        interior: 'gallery',
        stroll: [[32, 18], [29, 17], [35, 17.5], [32, 20.5]]
      },
      food: {
        name: '汉堡餐厅',
        icon: 'food',
        pin: [54, 9.5, 10],
        anchor: [54, 14],
        interior: 'food',
        stroll: [[54, 14], [51, 13], [57, 13], [54, 16.5]]
      },
      school: {
        name: '樱花学校',
        icon: 'school',
        pin: [74, 12, -1.6],
        anchor: [74, 4],
        interior: 'school',
        stroll: [[74, 4], [71, 5.8], [77, 5.5], [74, 7.5]]
      },
      nexus: {
        name: '图灵酒馆',
        icon: 'nexus',
        pin: [0, 14.5, -26.5],
        anchor: [0, -22.5],
        interior: 'nexus',
        stroll: [[0, -22.5], [-2.8, -21.5], [2.8, -21.5], [0, -19.5]]
      },
      forum: {
        name: '维港中心大道',
        icon: 'star',
        anchor: [34, -2],
        stroll: [[34, -2], [36, -.3], [33, -4], [34, 1.5]]
      },
      cbd: {
        name: '中央商务区',
        icon: 'cbd',
        anchor: [48, -18],
        stroll: [[48, -18], [51, -16], [45, -16], [48, -14]]
      },
      station: {
        name: '明珠高铁站',
        icon: 'station',
        anchor: [62, 20],
        stroll: [[62, 20], [59, 19], [65, 19], [62, 22]]
      },
      aetherGate: {
        name: '山腰缆车站',
        icon: 'sparkle',
        anchor: [68, 26],
        stroll: [[68, 26], [66, 24.5], [70, 27.5]]
      },
      aerie: {
        name: '山顶观海阁',
        icon: 'cloud',
        anchor: [94, 26],
        stroll: [[94, 26], [92, 24.5], [96, 27.5]]
      }
    }
  }
};

const seaNodes = { buoy: [0, 22] };
const ferries = [['bayDock', 'buoy'], ['buoy', 'spireDock']];

// Cross-harbour cable-stayed bridge node (robot walks smoothly over the harbour deck!)
const skyNodes = { bridgeMid: [0, -2] };
const skyLinks = [];

// Outer islands share a travel tab. Each has a pier and a walkable village square.
const islands = [
  ['roseport', '蔷薇港', -62, 100, 'sakura'],
  ['sunfield', '向阳牧场', 62, 100, 'sun'],
  ['moonbay', '月白湾', -62, -100, 'moon'],
  ['starhill', '繁星丘', 62, -100, 'star'],
  ['everwood', '常青林', -185, 0, 'park'],
  ['bellport', '风铃港', 185, 0, 'tower']
];
const coast = districts.coast = {
  id: 'coast', name: '远海群岛', origin: [-62, 100], center: 'roseport',
  symbol: 'star', nodes: {}, paths: [], landmarks: {}
};
Object.assign(seaNodes, { northSea: [10, -54], channel: [10, 8], southSea: [9, 54] });
ferries.push(['buoy', 'channel'], ['channel', 'northSea'], ['buoy', 'southSea']);
for (const [id, name, x, z, icon] of islands) {
  const sign = Math.sign(z) || -1;
  const dock = id + 'Dock';
  coast.nodes[dock] = [x, z - sign * 41];
  coast.nodes[id] = [x, z];
  coast.paths.push([dock, id]);
  const junction = id + 'Sea';
  seaNodes[junction] = [x, z < 0 ? -54 : 54];
  ferries.push([z < 0 ? 'northSea' : 'southSea', junction], [junction, dock]);
  coast.landmarks[id] = {name, icon, anchor: [x, z], pin: [x, 10, z - 6],
    stroll: [[x, z], [x - 3, z + 2], [x + 3, z + 1]]};
}

const nodeElevation = {};
for (const d of Object.values(districts)) {
  for (const n of Object.keys(d.nodes)) nodeElevation[n] = d.elevation || 0;
}
for (const key of Object.keys(seaNodes)) nodeElevation[key] = -.95;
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
  return Object.values(districts).find(d => {
    if (d === coast) return islands.some(([, , cx, cz]) => Math.hypot((x - cx) / 54, (z - cz) / 42) <= 1.05);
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

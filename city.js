'use strict';

// Single source of truth for Xinghai City 3D world coordinates (right-handed Y-up).
// V6.0 adds the levitating sky archipelago `aether` (elevation 20.5) including the AI Secret Base (`nexus`).
const worldBounds = { width: 158, depth: 98, minX: -79, maxX: 79, minZ: -64, maxZ: 34 };

const districts = {
  bay: {
    id: 'bay',
    name: '晴湾镇',
    subtitle: '滨海科创港',
    symbol: 'tower',
    center: 'plaza',
    origin: [-46, 0],
    radius: [29.5, 22.5],
    elevation: 0,
    nodes: {
      plaza: [-46, 0.5],
      west: [-54, -1.5],
      east: [-37.5, -1.5],
      northW: [-53, -8.5],
      northE: [-38.5, -8.5],
      school: [-58.5, -9],
      cbd: [-46, -10.5],
      mall: [-31.5, -8],
      south: [-46.5, 8],
      beach: [-46.5, 14],
      sandW: [-55.5, 13.5],
      park: [-58.5, 8],
      coveE: [-35, 13.5],
      food: [-37.5, 9.5],
      tower: [-26, 9.5],
      jetty: [-21.5, 12.2],
      bayDock: [-16, 12.5]
    },
    paths: [
      ['school', 'northW', 'west', 'plaza', 'east', 'northE', 'mall'],
      ['northW', 'cbd', 'northE'],
      ['cbd', 'plaza'],
      ['west', 'south', 'plaza'],
      ['south', 'beach'],
      ['park', 'sandW', 'beach', 'coveE', 'food'],
      ['park', 'west'],
      ['food', 'south'],
      ['food', 'east'],
      ['coveE', 'tower', 'jetty', 'bayDock']
    ],
    landmarks: {
      school: {
        name: '樱花学校',
        pin: [-64, 12.5, -13],
        anchor: [-64, -13],
        interior: 'school',
        stroll: [[-58.5, -9], [-61, -6.2], [-56.5, -7.2], [-59.5, -10.2]]
      },
      cbd: {
        name: '云端 CBD',
        pin: [-46, 25.5, -16],
        anchor: [-46, -16],
        stroll: [[-46, -10.5], [-49, -9.2], [-43, -9.2], [-46, -7.8]]
      },
      mall: {
        name: '星光商场',
        pin: [-28, 12.5, -12.5],
        anchor: [-28, -12.5],
        interior: 'mall',
        stroll: [[-31.5, -8], [-29, -6.2], [-34, -6.5], [-32.2, -9.6]]
      },
      park: {
        name: '喷泉公园',
        pin: [-63.5, 8.8, 9.5],
        anchor: [-63.5, 9.5],
        stroll: [[-58.5, 8], [-58, 11.2], [-60, 5.8], [-56.8, 9.5]]
      },
      food: {
        name: '汉堡餐厅',
        pin: [-37.5, 10.2, 6.2],
        anchor: [-37.5, 6.2],
        interior: 'food',
        stroll: [[-37.5, 9.5], [-40.5, 10.2], [-34.5, 10.2], [-37.5, 11.8]]
      },
      tower: {
        name: '海角灯塔',
        pin: [-22.5, 18.8, 5.5],
        anchor: [-22.5, 5.5],
        stroll: [[-26, 9.5], [-28.5, 8], [-24.2, 11.2], [-27.2, 11.4]]
      },
      plaza: {
        name: '中央广场',
        icon: 'logo',
        anchor: [-46, 0.5],
        stroll: [[-46, 0.5], [-49, 2.2], [-43, -1.5], [-44, 3]]
      }
    }
  },
  spire: {
    id: 'spire',
    name: '星穹新区',
    subtitle: '幻想浮城',
    symbol: 'star',
    center: 'forum',
    origin: [46, 0],
    radius: [29.5, 22.5],
    elevation: 0,
    nodes: {
      spireDock: [16, 12.5],
      spLanding: [21.8, 12.2],
      spPromenade: [24.2, 0.5],
      spWest: [34.5, 0.5],
      forum: [46, 0.5],
      spEast: [57.5, 0.5],
      spQuay: [26.8, 13.8],
      spSouth: [46, 13.8],
      spNorth: [46, -9.8],
      spGateW: [36.8, -6],
      spGateE: [55.2, -6],
      observatory: [33.5, -9.2],
      crystal: [58.5, -9.2],
      gallery: [34.5, 13.5],
      station: [57.5, 13.2]
    },
    paths: [
      ['spireDock', 'spLanding', 'spPromenade', 'spWest', 'forum', 'spEast'],
      ['spLanding', 'spQuay', 'gallery', 'spSouth', 'forum'],
      ['spSouth', 'station', 'spEast'],
      ['spWest', 'spGateW', 'observatory', 'spNorth', 'forum'],
      ['spNorth', 'crystal', 'spGateE', 'spEast'],
      ['spGateW', 'spNorth'],
      ['spGateE', 'spNorth']
    ],
    landmarks: {
      observatory: {
        name: '望星天文台',
        pin: [28.5, 13.8, -13.2],
        anchor: [30.5, -13],
        interior: 'observatory',
        stroll: [[33.5, -9.2], [35.5, -7.2], [31.5, -7.6], [36, -10.5]]
      },
      crystal: {
        name: '星晶大厦',
        pin: [61.5, 18.2, -13.5],
        anchor: [61.5, -13.5],
        interior: 'crystal',
        stroll: [[58.5, -9.2], [56, -7.5], [60.8, -7], [55.8, -10.2]]
      },
      gallery: {
        name: '星海美术馆',
        pin: [34.5, 10.6, 8.2],
        anchor: [34.5, 7.6],
        interior: 'gallery',
        stroll: [[34.5, 13.5], [31.8, 12.6], [37.5, 12.8], [34.5, 15.2]]
      },
      station: {
        name: '星穹车站',
        pin: [60.8, 7.8, 8.4],
        anchor: [60.2, 7.5],
        stroll: [[57.5, 13.2], [54.2, 12.8], [60.8, 13.6], [56.5, 15]]
      },
      forum: {
        name: '星穹广场',
        icon: 'star',
        anchor: [46, 0.5],
        stroll: [[46, 0.5], [49, 2.2], [43, -1.8], [44.2, 3.2]]
      }
    }
  },
  aether: {
    id: 'aether',
    name: '云上浮岛',
    subtitle: 'AI 幻想秘境',
    symbol: 'cloud',
    center: 'nexus',
    origin: [0, -40],
    radius: [23.5, 16.5],
    elevation: 20.5,
    nodes: {
      aetherGate: [0, -29.2],
      aetherPlaza: [0, -35.8],
      sanctum: [-12.5, -40.5],
      aerie: [12.5, -40.5],
      nexus: [0, -42.5]
    },
    paths: [
      ['aetherGate', 'aetherPlaza', 'nexus'],
      ['aetherPlaza', 'sanctum', 'nexus'],
      ['aetherPlaza', 'aerie', 'nexus']
    ],
    landmarks: {
      nexus: {
        name: 'AI 秘密基地',
        icon: 'nexus',
        pin: [0, 34.5, -44.5],
        anchor: [0, -44.5],
        interior: 'nexus',
        stroll: [[0, -42.5], [-4.2, -39.5], [4.2, -39.5], [0, -36.5]]
      },
      sanctum: {
        name: '星辉圣殿',
        icon: 'crystal',
        pin: [-14.2, 30.8, -42.2],
        anchor: [-14.2, -42.2],
        stroll: [[-12.5, -40.5], [-10.5, -38.8], [-14.5, -38.2], [-11.5, -42.2]]
      },
      aerie: {
        name: '云海观星阁',
        icon: 'cloud',
        pin: [14.2, 31.4, -42.2],
        anchor: [14.2, -42.2],
        stroll: [[12.5, -40.5], [10.5, -38.8], [14.5, -38.2], [11.5, -42.2]]
      },
      aetherGate: {
        name: '云港广场',
        icon: 'sparkle',
        anchor: [0, -29.2],
        stroll: [[0, -29.2], [-3.2, -31.5], [3.2, -31.5], [0, -33.2]]
      }
    }
  }
};

const seaNodes = { buoy: [0, 12.5] };
const ferries = [['bayDock', 'buoy'], ['buoy', 'spireDock']];

// Luminous diagonal Sky-Lift Energy Bridges connecting lower islands up to Aether floating archipelago!
const skyNodes = {
  skyWest: [-15.5, -19.5],
  skyEast: [15.5, -19.5]
};
const skyLinks = [
  ['mall', 'skyWest'],
  ['skyWest', 'aetherGate'],
  ['observatory', 'skyEast'],
  ['skyEast', 'aetherGate']
];

const nodeElevation = {};
for (const d of Object.values(districts)) {
  for (const n of Object.keys(d.nodes)) nodeElevation[n] = d.elevation || 0;
}
Object.assign(nodeElevation, { buoy: -0.95, skyWest: 10.5, skyEast: 10.5 });

function districtAt([x, z]) {
  return Object.values(districts).find(d => {
    const dx = (x - d.origin[0]) / (d.radius[0] + 4);
    const dz = (z - d.origin[1]) / (d.radius[1] + 4);
    return dx * dx + dz * dz <= 1.05;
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

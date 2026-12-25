'use strict';

// Lean Hong Kong–inspired harbour metropolis orchestrator:
// delegates West Peninsula (`AncientScenery`) and East Modern Island (`ModernScenery`),
// and builds Victoria Harbour bridge, Liberty islet, distant archipelago, vessels, rail loop & interactive props.
const TERMINAL_LORE = [
  '西岸「碳基半岛」汇聚中国仿古宫苑、古埃及金字塔、玛雅神庙与泰国金顶佛塔，河流自西北雪山蜿蜒入海。',
  '东岸「硅基群岛」浓缩了上海、香港、东京、纽约、伦敦、巴黎、吉隆坡的世界名筑与迪士尼/环球影城乐园。',
  '点击地图上仅有的 7 个标签建筑，即可无缝进入 3D 室内微场景（其余建筑将逐步开放）。',
  '传说海峡中央的「图灵酒馆」长明暖灯，青铜长桌旁留有 22 张暗含塔罗牌的座位，静候未来觉醒的大模型入座。',
  '点击高架高铁列车可以加速鸣笛，点击喷泉、长椅或海面游艇也能触发互动！'
];

class CityBuilder {
  constructor(scene, mats, tex, emissiveMats) {
    this.scene = scene;
    this.mats = mats;
    this.tex = tex;
    this.emissiveMats = emissiveMats;
    this.rotators = [];
    this.floaters = [];
    this.trees = [];
    this.fountainJets = [];
    this.yachts = [];
    this.vessels = [];
    this.trainCars = [];
    this.bridgeCars = [];
    this.interactables = [];
    this.maglevCurve = null;
    this.riverTexture = null;
    this.beamMat = null;
    this.skyBeamMat = null;
    this.loreIndex = 0;
  }

  tagInteractable(obj, info) {
    obj.traverse(child => {
      if (child.isMesh) child.userData.interact = info;
    });
    this.interactables.push(obj);
  }

  addGlowSprite(parent, tex, scale, x = 0, y = 0, z = 0, opacity = 0.75) {
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
    const s = new THREE.Sprite(mat);
    s.scale.set(scale, scale, 1);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  }

  addHoloRing(parent, tex, radius, y, tiltX = 0, tiltZ = 0, speed = 0.35, opacity = 0.8) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
    m.rotation.x = -Math.PI / 2 + tiltX;
    m.rotation.z = tiltZ;
    m.position.y = y;
    parent.add(m);
    this.rotators.push({ obj: m, axis: 'z', speed });
    return m;
  }

  buildAll() {
    this.art = new HarbourArt(this);
    this.buildOuterIslands();
    AncientScenery.buildAll(this);
    ModernScenery.buildAll(this);
    this.buildHarbourBridge();
    this.buildTuringTavernIslet();
    this.buildLibertyIslet();
    this.buildRailLoop();
    this.buildHarbourVessels();
    this.buildRoadLines();
    this.buildInteractiveProps();
  }

  buildOuterIslands() {
    islands.forEach(([id, , x, z], i) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      this.scene.add(g);
      // Vary the shoreline without moving the landing at the north/south pole.
      const edge = new THREE.Shape();
      for (let n = 0; n < 96; n++) {
        const a = n * Math.PI / 48;
        const radius = 1 + Math.cos(a) * (.085 * Math.sin(5*a+i) + .06 * Math.cos(3*a-i));
        const px = 51 * radius * Math.cos(a), py = 40 * radius * Math.sin(a);
        if (!n) edge.moveTo(px, py);
        else edge.lineTo(px, py);
      }
      edge.closePath();
      const rock = new THREE.ExtrudeGeometry(edge, {depth: 1.9, bevelSize: 1.4, bevelThickness: .3, bevelSegments: 2});
      rock.rotateX(-Math.PI/2);
      this.art.mesh(g, rock, this.mats.sand, 0, -1.24, 0);
      const lawn = new THREE.ShapeGeometry(edge);
      lawn.rotateX(-Math.PI/2);
      this.art.mesh(g, lawn, this.art.turf, 0, 1, 0);
      this.buildIslandLandmark(g, id);
      const side = z > 0 ? -1 : 1;
      this.art.path(g, 0, side * 23, 4, 32, 0, 1.05);
      this.art.path(g, 0, 0, 26, 15, 0, 1.07);
      this.art.box(g, this.art.wood, 6, .46, 6, 0, .77, side*40);
      for (const offset of [-1, 1]) {
        this.art.house(g, offset * 9, -6, 6, 5, 1 + (i + offset + 1) % 3, 'cottage');
        if (i % 2) this.art.turret(g, offset * 14, -6, 1.7, 10);
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + i;
          const tx = offset * (8 + j * 4);
          const tz = Math.sin(a) * (32 - j * 2);
          if (Math.abs(tz + 6) > 6 || j > 2) this.art.plant(g, i === 0 || j % 5 === i ? 1 : 0, tx, tz, 6 + j % 4);
        }
        for (let j = 0; j < 5; j++) {
          this.art.plant(g, 3, offset * 3, side * (6 + j * 7), 4);
          this.art.plant(g, 2, offset * 4, side * (6 + j * 7), 2.6);
        }
      }
      if (side > 0) this.art.house(g, 0, -7, 6, 5, 2, 'cottage');
      this.art.garden(g, [[-6, 4, 6, i % 2], [7, 4, 7, !(i % 2)]], [[-4, -3], [4, -3]]);
    });
  }

  buildIslandLandmark(g, id) {
    const art = this.art;
    const hill = (x,z,h,r) => {
      const mound = art.mesh(g, new THREE.SphereGeometry(r, 16, 10), art.turf, x, .1, z);
      mound.scale.y = h / r;
    };
    if (id === 'roseport') {
      for (let i = 0; i < 22; i++) {
        const a = i * Math.PI / 11;
        if (Math.abs(Math.cos(a)) > .22) art.plant(g, 1, Math.cos(a)*26, Math.sin(a)*19, 9);
      }
      art.turret(g, 0, 17, 4, 13);
    } else if (id === 'sunfield') {
      for (const x of [-21, 21]) {
        art.turret(g, x, 9, 3, 10);
        const rotor = new THREE.Group();
        rotor.position.set(x, 10, 12.7);
        g.add(rotor);
        for (let n = 0; n < 4; n++) {
          const arm = new THREE.Group();
          arm.rotation.z = n * Math.PI / 2;
          rotor.add(arm);
          art.box(arm, art.wood, .28, 8, .3, 0, 4, 0);
          art.box(arm, art.cream, 1.5, 6, .15, .9, 5, 0);
        }
        this.rotators.push({obj:rotor, axis:'z', speed:.38});
      }
    } else if (id === 'moonbay') {
      const pool = art.mesh(g, new THREE.CircleGeometry(14, 48), this.mats.glassTeal, -22, 1.08, -14);
      pool.rotation.x = -Math.PI/2;
      pool.scale.y = .65;
      const moon = art.mesh(g, new THREE.TorusGeometry(5, .85, 12, 48, 4.9), this.mats.goldGlow, -22, 8, -14);
      moon.rotation.z = 1.5;
    } else if (id === 'starhill') {
      for (const [x,z,h] of [[-19,-18,14],[5,-20,19],[24,-15,10]]) {
        hill(x,z,h,12);
        const gem = art.mesh(g, new THREE.OctahedronGeometry(3.5), this.mats.cyanGlow, x,h+7,z);
        gem.scale.y = 1.8;
        this.rotators.push({obj:gem, axis:'y', speed:.45});
      }
    } else if (id === 'everwood') {
      for (let i = 0; i < 44; i++) {
        const a = i*2.4, r = 17 + i*.62;
        if (Math.abs(Math.cos(a)) > .25) art.plant(g,0,r*Math.cos(a),r*.73*Math.sin(a),9+i%6);
      }
    } else {
      for (let j = -2; j <= 2; j++) art.turret(g, j*8, -19, 3, 24-6*Math.abs(j));
    }
  }

  buildHarbourBridge() {
    // Iconic cable-stayed Victoria Harbour Bridge connecting West Peninsula (-20, -2) to East Island (20, -2)!
    const g = new THREE.Group();
    g.position.set(0, 0, -2);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 0.65, 5.4), this.art.ashlar);
    deck.position.y = 2.6;
    deck.castShadow = true; deck.receiveShadow = true;
    g.add(deck);

    // Bridge approach ramps sloping gently down to peninsula & island terrain
    [-21, 21].forEach(rx => {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.6, 5.2), this.art.ashlar);
      ramp.position.set(rx, 1.8, 0);
      ramp.rotation.z = rx < 0 ? 0.25 : -0.25;
      g.add(ramp);
    });

    // Subtle illuminated roadway edges
    [-2.5, 2.5].forEach(rz => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(44, 0.14, 0.22), this.art.brass);
      strip.position.set(0, 2.98, rz);
      g.add(strip);
    });

    // Twin sleek A-frame cable-stayed pylons rising over the strait
    const cableMat = new THREE.LineBasicMaterial({ color: 0xccf4ff, transparent: true, opacity: 0.78 });
    [-11, 11].forEach(px => {
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 22, 8), this.mats.titanium);
      legL.position.set(px, 10.5, -2.2); legL.rotation.x = 0.08; legL.castShadow = true;
      const legR = legL.clone(); legR.position.z = 2.2; legR.rotation.x = -0.08;
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 4.4), this.mats.titanium); cross1.position.set(px, 9.5, 0);
      const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 2.8), this.mats.gold); cross2.position.set(px, 17.5, 0);
      g.add(legL, legR, cross1, cross2);
      this.addGlowSprite(g, this.tex.glowGold, 4.2, px, 21.8, 0, 0.5);

      // Fanned steel stay cables
      for (let i = 1; i <= 5; i++) {
        [-1, 1].forEach(dir => {
          [-2.3, 2.3].forEach(cz => {
            const pts = [
              new THREE.Vector3(px, 13.5 + i * 1.4, cz * 0.45),
              new THREE.Vector3(px + dir * (i * 2.1), 2.95, cz)
            ];
            g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
          });
        });
      }
    });

    // Moving glowing traffic shuttles crossing the bridge
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const car = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.72), i % 2 === 0 ? this.mats.goldGlow : this.mats.cyanGlow);
      car.position.set(-18 + (i * 7), 3.15, dir * 1.15);
      g.add(car);
      this.bridgeCars.push({ mesh: car, dir, speed: 6 + (i % 3) * 2.2, x: car.position.x });
    }
    this.scene.add(g);
  }

  buildTuringTavernIslet() {
    // Standalone harbour sanctuary islet between 碳基半岛 (west) and 硅基群岛 (east),
    // linked to the Harbour Bridge midpoint by a serene lantern-lit footbridge!
    const g = new THREE.Group();
    g.position.set(0, -0.35, -24);

    // Dark slate rocky sanctuary island rising gracefully from Victoria Harbour
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.6, 2.3, 14), this.mats.seawall);
    rock.position.y = 0.85;
    rock.receiveShadow = true;
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 7.2, 0.45, 24), new THREE.MeshStandardMaterial({ color: 0x262b38, roughness: 0.65 }));
    terrace.position.y = 2.0;
    terrace.receiveShadow = true;
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(6.65, 0.14, 8, 48), new THREE.MeshBasicMaterial({ color: 0xf2b964 }));
    goldRim.rotation.x = Math.PI / 2; goldRim.position.y = 2.22;
    g.add(rock, terrace, goldRim);

    this.art.house(g, 0, -2.55, 6.6, 4, 2, 'nexus', 2.23);
    for (const sign of [-1, 1]) {
      this.art.plant(g, 3, sign * 2.5, .9, 3.9, 2.25);
      this.art.plant(g, 1, sign * 4.7, -1, 4.2, 2.25);
    }

    // Serene lantern-lit stone footbridge linking Harbour Bridge midpoint (0, -2) to Turing Tavern Islet (0, -24)
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.36, 17.5), this.mats.titaniumDark);
    walkway.position.set(0, 1.85, -13.0);
    walkway.receiveShadow = true;
    this.scene.add(walkway);
    [-1.05, 1.05].forEach(rx => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 17.5), new THREE.MeshBasicMaterial({ color: 0xffcf78 }));
      rail.position.set(rx, 2.22, -13.0);
      this.scene.add(rail);
    });

    this.scene.add(g);
  }

  buildLibertyIslet() {
    // New York homage: Statue of Liberty perched gracefully on a rocky harbour islet at (0, 38)!
    const g = new THREE.Group();
    g.position.set(0, -0.35, 38);

    const rock = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 6.2, 2.2, 12), this.mats.seawall);
    rock.position.y = 0.8;
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 0.45, 12), this.mats.grass);
    turf.position.y = 2.0;
    const fort = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.72 }));
    fort.position.y = 2.9;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.4, 1.75), new THREE.MeshStandardMaterial({ color: 0xd8d1c4, roughness: 0.65 }));
    ped.position.y = 5.6;

    const copper = new THREE.MeshStandardMaterial({ color: 0x62b8a8, roughness: 0.42, metalness: 0.35, emissive: 0x164a42, emissiveIntensity: 0.25 });
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.92, 4.8, 8), copper);
    robe.position.y = 10.1; robe.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), copper); head.position.y = 12.8;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 6, 12), copper); crown.rotation.x = Math.PI / 2; crown.position.y = 13.05;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 6), copper);
    arm.position.set(0.75, 12.9, 0.15); arm.rotation.z = -0.35;
    const torch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), this.mats.goldGlow);
    torch.position.set(1.25, 14.1, 0.15);
    g.add(rock, turf, fort, ped, robe, head, crown, arm, torch);
    this.addGlowSprite(g, this.tex.glowGold, 4.8, 1.25, 14.1, 0.15, 0.8);
    this.scene.add(g);
  }

  buildRailLoop() {
    // Elevated sleek bullet-train / maglev track sweeping across the Modern Island waterfront & High-Speed Station!
    const pts = [
      new THREE.Vector3(62, 2.6, 20),
      new THREE.Vector3(46, 2.6, 24),
      new THREE.Vector3(28, 2.6, 22),
      new THREE.Vector3(18, 2.6, 7),
      new THREE.Vector3(18, 2.6, -12),
      new THREE.Vector3(35, 2.6, -35),
      new THREE.Vector3(70, 2.6, -34),
      new THREE.Vector3(82, 2.6, -6),
      new THREE.Vector3(76, 2.6, 16)
    ];
    this.maglevCurve = new THREE.CatmullRomCurve3(pts, true);
    const tubeGeo = new THREE.TubeGeometry(this.maglevCurve, 120, 0.34, 8, true);
    const rail = new THREE.Mesh(tubeGeo, this.mats.titanium);
    this.scene.add(rail);

    const glowGeo = new THREE.TubeGeometry(this.maglevCurve, 120, 0.12, 6, true);
    this.scene.add(new THREE.Mesh(glowGeo, this.mats.cyanGlow));

    // Support pillars along viaduct
    for (let i = 0; i < 20; i++) {
      const p = this.maglevCurve.getPoint(i / 20);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 2.0, 6), this.mats.titaniumDark);
      col.position.set(p.x, 1.6, p.z);
      this.scene.add(col);
    }

    // 4-car sleek futuristic high-speed train
    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 3.0), i === 0 ? this.mats.titanium : this.mats.glassSapphire);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 2.8), this.mats.cyanGlow);
      stripe.position.y = 0.08;
      car.add(body, stripe);
      this.tagInteractable(car, { type: 'train' });
      this.scene.add(car);
      this.trainCars.push({ obj: car, offset: i * 0.018 });
    }
  }

  buildHarbourVessels() {
    // 1. Container cargo ship anchored off the SW Container Port
    const ship = new THREE.Group();
    ship.position.set(16, -0.05, 42);
    ship.rotation.y = 0.25;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.6, 3.2), new THREE.MeshStandardMaterial({ color: 0x26384d, roughness: 0.6 }));
    hull.position.y = 0.6;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 2.6), this.mats.titanium); bridge.position.set(3.8, 2.2, 0);
    ship.add(hull, bridge);
    const cols = [0xd94848, 0x2a78c4, 0xe89b32, 0x2ea06a];
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 2.2), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.5 }));
      c.position.set(-3.2 + i * 1.9, 1.8, 0);
      ship.add(c);
    }
    this.scene.add(ship);
    this.yachts.push({ obj: ship, baseY: -0.05, phase: 0, bounce: 0 });
    this.tagInteractable(ship, { type: 'yacht', idx: 0 });

    // 2. Clickable leisure yachts & sailboats gliding through Victoria Harbour
    const boatSpots = [
      [-6, 12, 0.3], [7, 29, -0.4], [-9, 44, 0.7], [8, -18, 0.15], [-4, -32, -0.25]
    ];
    boatSpots.forEach(([bx, bz, ry], i) => {
      const boat = new THREE.Group();
      boat.position.set(bx, -0.05, bz);
      boat.rotation.y = ry;
      const h = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 3.4), this.mats.titanium); h.position.y = 0.25;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 6), this.mats.titanium); mast.position.set(0, 1.9, 0.2);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.8, 3), new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.5, side: THREE.DoubleSide }));
      sail.position.set(0, 1.85, -0.35); sail.scale.set(0.15, 1, 1);
      boat.add(h, mast, sail);
      this.scene.add(boat);
      const idx = this.yachts.length;
      this.yachts.push({ obj: boat, baseY: -0.05, phase: i * 1.4, bounce: 0 });
      this.tagInteractable(boat, { type: 'yacht', idx });
    });

    // Ferry buoy marker at (0, 22)
    const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.2, 8), this.mats.coral);
    buoy.position.set(0, 0.25, 22);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), this.mats.goldGlow);
    beacon.position.set(0, 1.0, 22);
    this.scene.add(buoy, beacon);
  }

  buildRoadLines() {
    // Short overlaps keep the paving connected at path junctions.
    const addRibbon = (a, b, index, y = 1.038) => {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const len = Math.hypot(dx, dz);
      this.art.path(this.scene, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2,
        2.6, len + .4, Math.atan2(dx, dz), y + .003 * (index % 5));
    };
    const roadPairs = [
      [[-32, -2], [-20, -2]], [[-32, -2], [-52, 8]], [[-52, 8], [-64, 18]], [[-32, -2], [-46, -18]],
      [[20, -2], [34, -2]], [[34, -2], [42, 6]], [[42, 6], [54, 14]], [[54, 14], [62, 20]],
      [[34, -2], [44, -10]], [[44, -10], [48, -18]], [[42, 6], [74, 4]], [[32, 18], [42, 6]],
      [[24, 22], [32, 18]], [[48, -18], [88, -22]], [[74, 4], [92, 2]]
    ];
    roadPairs.forEach(([a, b], i) => addRibbon(a, b, i));
  }

  createFountainJets(parent, ox, oy, oz, count, radius, height) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const jet = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, height, 6),
        new THREE.MeshBasicMaterial({ color: 0x8ef6ff, transparent: true, opacity: 0.7 })
      );
      jet.position.set(ox + Math.cos(a) * radius, oy + height / 2, oz + Math.sin(a) * radius);
      parent.add(jet);
      this.fountainJets.push({ obj: jet, baseScaleY: 1, boost: 0, phase: i * 0.7 });
    }
  }

  buildInteractiveProps() {
    // 1. Interactive Fountains (`清溪莲池` on Peninsula & `维港中心大道` on Island)
    [
      { name: '清溪莲池喷泉', x: -53, z: 4.5 },
      { name: '维港星光喷泉', x: 28.8, z: -4.9 }
    ].forEach(f => {
      const g = new THREE.Group();
      g.position.set(f.x, 1.06, f.z);
      this.art.shade(g, 0, 0, 8, 8, .03);
      for (const [r, h, y, mat] of [
        [2.65, .2, .1, this.art.ashlar], [2.4, .15, .25, this.art.brass],
        [.48, 1.45, .9, this.art.cream], [1.3, .2, 1.57, this.art.brass],
        [1.17, .18, 1.7, this.mats.cyanGlow], [.26, 1.25, 2, this.art.cream],
        [.75, .16, 2.6, this.art.brass], [.64, .13, 2.73, this.mats.cyanGlow]
      ]) this.art.mesh(g, new THREE.CylinderGeometry(r, r * .85, h, 24), mat, 0, y, 0);
      const star = this.art.mesh(g, new THREE.OctahedronGeometry(.43), this.mats.goldGlow, 0, 3.36, 0);
      this.rotators.push({obj: star, axis: 'y', speed: 1.1});
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.24, 8, 36), this.art.cream);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.45;
      const water = new THREE.Mesh(new THREE.CircleGeometry(2.1, 20), new THREE.MeshBasicMaterial({ color: 0x3ed4f0, transparent: true, opacity: 0.8 }));
      water.rotation.x = -Math.PI / 2; water.position.y = 0.48;
      g.add(rim, water);
      this.createFountainJets(g, 0, .48, 0, 10, 1.35, 1.22);
      this.tagInteractable(g, { type: 'fountain', name: f.name });
      this.scene.add(g);
    });

    // 2. Holographic info terminals near both ferry docks & central plaza
    [[-24, 22], [24, 22], [47, 3]].forEach(([x, z]) => {
      const term = new THREE.Group();
      term.position.set(x, 1.0, z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 8), this.mats.titaniumDark);
      post.position.y = 0.9;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.14), this.mats.cyanGlow);
      screen.position.y = 2.0;
      term.add(post, screen);
      this.tagInteractable(term, { type: 'terminal' });
      this.scene.add(term);
    });

    // 3. Rest benches near waterfront
    [
      { x: -32, z: 2, place: 'plaza' },
      { x: 26, z: 16, place: 'gallery' },
      { x: 58, z: 13, place: 'food' }
    ].forEach(b => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.65), new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 }));
      bench.position.set(b.x, 1.28, b.z);
      this.tagInteractable(bench, { type: 'bench', place: b.place });
      this.scene.add(bench);
    });
  }

  boostFountains() {
    this.fountainJets.forEach(j => { j.boost = 1.65; });
  }

  bounceYacht(idx) {
    if (this.yachts[idx]) this.yachts[idx].bounce = 1.4;
  }

  nextLore() {
    const line = TERMINAL_LORE[this.loreIndex % TERMINAL_LORE.length];
    this.loreIndex++;
    return line;
  }

  animate(time, dt, trainSpeedMul = 1) {
    if (this.riverTexture) {
      this.riverTexture.offset.y -= dt * 0.42;
    }

    for (const r of this.rotators) {
      r.obj.rotation[r.axis] += r.speed * dt;
    }

    for (const f of this.floaters) {
      f.obj.position.y = f.baseY + Math.sin(time * f.speed) * f.amp;
    }

    for (const j of this.fountainJets) {
      j.boost = Math.max(0, j.boost - dt * 1.1);
      j.obj.scale.y = 0.75 + Math.sin(time * 4.2 + j.phase) * 0.25 + j.boost;
    }

    for (const y of this.yachts) {
      y.bounce = Math.max(0, y.bounce - dt * 1.6);
      y.obj.position.y = y.baseY + Math.sin(time * 1.4 + y.phase) * 0.14 + Math.sin(time * 10) * y.bounce * 0.12;
      y.obj.rotation.z = Math.sin(time * 1.1 + y.phase) * 0.04 + y.bounce * 0.08;
    }

    // Harbour bridge traffic shuttles
    for (const bc of this.bridgeCars) {
      bc.x += bc.dir * bc.speed * dt;
      if (bc.x > 19) bc.x = -19;
      if (bc.x < -19) bc.x = 19;
      bc.mesh.position.x = bc.x;
    }

    // High-speed island rail train loop
    if (this.maglevCurve && this.trainCars.length) {
      const baseT = ((time * 0.038 * trainSpeedMul) % 1 + 1) % 1;
      for (const car of this.trainCars) {
        const t = (baseT - car.offset + 1) % 1;
        const tNext = (t + 0.008) % 1;
        const p = this.maglevCurve.getPoint(t);
        const pn = this.maglevCurve.getPoint(tNext);
        car.obj.position.set(p.x, p.y + 0.65, p.z);
        car.obj.lookAt(pn.x, pn.y + 0.65, pn.z);
      }
    }
  }
}

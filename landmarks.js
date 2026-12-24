'use strict';

// Exterior city builder: islands, roads, sky-bridge, 10 sculpted hero landmarks,
// maglev loop, nature props, and clickable interactive world props registry.
const TERMINAL_LORE = [
  '星海市由零碳潮汐能与星晶共振阵列共同驱动。',
  '每晚极夜降临后，星穹新区的极光穹顶会折射来自外海的微光。',
  '环岛磁悬浮列车每 24 秒绕行星穹新区一周，点击列车可体验加速鸣笛！',
  '晴湾镇与星穹新区之间既能搭乘透明水翼艇，也可仰望发光跨海天桥。',
  '点击广场长椅，可以让机器人滑行过去小憩片刻。',
  '点击喷泉池，会触发水雾与星光粒子喷涌！',
  '点击任意一栋可进入的地标，就能无缝切换至 3D 室内微场景。'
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
    this.trainCars = [];
    this.interactables = [];
    this.maglevCurve = null;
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
    this.buildDistantHorizon();
    this.buildIslands();
    this.buildAetherFloatingDistrict();
    this.buildRoadNetwork();
    this.buildSkyBridge();
    this.buildBayLandmarks();
    this.buildSpireLandmarks();
    this.buildMaglevLoop();
    this.buildTreesAndProps();
    this.buildInteractiveProps();
  }

  buildAetherFloatingDistrict() {
    // V6.0 Levitating Sky Archipelago (`aether`, elevation 20.5) hovering north-center over the strait!
    const ey = 20.5;
    const g = new THREE.Group();
    g.position.set(0, ey, -40);

    // Inverted faceted levitating crystal-rock under-island
    const rockGeo = new THREE.ConeGeometry(21.5, 17.5, 12);
    rockGeo.scale(1.08, 1, 0.76);
    rockGeo.rotateX(Math.PI);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x3b648f, roughness: 0.58, metalness: 0.22, emissive: 0x0f325c, emissiveIntensity: 0.35, flatShading: true });
    const under = new THREE.Mesh(rockGeo, rockMat);
    under.position.y = -8.8;
    g.add(under);

    // Glowing anti-gravity underside crystal core & floating rings
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(3.2, 0), this.mats.cyanGlow);
    core.scale.set(1, 2.2, 1);
    core.position.y = -15.5;
    g.add(core);
    this.addGlowSprite(g, this.tex.glowCyan, 16, 0, -14.5, 0, 0.7);
    this.addHoloRing(g, this.tex.holoGold, 14.5, -2.5, 0, 0, 0.25, 0.65);

    // Main pearl-titanium levitating deck + emerald garden ring
    const deckGeo = new THREE.CylinderGeometry(1, 1.06, 1.4, 48);
    deckGeo.scale(23.5, 1, 16.5);
    const deck = new THREE.Mesh(deckGeo, this.mats.titanium);
    deck.position.y = -0.35;
    deck.receiveShadow = true;
    g.add(deck);
    const lawnGeo = new THREE.CylinderGeometry(0.95, 0.96, 0.28, 48);
    lawnGeo.scale(23.5, 1, 16.5);
    const lawn = new THREE.Mesh(lawnGeo, new THREE.MeshStandardMaterial({ color: 0x45d6b0, roughness: 0.72, emissive: 0x104c4a, emissiveIntensity: 0.25 }));
    lawn.position.y = 0.42;
    lawn.receiveShadow = true;
    g.add(lawn);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.015, 8, 72), this.mats.goldGlow);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(23.6, 16.6, 1);
    rim.position.y = 0.35;
    g.add(rim);

    // Wispy drifting cloud puffs cradling the floating island
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.95, emissive: 0x627ea8, emissiveIntensity: 0.22, transparent: true, opacity: 0.85 });
    [[-16, -2.5, 9, 4.2], [-20, -1.8, -4, 3.8], [16, -2.5, 8, 4.4], [20, -1.6, -5, 3.6], [0, -4.5, 14, 4.0]].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat);
      puff.scale.set(1.5, 0.52, 1.15);
      puff.position.set(cx, cy, cz);
      g.add(puff);
    });

    // Twin sky-waterfalls cascading off the floating cliff edge into mist!
    [-11, 11].forEach(wx => {
      const fall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12.5, 0.22), new THREE.MeshBasicMaterial({ color: 0x6ef6ff, transparent: true, opacity: 0.52 }));
      fall.position.set(wx, -6.2, 12.5);
      g.add(fall);
      this.addGlowSprite(g, this.tex.glowCyan, 6.2, wx, -12.0, 12.5, 0.45);
    });

    // 1. AI 秘密基地 (`nexus`) — Central neural dome sanctuary!
    const nexus = new THREE.Group();
    nexus.position.set(0, 0.55, -4.5);
    const nxBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 1.2, 32), this.mats.titanium);
    nxBase.position.y = 0.6;
    nexus.add(nxBase);
    const nxDome = new THREE.Mesh(new THREE.SphereGeometry(4.6, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassSapphire);
    nxDome.position.y = 1.2;
    nexus.add(nxDome);
    const nxCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 1), new THREE.MeshStandardMaterial({
      color: 0x70f6ff, emissive: 0x35b8ff, emissiveIntensity: 1.2, roughness: 0.08, wireframe: false
    }));
    nxCore.position.y = 7.6;
    nexus.add(nxCore);
    this.rotators.push({ obj: nxCore, axis: 'y', speed: 0.85 });
    this.floaters.push({ obj: nxCore, baseY: 7.6, amp: 0.45, speed: 1.8 });
    this.addHoloRing(nexus, this.tex.holoCyan, 4.8, 7.6, 0.35, 0.2, 0.55, 0.88);
    this.addHoloRing(nexus, this.tex.holoGold, 3.8, 7.6, -0.45, 0.1, -0.65, 0.85);
    this.addGlowSprite(nexus, this.tex.glowCyan, 10.5, 0, 7.6, 0, 0.78);
    this.tagInteractable(nexus, { type: 'landmark', place: 'nexus', interior: 'nexus' });
    g.add(nexus);

    // 2. 星辉圣殿 (`sanctum`) — Floating astral rune crystal shrine
    const sanctum = new THREE.Group();
    sanctum.position.set(-14.2, 0.55, -2.2);
    const sBase = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.0, 0.8, 8), this.mats.titanium);
    sBase.position.y = 0.4;
    sanctum.add(sBase);
    const sCry = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), new THREE.MeshStandardMaterial({ color: 0xffa8e4, emissive: 0xd946b8, emissiveIntensity: 0.9, flatShading: true }));
    sCry.scale.set(1, 2.5, 1);
    sCry.position.y = 4.6;
    sanctum.add(sCry);
    this.rotators.push({ obj: sCry, axis: 'y', speed: 0.45 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const mono = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.4, 0.45), this.mats.gold);
      mono.position.set(Math.cos(a) * 2.8, 2.2, Math.sin(a) * 2.8);
      sanctum.add(mono);
    }
    this.addGlowSprite(sanctum, this.tex.glowRose, 7.2, 0, 4.8, 0, 0.65);
    this.tagInteractable(sanctum, { type: 'landmark', place: 'sanctum' });
    g.add(sanctum);

    // 3. 云海观星阁 (`aerie`) — Cantilevered sky-pavilion tower
    const aerie = new THREE.Group();
    aerie.position.set(14.2, 0.55, -2.2);
    const aBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 0.9, 16), this.mats.titanium);
    aBase.position.y = 0.45;
    const aCol = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.4, 5.2, 12), this.mats.titanium);
    aCol.position.y = 3.1;
    const aRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.8, 8), this.mats.gold);
    aRoof.position.y = 6.6;
    const aRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.12, 8, 32), this.mats.cyanGlow);
    aRing.rotation.x = Math.PI / 2;
    aRing.position.y = 5.4;
    aerie.add(aBase, aCol, aRoof, aRing);
    this.addGlowSprite(aerie, this.tex.glowGold, 6.2, 0, 7.4, 0, 0.62);
    this.tagInteractable(aerie, { type: 'landmark', place: 'aerie' });
    g.add(aerie);

    // Glowing walkways on Aether surface
    [[0, 10.8, 0, 4.2, 0], [0, 7.2, 0, 7.2, 0], [-6.8, 1.8, 0.95, 12, 0], [6.8, 1.8, -0.95, 12, 0]].forEach(([px, pz, ry, len]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, len), this.mats.path);
      p.position.set(px, 0.58, pz);
      p.rotation.y = ry;
      g.add(p);
    });
    // Sky-Gate welcome portal arch
    const gate = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 8, 32, Math.PI), this.mats.gold);
    gate.position.set(0, 0.55, 10.8);
    g.add(gate);
    this.scene.add(g);

    // Luminous diagonal Sky-Lift Energy Bridges connecting Mall & Observatory UP to Aether!
    const buildSkyBridgeLink = (from, to) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(from[0], from[1] + 1.1, from[2]),
        new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 2.5, (from[2] + to[2]) / 2),
        new THREE.Vector3(to[0], to[1] + 0.5, to[2])
      ]);
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.22, 8, false), new THREE.MeshBasicMaterial({
        color: 0x72f4ff, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false
      })));
      for (let i = 1; i <= 5; i++) {
        const pt = curve.getPoint(i / 6);
        const stepRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 6, 20), this.mats.goldGlow);
        stepRing.rotation.x = Math.PI / 2;
        stepRing.position.copy(pt);
        this.scene.add(stepRing);
      }
    };
    buildSkyBridgeLink([-31.5, 0, -8], [0, ey, -29.2]);
    buildSkyBridgeLink([33.5, 0, -9.2], [0, ey, -29.2]);
  }

  buildDistantHorizon() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b6594, roughness: 0.5, metalness: 0.35, emissive: 0x164a78, emissiveIntensity: 0.35 });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x5ff0ff, transparent: true, opacity: 0.25 });
    const rings = [[-125, -0.4, -108, 22], [122, -0.4, -112, 24], [0, -0.4, -148, 30]];
    for (const [x, y, z, r] of rings) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(r, 1.0, 10, 48, Math.PI), mat);
      arch.position.set(x, y, z);
      arch.rotation.y = x * 0.006;
      this.scene.add(arch);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(r - 1.4, 0.24, 8, 48, Math.PI), ringMat);
      glow.position.copy(arch.position);
      glow.rotation.copy(arch.rotation);
      this.scene.add(glow);
    }
    const clusters = [[-145, -102], [-88, -135], [14, -155], [96, -130], [148, -96]];
    clusters.forEach(([cx, cz], idx) => {
      const g = new THREE.Group();
      g.position.set(cx, -0.35, cz);
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 2.0, 12), mat));
      for (let i = 0; i < 4; i++) {
        const h = 14 + ((idx * 17 + i * 11) % 24);
        const w = 2.6 + (i % 2) * 1.4;
        const spire = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
        spire.position.set((i - 1.5) * 4.5, h / 2, ((i % 2) - 0.5) * 4.5);
        g.add(spire);
        this.addGlowSprite(g, this.tex.glowCyan, 3.6, spire.position.x, h + 1, spire.position.z, 0.32);
      }
      this.scene.add(g);
    });
  }

  createIsland(cx, cz, rx, rz, plazaCenter, isSpire) {
    const group = new THREE.Group();
    group.position.set(cx, 0, cz);

    const baseGeo = new THREE.CylinderGeometry(1, 1.09, 2.35, 56);
    baseGeo.scale(rx, 1, rz);
    const base = new THREE.Mesh(baseGeo, this.mats.seawall);
    base.position.y = -0.35;
    base.receiveShadow = true;
    group.add(base);

    const rimGeo = new THREE.TorusGeometry(1, 0.012, 8, 96);
    rimGeo.rotateX(Math.PI / 2);
    rimGeo.scale(rx * 1.01, 1, rz * 1.01);
    const rim = new THREE.Mesh(rimGeo, isSpire ? this.mats.cyanGlow : this.mats.mintGlow);
    rim.position.y = 0.65;
    group.add(rim);

    const deckGeo = new THREE.CylinderGeometry(0.975, 0.99, 0.45, 56);
    deckGeo.scale(rx, 1, rz);
    const deck = new THREE.Mesh(deckGeo, this.mats.grass);
    deck.position.y = 0.72;
    deck.receiveShadow = true;
    group.add(deck);

    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 11.4, 0.24, 48), this.mats.plaza);
    plaza.position.set(plazaCenter[0] - cx, 0.92, plazaCenter[1] - cz);
    plaza.receiveShadow = true;
    group.add(plaza);

    this.addHoloRing(group, isSpire ? this.tex.holoGold : this.tex.holoCyan, 7.6, 1.07, 0, 0, isSpire ? 0.14 : -0.1, 0.46)
      .position.set(plazaCenter[0] - cx, 1.08, plazaCenter[1] - cz);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(10.85, 0.16, 8, 64), this.mats.titanium);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.set(plazaCenter[0] - cx, 1.04, plazaCenter[1] - cz);
    group.add(innerRim);

    if (!isSpire) {
      const sandGeo = new THREE.CylinderGeometry(14, 15.5, 0.34, 40);
      sandGeo.scale(1.15, 1, 0.56);
      const sand = new THREE.Mesh(sandGeo, this.mats.sand);
      sand.position.set(-0.5, 0.76, 14.5);
      sand.receiveShadow = true;
      group.add(sand);
      const marina = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.34, 3.0), this.mats.titanium);
      marina.position.set(-14.5, 0.25, 16.5);
      marina.rotation.y = 0.28;
      group.add(marina);
      const pierL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 5.0), this.mats.titanium);
      pierL.position.set(-16.2, -0.02, 19.6);
      group.add(pierL);
      const pierR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 4.6), this.mats.titanium);
      pierR.position.set(-12.2, -0.02, 19.4);
      group.add(pierR);
    } else {
      const backTerrace = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 15.8, 0.9, 40), this.mats.titanium);
      backTerrace.scale.set(1.65, 1, 0.72);
      backTerrace.position.set(0, 1.12, -13.2);
      backTerrace.receiveShadow = true;
      group.add(backTerrace);
    }
    this.scene.add(group);
  }

  buildIslands() {
    this.createIsland(-46, 0, 29.5, 22.5, [-46, 0.5], false);
    this.createIsland(46, 0, 29.5, 22.5, [46, 0.5], true);

    const buildDock = (x, z, dir) => {
      const g = new THREE.Group();
      g.position.set(x, 0.35, z);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 4.2), this.mats.titanium);
      deck.position.x = dir * -2.2;
      deck.receiveShadow = deck.castShadow = true;
      g.add(deck);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.14, 4.35), this.mats.cyanGlow);
      edge.position.set(dir * -2.2, 0.22, 0);
      g.add(edge);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.2, 8, 28, Math.PI), this.mats.titanium);
      arch.position.set(dir * 0.9, 0.2, 0);
      arch.rotation.y = Math.PI / 2;
      g.add(arch);
      const archGlow = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.08, 6, 28, Math.PI), this.mats.cyanGlow);
      archGlow.position.copy(arch.position);
      archGlow.rotation.copy(arch.rotation);
      g.add(archGlow);
      this.addGlowSprite(g, this.tex.glowCyan, 5.2, dir * 0.9, 2.5, 0, 0.6);
      this.scene.add(g);
    };
    buildDock(-16, 12.5, 1);
    buildDock(16, 12.5, -1);
  }

  buildRoadNetwork() {
    const drawn = new Set();
    const addSegment = (aName, bName) => {
      const key = [aName, bName].sort().join(':');
      if (drawn.has(key)) return;
      drawn.add(key);
      const a = roads[aName], b = roads[bName];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const seg = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.18, Math.hypot(dx, dz) + 0.5), this.mats.path);
      seg.position.set((a[0] + b[0]) / 2, 0.96, (a[1] + b[1]) / 2);
      seg.rotation.y = Math.atan2(dx, dz);
      seg.receiveShadow = true;
      this.scene.add(seg);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.17, 16), this.mats.titanium);
      pad.position.set(a[0], 0.96, a[1]);
      pad.receiveShadow = true;
      this.scene.add(pad);
    };
    for (const district of Object.values(districts)) {
      if (district.elevation) continue; // Floating sky island draws its own elevated deck walkways
      for (const path of district.paths) {
        for (let i = 1; i < path.length; i++) addSegment(path[i - 1], path[i]);
      }
    }
    for (let i = 0; i <= 14; i++) {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.42), this.mats.cyanGlow);
      marker.position.set(-14.5 + (i / 14) * 29, -0.22, 12.5);
      this.scene.add(marker);
    }
    this.addGlowSprite(this.scene, this.tex.glowCyan, 4.5, 0, 0.3, 12.5, 0.55);
  }

  buildSkyBridge() {
    const g = new THREE.Group();
    g.position.set(0, 0, -2.5);
    const span = 42;
    const deckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-span / 2, 1.6, 0),
      new THREE.Vector3(-span / 4, 5.2, 0),
      new THREE.Vector3(0, 6.4, 0),
      new THREE.Vector3(span / 4, 5.2, 0),
      new THREE.Vector3(span / 2, 1.6, 0)
    ]);
    const pts = deckCurve.getPoints(36);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const seg = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b) + 0.15, 0.36, 3.6), this.mats.titanium);
      seg.position.copy(a).lerp(b, 0.5);
      seg.lookAt(b);
      seg.rotateY(Math.PI / 2);
      seg.castShadow = seg.receiveShadow = true;
      g.add(seg);
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, p.y + 0.25, p.z + 1.8))), 40, 0.1, 6, false), this.mats.cyanGlow));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, p.y + 0.25, p.z - 1.8))), 40, 0.1, 6, false), this.mats.cyanGlow));

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-span / 2 + 2, 1.0, 0),
      new THREE.Vector3(-10, 12.5, 0),
      new THREE.Vector3(0, 16.5, 0),
      new THREE.Vector3(10, 12.5, 0),
      new THREE.Vector3(span / 2 - 2, 1.0, 0)
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.38, 10, false), this.mats.titanium);
    arch.castShadow = true;
    g.add(arch);
    const archGlow = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.16, 8, false), this.mats.goldGlow);
    archGlow.position.y = -0.25;
    g.add(archGlow);
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const pTop = archCurve.getPoint(t), pBot = deckCurve.getPoint(t);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, pTop.y - pBot.y, 5), this.mats.glassClear);
      cable.position.set(pTop.x, (pTop.y + pBot.y) / 2, 0);
      g.add(cable);
    }
    [-span / 2 + 1.5, span / 2 - 1.5].forEach(px => {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.25, 10.5, 6), this.mats.titanium);
      pylon.position.set(px, 4.8, 0);
      pylon.castShadow = true;
      g.add(pylon);
      this.addGlowSprite(g, this.tex.glowCyan, 4.2, px, 10.2, 0, 0.65);
    });
    this.scene.add(g);
  }

  buildBayLandmarks() {
    // 1. 樱花学校 (enterable)
    {
      const g = new THREE.Group();
      g.position.set(-64, 0.95, -13);
      const wingMain = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 4.4), this.mats.titanium);
      wingMain.position.set(0, 2.1, -1);
      wingMain.castShadow = wingMain.receiveShadow = true;
      g.add(wingMain);
      const facadeGlass = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.9, 0.22), this.mats.towerRose);
      facadeGlass.position.set(0, 2.25, 1.2);
      g.add(facadeGlass);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.48, 5.2), this.mats.titanium);
      roof.position.set(0, 4.4, -1);
      roof.castShadow = true;
      g.add(roof);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.16, 5.3), this.mats.roseGlow);
      trim.position.set(0, 4.18, -1);
      g.add(trim);
      [-4.6, 4.6].forEach(wx => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 4.8), this.mats.titanium);
        wing.position.set(wx, 1.6, 2.1);
        wing.castShadow = wing.receiveShadow = true;
        g.add(wing);
      });
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 8.2, 12), this.mats.titanium);
      tower.position.set(0, 4.1, -0.8);
      tower.castShadow = true;
      g.add(tower);
      const clockRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.18, 8, 36), this.mats.gold);
      clockRing.position.set(0, 9.2, -0.8);
      g.add(clockRing);
      const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.52, 28), new THREE.MeshBasicMaterial({ color: 0x16335e, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
      clockFace.position.set(0, 9.2, -0.8);
      g.add(clockFace);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.12), this.mats.goldGlow);
      hand.position.set(0, 9.2, -0.66);
      hand.geometry.translate(0, 0.42, 0);
      g.add(hand);
      this.rotators.push({ obj: hand, axis: 'z', speed: -0.45 });
      this.addGlowSprite(g, this.tex.glowRose, 5.2, 0, 9.2, -0.8, 0.36);
      const court = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 4.2), new THREE.MeshStandardMaterial({ color: 0x19a87a, roughness: 0.6, emissive: 0x0a5948, emissiveIntensity: 0.3 }));
      court.position.set(-2.2, 0.08, 6.4);
      g.add(court);
      const line = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.05, 3.6), this.mats.cyanGlow);
      line.position.set(-2.2, 0.17, 6.4);
      line.scale.set(1, 1, 0.04);
      g.add(line);
      this.tagInteractable(g, { type: 'landmark', place: 'school', interior: 'school' });
      this.scene.add(g);
    }

    // 2. 云端 CBD
    {
      const g = new THREE.Group();
      g.position.set(-46, 0.95, -16);
      const towers = [
        [0, 0, 3.6, 19.5, this.mats.towerAzure, 0.1],
        [-5.2, 0.8, 3.1, 13.5, this.mats.towerTeal, -0.18],
        [5.1, 1.1, 3.0, 15.2, this.mats.towerAzure, 0.22],
        [-3.0, -3.5, 2.8, 16.5, this.mats.towerGold, 0.35],
        [3.3, -3.2, 2.8, 12.2, this.mats.towerRose, -0.25],
        [-8.0, -1.6, 2.6, 9.6, this.mats.towerAzure, 0.4]
      ];
      towers.forEach(([x, z, w, h, mat, rot], idx) => {
        const tg = new THREE.Group();
        tg.position.set(x, 0, z);
        tg.rotation.y = rot;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.56, w * 0.72, h, 8), mat);
        body.position.y = h / 2;
        body.castShadow = body.receiveShadow = true;
        tg.add(body);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.32, w * 0.62, 1.6, 8), this.mats.titanium);
        cap.position.y = h + 0.7;
        tg.add(cap);
        const strip = new THREE.Mesh(new THREE.TorusGeometry(w * 0.56, 0.1, 6, 24), idx % 2 === 0 ? this.mats.cyanGlow : this.mats.goldGlow);
        strip.rotation.x = Math.PI / 2;
        strip.position.y = h - 0.5;
        tg.add(strip);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 3.5 + (idx === 0 ? 2.5 : 0), 6), this.mats.titanium);
        ant.position.y = h + 3.0;
        tg.add(ant);
        this.addGlowSprite(tg, idx === 0 ? this.tex.glowCyan : this.tex.glowGold, idx === 0 ? 5.2 : 2.8, 0, h + (idx === 0 ? 5.2 : 4.2), 0, 0.68);
        g.add(tg);
      });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.65, 1.35), this.mats.glassClear);
      b1.position.set(-2.6, 9.2, 0.4);
      b1.rotation.y = -0.15;
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 1.35), this.mats.glassClear);
      b2.position.set(2.5, 11.4, 0.55);
      b2.rotation.y = 0.22;
      g.add(b2);
      this.addHoloRing(g, this.tex.holoCyan, 4.4, 17.8, 0.2, 0.1, 0.45, 0.68);
      this.tagInteractable(g, { type: 'landmark', place: 'cbd' });
      this.scene.add(g);
    }

    // 3. 星光商场 (enterable)
    {
      const g = new THREE.Group();
      g.position.set(-28, 0.95, -12.5);
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 2.2, 32), this.mats.titanium);
      podium.scale.set(1.22, 1, 0.9);
      podium.position.y = 1.1;
      podium.castShadow = podium.receiveShadow = true;
      g.add(podium);
      const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.6, 2.6, 32), this.mats.towerRose);
      glassBand.scale.set(1.18, 1, 0.86);
      glassBand.position.y = 3.2;
      g.add(glassBand);
      const roofDeck = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.8, 0.55, 32), this.mats.titanium);
      roofDeck.scale.set(1.22, 1, 0.9);
      roofDeck.position.y = 4.65;
      g.add(roofDeck);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(7.35, 0.14, 8, 48), this.mats.roseGlow);
      r1.rotation.x = Math.PI / 2;
      r1.scale.set(1.22, 0.9, 1);
      r1.position.y = 2.3;
      g.add(r1);
      const r2 = r1.clone();
      r2.material = this.mats.goldGlow;
      r2.position.y = 4.6;
      g.add(r2);
      const atrium = new THREE.Mesh(new THREE.SphereGeometry(3.8, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassClear);
      atrium.position.y = 4.8;
      g.add(atrium);
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 0), new THREE.MeshStandardMaterial({ color: 0xff8ed2, emissive: 0xff4fa8, emissiveIntensity: 0.9, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.9 }));
      prism.position.y = 10.2;
      g.add(prism);
      this.floaters.push({ obj: prism, baseY: 10.2, amp: 0.55, speed: 1.6 });
      this.rotators.push({ obj: prism, axis: 'y', speed: 0.9 });
      this.addGlowSprite(g, this.tex.glowRose, 6.5, 0, 10.2, 0, 0.72);
      this.tagInteractable(g, { type: 'landmark', place: 'mall', interior: 'mall' });
      this.scene.add(g);
    }

    // 4. 喷泉公园 (interactive fountain!)
    {
      const g = new THREE.Group();
      g.position.set(-63.5, 0.95, 9.5);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.75, 32), this.mats.titanium);
      basin.position.y = 0.36;
      basin.receiveShadow = true;
      g.add(basin);
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.55, 0.25, 32), this.mats.glassClear);
      pool.position.y = 0.68;
      g.add(pool);
      const mid = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.3, 1.5, 24), this.mats.titanium);
      mid.position.y = 1.4;
      g.add(mid);
      const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), this.mats.cyanGlow);
      topOrb.position.y = 3.1;
      g.add(topOrb);
      this.addGlowSprite(g, this.tex.glowCyan, 7.5, 0, 3.2, 0, 0.68);
      this.addHoloRing(g, this.tex.holoCyan, 4.8, 0.9, 0, 0, 0.32, 0.55);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 6, 20, Math.PI), this.mats.titanium);
        arch.position.set(Math.cos(a) * 6.0, 0.1, Math.sin(a) * 6.0);
        arch.rotation.y = -a + Math.PI / 2;
        g.add(arch);
      }
      this.createFountainJets(g, 0, 2.2, 0, 24, 3.2, 3.4);
      this.tagInteractable(g, { type: 'fountain', name: '晴湾喷泉', pos: [-63.5, 9.5], stand: 'park' });
      this.scene.add(g);
    }

    // 5. 汉堡餐厅 (enterable)
    {
      const g = new THREE.Group();
      g.position.set(-37.5, 0.95, 6.2);
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 5.2, 0.55, 28), this.mats.sand);
      deck.position.y = 0.25;
      deck.receiveShadow = true;
      g.add(deck);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 2.7, 24), this.mats.towerGold);
      base.position.y = 1.6;
      base.castShadow = true;
      g.add(base);
      const awning = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.32, 10, 32), this.mats.coral);
      awning.rotation.x = Math.PI / 2;
      awning.position.y = 2.95;
      g.add(awning);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.titanium);
      dome.scale.set(1, 0.45, 1);
      dome.position.y = 3.05;
      g.add(dome);
      const burger = new THREE.Group();
      burger.position.y = 6.2;
      const bunMat = new THREE.MeshStandardMaterial({ color: 0xffb94a, roughness: 0.36, metalness: 0.1, emissive: 0x704208, emissiveIntensity: 0.25 });
      const bunTop = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), bunMat);
      bunTop.position.y = 0.22;
      const patty = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.38, 22), new THREE.MeshStandardMaterial({ color: 0x8a3d24, roughness: 0.58 }));
      const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.44, 0.18, 22), this.mats.mintGlow);
      lettuce.position.y = 0.2;
      const bunBot = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.16, 0.35, 22), bunMat);
      bunBot.position.y = -0.32;
      burger.add(bunTop, patty, lettuce, bunBot);
      g.add(burger);
      this.floaters.push({ obj: burger, baseY: 6.2, amp: 0.38, speed: 1.9 });
      this.rotators.push({ obj: burger, axis: 'y', speed: 0.65 });
      this.addGlowSprite(g, this.tex.glowGold, 6.0, 0, 6.2, 0, 0.62);
      [[-3.7, 2.2], [3.6, 2.1], [0.2, 3.8]].forEach(([px, pz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.9, 6), this.mats.titanium);
        pole.position.set(px, 1.2, pz);
        g.add(pole);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.5, 12), this.mats.coral);
        cap.position.set(px, 2.15, pz);
        cap.castShadow = true;
        g.add(cap);
      });
      this.tagInteractable(g, { type: 'landmark', place: 'food', interior: 'food' });
      this.scene.add(g);
    }

    // 6. 海角灯塔
    {
      const g = new THREE.Group();
      g.position.set(-22.5, 0.95, 5.5);
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.4, 2.2, 14), this.mats.seawall);
      rock.position.y = 0.5;
      g.add(rock);
      [
        [2.05, 1.55, 2.6, 2.8, this.mats.titanium],
        [1.55, 1.22, 2.4, 5.3, this.mats.coral],
        [1.22, 0.96, 2.4, 7.7, this.mats.titanium],
        [0.96, 0.78, 2.0, 9.9, this.mats.coral]
      ].forEach(([rt, rb, h, y, mat]) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, rt, h, 24), mat);
        m.position.y = y;
        m.castShadow = true;
        g.add(m);
      });
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.3, 0.35, 24), this.mats.titanium);
      deck.position.y = 11.0;
      g.add(deck);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), this.mats.goldGlow);
      lens.position.y = 12.1;
      g.add(lens);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.8, 20), this.mats.coral);
      cap.position.y = 13.7;
      g.add(cap);
      this.addGlowSprite(g, this.tex.glowGold, 9.5, 0, 12.1, 0, 0.85);
      const beamRig = new THREE.Group();
      beamRig.position.y = 12.1;
      const beamGeo = new THREE.ConeGeometry(5.2, 28, 20, 1, true);
      beamGeo.rotateZ(-Math.PI / 2);
      beamGeo.translate(14, 0, 0);
      this.beamMat = new THREE.MeshBasicMaterial({ color: 0xffeaa2, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const b1 = new THREE.Mesh(beamGeo, this.beamMat);
      const b2 = b1.clone();
      b2.rotation.y = Math.PI;
      beamRig.add(b1, b2);
      g.add(beamRig);
      this.rotators.push({ obj: beamRig, axis: 'y', speed: 0.55 });
      this.tagInteractable(g, { type: 'landmark', place: 'tower' });
      this.scene.add(g);
    }
  }

  buildSpireLandmarks() {
    // 1. 望星天文台 (enterable)
    {
      const g = new THREE.Group();
      g.position.set(30.5, 1.55, -13);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 7.6, 2.2, 32), this.mats.titanium);
      plinth.position.y = 0.8;
      plinth.receiveShadow = plinth.castShadow = true;
      g.add(plinth);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 2.8, 28), this.mats.titanium);
      drum.position.y = 3.1;
      g.add(drum);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4.55, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassSapphire);
      dome.position.y = 4.4;
      g.add(dome);
      for (let i = 0; i < 3; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.14, 8, 48, Math.PI), this.mats.gold);
        rib.position.y = 4.4;
        rib.rotation.y = (i * Math.PI) / 3;
        g.add(rib);
      }
      const arm1 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.16, 8, 48), this.mats.gold);
      arm1.position.y = 7.4;
      arm1.rotation.x = 0.65;
      g.add(arm1);
      this.rotators.push({ obj: arm1, axis: 'y', speed: 0.42 });
      const arm2 = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.12, 8, 48), this.mats.cyanGlow);
      arm2.position.y = 7.4;
      arm2.rotation.z = 0.55;
      g.add(arm2);
      this.rotators.push({ obj: arm2, axis: 'x', speed: -0.35 });
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 5.8, 16), this.mats.gold);
      scope.position.set(2.2, 8.2, 1.5);
      scope.rotation.z = -0.68;
      scope.rotation.y = 0.45;
      g.add(scope);
      this.addGlowSprite(g, this.tex.glowCyan, 7.5, 4.0, 10.2, 2.5, 0.65);
      [-3.8, 3.8].forEach(wx => {
        const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.38, 22), this.mats.titanium);
        basin.position.set(wx, -0.42, 7.6);
        g.add(basin);
        const pool = new THREE.Mesh(new THREE.CircleGeometry(1.85, 20), new THREE.MeshBasicMaterial({ color: 0x4cf2ff, transparent: true, opacity: 0.78 }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(wx, -0.2, 7.6);
        g.add(pool);
        const fall = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.25, 0.18), new THREE.MeshBasicMaterial({ color: 0x69f6ff, transparent: true, opacity: 0.62 }));
        fall.position.set(wx, 0.85, 6.72);
        fall.rotation.x = -0.34;
        g.add(fall);
      });
      this.tagInteractable(g, { type: 'landmark', place: 'observatory', interior: 'observatory' });
      this.scene.add(g);
    }

    // 2. 星晶大厦 (enterable)
    {
      const g = new THREE.Group();
      g.position.set(61.5, 1.55, -13.5);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 8.6, 2.2, 8), this.mats.titanium);
      base.position.y = 0.8;
      base.castShadow = base.receiveShadow = true;
      g.add(base);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const sub = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.85, 12.5, 6), this.mats.towerAzure);
        sub.position.set(Math.cos(a) * 5.2, 6.2, Math.sin(a) * 5.2);
        sub.castShadow = true;
        g.add(sub);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 6), this.mats.titanium);
        crown.position.set(sub.position.x, 13.8, sub.position.z);
        g.add(crown);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 0.9), this.mats.glassClear);
        bridge.position.set(Math.cos(a) * 2.8, 7.5, Math.sin(a) * 2.8);
        bridge.rotation.y = -a;
        g.add(bridge);
      }
      const outerGeo = new THREE.OctahedronGeometry(3.2, 0);
      outerGeo.scale(1, 3.85, 1);
      const outerCrystal = new THREE.Mesh(outerGeo, new THREE.MeshStandardMaterial({
        color: 0x3ec8ff, emissive: 0x1680e8, emissiveIntensity: 0.92,
        roughness: 0.08, metalness: 0.42, transparent: true, opacity: 0.92, flatShading: true
      }));
      outerCrystal.position.y = 13.0;
      outerCrystal.castShadow = true;
      g.add(outerCrystal);
      this.emissiveMats.push({ mat: outerCrystal.material, base: 0.92 });
      const innerGeo = new THREE.OctahedronGeometry(1.75, 0);
      innerGeo.scale(1, 3.25, 1);
      const innerCore = new THREE.Mesh(innerGeo, new THREE.MeshBasicMaterial({ color: 0xe6fbff }));
      innerCore.position.y = 13.0;
      g.add(innerCore);
      this.rotators.push({ obj: outerCrystal, axis: 'y', speed: 0.28 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 13.5, 2.2), this.mats.titanium);
        fin.position.set(Math.cos(a) * 3.1, 7.2, Math.sin(a) * 3.1);
        fin.rotation.y = -a;
        fin.rotation.z = -0.14;
        g.add(fin);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 13.6, 0.24), this.mats.gold);
        edge.position.set(Math.cos(a) * 3.8, 7.2, Math.sin(a) * 3.8);
        edge.rotation.y = -a;
        edge.rotation.z = -0.14;
        g.add(edge);
      }
      this.addHoloRing(g, this.tex.holoGold, 6.2, 17.5, 0.35, 0.12, 0.48, 0.88);
      this.addHoloRing(g, this.tex.holoCyan, 7.8, 13.0, -0.25, 0.28, -0.32, 0.72);
      this.addHoloRing(g, this.tex.holoGold, 4.6, 21.8, 0.15, -0.2, 0.65, 0.9);
      this.skyBeamMat = new THREE.MeshBasicMaterial({ color: 0x70f4ff, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.35, 48, 16, 1, true), this.skyBeamMat);
      beam.position.y = 40;
      g.add(beam);
      this.addGlowSprite(g, this.tex.glowCyan, 13.5, 0, 22.8, 0, 0.85);
      this.addGlowSprite(g, this.tex.glowGold, 9.0, 0, 17.5, 0, 0.55);
      this.tagInteractable(g, { type: 'landmark', place: 'crystal', interior: 'crystal' });
      this.scene.add(g);
    }

    // 3. 星海美术馆 (enterable + interactive fountain)
    {
      const g = new THREE.Group();
      g.position.set(34.5, 0.95, 7.6);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.8, 0.95, 8), this.mats.titanium);
      plinth.scale.set(1.06, 1, 0.78);
      plinth.position.y = 0.45;
      g.add(plinth);
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, 1.8), this.mats.titanium);
      step1.position.set(0, 0.25, 4.4);
      g.add(step1);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.4, 5.2), this.mats.titanium);
      hall.position.y = 2.6;
      hall.castShadow = hall.receiveShadow = true;
      g.add(hall);
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.3, 0.22), this.mats.glassSapphire);
      door.position.set(0, 2.05, 2.62);
      g.add(door);
      [-2.8, 2.8].forEach(wx => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 0.2), this.mats.towerTeal);
        win.position.set(wx, 2.4, 2.62);
        g.add(win);
      });
      for (let i = -3; i <= 3; i++) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.3, 14), this.mats.titanium);
        col.position.set(i * 1.32, 2.55, 3.1);
        g.add(col);
      }
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.48, 5.9), this.mats.titanium);
      cornice.position.y = 4.45;
      g.add(cornice);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(9.32, 0.14, 6.02), this.mats.gold);
      goldTrim.position.y = 4.35;
      g.add(goldTrim);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.9, 32), this.mats.titanium);
      drum.position.y = 5.0;
      g.add(drum);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.38, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassTeal);
      dome.position.y = 5.35;
      dome.castShadow = true;
      g.add(dome);
      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(3.44, 0.08, 6, 40, Math.PI), this.mats.gold);
        rib.position.y = 5.35;
        rib.rotation.y = (i * Math.PI) / 4;
        g.add(rib);
      }
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.7, 16), this.mats.titanium);
      lantern.position.y = 8.75;
      g.add(lantern);
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), this.mats.goldGlow);
      finial.position.y = 9.75;
      g.add(finial);
      this.rotators.push({ obj: finial, axis: 'y', speed: 0.75 });
      this.addGlowSprite(g, this.tex.glowGold, 4.2, 0, 9.75, 0, 0.45);
      this.tagInteractable(g, { type: 'landmark', place: 'gallery', interior: 'gallery' });

      const fGroup = new THREE.Group();
      fGroup.position.set(0, 0, 6.2);
      const fPool = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.45, 24), this.mats.titanium);
      fPool.position.y = 0.22;
      fGroup.add(fPool);
      const fWater = new THREE.Mesh(new THREE.CircleGeometry(1.65, 22), new THREE.MeshBasicMaterial({ color: 0x58efff, transparent: true, opacity: 0.75 }));
      fWater.rotation.x = -Math.PI / 2;
      fWater.position.y = 0.46;
      fGroup.add(fWater);
      this.createFountainJets(fGroup, 0, 0.8, 0, 12, 1.35, 1.65);
      this.tagInteractable(fGroup, { type: 'fountain', name: '美术馆喷泉', pos: [34.5, 13.8], stand: 'gallery' });
      g.add(fGroup);
      this.scene.add(g);
    }

    // 4. 星穹车站
    {
      const g = new THREE.Group();
      g.position.set(60.2, 0.95, 7.5);
      const platform = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.15, 7.8), this.mats.titanium);
      platform.position.y = 0.56;
      platform.receiveShadow = platform.castShadow = true;
      g.add(platform);
      const sideGlow = new THREE.Mesh(new THREE.BoxGeometry(13.7, 0.14, 7.9), this.mats.cyanGlow);
      sideGlow.position.y = 0.98;
      g.add(sideGlow);
      [-3.5, 3.5].forEach(wz => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.15, 1.3), this.mats.titanium);
        wing.position.set(0, 1.68, wz);
        g.add(wing);
      });
      const vault = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 12.2, 28, 1, true, 0, Math.PI), this.mats.glassClear);
      vault.rotation.z = Math.PI / 2;
      vault.rotation.y = Math.PI / 2;
      vault.position.y = 1.15;
      g.add(vault);
      for (let i = -3; i <= 3; i++) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.18, 8, 32, Math.PI), i % 2 === 0 ? this.mats.titanium : this.mats.gold);
        arch.position.set(i * 1.92, 1.15, 0);
        arch.rotation.y = Math.PI / 2;
        g.add(arch);
      }
      this.addGlowSprite(g, this.tex.glowCyan, 4.4, -6.1, 2.8, 0, 0.36);
      this.addGlowSprite(g, this.tex.glowCyan, 4.4, 6.1, 2.8, 0, 0.36);
      this.tagInteractable(g, { type: 'landmark', place: 'station' });
      this.scene.add(g);
    }
  }

  buildMaglevLoop() {
    const pts = [
      new THREE.Vector3(52, 2.8, 7.5),
      new THREE.Vector3(68, 2.8, 7.5),
      new THREE.Vector3(76.5, 3.8, 2.5),
      new THREE.Vector3(77.5, 5.2, -13.5),
      new THREE.Vector3(62, 6.2, -24.5),
      new THREE.Vector3(44, 5.8, -23.5),
      new THREE.Vector3(27, 4.8, -23.0),
      new THREE.Vector3(17.5, 3.6, -11.0),
      new THREE.Vector3(19.0, 5.2, 10.5),
      new THREE.Vector3(24.5, 3.6, 21.5),
      new THREE.Vector3(44, 3.2, 22.8),
      new THREE.Vector3(56, 3.0, 19.5)
    ];
    this.maglevCurve = new THREE.CatmullRomCurve3(pts, true);
    const segCount = 64;
    for (let i = 0; i < segCount; i++) {
      const a = this.maglevCurve.getPoint(i / segCount);
      const b = this.maglevCurve.getPoint((i + 1) / segCount);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, a.distanceTo(b) + 0.2), this.mats.titanium);
      seg.position.copy(a).lerp(b, 0.5);
      seg.lookAt(b);
      this.scene.add(seg);
    }
    const railPts = this.maglevCurve.getPoints(96).map(p => new THREE.Vector3(p.x, p.y + 0.2, p.z));
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 120, 0.09, 6, true), this.mats.cyanGlow));
    for (let i = 0; i < 16; i++) {
      const p = this.maglevCurve.getPoint(i / 16);
      if (p.y < 0.8) continue;
      const py = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, p.y + 0.6, 6), this.mats.titaniumDark);
      py.position.set(p.x, (p.y - 0.6) / 2, p.z);
      this.scene.add(py);
    }

    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, i === 0 || i === 3 ? 1.5 : 1.7, 6, 12), this.mats.titanium);
      body.rotation.x = Math.PI / 2;
      car.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 1.8), this.mats.cyanGlow);
      stripe.position.y = 0.08;
      car.add(stripe);
      if (i === 0) this.addGlowSprite(car, this.tex.glowCyan, 2.2, 0, 0, 1.2, 0.8);
      this.tagInteractable(car, { type: 'train', name: '星穹磁悬浮' });
      this.scene.add(car);
      this.trainCars.push(car);
    }
  }

  createFountainJets(parent, ox, oy, oz, count, radius, height) {
    for (let i = 0; i < count; i++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), this.mats.cyanGlow);
      parent.add(drop);
      this.fountainJets.push({
        mesh: drop, ox, oy, oz,
        angle: (i / count) * Math.PI * 2,
        phase: (i / count) * Math.PI * 2,
        radius, height, boost: 0
      });
    }
  }

  buildTreesAndProps() {
    const leafMats = {
      emerald: new THREE.MeshStandardMaterial({ color: 0x35c998, roughness: 0.72, emissive: 0x0b3828, emissiveIntensity: 0.14 }),
      jade:    new THREE.MeshStandardMaterial({ color: 0x56dfa8, roughness: 0.68, emissive: 0x0f3b2a, emissiveIntensity: 0.14 }),
      sakura:  new THREE.MeshStandardMaterial({ color: 0xffb6d8, roughness: 0.58, emissive: 0x852b54, emissiveIntensity: 0.24 }),
      gold:    new THREE.MeshStandardMaterial({ color: 0xffd978, roughness: 0.6, emissive: 0x6e4a0c, emissiveIntensity: 0.18 })
    };
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0xd9e4f0, roughness: 0.45, metalness: 0.16 });

    const addTree = (x, z, type = 'emerald', scale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0.92, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.2 * scale, 1.75 * scale, 8), trunkMat);
      trunk.position.y = 0.88 * scale;
      g.add(trunk);
      [[0, 2.2, 0, 1.15, 0.82], [0.62, 1.78, 0.28, 0.78, 0.68], [-0.52, 1.85, -0.32, 0.72, 0.64]].forEach(([px, py, pz, r, sy]) => {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 16, 12), leafMats[type]);
        crown.position.set(px * scale, py * scale, pz * scale);
        crown.scale.set(1.05, sy, 1.05);
        crown.castShadow = true;
        g.add(crown);
      });
      this.scene.add(g);
      this.trees.push({ obj: g, phase: x * 0.4 + z * 0.3 });
    };

    [
      [-69, -9], [-68, -16], [-56, -15], [-59, -18], [-69, -5], [-54, -13],
      [25, 6], [28, 12], [29, 3], [41, 10], [42, 6], [24, -10]
    ].forEach(([x, z], i) => addTree(x, z, 'sakura', 0.92 + (i % 3) * 0.14));

    [
      [-69, 4], [-67, 15], [-56, 16], [-52, 17], [-60, 1], [-55, -20],
      [-37, -18], [-22, -14], [-22, -5], [-21, 0], [-30, 16], [-41, 18],
      [-34, -2], [-27, 3], [-52, 5], [-40, -14],
      [22, -4], [24, -15], [38, -18], [50, -18], [70, -5], [69, 1],
      [68, 14], [47, 17], [38, -3], [52, -3], [29, 17], [53, 17], [65, -19]
    ].forEach(([x, z], i) => addTree(x, z, i % 5 === 0 ? 'gold' : i % 2 === 0 ? 'emerald' : 'jade', 0.85 + (i % 4) * 0.12));

    [
      [-46, -5.8], [-46, 6.2], [-51.5, 0.5], [-40.5, 0.5], [-55, -6.5], [-36, -6.5],
      [46, -5.8], [46, 6.2], [40.5, 0.5], [51.5, 0.5], [36, -4], [56, -4]
    ].forEach(([lx, lz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.3, 6), this.mats.titanium);
      pole.position.set(lx, 2.1, lz);
      this.scene.add(pole);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), this.mats.cyanGlow);
      orb.position.set(lx, 3.35, lz);
      this.scene.add(orb);
      this.addGlowSprite(this.scene, this.tex.glowCyan, 2.0, lx, 3.35, lz, 0.36);
    });

    [[-46, 0.5], [46, 0.5]].forEach(([px, pz]) => {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.42, 16), this.mats.titanium);
        planter.position.set(px + Math.cos(a) * 8.4, 1.18, pz + Math.sin(a) * 8.4);
        this.scene.add(planter);
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), leafMats[i % 2 === 0 ? 'emerald' : 'sakura']);
        bush.position.set(planter.position.x, 1.55, planter.position.z);
        bush.scale.set(1.2, 0.65, 1.2);
        this.scene.add(bush);
      }
    });

    [[-64, 24.5, 0.3], [-58, 26.8, -0.2], [-10, -14, 0.8], [9, 24, -0.5]].forEach(([yx, yz, yr], idx) => {
      const yg = new THREE.Group();
      yg.position.set(yx, -0.1, yz);
      yg.rotation.y = yr;
      const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.8, 6, 10), this.mats.titanium);
      hull.rotation.x = Math.PI / 2;
      hull.scale.set(1, 1, 0.45);
      yg.add(hull);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassClear);
      canopy.position.set(0, 0.25, 0.2);
      canopy.scale.set(0.85, 0.7, 1.5);
      yg.add(canopy);
      const wake = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.45, 20), this.mats.cyanGlow.clone());
      wake.rotation.x = -Math.PI / 2;
      wake.position.y = -0.18;
      wake.material.transparent = true;
      wake.material.opacity = 0.28;
      yg.add(wake);
      this.tagInteractable(yg, { type: 'yacht', idx, name: '星海游艇' });
      this.scene.add(yg);
      this.yachts.push({ obj: yg, baseY: -0.05, phase: yx, bounce: 0 });
    });
  }

  buildInteractiveProps() {
    // Sleek glowing curved benches around plazas & Fountain Park — click to glide & rest!
    const benches = [
      [-49.5, 3.8, 0.85, 'plaza'], [-42.5, 3.8, -0.85, 'plaza'],
      [-57.5, 11.2, -0.6, 'park'],
      [42.5, 3.8, 0.85, 'forum'], [49.5, 3.8, -0.85, 'forum']
    ];
    for (const [bx, bz, rot, nearPlace] of benches) {
      const g = new THREE.Group();
      g.position.set(bx, 1.04, bz);
      g.rotation.y = rot;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 0.82), this.mats.titanium);
      seat.position.y = 0.36;
      seat.castShadow = true;
      g.add(seat);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.08, 0.14), this.mats.cyanGlow);
      strip.position.set(0, 0.26, 0.38);
      g.add(strip);
      [-0.85, 0.85].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 0.65), this.mats.titaniumDark);
        leg.position.set(lx, 0.14, 0);
        g.add(leg);
      });
      this.tagInteractable(g, { type: 'bench', pos: [bx, bz], place: nearPlace, name: '悬浮长椅' });
      this.scene.add(g);
    }

    // Floating translucent Holo-Terminals displaying city lore & chimes!
    const terminals = [
      [-49.5, -2.5, 'plaza'], [-33.5, -6.2, 'mall'],
      [42.5, -2.5, 'forum'], [55.2, -7.2, 'crystal'], [35.5, -7.5, 'observatory']
    ];
    for (const [tx, tz, place] of terminals) {
      const g = new THREE.Group();
      g.position.set(tx, 1.04, tz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.35, 12), this.mats.titanium);
      base.position.y = 0.18;
      g.add(base);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.3, 8), this.mats.titaniumDark);
      pillar.position.y = 0.8;
      g.add(pillar);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.92), new THREE.MeshBasicMaterial({ color: 0x5ff4ff, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
      screen.position.y = 1.95;
      g.add(screen);
      this.rotators.push({ obj: screen, axis: 'y', speed: 0.38 });
      this.addGlowSprite(g, this.tex.glowCyan, 2.8, 0, 1.95, 0, 0.55);
      this.tagInteractable(g, { type: 'terminal', pos: [tx, tz], place, name: '全息终端' });
      this.scene.add(g);
    }
  }

  boostFountains() {
    for (const f of this.fountainJets) f.boost = 1.6;
  }

  bounceYacht(idx) {
    const y = this.yachts[idx];
    if (y) y.bounce = 1.2;
  }

  nextLore() {
    const text = TERMINAL_LORE[this.loreIndex % TERMINAL_LORE.length];
    this.loreIndex++;
    return text;
  }

  animate(time, dt, trainSpeedMul = 1) {
    for (const r of this.rotators) r.obj.rotation[r.axis] += r.speed * dt;
    for (const f of this.floaters) f.obj.position.y = f.baseY + Math.sin(time * f.speed) * f.amp;

    if (this.maglevCurve && this.trainCars.length) {
      this._trainT = ((this._trainT ?? 0) + dt * 0.042 * trainSpeedMul) % 1;
      this.trainCars.forEach((car, i) => {
        const t = (this._trainT - i * 0.024 + 10) % 1;
        const p = this.maglevCurve.getPoint(t);
        const look = this.maglevCurve.getPoint((t + 0.008) % 1);
        car.position.set(p.x, p.y + 0.58, p.z);
        car.lookAt(look.x, look.y + 0.58, look.z);
      });
    }

    for (const tr of this.trees) tr.obj.rotation.z = Math.sin(time * 1.4 + tr.phase) * 0.028;
    for (const y of this.yachts) {
      y.bounce = Math.max(0, y.bounce - dt * 1.1);
      y.obj.position.y = y.baseY + Math.sin(time * 1.7 + y.phase) * (0.09 + y.bounce * 0.28);
      y.obj.rotation.z = Math.sin(time * 1.3 + y.phase) * (0.04 + y.bounce * 0.16);
    }

    for (const f of this.fountainJets) {
      f.boost = Math.max(0, f.boost - dt * 0.9);
      const u = (time * (0.9 + f.boost * 0.6) + f.phase / (Math.PI * 2)) % 1;
      const r = u * f.radius * (1 + f.boost * 0.35);
      const y = Math.sin(u * Math.PI) * f.height * (1 + f.boost * 0.85);
      f.mesh.position.set(f.ox + Math.cos(f.angle) * r, f.oy + y, f.oz + Math.sin(f.angle) * r);
    }
  }
}

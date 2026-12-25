'use strict';

// V11.0 1000-Citizen Harbour Metropolis Orchestrator — Exact match to user's hand-drawn sketch!
const TERMINAL_LORE = [
  '西岸 1/3 为纵贯南北的「碳基半岛」，长河自雪山穿过玛雅神庙、中国金瓦宫苑、古埃及金字塔与泰国金塔佛苑入海。',
  '东岸巨幅「硅基群岛」（320×298）专为未来 1000 位访客规划：七城名筑、三大高层住宅区、主题乐园、深水港与太平山尽收眼底。',
  '海峡北侧孤悬「图灵酒馆」——八角青铜木石大厅与铜绿穹顶下，青铜长桌旁留有 22 张暗含塔罗牌的座位。',
  '边缘点缀着月白湾、风车牧场、繁星水晶礁与湾内蔷薇樱花岛四处风情海陆。',
  '点击地图上仅有的 7 个标签建筑即可进入 3D 室内微场景；点击喷泉、长椅、游艇或 7 节高铁列车也可互动！'
];

class CityBuilder {
  constructor(scene, mats, tex, emissiveMats) {
    this.scene = scene; this.mats = mats; this.tex = tex; this.emissiveMats = emissiveMats;
    this.rotators = []; this.floaters = []; this.trees = []; this.fountainJets = [];
    this.yachts = []; this.trainCars = []; this.bridgeCars = []; this.interactables = [];
    this.maglevCurve = null; this.riverTexture = null; this.beamMat = null; this.skyBeamMat = null; this.loreIndex = 0;
  }

  tagInteractable(obj, info) {
    obj.traverse(ch => { if (ch.isMesh) ch.userData.interact = info; });
    this.interactables.push(obj);
  }

  addGlowSprite(parent, tex, scale, x = 0, y = 0, z = 0, opacity = 0.75) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.set(scale, scale, 1); s.position.set(x, y, z); parent.add(s); return s;
  }

  addHoloRing(parent, tex, radius, y, tiltX = 0, tiltZ = 0, speed = 0.35, opacity = 0.8) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2 + tiltX; m.rotation.z = tiltZ; m.position.y = y; parent.add(m);
    this.rotators.push({ obj: m, axis: 'z', speed }); return m;
  }

  buildAll() {
    this.art = new HarbourArt(this);
    this.buildCornerIslets();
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

  buildCornerIslets() {
    // 4 exact sketch edge headlands & islets: moonbay (top-center), sunfield (top-right), starhill (tiny east-NE pearl), roseport (lower-left bay pocket)
    islands.forEach(([id, , x, z, , rx, rz, rot], idx) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; this.scene.add(g);
      const edge = new THREE.Shape();
      for (let n = 0; n < 48; n++) {
        const a = (n / 48) * Math.PI * 2;
        const wob = 1 + 0.1 * Math.sin(a * 3 + idx * 1.4) + 0.06 * Math.cos(a * 5 - idx);
        const px = rx * wob * Math.cos(a), py = rz * wob * Math.sin(a);
        if (!n) edge.moveTo(px, py); else edge.lineTo(px, py);
      }
      edge.closePath();

      const rockGeo = new THREE.ExtrudeGeometry(edge, { depth: 2.0, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 1.0, bevelSegments: 2 });
      rockGeo.rotateX(-Math.PI / 2);
      this.art.mesh(g, rockGeo, id === 'starhill' ? this.mats.seawall : this.mats.sand, 0, -1.65, 0);

      const topGeo = new THREE.ExtrudeGeometry(edge, { depth: 0.45, bevelEnabled: false });
      topGeo.rotateX(-Math.PI / 2);
      const topMat = id === 'starhill' ? new THREE.MeshStandardMaterial({ color: 0x356e6a, roughness: 0.85, flatShading: true }) : this.art.turf;
      this.art.mesh(g, topGeo, topMat, 0, 0.56, 0);

      if (id === 'roseport') {
        const pav = new THREE.Group(); pav.position.set(0, 1.0, 2);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 0.55, 8), this.art.ashlar); b.position.y = 0.27;
        const rf = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0xb83c48, roughness: 0.5 })); rf.position.y = 4.0; rf.castShadow = true;
        pav.add(b, rf);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 2.7, 6), this.art.wood); c.position.set(Math.cos(a) * 2.8, 1.8, Math.sin(a) * 2.8); pav.add(c); }
        g.add(pav);
        this.art.box(g, this.art.wood, 4, 0.5, 9, 0, 0.72, -26);
        this.art.garden(g, [[-12, -10, 7.2, 1], [12, -8, 6.8, 1], [-14, 6, 6.8, 1], [13, 8, 6.6, 1], [-6, 18, 6.8, 1], [8, 18, 6.4, 1]],
          [[-4, -18], [4, -18]], [[-8, -2], [8, -2]]);
      } else if (id === 'sunfield') {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(18, 16, 10), this.art.turf); hill.scale.set(1.3, 0.36, 0.85); hill.position.set(0, 0.5, 4); g.add(hill);
        [[-18, 10], [12, 14]].forEach(([wx, wz], wi) => {
          const mill = new THREE.Group(); mill.position.set(wx, 1.04, wz);
          const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 3.0, 10, 12), this.art.cream); tw.position.y = 5; tw.castShadow = true;
          const cp = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.5, 12), new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.5 })); cp.position.y = 11.2;
          const rot2 = new THREE.Group(); rot2.position.set(0, 9.0, 2.4);
          for (let n = 0; n < 4; n++) { const arm = new THREE.Group(); arm.rotation.z = n * Math.PI / 2; const sp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.24), this.art.wood); sp.position.y = 3.1; const sl = new THREE.Mesh(new THREE.BoxGeometry(1.35, 4.6, 0.12), this.art.cream); sl.position.set(0.75, 3.6, 0); arm.add(sp, sl); rot2.add(arm); }
          mill.add(tw, cp, rot2); g.add(mill); this.rotators.push({ obj: rot2, axis: 'z', speed: wi === 0 ? 0.5 : -0.42 });
        });
        this.art.garden(g, [[-34, 8, 6.5, 0], [32, 16, 6.2, 0], [-4, 24, 5.8, 1]], [], []);
      } else if (id === 'moonbay') {
        // Top-center crescent bay headland with gentle pine hills & turquoise cove
        const m1 = new THREE.Mesh(new THREE.ConeGeometry(16, 18, 8), new THREE.MeshStandardMaterial({ color: 0x458b68, roughness: 0.85, flatShading: true })); m1.position.set(-18, 8, -4);
        const m2 = new THREE.Mesh(new THREE.ConeGeometry(14, 15, 8), new THREE.MeshStandardMaterial({ color: 0x529e74, roughness: 0.82, flatShading: true })); m2.position.set(14, 7, -6);
        g.add(m1, m2);
        this.art.garden(g, [[-2, 12, 6.0, 1], [-28, 10, 5.8, 0], [26, 8, 5.6, 1]], [[-6, 16]], []);
      } else {
        // Tiny east-NE glowing crystal sea-stack pearl islet
        const rd = new THREE.MeshStandardMaterial({ color: 0x355166, roughness: 0.85, flatShading: true });
        [[-4, -2, 5.2, 12], [3, -1, 6.2, 16], [5, 6, 4.0, 9]].forEach(([rx2, rz2, rr, rh], ci) => {
          const st = new THREE.Mesh(new THREE.ConeGeometry(rr, rh, 7), rd); st.position.set(rx2, rh * 0.42, rz2); st.castShadow = true; g.add(st);
          const cry = new THREE.Mesh(new THREE.OctahedronGeometry(1.7 - ci * 0.2, 0), ci === 1 ? this.mats.goldGlow : this.mats.cyanGlow);
          cry.scale.set(0.85, 2.2, 0.85); cry.position.set(rx2, rh + 1.8, rz2); g.add(cry);
          this.rotators.push({ obj: cry, axis: 'y', speed: 0.55 + ci * 0.15 });
          this.addGlowSprite(g, ci === 1 ? this.tex.glowGold : this.tex.glowCyan, 7.2, rx2, rh + 1.8, rz2, 0.65);
        });
      }
    });
  }

  buildHarbourBridge() {
    // Bold horizontal cross-harbour cable-stayed bridge matching the exact sketch position (x:-134..-34, z=-10)!
    const g = new THREE.Group(); g.position.set(-84, 0, -10);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(106, 1.0, 9.5), this.mats.titanium);
    deck.position.y = 3.2; deck.castShadow = true; deck.receiveShadow = true; g.add(deck);
    [-54, 54].forEach(rx => { const ramp = new THREE.Mesh(new THREE.BoxGeometry(12, 0.8, 9.2), this.mats.titanium); ramp.position.set(rx, 2.1, 0); ramp.rotation.z = rx < 0 ? 0.18 : -0.18; g.add(ramp); });
    [-4.5, 4.5].forEach(rz => { const s = new THREE.Mesh(new THREE.BoxGeometry(106, 0.2, 0.35), this.mats.cyanGlow); s.position.set(0, 3.82, rz); g.add(s); });

    const cm = new THREE.LineBasicMaterial({ color: 0xd0f6ff, transparent: true, opacity: 0.8 });
    [-26, 26].forEach(px => {
      const lL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 28, 8), this.mats.titanium); lL.position.set(px, 13.5, -3.8); lL.rotation.x = 0.08; lL.castShadow = true;
      const lR = lL.clone(); lR.position.z = 3.8; lR.rotation.x = -0.08;
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 7.6), this.mats.titanium); c1.position.set(px, 12.2, 0);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 4.6), this.mats.gold); c2.position.set(px, 23, 0);
      g.add(lL, lR, c1, c2); this.addGlowSprite(g, this.tex.glowGold, 6, px, 27.6, 0, 0.52);
      for (let i = 1; i <= 5; i++) [-1, 1].forEach(dir => [-4.2, 4.2].forEach(cz => {
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(px, 16 + i * 2.0, cz * 0.45), new THREE.Vector3(px + dir * (i * 4.4), 3.7, cz)]), cm));
      }));
    });
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const car = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 1.1), i % 2 === 0 ? this.mats.goldGlow : this.mats.cyanGlow);
      car.position.set(-44 + i * 16, 4.1, dir * 2.1); g.add(car);
      this.bridgeCars.push({ mesh: car, dir, speed: 9.0 + (i % 3) * 2.4, x: car.position.x });
    }
    this.scene.add(g);
  }

  buildTuringTavernIslet() {
    // Standalone HD-2D antique bronze & verdigris dome 「图灵酒馆」 centered north of the bridge!
    const g = new THREE.Group(); g.position.set(-84, -0.35, -56);
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 13.8, 2.5, 14), this.mats.seawall); rock.position.y = 0.95; rock.receiveShadow = true;
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.5, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0x262b38, roughness: 0.65 })); terrace.position.y = 2.2; terrace.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(9.65, 0.2, 8, 48), new THREE.MeshBasicMaterial({ color: 0xf2b964 })); rim.rotation.x = Math.PI / 2; rim.position.y = 2.45;
    g.add(rock, terrace, rim);

    const bronze = new THREE.MeshStandardMaterial({ color: 0x8d693e, roughness: 0.34, metalness: 0.72 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.62 });
    const patina = new THREE.MeshStandardMaterial({ color: 0x3a7066, roughness: 0.48, metalness: 0.4, emissive: 0x102e2a, emissiveIntensity: 0.3 });
    const warmGlass = new THREE.MeshBasicMaterial({ color: 0xffd27a });

    const tavern = new THREE.Group(); tavern.position.y = 2.45; tavern.scale.setScalar(1.38);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 1.0, 8), darkWood); base.position.y = 0.5;
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 3.2, 8), bronze); hall.position.y = 2.6; hall.castShadow = true;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.18), warmGlass); w.position.set(Math.cos(a) * 3.82, 2.55, Math.sin(a) * 3.82); w.rotation.y = -a + Math.PI / 2; tavern.add(w); }
    const eave = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.5, 8), patina); eave.position.y = 4.9; eave.castShadow = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), patina); dome.position.y = 5.4;
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), this.mats.goldGlow); lantern.position.y = 8.9;
    tavern.add(base, hall, eave, dome, lantern);
    this.rotators.push({ obj: lantern, axis: 'y', speed: 0.7 }); this.floaters.push({ obj: lantern, baseY: 8.9, amp: 0.3, speed: 1.6 });
    this.addHoloRing(tavern, this.tex.holoGold, 4.6, 8.8, 0.25, 0.15, 0.4, 0.75);
    this.addGlowSprite(tavern, this.tex.glowGold, 12.5, 0, 8.8, 0, 0.8);
    this.tagInteractable(tavern, { type: 'landmark', place: 'nexus', interior: 'nexus' }); g.add(tavern);
    for (const s of [-1, 1]) { this.art.plant(g, 1, s * 6.8, 1.0, 5.2, 2.48); this.art.plant(g, 3, s * 3.4, 6.2, 4.2, 2.48); }

    // Lantern-lit stone footbridge linking Harbour Bridge midpoint (-84, -10) to Turing Tavern Islet (-84, -56)
    const walk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 34), this.mats.titaniumDark); walk.position.set(-84, 2.35, -33); walk.receiveShadow = true; this.scene.add(walk);
    [-1.45, 1.45].forEach(rx => { const rl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 34), new THREE.MeshBasicMaterial({ color: 0xffcf78 })); rl.position.set(-84 + rx, 2.8, -33); this.scene.add(rl); });
    this.scene.add(g);
  }

  buildLibertyIslet() {
    const g = new THREE.Group(); g.position.set(-84, -0.35, 42); g.scale.setScalar(1.22);
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 6.2, 2.2, 12), this.mats.seawall); rock.position.y = 0.8;
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 0.45, 12), this.mats.grass); turf.position.y = 2.0;
    const fort = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.72 })); fort.position.y = 2.9;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.4, 1.75), new THREE.MeshStandardMaterial({ color: 0xd8d1c4, roughness: 0.65 })); ped.position.y = 5.6;
    const cp = new THREE.MeshStandardMaterial({ color: 0x62b8a8, roughness: 0.42, metalness: 0.35, emissive: 0x164a42, emissiveIntensity: 0.25 });
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.92, 4.8, 8), cp); robe.position.y = 10.1; robe.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), cp); head.position.y = 12.8;
    const cr = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 6, 12), cp); cr.rotation.x = Math.PI / 2; cr.position.y = 13.05;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 6), cp); arm.position.set(0.75, 12.9, 0.15); arm.rotation.z = -0.35;
    const torch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), this.mats.goldGlow); torch.position.set(1.25, 14.1, 0.15);
    g.add(rock, turf, fort, ped, robe, head, cr, arm, torch); this.addGlowSprite(g, this.tex.glowGold, 5.4, 1.25, 14.1, 0.15, 0.8); this.scene.add(g);
  }

  buildRailLoop() {
    // Sweeping island-wide 7-car bullet train viaduct covering the colossal 320x298 metropolis!
    const pts = [
      new THREE.Vector3(134, 2.8, 40), new THREE.Vector3(96, 2.8, 52),
      new THREE.Vector3(24, 2.8, 54),  new THREE.Vector3(-14, 2.8, 46),
      new THREE.Vector3(-16, 2.8, 8),  new THREE.Vector3(-8, 2.8, -44),
      new THREE.Vector3(38, 2.8, -96), new THREE.Vector3(148, 2.8, -98),
      new THREE.Vector3(174, 2.8, -22), new THREE.Vector3(166, 2.8, 26)
    ];
    this.maglevCurve = new THREE.CatmullRomCurve3(pts, true);
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(this.maglevCurve, 180, 0.5, 8, true), this.mats.titanium));
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(this.maglevCurve, 180, 0.18, 6, true), this.mats.cyanGlow));
    for (let i = 0; i < 36; i++) {
      const p = this.maglevCurve.getPoint(i / 36);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 6), this.mats.titaniumDark);
      col.position.set(p.x, 1.7, p.z); this.scene.add(col);
    }
    for (let i = 0; i < 7; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 4.4), i === 0 ? this.mats.titanium : this.mats.glassSapphire);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 4.2), this.mats.cyanGlow); stripe.position.y = 0.1;
      car.add(body, stripe); this.tagInteractable(car, { type: 'train' }); this.scene.add(car);
      this.trainCars.push({ obj: car, offset: i * 0.012 });
    }
  }

  buildHarbourVessels() {
    [[-46, 98, 0.24, 1.2], [-42, 134, -0.35, 1.0]].forEach(([sx, sz, ry, sc], si) => {
      const ship = new THREE.Group(); ship.position.set(sx, -0.05, sz); ship.rotation.y = ry; ship.scale.setScalar(sc);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 4.5), new THREE.MeshStandardMaterial({ color: 0x26384d, roughness: 0.6 })); hull.position.y = 0.8;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.2, 3.6), this.mats.titanium); bridge.position.set(5.2, 3.0, 0); ship.add(hull, bridge);
      const cols = [0xd94848, 0x2a78c4, 0xe89b32, 0x2ea06a];
      for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 3.1), new THREE.MeshStandardMaterial({ color: cols[(i + si) % 4], roughness: 0.5 })); c.position.set(-4.6 + i * 2.7, 2.4, 0); ship.add(c); }
      this.scene.add(ship); this.yachts.push({ obj: ship, baseY: -0.05, phase: si * 1.9, bounce: 0 }); this.tagInteractable(ship, { type: 'yacht', idx: si });
    });

    [[-98, 22, 0.3], [-68, 56, -0.4], [-108, 72, 0.6], [-72, -32, 0.15], [-96, -110, 0.2], [242, -138, -0.3], [-52, -108, 0.5]].forEach(([bx, bz, ry], i) => {
      const boat = new THREE.Group(); boat.position.set(bx, -0.05, bz); boat.rotation.y = ry;
      const h = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 4.4), this.mats.titanium); h.position.y = 0.32;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 4.2, 6), this.mats.titanium); m.position.set(0, 2.4, 0.25);
      const sl = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.8, 3), new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.5, side: THREE.DoubleSide }));
      sl.position.set(0, 2.3, -0.4); sl.scale.set(0.15, 1, 1);
      boat.add(h, m, sl); this.scene.add(boat);
      const idx = this.yachts.length; this.yachts.push({ obj: boat, baseY: -0.05, phase: i * 1.3, bounce: 0 }); this.tagInteractable(boat, { type: 'yacht', idx });
    });
    const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 1.6, 8), this.mats.coral); buoy.position.set(-84, 0.3, 34);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), this.mats.goldGlow); beacon.position.set(-84, 1.3, 34);
    this.scene.add(buoy, beacon);
  }

  buildRoadLines() {
    const add = (a, b, idx, y = 1.036) => {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      this.art.path(this.scene, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 3.6, Math.hypot(dx, dz) + 0.6, Math.atan2(dx, dz), y + 0.002 * (idx % 5));
    };
    [
      [[-156, -10], [-134, -10]], [[-156, -10], [-176, 12]], [[-176, 12], [-196, 26]], [[-156, -10], [-168, -32]],
      [[-34, -10], [34, 0]], [[34, 0], [62, 22]], [[62, 22], [106, 30]], [[106, 30], [134, 40]],
      [[34, 0], [76, -16]], [[76, -16], [96, -46]], [[62, 22], [158, 6]], [[2, 34], [62, 22]],
      [[-18, 34], [2, 34]], [[96, -46], [192, -62]], [[158, 6], [204, 8]], [[204, 8], [266, -10]],
      [[204, 8], [234, 52]], [[24, 84], [106, 30]]
    ].forEach(([a, b], i) => add(a, b, i));
  }

  createFountainJets(parent, ox, oy, oz, count, radius, height) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.22, height, 6), new THREE.MeshBasicMaterial({ color: 0x8ef6ff, transparent: true, opacity: 0.7 }));
      jet.position.set(ox + Math.cos(a) * radius, oy + height / 2, oz + Math.sin(a) * radius);
      parent.add(jet); this.fountainJets.push({ obj: jet, baseScaleY: 1, boost: 0, phase: i * 0.7 });
    }
  }

  buildInteractiveProps() {
    [{ name: '清溪莲池喷泉', x: -176, z: 6 }, { name: '维港星光喷泉', x: 34, z: -7 }].forEach(f => {
      const g = new THREE.Group(); g.position.set(f.x, 1.06, f.z); g.scale.setScalar(1.22);
      this.art.shade(g, 0, 0, 8, 8, 0.03);
      for (const [r, h, y, mat] of [
        [2.65, 0.2, 0.1, this.art.ashlar], [2.4, 0.15, 0.25, this.art.brass],
        [0.48, 1.45, 0.9, this.art.cream], [1.3, 0.2, 1.57, this.art.brass],
        [1.17, 0.18, 1.7, this.mats.cyanGlow], [0.26, 1.25, 2.0, this.art.cream],
        [0.75, 0.16, 2.6, this.art.brass], [0.64, 0.13, 2.73, this.mats.cyanGlow]
      ]) this.art.mesh(g, new THREE.CylinderGeometry(r, r * 0.85, h, 24), mat, 0, y, 0);
      const star = this.art.mesh(g, new THREE.OctahedronGeometry(0.43), this.mats.goldGlow, 0, 3.36, 0); this.rotators.push({ obj: star, axis: 'y', speed: 1.1 });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.24, 8, 36), this.art.cream); rim.rotation.x = Math.PI / 2; rim.position.y = 0.45;
      const water = new THREE.Mesh(new THREE.CircleGeometry(2.1, 20), new THREE.MeshBasicMaterial({ color: 0x3ed4f0, transparent: true, opacity: 0.8 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.48;
      g.add(rim, water); this.createFountainJets(g, 0, 0.48, 0, 10, 1.35, 1.22);
      this.tagInteractable(g, { type: 'fountain', name: f.name }); this.scene.add(g);
    });

    [[-148, 34], [-18, 34], [66, 8]].forEach(([x, z]) => {
      const t = new THREE.Group(); t.position.set(x, 1.0, z);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.2, 8), this.mats.titaniumDark); p.position.y = 1.1;
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 0.16), this.mats.cyanGlow); s.position.y = 2.4;
      t.add(p, s); this.tagInteractable(t, { type: 'terminal' }); this.scene.add(t);
    });

    [{ x: -156, z: -4, place: 'plaza' }, { x: -4, z: 26, place: 'gallery' }, { x: 108, z: 22, place: 'food' }].forEach(b => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.8), new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 }));
      bench.position.set(b.x, 1.32, b.z); this.tagInteractable(bench, { type: 'bench', place: b.place }); this.scene.add(bench);
    });
  }

  boostFountains() { this.fountainJets.forEach(j => { j.boost = 1.65; }); }
  bounceYacht(idx) { if (this.yachts[idx]) this.yachts[idx].bounce = 1.4; }
  nextLore() { const line = TERMINAL_LORE[this.loreIndex % TERMINAL_LORE.length]; this.loreIndex++; return line; }

  animate(time, dt, trainSpeedMul = 1) {
    if (this.riverTexture) this.riverTexture.offset.y -= dt * 0.42;
    for (const r of this.rotators) r.obj.rotation[r.axis] += r.speed * dt;
    for (const f of this.floaters) f.obj.position.y = f.baseY + Math.sin(time * f.speed) * f.amp;
    for (const j of this.fountainJets) { j.boost = Math.max(0, j.boost - dt * 1.1); j.obj.scale.y = 0.75 + Math.sin(time * 4.2 + j.phase) * 0.25 + j.boost; }
    for (const y of this.yachts) { y.bounce = Math.max(0, y.bounce - dt * 1.6); y.obj.position.y = y.baseY + Math.sin(time * 1.4 + y.phase) * 0.14 + Math.sin(time * 10) * y.bounce * 0.12; y.obj.rotation.z = Math.sin(time * 1.1 + y.phase) * 0.04 + y.bounce * 0.08; }
    for (const bc of this.bridgeCars) { bc.x += bc.dir * bc.speed * dt; if (bc.x > 46) bc.x = -46; if (bc.x < -46) bc.x = 46; bc.mesh.position.x = bc.x; }
    if (this.maglevCurve && this.trainCars.length) {
      const baseT = ((time * 0.032 * trainSpeedMul) % 1 + 1) % 1;
      for (const car of this.trainCars) {
        const t = (baseT - car.offset + 1) % 1;
        const p = this.maglevCurve.getPoint(t), pn = this.maglevCurve.getPoint((t + 0.008) % 1);
        car.obj.position.set(p.x, p.y + 0.75, p.z); car.obj.lookAt(pn.x, pn.y + 0.75, pn.z);
      }
    }
  }
}

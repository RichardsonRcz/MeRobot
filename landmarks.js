'use strict';

// V9.0 Harbour Metropolis Orchestrator:
// Left 1/3 碳基半岛 (`AncientScenery`) + Narrow Strait + Right 2/3 硅基群岛 (`ModernScenery`)
// + Standalone HD-2D 图灵酒馆 sanctuary islet + Liberty islet + 3 distinct asymmetric corner islets.
const TERMINAL_LORE = [
  '西侧 1/3 为「碳基半岛」，蜿蜒河流自西北雪山穿过玛雅神庙、中国金瓦宫苑、古埃及金字塔与泰国金塔佛苑汇入海峡。',
  '东侧 2/3 为「硅基群岛」，汇聚上海、香港、东京、纽约、伦敦、巴黎、吉隆坡的世界名筑、主题乐园与现代都市生活区。',
  '窄海峡中央孤悬「图灵酒馆」——青铜八角木石大厅与铜绿穹顶下，青铜长桌旁留有 22 张暗含塔罗牌的座位。',
  '西南有蔷薇樱花岛，东南有风车牧场岛，东北有繁星水晶礁——三座气质各异的边角小岛点缀外海。',
  '点击地图上仅有的 7 个标签建筑即可进入 3D 室内微场景；点击喷泉、长椅、游艇或高铁列车也能触发互动！'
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
    // 3 DISTINCT, ASYMMETRIC corner islets (SW Sakura Cove, SE Windmill Meadow, NE Star Crystal Reef)
    // Zero floating labels — pure scenic world-building diversity!
    islands.forEach(([id, , x, z, , rx, rz, rot], idx) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rot;
      this.scene.add(g);

      // Sculpted organic asymmetric shoreline
      const edge = new THREE.Shape();
      const segs = 48;
      for (let n = 0; n < segs; n++) {
        const a = (n / segs) * Math.PI * 2;
        const wob = 1 + 0.14 * Math.sin(a * 3 + idx * 1.4) + 0.08 * Math.cos(a * 5 - idx);
        const px = rx * wob * Math.cos(a), py = rz * wob * Math.sin(a);
        if (!n) edge.moveTo(px, py); else edge.lineTo(px, py);
      }
      edge.closePath();

      const rockGeo = new THREE.ExtrudeGeometry(edge, { depth: 2.0, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 1.0, bevelSegments: 2 });
      rockGeo.rotateX(-Math.PI / 2);
      const rockMat = id === 'starhill' ? this.mats.seawall : this.mats.sand;
      this.art.mesh(g, rockGeo, rockMat, 0, -1.65, 0);

      const topGeo = new THREE.ExtrudeGeometry(edge, { depth: 0.45, bevelEnabled: false });
      topGeo.rotateX(-Math.PI / 2);
      const topMat = id === 'starhill'
        ? new THREE.MeshStandardMaterial({ color: 0x356e6a, roughness: 0.85, flatShading: true })
        : this.art.turf;
      this.art.mesh(g, topGeo, topMat, 0, 0.56, 0);

      if (id === 'roseport') {
        // SW Corner: 蔷薇樱花岛 — Japanese-style seaside cherry blossom island + cozy gazebo + pier
        const pav = new THREE.Group(); pav.position.set(0, 1.0, 1);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.5, 8), this.art.ashlar); base.position.y = 0.25;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0xb83c48, roughness: 0.5 })); roof.position.y = 3.8; roof.castShadow = true;
        pav.add(base, roof);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 6), this.art.wood);
          col.position.set(Math.cos(a) * 2.5, 1.7, Math.sin(a) * 2.5); pav.add(col);
        }
        g.add(pav);
        this.art.box(g, this.art.wood, 3.6, 0.5, 8.2, 2, 0.72, -16);
        this.art.garden(g, [[-11, -3, 6.8, 1], [-14, 4, 6.2, 1], [-6, 9, 6.5, 1], [6, 9, 6.4, 1], [13, 3, 6.2, 1], [11, -4, 6.0, 1], [0, -6, 5.2, 1]],
          [[-3, -9], [4, -9]], [[-7, -2], [7, -2]]);
      } else if (id === 'sunfield') {
        // SE Corner: 风车牧场岛 — rolling sunlit meadow + twin rotating Dutch windmills + cottage + mini beacon
        const hill = new THREE.Mesh(new THREE.SphereGeometry(12, 16, 10), this.art.turf);
        hill.scale.set(1.2, 0.38, 0.9); hill.position.set(4, 0.5, 4); g.add(hill);
        this.art.house(g, -6, 2, 5.4, 4.4, 1, 'cottage', 1.04);
        [[-14, -1], [13, 2]].forEach(([wx, wz], wi) => {
          const mill = new THREE.Group(); mill.position.set(wx, 1.04, wz);
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.6, 8.5, 12), this.art.cream); tower.position.y = 4.25; tower.castShadow = true;
          const cap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.2, 12), new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.5 })); cap.position.y = 9.4;
          const rotor = new THREE.Group(); rotor.position.set(0, 7.6, 2.1);
          for (let n = 0; n < 4; n++) {
            const arm = new THREE.Group(); arm.rotation.z = n * Math.PI / 2;
            const spar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 0.2), this.art.wood); spar.position.y = 2.6;
            const sail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.8, 0.1), this.art.cream); sail.position.set(0.65, 3.1, 0);
            arm.add(spar, sail); rotor.add(arm);
          }
          mill.add(tower, cap, rotor); g.add(mill);
          this.rotators.push({ obj: rotor, axis: 'z', speed: wi === 0 ? 0.5 : -0.42 });
        });
        this.art.box(g, this.art.wood, 3.6, 0.5, 8.2, -4, 0.72, -16);
        this.art.garden(g, [[4, -5, 5.6, 0], [18, -5, 5.2, 0], [-18, 8, 5.0, 0]], [[-2, -9]], [[1, 3]]);
      } else {
        // NE Corner: 繁星水晶礁 — jagged twilight sea-stack reef crowned with glowing astral crystal spires!
        const rockDark = new THREE.MeshStandardMaterial({ color: 0x355166, roughness: 0.85, flatShading: true });
        [[-7, -3, 6.5, 13], [4, -4, 8.2, 17], [11, 2, 5.4, 10]].forEach(([rx2, rz2, rr, rh], ci) => {
          const stack = new THREE.Mesh(new THREE.ConeGeometry(rr, rh, 7), rockDark);
          stack.position.set(rx2, rh * 0.42, rz2); stack.castShadow = true; g.add(stack);
          const cry = new THREE.Mesh(new THREE.OctahedronGeometry(1.9 - ci * 0.25, 0), ci === 1 ? this.mats.goldGlow : this.mats.cyanGlow);
          cry.scale.set(0.85, 2.3, 0.85); cry.position.set(rx2, rh + 1.8, rz2);
          g.add(cry);
          this.rotators.push({ obj: cry, axis: 'y', speed: 0.55 + ci * 0.15 });
          this.addGlowSprite(g, ci === 1 ? this.tex.glowGold : this.tex.glowCyan, 7.5, rx2, rh + 1.8, rz2, 0.65);
        });
        this.art.box(g, this.mats.titaniumDark, 3.4, 0.5, 7.4, -2, 0.72, 13);
      }
    });
  }

  buildHarbourBridge() {
    // Sleek cable-stayed Victoria Harbour Bridge spanning the narrow strait (x: -70 .. -40, z = -2)!
    const g = new THREE.Group();
    g.position.set(-55, 0, -2);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(30, 0.65, 5.2), this.mats.titanium);
    deck.position.y = 2.6; deck.castShadow = true; deck.receiveShadow = true; g.add(deck);
    [-15.5, 15.5].forEach(rx => {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.6, 5.0), this.mats.titanium);
      ramp.position.set(rx, 1.8, 0); ramp.rotation.z = rx < 0 ? 0.25 : -0.25; g.add(ramp);
    });
    [-2.4, 2.4].forEach(rz => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(30, 0.14, 0.22), this.mats.cyanGlow);
      strip.position.set(0, 2.98, rz); g.add(strip);
    });

    const cableMat = new THREE.LineBasicMaterial({ color: 0xccf4ff, transparent: true, opacity: 0.78 });
    [-7.5, 7.5].forEach(px => {
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.52, 20, 8), this.mats.titanium);
      legL.position.set(px, 9.8, -2.1); legL.rotation.x = 0.08; legL.castShadow = true;
      const legR = legL.clone(); legR.position.z = 2.1; legR.rotation.x = -0.08;
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 4.2), this.mats.titanium); cross1.position.set(px, 9.0, 0);
      const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 2.6), this.mats.gold); cross2.position.set(px, 16.5, 0);
      g.add(legL, legR, cross1, cross2);
      this.addGlowSprite(g, this.tex.glowGold, 4.0, px, 20.4, 0, 0.5);
      for (let i = 1; i <= 4; i++) {
        [-1, 1].forEach(dir => {
          [-2.2, 2.2].forEach(cz => {
            const pts = [new THREE.Vector3(px, 12.2 + i * 1.5, cz * 0.45), new THREE.Vector3(px + dir * (i * 1.9), 2.95, cz)];
            g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
          });
        });
      }
    });

    for (let i = 0; i < 4; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const car = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.7), i % 2 === 0 ? this.mats.goldGlow : this.mats.cyanGlow);
      car.position.set(-12 + i * 7.5, 3.15, dir * 1.1); g.add(car);
      this.bridgeCars.push({ mesh: car, dir, speed: 5.5 + (i % 2) * 2.0, x: car.position.x });
    }
    this.scene.add(g);
  }

  buildTuringTavernIslet() {
    // RESTORED AUTHENTIC STANDALONE HD-2D 「图灵酒馆」 (`nexus`) centered in the narrow strait (-55, -28)!
    // Antique octagonal bronze & dark-timber hall + verdigris copper dome + warm amber windows + floating golden astrolabe.
    const g = new THREE.Group();
    g.position.set(-55, -0.35, -28);

    const rock = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.6, 2.3, 14), this.mats.seawall); rock.position.y = 0.85; rock.receiveShadow = true;
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 7.2, 0.45, 24), new THREE.MeshStandardMaterial({ color: 0x262b38, roughness: 0.65 })); terrace.position.y = 2.0; terrace.receiveShadow = true;
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(6.65, 0.14, 8, 48), new THREE.MeshBasicMaterial({ color: 0xf2b964 })); goldRim.rotation.x = Math.PI / 2; goldRim.position.y = 2.22;
    g.add(rock, terrace, goldRim);

    const bronze = new THREE.MeshStandardMaterial({ color: 0x8d693e, roughness: 0.34, metalness: 0.72 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.62 });
    const patina = new THREE.MeshStandardMaterial({ color: 0x3a7066, roughness: 0.48, metalness: 0.4, emissive: 0x102e2a, emissiveIntensity: 0.3 });
    const warmGlass = new THREE.MeshBasicMaterial({ color: 0xffd27a });

    const tavern = new THREE.Group(); tavern.position.y = 2.2;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 1.0, 8), darkWood); base.position.y = 0.5;
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 3.2, 8), bronze); hall.position.y = 2.6; hall.castShadow = true;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.18), warmGlass);
      win.position.set(Math.cos(a) * 3.82, 2.55, Math.sin(a) * 3.82); win.rotation.y = -a + Math.PI / 2; tavern.add(win);
    }
    const eave = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.5, 8), patina); eave.position.y = 4.9; eave.castShadow = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), patina); dome.position.y = 5.4;
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), this.mats.goldGlow); lantern.position.y = 8.9;
    tavern.add(base, hall, eave, dome, lantern);

    this.rotators.push({ obj: lantern, axis: 'y', speed: 0.7 });
    this.floaters.push({ obj: lantern, baseY: 8.9, amp: 0.3, speed: 1.6 });
    this.addHoloRing(tavern, this.tex.holoGold, 4.6, 8.8, 0.25, 0.15, 0.4, 0.75);
    this.addGlowSprite(tavern, this.tex.glowGold, 11.5, 0, 8.8, 0, 0.78);
    this.tagInteractable(tavern, { type: 'landmark', place: 'nexus', interior: 'nexus' });
    g.add(tavern);

    // Subtle sakura blossoms & vintage lamps welcoming guests on the tavern terrace
    for (const sign of [-1, 1]) {
      this.art.plant(g, 1, sign * 4.8, 0.5, 3.8, 2.25);
      this.art.plant(g, 3, sign * 2.4, 4.2, 3.2, 2.25);
    }

    // Serene lantern-lit stone footbridge linking Harbour Bridge midpoint (-55, -2) to Turing Tavern Islet (-55, -28)
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.36, 20.5), this.mats.titaniumDark);
    walkway.position.set(-55, 1.85, -15.0); walkway.receiveShadow = true; this.scene.add(walkway);
    [-1.05, 1.05].forEach(rx => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 20.5), new THREE.MeshBasicMaterial({ color: 0xffcf78 }));
      rail.position.set(-55 + rx, 2.22, -15.0); this.scene.add(rail);
    });
    this.scene.add(g);
  }

  buildLibertyIslet() {
    const g = new THREE.Group(); g.position.set(-55, -0.35, 48);
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 6.2, 2.2, 12), this.mats.seawall); rock.position.y = 0.8;
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 0.45, 12), this.mats.grass); turf.position.y = 2.0;
    const fort = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.72 })); fort.position.y = 2.9;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.4, 1.75), new THREE.MeshStandardMaterial({ color: 0xd8d1c4, roughness: 0.65 })); ped.position.y = 5.6;
    const copper = new THREE.MeshStandardMaterial({ color: 0x62b8a8, roughness: 0.42, metalness: 0.35, emissive: 0x164a42, emissiveIntensity: 0.25 });
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.92, 4.8, 8), copper); robe.position.y = 10.1; robe.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), copper); head.position.y = 12.8;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 6, 12), copper); crown.rotation.x = Math.PI / 2; crown.position.y = 13.05;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 6), copper); arm.position.set(0.75, 12.9, 0.15); arm.rotation.z = -0.35;
    const torch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), this.mats.goldGlow); torch.position.set(1.25, 14.1, 0.15);
    g.add(rock, turf, fort, ped, robe, head, crown, arm, torch);
    this.addGlowSprite(g, this.tex.glowGold, 4.8, 1.25, 14.1, 0.15, 0.8);
    this.scene.add(g);
  }

  buildRailLoop() {
    const pts = [
      new THREE.Vector3(86, 2.6, 32),
      new THREE.Vector3(60, 2.6, 38),
      new THREE.Vector3(18, 2.6, 40),
      new THREE.Vector3(-24, 2.6, 36),
      new THREE.Vector3(-26, 2.6, 12),
      new THREE.Vector3(-18, 2.6, -24),
      new THREE.Vector3(16, 2.6, -74),
      new THREE.Vector3(106, 2.6, -74),
      new THREE.Vector3(122, 2.6, -16),
      new THREE.Vector3(114, 2.6, 22)
    ];
    this.maglevCurve = new THREE.CatmullRomCurve3(pts, true);
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(this.maglevCurve, 150, 0.4, 8, true), this.mats.titanium));
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(this.maglevCurve, 150, 0.14, 6, true), this.mats.cyanGlow));
    for (let i = 0; i < 28; i++) {
      const p = this.maglevCurve.getPoint(i / 28);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 2.0, 6), this.mats.titaniumDark);
      col.position.set(p.x, 1.6, p.z); this.scene.add(col);
    }
    for (let i = 0; i < 5; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 3.6), i === 0 ? this.mats.titanium : this.mats.glassSapphire);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 3.4), this.mats.cyanGlow); stripe.position.y = 0.08;
      car.add(body, stripe); this.tagInteractable(car, { type: 'train' }); this.scene.add(car);
      this.trainCars.push({ obj: car, offset: i * 0.014 });
    }
  }

  buildHarbourVessels() {
    const ship = new THREE.Group(); ship.position.set(-32, -0.05, 74); ship.rotation.y = 0.28;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(13.5, 2.0, 4.0), new THREE.MeshStandardMaterial({ color: 0x26384d, roughness: 0.6 })); hull.position.y = 0.75;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 3.2), this.mats.titanium); bridge.position.set(4.8, 2.6, 0);
    ship.add(hull, bridge);
    const cols = [0xd94848, 0x2a78c4, 0xe89b32, 0x2ea06a];
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 2.8), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.5 }));
      c.position.set(-4.2 + i * 2.4, 2.2, 0); ship.add(c);
    }
    this.scene.add(ship);
    this.yachts.push({ obj: ship, baseY: -0.05, phase: 0, bounce: 0 });
    this.tagInteractable(ship, { type: 'yacht', idx: 0 });

    [[-59, 14, 0.3], [-48, 38, -0.4], [-60, 74, 0.6], [-47, -14, 0.15], [-55, -72, 0.2], [92, 122, -0.3]].forEach(([bx, bz, ry], i) => {
      const boat = new THREE.Group(); boat.position.set(bx, -0.05, bz); boat.rotation.y = ry;
      const h = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 3.8), this.mats.titanium); h.position.y = 0.28;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.6, 6), this.mats.titanium); mast.position.set(0, 2.1, 0.2);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 3), new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.5, side: THREE.DoubleSide }));
      sail.position.set(0, 2.0, -0.35); sail.scale.set(0.15, 1, 1);
      boat.add(h, mast, sail); this.scene.add(boat);
      const idx = this.yachts.length;
      this.yachts.push({ obj: boat, baseY: -0.05, phase: i * 1.4, bounce: 0 });
      this.tagInteractable(boat, { type: 'yacht', idx });
    });

    const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 1.4, 8), this.mats.coral); buoy.position.set(-55, 0.25, 24);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), this.mats.goldGlow); beacon.position.set(-55, 1.15, 24);
    this.scene.add(buoy, beacon);
  }

  buildRoadLines() {
    const addRibbon = (a, b, idx, y = 1.036) => {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      this.art.path(this.scene, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.9, Math.hypot(dx, dz) + 0.5, Math.atan2(dx, dz), y + 0.002 * (idx % 5));
    };
    const roadPairs = [
      [[-84, -2], [-70, -2]], [[-84, -2], [-106, 12]], [[-106, 12], [-118, 26]], [[-84, -2], [-98, -24]],
      [[-40, -2], [16, 2]], [[16, 2], [38, 16]], [[38, 16], [64, 24]], [[64, 24], [86, 32]],
      [[16, 2], [46, -12]], [[46, -12], [58, -32]], [[38, 16], [110, 8]], [[-12, 24], [38, 16]],
      [[-28, 24], [-12, 24]], [[58, -32], [138, -46]], [[110, 8], [142, 4]], [[142, 4], [184, -4]]
    ];
    roadPairs.forEach(([a, b], i) => addRibbon(a, b, i));
  }

  createFountainJets(parent, ox, oy, oz, count, radius, height) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.18, height, 6), new THREE.MeshBasicMaterial({ color: 0x8ef6ff, transparent: true, opacity: 0.7 }));
      jet.position.set(ox + Math.cos(a) * radius, oy + height / 2, oz + Math.sin(a) * radius);
      parent.add(jet);
      this.fountainJets.push({ obj: jet, baseScaleY: 1, boost: 0, phase: i * 0.7 });
    }
  }

  buildInteractiveProps() {
    // Tiered storybook fountains at Peninsula lotus pond & Main Island central sunlit plaza!
    [
      { name: '清溪莲池喷泉', x: -106, z: 8 },
      { name: '维港星光喷泉', x: 16, z: -5 }
    ].forEach(f => {
      const g = new THREE.Group(); g.position.set(f.x, 1.06, f.z);
      this.art.shade(g, 0, 0, 8, 8, 0.03);
      for (const [r, h, y, mat] of [
        [2.65, 0.2, 0.1, this.art.ashlar], [2.4, 0.15, 0.25, this.art.brass],
        [0.48, 1.45, 0.9, this.art.cream], [1.3, 0.2, 1.57, this.art.brass],
        [1.17, 0.18, 1.7, this.mats.cyanGlow], [0.26, 1.25, 2.0, this.art.cream],
        [0.75, 0.16, 2.6, this.art.brass], [0.64, 0.13, 2.73, this.mats.cyanGlow]
      ]) this.art.mesh(g, new THREE.CylinderGeometry(r, r * 0.85, h, 24), mat, 0, y, 0);
      const star = this.art.mesh(g, new THREE.OctahedronGeometry(0.43), this.mats.goldGlow, 0, 3.36, 0);
      this.rotators.push({ obj: star, axis: 'y', speed: 1.1 });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.24, 8, 36), this.art.cream); rim.rotation.x = Math.PI / 2; rim.position.y = 0.45;
      const water = new THREE.Mesh(new THREE.CircleGeometry(2.1, 20), new THREE.MeshBasicMaterial({ color: 0x3ed4f0, transparent: true, opacity: 0.8 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.48;
      g.add(rim, water); this.createFountainJets(g, 0, 0.48, 0, 10, 1.35, 1.22);
      this.tagInteractable(g, { type: 'fountain', name: f.name }); this.scene.add(g);
    });

    [[-78, 24], [-28, 24], [42, 4]].forEach(([x, z]) => {
      const term = new THREE.Group(); term.position.set(x, 1.0, z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 8), this.mats.titaniumDark); post.position.y = 0.9;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.14), this.mats.cyanGlow); screen.position.y = 2.0;
      term.add(post, screen); this.tagInteractable(term, { type: 'terminal' }); this.scene.add(term);
    });

    [{ x: -84, z: 3, place: 'plaza' }, { x: -16, z: 18, place: 'gallery' }, { x: 66, z: 18, place: 'food' }].forEach(b => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.65), new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 }));
      bench.position.set(b.x, 1.28, b.z); this.tagInteractable(bench, { type: 'bench', place: b.place }); this.scene.add(bench);
    });
  }

  boostFountains() { this.fountainJets.forEach(j => { j.boost = 1.65; }); }
  bounceYacht(idx) { if (this.yachts[idx]) this.yachts[idx].bounce = 1.4; }
  nextLore() { const line = TERMINAL_LORE[this.loreIndex % TERMINAL_LORE.length]; this.loreIndex++; return line; }

  animate(time, dt, trainSpeedMul = 1) {
    if (this.riverTexture) this.riverTexture.offset.y -= dt * 0.42;
    for (const r of this.rotators) r.obj.rotation[r.axis] += r.speed * dt;
    for (const f of this.floaters) f.obj.position.y = f.baseY + Math.sin(time * f.speed) * f.amp;
    for (const j of this.fountainJets) {
      j.boost = Math.max(0, j.boost - dt * 1.1);
      j.obj.scale.y = 0.75 + Math.sin(time * 4.2 + j.phase) * 0.25 + j.boost;
    }
    for (const y of this.yachts) {
      y.bounce = Math.max(0, y.bounce - dt * 1.6);
      y.obj.position.y = y.baseY + Math.sin(time * 1.4 + y.phase) * 0.14 + Math.sin(time * 10) * y.bounce * 0.12;
      y.obj.rotation.z = Math.sin(time * 1.1 + y.phase) * 0.04 + y.bounce * 0.08;
    }
    for (const bc of this.bridgeCars) {
      bc.x += bc.dir * bc.speed * dt;
      if (bc.x > 12.5) bc.x = -12.5;
      if (bc.x < -12.5) bc.x = 12.5;
      bc.mesh.position.x = bc.x;
    }
    if (this.maglevCurve && this.trainCars.length) {
      const baseT = ((time * 0.036 * trainSpeedMul) % 1 + 1) % 1;
      for (const car of this.trainCars) {
        const t = (baseT - car.offset + 1) % 1;
        const p = this.maglevCurve.getPoint(t);
        const pn = this.maglevCurve.getPoint((t + 0.008) % 1);
        car.obj.position.set(p.x, p.y + 0.65, p.z);
        car.obj.lookAt(pn.x, pn.y + 0.65, pn.z);
      }
    }
  }
}

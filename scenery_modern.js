'use strict';

// East Modern Island builder (`硅基群岛`):
// - Lush Hong Kong–style island with Victoria Peak mountain & summit AI Secret Base (`nexus`)
// - 7 World-famous city landmarks (Shanghai, Hong Kong, Tokyo, New York, London, Paris, Kuala Lumpur)
// - Disney Castle + Universal Studios rotating globe + coaster & carousel
// - Complete urban life sample: CBD, High-rise residential, High-speed rail station, Container port,
//   Lighthouse, School, Museum/Gallery, Mall, Tech Factory, Burger Restaurant & Giant Bubble Tea Shop!
// Minimal labels policy: ONLY the 6 island interior buildings (+ Peninsula Observatory = 7 total) are tagged with pins.
const ModernScenery = {
  buildAll(builder) {
    const g = new THREE.Group();
    builder.scene.add(g);

    this.buildIslandLand(builder, g);
    this.buildVictoriaPeak(builder, g);
    this.buildWorldLandmarks(builder, g);
    this.buildThemePark(builder, g);
    this.buildUrbanDistricts(builder, g);
    this.buildPortAndLighthouse(builder, g);
    this.buildHighSpeedStation(builder, g);
    this.buildEnterableLandmarks(builder, g);
    this.buildIslandFoliage(builder, g);
  },

  buildIslandLand(builder, g) {
    const mats = builder.mats;
    const shape = new THREE.Shape();
    shape.moveTo(16, -12);
    shape.bezierCurveTo(18, -32, 34, -44, 62, -46);
    shape.bezierCurveTo(92, -48, 114, -36, 116, -14);
    shape.bezierCurveTo(118, 10, 116, 30, 102, 42);
    shape.bezierCurveTo(86, 52, 54, 48, 30, 42);
    shape.bezierCurveTo(18, 36, 15, 22, 16, 8);
    shape.closePath();

    const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.9, bevelSegments: 3 });
    baseGeo.rotateX(-Math.PI / 2);
    const base = new THREE.Mesh(baseGeo, mats.seawall);
    base.position.y = -2.05; // Top sits at y = 0.60, cleanly beneath lush emerald grass!
    base.receiveShadow = true;
    g.add(base);

    const topGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
    topGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(topGeo, mats.grass);
    top.position.y = 0.52; // Top sits at y = 1.00, exact silhouette match with seawall bevel rim
    top.receiveShadow = true;
    g.add(top);

    // Concrete urban podium slabs for the dense CBD & commercial heart
    const citySlab = new THREE.Mesh(new THREE.BoxGeometry(58, 0.24, 42), new THREE.MeshStandardMaterial({ color: 0x3b4d68, roughness: 0.62, metalness: 0.12 }));
    citySlab.position.set(48, 0.9, -10); // Top at y = 1.02
    citySlab.receiveShadow = true;
    g.add(citySlab);

    // Ferry pier facing Peninsula across Victoria Harbour
    const pier = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.9, 4.4), mats.titanium);
    pier.position.set(19.5, 0.4, 22);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
    const pierGlow = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 0.25), mats.cyanGlow);
    pierGlow.position.set(19.5, 0.86, 24.1);
    g.add(pierGlow);
  },

  buildVictoriaPeak(builder, g) {
    // Hong Kong Victoria Peak–style lush mountain in the SE corner crowned by the grounded AI Secret Base (`nexus`)!
    const peakDark = new THREE.MeshStandardMaterial({ color: 0x2f7553, roughness: 0.86, flatShading: true });
    const peakLight = new THREE.MeshStandardMaterial({ color: 0x45996a, roughness: 0.8, flatShading: true });

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(20, 29, 6.2, 16), peakDark);
    tier1.scale.set(1.22, 1, 0.85);
    tier1.position.set(85, 3.6, 30);
    tier1.receiveShadow = true; tier1.castShadow = true;
    g.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 20.5, 5.4, 16), peakLight);
    tier2.scale.set(1.18, 1, 0.82);
    tier2.position.set(86, 8.8, 30);
    tier2.receiveShadow = true;
    g.add(tier2);

    const summitDeck = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11.8, 2.8, 24), builder.mats.titanium);
    summitDeck.position.set(86, 12.6, 30);
    summitDeck.receiveShadow = true;
    g.add(summitDeck);

    // Organic forested slope mounds wrapping Victoria Peak so it reads like a natural green mountain
    [
      [74, 31, 14, 14.5, peakDark],
      [98, 22, 13, 13.0, peakLight],
      [85, 41, 15, 12.2, peakDark],
      [104, 29, 12.5, 16.5, peakDark],
      [70, 36, 9.8, 12.2, peakLight]
    ].forEach(([mx, mz, r, h, mat]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat);
      m.position.set(mx, h * 0.45, mz);
      m.castShadow = true;
      g.add(m);
    });

    // Inclined Peak Tram rail ascending from lower town (64, 22) up to mid terrace (76, 27) & summit!
    const tramTrack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.25, 22), builder.mats.gold);
    tramTrack.position.set(74, 6.9, 26);
    tramTrack.rotation.y = Math.PI / 2 - 0.25;
    tramTrack.rotation.z = 0.5;
    g.add(tramTrack);

    // Scenic waterfall spilling toward the southern cove
    const fall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 8.5, 0.35), new THREE.MeshBasicMaterial({ color: 0x7ef6ff, transparent: true, opacity: 0.65 }));
    fall.position.set(96, 5.2, 41);
    fall.rotation.x = 0.3;
    g.add(fall);
  },

  buildWorldLandmarks(builder, g) {
    const mats = builder.mats;

    // 1. 上海 · 东方明珠塔 (Oriental Pearl Tower) at (26, -14)
    const pearl = new THREE.Group();
    pearl.position.set(26, 1.0, -14);
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff6b9e, emissive: 0x801842, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.55 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 11.5, 8), mats.titanium);
      leg.position.set(Math.cos(a) * 1.6, 4.8, Math.sin(a) * 1.6);
      leg.rotation.z = Math.cos(a) * 0.26;
      leg.rotation.x = -Math.sin(a) * 0.26;
      pearl.add(leg);
    }
    const coreCol = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 18.5, 12), mats.titanium);
    coreCol.position.y = 9.25;
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 14), pinkMat); s1.position.y = 7.4;
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.55, 18, 14), pinkMat); s2.position.y = 14.2;
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), mats.cyanGlow); s3.position.y = 18.8;
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 6.2, 8), mats.titanium); needle.position.y = 22.0;
    pearl.add(coreCol, s1, s2, s3, needle);
    builder.addGlowSprite(pearl, builder.tex.glowRose, 6.8, 0, 14.2, 0, 0.5);
    g.add(pearl);

    // 2. 上海 · 上海中心大厦 (Shanghai Tower twisted supertall) at (42, -26)
    const shTower = new THREE.Group();
    shTower.position.set(42, 1.0, -26);
    for (let i = 0; i < 6; i++) {
      const s = 1 - i * 0.085;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * s, 2.35 * s, 4.8, 12), mats.towerAzure);
      seg.position.y = 2.4 + i * 4.55;
      seg.rotation.y = i * 0.28;
      seg.castShadow = true;
      shTower.add(seg);
    }
    const shCrown = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.14, 8, 24), mats.cyanGlow);
    shCrown.rotation.x = Math.PI / 2; shCrown.position.y = 29.8;
    shTower.add(shCrown);
    g.add(shTower);

    // 3. 香港 · 中银大厦 (Bank of China Tower triangular prism with X-bracing) at (52, -16)
    const boc = new THREE.Group();
    boc.position.set(52, 1.0, -16);
    const bocGlass = mats.glassSapphire;
    const addTriPrism = (h, y, ox, oz) => {
      const pr = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, h, 3), bocGlass);
      pr.position.set(ox, y + h / 2, oz);
      pr.castShadow = true;
      boc.add(pr);
    };
    addTriPrism(14, 0, -1.0, 0.6);
    addTriPrism(19, 0, 1.0, 0.6);
    addTriPrism(24.5, 0, 0, -0.9);
    const mastL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 6.2, 6), mats.cyanGlow);
    mastL.position.set(-0.5, 27.6, -0.9);
    const mastR = mastL.clone(); mastR.position.x = 0.5;
    boc.add(mastL, mastR);
    g.add(boc);

    // 4. 香港 · 国际金融中心 IFC (Two IFC sleek vertical setbacks) at (36, -2)
    const ifc = new THREE.Group();
    ifc.position.set(36, 1.0, -2);
    const ifcBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 15.5, 4.4), mats.towerAzure); ifcBase.position.y = 7.75; ifcBase.castShadow = true;
    const ifcMid = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.8, 3.8), mats.towerTeal); ifcMid.position.y = 18.4;
    const ifcCrown = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.2, 2.5, 8), mats.titanium); ifcCrown.position.y = 22.4;
    ifc.add(ifcBase, ifcMid, ifcCrown);
    g.add(ifc);

    // 5. 东京 · 东京塔 (Tokyo Tower red-and-white lattice) at (29, -30)
    const tk = new THREE.Group();
    tk.position.set(29, 1.0, -30);
    const tkRed = new THREE.MeshStandardMaterial({ color: 0xe6392e, roughness: 0.42, emissive: 0x5c110d, emissiveIntensity: 0.3 });
    const tkWhite = new THREE.MeshStandardMaterial({ color: 0xf7f8fc, roughness: 0.4 });
    const tkB1 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.8, 7.5, 4), tkRed); tkB1.position.y = 3.75; tkB1.rotation.y = Math.PI / 4;
    const tkDeck1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), tkWhite); tkDeck1.position.y = 7.8;
    const tkB2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.85, 7.8, 4), tkRed); tkB2.position.y = 12.1; tkB2.rotation.y = Math.PI / 4;
    const tkDeck2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 1.9), tkWhite); tkDeck2.position.y = 16.2;
    const tkSpire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 6.2, 4), tkRed); tkSpire.position.y = 19.6; tkSpire.rotation.y = Math.PI / 4;
    tk.add(tkB1, tkDeck1, tkB2, tkDeck2, tkSpire);
    builder.addGlowSprite(tk, builder.tex.glowGold, 4.5, 0, 22.8, 0, 0.42);
    g.add(tk);

    // 6. 纽约 · 帝国大厦 (Empire State Building Art Deco setbacks) at (62, -28)
    const esb = new THREE.Group();
    esb.position.set(62, 1.0, -28);
    const stone = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.55, metalness: 0.15 });
    const esb1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 4.2), stone); esb1.position.y = 2.6;
    const esb2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 13.5, 3.4), mats.towerGold); esb2.position.y = 11.8; esb2.castShadow = true;
    const esb3 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4.2, 2.3), stone); esb3.position.y = 20.6;
    const esb4 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 5.4, 12), mats.gold); esb4.position.y = 25.4;
    const esbTip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 3.2, 6), mats.cyanGlow); esbTip.position.y = 29.6;
    esb.add(esb1, esb2, esb3, esb4, esbTip);
    g.add(esb);

    // 7. 吉隆坡 · 双子塔 (Petronas Twin Towers with skybridge!) at (54, -36)
    const petronas = new THREE.Group();
    petronas.position.set(54, 1.0, -36);
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd8eef7, roughness: 0.16, metalness: 0.72, emissive: 0x1e4c6b, emissiveIntensity: 0.3 });
    [-3.1, 3.1].forEach(tx => {
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 15, 8), silverMat); b1.position.set(tx, 7.5, 0); b1.castShadow = true;
      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.65, 5.2, 8), silverMat); b2.position.set(tx, 17.5, 0);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.65, 4.5, 8), mats.cyanGlow); sp.position.set(tx, 22.3, 0);
      petronas.add(b1, b2, sp);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, 1.15), mats.titanium);
    bridge.position.y = 10.6;
    petronas.add(bridge);
    g.add(petronas);

    // 8. 伦敦 · 大本钟 (Elizabeth Tower) at (26, 4)
    const bben = new THREE.Group();
    bben.position.set(26, 1.0, 4);
    const goldStone = new THREE.MeshStandardMaterial({ color: 0xd8bc86, roughness: 0.62 });
    const bbShaft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 11.2, 2.4), goldStone); bbShaft.position.y = 5.6; bbShaft.castShadow = true;
    const bbClock = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.75, 2.75), goldStone); bbClock.position.y = 11.6;
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xfff1bf });
    [[0, 1.4], [0, -1.4]].forEach(([, fz]) => {
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.92, 16), faceMat);
      dial.position.set(0, 11.6, fz);
      if (fz < 0) dial.rotation.y = Math.PI;
      bben.add(dial);
    });
    const bbRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.4, 4), new THREE.MeshStandardMaterial({ color: 0x2f4354, roughness: 0.5 }));
    bbRoof.position.y = 15.1; bbRoof.rotation.y = Math.PI / 4;
    bben.add(bbShaft, bbClock, bbRoof);
    g.add(bben);

    // 9. 伦敦 · 伦敦眼摩天轮 (London Eye rotating waterfront Ferris wheel!) at (21, 14)
    const eye = new THREE.Group();
    eye.position.set(21, 1.0, 14);
    eye.rotation.y = Math.PI * 0.42;
    const wheel = new THREE.Group();
    wheel.position.y = 8.4;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.24, 10, 48), mats.cyanGlow);
    wheel.add(rim);
    const podColors = [0xff6b9e, 0x62f4ff, 0xffe28a, 0x7ef7c0];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12.8, 6), mats.titanium);
      spoke.rotation.z = a;
      wheel.add(spoke);
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: podColors[i % 4] }));
      pod.position.set(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 0);
      wheel.add(pod);
    }
    const standL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 9.8, 8), mats.titanium);
    standL.position.set(-2.2, 4.4, 0.5); standL.rotation.z = -0.28;
    const standR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 9.8, 8), mats.titanium);
    standR.position.set(2.2, 4.4, 0.5); standR.rotation.z = 0.28;
    eye.add(wheel, standL, standR);
    builder.rotators.push({ obj: wheel, axis: 'z', speed: 0.22 });
    g.add(eye);

    // 10. 巴黎 · 埃菲尔铁塔 (Eiffel Tower champagne-gold lattice) at (72, -18)
    const eiffel = new THREE.Group();
    eiffel.position.set(72, 1.0, -18);
    const bronze = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.35, metalness: 0.65, emissive: 0x5c3c16, emissiveIntensity: 0.25 });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 7.6, 4), bronze);
      leg.position.set(Math.cos(a) * 2.2, 3.6, Math.sin(a) * 2.2);
      leg.rotation.z = Math.cos(a) * 0.28;
      leg.rotation.x = -Math.sin(a) * 0.28;
      eiffel.add(leg);
    }
    const ef1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 3.8), bronze); ef1.position.y = 7.0;
    const efMid = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 2.0, 7.2, 4), bronze); efMid.position.y = 10.8; efMid.rotation.y = Math.PI / 4;
    const ef2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 2.0), bronze); ef2.position.y = 14.5;
    const efTop = new THREE.Mesh(new THREE.ConeGeometry(0.95, 8.8, 4), bronze); efTop.position.y = 19.2; efTop.rotation.y = Math.PI / 4;
    eiffel.add(ef1, efMid, ef2, efTop);
    builder.addGlowSprite(eiffel, builder.tex.glowGold, 4.8, 0, 23.6, 0, 0.45);
    g.add(eiffel);

    // 11. 巴黎 · 凯旋门 (Arc de Triomphe) at (64, -4)
    const arc = new THREE.Group();
    arc.position.set(64, 1.0, -4);
    const arcMat = new THREE.MeshStandardMaterial({ color: 0xeae4d6, roughness: 0.62 });
    const lPier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 2.8), arcMat); lPier.position.set(-2.0, 2.6, 0);
    const rPier = lPier.clone(); rPier.position.x = 2.0;
    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.1, 3.1), arcMat); topLintel.position.y = 5.4;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 3.4), arcMat); cornice.position.y = 6.55;
    arc.add(lPier, rPier, topLintel, cornice);
    g.add(arc);
  },

  buildThemePark(builder, g) {
    // NE Theme Park: Disney Fairytale Castle + Universal Rotating Globe + Carousel + Coaster arches!
    const park = new THREE.Group();
    park.position.set(92, 1.0, -24);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 15.2, 0.25, 32), new THREE.MeshStandardMaterial({ color: 0xf4dfee, roughness: 0.68 }));
    plaza.position.y = 0.1;
    park.add(plaza);

    // 1. Fairytale Castle
    const castle = new THREE.Group();
    castle.position.set(3.5, 0.2, -3.5);
    const cWall = new THREE.MeshStandardMaterial({ color: 0xf7f5fc, roughness: 0.45 });
    const cBlue = new THREE.MeshStandardMaterial({ color: 0x2d68d8, roughness: 0.28, metalness: 0.45, emissive: 0x0e2a6b, emissiveIntensity: 0.25 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 5.6), cWall); base.position.y = 2.1; base.castShadow = true;
    castle.add(base);
    const addTurret = (tx, tz, r, h, rh) => {
      const cy = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 10), cWall); cy.position.set(tx, h / 2, tz);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(r * 1.38, rh, 10), cBlue); rf.position.set(tx, h + rh / 2, tz);
      const fn = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), builder.mats.gold); fn.position.set(tx, h + rh + 0.15, tz);
      castle.add(cy, rf, fn);
    };
    addTurret(0, 0, 1.2, 8.6, 4.6);
    addTurret(-3.2, 2.2, 0.85, 5.6, 3.0);
    addTurret(3.2, 2.2, 0.85, 5.6, 3.0);
    addTurret(-3.0, -2.2, 0.78, 6.2, 3.2);
    addTurret(3.0, -2.2, 0.78, 6.2, 3.2);
    builder.addGlowSprite(castle, builder.tex.glowRose, 6.5, 0, 13.0, 0, 0.42);
    park.add(castle);

    // 2. Universal Studios–style Rotating Globe!
    const univ = new THREE.Group();
    univ.position.set(-7.5, 0.2, 5.5);
    const uPed = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 1.6, 16), builder.mats.titanium); uPed.position.y = 0.8;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(2.3, 20, 16), new THREE.MeshStandardMaterial({ color: 0x2688eb, emissive: 0x0e4696, emissiveIntensity: 0.4, roughness: 0.25 }));
    globe.position.y = 4.2;
    const banner = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.28, 6, 36), builder.mats.gold);
    banner.position.y = 4.2; banner.rotation.set(0.35, 0, -0.2);
    univ.add(uPed, globe, banner);
    builder.rotators.push({ obj: banner, axis: 'y', speed: 0.75 });
    park.add(univ);

    // 3. Cute Carousel + Coaster loops
    const caro = new THREE.Group();
    caro.position.set(-1.5, 0.2, 6.5);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.5, 12), builder.mats.gold); cb.position.y = 0.25;
    const cr = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.7, 12), new THREE.MeshStandardMaterial({ color: 0xff7eb3, roughness: 0.4 })); cr.position.y = 2.8;
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.4, 8), builder.mats.titanium); cp.position.y = 1.4;
    caro.add(cb, cr, cp);
    builder.rotators.push({ obj: caro, axis: 'y', speed: 0.6 });
    park.add(caro);

    const archMat = new THREE.MeshBasicMaterial({ color: 0x62f4ff });
    [[-9, -6, 0], [-4, -9, 0.6]].forEach(([cx, cz, ry]) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.16, 8, 24, Math.PI), archMat);
      loop.position.set(cx, 0.3, cz); loop.rotation.y = ry;
      park.add(loop);
    });
    g.add(park);
  },

  buildUrbanDistricts(builder, g) {
    const mats = builder.mats;

    // 1. CBD supporting glass skyscrapers flanking Star Crystal & BoC
    const cbdTowers = [
      [35, -18, 4.2, 13.5, mats.towerTeal],
      [44, -18, 3.8, 17.0, mats.towerAzure],
      [58, -10, 4.0, 14.2, mats.towerRose],
      [49, -6, 3.6, 12.0, mats.towerGold],
      [60, -18, 3.5, 15.6, mats.towerAzure],
      [35, -8, 3.4, 11.4, mats.towerRose]
    ];
    cbdTowers.forEach(([x, z, w, h, m]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m);
      b.position.set(x, 1.0 + h / 2, z);
      b.castShadow = true; b.receiveShadow = true;
      g.add(b);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.28, w + 0.25), mats.cyanGlow);
      cap.position.set(x, 1.0 + h + 0.12, z);
      g.add(cap);
    });

    // 2. Hong Kong–style High-Rise Sea-View Residential District (east-central)
    const resColors = [0xf2e4d0, 0xd8f0e4, 0xf7d8d0, 0xd9e8f7, 0xede8dc];
    const resCoords = [
      [84, -4, 12.5], [90, -2, 15.2], [96, -5, 13.8], [86, 4, 10.6],
      [94, 4, 14.0], [88, 10, 11.8], [98, 2, 12.2]
    ];
    resCoords.forEach(([x, z, h], idx) => {
      const rm = new THREE.MeshStandardMaterial({ color: resColors[idx % resColors.length], roughness: 0.6 });
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, h, 2.8), rm);
      tower.position.set(x, 1.0 + h / 2, z);
      tower.castShadow = true;
      g.add(tower);
      // Warm balcony stripes
      for (let by = 2.6; by < h; by += 2.2) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.24, 2.92), new THREE.MeshStandardMaterial({ color: 0x5c738f, roughness: 0.5 }));
        stripe.position.set(x, 1.0 + by, z);
        g.add(stripe);
      }
    });

    // 3. Modern Clean-Tech Factory Park (far-east bay)
    const fac = new THREE.Group();
    fac.position.set(103, 1.0, 14);
    const hallMat = new THREE.MeshStandardMaterial({ color: 0xc8d4e0, roughness: 0.45, metalness: 0.35 });
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4f8c, roughness: 0.2, metalness: 0.65 });
    const hall1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 6.2), hallMat); hall1.position.set(0, 1.8, 0); hall1.castShadow = true;
    const roofSolar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.25, 5.2), solarMat); roofSolar.position.set(0, 3.72, 0);
    fac.add(hall1, roofSolar);
    // Twin cooling towers + storage silos
    [-3.2, -0.4].forEach(sx => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 7.6, 12), mats.titanium);
      stack.position.set(sx, 3.8, -5.2);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.55, 12), mats.coral);
      band.position.set(sx, 6.8, -5.2);
      fac.add(stack, band);
    });
    [3.2, 5.4].forEach(tx => {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.4, 14), mats.titanium);
      silo.position.set(tx, 2.2, -4.6);
      fac.add(silo);
    });
    g.add(fac);

    // 4. Adorable Bubble Tea Shop (`网红珍珠奶茶店`) right beside the Burger Restaurant (`food`)!
    const boba = new THREE.Group();
    boba.position.set(48.5, 1.0, 14.2);
    const shop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 3.4), new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.45 }));
    shop.position.y = 1.4; shop.castShadow = true;
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.35, 1.2), new THREE.MeshStandardMaterial({ color: 0xff8ab8, roughness: 0.5 }));
    awning.position.set(0, 2.35, 1.9); awning.rotation.x = 0.25;
    // Giant rooftop 3D bubble tea cup sign!
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.68, 2.3, 16), new THREE.MeshStandardMaterial({ color: 0xf4cfa0, emissive: 0x805a28, emissiveIntensity: 0.25, roughness: 0.25 }));
    cup.position.y = 3.95;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.25, 16), new THREE.MeshStandardMaterial({ color: 0xff7fb0, roughness: 0.3 }));
    lid.position.y = 5.15;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.9, 8), new THREE.MeshStandardMaterial({ color: 0xff5a8a, roughness: 0.35 }));
    straw.position.set(0.25, 5.85, 0); straw.rotation.z = -0.18;
    boba.add(shop, awning, cup, lid, straw);
    g.add(boba);
  },

  buildPortAndLighthouse(builder, g) {
    const mats = builder.mats;
    // Container port bay at SW corner of the modern island
    const portDeck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.36, 12), new THREE.MeshStandardMaterial({ color: 0x5c6675, roughness: 0.7 }));
    portDeck.position.set(36, 0.85, 34); // Top at y = 1.03
    portDeck.receiveShadow = true;
    g.add(portDeck);

    // Stacked colorful shipping containers
    const cColors = [0xd94848, 0x2a78c4, 0x2ea06a, 0xe89b32, 0x6c5ce7];
    for (let row = 0; row < 4; row++) {
      for (let tier = 0; tier < (row % 2 === 0 ? 3 : 2); tier++) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.2), new THREE.MeshStandardMaterial({ color: cColors[(row + tier) % cColors.length], roughness: 0.5 }));
        box.position.set(32 + row * 3.4, 1.58 + tier * 0.88, 31.8);
        box.castShadow = true;
        g.add(box);
      }
    }

    // Twin orange/white gantry cranes overlooking the harbour water
    const craneOrange = new THREE.MeshStandardMaterial({ color: 0xf26430, roughness: 0.4 });
    [31, 41].forEach(cx => {
      const crane = new THREE.Group();
      crane.position.set(cx, 1.15, 37.5);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.6, 0.45), craneOrange); legL.position.set(-1.1, 3.8, 0);
      const legR = legL.clone(); legR.position.x = 1.1;
      const boom = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 10.5), craneOrange); boom.position.set(0, 7.2, 2.5);
      crane.add(legL, legR, boom);
      g.add(crane);
    });

    // Classic red-and-white Cape Lighthouse on the SW rocky tip (23, 36)
    const lh = new THREE.Group();
    lh.position.set(23, 1.0, 36);
    const whiteM = new THREE.MeshStandardMaterial({ color: 0xf8f9fc, roughness: 0.4 });
    const redM = new THREE.MeshStandardMaterial({ color: 0xe03a3e, roughness: 0.45 });
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(1.15 - i * 0.12, 1.32 - i * 0.12, 2.1, 14), i % 2 === 0 ? whiteM : redM);
      s.position.y = 1.05 + i * 2.1; s.castShadow = true;
      lh.add(s);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), mats.goldGlow);
    lamp.position.y = 11.2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 12), redM);
    cap.position.y = 12.2;
    lh.add(lamp, cap);
    // Sweeping lighthouse beam
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(3.8, 22, 14, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2; beam.position.set(-11, 11.2, 0);
    const pivot = new THREE.Group(); pivot.add(beam);
    lh.add(pivot);
    builder.beamMat = beamMat;
    builder.rotators.push({ obj: pivot, axis: 'y', speed: 0.55 });
    g.add(lh);
  },

  buildHighSpeedStation(builder, g) {
    // Sleek curved-glass high-speed rail station at (62, 20)
    const st = new THREE.Group();
    st.position.set(62, 1.0, 20);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.9, 5.8), builder.mats.titanium); plat.position.y = 0.45;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 12.0, 18, 1, false, 0, Math.PI), builder.mats.glassClear);
    roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2;
    roof.scale.set(1, 0.85, 1);
    roof.position.y = 0.9;
    st.add(plat, roof);
    builder.addGlowSprite(st, builder.tex.glowCyan, 6.2, 0, 3.2, 0, 0.35);
    g.add(st);
  },

  buildEnterableLandmarks(builder, g) {
    const mats = builder.mats;

    // 1. 星晶大厦 (`crystal`, CBD Core) at (44, -10)
    const cry = new THREE.Group();
    cry.position.set(44, 1.0, -10);
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 1.4, 8), mats.titanium); cBase.position.y = 0.7;
    const cTower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 17.5, 6), mats.glassSapphire); cTower.position.y = 10.0; cTower.castShadow = true;
    const cTop = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), mats.cyanGlow); cTop.scale.set(1, 1.9, 1); cTop.position.y = 20.6;
    cry.add(cBase, cTower, cTop);
    builder.rotators.push({ obj: cTop, axis: 'y', speed: 0.65 });
    builder.addGlowSprite(cry, builder.tex.glowCyan, 9.5, 0, 20.6, 0, 0.65);
    builder.tagInteractable(cry, { type: 'landmark', place: 'crystal', interior: 'crystal' });
    g.add(cry);

    // 2. 星光商场 (`mall`) at (42, 6)
    const mall = new THREE.Group();
    mall.position.set(42, 1.0, 6);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.8, 7.2), mats.titanium); mBody.position.y = 2.4; mBody.castShadow = true;
    const mGlass = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 7.4), mats.towerRose); mGlass.position.y = 2.5;
    const mDome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.glassClear); mDome.position.y = 4.8;
    const mSign = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 8, 32), mats.roseGlow); mSign.rotation.x = Math.PI / 2; mSign.position.y = 5.0;
    mall.add(mBody, mGlass, mDome, mSign);
    builder.tagInteractable(mall, { type: 'landmark', place: 'mall', interior: 'mall' });
    g.add(mall);

    // 3. 星海美术馆 / 现代博物馆 (`gallery`) at (32, 18)
    const gal = new THREE.Group();
    gal.position.set(32, 1.0, 18);
    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.4, 1.0, 24), mats.titanium); gBase.position.y = 0.5;
    const gShell = new THREE.Mesh(new THREE.SphereGeometry(4.3, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mats.titanium); gShell.scale.set(1.22, 0.85, 0.92); gShell.position.y = 1.0; gShell.castShadow = true;
    const gRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 32), mats.cyanGlow); gRing.rotation.x = Math.PI / 2; gRing.scale.set(1.2, 0.9, 1); gRing.position.y = 1.25;
    gal.add(gBase, gShell, gRing);
    builder.tagInteractable(gal, { type: 'landmark', place: 'gallery', interior: 'gallery' });
    g.add(gal);

    // 4. 汉堡餐厅 (`food`) at (54, 14)
    const food = new THREE.Group();
    food.position.set(54, 1.0, 14);
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xffe4b8, roughness: 0.48 })); fBody.position.y = 1.6; fBody.castShadow = true;
    const fRoof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.65, 5.0), mats.coral); fRoof.position.y = 3.45;
    // Giant rooftop stylized burger icon
    const bunB = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0xe69c49, roughness: 0.6 })); bunB.position.y = 4.05;
    const patty = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.35, 16), new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.8 })); patty.position.y = 4.45;
    const bunT = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2ad55, roughness: 0.55 })); bunT.position.y = 4.6;
    food.add(fBody, fRoof, bunB, patty, bunT);
    builder.tagInteractable(food, { type: 'landmark', place: 'food', interior: 'food' });
    g.add(food);

    // 5. 樱花学校 (`school`) at (74, 4)
    const sch = new THREE.Group();
    sch.position.set(74, 1.0, 4);
    const sHall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf4f6fb, roughness: 0.5 })); sHall.position.y = 2.1; sHall.castShadow = true;
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.5, 4.8), new THREE.MeshStandardMaterial({ color: 0x3b6ca8, roughness: 0.45 })); sRoof.position.y = 4.45;
    const track = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.65, 6, 28), new THREE.MeshStandardMaterial({ color: 0xd96852, roughness: 0.8 })); track.rotation.x = Math.PI / 2; track.scale.set(1.25, 0.72, 1); track.position.set(0, 0.08, 5.2);
    const field = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshStandardMaterial({ color: 0x4db86e, roughness: 0.85 })); field.rotation.x = -Math.PI / 2; field.scale.set(1.22, 0.68, 1); field.position.set(0, 0.1, 5.2);
    sch.add(sHall, sRoof, track, field);
    // Blossom trees framing the schoolyard
    const sakura = new THREE.MeshStandardMaterial({ color: 0xffb8db, emissive: 0x7c2650, emissiveIntensity: 0.25, roughness: 0.6 });
    [[-4.8, 3.6], [4.8, 3.6], [-4.8, -2.5], [4.8, -2.5]].forEach(([sx, sz]) => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0x735248 })); tr.position.set(sx, 0.75, sz);
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), sakura); puff.position.set(sx, 2.2, sz);
      sch.add(tr, puff);
    });
    builder.tagInteractable(sch, { type: 'landmark', place: 'school', interior: 'school' });
    g.add(sch);

    // 6. Victoria Peak Lookout Pavilion (`凌霄观海台`, replacing old blue science dome now moved to Turing Tavern islet!)
    const peakPav = new THREE.Group();
    peakPav.position.set(86, 14.0, 30);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.5, 1.2, 24), mats.titanium); pBase.position.y = 0.6;
    const pCol = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 2.6, 16), mats.glassClear); pCol.position.y = 2.4;
    const pCrescent = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 3.6, 1.35, 24), mats.titanium); pCrescent.scale.set(1.25, 1, 0.78); pCrescent.position.y = 4.2; pCrescent.castShadow = true;
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.14, 8, 36), mats.goldGlow); pRim.rotation.x = Math.PI / 2; pRim.scale.set(1.22, 0.76, 1); pRim.position.y = 4.9;
    peakPav.add(pBase, pCol, pCrescent, pRim);
    g.add(peakPav);
  },

  buildIslandFoliage(builder, g) {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c38, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b965d, roughness: 0.75 });
    const spots = [
      [76, 18, 1.1], [72, 26, 1.0], [82, 22, 1.15], [96, 20, 1.1], [100, 26, 1.0],
      [78, 36, 1.2], [92, 39, 1.15], [64, 30, 0.95], [56, 30, 0.9], [78, -12, 1.0],
      [82, -28, 1.05], [106, -12, 1.0], [108, -2, 0.95]
    ];
    spots.forEach(([x, z, s]) => {
      const t = new THREE.Group();
      t.position.set(x, 1.0, z);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 1.3 * s, 6), trunkMat); tr.position.y = 0.65 * s;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.15 * s, 10, 8), leafMat); crown.position.y = 2.0 * s; crown.castShadow = true;
      t.add(tr, crown);
      g.add(t);
    });
  }
};

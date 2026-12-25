'use strict';

// Right 2/3 Main Modern Island (`硅基群岛`) — V10.0 Colossal Hong Kong Island Scale (x: -42..+196, z: -116..+114)!
// Generous breathing room between every zone:
// West Harbourfront (London Eye, Big Ben, Museum, Container Port, Cape Lighthouse, Sandy Cove)
// Central Metropolis (CBD + 7-city World Landmarks, Star Crystal, Mall, Burger + Boba, High-Speed Rail Loop)
// North-East (Grand Disney + Universal Theme Park)
// East (Sakura School, Pastel Sea-View High-Rise Residential, Solar Factory, Bellport Pier)
// South-East (Lush Victoria Peak Mountain Range + Peak Tram + Crescent Lookout Pavilion)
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
    // Huge organically curved landmass spanning nearly the full right 2/3 of the canvas!
    const shape = new THREE.Shape();
    shape.moveTo(-42, -24);
    shape.bezierCurveTo(-40, -76, 4, -108, 66, -112);
    shape.bezierCurveTo(132, -116, 186, -86, 194, -36);
    shape.bezierCurveTo(202, 18, 196, 72, 166, 98);
    shape.bezierCurveTo(132, 122, 62, 114, 4, 102);
    shape.bezierCurveTo(-34, 92, -44, 48, -42, 8);
    shape.closePath();

    const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 1.2, bevelSegments: 3 });
    baseGeo.rotateX(-Math.PI / 2);
    const base = new THREE.Mesh(baseGeo, mats.seawall);
    base.position.y = -2.05; base.receiveShadow = true; g.add(base);

    const topGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
    topGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(topGeo, builder.art.turf);
    top.position.y = 0.52; top.receiveShadow = true; g.add(top);

    // Warm cobblestone plazas anchoring the sunlit town square, mall & dining street
    builder.art.path(g, 18, 2, 34, 22, 0, 1.024);
    builder.art.path(g, 48, 20, 44, 18, 0, 1.022);
    // Expansive sleek curved CBD plaza deck (soft slate-blue so white/limestone landmarks pop cleanly!)
    const cbdDeck = new THREE.Mesh(new THREE.CylinderGeometry(44, 46, 0.22, 36), new THREE.MeshStandardMaterial({ color: 0xbcd0e4, roughness: 0.72 }));
    cbdDeck.scale.set(1.28, 1, 0.82); cbdDeck.position.set(52, 0.96, -34); cbdDeck.receiveShadow = true; g.add(cbdDeck);

    // Southern sunlit sandy beach bay (cleanly above turf at y = 1.00 — zero Z-fighting!)
    const beach = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 0.26, 28), mats.sand);
    beach.scale.set(1.45, 1, 0.52); beach.position.set(36, 0.98, 92); g.add(beach);

    // West Ferry pier facing Peninsula across narrow strait at (-41, 24)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.9, 4.6), mats.titanium);
    pier.position.set(-39, 0.4, 24); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
    const pierGlow = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.14, 0.25), mats.cyanGlow);
    pierGlow.position.set(-39, 0.86, 26.2); g.add(pierGlow);

    // East Bellport scenic coastal pier at (184, -4)
    const epier = new THREE.Mesh(new THREE.BoxGeometry(12, 0.8, 4.2), builder.art.wood);
    epier.position.set(192, 0.5, -4); epier.receiveShadow = true; g.add(epier);
  },

  buildVictoriaPeak(builder, g) {
    // Sweeping grand Hong Kong Victoria Peak green mountain range across the SE quadrant!
    const peakDark = new THREE.MeshStandardMaterial({ color: 0x2f7553, roughness: 0.86, flatShading: true });
    const peakLight = new THREE.MeshStandardMaterial({ color: 0x45996a, roughness: 0.8, flatShading: true });

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(30, 44, 7.6, 18), peakDark);
    tier1.scale.set(1.3, 1, 0.84); tier1.position.set(128, 4.2, 72); tier1.receiveShadow = true; tier1.castShadow = true;
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(20, 31, 6.8, 18), peakLight);
    tier2.scale.set(1.2, 1, 0.82); tier2.position.set(128, 10.6, 72); tier2.receiveShadow = true;
    const summitDeck = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 14.5, 3.0, 24), builder.mats.titanium);
    summitDeck.position.set(128, 15.2, 72); summitDeck.receiveShadow = true;
    g.add(tier1, tier2, summitDeck);

    // Overlapping forested green mountain shoulders
    [[102, 70, 20, 20, peakDark], [152, 60, 20, 18, peakLight], [126, 88, 22, 17, peakDark],
     [162, 76, 18, 22, peakDark], [96, 82, 16, 16, peakLight], [146, 84, 18, 19, peakLight]].forEach(([mx, mz, r, h, mat]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat);
      m.position.set(mx, h * 0.45, mz); m.castShadow = true; g.add(m);
    });

    // Inclined golden Peak Tram rail
    const tramTrack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 30), builder.mats.gold);
    tramTrack.position.set(106, 8.6, 62); tramTrack.rotation.y = Math.PI / 2 - 0.3; tramTrack.rotation.z = 0.48; g.add(tramTrack);

    // Cliffside waterfall cascading toward south cove
    const fall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 12, 0.4), new THREE.MeshBasicMaterial({ color: 0x7ef6ff, transparent: true, opacity: 0.68 }));
    fall.position.set(142, 6.2, 92); fall.rotation.x = 0.3; g.add(fall);

    // Hong Kong Peak Tower–style crescent lookout pavilion (`凌霄观海台`)
    const peakPav = new THREE.Group(); peakPav.position.set(128, 16.7, 72); peakPav.scale.setScalar(1.22);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.5, 1.2, 24), builder.mats.titanium); pBase.position.y = 0.6;
    const pCol = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 2.6, 16), builder.mats.glassClear); pCol.position.y = 2.4;
    const pCrescent = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 3.6, 1.35, 24), builder.mats.titanium);
    pCrescent.scale.set(1.25, 1, 0.78); pCrescent.position.y = 4.2; pCrescent.castShadow = true;
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.14, 8, 36), builder.mats.goldGlow);
    pRim.rotation.x = Math.PI / 2; pRim.scale.set(1.22, 0.76, 1); pRim.position.y = 4.9;
    peakPav.add(pBase, pCol, pCrescent, pRim); g.add(peakPav);
  },

  buildWorldLandmarks(builder, g) {
    const mats = builder.mats;

    // 1. 上海 · 东方明珠塔 at (-2, -30)
    const pearl = new THREE.Group(); pearl.position.set(-2, 1.0, -30); pearl.scale.setScalar(1.22);
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff6b9e, emissive: 0x801842, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.55 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 11.5, 8), mats.titanium);
      leg.position.set(Math.cos(a) * 1.6, 4.8, Math.sin(a) * 1.6); leg.rotation.z = Math.cos(a) * 0.26; leg.rotation.x = -Math.sin(a) * 0.26; pearl.add(leg);
    }
    const coreCol = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 18.5, 12), mats.titanium); coreCol.position.y = 9.25;
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 14), pinkMat); s1.position.y = 7.4;
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.55, 18, 14), pinkMat); s2.position.y = 14.2;
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), mats.cyanGlow); s3.position.y = 18.8;
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 6.2, 8), mats.titanium); needle.position.y = 22.0;
    pearl.add(coreCol, s1, s2, s3, needle); builder.addGlowSprite(pearl, builder.tex.glowRose, 7.2, 0, 14.2, 0, 0.5); g.add(pearl);

    // 2. 东京 · 东京塔 at (8, -68)
    const tk = new THREE.Group(); tk.position.set(8, 1.0, -68); tk.scale.setScalar(1.28);
    const tkRed = new THREE.MeshStandardMaterial({ color: 0xe6392e, roughness: 0.42, emissive: 0x5c110d, emissiveIntensity: 0.3 });
    const tkWhite = new THREE.MeshStandardMaterial({ color: 0xf7f8fc, roughness: 0.4 });
    const tkB1 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.8, 7.5, 4), tkRed); tkB1.position.y = 3.75; tkB1.rotation.y = Math.PI / 4;
    const tkDeck1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), tkWhite); tkDeck1.position.y = 7.8;
    const tkB2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.85, 7.8, 4), tkRed); tkB2.position.y = 12.1; tkB2.rotation.y = Math.PI / 4;
    const tkDeck2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 1.9), tkWhite); tkDeck2.position.y = 16.2;
    const tkSpire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 6.2, 4), tkRed); tkSpire.position.y = 19.6; tkSpire.rotation.y = Math.PI / 4;
    tk.add(tkB1, tkDeck1, tkB2, tkDeck2, tkSpire); builder.addGlowSprite(tk, builder.tex.glowGold, 4.8, 0, 22.8, 0, 0.42); g.add(tk);

    // 3. 上海 · 上海中心大厦 at (30, -56)
    const shTower = new THREE.Group(); shTower.position.set(30, 1.0, -56); shTower.scale.setScalar(1.28);
    for (let i = 0; i < 6; i++) {
      const s = 1 - i * 0.085;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * s, 2.35 * s, 4.8, 12), mats.towerAzure);
      seg.position.y = 2.4 + i * 4.55; seg.rotation.y = i * 0.28; seg.castShadow = true; shTower.add(seg);
    }
    const shCrown = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.14, 8, 24), mats.cyanGlow); shCrown.rotation.x = Math.PI / 2; shCrown.position.y = 29.8;
    shTower.add(shCrown); g.add(shTower);

    // 4. 香港 · IFC at (34, -22)
    const ifc = new THREE.Group(); ifc.position.set(34, 1.0, -22); ifc.scale.setScalar(1.22);
    const ifcBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 15.5, 4.2), mats.towerAzure); ifcBase.position.y = 7.75; ifcBase.castShadow = true;
    const ifcMid = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.8, 3.6), mats.towerTeal); ifcMid.position.y = 18.4;
    const ifcCrown = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 2.5, 8), mats.titanium); ifcCrown.position.y = 22.4;
    ifc.add(ifcBase, ifcMid, ifcCrown); g.add(ifc);

    // 5. 香港 · 中银大厦 at (62, -40)
    const boc = new THREE.Group(); boc.position.set(62, 1.0, -40); boc.scale.setScalar(1.26);
    const addTri = (h, ox, oz) => { const pr = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, h, 3), mats.glassSapphire); pr.position.set(ox, h / 2, oz); pr.castShadow = true; boc.add(pr); };
    addTri(14, -1.0, 0.6); addTri(19, 1.0, 0.6); addTri(24.5, 0, -0.9);
    const mastL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 6.2, 6), mats.cyanGlow); mastL.position.set(-0.5, 27.6, -0.9);
    const mastR = mastL.clone(); mastR.position.x = 0.5; boc.add(mastL, mastR); g.add(boc);

    // 6. 吉隆坡 · 双子塔 at (78, -68)
    const petronas = new THREE.Group(); petronas.position.set(78, 1.0, -68); petronas.scale.setScalar(1.28);
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd8eef7, roughness: 0.16, metalness: 0.72, emissive: 0x1e4c6b, emissiveIntensity: 0.3 });
    [-3.1, 3.1].forEach(tx => {
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 15, 8), silverMat); b1.position.set(tx, 7.5, 0); b1.castShadow = true;
      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.65, 5.2, 8), silverMat); b2.position.set(tx, 17.5, 0);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.65, 4.5, 8), mats.cyanGlow); sp.position.set(tx, 22.3, 0);
      petronas.add(b1, b2, sp);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, 1.15), mats.titanium); bridge.position.y = 10.6; petronas.add(bridge); g.add(petronas);

    // 7. 纽约 · 帝国大厦 at (94, -46)
    const esb = new THREE.Group(); esb.position.set(94, 1.0, -46); esb.scale.setScalar(1.26);
    const stone = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.55, metalness: 0.15 });
    const esb1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 4.2), stone); esb1.position.y = 2.6;
    const esb2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 13.5, 3.4), mats.towerGold); esb2.position.y = 11.8; esb2.castShadow = true;
    const esb3 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4.2, 2.3), stone); esb3.position.y = 20.6;
    const esb4 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 5.4, 12), mats.gold); esb4.position.y = 25.4;
    const esbTip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 3.2, 6), mats.cyanGlow); esbTip.position.y = 29.6;
    esb.add(esb1, esb2, esb3, esb4, esbTip); g.add(esb);

    // 8. 伦敦 · 大本钟 at (-28, -4)
    const bben = new THREE.Group(); bben.position.set(-28, 1.0, -4); bben.scale.setScalar(1.2);
    const goldStone = builder.art.ashlar;
    const bbShaft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 11.2, 2.4), goldStone); bbShaft.position.y = 5.6; bbShaft.castShadow = true;
    const bbClock = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.75, 2.75), goldStone); bbClock.position.y = 11.6;
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xfff1bf });
    [[0, 1.4], [0, -1.4]].forEach(([, fz]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.92, 16), faceMat); d.position.set(0, 11.6, fz); if (fz < 0) d.rotation.y = Math.PI; bben.add(d); });
    const bbRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.4, 4), new THREE.MeshStandardMaterial({ color: 0x2f4354, roughness: 0.5 })); bbRoof.position.y = 15.1; bbRoof.rotation.y = Math.PI / 4;
    bben.add(bbShaft, bbClock, bbRoof); g.add(bben);

    // 9. 伦敦 · 伦敦眼摩天轮 at (-32, 16)
    const eye = new THREE.Group(); eye.position.set(-32, 1.0, 16); eye.rotation.y = Math.PI * 0.42; eye.scale.setScalar(1.22);
    const wheel = new THREE.Group(); wheel.position.y = 8.4;
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.24, 10, 48), mats.cyanGlow));
    const podColors = [0xff6b9e, 0x62f4ff, 0xffe28a, 0x7ef7c0];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12.8, 6), mats.titanium); spoke.rotation.z = a; wheel.add(spoke);
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: podColors[i % 4] }));
      pod.position.set(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 0); wheel.add(pod);
    }
    const standL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 9.8, 8), mats.titanium); standL.position.set(-2.2, 4.4, 0.5); standL.rotation.z = -0.28;
    const standR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 9.8, 8), mats.titanium); standR.position.set(2.2, 4.4, 0.5); standR.rotation.z = 0.28;
    eye.add(wheel, standL, standR); builder.rotators.push({ obj: wheel, axis: 'z', speed: 0.22 }); g.add(eye);

    // 10. 巴黎 · 埃菲尔铁塔 at (104, -28)
    const eiffel = new THREE.Group(); eiffel.position.set(104, 1.0, -28); eiffel.scale.setScalar(1.25);
    const bronze = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.35, metalness: 0.65, emissive: 0x5c3c16, emissiveIntensity: 0.25 });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 7.6, 4), bronze);
      leg.position.set(Math.cos(a) * 2.2, 3.6, Math.sin(a) * 2.2); leg.rotation.z = Math.cos(a) * 0.28; leg.rotation.x = -Math.sin(a) * 0.28; eiffel.add(leg);
    }
    const ef1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 3.8), bronze); ef1.position.y = 7.0;
    const efMid = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 2.0, 7.2, 4), bronze); efMid.position.y = 10.8; efMid.rotation.y = Math.PI / 4;
    const ef2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 2.0), bronze); ef2.position.y = 14.5;
    const efTop = new THREE.Mesh(new THREE.ConeGeometry(0.95, 8.8, 4), bronze); efTop.position.y = 19.2; efTop.rotation.y = Math.PI / 4;
    eiffel.add(ef1, efMid, ef2, efTop); builder.addGlowSprite(eiffel, builder.tex.glowGold, 5.2, 0, 23.6, 0, 0.45); g.add(eiffel);

    // 11. 巴黎 · 凯旋门 at (78, -6)
    const arc = new THREE.Group(); arc.position.set(78, 1.0, -6); arc.scale.setScalar(1.22);
    const arcMat = new THREE.MeshStandardMaterial({ color: 0xdecbb0, roughness: 0.62 });
    const lPier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 2.8), arcMat); lPier.position.set(-2.0, 2.6, 0);
    const rPier = lPier.clone(); rPier.position.x = 2.0;
    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.1, 3.1), arcMat); topLintel.position.y = 5.4;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 3.4), arcMat); cornice.position.y = 6.55;
    arc.add(lPier, rPier, topLintel, cornice); g.add(arc);
  },

  buildThemePark(builder, g) {
    // Grand NE Theme Park: Disney Fairytale Castle + Universal Globe + Carousel + Coaster loops!
    const park = new THREE.Group(); park.position.set(144, 1.0, -54); park.scale.setScalar(1.42);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(18, 19, 0.25, 36), new THREE.MeshStandardMaterial({ color: 0xf4dfee, roughness: 0.68 }));
    plaza.position.y = 0.1; park.add(plaza);

    const castle = new THREE.Group(); castle.position.set(4, 0.2, -4);
    const cWall = new THREE.MeshStandardMaterial({ color: 0xf7f5fc, roughness: 0.45 });
    const cBlue = new THREE.MeshStandardMaterial({ color: 0x2d68d8, roughness: 0.28, metalness: 0.45, emissive: 0x0e2a6b, emissiveIntensity: 0.25 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 5.6), cWall); base.position.y = 2.1; base.castShadow = true; castle.add(base);
    const addT = (tx, tz, r, h, rh) => {
      const cy = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 10), cWall); cy.position.set(tx, h / 2, tz);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(r * 1.38, rh, 10), cBlue); rf.position.set(tx, h + rh / 2, tz);
      const fn = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), builder.mats.gold); fn.position.set(tx, h + rh + 0.15, tz);
      castle.add(cy, rf, fn);
    };
    addT(0, 0, 1.2, 8.6, 4.6); addT(-3.2, 2.2, 0.85, 5.6, 3.0); addT(3.2, 2.2, 0.85, 5.6, 3.0); addT(-3.0, -2.2, 0.78, 6.2, 3.2); addT(3.0, -2.2, 0.78, 6.2, 3.2);
    builder.addGlowSprite(castle, builder.tex.glowRose, 6.5, 0, 13.0, 0, 0.42); park.add(castle);

    const univ = new THREE.Group(); univ.position.set(-8.5, 0.2, 6.5);
    const uPed = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 1.6, 16), builder.mats.titanium); uPed.position.y = 0.8;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(2.3, 20, 16), new THREE.MeshStandardMaterial({ color: 0x2688eb, emissive: 0x0e4696, emissiveIntensity: 0.4, roughness: 0.25 })); globe.position.y = 4.2;
    const banner = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.28, 6, 36), builder.mats.gold); banner.position.y = 4.2; banner.rotation.set(0.35, 0, -0.2);
    univ.add(uPed, globe, banner); builder.rotators.push({ obj: banner, axis: 'y', speed: 0.75 }); park.add(univ);

    const caro = new THREE.Group(); caro.position.set(-1.5, 0.2, 8.2);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.5, 12), builder.mats.gold); cb.position.y = 0.25;
    const cr = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.7, 12), new THREE.MeshStandardMaterial({ color: 0xff7eb3, roughness: 0.4 })); cr.position.y = 2.8;
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.4, 8), builder.mats.titanium); cp.position.y = 1.4;
    caro.add(cb, cr, cp); builder.rotators.push({ obj: caro, axis: 'y', speed: 0.6 }); park.add(caro);

    const archMat = new THREE.MeshBasicMaterial({ color: 0x62f4ff });
    [[-10, -7, 0], [-4, -11, 0.6], [8, 8, -0.4]].forEach(([cx, cz, ry]) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.16, 8, 24, Math.PI), archMat); loop.position.set(cx, 0.3, cz); loop.rotation.y = ry; park.add(loop);
    });
    g.add(park);
  },

  buildUrbanDistricts(builder, g) {
    const mats = builder.mats;

    // 1. Expansive CBD glass skyscrapers
    const cbdTowers = [
      [14, -44, 5.2, 17, mats.towerTeal], [42, -52, 4.8, 22, mats.towerAzure],
      [74, -28, 4.8, 17, mats.towerRose], [56, -18, 4.4, 15, mats.towerGold],
      [78, -48, 4.6, 20, mats.towerAzure], [20, -24, 4.4, 14, mats.towerRose],
      [48, -68, 4.5, 19, mats.towerTeal], [8, -50, 4.2, 13, mats.towerGold]
    ];
    cbdTowers.forEach(([x, z, w, h, m]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); b.position.set(x, 1.0 + h / 2, z); b.castShadow = true; b.receiveShadow = true; g.add(b);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.32, w + 0.3), mats.cyanGlow); cap.position.set(x, 1.0 + h + 0.14, z); g.add(cap);
    });

    // 2. Spacious Hong Kong–style pastel high-rise residential district (12 towers!)
    const resColors = [0xf2e4d0, 0xd8f0e4, 0xf7d8d0, 0xd9e8f7, 0xede8dc];
    const resCoords = [
      [132, -8, 15], [142, -6, 18], [152, -10, 16], [162, -4, 14],
      [134, 6, 13], [144, 8, 17], [154, 6, 15], [164, 10, 16],
      [138, 20, 14], [148, 22, 16], [158, 20, 12], [170, 2, 15]
    ];
    resCoords.forEach(([x, z, h], idx) => {
      const rm = new THREE.MeshStandardMaterial({ color: resColors[idx % resColors.length], roughness: 0.58 });
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, h, 3.4), rm); tower.position.set(x, 1.0 + h / 2, z); tower.castShadow = true; g.add(tower);
      for (let by = 2.8; by < h; by += 2.4) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.28, 3.55), new THREE.MeshStandardMaterial({ color: 0x5c738f, roughness: 0.5 })); st.position.set(x, 1.0 + by, z); g.add(st);
      }
    });

    // 3. Modern Clean-Tech Solar Factory Park (east bay)
    const fac = new THREE.Group(); fac.position.set(166, 1.0, 34); fac.scale.setScalar(1.3);
    const hallMat = new THREE.MeshStandardMaterial({ color: 0xc8d4e0, roughness: 0.45, metalness: 0.35 });
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4f8c, roughness: 0.2, metalness: 0.65 });
    const hall1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 6.2), hallMat); hall1.position.set(0, 1.8, 0); hall1.castShadow = true;
    const roofSolar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.25, 5.2), solarMat); roofSolar.position.set(0, 3.72, 0); fac.add(hall1, roofSolar);
    [-3.2, -0.4].forEach(sx => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 7.6, 12), mats.titanium); stack.position.set(sx, 3.8, -5.2);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.55, 12), mats.coral); band.position.set(sx, 6.8, -5.2); fac.add(stack, band);
    });
    [3.2, 5.4].forEach(tx => { const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.4, 14), mats.titanium); silo.position.set(tx, 2.2, -4.6); fac.add(silo); });
    g.add(fac);

    // 4. Adorable Bubble Tea Shop right beside Burger Restaurant!
    const boba = new THREE.Group(); boba.position.set(54, 1.0, 25); boba.scale.setScalar(1.18);
    const shop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 3.4), new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.45 })); shop.position.y = 1.4; shop.castShadow = true;
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.35, 1.2), new THREE.MeshStandardMaterial({ color: 0xff8ab8, roughness: 0.5 })); awning.position.set(0, 2.35, 1.9); awning.rotation.x = 0.25;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.68, 2.3, 16), new THREE.MeshStandardMaterial({ color: 0xf4cfa0, emissive: 0x805a28, emissiveIntensity: 0.25, roughness: 0.25 })); cup.position.y = 3.95;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.25, 16), new THREE.MeshStandardMaterial({ color: 0xff7fb0, roughness: 0.3 })); lid.position.y = 5.15;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.9, 8), new THREE.MeshStandardMaterial({ color: 0xff5a8a, roughness: 0.35 })); straw.position.set(0.25, 5.85, 0); straw.rotation.z = -0.18;
    boba.add(shop, awning, cup, lid, straw); g.add(boba);
  },

  buildPortAndLighthouse(builder, g) {
    const mats = builder.mats;
    // Large deep-water container port bay along SW coast of Silicon Island!
    const portDeck = new THREE.Mesh(new THREE.BoxGeometry(38, 0.38, 18), new THREE.MeshStandardMaterial({ color: 0x5c6675, roughness: 0.7 }));
    portDeck.position.set(6, 0.85, 62); portDeck.receiveShadow = true; g.add(portDeck);

    const cColors = [0xd94848, 0x2a78c4, 0x2ea06a, 0xe89b32, 0x6c5ce7];
    for (let row = 0; row < 6; row++) {
      for (let tier = 0; tier < (row % 2 === 0 ? 3 : 2); tier++) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.5), new THREE.MeshStandardMaterial({ color: cColors[(row + tier) % cColors.length], roughness: 0.5 }));
        box.position.set(-6 + row * 4.5, 1.65 + tier * 1.05, 59); box.castShadow = true; g.add(box);
      }
    }
    const craneOrange = new THREE.MeshStandardMaterial({ color: 0xf26430, roughness: 0.4 });
    [-4, 8, 20].forEach(cx => {
      const crane = new THREE.Group(); crane.position.set(cx, 1.15, 67);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 9.2, 0.55), craneOrange); legL.position.set(-1.3, 4.6, 0);
      const legR = legL.clone(); legR.position.x = 1.3;
      const boom = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 12.5), craneOrange); boom.position.set(0, 8.8, 3.2);
      crane.add(legL, legR, boom); g.add(crane);
    });

    // Classic red-and-white Cape Lighthouse on the SW tip (-30, 62)
    const lh = new THREE.Group(); lh.position.set(-30, 1.0, 62); lh.scale.setScalar(1.25);
    const whiteM = new THREE.MeshStandardMaterial({ color: 0xf8f9fc, roughness: 0.4 });
    const redM = new THREE.MeshStandardMaterial({ color: 0xe03a3e, roughness: 0.45 });
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(1.15 - i * 0.12, 1.32 - i * 0.12, 2.1, 14), i % 2 === 0 ? whiteM : redM);
      s.position.y = 1.05 + i * 2.1; s.castShadow = true; lh.add(s);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), mats.goldGlow); lamp.position.y = 11.2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 12), redM); cap.position.y = 12.2;
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 28, 14, 1, true), beamMat); beam.rotation.z = Math.PI / 2; beam.position.set(-14, 11.2, 0);
    const pivot = new THREE.Group(); pivot.add(beam); lh.add(lamp, cap, pivot);
    builder.beamMat = beamMat; builder.rotators.push({ obj: pivot, axis: 'y', speed: 0.55 }); g.add(lh);
  },

  buildHighSpeedStation(builder, g) {
    const st = new THREE.Group(); st.position.set(86, 1.0, 32); st.scale.setScalar(1.25);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.9, 5.8), builder.mats.titanium); plat.position.y = 0.45;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 12.0, 18, 1, false, 0, Math.PI), builder.mats.glassClear);
    roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 0.85, 1); roof.position.y = 0.9;
    st.add(plat, roof); builder.addGlowSprite(st, builder.tex.glowCyan, 6.2, 0, 3.2, 0, 0.35); g.add(st);
  },

  buildEnterableLandmarks(builder, g) {
    const mats = builder.mats;

    // 1. 星晶大厦 (`crystal`) at (46, -12)
    const cry = new THREE.Group(); cry.position.set(46, 1.0, -12); cry.scale.setScalar(1.18);
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 1.4, 8), mats.titanium); cBase.position.y = 0.7;
    const cTower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 17.5, 6), mats.glassSapphire); cTower.position.y = 10.0; cTower.castShadow = true;
    const cTop = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), mats.cyanGlow); cTop.scale.set(1, 1.9, 1); cTop.position.y = 20.6;
    cry.add(cBase, cTower, cTop); builder.rotators.push({ obj: cTop, axis: 'y', speed: 0.65 });
    builder.addGlowSprite(cry, builder.tex.glowCyan, 10, 0, 20.6, 0, 0.62);
    builder.tagInteractable(cry, { type: 'landmark', place: 'crystal', interior: 'crystal' }); g.add(cry);

    // 2. 星光商场 (`mall`) at (38, 16)
    const mall = new THREE.Group(); mall.position.set(38, 1.0, 16); mall.scale.setScalar(1.16);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.8, 7.2), mats.titanium); mBody.position.y = 2.4; mBody.castShadow = true;
    const mGlass = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 7.4), mats.towerRose); mGlass.position.y = 2.5;
    const mDome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.glassClear); mDome.position.y = 4.8;
    const mSign = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 8, 32), mats.roseGlow); mSign.rotation.x = Math.PI / 2; mSign.position.y = 5.0;
    mall.add(mBody, mGlass, mDome, mSign); builder.tagInteractable(mall, { type: 'landmark', place: 'mall', interior: 'mall' }); g.add(mall);

    // 3. 星海美术馆 (`gallery`) at (-12, 24)
    const gal = new THREE.Group(); gal.position.set(-12, 1.0, 24); gal.scale.setScalar(1.18);
    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.4, 1.0, 24), mats.titanium); gBase.position.y = 0.5;
    const gShell = new THREE.Mesh(new THREE.SphereGeometry(4.3, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mats.titanium); gShell.scale.set(1.22, 0.85, 0.92); gShell.position.y = 1.0; gShell.castShadow = true;
    const gRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 32), mats.cyanGlow); gRing.rotation.x = Math.PI / 2; gRing.scale.set(1.2, 0.9, 1); gRing.position.y = 1.25;
    gal.add(gBase, gShell, gRing); builder.tagInteractable(gal, { type: 'landmark', place: 'gallery', interior: 'gallery' }); g.add(gal);

    // 4. 汉堡餐厅 (`food`) at (64, 24)
    const food = new THREE.Group(); food.position.set(64, 1.0, 24); food.scale.setScalar(1.18);
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xffe4b8, roughness: 0.48 })); fBody.position.y = 1.6; fBody.castShadow = true;
    const fRoof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.65, 5.0), mats.coral); fRoof.position.y = 3.45;
    const bunB = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0xe69c49, roughness: 0.6 })); bunB.position.y = 4.05;
    const patty = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.35, 16), new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.8 })); patty.position.y = 4.45;
    const bunT = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2ad55, roughness: 0.55 })); bunT.position.y = 4.6;
    food.add(fBody, fRoof, bunB, patty, bunT); builder.tagInteractable(food, { type: 'landmark', place: 'food', interior: 'food' }); g.add(food);

    // 5. 樱花学校 (`school`) at (110, 8)
    const sch = new THREE.Group(); sch.position.set(110, 1.0, 8); sch.scale.setScalar(1.22);
    const sHall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf4f6fb, roughness: 0.5 })); sHall.position.y = 2.1; sHall.castShadow = true;
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.5, 4.8), new THREE.MeshStandardMaterial({ color: 0x3b6ca8, roughness: 0.45 })); sRoof.position.y = 4.45;
    const track = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.65, 6, 28), new THREE.MeshStandardMaterial({ color: 0xd96852, roughness: 0.8 })); track.rotation.x = Math.PI / 2; track.scale.set(1.25, 0.72, 1); track.position.set(0, 0.08, 5.2);
    const field = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshStandardMaterial({ color: 0x4db86e, roughness: 0.85 })); field.rotation.x = -Math.PI / 2; field.scale.set(1.22, 0.68, 1); field.position.set(0, 0.1, 5.2);
    sch.add(sHall, sRoof, track, field);
    builder.art.garden(g, [[102, 14, 5.8, 1], [118, 14, 5.8, 1], [103, 3, 5.4, 1], [117, 3, 5.4, 1]], [], []);
    builder.tagInteractable(sch, { type: 'landmark', place: 'school', interior: 'school' }); g.add(sch);
  },

  buildIslandFoliage(builder, g) {
    // Rich parks, avenues of sakura blossoms, green shade trees, vintage lamps & flowers!
    builder.art.garden(g, [
      [8, -8, 6.2, 1], [24, -4, 5.8, 0], [10, 10, 5.6, 1], [26, 14, 5.4, 0],
      [48, 28, 5.4, 1], [76, 20, 5.8, 0], [92, 16, 6.0, 1], [122, 4, 5.8, 1],
      [124, 32, 6.2, 0], [160, -18, 6.2, 1], [176, 6, 5.8, 0], [104, 42, 6.4, 0],
      [148, 42, 6.2, 0], [116, -24, 5.8, 1], [176, -34, 5.6, 0], [42, 76, 5.8, 0],
      [58, 82, 5.4, 1], [18, 82, 5.6, 0], [66, -78, 6.2, 1], [34, -84, 5.8, 0],
      [104, -76, 6.0, 1], [146, -86, 6.2, 0]
    ], [
      [10, -1], [22, -1], [16, 7], [32, 20], [58, 19], [82, 24], [98, 12], [116, 10]
    ], [
      [12, 6], [20, 6], [30, 10], [46, 22], [68, 16]
    ]);
  }
};

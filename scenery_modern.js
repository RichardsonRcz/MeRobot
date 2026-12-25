'use strict';

// V11.0 Colossal 320x298 Right Main Island (`硅基群岛`) — A city built for 1,000 future citizens!
// Exact match to user's hand-drawn sketch: x: -36..+284, z: -132..+166 (nearly fills right 55% & 82% height!).
// Rich, spacious, densely populated urban zoning:
// - 14 supporting CBD skyscrapers + 7-city World Landmarks (11 iconic silhouettes!)
// - 3 Residential Neighborhoods (28 pastel Hong Kong–style high-rise apartment towers!)
// - Grand Disney + Universal Theme Park
// - Deep-water Container Port (8 stacks, 4 gantry cranes) + Sweeping Cape Lighthouse + South Sandy Beach
// - Clean-Tech Solar Manufacturing Park
// - Expansive Victoria Peak green mountain range + Peak Tram + Crescent Lookout Pavilion
// - 5 Enterable modern landmarks (Star Crystal, Starlight Mall, Museum, Burger Diner + Boba, Sakura School)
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
    // Shape uses (x, -z) because rotateX(-PI/2) maps shape Y -> -world Z.
    // Broad rounded colossal Hong Kong Island matching the exact sketch outline!
    const shape = new THREE.Shape();
    shape.moveTo(-36, -34);
    shape.bezierCurveTo(-36, -98, 4, -158, 92, -166);    // Broad rounded south bottom edge!
    shape.bezierCurveTo(188, -172, 248, -158, 268, -104); // Sweeping SE shoulder
    shape.bezierCurveTo(286, -42, 288, 26, 266, 78);      // Gently curving wide east coast
    shape.bezierCurveTo(238, 128, 174, 134, 108, 132);    // Rounded broad north crown!
    shape.bezierCurveTo(26, 128, -36, 98, -36, 36);       // Crisp west coast facing narrow strait
    shape.closePath();

    const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 1.4, bevelSegments: 3 });
    baseGeo.rotateX(-Math.PI / 2);
    const base = new THREE.Mesh(baseGeo, mats.seawall); base.position.y = -2.05; base.receiveShadow = true; g.add(base);

    const topGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
    topGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(topGeo, builder.art.turf); top.position.y = 0.52; top.receiveShadow = true; g.add(top);

    // Warm cobblestone town plazas connecting harbourfront, mall, museum & dining street
    builder.art.path(g, 36, 4, 42, 26, 0, 1.024);
    builder.art.path(g, 84, 28, 56, 22, 0, 1.022);
    builder.art.path(g, 204, 10, 68, 48, 0, 1.02);

    // Expansive soft slate-blue CBD deck so limestone/glass skyscrapers pop cleanly!
    const cbdDeck = new THREE.Mesh(new THREE.CylinderGeometry(58, 60, 0.22, 40), new THREE.MeshStandardMaterial({ color: 0xbcd0e4, roughness: 0.72 }));
    cbdDeck.scale.set(1.32, 1, 0.84); cbdDeck.position.set(84, 0.96, -46); cbdDeck.receiveShadow = true; g.add(cbdDeck);

    // Broad sunlit southern sandy beach bay (cleanly above turf at y = 1.00 — ZERO Z-fighting!)
    const beach = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, 0.28, 32), mats.sand);
    beach.scale.set(1.75, 1, 0.54); beach.position.set(66, 0.98, 134); g.add(beach);

    // West Ferry pier facing narrow strait at (-34, 34)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.9, 4.8), mats.titanium); pier.position.set(-34, 0.4, 34); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
    const pierGlow = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.14, 0.26), mats.cyanGlow); pierGlow.position.set(-34, 0.86, 36.3); g.add(pierGlow);

    // East Bellport scenic coastal pier at (266, -10)
    const epier = new THREE.Mesh(new THREE.BoxGeometry(13, 0.8, 4.6), builder.art.wood); epier.position.set(276, 0.5, -10); epier.receiveShadow = true; g.add(epier);
  },

  buildVictoriaPeak(builder, g) {
    const peakDark = new THREE.MeshStandardMaterial({ color: 0x2f7553, roughness: 0.86, flatShading: true });
    const peakLight = new THREE.MeshStandardMaterial({ color: 0x45996a, roughness: 0.8, flatShading: true });

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(38, 56, 8.6, 20), peakDark);
    tier1.scale.set(1.32, 1, 0.84); tier1.position.set(192, 4.7, 108); tier1.receiveShadow = true; tier1.castShadow = true;
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(26, 39, 7.6, 20), peakLight);
    tier2.scale.set(1.22, 1, 0.82); tier2.position.set(192, 11.8, 108); tier2.receiveShadow = true;
    const summitDeck = new THREE.Mesh(new THREE.CylinderGeometry(13, 16, 3.2, 24), builder.mats.titanium);
    summitDeck.position.set(192, 16.8, 108); summitDeck.receiveShadow = true;
    g.add(tier1, tier2, summitDeck);

    [[156, 106, 26, 24, peakDark], [224, 92, 25, 22, peakLight], [190, 130, 28, 20, peakDark],
     [238, 114, 24, 26, peakDark], [148, 124, 20, 19, peakLight], [218, 126, 22, 22, peakLight]].forEach(([mx, mz, r, h, mat]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat); m.position.set(mx, h * 0.45, mz); m.castShadow = true; g.add(m);
    });

    const tramTrack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 38), builder.mats.gold);
    tramTrack.position.set(162, 9.5, 92); tramTrack.rotation.y = Math.PI / 2 - 0.3; tramTrack.rotation.z = 0.46; g.add(tramTrack);

    const fall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 15, 0.45), new THREE.MeshBasicMaterial({ color: 0x7ef6ff, transparent: true, opacity: 0.7 }));
    fall.position.set(212, 7.2, 136); fall.rotation.x = 0.3; g.add(fall);

    const peakPav = new THREE.Group(); peakPav.position.set(192, 18.4, 108); peakPav.scale.setScalar(1.32);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.5, 1.2, 24), builder.mats.titanium); pBase.position.y = 0.6;
    const pCol = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 2.6, 16), builder.mats.glassClear); pCol.position.y = 2.4;
    const pCrescent = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 3.6, 1.35, 24), builder.mats.titanium); pCrescent.scale.set(1.25, 1, 0.78); pCrescent.position.y = 4.2; pCrescent.castShadow = true;
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.14, 8, 36), builder.mats.goldGlow); pRim.rotation.x = Math.PI / 2; pRim.scale.set(1.22, 0.76, 1); pRim.position.y = 4.9;
    peakPav.add(pBase, pCol, pCrescent, pRim); g.add(peakPav);
  },

  buildWorldLandmarks(builder, g) {
    const mats = builder.mats;
    const put = (fn, x, z, s) => { const o = fn(); o.position.set(x, 1.0, z); o.scale.setScalar(s); g.add(o); };

    // 1. 上海 · 东方明珠塔
    put(() => {
      const p = new THREE.Group();
      const pink = new THREE.MeshStandardMaterial({ color: 0xff6b9e, emissive: 0x801842, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.55 });
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 11.5, 8), mats.titanium); l.position.set(Math.cos(a) * 1.6, 4.8, Math.sin(a) * 1.6); l.rotation.z = Math.cos(a) * 0.26; l.rotation.x = -Math.sin(a) * 0.26; p.add(l); }
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 18.5, 12), mats.titanium); c.position.y = 9.25;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 14), pink); s1.position.y = 7.4;
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.55, 18, 14), pink); s2.position.y = 14.2;
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), mats.cyanGlow); s3.position.y = 18.8;
      const nd = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 6.2, 8), mats.titanium); nd.position.y = 22.0;
      p.add(c, s1, s2, s3, nd); builder.addGlowSprite(p, builder.tex.glowRose, 7.6, 0, 14.2, 0, 0.5); return p;
    }, 10, -40, 1.38);

    // 2. 东京 · 东京塔
    put(() => {
      const tk = new THREE.Group();
      const r = new THREE.MeshStandardMaterial({ color: 0xe6392e, roughness: 0.42, emissive: 0x5c110d, emissiveIntensity: 0.3 });
      const w = new THREE.MeshStandardMaterial({ color: 0xf7f8fc, roughness: 0.4 });
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.8, 7.5, 4), r); b1.position.y = 3.75; b1.rotation.y = Math.PI / 4;
      const d1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), w); d1.position.y = 7.8;
      const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.85, 7.8, 4), r); b2.position.y = 12.1; b2.rotation.y = Math.PI / 4;
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 1.9), w); d2.position.y = 16.2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.55, 6.2, 4), r); sp.position.y = 19.6; sp.rotation.y = Math.PI / 4;
      tk.add(b1, d1, b2, d2, sp); builder.addGlowSprite(tk, builder.tex.glowGold, 5.2, 0, 22.8, 0, 0.42); return tk;
    }, 24, -88, 1.42);

    // 3. 上海 · 上海中心大厦
    put(() => {
      const sh = new THREE.Group();
      for (let i = 0; i < 6; i++) { const s = 1 - i * 0.085; const seg = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * s, 2.35 * s, 4.8, 12), mats.towerAzure); seg.position.y = 2.4 + i * 4.55; seg.rotation.y = i * 0.28; seg.castShadow = true; sh.add(seg); }
      const cr = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.14, 8, 24), mats.cyanGlow); cr.rotation.x = Math.PI / 2; cr.position.y = 29.8; sh.add(cr); return sh;
    }, 52, -74, 1.44);

    // 4. 香港 · IFC
    put(() => {
      const ifc = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(4.2, 15.5, 4.2), mats.towerAzure); b.position.y = 7.75; b.castShadow = true;
      const m = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.8, 3.6), mats.towerTeal); m.position.y = 18.4;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 2.5, 8), mats.titanium); c.position.y = 22.4;
      ifc.add(b, m, c); return ifc;
    }, 58, -30, 1.38);

    // 5. 香港 · 中银大厦
    put(() => {
      const boc = new THREE.Group();
      const tri = (h, ox, oz) => { const pr = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, h, 3), mats.glassSapphire); pr.position.set(ox, h / 2, oz); pr.castShadow = true; boc.add(pr); };
      tri(14, -1.0, 0.6); tri(19, 1.0, 0.6); tri(24.5, 0, -0.9);
      const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 6.2, 6), mats.cyanGlow); m1.position.set(-0.5, 27.6, -0.9);
      const m2 = m1.clone(); m2.position.x = 0.5; boc.add(m1, m2); return boc;
    }, 96, -54, 1.42);

    // 6. 吉隆坡 · 双子塔
    put(() => {
      const pt = new THREE.Group();
      const sv = new THREE.MeshStandardMaterial({ color: 0xd8eef7, roughness: 0.16, metalness: 0.72, emissive: 0x1e4c6b, emissiveIntensity: 0.3 });
      [-3.1, 3.1].forEach(tx => {
        const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 15, 8), sv); b1.position.set(tx, 7.5, 0); b1.castShadow = true;
        const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.65, 5.2, 8), sv); b2.position.set(tx, 17.5, 0);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.65, 4.5, 8), mats.cyanGlow); sp.position.set(tx, 22.3, 0);
        pt.add(b1, b2, sp);
      });
      const br = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, 1.15), mats.titanium); br.position.y = 10.6; pt.add(br); return pt;
    }, 118, -90, 1.44);

    // 7. 纽约 · 帝国大厦
    put(() => {
      const esb = new THREE.Group();
      const st = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.55, metalness: 0.15 });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 4.2), st); b1.position.y = 2.6;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 13.5, 3.4), mats.towerGold); b2.position.y = 11.8; b2.castShadow = true;
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4.2, 2.3), st); b3.position.y = 20.6;
      const b4 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 5.4, 12), mats.gold); b4.position.y = 25.4;
      const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 3.2, 6), mats.cyanGlow); tp.position.y = 29.6;
      esb.add(b1, b2, b3, b4, tp); return esb;
    }, 136, -60, 1.42);

    // 8. 伦敦 · 大本钟
    put(() => {
      const bb = new THREE.Group();
      const s = builder.art.ashlar;
      const sh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 11.2, 2.4), s); sh.position.y = 5.6; sh.castShadow = true;
      const cl = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.75, 2.75), s); cl.position.y = 11.6;
      const fm = new THREE.MeshBasicMaterial({ color: 0xfff1bf });
      [[0, 1.4], [0, -1.4]].forEach(([, fz]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.92, 16), fm); d.position.set(0, 11.6, fz); if (fz < 0) d.rotation.y = Math.PI; bb.add(d); });
      const rf = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.4, 4), new THREE.MeshStandardMaterial({ color: 0x2f4354, roughness: 0.5 })); rf.position.y = 15.1; rf.rotation.y = Math.PI / 4;
      bb.add(sh, cl, rf); return bb;
    }, -18, -8, 1.32);

    // 9. 伦敦 · 伦敦眼摩天轮
    put(() => {
      const eye = new THREE.Group(); eye.rotation.y = Math.PI * 0.42;
      const wheel = new THREE.Group(); wheel.position.y = 8.4; wheel.add(new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.24, 10, 48), mats.cyanGlow));
      const pc = [0xff6b9e, 0x62f4ff, 0xffe28a, 0x7ef7c0];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12.8, 6), mats.titanium); sp.rotation.z = a; wheel.add(sp);
        const pod = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: pc[i % 4] })); pod.position.set(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 0); wheel.add(pod);
      }
      const sL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 9.8, 8), mats.titanium); sL.position.set(-2.2, 4.4, 0.5); sL.rotation.z = -0.28;
      const sR = sL.clone(); sR.position.x = 2.2; sR.rotation.z = 0.28;
      eye.add(wheel, sL, sR); builder.rotators.push({ obj: wheel, axis: 'z', speed: 0.22 }); return eye;
    }, -22, 18, 1.38);

    // 10. 巴黎 · 埃菲尔铁塔
    put(() => {
      const ef = new THREE.Group();
      const bz = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.35, metalness: 0.65, emissive: 0x5c3c16, emissiveIntensity: 0.25 });
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 7.6, 4), bz); l.position.set(Math.cos(a) * 2.2, 3.6, Math.sin(a) * 2.2); l.rotation.z = Math.cos(a) * 0.28; l.rotation.x = -Math.sin(a) * 0.28; ef.add(l); }
      const f1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 3.8), bz); f1.position.y = 7.0;
      const fm = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 2.0, 7.2, 4), bz); fm.position.y = 10.8; fm.rotation.y = Math.PI / 4;
      const f2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 2.0), bz); f2.position.y = 14.5;
      const tp = new THREE.Mesh(new THREE.ConeGeometry(0.95, 8.8, 4), bz); tp.position.y = 19.2; tp.rotation.y = Math.PI / 4;
      ef.add(f1, fm, f2, tp); builder.addGlowSprite(ef, builder.tex.glowGold, 5.6, 0, 23.6, 0, 0.45); return ef;
    }, 152, -36, 1.4);

    // 11. 巴黎 · 凯旋门
    put(() => {
      const arc = new THREE.Group();
      const am = new THREE.MeshStandardMaterial({ color: 0xdecbb0, roughness: 0.62 });
      const l = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 2.8), am); l.position.set(-2.0, 2.6, 0);
      const r = l.clone(); r.position.x = 2.0;
      const t = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.1, 3.1), am); t.position.y = 5.4;
      const c = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 3.4), am); c.position.y = 6.55;
      arc.add(l, r, t, c); return arc;
    }, 116, -6, 1.38);
  },

  buildThemePark(builder, g) {
    const park = new THREE.Group(); park.position.set(206, 1.0, -72); park.scale.setScalar(1.65);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(18, 19, 0.25, 36), new THREE.MeshStandardMaterial({ color: 0xf4dfee, roughness: 0.68 })); plaza.position.y = 0.1; park.add(plaza);
    const castle = new THREE.Group(); castle.position.set(4, 0.2, -4);
    const cw = new THREE.MeshStandardMaterial({ color: 0xf7f5fc, roughness: 0.45 });
    const cb = new THREE.MeshStandardMaterial({ color: 0x2d68d8, roughness: 0.28, metalness: 0.45, emissive: 0x0e2a6b, emissiveIntensity: 0.25 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 5.6), cw); base.position.y = 2.1; base.castShadow = true; castle.add(base);
    const addT = (tx, tz, r, h, rh) => {
      const cy = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 10), cw); cy.position.set(tx, h / 2, tz);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(r * 1.38, rh, 10), cb); rf.position.set(tx, h + rh / 2, tz);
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
    const cb2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.5, 12), builder.mats.gold); cb2.position.y = 0.25;
    const cr = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.7, 12), new THREE.MeshStandardMaterial({ color: 0xff7eb3, roughness: 0.4 })); cr.position.y = 2.8;
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.4, 8), builder.mats.titanium); cp.position.y = 1.4;
    caro.add(cb2, cr, cp); builder.rotators.push({ obj: caro, axis: 'y', speed: 0.6 }); park.add(caro);

    const am = new THREE.MeshBasicMaterial({ color: 0x62f4ff });
    [[-10, -7, 0], [-4, -11, 0.6], [8, 8, -0.4]].forEach(([cx, cz, ry]) => { const l = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.16, 8, 24, Math.PI), am); l.position.set(cx, 0.3, cz); l.rotation.y = ry; park.add(l); });
    g.add(park);
  },

  buildUrbanDistricts(builder, g) {
    const mats = builder.mats;

    // 1. 14 Supporting CBD Glass Skyscrapers for a true 1,000-citizen metropolitan skyline!
    [
      [30, -56, 6.2, 21, mats.towerTeal], [68, -68, 5.6, 28, mats.towerAzure],
      [110, -34, 5.6, 22, mats.towerRose], [88, -24, 5.2, 18, mats.towerGold],
      [116, -64, 5.4, 24, mats.towerAzure], [38, -32, 5.2, 17, mats.towerRose],
      [76, -90, 5.4, 23, mats.towerTeal], [22, -64, 5.0, 16, mats.towerGold],
      [4, -68, 4.8, 15, mats.towerAzure], [46, -96, 5.0, 20, mats.towerRose],
      [94, -84, 5.2, 22, mats.towerGold], [134, -30, 4.8, 18, mats.towerTeal],
      [126, -80, 4.8, 19, mats.towerAzure], [16, -16, 4.6, 14, mats.towerTeal]
    ].forEach(([x, z, w, h, m]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); b.position.set(x, 1.0 + h / 2, z); b.castShadow = true; b.receiveShadow = true; g.add(b);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.36, w + 0.34), mats.cyanGlow); cap.position.set(x, 1.0 + h + 0.16, z); g.add(cap);
    });

    // 2. Three Residential Neighborhoods — 28 Pastel Hong Kong–style High-Rise Apartment Towers!
    const resColors = [0xf2e4d0, 0xd8f0e4, 0xf7d8d0, 0xd9e8f7, 0xede8dc];
    const addBlock = (ox, oz, rows, cols, stepX, stepZ, baseH) => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = ox + c * stepX, z = oz + r * stepZ;
        const h = baseH + ((r * 3 + c * 5) % 4) * 3.2;
        const rm = new THREE.MeshStandardMaterial({ color: resColors[(r + c) % resColors.length], roughness: 0.58 });
        const tw = new THREE.Mesh(new THREE.BoxGeometry(5.0, h, 4.0), rm); tw.position.set(x, 1.0 + h / 2, z); tw.castShadow = true; g.add(tw);
        for (let by = 3.0; by < h; by += 2.6) {
          const st = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 4.2), new THREE.MeshStandardMaterial({ color: 0x5c738f, roughness: 0.5 })); st.position.set(x, 1.0 + by, z); g.add(st);
        }
      }
    };
    addBlock(186, -12, 3, 4, 14, 13, 16);  // East Sea-View Estates (12 towers)
    addBlock(184, 34, 2, 4, 14, 12, 13);   // South-East Terrace Homes (8 towers)
    addBlock(-4, 72, 2, 4, 14, 13, 14);    // Harbourfront West Residences (8 towers) — 28 towers total!

    // 3. Modern Clean-Tech Solar Manufacturing Park
    const fac = new THREE.Group(); fac.position.set(240, 1.0, 56); fac.scale.setScalar(1.48);
    const hm = new THREE.MeshStandardMaterial({ color: 0xc8d4e0, roughness: 0.45, metalness: 0.35 });
    const sm = new THREE.MeshStandardMaterial({ color: 0x1d4f8c, roughness: 0.2, metalness: 0.65 });
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 6.2), hm); h1.position.set(0, 1.8, 0); h1.castShadow = true;
    const sol = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.25, 5.2), sm); sol.position.set(0, 3.72, 0); fac.add(h1, sol);
    [-3.2, -0.4].forEach(sx => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 7.6, 12), mats.titanium); st.position.set(sx, 3.8, -5.2); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.55, 12), mats.coral); bd.position.set(sx, 6.8, -5.2); fac.add(st, bd); });
    [3.2, 5.4].forEach(tx => { const si = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.4, 14), mats.titanium); si.position.set(tx, 2.2, -4.6); fac.add(si); });
    g.add(fac);

    // 4. Adorable Giant Bubble Tea Shop right beside Burger Restaurant!
    const boba = new THREE.Group(); boba.position.set(92, 1.0, 31); boba.scale.setScalar(1.3);
    const shop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 3.4), new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.45 })); shop.position.y = 1.4; shop.castShadow = true;
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.35, 1.2), new THREE.MeshStandardMaterial({ color: 0xff8ab8, roughness: 0.5 })); awning.position.set(0, 2.35, 1.9); awning.rotation.x = 0.25;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.68, 2.3, 16), new THREE.MeshStandardMaterial({ color: 0xf4cfa0, emissive: 0x805a28, emissiveIntensity: 0.25, roughness: 0.25 })); cup.position.y = 3.95;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.25, 16), new THREE.MeshStandardMaterial({ color: 0xff7fb0, roughness: 0.3 })); lid.position.y = 5.15;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.9, 8), new THREE.MeshStandardMaterial({ color: 0xff5a8a, roughness: 0.35 })); straw.position.set(0.25, 5.85, 0); straw.rotation.z = -0.18;
    boba.add(shop, awning, cup, lid, straw); g.add(boba);
  },

  buildPortAndLighthouse(builder, g) {
    const mats = builder.mats;
    // Huge deep-water container port bay (8 stacks + 4 gantry cranes!)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(56, 0.4, 24), new THREE.MeshStandardMaterial({ color: 0x5c6675, roughness: 0.7 }));
    deck.position.set(82, 0.85, 102); deck.receiveShadow = true; g.add(deck);
    const cols = [0xd94848, 0x2a78c4, 0x2ea06a, 0xe89b32, 0x6c5ce7];
    for (let row = 0; row < 8; row++) for (let tier = 0; tier < (row % 2 === 0 ? 3 : 2); tier++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.15, 1.7), new THREE.MeshStandardMaterial({ color: cols[(row + tier) % cols.length], roughness: 0.5 }));
      box.position.set(60 + row * 6.0, 1.7 + tier * 1.2, 98); box.castShadow = true; g.add(box);
    }
    const co = new THREE.MeshStandardMaterial({ color: 0xf26430, roughness: 0.4 });
    [62, 76, 90, 104].forEach(cx => {
      const cr = new THREE.Group(); cr.position.set(cx, 1.15, 108);
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.65, 10.5, 0.65), co); l.position.set(-1.5, 5.25, 0);
      const r = l.clone(); r.position.x = 1.5;
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 14), co); b.position.set(0, 10.2, 3.6);
      cr.add(l, r, b); g.add(cr);
    });

    const lh = new THREE.Group(); lh.position.set(-24, 1.0, 76); lh.scale.setScalar(1.4);
    const wm = new THREE.MeshStandardMaterial({ color: 0xf8f9fc, roughness: 0.4 }), rm = new THREE.MeshStandardMaterial({ color: 0xe03a3e, roughness: 0.45 });
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(1.15 - i * 0.12, 1.32 - i * 0.12, 2.1, 14), i % 2 === 0 ? wm : rm); s.position.y = 1.05 + i * 2.1; s.castShadow = true; lh.add(s); }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), mats.goldGlow); lamp.position.y = 11.2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 12), rm); cap.position.y = 12.2;
    const bm = new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.15, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.8, 34, 14, 1, true), bm); beam.rotation.z = Math.PI / 2; beam.position.set(-17, 11.2, 0);
    const pv = new THREE.Group(); pv.add(beam); lh.add(lamp, cap, pv); builder.beamMat = bm; builder.rotators.push({ obj: pv, axis: 'y', speed: 0.52 }); g.add(lh);
  },

  buildHighSpeedStation(builder, g) {
    const st = new THREE.Group(); st.position.set(134, 1.0, 40); st.scale.setScalar(1.38);
    const p = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.9, 5.8), builder.mats.titanium); p.position.y = 0.45;
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 12.0, 18, 1, false, 0, Math.PI), builder.mats.glassClear);
    rf.rotation.z = Math.PI / 2; rf.rotation.y = Math.PI / 2; rf.scale.set(1, 0.85, 1); rf.position.y = 0.9;
    st.add(p, rf); builder.addGlowSprite(st, builder.tex.glowCyan, 7, 0, 3.2, 0, 0.35); g.add(st);
  },

  buildEnterableLandmarks(builder, g) {
    const mats = builder.mats;
    // 1. 星晶大厦 (`crystal`) at (76, -16)
    const cry = new THREE.Group(); cry.position.set(76, 1.0, -16); cry.scale.setScalar(1.32);
    const cB = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 1.4, 8), mats.titanium); cB.position.y = 0.7;
    const cT = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 17.5, 6), mats.glassSapphire); cT.position.y = 10.0; cT.castShadow = true;
    const cTop = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), mats.cyanGlow); cTop.scale.set(1, 1.9, 1); cTop.position.y = 20.6;
    cry.add(cB, cT, cTop); builder.rotators.push({ obj: cTop, axis: 'y', speed: 0.65 }); builder.addGlowSprite(cry, builder.tex.glowCyan, 11, 0, 20.6, 0, 0.62);
    builder.tagInteractable(cry, { type: 'landmark', place: 'crystal', interior: 'crystal' }); g.add(cry);

    // 2. 星光商场 (`mall`) at (62, 22)
    const mall = new THREE.Group(); mall.position.set(62, 1.0, 22); mall.scale.setScalar(1.28);
    const mB = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.8, 7.2), mats.titanium); mB.position.y = 2.4; mB.castShadow = true;
    const mG = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 7.4), mats.towerRose); mG.position.y = 2.5;
    const mD = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.glassClear); mD.position.y = 4.8;
    const mS = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 8, 32), mats.roseGlow); mS.rotation.x = Math.PI / 2; mS.position.y = 5.0;
    mall.add(mB, mG, mD, mS); builder.tagInteractable(mall, { type: 'landmark', place: 'mall', interior: 'mall' }); g.add(mall);

    // 3. 星海美术馆 (`gallery`) at (2, 34)
    const gal = new THREE.Group(); gal.position.set(2, 1.0, 34); gal.scale.setScalar(1.3);
    const gB = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.4, 1.0, 24), mats.titanium); gB.position.y = 0.5;
    const gS = new THREE.Mesh(new THREE.SphereGeometry(4.3, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mats.titanium); gS.scale.set(1.22, 0.85, 0.92); gS.position.y = 1.0; gS.castShadow = true;
    const gR = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 32), mats.cyanGlow); gR.rotation.x = Math.PI / 2; gR.scale.set(1.2, 0.9, 1); gR.position.y = 1.25;
    gal.add(gB, gS, gR); builder.tagInteractable(gal, { type: 'landmark', place: 'gallery', interior: 'gallery' }); g.add(gal);

    // 4. 汉堡餐厅 (`food`) at (106, 30)
    const food = new THREE.Group(); food.position.set(106, 1.0, 30); food.scale.setScalar(1.3);
    const fB = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xffe4b8, roughness: 0.48 })); fB.position.y = 1.6; fB.castShadow = true;
    const fR = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.65, 5.0), mats.coral); fR.position.y = 3.45;
    const bn1 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0xe69c49, roughness: 0.6 })); bn1.position.y = 4.05;
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.35, 16), new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.8 })); pt.position.y = 4.45;
    const bn2 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2ad55, roughness: 0.55 })); bn2.position.y = 4.6;
    food.add(fB, fR, bn1, pt, bn2); builder.tagInteractable(food, { type: 'landmark', place: 'food', interior: 'food' }); g.add(food);

    // 5. 樱花学校 (`school`) at (158, 6)
    const sch = new THREE.Group(); sch.position.set(158, 1.0, 6); sch.scale.setScalar(1.34);
    const sH = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf4f6fb, roughness: 0.5 })); sH.position.y = 2.1; sH.castShadow = true;
    const sR = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.5, 4.8), new THREE.MeshStandardMaterial({ color: 0x3b6ca8, roughness: 0.45 })); sR.position.y = 4.45;
    const tr = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.65, 6, 28), new THREE.MeshStandardMaterial({ color: 0xd96852, roughness: 0.8 })); tr.rotation.x = Math.PI / 2; tr.scale.set(1.25, 0.72, 1); tr.position.set(0, 0.08, 5.2);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshStandardMaterial({ color: 0x4db86e, roughness: 0.85 })); fl.rotation.x = -Math.PI / 2; fl.scale.set(1.22, 0.68, 1); fl.position.set(0, 0.1, 5.2);
    sch.add(sH, sR, tr, fl);
    builder.art.garden(g, [[148, 14, 6.4, 1], [168, 14, 6.4, 1], [149, 0, 5.8, 1], [167, 0, 5.8, 1]], [], []);
    builder.tagInteractable(sch, { type: 'landmark', place: 'school', interior: 'school' }); g.add(sch);
  },

  buildIslandFoliage(builder, g) {
    builder.art.garden(g, [
      [22, -10, 6.8, 1], [44, -6, 6.4, 0], [26, 12, 6.2, 1], [46, 18, 6.0, 0],
      [78, 36, 6.0, 1], [116, 24, 6.4, 0], [136, 18, 6.6, 1], [174, 4, 6.2, 1],
      [172, 46, 6.6, 0], [230, -24, 6.8, 1], [250, 8, 6.4, 0], [156, 62, 7.0, 0],
      [222, 62, 6.8, 0], [168, -34, 6.2, 1], [248, -46, 6.0, 0], [52, 118, 6.4, 0],
      [88, 124, 6.0, 1], [28, 116, 6.2, 0], [92, -108, 6.8, 1], [44, -112, 6.4, 0],
      [154, -106, 6.6, 1], [218, -118, 6.8, 0], [128, 118, 6.4, 1], [252, 82, 6.4, 0]
    ], [
      [24, -1], [42, -1], [34, 9], [54, 26], [94, 26], [124, 30], [146, 14], [166, 12]
    ], [
      [28, 8], [38, 8], [50, 14], [74, 30], [108, 22]
    ]);
  }
};

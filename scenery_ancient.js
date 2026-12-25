'use strict';

// Left 1/3 Continental Peninsula (`碳基半岛`) — V10.0 Full North-to-South Continental Scale!
// Runs seamlessly off the NORTH, WEST, and SOUTH viewport edges (x: -290..-68, z: -185..+185).
// Features snow-capped northern alpine peaks, long glacial winding river, southern rainforest hills,
// four grand ancient civilizations (Chinese gold-tiled Imperial Palace, Giza Pyramids, Mayan El Castillo,
// Thai golden Chedi temples), and the mountain Observatory (`observatory`, enterable + labeled).
const AncientScenery = {
  buildAll(builder) {
    const g = new THREE.Group();
    builder.scene.add(g);

    this.buildPeninsulaLand(builder, g);
    this.buildPeninsulaMountains(builder, g);
    this.buildWindingRiver(builder, g);
    this.buildChineseQuarter(builder, g);
    this.buildEgyptianQuarter(builder, g);
    this.buildMayanQuarter(builder, g);
    this.buildThaiQuarter(builder, g);
    this.buildMountainObservatory(builder, g);
    this.buildPeninsulaFoliage(builder, g);

    // Warm cobblestone heritage courtyard & hand-painted cherry blossoms + vintage lanterns
    builder.art.path(g, -84, -2, 18, 12, 0, 1.03);
    builder.art.garden(g, [
      [-76, -8, 6.8, 1], [-83, -10, 5.2, 0], [-94, 4, 6.2, 1], [-78, 8, 5.4, 0],
      [-90, 9, 6.4, 1], [-100, -4, 5.0, 0], [-112, 12, 5.5, 1], [-86, 30, 5.8, 0],
      [-98, 36, 5.6, 1], [-76, 58, 6.2, 0], [-94, 72, 6.5, 1], [-116, 86, 6.8, 0],
      [-86, 98, 6.0, 1], [-108, -74, 5.8, 0], [-82, -88, 6.4, 1]
    ], [
      [-88, -5], [-80, -5], [-89, 4], [-79, 4], [-98, 10], [-86, 40]
    ]);
  },

  buildPeninsulaLand(builder, g) {
    const mats = builder.mats;
    // Shape uses (x, -z) because rotateX(-PI/2) maps shape Y -> -world Z.
    // East coastline hugs x = -68 from FAR NORTH (-185) down to FAR SOUTH (+185) — full vertical continent!
    const shape = new THREE.Shape();
    shape.moveTo(-290, 185);
    shape.lineTo(-76, 185);
    shape.bezierCurveTo(-68, 148, -62, 112, -66, 78);
    shape.bezierCurveTo(-70, 54, -66, 34, -68, 18);
    shape.bezierCurveTo(-69, 4, -66, -12, -68, -26);
    shape.bezierCurveTo(-70, -48, -64, -76, -68, -108);
    shape.bezierCurveTo(-72, -138, -68, -162, -74, -185);
    shape.lineTo(-290, -185);
    shape.closePath();

    const landGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 1.1, bevelSegments: 3 });
    landGeo.rotateX(-Math.PI / 2);
    const land = new THREE.Mesh(landGeo, mats.seawall);
    land.position.y = -2.05; // Top at y = 0.60
    land.receiveShadow = true;
    g.add(land);

    const topGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
    topGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(topGeo, builder.art.turf);
    top.position.y = 0.52; // Top at y = 1.00
    top.receiveShadow = true;
    g.add(top);

    // Warm golden coastal sand cove nestled at the river mouth
    const beachGeo = new THREE.CylinderGeometry(12, 13.5, 0.28, 24);
    beachGeo.scale(0.95, 1, 0.78);
    const beach = new THREE.Mesh(beachGeo, mats.sand);
    beach.position.set(-73, 0.89, 20);
    beach.receiveShadow = true;
    g.add(beach);

    // Expansive sunlit Egyptian desert plateau (center-west)
    const desertGeo = new THREE.CylinderGeometry(30, 33, 0.34, 32);
    desertGeo.scale(1.18, 1, 0.88);
    const desert = new THREE.Mesh(desertGeo, new THREE.MeshStandardMaterial({ color: 0xe8c78a, roughness: 0.94 }));
    desert.position.set(-142, 0.86, 28);
    desert.receiveShadow = true;
    g.add(desert);

    // Lush deep jungle plateau for Mayan ruins (NW-center)
    const jungleGeo = new THREE.CylinderGeometry(24, 27, 0.28, 28);
    jungleGeo.scale(1.1, 1, 0.86);
    const jungle = new THREE.Mesh(jungleGeo, new THREE.MeshStandardMaterial({ color: 0x3b8f5e, roughness: 0.9 }));
    jungle.position.set(-140, 0.88, -24);
    jungle.receiveShadow = true;
    g.add(jungle);

    // Southern sunlit sandy beach cove extending along the southern strait shore (cleanly above turf!)
    const southBeach = new THREE.Mesh(new THREE.CylinderGeometry(18, 20, 0.26, 24), mats.sand);
    southBeach.scale.set(0.85, 1, 1.4); southBeach.position.set(-76, 0.97, 92);
    g.add(southBeach);

    // Ferry pier facing the narrow Victoria Strait at (-69, 24)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.9, 4.6), mats.titanium);
    pier.position.set(-71, 0.4, 24); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
    const pierGlow = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.14, 0.25), mats.cyanGlow);
    pierGlow.position.set(-71, 0.86, 26.2); g.add(pierGlow);
  },

  addMountainPeak(parent, x, z, r, h, color, capColor = null) {
    const m = new THREE.Group(); m.position.set(x, 0.7, z);
    const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), new THREE.MeshStandardMaterial({ color, roughness: 0.88, flatShading: true }));
    body.position.y = h * 0.46; body.rotation.y = x * 0.37 + z * 0.19; body.scale.set(1.24, 1, 0.95);
    body.castShadow = true; body.receiveShadow = true; m.add(body);
    if (capColor) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.35, 9), new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.78, flatShading: true }));
      cap.position.y = h * 0.79; cap.rotation.y = body.rotation.y; cap.scale.set(1.22, 1, 0.93); m.add(cap);
    }
    parent.add(m);
  },

  buildPeninsulaMountains(builder, g) {
    // Sweeping North-to-South continental mountain spine covering northern glacier peaks & southern coastal hills!
    const peaks = [
      // Far North alpine snow range
      [-186, -126, 36, 48, 0x356456, 0xe8f3f8],
      [-136, -132, 34, 44, 0x3a6f5d, 0xdfedf4],
      [-92,  -122, 26, 34, 0x417a62, 0xd8e8f0],
      [-172, -88,  32, 42, 0x38695a, 0xe4f0f5],
      [-124, -82,  26, 34, 0x3d7560, 0xd8e8f0],
      [-184, -42,  32, 38, 0x356958, 0xddeaf0],
      [-188, 6,    30, 32, 0x3d755e, null],
      [-182, 54,   28, 28, 0x457d62, null],
      // Southern coastal forested hills
      [-168, 98,   30, 26, 0x488362, null],
      [-128, 114,  28, 24, 0x4c8a66, null],
      [-186, 134,  34, 30, 0x3e775a, null],
      [-92,  128,  22, 18, 0x528f6b, null],
      // Mid-ridge framing the Observatory
      [-84,  -56,  16, 18, 0x4e8f6b, null]
    ];
    peaks.forEach(p => this.addMountainPeak(g, ...p));

    // Three-tier soft hilltop terrace for the Observatory (`observatory` at -106, -42, elev 10.2)
    const hillDark = new THREE.MeshStandardMaterial({ color: 0x458b68, roughness: 0.85, flatShading: true });
    const hillMid = new THREE.MeshStandardMaterial({ color: 0x56a377, roughness: 0.8, flatShading: true });
    const hill1 = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 24, 6.2, 14), hillDark); hill1.position.set(-106, 3.6, -42); hill1.receiveShadow = true; hill1.castShadow = true;
    const hill2 = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 14.8, 4.6, 14), hillMid); hill2.position.set(-106, 8.2, -42); hill2.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(9.9, 10.2, 0.5, 24), builder.art.ashlar); rim.position.set(-106, 10.45, -42);
    g.add(hill1, hill2, rim);

    // Glacial mountain waterfall spilling into the long winding river headwaters
    const fall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 14, 0.45), new THREE.MeshBasicMaterial({ color: 0x7ef6ff, transparent: true, opacity: 0.78 }));
    fall.position.set(-154, 7.2, -88); fall.rotation.x = 0.25; fall.rotation.y = 0.55;
    g.add(fall);
    builder.addGlowSprite(g, builder.tex.glowCyan, 12, -152, 2.0, -86, 0.52);

    // Sloped trail ramp linking northE (-98, -24) up to observatory (-106, -42)
    const trail = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.4, 20), new THREE.MeshStandardMaterial({ color: 0xd9cbb1, roughness: 0.85 }));
    trail.position.set(-102, 5.8, -33); trail.rotation.x = 0.44; trail.rotation.y = 0.4; trail.receiveShadow = true; g.add(trail);
  },

  buildWindingRiver(builder, g) {
    // Epic long river winding south-east from far-north glacial peaks into Victoria Strait!
    const riverPts = [
      new THREE.Vector3(-153, 1.06, -86),
      new THREE.Vector3(-138, 1.06, -58),
      new THREE.Vector3(-124, 1.06, -28),
      new THREE.Vector3(-116, 1.06, -4),
      new THREE.Vector3(-106, 1.06, 12),
      new THREE.Vector3(-90,  1.06, 20),
      new THREE.Vector3(-66,  1.04, 20)
    ];
    const curve = new THREE.CatmullRomCurve3(riverPts);
    const segments = 76;
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const hw = 2.4 + t * 3.8;
      positions.push(p.x - side.x * hw, p.y, p.z - side.z * hw, p.x + side.x * hw, p.y, p.z + side.z * hw);
      uvs.push(0, t * 12, 1, t * 12);
      if (i < segments) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 64, 0);
    grad.addColorStop(0, '#c8f8ff'); grad.addColorStop(0.18, '#28d2e8'); grad.addColorStop(0.5, '#199ed1'); grad.addColorStop(0.82, '#28d2e8'); grad.addColorStop(1, '#c8f8ff');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 64, 128);
    ctx.strokeStyle = 'rgba(255,255,255,0.48)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(14 + (i % 3) * 14, i * 22);
      ctx.quadraticCurveTo(22 + (i % 2) * 12, i * 22 + 12, 16 + (i % 3) * 14, i * 22 + 24); ctx.stroke();
    }
    const rTex = new THREE.CanvasTexture(c);
    rTex.wrapS = rTex.wrapT = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace) rTex.colorSpace = THREE.SRGBColorSpace;
    builder.riverTexture = rTex;

    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: rTex, emissive: 0x1e8ec2, emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.92
    })));

    const buildStoneBridge = (x, z, rotY, len = 9.0) => {
      const br = new THREE.Group(); br.position.set(x, 1.05, z); br.rotation.y = rotY;
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.72 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.5, 2.9), stoneMat); deck.position.y = 1.15; deck.castShadow = true; br.add(deck);
      [-1.3, 1.3].forEach(rz => { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.42, 0.22), stoneMat); r.position.set(0, 1.55, rz); br.add(r); });
      [-len * 0.36, len * 0.36].forEach(ax => { const ab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 3.1), stoneMat); ab.position.set(ax, 0.55, 0); br.add(ab); });
      g.add(br);
    };
    buildStoneBridge(-104, 12, 0.78, 9.4);
    buildStoneBridge(-89, 20, 0.16, 9.2);
    buildStoneBridge(-118, -8, 0.55, 8.2);
    buildStoneBridge(-132, -46, 0.45, 7.6);
  },

  buildChineseQuarter(builder, g) {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb8292f, roughness: 0.44, emissive: 0x3b0a0c, emissiveIntensity: 0.16 });
    const goldTile = new THREE.MeshStandardMaterial({ color: 0xf4b938, roughness: 0.26, metalness: 0.56, emissive: 0x6b4508, emissiveIntensity: 0.24 });
    const marble = builder.art.ashlar;
    const darkRoof = new THREE.MeshStandardMaterial({ color: 0x2c3c4f, roughness: 0.55 });

    // 1. Grand Forbidden City–style Imperial Hall at (-96, -8)
    const palace = new THREE.Group(); palace.position.set(-96, 1.0, -8); palace.scale.setScalar(1.16);
    const podium = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.15, 10.6), marble); podium.position.y = 0.55; podium.receiveShadow = true; podium.castShadow = true;
    const stairs = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 2.2), marble); stairs.position.set(0, 0.45, 6.0);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.8, 7.6), redMat); hall.position.y = 3.0; hall.castShadow = true;
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(9.8, 2.0, 4), goldTile); roof1.rotation.y = Math.PI / 4; roof1.scale.set(1.24, 1, 0.86); roof1.position.y = 5.9; roof1.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.6, 3.8), redMat); upper.position.y = 6.75;
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.4, 4), goldTile); roof2.rotation.y = Math.PI / 4; roof2.scale.set(1.24, 1, 0.82); roof2.position.y = 8.7; roof2.castShadow = true;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.42, 0.42), goldTile); ridge.position.y = 9.8;
    palace.add(podium, stairs, hall, roof1, upper, roof2, ridge);
    for (let i = -2; i <= 2; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.6, 8), goldTile); c.position.set(i * 2.2, 2.9, 3.95); palace.add(c); }
    g.add(palace);

    // 2. Seven-tier Octagonal Pagoda at (-80, -18)
    const pagoda = new THREE.Group(); pagoda.position.set(-80, 1.0, -18); pagoda.scale.setScalar(1.12);
    const pgBase = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.0, 0.9, 8), marble); pgBase.position.y = 0.45; pagoda.add(pgBase);
    let py = 0.9;
    for (let tier = 0; tier < 6; tier++) {
      const s = 1 - tier * 0.11;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * s, 2.25 * s, 1.65, 8), tier % 2 === 0 ? redMat : marble); body.position.y = py + 0.82; body.castShadow = true;
      const eave = new THREE.Mesh(new THREE.ConeGeometry(3.2 * s, 0.85, 8), darkRoof); eave.position.y = py + 1.8; eave.castShadow = true;
      pagoda.add(body, eave); py += 2.0;
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.2, 8), builder.mats.gold); spire.position.y = py + 1.5; pagoda.add(spire);
    builder.addGlowSprite(pagoda, builder.tex.glowGold, 4.5, 0, py + 2.8, 0, 0.48); g.add(pagoda);

    // 3. Vermilion Paifang Gate at (-84, 6)
    const gate = new THREE.Group(); gate.position.set(-84, 1.0, 6);
    [-3.4, -1.3, 1.3, 3.4].forEach(px => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.2, 8), redMat); p.position.set(px, 2.6, 0); p.castShadow = true; gate.add(p); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.8, 0.85), goldTile); beam.position.y = 4.9;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 1.55), goldTile); cap.position.y = 5.5;
    gate.add(beam, cap); g.add(gate);

    // 4. Riverside hexagonal pavilion at (-102, 6)
    const pav = new THREE.Group(); pav.position.set(-102, 1.0, 6);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.5, 6), marble); pBase.position.y = 0.25; pav.add(pBase);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 6), redMat); col.position.set(Math.cos(a) * 2.1, 1.8, Math.sin(a) * 2.1); pav.add(col); }
    const pRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.9, 6), goldTile); pRoof.position.y = 3.8; pRoof.castShadow = true; pav.add(pRoof); g.add(pav);
  },

  buildEgyptianQuarter(builder, g) {
    const sandStone = new THREE.MeshStandardMaterial({ color: 0xe3b972, roughness: 0.86, flatShading: true });
    const darkSand = new THREE.MeshStandardMaterial({ color: 0xc99c58, roughness: 0.9, flatShading: true });
    const capGold = builder.mats.gold;
    const addPyramid = (x, z, r, h, goldCap = false) => {
      const p = new THREE.Group(); p.position.set(x, 1.08, z);
      const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), sandStone); body.position.y = h / 2; body.rotation.y = Math.PI / 4; body.castShadow = true; body.receiveShadow = true; p.add(body);
      if (goldCap) { const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, h * 0.18, 4), capGold); tip.position.y = h * 0.91; tip.rotation.y = Math.PI / 4; p.add(tip); builder.addGlowSprite(p, builder.tex.glowGold, 5.2, 0, h + 0.5, 0, 0.44); }
      g.add(p);
    };
    addPyramid(-148, 22, 13.5, 18.5, true);
    addPyramid(-126, 36, 10.2, 13.8, false);
    addPyramid(-156, 44, 6.8, 9.2, false);

    const sphinx = new THREE.Group(); sphinx.position.set(-122, 1.08, 18); sphinx.scale.setScalar(1.25);
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.0, 2.4), darkSand); body.position.y = 1.0;
    const pawsL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 0.75), sandStone); pawsL.position.set(3.4, 0.45, 0.85);
    const pawsR = pawsL.clone(); pawsR.position.z = -0.85;
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 1.9), sandStone); head.position.set(2.4, 2.6, 0);
    const nemes = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.8, 4), darkSand); nemes.rotation.y = Math.PI / 4; nemes.position.set(2.2, 3.0, 0);
    sphinx.add(body, pawsL, pawsR, head, nemes); g.add(sphinx);

    const ob = new THREE.Group(); ob.position.set(-130, 1.08, 12);
    const obShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.82, 11.2, 4), sandStone); obShaft.position.y = 5.6; obShaft.rotation.y = Math.PI / 4; obShaft.castShadow = true;
    const obTip = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.2, 4), capGold); obTip.position.y = 11.7; obTip.rotation.y = Math.PI / 4;
    ob.add(obShaft, obTip); g.add(ob);
  },

  buildMayanQuarter(builder, g) {
    const limeMat = new THREE.MeshStandardMaterial({ color: 0xb9b29f, roughness: 0.88, flatShading: true });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x8f8875, roughness: 0.9, flatShading: true });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x4b7853, roughness: 0.92 });
    const maya = new THREE.Group(); maya.position.set(-140, 1.05, -24); maya.scale.setScalar(1.22);
    const tiers = 7;
    for (let i = 0; i < tiers; i++) {
      const sz = 14.5 - i * 1.55;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(sz, 1.25, sz), i % 2 === 0 ? limeMat : trimMat);
      tier.position.y = 0.62 + i * 1.25; tier.castShadow = true; tier.receiveShadow = true; maya.add(tier);
    }
    for (let s = 0; s < 4; s++) {
      const w = new THREE.Group(); w.rotation.y = (s * Math.PI) / 2;
      const r = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 12.6), limeMat); r.position.set(0, 4.4, 3.8); r.rotation.set(0.68, 0, 0);
      w.add(r); maya.add(w);
    }
    const topY = tiers * 1.25;
    const temple = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 4.2), limeMat); temple.position.y = topY + 1.15; temple.castShadow = true;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.55, 4.7), trimMat); cornice.position.y = topY + 2.45;
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.2), new THREE.MeshBasicMaterial({ color: 0x2b241d })); door.position.set(0, topY + 0.8, 2.12);
    maya.add(temple, cornice, door);
    [[-6, 1.2, 5.5], [5.8, 2.5, -5]].forEach(([mx, my, mz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.2), mossMat); m.position.set(mx, my, mz); maya.add(m); });
    g.add(maya);
    [[-122, -16], [-122, -30], [-156, -12]].forEach(([sx, sz]) => { const st = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.8, 0.65), trimMat); st.position.set(sx, 2.9, sz); st.castShadow = true; g.add(st); });
  },

  buildThaiQuarter(builder, g) {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfad25a, roughness: 0.24, metalness: 0.78, emissive: 0x6b4a0a, emissiveIntensity: 0.26 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.5 });
    const roofRed = new THREE.MeshStandardMaterial({ color: 0xd14424, roughness: 0.45 });
    const roofGold = new THREE.MeshStandardMaterial({ color: 0xf2b531, roughness: 0.3, metalness: 0.48 });

    const thai = new THREE.Group(); thai.position.set(-90, 1.0, 38); thai.scale.setScalar(1.2);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(19, 0.85, 13), whiteMat); deck.position.y = 0.42; deck.receiveShadow = true; thai.add(deck);
    const addChedi = (cx, cz, scale) => {
      const c = new THREE.Group(); c.position.set(cx, 0.85, cz);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.0 * scale, 2.6 * scale, 1.8 * scale, 8), whiteMat); b.position.y = 0.9 * scale;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(1.85 * scale, 14, 12), goldMat); bell.scale.set(1, 1.25, 1); bell.position.y = 2.8 * scale;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(1.0 * scale, 6.2 * scale, 12), goldMat); needle.position.y = 6.4 * scale; needle.castShadow = true;
      c.add(b, bell, needle); thai.add(c);
    };
    addChedi(-4.5, -1.5, 1.2); addChedi(-8.0, 2.2, 0.62); addChedi(-1.0, -3.5, 0.58);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 8.6), whiteMat); hall.position.set(4.5, 2.45, -0.5); hall.castShadow = true;
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 1.9, 4), roofRed); roof1.rotation.y = Math.PI / 4; roof1.scale.set(0.96, 1, 1.38); roof1.position.set(4.5, 4.95, -0.5);
    const midGable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 5.8), whiteMat); midGable.position.set(4.5, 5.4, -0.5);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.1, 4), roofGold); roof2.rotation.y = Math.PI / 4; roof2.scale.set(0.92, 1, 1.32); roof2.position.set(4.5, 6.95, -0.5);
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 3.2), new THREE.MeshBasicMaterial({ color: 0x3ed4e6, transparent: true, opacity: 0.78 })); pool.position.set(2.5, 0.9, 4.6);
    thai.add(hall, roof1, midGable, roof2, pool); builder.addGlowSprite(thai, builder.tex.glowGold, 6.5, -4.5, 11.2, -1.5, 0.48); g.add(thai);
  },

  buildMountainObservatory(builder, g) {
    const obs = new THREE.Group(); obs.position.set(-106, 10.7, -42);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 4.0, 24), builder.art.ashlar); drum.position.y = 2.0; drum.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.16, 8, 36), builder.mats.cyanGlow); ring.rotation.x = Math.PI / 2; ring.position.y = 4.0;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.5, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), builder.mats.glassSapphire); dome.position.y = 4.0;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.0, 4.2), builder.mats.titaniumDark); slot.position.set(0, 5.3, 2.3); slot.rotation.x = 0.55;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.7, 12), builder.mats.gold); lens.position.set(0, 5.8, 3.6); lens.rotation.x = 1.05;
    obs.add(drum, ring, dome, slot, lens);
    builder.addGlowSprite(obs, builder.tex.glowCyan, 8.2, 0, 8.2, 0, 0.65);
    builder.tagInteractable(obs, { type: 'landmark', place: 'observatory', interior: 'observatory' }); g.add(obs);
  },

  buildPeninsulaFoliage(builder, g) {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4b38, roughness: 0.9 });
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x2f7d4f, roughness: 0.78 });
    const leafBright = new THREE.MeshStandardMaterial({ color: 0x4ca96c, roughness: 0.72 });
    const palmLeaf = new THREE.MeshStandardMaterial({ color: 0x45a358, roughness: 0.75 });
    const addPine = (x, z, s = 1) => {
      const t = new THREE.Group(); t.position.set(x, 1.0, z);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 1.4 * s, 6), trunkMat); tr.position.y = 0.7 * s;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4 * s, 2.4 * s, 7), leafDark); c1.position.y = 2.0 * s; c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05 * s, 2.0 * s, 7), leafBright); c2.position.y = 3.2 * s;
      t.add(tr, c1, c2); g.add(t);
    };
    const addPalm = (x, z, s = 1) => {
      const t = new THREE.Group(); t.position.set(x, 1.0, z);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.22 * s, 3.6 * s, 6), trunkMat); tr.position.y = 1.8 * s; tr.rotation.z = 0.14; t.add(tr);
      for (let i = 0; i < 5; i++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(2.4 * s, 0.14 * s, 0.52 * s), palmLeaf);
        const a = (i / 5) * Math.PI * 2;
        frond.position.set(Math.cos(a) * 0.9 * s + 0.22 * s, 3.55 * s, Math.sin(a) * 0.9 * s);
        frond.rotation.set(0.15, -a, -0.35); t.add(frond);
      }
      g.add(t);
    };
    // Lush forests spanning from far-north alpine valleys down through Everwood southern rainforest!
    [[-158, -62, 1.4], [-146, -54, 1.25], [-162, -26, 1.4], [-154, -8, 1.3], [-122, -48, 1.2], [-104, -64, 1.3],
     [-86, -78, 1.25], [-114, -92, 1.35], [-148, 62, 1.4], [-134, 72, 1.35], [-158, 78, 1.5], [-122, 86, 1.3],
     [-104, 72, 1.25], [-112, 96, 1.4], [-138, 98, 1.45], [-88, 106, 1.2], [-152, 114, 1.35]].forEach(p => addPine(...p));
    [[-116, 26, 1.2], [-118, 38, 1.1], [-134, 48, 1.15], [-104, 34, 1.15], [-74, 48, 1.1], [-68, 36, 1.0],
     [-86, 56, 1.1], [-74, 78, 1.2], [-78, 96, 1.15], [-72, 114, 1.1]].forEach(p => addPalm(...p));
  }
};

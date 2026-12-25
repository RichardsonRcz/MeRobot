'use strict';

// V11.0 Left ~28% Continental Peninsula (`碳基半岛`) — Exact match to user's hand-drawn sketch!
// Full North-to-South landmass extending straight off TOP, LEFT, and BOTTOM edges,
// flaring out gracefully at the bottom into a broad southern headland.
// Houses the alpine snow peaks, long glacial river, 4 grand ancient civilizations, and perched Observatory!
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

    builder.art.path(g, -156, -10, 20, 14, 0, 1.03);
    builder.art.garden(g, [
      [-146, -16, 7.2, 1], [-156, -20, 5.6, 0], [-168, -2, 6.6, 1], [-148, 2, 5.8, 0],
      [-164, 4, 6.8, 1], [-174, -12, 5.4, 0], [-186, 12, 5.8, 1], [-154, 40, 6.2, 0],
      [-168, 46, 6.0, 1], [-146, 76, 6.6, 0], [-168, 96, 6.8, 1], [-194, 118, 7.2, 0],
      [-162, 134, 6.6, 1], [-176, -98, 6.2, 0], [-144, -126, 6.8, 1]
    ], [
      [-162, -14], [-150, -14], [-162, -4], [-150, -4], [-170, 10], [-154, 52]
    ]);
  },

  buildPeninsulaLand(builder, g) {
    const mats = builder.mats;
    // Shape uses (x, -z) because rotateX(-PI/2) maps shape Y -> -world Z.
    // Follows the user's sketch: slightly angled NW coast -> straight mid strait edge (x≈-132) -> flaring wide SW cape at bottom!
    const shape = new THREE.Shape();
    shape.moveTo(-360, 220);
    shape.lineTo(-100, 220);
    shape.bezierCurveTo(-116, 178, -134, 148, -138, 108); // Northern slope curving gently right at top edge!
    shape.bezierCurveTo(-140, 72, -134, 38, -132, 6);
    shape.bezierCurveTo(-132, -26, -138, -58, -134, -92);
    shape.bezierCurveTo(-132, -118, -142, -136, -172, -144); // Southern inward waist then SW flare!
    shape.bezierCurveTo(-194, -152, -206, -174, -214, -220);
    shape.lineTo(-360, -220);
    shape.closePath();

    const landGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 1.2, bevelSegments: 3 });
    landGeo.rotateX(-Math.PI / 2);
    const land = new THREE.Mesh(landGeo, mats.seawall); land.position.y = -2.05; land.receiveShadow = true; g.add(land);

    const topGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
    topGeo.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(topGeo, builder.art.turf); top.position.y = 0.52; top.receiveShadow = true; g.add(top);

    // River-mouth golden sand cove (top = 1.03: cleanly above turf 1.00 AND below river 1.06!)
    const beach = new THREE.Mesh(new THREE.CylinderGeometry(14, 15.5, 0.28, 24), mats.sand);
    beach.scale.set(0.95, 1, 0.78); beach.position.set(-139, 0.89, 26); g.add(beach);

    // Expansive sunlit Egyptian desert plateau
    const desert = new THREE.Mesh(new THREE.CylinderGeometry(36, 40, 0.34, 32), new THREE.MeshStandardMaterial({ color: 0xe8c78a, roughness: 0.94 }));
    desert.scale.set(1.18, 1, 0.88); desert.position.set(-224, 0.94, 32); desert.receiveShadow = true; g.add(desert);

    // Deep lush jungle plateau for Mayan ruins
    const jungle = new THREE.Mesh(new THREE.CylinderGeometry(28, 31, 0.28, 28), new THREE.MeshStandardMaterial({ color: 0x3b8f5e, roughness: 0.9 }));
    jungle.scale.set(1.1, 1, 0.88); jungle.position.set(-216, 0.92, -32); jungle.receiveShadow = true; g.add(jungle);

    // Southern flaring cape beach cove
    const southBeach = new THREE.Mesh(new THREE.CylinderGeometry(22, 24, 0.26, 24), mats.sand);
    southBeach.scale.set(0.95, 1, 1.3); southBeach.position.set(-178, 0.97, 134); g.add(southBeach);

    // Ferry pier facing narrow strait at (-138, 34)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.9, 4.8), mats.titanium); pier.position.set(-139, 0.4, 34); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
    const pierGlow = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.14, 0.26), mats.cyanGlow); pierGlow.position.set(-139, 0.86, 36.3); g.add(pierGlow);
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
    [
      [-268, -158, 42, 54, 0x356456, 0xe8f3f8], [-208, -162, 38, 48, 0x3a6f5d, 0xdfedf4],
      [-152, -148, 30, 38, 0x417a62, 0xd8e8f0], [-256, -108, 38, 46, 0x38695a, 0xe4f0f5],
      [-200, -104, 30, 36, 0x3d7560, 0xd8e8f0], [-274, -52,  36, 42, 0x356958, 0xddeaf0],
      [-278, 8,    34, 36, 0x3d755e, null],     [-272, 68,   32, 32, 0x457d62, null],
      [-252, 126,  34, 30, 0x488362, null],     [-226, 154,  32, 26, 0x4c8a66, null],
      [-276, 168,  38, 34, 0x3e775a, null],     [-156, -74,  18, 20, 0x4e8f6b, null]
    ].forEach(p => this.addMountainPeak(g, ...p));

    const hillDark = new THREE.MeshStandardMaterial({ color: 0x458b68, roughness: 0.85, flatShading: true });
    const hillMid = new THREE.MeshStandardMaterial({ color: 0x56a377, roughness: 0.8, flatShading: true });
    const hill1 = new THREE.Mesh(new THREE.CylinderGeometry(16, 26, 6.2, 14), hillDark); hill1.position.set(-176, 3.6, -54); hill1.receiveShadow = true; hill1.castShadow = true;
    const hill2 = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 16.5, 4.6, 14), hillMid); hill2.position.set(-176, 8.2, -54); hill2.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.2, 0.5, 24), builder.art.ashlar); rim.position.set(-176, 10.45, -54);
    g.add(hill1, hill2, rim);

    const fall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 16, 0.5), new THREE.MeshBasicMaterial({ color: 0x7ef6ff, transparent: true, opacity: 0.78 }));
    fall.position.set(-228, 7.8, -108); fall.rotation.x = 0.25; fall.rotation.y = 0.55; g.add(fall);
    builder.addGlowSprite(g, builder.tex.glowCyan, 14, -226, 2.2, -106, 0.52);

    const trail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 24), new THREE.MeshStandardMaterial({ color: 0xd9cbb1, roughness: 0.85 }));
    trail.position.set(-172, 5.8, -43); trail.rotation.x = 0.42; trail.rotation.y = 0.36; trail.receiveShadow = true; g.add(trail);
  },

  buildWindingRiver(builder, g) {
    const riverPts = [
      new THREE.Vector3(-226, 1.06, -106),
      new THREE.Vector3(-206, 1.06, -72),
      new THREE.Vector3(-194, 1.06, -34),
      new THREE.Vector3(-186, 1.06, -4),
      new THREE.Vector3(-176, 1.06, 16),
      new THREE.Vector3(-160, 1.06, 24),
      new THREE.Vector3(-130, 1.06, 26)
    ];
    const curve = new THREE.CatmullRomCurve3(riverPts);
    const segments = 80;
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPoint(t), tan = curve.getTangent(t);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const hw = 2.8 + t * 4.4;
      positions.push(p.x - side.x * hw, p.y, p.z - side.z * hw, p.x + side.x * hw, p.y, p.z + side.z * hw);
      uvs.push(0, t * 14, 1, t * 14);
      if (i < segments) { const b = i * 2; indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices); geo.computeVertexNormals();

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
    const rTex = new THREE.CanvasTexture(c); rTex.wrapS = rTex.wrapT = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace) rTex.colorSpace = THREE.SRGBColorSpace;
    builder.riverTexture = rTex;
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rTex, emissive: 0x1e8ec2, emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.92 })));

    const bridge = (x, z, rotY, len = 10.5) => {
      const br = new THREE.Group(); br.position.set(x, 1.05, z); br.rotation.y = rotY;
      const sm = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.72 });
      const d = new THREE.Mesh(new THREE.BoxGeometry(len, 0.55, 3.2), sm); d.position.y = 1.2; d.castShadow = true; br.add(d);
      [-1.45, 1.45].forEach(rz => { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.45, 0.24), sm); r.position.set(0, 1.6, rz); br.add(r); });
      [-len * 0.36, len * 0.36].forEach(ax => { const ab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 3.4), sm); ab.position.set(ax, 0.58, 0); br.add(ab); });
      g.add(br);
    };
    bridge(-174, 16, 0.75, 10.8);
    bridge(-156, 25, 0.18, 10.6);
    bridge(-188, -12, 0.52, 9.6);
    bridge(-202, -62, 0.42, 8.8);
  },

  buildChineseQuarter(builder, g) {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb8292f, roughness: 0.44, emissive: 0x3b0a0c, emissiveIntensity: 0.16 });
    const goldTile = new THREE.MeshStandardMaterial({ color: 0xf4b938, roughness: 0.26, metalness: 0.56, emissive: 0x6b4508, emissiveIntensity: 0.24 });
    const marble = builder.art.ashlar;
    const darkRoof = new THREE.MeshStandardMaterial({ color: 0x2c3c4f, roughness: 0.55 });

    const palace = new THREE.Group(); palace.position.set(-164, 1.0, -18); palace.scale.setScalar(1.28);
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

    const pagoda = new THREE.Group(); pagoda.position.set(-146, 1.0, -28); pagoda.scale.setScalar(1.22);
    const pgBase = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.0, 0.9, 8), marble); pgBase.position.y = 0.45; pagoda.add(pgBase);
    let py = 0.9;
    for (let tier = 0; tier < 6; tier++) {
      const s = 1 - tier * 0.11;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * s, 2.25 * s, 1.65, 8), tier % 2 === 0 ? redMat : marble); body.position.y = py + 0.82; body.castShadow = true;
      const eave = new THREE.Mesh(new THREE.ConeGeometry(3.2 * s, 0.85, 8), darkRoof); eave.position.y = py + 1.8; eave.castShadow = true;
      pagoda.add(body, eave); py += 2.0;
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.2, 8), builder.mats.gold); spire.position.y = py + 1.5; pagoda.add(spire);
    builder.addGlowSprite(pagoda, builder.tex.glowGold, 4.8, 0, py + 2.8, 0, 0.48); g.add(pagoda);

    const gate = new THREE.Group(); gate.position.set(-152, 1.0, 2); gate.scale.setScalar(1.18);
    [-3.4, -1.3, 1.3, 3.4].forEach(px => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.2, 8), redMat); p.position.set(px, 2.6, 0); p.castShadow = true; gate.add(p); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.8, 0.85), goldTile); beam.position.y = 4.9;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 1.55), goldTile); cap.position.y = 5.5;
    gate.add(beam, cap); g.add(gate);

    const pav = new THREE.Group(); pav.position.set(-172, 1.0, 4); pav.scale.setScalar(1.16);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.5, 6), marble); pBase.position.y = 0.25; pav.add(pBase);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 6), redMat); col.position.set(Math.cos(a) * 2.1, 1.8, Math.sin(a) * 2.1); pav.add(col); }
    const pRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.9, 6), goldTile); pRoof.position.y = 3.8; pRoof.castShadow = true; pav.add(pRoof); g.add(pav);
  },

  buildEgyptianQuarter(builder, g) {
    const sandStone = new THREE.MeshStandardMaterial({ color: 0xe3b972, roughness: 0.86, flatShading: true });
    const darkSand = new THREE.MeshStandardMaterial({ color: 0xc99c58, roughness: 0.9, flatShading: true });
    const capGold = builder.mats.gold;
    const addP = (x, z, r, h, goldCap = false) => {
      const p = new THREE.Group(); p.position.set(x, 1.12, z);
      const b = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), sandStone); b.position.y = h / 2; b.rotation.y = Math.PI / 4; b.castShadow = true; b.receiveShadow = true; p.add(b);
      if (goldCap) { const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, h * 0.18, 4), capGold); tip.position.y = h * 0.91; tip.rotation.y = Math.PI / 4; p.add(tip); builder.addGlowSprite(p, builder.tex.glowGold, 6, 0, h + 0.5, 0, 0.44); }
      g.add(p);
    };
    addP(-232, 26, 15.5, 21.5, true);
    addP(-204, 42, 11.8, 16.0, false);
    addP(-242, 52, 8.0, 10.8, false);
    const sphinx = new THREE.Group(); sphinx.position.set(-200, 1.12, 20); sphinx.scale.setScalar(1.38);
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.0, 2.4), darkSand); body.position.y = 1.0;
    const pawsL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 0.75), sandStone); pawsL.position.set(3.4, 0.45, 0.85);
    const pawsR = pawsL.clone(); pawsR.position.z = -0.85;
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 1.9), sandStone); head.position.set(2.4, 2.6, 0);
    const nemes = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.8, 4), darkSand); nemes.rotation.y = Math.PI / 4; nemes.position.set(2.2, 3.0, 0);
    sphinx.add(body, pawsL, pawsR, head, nemes); g.add(sphinx);
    const ob = new THREE.Group(); ob.position.set(-212, 1.12, 14);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.92, 13.0, 4), sandStone); sh.position.y = 6.5; sh.rotation.y = Math.PI / 4; sh.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.35, 4), capGold); tip.position.y = 13.6; tip.rotation.y = Math.PI / 4;
    ob.add(sh, tip); g.add(ob);
  },

  buildMayanQuarter(builder, g) {
    const limeMat = new THREE.MeshStandardMaterial({ color: 0xb9b29f, roughness: 0.88, flatShading: true });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x8f8875, roughness: 0.9, flatShading: true });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x4b7853, roughness: 0.92 });
    const maya = new THREE.Group(); maya.position.set(-216, 1.08, -32); maya.scale.setScalar(1.36);
    for (let i = 0; i < 7; i++) {
      const sz = 14.5 - i * 1.55;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(sz, 1.25, sz), i % 2 === 0 ? limeMat : trimMat);
      tier.position.y = 0.62 + i * 1.25; tier.castShadow = true; tier.receiveShadow = true; maya.add(tier);
    }
    for (let s = 0; s < 4; s++) {
      const w = new THREE.Group(); w.rotation.y = (s * Math.PI) / 2;
      const r = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 12.6), limeMat); r.position.set(0, 4.4, 3.8); r.rotation.set(0.68, 0, 0); w.add(r); maya.add(w);
    }
    const temple = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 4.2), limeMat); temple.position.y = 9.9; temple.castShadow = true;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.55, 4.7), trimMat); cornice.position.y = 11.2;
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.2), new THREE.MeshBasicMaterial({ color: 0x2b241d })); door.position.set(0, 9.55, 2.12);
    maya.add(temple, cornice, door);
    [[-6, 1.2, 5.5], [5.8, 2.5, -5]].forEach(([mx, my, mz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.2), mossMat); m.position.set(mx, my, mz); maya.add(m); });
    g.add(maya);
  },

  buildThaiQuarter(builder, g) {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfad25a, roughness: 0.24, metalness: 0.78, emissive: 0x6b4a0a, emissiveIntensity: 0.26 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.5 });
    const roofRed = new THREE.MeshStandardMaterial({ color: 0xd14424, roughness: 0.45 });
    const roofGold = new THREE.MeshStandardMaterial({ color: 0xf2b531, roughness: 0.3, metalness: 0.48 });

    const thai = new THREE.Group(); thai.position.set(-160, 1.0, 50); thai.scale.setScalar(1.32);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(19, 0.85, 13), whiteMat); deck.position.y = 0.42; deck.receiveShadow = true; thai.add(deck);
    const addC = (cx, cz, scale) => {
      const c = new THREE.Group(); c.position.set(cx, 0.85, cz);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.0 * scale, 2.6 * scale, 1.8 * scale, 8), whiteMat); b.position.y = 0.9 * scale;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(1.85 * scale, 14, 12), goldMat); bell.scale.set(1, 1.25, 1); bell.position.y = 2.8 * scale;
      const n = new THREE.Mesh(new THREE.ConeGeometry(1.0 * scale, 6.2 * scale, 12), goldMat); n.position.y = 6.4 * scale; n.castShadow = true;
      c.add(b, bell, n); thai.add(c);
    };
    addC(-4.5, -1.5, 1.2); addC(-8.0, 2.2, 0.62); addC(-1.0, -3.5, 0.58);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 8.6), whiteMat); hall.position.set(4.5, 2.45, -0.5); hall.castShadow = true;
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 1.9, 4), roofRed); roof1.rotation.y = Math.PI / 4; roof1.scale.set(0.96, 1, 1.38); roof1.position.set(4.5, 4.95, -0.5);
    const midGable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 5.8), whiteMat); midGable.position.set(4.5, 5.4, -0.5);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.1, 4), roofGold); roof2.rotation.y = Math.PI / 4; roof2.scale.set(0.92, 1, 1.32); roof2.position.set(4.5, 6.95, -0.5);
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 3.2), new THREE.MeshBasicMaterial({ color: 0x3ed4e6, transparent: true, opacity: 0.78 })); pool.position.set(2.5, 0.9, 4.6);
    thai.add(hall, roof1, midGable, roof2, pool); builder.addGlowSprite(thai, builder.tex.glowGold, 7.2, -4.5, 11.2, -1.5, 0.48); g.add(thai);
  },

  buildMountainObservatory(builder, g) {
    const obs = new THREE.Group(); obs.position.set(-176, 10.7, -54); obs.scale.setScalar(1.1);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 4.0, 24), builder.art.ashlar); drum.position.y = 2.0; drum.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.16, 8, 36), builder.mats.cyanGlow); ring.rotation.x = Math.PI / 2; ring.position.y = 4.0;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.5, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), builder.mats.glassSapphire); dome.position.y = 4.0;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.0, 4.2), builder.mats.titaniumDark); slot.position.set(0, 5.3, 2.3); slot.rotation.x = 0.55;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.7, 12), builder.mats.gold); lens.position.set(0, 5.8, 3.6); lens.rotation.x = 1.05;
    obs.add(drum, ring, dome, slot, lens); builder.addGlowSprite(obs, builder.tex.glowCyan, 9, 0, 8.2, 0, 0.65);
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
    [[-236, -78, 1.5], [-218, -68, 1.4], [-242, -28, 1.5], [-234, -6, 1.4], [-192, -60, 1.3],
     [-168, -96, 1.5], [-192, -120, 1.6], [-230, 82, 1.6], [-212, 96, 1.5], [-240, 108, 1.7],
     [-198, 128, 1.6], [-182, 102, 1.5], [-218, 146, 1.6], [-152, -122, 1.5], [-186, -138, 1.4]].forEach(p => addPine(...p));
    [[-190, 34, 1.25], [-194, 48, 1.15], [-214, 62, 1.2], [-180, 46, 1.2], [-146, 62, 1.15], [-142, 46, 1.05],
     [-168, 76, 1.15], [-164, 118, 1.25], [-188, 142, 1.2], [-198, 152, 1.15]].forEach(p => addPalm(...p));
  }
};

'use strict';

// Left 1/3 Continental Peninsula (`碳基半岛`):
// Extends off the western frame edge with natural terraced hills, snow-capped mountains,
// dynamic winding turquoise river, arched stone bridges, and four distinct ancient civilizations:
// Chinese Imperial Palace (authentic golden-glazed double eaves!), Ancient Egypt, Mayan Pyramid,
// Thai golden Chedi temples, plus the perched mountain Observatory (`observatory`, enterable + labeled).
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

    // Warm cobblestone heritage courtyard & hand-painted cherry blossoms + lanterns (hybrid cozy diorama!)
    builder.art.path(g, -58, -2, 16, 11, 0, 1.03);
    builder.art.garden(g, [
      [-51, -6, 6.2, 1], [-57, -8, 4.8, 0], [-66, 2, 5.6, 1], [-53, 6, 4.8, 0],
      [-63, 7, 5.8, 1], [-71, -3, 4.5, 0], [-82, 10, 5.0, 1], [-60, 24, 5.2, 0],
      [-69, 28, 5.2, 1]
    ], [
      [-61, -4], [-55, -4], [-62, 3], [-54, 3], [-72, 8], [-61, 31]
    ]);
  },

  buildPeninsulaLand(builder, g) {
    const mats = builder.mats;
    // Shape uses (x, -z) because rotateX(-PI/2) maps shape Y -> -world Z.
    // Extends generously off the left edge (x = -215) so it unmistakably reads as a mainland peninsula!
    const shape = new THREE.Shape();
    shape.moveTo(-215, 56);
    shape.bezierCurveTo(-158, 62, -96, 56, -64, 42);
    shape.bezierCurveTo(-48, 34, -40, 22, -41, 12);
    shape.bezierCurveTo(-43, 2, -41, -12, -46, -24);
    shape.bezierCurveTo(-54, -40, -76, -48, -108, -46);
    shape.bezierCurveTo(-148, -44, -182, -42, -215, -38);
    shape.closePath();

    const landGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 1.0, bevelSegments: 3 });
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
    const beachGeo = new THREE.CylinderGeometry(10.5, 11.8, 0.28, 24);
    beachGeo.scale(0.92, 1, 0.72);
    const beach = new THREE.Mesh(beachGeo, mats.sand);
    beach.position.set(-48, 0.89, 17);
    beach.receiveShadow = true;
    g.add(beach);

    // Desert sand terrace for Ancient Egypt (SW sunlit plateau)
    const desertGeo = new THREE.CylinderGeometry(20, 22, 0.34, 32);
    desertGeo.scale(1.12, 1, 0.82);
    const desert = new THREE.Mesh(desertGeo, new THREE.MeshStandardMaterial({ color: 0xe8c78a, roughness: 0.94 }));
    desert.position.set(-104, 0.86, 16);
    desert.receiveShadow = true;
    g.add(desert);

    // Deep lush jungle plateau for Mayan ruins (NW)
    const jungleGeo = new THREE.CylinderGeometry(17.5, 19.5, 0.28, 28);
    jungleGeo.scale(1.06, 1, 0.82);
    const jungle = new THREE.Mesh(jungleGeo, new THREE.MeshStandardMaterial({ color: 0x3b8f5e, roughness: 0.9 }));
    jungle.position.set(-104, 0.88, -16);
    jungle.receiveShadow = true;
    g.add(jungle);

    // Ferry pier facing the narrow Victoria Strait at (-43, 22)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.9, 4.4), mats.titanium);
    pier.position.set(-45, 0.4, 22);
    pier.castShadow = true; pier.receiveShadow = true;
    g.add(pier);
    const pierGlow = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 0.25), mats.cyanGlow);
    pierGlow.position.set(-45, 0.86, 24.1);
    g.add(pierGlow);
  },

  addMountainPeak(parent, x, z, r, h, color, capColor = null) {
    const m = new THREE.Group();
    m.position.set(x, 0.7, z);
    const baseMat = new THREE.MeshStandardMaterial({ color, roughness: 0.88, flatShading: true });
    const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), baseMat);
    body.position.y = h * 0.46;
    body.rotation.y = x * 0.37 + z * 0.19;
    body.scale.set(1.22, 1, 0.95);
    body.castShadow = true; body.receiveShadow = true;
    m.add(body);
    if (capColor) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.35, 9), new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.78, flatShading: true }));
      cap.position.y = h * 0.79;
      cap.rotation.y = body.rotation.y;
      cap.scale.set(1.2, 1, 0.93);
      m.add(cap);
    }
    parent.add(m);
  },

  buildPeninsulaMountains(builder, g) {
    // Organic continental mountain spine continuing past the western screen boundary
    const peaks = [
      [-158, -32, 26, 36, 0x38695a, 0xe4f0f5],
      [-142, -44, 24, 32, 0x3d7560, 0xd8e8f0],
      [-160, -2,  25, 29, 0x356958, null],
      [-148, 22,  21, 24, 0x457d62, null],
      [-132, -38, 22, 30, 0x3f7f64, 0xdbeaf0],
      [-126, 32,  16, 17, 0x528868, null],
      [-104, -40, 18, 24, 0x428265, 0xd6e6ec],
      [-114, -26, 13, 17, 0x4c8c68, null],
      [-60, -40,  14, 16, 0x4e8f6b, null]
    ];
    peaks.forEach(p => this.addMountainPeak(g, ...p));

    // Three-tier soft hilltop terrace for the Observatory (`observatory` at -78, -36, elev 10.2)
    const hillDark = new THREE.MeshStandardMaterial({ color: 0x458b68, roughness: 0.85, flatShading: true });
    const hillMid = new THREE.MeshStandardMaterial({ color: 0x56a377, roughness: 0.8, flatShading: true });
    const hill1 = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 22, 6.2, 14), hillDark);
    hill1.position.set(-78, 3.6, -36); hill1.receiveShadow = true; hill1.castShadow = true;
    const hill2 = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 13.8, 4.6, 14), hillMid);
    hill2.position.set(-78, 8.2, -36); hill2.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(9.3, 9.5, 0.5, 24), builder.art.ashlar);
    rim.position.set(-78, 10.45, -36);
    g.add(hill1, hill2, rim);

    // Mountain waterfall spilling from NW flank into the winding river headwaters
    const fall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 11.5, 0.4), new THREE.MeshBasicMaterial({ color: 0x7ef6ff, transparent: true, opacity: 0.75 }));
    fall.position.set(-120, 6.2, -31);
    fall.rotation.x = 0.25; fall.rotation.y = 0.55;
    g.add(fall);
    builder.addGlowSprite(g, builder.tex.glowCyan, 9.5, -118.5, 1.8, -29.5, 0.48);

    // Sloped trail ramp linking northE (-72, -18) up to observatory (-78, -36)
    const trail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 19), new THREE.MeshStandardMaterial({ color: 0xd9cbb1, roughness: 0.85 }));
    trail.position.set(-75, 5.8, -27);
    trail.rotation.x = 0.44; trail.rotation.y = 0.28;
    trail.receiveShadow = true;
    g.add(trail);
  },

  buildWindingRiver(builder, g) {
    const riverPts = [
      new THREE.Vector3(-119, 1.06, -30),
      new THREE.Vector3(-106, 1.06, -18),
      new THREE.Vector3(-90,  1.06, -6),
      new THREE.Vector3(-82,  1.06, 6),
      new THREE.Vector3(-72,  1.06, 14),
      new THREE.Vector3(-58,  1.06, 16),
      new THREE.Vector3(-40,  1.04, 17)
    ];
    const curve = new THREE.CatmullRomCurve3(riverPts);
    const segments = 64;
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const hw = 2.1 + t * 3.4;
      positions.push(p.x - side.x * hw, p.y, p.z - side.z * hw, p.x + side.x * hw, p.y, p.z + side.z * hw);
      uvs.push(0, t * 10, 1, t * 10);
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

    const c = document.createElement('canvas');
    c.width = 64; c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 64, 0);
    grad.addColorStop(0, '#c8f8ff'); grad.addColorStop(0.18, '#28d2e8');
    grad.addColorStop(0.5, '#199ed1'); grad.addColorStop(0.82, '#28d2e8'); grad.addColorStop(1, '#c8f8ff');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 64, 128);
    ctx.strokeStyle = 'rgba(255,255,255,0.48)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(14 + (i % 3) * 14, i * 22);
      ctx.quadraticCurveTo(22 + (i % 2) * 12, i * 22 + 12, 16 + (i % 3) * 14, i * 22 + 24);
      ctx.stroke();
    }
    const rTex = new THREE.CanvasTexture(c);
    rTex.wrapS = rTex.wrapT = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace) rTex.colorSpace = THREE.SRGBColorSpace;
    builder.riverTexture = rTex;

    const rMat = new THREE.MeshStandardMaterial({
      map: rTex, emissive: 0x1e8ec2, emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.92
    });
    g.add(new THREE.Mesh(geo, rMat));

    // Three classic Chinese stone arched bridges spanning the river
    const buildStoneBridge = (x, z, rotY, len = 8.4) => {
      const br = new THREE.Group();
      br.position.set(x, 1.05, z); br.rotation.y = rotY;
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.72 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.5, 2.8), stoneMat); deck.position.y = 1.15; deck.castShadow = true;
      br.add(deck);
      [-1.25, 1.25].forEach(rz => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.42, 0.22), stoneMat); rail.position.set(0, 1.55, rz);
        br.add(rail);
      });
      [-len * 0.36, len * 0.36].forEach(ax => {
        const abut = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 3.0), stoneMat); abut.position.set(ax, 0.55, 0);
        br.add(abut);
      });
      g.add(br);
    };
    buildStoneBridge(-77, 10, 0.85, 8.6);
    buildStoneBridge(-64, 15.8, 0.16, 7.8);
    buildStoneBridge(-93, -7, 0.68, 7.6);
  },

  buildChineseQuarter(builder, g) {
    // Authentic Imperial Chinese Palace: RICH GOLDEN-GLAZED double-eave roof + vermilion walls + white marble podium!
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb8292f, roughness: 0.44, emissive: 0x3b0a0c, emissiveIntensity: 0.16 });
    const goldTile = new THREE.MeshStandardMaterial({ color: 0xf4b938, roughness: 0.26, metalness: 0.56, emissive: 0x6b4508, emissiveIntensity: 0.24 });
    const marble = builder.art.ashlar;
    const darkRoof = new THREE.MeshStandardMaterial({ color: 0x2c3c4f, roughness: 0.55 });

    // 1. Forbidden City–style Imperial Hall at (-66, -10)
    const palace = new THREE.Group();
    palace.position.set(-66, 1.0, -10);
    const podium = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.15, 10.6), marble); podium.position.y = 0.55; podium.receiveShadow = true; podium.castShadow = true;
    const stairs = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 2.2), marble); stairs.position.set(0, 0.45, 6.0);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.8, 7.6), redMat); hall.position.y = 3.0; hall.castShadow = true;
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(9.8, 2.0, 4), goldTile); roof1.rotation.y = Math.PI / 4; roof1.scale.set(1.24, 1, 0.86); roof1.position.y = 5.9; roof1.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.6, 3.8), redMat); upper.position.y = 6.75;
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.4, 4), goldTile); roof2.rotation.y = Math.PI / 4; roof2.scale.set(1.24, 1, 0.82); roof2.position.y = 8.7; roof2.castShadow = true;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.42, 0.42), goldTile); ridge.position.y = 9.8;
    palace.add(podium, stairs, hall, roof1, upper, roof2, ridge);
    for (let i = -2; i <= 2; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.6, 8), goldTile);
      col.position.set(i * 2.2, 2.9, 3.95);
      palace.add(col);
    }
    g.add(palace);

    // 2. Seven-tier Octagonal Pagoda at (-54, -16)
    const pagoda = new THREE.Group();
    pagoda.position.set(-54, 1.0, -16);
    const pgBase = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.0, 0.9, 8), marble); pgBase.position.y = 0.45;
    pagoda.add(pgBase);
    let py = 0.9;
    for (let tier = 0; tier < 6; tier++) {
      const s = 1 - tier * 0.11;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * s, 2.25 * s, 1.65, 8), tier % 2 === 0 ? redMat : marble); body.position.y = py + 0.82; body.castShadow = true;
      const eave = new THREE.Mesh(new THREE.ConeGeometry(3.2 * s, 0.85, 8), darkRoof); eave.position.y = py + 1.8; eave.castShadow = true;
      pagoda.add(body, eave);
      py += 2.0;
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.2, 8), builder.mats.gold); spire.position.y = py + 1.5;
    pagoda.add(spire);
    builder.addGlowSprite(pagoda, builder.tex.glowGold, 4.5, 0, py + 2.8, 0, 0.48);
    g.add(pagoda);

    // 3. Vermilion Paifang Archway at (-58, 4)
    const gate = new THREE.Group();
    gate.position.set(-58, 1.0, 4);
    [-3.2, -1.2, 1.2, 3.2].forEach(px => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 8), redMat); p.position.set(px, 2.4, 0); p.castShadow = true;
      gate.add(p);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.75, 0.8), goldTile); beam.position.y = 4.6;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.5, 1.5), goldTile); cap.position.y = 5.15;
    gate.add(beam, cap);
    g.add(gate);

    // 4. Hexagonal riverside pavilion at (-72, 2)
    const pav = new THREE.Group();
    pav.position.set(-72, 1.0, 2);
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.5, 6), marble); pBase.position.y = 0.25;
    pav.add(pBase);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.5, 6), redMat);
      col.position.set(Math.cos(a) * 2.0, 1.7, Math.sin(a) * 2.0);
      pav.add(col);
    }
    const pRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.8, 6), goldTile); pRoof.position.y = 3.7; pRoof.castShadow = true;
    pav.add(pRoof);
    g.add(pav);
  },

  buildEgyptianQuarter(builder, g) {
    const sandStone = new THREE.MeshStandardMaterial({ color: 0xe3b972, roughness: 0.86, flatShading: true });
    const darkSand = new THREE.MeshStandardMaterial({ color: 0xc99c58, roughness: 0.9, flatShading: true });
    const capGold = builder.mats.gold;

    const addPyramid = (x, z, r, h, goldCap = false) => {
      const p = new THREE.Group(); p.position.set(x, 1.08, z);
      const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), sandStone);
      body.position.y = h / 2; body.rotation.y = Math.PI / 4; body.castShadow = true; body.receiveShadow = true;
      p.add(body);
      if (goldCap) {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, h * 0.18, 4), capGold);
        tip.position.y = h * 0.91; tip.rotation.y = Math.PI / 4;
        p.add(tip);
        builder.addGlowSprite(p, builder.tex.glowGold, 4.2, 0, h + 0.4, 0, 0.42);
      }
      g.add(p);
    };
    addPyramid(-109, 14, 9.8, 13.5, true);
    addPyramid(-95,  21, 7.6, 10.2, false);
    addPyramid(-116, 25, 5.2, 6.8, false);

    // Sphinx facing east toward the narrow strait
    const sphinx = new THREE.Group(); sphinx.position.set(-91, 1.08, 11);
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.0, 2.4), darkSand); body.position.y = 1.0;
    const pawsL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 0.75), sandStone); pawsL.position.set(3.4, 0.45, 0.85);
    const pawsR = pawsL.clone(); pawsR.position.z = -0.85;
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 1.9), sandStone); head.position.set(2.4, 2.6, 0);
    const nemes = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.8, 4), darkSand); nemes.rotation.y = Math.PI / 4; nemes.position.set(2.2, 3.0, 0);
    sphinx.add(body, pawsL, pawsR, head, nemes);
    g.add(sphinx);

    // Tall Obelisk
    const ob = new THREE.Group(); ob.position.set(-97, 1.08, 9);
    const obShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, 8.6, 4), sandStone); obShaft.position.y = 4.3; obShaft.rotation.y = Math.PI / 4; obShaft.castShadow = true;
    const obTip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 4), capGold); obTip.position.y = 9.0; obTip.rotation.y = Math.PI / 4;
    ob.add(obShaft, obTip);
    g.add(ob);
  },

  buildMayanQuarter(builder, g) {
    const limeMat = new THREE.MeshStandardMaterial({ color: 0xb9b29f, roughness: 0.88, flatShading: true });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x8f8875, roughness: 0.9, flatShading: true });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x4b7853, roughness: 0.92 });

    const maya = new THREE.Group(); maya.position.set(-103, 1.05, -16);
    const tiers = 7;
    for (let i = 0; i < tiers; i++) {
      const sz = 14.5 - i * 1.55;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(sz, 1.25, sz), i % 2 === 0 ? limeMat : trimMat);
      tier.position.y = 0.62 + i * 1.25; tier.castShadow = true; tier.receiveShadow = true;
      maya.add(tier);
    }
    for (let s = 0; s < 4; s++) {
      const wrapper = new THREE.Group(); wrapper.rotation.y = (s * Math.PI) / 2;
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 12.6), limeMat);
      ramp.position.set(0, 4.4, 3.8); ramp.rotation.set(0.68, 0, 0);
      wrapper.add(ramp); maya.add(wrapper);
    }
    const topY = tiers * 1.25;
    const temple = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 4.2), limeMat); temple.position.y = topY + 1.15; temple.castShadow = true;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.55, 4.7), trimMat); cornice.position.y = topY + 2.45;
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.2), new THREE.MeshBasicMaterial({ color: 0x2b241d })); door.position.set(0, topY + 0.8, 2.12);
    maya.add(temple, cornice, door);
    [[-6, 1.2, 5.5], [5.8, 2.5, -5]].forEach(([mx, my, mz]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.2), mossMat); m.position.set(mx, my, mz);
      maya.add(m);
    });
    g.add(maya);

    [[-91, -12], [-91, -20], [-113, -8]].forEach(([sx, sz]) => {
      const stela = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.2, 0.55), trimMat); stela.position.set(sx, 2.6, sz); stela.castShadow = true;
      g.add(stela);
    });
  },

  buildThaiQuarter(builder, g) {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfad25a, roughness: 0.24, metalness: 0.78, emissive: 0x6b4a0a, emissiveIntensity: 0.26 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.5 });
    const roofRed = new THREE.MeshStandardMaterial({ color: 0xd14424, roughness: 0.45 });
    const roofGold = new THREE.MeshStandardMaterial({ color: 0xf2b531, roughness: 0.3, metalness: 0.48 });

    const thai = new THREE.Group(); thai.position.set(-64, 1.0, 29);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(19, 0.85, 13), whiteMat); deck.position.y = 0.42; deck.receiveShadow = true;
    thai.add(deck);

    const addChedi = (cx, cz, scale) => {
      const c = new THREE.Group(); c.position.set(cx, 0.85, cz);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.0 * scale, 2.6 * scale, 1.8 * scale, 8), whiteMat); b.position.y = 0.9 * scale;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(1.85 * scale, 14, 12), goldMat); bell.scale.set(1, 1.25, 1); bell.position.y = 2.8 * scale;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(1.0 * scale, 6.2 * scale, 12), goldMat); needle.position.y = 6.4 * scale; needle.castShadow = true;
      c.add(b, bell, needle); thai.add(c);
    };
    addChedi(-4.5, -1.5, 1.2);
    addChedi(-8.0, 2.2, 0.62);
    addChedi(-1.0, -3.5, 0.58);

    const hall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 8.6), whiteMat); hall.position.set(4.5, 2.45, -0.5); hall.castShadow = true;
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 1.9, 4), roofRed); roof1.rotation.y = Math.PI / 4; roof1.scale.set(0.96, 1, 1.38); roof1.position.set(4.5, 4.95, -0.5);
    const midGable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 5.8), whiteMat); midGable.position.set(4.5, 5.4, -0.5);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.1, 4), roofGold); roof2.rotation.y = Math.PI / 4; roof2.scale.set(0.92, 1, 1.32); roof2.position.set(4.5, 6.95, -0.5);
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 3.2), new THREE.MeshBasicMaterial({ color: 0x3ed4e6, transparent: true, opacity: 0.78 })); pool.position.set(2.5, 0.9, 4.6);
    thai.add(hall, roof1, midGable, roof2, pool);
    builder.addGlowSprite(thai, builder.tex.glowGold, 6.5, -4.5, 11.2, -1.5, 0.48);
    g.add(thai);
  },

  buildMountainObservatory(builder, g) {
    // ENTERABLE + LABELED: 望星天文台 (`observatory`) perched on the peninsula mountain ridge!
    const obs = new THREE.Group(); obs.position.set(-78, 10.7, -36);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 3.8, 24), builder.art.ashlar); drum.position.y = 1.9; drum.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.16, 8, 36), builder.mats.cyanGlow); ring.rotation.x = Math.PI / 2; ring.position.y = 3.8;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.3, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), builder.mats.glassSapphire); dome.position.y = 3.8;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.8, 4.0), builder.mats.titaniumDark); slot.position.set(0, 5.1, 2.2); slot.rotation.x = 0.55;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.6, 12), builder.mats.gold); lens.position.set(0, 5.6, 3.4); lens.rotation.x = 1.05;
    obs.add(drum, ring, dome, slot, lens);
    builder.addGlowSprite(obs, builder.tex.glowCyan, 7.5, 0, 7.8, 0, 0.65);
    builder.tagInteractable(obs, { type: 'landmark', place: 'observatory', interior: 'observatory' });
    g.add(obs);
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
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.22 * s, 3.6 * s, 6), trunkMat); tr.position.y = 1.8 * s; tr.rotation.z = 0.14;
      t.add(tr);
      for (let i = 0; i < 5; i++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(2.4 * s, 0.14 * s, 0.52 * s), palmLeaf);
        const a = (i / 5) * Math.PI * 2;
        frond.position.set(Math.cos(a) * 0.9 * s + 0.22 * s, 3.55 * s, Math.sin(a) * 0.9 * s);
        frond.rotation.set(0.15, -a, -0.35);
        t.add(frond);
      }
      g.add(t);
    };

    // Forested valley around Mayan ruins & far-west Everwood pines
    [[-118, -22, 1.2], [-116, -8, 1.15], [-126, 2, 1.3], [-124, 12, 1.2], [-132, 6, 1.35],
     [-89, -24, 1.0], [-83, -18, 0.95], [-92, 2, 1.1], [-112, 0, 1.05], [-70, -22, 1.1], [-48, -10, 0.9]].forEach(p => addPine(...p));
    // Palms around Egyptian oasis & Thai delta
    [[-85, 16, 1.1], [-87, 24, 0.95], [-99, 30, 1.0], [-76, 24, 1.05], [-52, 34, 1.0], [-46, 28, 0.9], [-60, 37, 0.95], [-74, 35, 1.1]].forEach(p => addPalm(...p));
  }
};

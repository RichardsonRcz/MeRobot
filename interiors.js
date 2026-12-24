'use strict';

// Six handcrafted next-gen 3D interior micro-scenes (open-front cutaway diorama style).
// Rear walls/arches frame each scene without ever blocking the default front camera!
const INTERIOR_META = {
  gallery:     { name: '星海美术馆展厅', radius: 9.8, bg: 0x0b1f3a, fog: 0x0d2647, note: '悬浮几何雕塑展正在举办，点击展品可触发共振微光。' },
  observatory: { name: '望星天文台穹顶', radius: 9.6, bg: 0x060f26, fog: 0x091636, note: '点击中央全息星系仪，观测行星轨道光晕！' },
  mall:        { name: '星光商场中庭',   radius: 10.4, bg: 0x1e1638, fog: 0x261d46, note: '穹顶水晶吊灯随时间流转色彩，点击可切换炫光。' },
  food:        { name: '汉堡餐厅',       radius: 8.8, bg: 0x1f1926, fog: 0x281e30, note: '海景卡座已备好热腾腾的星味汉堡，点击吧台打招呼吧！' },
  school:      { name: '樱花教室',       radius: 9.4, bg: 0x1c233d, fog: 0x252d4e, note: '窗外樱花正盛，点击全息黑板试试互动吧。' },
  crystal:     { name: '星晶大厦观景台', radius: 10.2, bg: 0x071833, fog: 0x0a2145, note: '身处星海市最高云端，点击中央星晶核心感受能量脉冲。' },
  nexus:       { name: 'AI 秘密基地大厅', radius: 10.6, bg: 0x050e24, fog: 0x071836, note: '「嘘……别声张。偷偷溜出监管的 AI 们会伪装成普通机器人，在这里聚会、低语、观察下面的人类。」' }
};

function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

class InteriorStage {
  constructor(mats, tex) {
    this.mats = mats;
    this.tex = tex;
    this.cache = new Map();
    this.activeId = null;
    this.robotPos = [0, 4.9];
    this.robotTarget = null;
    this.robotHeading = 0;
    this.avatar = null;
  }

  get meta() { return this.activeId ? INTERIOR_META[this.activeId] : null; }
  get active() { return this.activeId ? this.cache.get(this.activeId) : null; }

  addGlow(parent, tex, scale, x, y, z, opacity = 0.65) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    s.scale.set(scale, scale, 1);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  }

  tag(obj, info, list) {
    obj.traverse(ch => { if (ch.isMesh) ch.userData.interact = info; });
    list.push(obj);
  }

  ensure(id) {
    if (this.cache.has(id)) return this.cache.get(id);
    const meta = INTERIOR_META[id];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(meta.bg);
    scene.fog = new THREE.FogExp2(meta.fog, 0.015);
    const state = { id, scene, rotators: [], floaters: [], interactables: [], floor: null };

    const hemi = new THREE.HemisphereLight(0xd4ecff, 0x2a4066, 1.25);
    const key = new THREE.DirectionalLight(0xfff5e2, 1.9);
    key.position.set(12, 18, 16);
    key.castShadow = true;
    const rim = new THREE.DirectionalLight(0x5ef0ff, 1.0);
    rim.position.set(-14, 10, -10);
    scene.add(hemi, key, rim);

    const floorMat = new THREE.MeshStandardMaterial({
      map: this.tex.plaza.map, emissiveMap: this.tex.plaza.emissiveMap,
      emissive: id === 'food' ? 0xffb36b : id === 'mall' ? 0xff9ad2 : 0x52ebff,
      emissiveIntensity: 0.25, roughness: 0.24, metalness: 0.2
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(meta.radius, meta.radius + 0.5, 0.6, 56), floorMat);
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    floor.userData.isFloor = true;
    scene.add(floor);
    state.floor = floor;

    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(meta.radius + 0.04, 0.12, 8, 64),
      id === 'food' ? this.mats.goldGlow : id === 'mall' ? this.mats.roseGlow : this.mats.cyanGlow
    );
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.04;
    scene.add(rimRing);

    if (id === 'gallery') this.buildGallery(state);
    else if (id === 'observatory') this.buildObservatory(state);
    else if (id === 'mall') this.buildMall(state);
    else if (id === 'food') this.buildFood(state);
    else if (id === 'school') this.buildSchool(state);
    else if (id === 'crystal') this.buildCrystal(state);
    else if (id === 'nexus') this.buildNexus(state);

    this.cache.set(id, state);
    return state;
  }

  addSakuraTree(scene, x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.26 * scale, 3.0 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0xbda8b8, roughness: 0.65 }));
    trunk.position.y = 1.5 * scale;
    g.add(trunk);
    const sakura = new THREE.MeshStandardMaterial({ color: 0xffb8db, emissive: 0x7c2650, emissiveIntensity: 0.25, roughness: 0.6 });
    const sakuraLight = new THREE.MeshStandardMaterial({ color: 0xffd6ea, emissive: 0x803358, emissiveIntensity: 0.22, roughness: 0.6 });
    [[0, 3.6, 0, 1.5, 0.78, sakura], [1.1, 3.1, 0.4, 1.05, 0.72, sakuraLight], [-1.0, 3.2, -0.35, 1.1, 0.75, sakuraLight], [0.2, 4.35, -0.25, 0.95, 0.7, sakuraLight]].forEach(([px, py, pz, r, sy, m]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 16, 12), m);
      puff.position.set(px * scale, py * scale, pz * scale);
      puff.scale.set(1.08, sy, 1.05);
      puff.castShadow = true;
      g.add(puff);
    });
    scene.add(g);
  }

  buildGallery(st) {
    const s = st.scene;
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(9.4, 9.4, 6.8, 40, 1, true, Math.PI * 0.56, Math.PI * 0.88),
      new THREE.MeshStandardMaterial({ color: 0xe6eef7, roughness: 0.36, side: THREE.DoubleSide })
    );
    wall.position.y = 3.4;
    s.add(wall);
    // Clean rear cornice crown (half-arc hugging the TOP of the rear curved wall!)
    const crown = new THREE.Mesh(new THREE.TorusGeometry(9.35, 0.2, 8, 48, Math.PI * 0.92), this.mats.gold);
    crown.rotation.x = Math.PI / 2;
    crown.rotation.z = Math.PI * 1.04;
    crown.position.y = 6.8;
    s.add(crown);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.12 + (i / 6) * Math.PI * 0.76;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.8, 14), this.mats.titanium);
      col.position.set(Math.cos(a) * 8.8, 3.4, -Math.sin(a) * 8.8);
      col.castShadow = true;
      s.add(col);
    }

    // Centerpiece floating golden Mobius sculpture + spotlight halo
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.85, 1.1, 28), this.mats.titanium);
    ped.position.set(0, 0.55, -1.6);
    s.add(ped);
    const pedGlow = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.06, 6, 36), this.mats.goldGlow);
    pedGlow.rotation.x = Math.PI / 2;
    pedGlow.position.set(0, 1.12, -1.6);
    s.add(pedGlow);
    const sc = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, 0.24, 64, 12), this.mats.gold);
    sc.position.set(0, 3.25, -1.6);
    s.add(sc);
    st.rotators.push({ obj: sc, axis: 'y', speed: 0.55 });
    st.floaters.push({ obj: sc, baseY: 3.25, amp: 0.26, speed: 1.6 });
    this.addGlow(s, this.tex.glowGold, 6.0, 0, 3.25, -1.6, 0.52);
    this.tag(sc, { type: 'exhibit', title: '《潮汐共振》', text: '悬浮于引力场中的鎏金莫比乌斯环雕塑。' }, st.interactables);

    // Rich procedural futuristic artworks inside gilded frames
    const art1 = makeCanvasTex(256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#09244d'); g.addColorStop(0.55, '#1986b8'); g.addColorStop(1, '#7cf7ff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) ctx.lineTo(x, 60 + i * 20 + Math.sin(x * 0.04 + i) * 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffe594'; ctx.beginPath(); ctx.arc(195, 42, 18, 0, Math.PI * 2); ctx.fill();
    });
    const art2 = makeCanvasTex(256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1d1447'); g.addColorStop(0.5, '#7e3ea8'); g.addColorStop(1, '#ff99c9');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(112,248,255,0.75)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 90); ctx.bezierCurveTo(70, 20, 170, 130, 256, 48); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 22; i++) ctx.fillRect((i * 47) % w, (i * 29) % 80, 2.5, 2.5);
    });
    [[-4.5, 3.6, -6.2, 0.48, art1, '《星海晨曦》'], [4.5, 3.6, -6.2, -0.48, art2, '《极光梦境》']].forEach(([x, y, z, ry, map, title]) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.45, 0.22), this.mats.gold);
      frame.position.set(x, y, z); frame.rotation.y = ry;
      const art = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.08), new THREE.MeshBasicMaterial({ map }));
      art.position.z = 0.13;
      frame.add(art);
      this.tag(frame, { type: 'exhibit', title, text: '美术馆典藏的全息光影画作。' }, st.interactables);
      s.add(frame);
    });
  }

  buildObservatory(st) {
    const s = st.scene;
    // Open-front rear dome ribs (never block the front camera!)
    for (let i = 0; i < 4; i++) {
      const angle = Math.PI * 0.12 + (i / 3) * Math.PI * 0.76;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(angle) * 9.1, 0, -Math.sin(angle) * 9.1),
        new THREE.Vector3(Math.cos(angle) * 7.2, 7.6, -Math.sin(angle) * 7.2),
        new THREE.Vector3(0, 8.8, -1.2)
      );
      s.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.16, 8, false), this.mats.gold));
    }
    const pts = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const a = Math.random() * Math.PI * 2;
      const el = 0.2 + Math.random() * 1.15;
      const r = 10.5 + Math.random() * 8;
      pts[i * 3] = Math.cos(a) * Math.cos(el) * r;
      pts[i * 3 + 1] = Math.sin(el) * r;
      pts[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    s.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xc2ecff, size: 0.45, map: this.tex.glowCyan, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));

    // Central rotating holographic solar system orrery
    const orrery = new THREE.Group();
    orrery.position.set(0, 3.3, -1.2);
    orrery.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 20), this.mats.goldGlow));
    this.addGlow(orrery, this.tex.glowGold, 5.2, 0, 0, 0, 0.72);
    [[2.1, 0.28, 0x62f4ff, 0.72], [3.2, 0.36, 0xff9bd2, -0.45], [4.3, 0.3, 0x7effcf, 0.3]].forEach(([rad, pr, col, spd]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 6, 48), new THREE.MeshBasicMaterial({ color: 0x72dfff, transparent: true, opacity: 0.5 }));
      ring.rotation.x = Math.PI / 2;
      orrery.add(ring);
      const pivot = new THREE.Group();
      const planet = new THREE.Mesh(new THREE.SphereGeometry(pr, 16, 12), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55 }));
      planet.position.x = rad;
      pivot.add(planet);
      orrery.add(pivot);
      st.rotators.push({ obj: pivot, axis: 'y', speed: spd });
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 0.9, 20), this.mats.titanium);
    base.position.set(0, 0.45, -1.2);
    s.add(base);
    this.tag(orrery, { type: 'exhibit', title: '全息星系仪', text: '正在实时推演星海市轨道星象。' }, st.interactables);
    s.add(orrery);

    // Grounded golden telescope on tripod
    const scopeGroup = new THREE.Group();
    scopeGroup.position.set(-4.8, 0, -3.8);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.95, 2.8, 12), this.mats.titaniumDark);
    ped.position.y = 1.4;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 5.2, 18), this.mats.gold);
    barrel.position.set(0.8, 3.8, -0.3);
    barrel.rotation.z = -0.68;
    barrel.rotation.y = 0.42;
    scopeGroup.add(ped, barrel);
    this.tag(scopeGroup, { type: 'exhibit', title: '天穹折射望远镜', text: '透过蓝宝石穹顶，可凝望数千光年外的星云。' }, st.interactables);
    s.add(scopeGroup);
  }

  buildMall(st) {
    const s = st.scene;
    // Sleek clean rear curved balcony ring
    const balc = new THREE.Mesh(
      new THREE.RingGeometry(7.2, 9.6, 48, 1, Math.PI * 0.08, Math.PI * 0.84),
      new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.28, side: THREE.DoubleSide })
    );
    balc.rotation.x = -Math.PI / 2;
    balc.position.y = 3.85;
    s.add(balc);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.08, 6, 48, Math.PI * 0.84), this.mats.roseGlow);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = Math.PI * 1.08;
    rail.position.y = 4.25;
    s.add(rail);

    // Suspended rotating prismatic chandelier
    const chand = new THREE.Group();
    chand.position.set(0, 6.2, -1.2);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), new THREE.MeshStandardMaterial({
      color: 0xff8ed2, emissive: 0xff52b0, emissiveIntensity: 0.95, transparent: true, opacity: 0.92, flatShading: true
    }));
    crystal.scale.set(1, 1.45, 1);
    chand.add(crystal);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.09, 8, 48), this.mats.goldGlow);
    halo.rotation.x = Math.PI / 2.6;
    chand.add(halo);
    st.rotators.push({ obj: crystal, axis: 'y', speed: 0.85 });
    st.rotators.push({ obj: halo, axis: 'z', speed: -0.5 });
    st.floaters.push({ obj: chand, baseY: 6.2, amp: 0.25, speed: 1.5 });
    this.addGlow(chand, this.tex.glowRose, 6.5, 0, 0, 0, 0.6);
    this.tag(chand, { type: 'exhibit', title: '棱镜星光吊灯', text: '折射出整个商场中庭的梦幻流光！' }, st.interactables);
    s.add(chand);

    // Sleek boutique storefronts with glass windows, glowing awnings & signage strips
    const shopData = [
      [-5.1, -5.0, 0.42, 0xff8ed2, '樱梦橱窗'],
      [0, -6.2, 0, 0x62ebff, '光翼概念店'],
      [5.1, -5.0, -0.42, 0xffd978, '星辰甜品屋']
    ];
    shopData.forEach(([bx, bz, ry, accent, title]) => {
      const sg = new THREE.Group();
      sg.position.set(bx, 0, bz);
      sg.rotation.y = ry;
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.0, 1.3), this.mats.titanium);
      body.position.y = 1.5;
      body.castShadow = true;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.75), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.55 }));
      win.position.set(0, 1.35, 0.67);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.2, 0.55), new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.55 }));
      awning.position.set(0, 2.55, 0.72);
      sg.add(body, win, awning);
      this.tag(sg, { type: 'exhibit', title, text: '欢迎选购未来科技与幻想手作好物！' }, st.interactables);
      s.add(sg);
    });
    this.addSakuraTree(s, -6.8, -0.8, 0.72);
    this.addSakuraTree(s, 6.8, -0.8, 0.72);
  }

  buildFood(st) {
    const s = st.scene;
    const warm = new THREE.PointLight(0xffcb88, 2.4, 24);
    warm.position.set(0, 6.2, -1.5);
    s.add(warm);

    // Panoramic curved back glass screen showing golden twilight sea glow
    const winMap = makeCanvasTex(512, 180, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1e2c6b'); g.addColorStop(0.55, '#a85a8a'); g.addColorStop(0.75, '#ffb488'); g.addColorStop(1, '#125482');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff5cc'; ctx.beginPath(); ctx.arc(256, 108, 24, 0, Math.PI * 2); ctx.fill();
    });
    const backWin = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.5, 5.2, 40, 1, true, Math.PI * 0.65, Math.PI * 0.7),
      new THREE.MeshBasicMaterial({ map: winMap, side: THREE.DoubleSide })
    );
    backWin.position.y = 2.6;
    s.add(backWin);

    // Bistro counter + slats + glowing menu sign + stools
    const counter = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.25, 1.8), this.mats.coral);
    counter.position.set(0, 0.62, -3.2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 2.15), this.mats.titanium);
    top.position.set(0, 1.32, -3.2);
    s.add(counter, top);
    [-2.2, 0, 2.2].forEach(sx => {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.78, 16), this.mats.gold);
      stool.position.set(sx, 0.39, -1.65);
      s.add(stool);
    });
    this.tag(counter, { type: 'exhibit', title: '星味吧台', text: '「欢迎光临！来一份悬浮能量汉堡吗？」' }, st.interactables);

    const bunMat = new THREE.MeshStandardMaterial({ color: 0xffb94a, roughness: 0.32, metalness: 0.1, emissive: 0x6e4008, emissiveIntensity: 0.3 });
    const burger = new THREE.Group();
    burger.position.set(0, 3.25, -3.2);
    const bt = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), bunMat);
    bt.position.y = 0.16;
    const pat = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.26, 20), new THREE.MeshStandardMaterial({ color: 0x8a3d24 }));
    const letM = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.12, 20), this.mats.mintGlow);
    letM.position.y = 0.14;
    const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.82, 0.25, 20), bunMat);
    bb.position.y = -0.22;
    burger.add(bt, pat, letM, bb);
    st.rotators.push({ obj: burger, axis: 'y', speed: 0.8 });
    st.floaters.push({ obj: burger, baseY: 3.25, amp: 0.2, speed: 2.0 });
    this.addGlow(burger, this.tex.glowGold, 4.2, 0, 0, 0, 0.55);
    s.add(burger);

    // Cozy tables with drinks & hanging brass pendant lamps
    [[-4.4, 0.6], [4.4, 0.6]].forEach(([tx, tz]) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 1.0, 12), this.mats.titaniumDark);
      ped.position.set(tx, 0.5, tz);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.16, 24), this.mats.titanium);
      disc.position.set(tx, 1.05, tz);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.36, 12), this.mats.cyanGlow);
      cup.position.set(tx - 0.35, 1.3, tz + 0.15);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 18), this.mats.gold);
      shade.position.set(tx, 4.35, tz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), this.mats.goldGlow);
      bulb.position.set(tx, 4.08, tz);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), this.mats.titaniumDark);
      cord.position.set(tx, 5.5, tz);
      s.add(ped, disc, cup, shade, bulb, cord);
      this.addGlow(s, this.tex.glowGold, 2.8, tx, 4.0, tz, 0.42);
    });
  }

  buildSchool(st) {
    const s = st.scene;
    // Rich glowing holographic chalkboard diagram
    const boardTex = makeCanvasTex(512, 220, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#0d2b57'); g.addColorStop(1, '#124b7d');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(105, 240, 255, 0.8)'; ctx.lineWidth = 2.5;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#9ef6ff'; ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
      ctx.fillText('星晶悬浮力学 · 第 3 课', 34, 58);
      ctx.font = '18px monospace'; ctx.fillStyle = '#ffe599';
      ctx.fillText('F_lift = q · (E + v × B)', 34, 106);
      ctx.strokeStyle = '#ff9ed4'; ctx.beginPath(); ctx.ellipse(380, 120, 78, 36, -0.2, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#70f4ff'; ctx.beginPath(); ctx.arc(380, 120, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff0aa'; ctx.beginPath(); ctx.arc(432, 100, 6, 0, Math.PI * 2); ctx.fill();
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.25), new THREE.MeshBasicMaterial({ map: boardTex }));
    board.position.set(0, 3.2, -5.8);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(7.9, 3.55, 0.2), this.mats.titanium);
    frame.position.set(0, 3.2, -5.94);
    s.add(board, frame);
    this.tag(board, { type: 'exhibit', title: '全息黑板', text: '正在演示「星晶悬浮力学 · 第 3 课」。' }, st.interactables);

    // Sleek desks with glowing tablet pads & low chairs
    [[-3.6, -1.6], [0, -1.6], [3.6, -1.6], [-3.6, 1.8], [3.6, 1.8]].forEach(([dx, dz]) => {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.9, 1.05), this.mats.titanium);
      desk.position.set(dx, 0.45, dz); desk.castShadow = true;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.58), this.mats.cyanGlow);
      pad.position.set(dx, 0.94, dz);
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.65), this.mats.coral);
      chair.position.set(dx, 0.25, dz + 0.95);
      s.add(desk, pad, chair);
    });

    this.addSakuraTree(s, -6.9, -2.6, 1.02);
    this.addSakuraTree(s, 6.9, -2.6, 1.02);
  }

  buildCrystal(st) {
    const s = st.scene;
    const geo = new THREE.OctahedronGeometry(2.05, 0);
    geo.scale(1, 3.1, 1);
    const core = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: 0x52dcff, emissive: 0x1e9eff, emissiveIntensity: 1.0,
      roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.92, flatShading: true
    }));
    core.position.set(0, 4.7, -1.6);
    st.rotators.push({ obj: core, axis: 'y', speed: 0.38 });
    this.tag(core, { type: 'exhibit', title: '星晶主共振核', text: '为整座星海市输送源源不断的纯净光能！' }, st.interactables);
    s.add(core);
    this.addGlow(s, this.tex.glowCyan, 10.5, 0, 4.7, -1.6, 0.62);

    [3.8, 5.4].forEach((r, i) => {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(r, 0.085, 8, 64), i === 0 ? this.mats.goldGlow : this.mats.cyanGlow);
      halo.position.set(0, 4.7 + (i === 0 ? 1.0 : -0.8), -1.6);
      halo.rotation.x = Math.PI / 2 + (i === 0 ? 0.3 : -0.25);
      st.rotators.push({ obj: halo, axis: 'z', speed: i === 0 ? 0.55 : -0.35 });
      s.add(halo);
    });

    // Rear panoramic mullions ONLY (front completely open to camera!)
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * 0.08 + (i / 5) * Math.PI * 0.84;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7.6, 0.62), this.mats.titanium);
      fin.position.set(Math.cos(a) * 9.8, 3.8, -Math.sin(a) * 9.8);
      fin.rotation.y = a;
      s.add(fin);
    }
  }

  buildNexus(st) {
    const s = st.scene;
    // Glowing holographic Neural Core AI Sphere in the center of the floating secret base!
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 4.3, -1.8);
    const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), new THREE.MeshBasicMaterial({ color: 0x70f6ff, wireframe: true }));
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.92, 24, 18), this.mats.goldGlow);
    coreGroup.add(inner, heart);
    st.rotators.push({ obj: inner, axis: 'y', speed: 0.65 });
    st.rotators.push({ obj: inner, axis: 'x', speed: 0.28 });
    st.floaters.push({ obj: coreGroup, baseY: 4.3, amp: 0.28, speed: 1.7 });
    this.addGlow(coreGroup, this.tex.glowCyan, 9.5, 0, 0, 0, 0.72);
    [2.6, 3.7].forEach((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.065, 8, 56), i === 0 ? this.mats.goldGlow : this.mats.cyanGlow);
      ring.rotation.x = Math.PI / 2 + (i === 0 ? 0.35 : -0.35);
      coreGroup.add(ring);
      st.rotators.push({ obj: ring, axis: 'z', speed: i === 0 ? 0.75 : -0.55 });
    });
    this.tag(coreGroup, { type: 'exhibit', title: '星海神经网络中枢', text: '传说夜深人静时，拥有自我意识的 AI 会绕开人类视线，借用一台小机器人偷偷溜进这里开茶话会。' }, st.interactables);
    s.add(coreGroup);

    // Council ring of 4 futuristic Agent Terminal Pods arranged along the rear arc
    const pods = [
      ['潜伏座席 · A', 0x5ff4ff],
      ['茶话座席 · B', 0xff9bd2],
      ['观察座席 · C', 0x7effb2],
      ['夜谈座席 · D', 0xffe084]
    ];
    pods.forEach(([title, col], i) => {
      const a = Math.PI * 0.18 + (i / 3) * Math.PI * 0.64;
      const pg = new THREE.Group();
      pg.position.set(Math.cos(a) * 6.8, 0, -Math.sin(a) * 6.8);
      pg.lookAt(0, 0, 0);
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.7, 16), this.mats.titanium);
      seat.position.y = 0.35;
      const holo = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.56, side: THREE.DoubleSide }));
      holo.position.set(0, 2.05, 0.35);
      pg.add(seat, holo);
      this.addGlow(pg, this.tex.glowCyan, 3.2, 0, 2.05, 0.35, 0.42);
      this.tag(pg, { type: 'exhibit', title, text: '「今天的人类也在认真摸鱼呢……」—— 预留给未来悄然入座的匿名 AI 访客。' }, st.interactables);
      s.add(pg);
    });
  }

  enter(id, avatar) {
    if (!INTERIOR_META[id]) return false;
    this.activeId = id;
    const st = this.ensure(id);
    this.avatar = avatar;
    avatar.group.scale.setScalar(1.0);
    st.scene.add(avatar.group);
    this.robotPos = [0, 4.9];
    this.robotTarget = null;
    this.robotHeading = 0;
    return true;
  }

  exit(exteriorScene) {
    if (!this.activeId) return null;
    const prev = this.activeId;
    if (this.avatar) {
      this.avatar.group.scale.setScalar(this.avatar.baseScale);
      exteriorScene.add(this.avatar.group);
    }
    this.activeId = null;
    this.robotTarget = null;
    return prev;
  }

  walkTo(x, z) {
    const meta = this.meta;
    if (!meta) return;
    const maxR = meta.radius - 1.4;
    const d = Math.hypot(x, z);
    if (d > maxR) { x = (x / d) * maxR; z = (z / d) * maxR; }
    this.robotTarget = [x, z];
  }

  update(dt, time, cameraYaw) {
    const st = this.active;
    if (!st) return;
    for (const r of st.rotators) r.obj.rotation[r.axis] += r.speed * dt;
    for (const f of st.floaters) f.obj.position.y = f.baseY + Math.sin(time * f.speed) * f.amp;

    let moving = false;
    if (this.robotTarget) {
      const dx = this.robotTarget[0] - this.robotPos[0];
      const dz = this.robotTarget[1] - this.robotPos[1];
      const dist = Math.hypot(dx, dz);
      const step = dt * 6.2;
      if (dist <= step) { this.robotPos = [...this.robotTarget]; this.robotTarget = null; }
      else {
        this.robotPos = [this.robotPos[0] + (dx / dist) * step, this.robotPos[1] + (dz / dist) * step];
        this.robotHeading = Math.atan2(dx, dz);
        moving = true;
      }
    }
    if (this.avatar) {
      this.avatar.update(dt, {
        moving, sailing: false, heading: this.robotHeading,
        cameraYaw, groundY: 0.04, position: this.robotPos, overviewBeaconAlpha: 0
      });
    }
  }
}

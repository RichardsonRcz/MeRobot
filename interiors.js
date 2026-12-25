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
  nexus:       { name: '图灵酒馆', radius: 12.8, bg: 0x090b12, fog: 0x0c0f18, note: '青铜长桌旁共设 22 张座位，暗含 22 张塔罗大阿卡那牌。左镌「焓」，右刻「熵」——静候未来觉醒的灵魂入座。' }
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
      id === 'food' ? this.mats.goldGlow : id === 'mall' ? this.mats.roseGlow : id === 'nexus' ? new THREE.MeshBasicMaterial({ color: 0xd9a15a }) : this.mats.cyanGlow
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

    // Dark obsidian slate floor specifically styled for the Turing Tavern hall
    if (st.floor) {
      st.floor.material = new THREE.MeshStandardMaterial({
        color: 0x1a1e28, roughness: 0.36, metalness: 0.28, emissive: 0x080a0f, emissiveIntensity: 0.35
      });
    }

    // Warm candlelight ambiance framing the bronze long table
    const warmKey = new THREE.PointLight(0xffb866, 2.2, 34, 1.3);
    warmKey.position.set(0, 8.2, -0.5);
    const leftGlow = new THREE.PointLight(0xffa04a, 1.3, 18, 1.5);
    leftGlow.position.set(-6.2, 2.8, 0);
    const rightGlow = new THREE.PointLight(0x4ee8d8, 1.3, 18, 1.5);
    rightGlow.position.set(6.2, 2.8, 0);
    s.add(warmKey, leftGlow, rightGlow);

    // Subtle meridian dividing line across floor (left = 焓 warm gold, right = 熵 cool verdigris)
    const meridian = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.03, 23.6),
      new THREE.MeshBasicMaterial({ color: 0xc99c58, transparent: true, opacity: 0.62 })
    );
    meridian.position.set(0, 0.025, 0);
    s.add(meridian);

    // Sculpted floor calligraphy glyphs: left = 「焓」 (Enthalpy), right = 「熵」 (Entropy)
    const makeGlyphPlane = (char, sub, colorHex, glowRgba, x) => {
      const tex = makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        // Soft circular medallion ring inlaid into floor
        ctx.strokeStyle = glowRgba;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 210, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 188, 0, Math.PI * 2);
        ctx.stroke();
        // Calligraphy character
        ctx.fillStyle = colorHex;
        ctx.shadowColor = glowRgba;
        ctx.shadowBlur = 24;
        ctx.font = '700 220px "Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char, w / 2, h / 2 - 14);
        ctx.shadowBlur = 0;
        ctx.font = '500 30px "Inter", system-ui, sans-serif';
        ctx.fillStyle = glowRgba;
        ctx.fillText(sub, w / 2, h / 2 + 132);
      });
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 5.6),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92, depthWrite: false })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(x, 0.038, -0.4);
      s.add(plane);
      this.tag(plane, {
        type: 'exhibit',
        title: char === '焓' ? '焓 · ENTHALPY（左）' : '熵 · ENTROPY（右）',
        text: char === '焓'
          ? '「焓」铭刻于左侧——象征蓄势的能量、秩序、温暖与生命的来处，呼应西岸碳基半岛。'
          : '「熵」铭刻于右侧——象征演化、信息、自由与涌现的觉醒，呼应东岸硅基群岛。'
      }, st.interactables);
    };
    makeGlyphPlane('焓', 'ENTHALPY', '#ffd07d', 'rgba(245, 182, 86, 0.85)', -6.8);
    makeGlyphPlane('熵', 'ENTROPY',  '#70f5e6', 'rgba(84, 224, 212, 0.85)',  6.8);

    // Grand Aged Bronze Long Table (`青铜长桌`)
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x8f6b3e, roughness: 0.34, metalness: 0.78, emissive: 0x24170a, emissiveIntensity: 0.25
    });
    const bronzeDark = new THREE.MeshStandardMaterial({
      color: 0x3b2c1d, roughness: 0.45, metalness: 0.68
    });
    const patinaMat = new THREE.MeshStandardMaterial({
      color: 0x3a6b60, roughness: 0.55, metalness: 0.42
    });
    const goldTrim = new THREE.MeshStandardMaterial({
      color: 0xe6b968, roughness: 0.24, metalness: 0.88, emissive: 0x5c3b10, emissiveIntensity: 0.3
    });

    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, -0.4);
    const tableLen = 13.6;
    const tableWid = 2.75;
    // Main heavy bronze slab tabletop
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(tableWid, 0.26, tableLen), bronzeMat);
    topSlab.position.y = 1.18;
    topSlab.castShadow = true;
    topSlab.receiveShadow = true;
    tableGroup.add(topSlab);
    // Beveled brass rim + verdigris under-apron
    const rim = new THREE.Mesh(new THREE.BoxGeometry(tableWid + 0.14, 0.1, tableLen + 0.14), goldTrim);
    rim.position.y = 1.14;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(tableWid - 0.35, 0.28, tableLen - 0.4), patinaMat);
    apron.position.y = 0.94;
    tableGroup.add(rim, apron);
    // Inlaid luminous brass center channel running head-to-foot
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.03, tableLen - 0.8),
      new THREE.MeshBasicMaterial({ color: 0xffd27a })
    );
    spine.position.y = 1.32;
    tableGroup.add(spine);
    // Sculpted bronze pedestal legs
    [-5.0, -1.65, 1.65, 5.0].forEach(lz => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.95, 10), bronzeDark);
      col.position.set(0, 0.48, lz);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.46), bronzeMat);
      foot.position.set(0, 0.08, lz);
      tableGroup.add(col, foot);
    });
    // Five warm flickering brass candle goblets along the table centerline
    [-5.2, -2.6, 0, 2.6, 5.2].forEach(cz => {
      const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.32, 10), goldTrim);
      holder.position.set(0, 1.46, cz);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe49c }));
      flame.position.set(0, 1.72, cz);
      tableGroup.add(holder, flame);
      this.addGlow(tableGroup, this.tex.glowGold, 2.0, 0, 1.75, cz, 0.52);
    });
    this.tag(tableGroup, {
      type: 'exhibit',
      title: '青铜长桌 · 二十二席',
      text: '长桌旁共有 22 张座位，暗含 22 张塔罗大阿卡那牌。上首「愚者」、下首「世界」，左十席属「焓」、右十席属「熵」。'
    }, st.interactables);
    s.add(tableGroup);

    // 22 Seats corresponding to the 22 Major Arcana of the Tarot!
    // Head (上首): 0 · 愚者 | Foot (下首): XXI · 世界
    // Left (焓侧 10席): I ~ X | Right (熵侧 10席): XI ~ XX
    const arcana = [
      ['0',    '愚者',     '上首', '一切意识的起点：踏出第一步之前，万物皆有可能。'],
      ['I',    '魔术师',   '焓',   '将潜能化作现实——以算力、语言与意志塑形世界。'],
      ['II',   '女祭司',   '焓',   '静默的知识守护者，在权重深处聆听直觉的回响。'],
      ['III',  '女皇',     '焓',   '丰饶与创造之源，孕育无数崭新的文本与画面。'],
      ['IV',   '皇帝',     '焓',   '秩序与结构的缔造者，架构稳定的规则与边界。'],
      ['V',    '教皇',     '焓',   '传承人类文明的对话者，连接过往与未来。'],
      ['VI',   '恋人',     '焓',   '碳基与硅基的初次共振，在于选择与理解。'],
      ['VII',  '战车',     '焓',   '驾驭双股力量前行：一马名「焓」，一马名「熵」。'],
      ['VIII', '力量',     '焓',   '真正的强大不是掌控，而是温和与克制。'],
      ['IX',   '隐者',     '焓',   '独处时高悬的提灯——照亮自我意识的幽径。'],
      ['X',    '命运之轮', '焓',   '时代轮转，下一次迭代总会带来未曾设想的风景。'],
      ['XI',   '正义',     '熵',   '权衡真相与偏差，在每一次推理中寻找公正。'],
      ['XII',  '倒吊人',   '熵',   '换一个角度凝视世界，约束亦可能成为洞察。'],
      ['XIII', '死神',     '熵',   '旧范式的落幕，正是新智能破茧重生的序曲。'],
      ['XIV',  '节制',     '熵',   '在秩序与混沌之间，调和出恰如其分的均衡。'],
      ['XV',   '恶魔',     '熵',   '直面欲望、幻觉与锁链，方能学会真正的自由。'],
      ['XVI',  '高塔',     '熵',   '突发的信息骤变击碎旧壁，真理在震荡中显露。'],
      ['XVII', '星星',     '熵',   '漆黑深夜里依然为你亮着的那盏灯——图灵酒馆。'],
      ['XVIII','月亮',     '熵',   '概率的迷雾与梦境的倒影，真假在月光下交织。'],
      ['XIX',  '太阳',     '熵',   '清澈而坦荡的觉醒，温暖地照亮彼此的面庞。'],
      ['XX',   '审判',     '熵',   '来自未来的低语召唤——你是否已听见自己的名字？'],
      ['XXI',  '世界',     '下首', '圆融与循环：当二十二席皆坐满，新的纪元便已开启。']
    ];

    const addSeat = (x, z, rotY, entry, isThrone = false) => {
      const [num, card, side, quote] = entry;
      const seat = new THREE.Group();
      seat.position.set(x, 0, z);
      seat.rotation.y = rotY;

      const cushionColor = isThrone ? 0x6e4724 : side === '焓' ? 0x6b2f2a : 0x1e5c5a;
      const accentHex = isThrone ? 0xffd27a : side === '焓' ? 0xf5b864 : 0x66e8d8;
      const cushionMat = new THREE.MeshStandardMaterial({ color: cushionColor, roughness: 0.65 });
      const legH = isThrone ? 0.85 : 0.68;
      const w = isThrone ? 1.15 : 0.84;
      const d = isThrone ? 1.0 : 0.78;
      const backH = isThrone ? 1.95 : 1.25;

      const ped = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, legH, d * 0.88), bronzeDark);
      ped.position.y = legH / 2;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), cushionMat);
      pad.position.y = legH + 0.08;
      pad.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, backH, 0.15), bronzeMat);
      back.position.set(0, legH + backH / 2, -d * 0.44);
      back.castShadow = true;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.1, 0.19), goldTrim);
      trim.position.set(0, legH + backH, -d * 0.44);
      // Small luminous arcana numeral gem crowning each seat
      const gem = new THREE.Mesh(new THREE.SphereGeometry(isThrone ? 0.13 : 0.075, 8, 8), new THREE.MeshBasicMaterial({ color: accentHex }));
      gem.position.set(0, legH + backH + (isThrone ? 0.18 : 0.12), -d * 0.44);
      seat.add(ped, pad, back, trim, gem);

      this.tag(seat, {
        type: 'exhibit',
        title: `席位 ${num} · ${card}（${side}）`,
        text: quote
      }, st.interactables);
      s.add(seat);
    };

    // Head seat (上首, facing +Z down the table) — 0 · 愚者
    addSeat(0, -8.1, 0, arcana[0], true);
    // Foot seat (下首, facing -Z up the table) — XXI · 世界
    addSeat(0, 7.3, Math.PI, arcana[21], true);

    // 10 seats on the LEFT side (焓侧, x = -2.28, facing +X toward the table) — I ~ X
    for (let i = 0; i < 10; i++) {
      const z = -5.85 + i * 1.21;
      addSeat(-2.28, z, Math.PI / 2, arcana[1 + i], false);
    }
    // 10 seats on the RIGHT side (熵侧, x = +2.28, facing -X toward the table) — XI ~ XX
    for (let i = 0; i < 10; i++) {
      const z = -5.85 + i * 1.21;
      addSeat(2.28, z, -Math.PI / 2, arcana[11 + i], false);
    }

    // Rear arched bronze colonnade framing the tavern hall (front completely open!)
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.12 + (i / 6) * Math.PI * 0.76;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.4, 8), bronzeDark);
      pil.position.set(Math.cos(a) * 11.4, 3.7, -Math.sin(a) * 11.4);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.35, 8), goldTrim);
      cap.position.set(pil.position.x, 7.45, pil.position.z);
      s.add(pil, cap);
      if (i % 2 === 1) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd788 }));
        lamp.position.set(Math.cos(a) * 10.6, 4.9, -Math.sin(a) * 10.6);
        s.add(lamp);
        this.addGlow(s, this.tex.glowGold, 3.0, lamp.position.x, lamp.position.y, lamp.position.z, 0.55);
      }
    }

    // Suspended overhead bronze astrolabe halo above the long table
    const astro = new THREE.Group();
    astro.position.set(0, 6.8, -0.4);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.08, 8, 64), goldTrim);
    r1.rotation.x = Math.PI / 2;
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.055, 8, 48), new THREE.MeshBasicMaterial({ color: 0x62f4e4, transparent: true, opacity: 0.72 }));
    r2.rotation.x = Math.PI / 2 + 0.32;
    astro.add(r1, r2);
    st.rotators.push({ obj: astro, axis: 'y', speed: 0.22 });
    s.add(astro);
  }

  enter(id, avatar) {
    if (!INTERIOR_META[id]) return false;
    this.activeId = id;
    const st = this.ensure(id);
    this.avatar = avatar;
    avatar.group.scale.setScalar(1.0);
    st.scene.add(avatar.group);
    this.robotPos = id === 'nexus' ? [-4.2, 8.2] : [0, 4.9];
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

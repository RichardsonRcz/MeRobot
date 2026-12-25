'use strict';

// V12.0 Hybrid 2D Illustrated World Engine (`world2d.js`):
// Renders the lush hand-illustrated 1344x756 harbour atlas on a HiDPI 2D canvas with live FX
// (ocean glints, waterfall mist, sweeping lighthouse beam, Statue of Liberty torch, crystal reef pulse,
// Turing Tavern warm amber lamps, drifting clouds, moving bullet train, sailboats, sakura/starfall,
// Day/Dusk/Night HD-2D grading, glowing route trail, and ultra-fast 2D Q-version robots ready for 1,000+ peers!).
// Seamlessly switches to the existing Three.js 3D `InteriorStage` when entering any of the 7 interiors!
const MOODS = {
  day:   { label: '晴昼', icon: 'sun',  tint: 'rgba(255,248,225,0.04)', lampAlpha: 0.16, nightAlpha: 0.0,  beamAlpha: 0.12 },
  dusk:  { label: '星暮', icon: 'sun',  tint: 'rgba(56,28,92,0.28)',    lampAlpha: 0.72, nightAlpha: 0.32, beamAlpha: 0.28 },
  night: { label: '极夜', icon: 'moon', tint: 'rgba(8,18,52,0.56)',     lampAlpha: 1.0,  nightAlpha: 0.65, beamAlpha: 0.42 }
};

function moodForCurrentHour() {
  const h = new Date().getHours();
  if (h >= 6 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}

const TERMINAL_LORE = [
  '西岸「碳基半岛」汇聚玛雅神庙、中国金瓦宫苑、古埃及金字塔与泰国金塔佛苑，雪山瀑布汇聚成河直入海峡。',
  '海峡北侧孤悬「图灵酒馆」——八角青铜大厅与铜绿穹顶下，青铜长桌旁留有 22 张暗含塔罗牌的座位，左「焓」右「熵」。',
  '东岸「硅基群岛」浓缩了上海、香港、东京、纽约、伦敦、巴黎、吉隆坡的世界名筑、乐园与完整都市生活样本。',
  '点击地图上仅有的 7 个标签建筑即可进入 3D 室内微场景，其他建筑将在后续版本逐步开放！',
  '2D 手绘大地图已为未来 1000 人同时在线做好准备，手机端也能稳稳 60 FPS 流畅漫步。'
];

// Visible curved railway loop (in normalized map % coordinates)
const RAIL_ARC_PTS = [
  [59.8, 57.5], [62.0, 65.5], [68.0, 72.5], [76.5, 79.0], [86.0, 82.5],
  [92.0, 76.0], [92.5, 65.0], [90.2, 54.0], [89.8, 43.0]
];

// Warm glowing city lamp pools visible in Dusk & Night moods ([u%, v%, radiusPx, colorRgba])
const NIGHT_LIGHTS = [
  [46.8, 30.8, 62, '255,198,96'],   // Turing Tavern main warm amber dome & windows
  [50.0, 38.2, 26, '255,204,110'],  // Tavern footbridge lanterns
  [53.4, 41.8, 26, '255,204,110'],
  [56.4, 45.2, 26, '255,204,110'],
  [46.8, 63.4, 40, '255,220,120'],  // Statue of Liberty torch
  [63.9, 80.6, 44, '255,232,140'],  // Lighthouse lantern
  [92.6, 24.5, 48, '104,242,255'],  // Crystal Reef cyan glow
  [63.6, 23.0, 34, '255,120,180'],  // Oriental Pearl Tower
  [75.8, 25.0, 34, '255,140,90'],   // Tokyo Tower
  [67.2, 22.0, 36, '110,220,255'],  // HK BoC / IFC
  [73.8, 20.5, 36, '110,210,255'],  // Shanghai Tower
  [79.5, 22.0, 32, '255,215,130'],  // Empire State
  [84.6, 30.0, 38, '150,235,255'],  // London Eye
  [85.2, 42.0, 34, '255,196,110'],  // Eiffel Tower
  [73.5, 38.8, 42, '255,175,225'],  // Disney Castle
  [79.8, 63.5, 38, '255,205,135'],  // Starlight Mall
  [73.6, 64.5, 34, '255,198,120'],  // Burger Diner & Boba Shop
  [66.0, 59.8, 34, '130,240,245'],  // Museum
  [72.2, 51.8, 36, '255,215,150'],  // Sakura School
  [26.2, 34.5, 46, '255,195,95'],   // Chinese Palace
  [31.0, 31.8, 28, '255,170,90'],   // Pagoda
  [27.8, 60.0, 42, '255,210,115'],  // Thai golden temple
  [14.2, 10.5, 28, '130,225,255'],  // Observatory dome
  [25.2, 85.0, 30, '255,180,205'],  // SW Sakura gazebo
  [41.0, 55.4, 24, '255,230,150'],  // Harbour bridge pylon W
  [52.8, 55.4, 24, '255,230,150']   // Harbour bridge pylon E
];

class XinghaiScene {
  constructor(container, hooks = {}) {
    this.container = container;
    this.hooks = hooks;
    this.moodName = 'day';
    this.weather = 'sakura';
    this.time = 0;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.emissiveMats = [];
    this.loreIndex = 0;
    this.trainBoost = 0;
    this.fountainPulse = 0;
    this.particles = [];
    this.bursts = [];
    this.clouds = [];
    this.boats = [
      { u: 38.8, v: 39.5, du: 0.45, dv: -0.18, phase: 0, bounce: 0 },
      { u: 58.2, v: 16.5, du: -0.35, dv: 0.14, phase: 2.1, bounce: 0 },
      { u: 41.2, v: 74.0, du: 0.3, dv: 0.08, phase: 4.0, bounce: 0 }
    ];

    // Public facade expected by app.js interactive handlers
    this.city = {
      boostFountains: () => { this.fountainPulse = 1.6; },
      bounceYacht: idx => { if (this.boats[idx]) this.boats[idx].bounce = 1.5; },
      nextLore: () => { const s = TERMINAL_LORE[this.loreIndex % TERMINAL_LORE.length]; this.loreIndex++; return s; }
    };

    // 2D World Camera (centered in pixel coordinates of 1344 x 756 map)
    this.target = { x: 870, y: 0, z: 425, set(x, y, z) { this.x = x; this.y = y; this.z = z; }, lerp(o, l) { this.x += (o.x - this.x) * l; this.y += (o.y - this.y) * l; this.z += (o.z - this.z) * l; }, copy(o) { this.x = o.x; this.y = o.y; this.z = o.z; }, clone() { return { ...this }; } };
    this.desiredTarget = this.target.clone();
    this.distance = 62;      // Abstract compatibility value synced from zoom
    this.desiredDistance = 62;
    this.zoom = 1.48;
    this.desiredZoom = 1.48;
    this.follow = true;
    this.overview = false;
    this.savedExteriorCam = null;
    this.robotColor = 'blue';
    this.robotEmote = null;
    this.robotEmoteUntil = 0;
    this.robotCosmetics = new Set();
    this.robotAura = '';
    this.robotScale = 1.0;

    // 2D Avatar facade matching app.js calls
    this.avatar = {
      setColor: c => { this.robotColor = c; if (this.interiorAvatar) this.interiorAvatar.setColor(c); },
      triggerEmote: (k, d = 2.6) => { this.robotEmote = k; this.robotEmoteUntil = this.time + d; if (this.interiorAvatar) this.interiorAvatar.triggerEmote(k); },
      setCosmetics: list => { this.robotCosmetics = new Set(list || []); if (this.interiorAvatar) this.interiorAvatar.setCosmetics(list); },
      setStatusAura: k => { this.robotAura = k || ''; if (this.interiorAvatar) this.interiorAvatar.setStatusAura(k); },
      spawnBurst: (colorHex, count = 12, power = 1.0) => {
        const hex = '#' + (colorHex >>> 0).toString(16).padStart(6, '0');
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
          const sp = (26 + Math.random() * 44) * power;
          this.bursts.push({ x: this.lastRobotX ?? 672, y: (this.lastRobotZ ?? 378) - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18, age: 0, life: 0.75 + Math.random() * 0.4, color: hex });
        }
      }
    };

    // HiDPI 2D Canvas
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'world2d';
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;';
    this.ctx = this.canvas.getContext('2d');
    container.prepend(this.canvas);

    // Load the gorgeous 1344x756 illustrated world atlas!
    this.mapImg = new Image();
    this.mapReady = false;
    this.mapImg.onload = () => { this.mapReady = true; };
    this.mapImg.src = 'assets/world_map.jpg';

    // Keep Three.js WebGL renderer lazily hidden for our 7 handcrafted 3D interiors!
    this.renderer = null;
    this.scene3d = null;
    this.camera = null;
    this.interiors = { activeId: null, meta: null };
    this.interiorAvatar = null;
    this.remoteAvatars = new Map();
    this.inIntFlag = false;
    this.yaw = 0; this.desiredYaw = 0; this.pitch = 0.68; this.desiredPitch = 0.68;
    this.raycaster = null;

    this.initWeatherAndClouds();
    this.bindControls();
    this.resize();
    this.applyMood(this.moodName);
  }

  get inInterior() { return this.inIntFlag; }

  ensureThreeForInteriors() {
    if (this.renderer) return;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;touch-action:none;';
    this.container.prepend(this.renderer.domElement);

    this.scene3d = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, this.container.clientWidth / Math.max(1, this.container.clientHeight), 0.5, 220);

    const tex = {
      plaza: Textures.plazaTiles(),
      glowCyan: Textures.glowSprite('rgba(255,255,255,0.9)', 'rgba(95,240,255,0.45)', 'rgba(40,180,255,0)'),
      glowGold: Textures.glowSprite('rgba(255,255,255,0.9)', 'rgba(255,220,130,0.48)', 'rgba(255,180,60,0)'),
      glowRose: Textures.glowSprite('rgba(255,255,255,0.9)', 'rgba(255,152,208,0.46)', 'rgba(255,90,170,0)'),
      holoCyan: Textures.holoRing('#5ff2ff', '#a8ffff'),
      holoGold: Textures.holoRing('#ffe188', '#5ff2ff')
    };
    const mats = {
      titanium: new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.28, metalness: 0.22 }),
      titaniumDark: new THREE.MeshStandardMaterial({ color: 0x4b688f, roughness: 0.36, metalness: 0.52 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xf7d282, roughness: 0.22, metalness: 0.85, emissive: 0x825918, emissiveIntensity: 0.28 }),
      coral: new THREE.MeshStandardMaterial({ color: 0xff7078, roughness: 0.36, metalness: 0.18 }),
      glassClear: new THREE.MeshStandardMaterial({ color: 0x88e6ff, roughness: 0.08, transparent: true, opacity: 0.52 }),
      glassSapphire: new THREE.MeshStandardMaterial({ color: 0x3b9eff, roughness: 0.08, transparent: true, opacity: 0.76 }),
      glassTeal: new THREE.MeshStandardMaterial({ color: 0x2fd6bc, roughness: 0.1, transparent: true, opacity: 0.82 }),
      cyanGlow: new THREE.MeshBasicMaterial({ color: 0x62f4ff }),
      goldGlow: new THREE.MeshBasicMaterial({ color: 0xffe28a }),
      roseGlow: new THREE.MeshBasicMaterial({ color: 0xff94d4 }),
      mintGlow: new THREE.MeshBasicMaterial({ color: 0x6fffd4 })
    };
    this.mats3d = mats;
    this.tex3d = tex;
    this.interiors = new InteriorStage(mats, tex);
    this.interiorAvatar = new RobotAvatar(mats, tex.glowCyan, this.robotColor, 1.0);
    this.interiorAvatar.setCosmetics([...this.robotCosmetics]);
    this.interiorAvatar.setStatusAura(this.robotAura);
    this.raycaster = new THREE.Raycaster();
  }

  initWeatherAndClouds() {
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: Math.random() * 1344, y: 40 + Math.random() * 640, r: 45 + Math.random() * 55, speed: 5 + Math.random() * 6, alpha: 0.16 + Math.random() * 0.1 });
    }
    for (let i = 0; i < 90; i++) {
      this.particles.push({ x: Math.random() * 1344, y: Math.random() * 756, vx: 12 + Math.random() * 18, vy: 18 + Math.random() * 22, r: 2 + Math.random() * 2.5, ph: Math.random() * 6.28 });
    }
  }

  setRobotColor(c) { this.avatar.setColor(c); }
  triggerEmote(k, d = 2.6) { this.avatar.triggerEmote(k, d); }
  setCosmetics(list) { this.avatar.setCosmetics(list); }
  setStatusAura(k) { this.avatar.setStatusAura(k); }
  boostTrain() { this.trainBoost = 2.8; }
  setWeather(mode) { this.weather = mode; }

  applyMood(moodKey) {
    if (!Object.hasOwn(MOODS, moodKey)) return;
    this.moodName = moodKey;
    document.body.dataset.mood = moodKey;
  }

  enterInterior(id) {
    this.ensureThreeForInteriors();
    if (this.inIntFlag) this.interiors.exit(this.scene3d);
    else this.savedExteriorCam = { x: this.desiredTarget.x, z: this.desiredTarget.z, zoom: this.desiredZoom, follow: this.follow };
    const ok = this.interiors.enter(id, this.interiorAvatar);
    if (!ok) return false;
    this.inIntFlag = true;
    this.follow = false;
    this.overview = false;
    this.canvas.style.display = 'none';
    this.renderer.domElement.style.display = 'block';
    this.desiredTarget.set(0, id === 'nexus' ? 1.5 : 2.5, id === 'nexus' ? -0.4 : -0.6);
    this.target.copy(this.desiredTarget);
    this.desiredDistance = id === 'nexus' ? 35.5 : 28.5;
    this.distance = this.desiredDistance;
    this.desiredYaw = 0; this.yaw = 0;
    this.desiredPitch = id === 'nexus' ? 0.68 : 0.4; this.pitch = this.desiredPitch;
    this.updateCamera(true);
    return true;
  }

  exitInterior() {
    if (!this.inIntFlag) return null;
    const prev = this.interiors.exit(this.scene3d);
    this.inIntFlag = false;
    this.renderer.domElement.style.display = 'none';
    this.canvas.style.display = 'block';
    if (this.savedExteriorCam) {
      this.desiredTarget.set(this.savedExteriorCam.x, 0, this.savedExteriorCam.z);
      this.desiredZoom = this.savedExteriorCam.zoom;
      this.follow = this.savedExteriorCam.follow;
      this.updateCamera(true);
    }
    return prev;
  }

  resize() {
    const w = this.container.clientWidth, h = Math.max(1, this.container.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
    this.vw = w; this.vh = h;
    this.minZoom = Math.max(w / worldBounds.width, h / worldBounds.depth);
    this.maxZoom = Math.max(this.minZoom * 3.4, 2.8);
    if (this.desiredZoom < this.minZoom) this.desiredZoom = this.zoom = this.minZoom;
    if (this.renderer) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }

  clampCamera(pos, zoom) {
    const halfW = this.vw / (2 * zoom);
    const halfH = this.vh / (2 * zoom);
    pos.x = halfW >= worldBounds.width / 2 ? worldBounds.width / 2 : Math.max(halfW, Math.min(worldBounds.width - halfW, pos.x));
    pos.z = halfH >= worldBounds.depth / 2 ? worldBounds.depth / 2 : Math.max(halfH, Math.min(worldBounds.depth - halfH, pos.z));
  }

  zoomBy(factor) {
    if (this.inIntFlag) {
      this.desiredDistance = Math.max(12, Math.min(38, this.desiredDistance * factor));
      return;
    }
    this.desiredZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.desiredZoom / factor));
    this.overview = this.desiredZoom <= this.minZoom * 1.12;
  }

  lookAt([x, z], dist = null) {
    if (this.inIntFlag) return;
    this.follow = false;
    this.desiredTarget.set(x, 0, z);
    if (dist !== null && dist < 80) this.desiredZoom = Math.min(this.maxZoom, Math.max(this.minZoom * 1.5, this.desiredZoom));
    this.overview = false;
    this.clampCamera(this.desiredTarget, this.desiredZoom);
  }

  showCity() {
    if (this.inIntFlag) return;
    this.follow = false;
    this.overview = true;
    this.desiredTarget.set(worldBounds.width / 2, 0, worldBounds.depth / 2);
    this.desiredZoom = this.minZoom;
    this.clampCamera(this.desiredTarget, this.desiredZoom);
  }

  locate([x, z]) {
    if (this.inIntFlag) {
      this.desiredTarget.set(this.interiors.robotPos[0], 2.2, this.interiors.robotPos[1]);
      this.desiredDistance = 24;
      return;
    }
    this.follow = true;
    this.overview = false;
    this.desiredTarget.set(x, 0, z);
    this.desiredZoom = Math.max(this.minZoom * 1.45, Math.min(this.maxZoom, this.desiredZoom));
    this.clampCamera(this.desiredTarget, this.desiredZoom);
  }

  updateCamera(snap = false) {
    if (this.inIntFlag) {
      const l = snap ? 1 : 0.12;
      this.target.lerp(this.desiredTarget, l);
      this.distance += (this.desiredDistance - this.distance) * l;
      this.yaw += (this.desiredYaw - this.yaw) * l;
      this.pitch += (this.desiredPitch - this.pitch) * l;
      const h = Math.cos(this.pitch) * this.distance;
      this.camera.position.set(this.target.x + Math.sin(this.yaw) * h, this.target.y + Math.sin(this.pitch) * this.distance, this.target.z + Math.cos(this.yaw) * h);
      this.camera.lookAt(this.target.x, this.target.y, this.target.z);
      return;
    }
    const l = snap ? 1 : 0.14;
    this.zoom += (this.desiredZoom - this.zoom) * l;
    this.clampCamera(this.desiredTarget, this.zoom);
    this.target.x += (this.desiredTarget.x - this.target.x) * l;
    this.target.z += (this.desiredTarget.z - this.target.z) * l;
    this.clampCamera(this.target, this.zoom);
    this.overview = this.zoom <= this.minZoom * 1.12;
    this.distance = Math.max(18, 120 / this.zoom);
  }

  project(x, y, z) {
    if (this.inIntFlag) {
      const v = new THREE.Vector3(x, y, z).project(this.camera);
      if (v.z > 1 || v.z < -1) return null;
      return [(v.x * 0.5 + 0.5) * this.vw, (-v.y * 0.5 + 0.5) * this.vh, v.z];
    }
    const sx = (x - this.target.x) * this.zoom + this.vw / 2;
    const sy = (z - this.target.z) * this.zoom + this.vh / 2 - y * this.zoom * 5.2;
    return [sx, sy, 0];
  }

  screenToMap(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    return [
      (clientX - r.left - this.vw / 2) / this.zoom + this.target.x,
      (clientY - r.top - this.vh / 2) / this.zoom + this.target.z
    ];
  }

  robotWorldPos(walker) {
    if (this.inIntFlag) return [this.interiors.robotPos[0], 0.04, this.interiors.robotPos[1]];
    return [walker.position[0], 0, walker.position[1]];
  }

  handleTap2D(clientX, clientY) {
    const [mx, mz] = this.screenToMap(clientX, clientY);
    // 1. Check clickable enterable landmarks first
    for (const [id, place] of Object.entries(places)) {
      if (!place.interior) continue;
      const [ax, az] = place.anchor;
      const [px2, pz2] = [place.pin[0], place.pin[2]];
      if (Math.hypot(mx - ax, mz - az) < 34 || Math.hypot(mx - px2, mz - pz2) < 38) {
        this.hooks.onInteract?.({ type: 'landmark', place: id, interior: place.interior });
        return;
      }
    }
    // 2. Check boats
    for (let i = 0; i < this.boats.length; i++) {
      const b = this.boats[i];
      if (Math.hypot(mx - b.u * 13.44, mz - b.v * 7.56) < 28) {
        this.hooks.onInteract?.({ type: 'yacht', idx: i });
        return;
      }
    }
    // 3. Check nearest road landmark to walk to!
    let best = null, bestD = 90;
    for (const [id, place] of Object.entries(places)) {
      const d = Math.hypot(mx - place.anchor[0], mz - place.anchor[1]);
      if (d < bestD) { bestD = d; best = id; }
    }
    if (best) this.hooks.onInteract?.({ type: 'landmark', place: best, interior: places[best].interior });
    else this.hooks.onInteract?.({ type: 'terminal' });
  }

  bindControls() {
    const pointers = new Map();
    let down = null, moved = false, lastPinch = 0;
    const onDown = e => {
      if (this.inIntFlag) return;
      this.canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) { down = { x: e.clientX, y: e.clientY }; moved = false; this.canvas.style.cursor = 'grabbing'; }
      else if (pointers.size === 2) {
        const pts = [...pointers.values()]; lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };
    const onMove = e => {
      if (this.inIntFlag || !pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) moved = true;
        if (moved) {
          this.follow = false;
          this.desiredTarget.x -= dx / this.zoom;
          this.desiredTarget.z -= dy / this.zoom;
          this.clampCamera(this.desiredTarget, this.desiredZoom);
        }
      } else if (pointers.size === 2) {
        moved = true;
        const pts = [...pointers.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinch > 0) this.desiredZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.desiredZoom * (d / lastPinch)));
        lastPinch = d;
      }
    };
    const onUp = e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      this.canvas.style.cursor = 'grab';
      if (pointers.size === 0 && !moved && down) this.handleTap2D(e.clientX, e.clientY);
    };
    this.canvas.addEventListener('pointerdown', onDown);
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('pointercancel', onUp);
    this.canvas.addEventListener('wheel', e => {
      if (this.inIntFlag) return;
      e.preventDefault();
      this.zoomBy(e.deltaY > 0 ? 1.14 : 0.88);
    }, { passive: false });

    // Delegate interior clicks & orbit drag directly to container when inside 3D rooms
    let intDrag = null, intMoved = false;
    this.container.addEventListener('pointerdown', e => {
      if (!this.inIntFlag || e.target !== this.renderer?.domElement) return;
      intDrag = { x: e.clientX, y: e.clientY, yaw: this.desiredYaw, pitch: this.desiredPitch, btn: e.button };
      intMoved = false;
    });
    window.addEventListener('pointermove', e => {
      if (!this.inIntFlag || !intDrag) return;
      const dx = e.clientX - intDrag.x, dy = e.clientY - intDrag.y;
      if (Math.hypot(dx, dy) > 5) intMoved = true;
      if (intMoved) {
        this.desiredYaw = intDrag.yaw - dx * 0.006;
        this.desiredPitch = Math.max(0.24, Math.min(1.18, intDrag.pitch + dy * 0.005));
      }
    });
    window.addEventListener('pointerup', e => {
      if (!this.inIntFlag || !intDrag) return;
      const click = !intMoved;
      intDrag = null;
      if (!click || !this.interiors?.active) return;
      const r = this.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.interiors.active.scene.children, true);
      for (const h of hits) {
        if (h.object.userData.interact) { this.hooks.onInteract?.(h.object.userData.interact); return; }
        if (h.object.userData.isFloor) { this.interiors.walkTo(h.point.x, h.point.z); return; }
      }
    });
    window.addEventListener('resize', () => this.resize());
  }

  triggerRemoteEmote(uid, kind) {
    const e = this.remoteAvatars.get(uid);
    if (e && this.inIntFlag) e.avatar.triggerEmote(kind);
  }

  getRemoteProjections(peers) {
    const list = [];
    if (!peers || (this.overview && !this.inIntFlag)) return list;
    const curInt = this.inIntFlag ? this.interiors.activeId : null;
    for (const [uid, peer] of peers) {
      if ((peer.interior || null) !== curInt) continue;
      if (this.inIntFlag) {
        const entry = this.remoteAvatars.get(uid);
        if (!entry) continue;
        const head = this.project(entry.x, 4.1, entry.z);
        if (head) list.push({ uid, peer, head });
      } else {
        const head = this.project(peer.x, 6.2, peer.z);
        if (head) list.push({ uid, peer, head });
      }
    }
    return list;
  }

  syncRemote3D(peers, dt) {
    if (!this.inIntFlag || !this.interiors?.active) return;
    const curInt = this.interiors.activeId;
    const activeIds = new Set();
    if (peers) for (const [uid, peer] of peers) {
      activeIds.add(uid);
      if ((peer.interior || null) !== curInt) continue;
      let entry = this.remoteAvatars.get(uid);
      if (!entry) {
        const av = new RobotAvatar(this.mats3d, this.tex3d.glowCyan, peer.color, 0.96);
        this.interiors.active.scene.add(av.group);
        entry = { avatar: av, x: peer.x, z: peer.z, heading: peer.heading };
        this.remoteAvatars.set(uid, entry);
      }
      entry.x += (peer.x - entry.x) * Math.min(1, dt * 8);
      entry.z += (peer.z - entry.z) * Math.min(1, dt * 8);
      entry.avatar.update(dt, { moving: peer.moving, sailing: false, heading: peer.heading, cameraYaw: this.yaw, groundY: 0.04, position: [entry.x, entry.z], overviewBeaconAlpha: 0 });
    }
    for (const [uid, entry] of [...this.remoteAvatars.entries()]) {
      if (!activeIds.has(uid)) { entry.avatar.group.parent?.remove(entry.avatar.group); this.remoteAvatars.delete(uid); }
    }
  }

  drawRobot2D(ctx, x, z, colorKey, opts = {}) {
    const fill = colors[colorKey]?.[1] ?? '#31b0ff';
    const bob = opts.moving ? Math.sin(this.time * 12) * 2.2 : Math.sin(this.time * 3.2 + (opts.seed || 0)) * 1.4;
    const scale = opts.scale || 1;
    const emote = opts.emote;

    ctx.save();
    ctx.translate(x, z);
    ctx.scale(scale, scale);

    // Status aura ring under robot feet
    if (opts.aura && typeof STATUS_AURAS !== 'undefined' && STATUS_AURAS[opts.aura]) {
      const hex = '#' + STATUS_AURAS[opts.aura].color.toString(16).padStart(6, '0');
      ctx.save(); ctx.strokeStyle = hex; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.72 + Math.sin(this.time * 4) * 0.18;
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 7, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    // Soft contact shadow
    ctx.fillStyle = 'rgba(20,30,45,0.32)';
    ctx.beginPath(); ctx.ellipse(0, 2, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();

    // Hydrofoil boat when crossing sea ferries
    if (opts.sailing) {
      ctx.fillStyle = '#f8fbff'; ctx.strokeStyle = '#38628a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#62f4ff'; ctx.beginPath(); ctx.arc(0, 1, 18, 0.2, Math.PI - 0.2); ctx.stroke();
    }

    ctx.translate(0, bob - (opts.sailing ? 3 : 0));

    // Double golden halo cosmetic
    if (opts.cosmetics?.has?.('double_halo') || (Array.isArray(opts.cosmetics) && opts.cosmetics.includes('double_halo'))) {
      ctx.strokeStyle = '#ffe084'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, -32, 11, 3.6, 0.2, 0, Math.PI * 2); ctx.stroke();
    }

    // Cute rounded torso
    ctx.fillStyle = '#f4f7fb'; ctx.strokeStyle = '#2d4563'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-7, -14, 14, 12, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(0, -8, 2.6, 0, Math.PI * 2); ctx.fill();

    // Wave / Cheer arms
    if (emote === 'wave' || emote === 'cheer') {
      ctx.strokeStyle = fill; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-7, -11); ctx.lineTo(-12, emote === 'cheer' ? -22 : -18 + Math.sin(this.time * 16) * 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -11); ctx.lineTo(12, emote === 'cheer' ? -22 : -6); ctx.stroke();
    }

    // Big adorable rounded head
    ctx.fillStyle = '#fbfdff'; ctx.strokeStyle = '#29405c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-11, -29, 22, 16, 7); ctx.fill(); ctx.stroke();
    // Ear pods
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.roundRect(-13.5, -24, 3.2, 7, 1.5); ctx.fill();
    ctx.beginPath(); ctx.roundRect(10.3, -24, 3.2, 7, 1.5); ctx.fill();
    // Dark visor screen + animated glowing eyes
    ctx.fillStyle = '#14243b';
    ctx.beginPath(); ctx.roundRect(-8.2, -26.2, 16.4, 10.4, 4); ctx.fill();
    ctx.fillStyle = '#70f6ff';
    if (emote === 'rest') {
      ctx.fillRect(-5.2, -21.2, 3.6, 1.4); ctx.fillRect(1.6, -21.2, 3.6, 1.4);
    } else if (Math.sin(this.time * 1.4 + (opts.seed || 0)) > 0.96) {
      ctx.fillRect(-5.2, -21.2, 3.4, 1.2); ctx.fillRect(1.8, -21.2, 3.4, 1.2);
    } else {
      ctx.beginPath(); ctx.ellipse(-3.5, -21.2, 1.8, 2.5, 0, 0, Math.PI * 2); ctx.ellipse(3.5, -21.2, 1.8, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Companion mini drone cosmetic
    if (opts.cosmetics?.has?.('drone') || (Array.isArray(opts.cosmetics) && opts.cosmetics.includes('drone'))) {
      const dx = Math.cos(this.time * 2.5) * 18, dy = -26 + Math.sin(this.time * 4) * 3;
      ctx.fillStyle = '#ffe084'; ctx.beginPath(); ctx.arc(dx, dy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  render(walker, dt, peers = null) {
    this.time += this.reducedMotion ? dt * 0.15 : dt;
    this.trainBoost = Math.max(0, this.trainBoost - dt * 1.1);
    this.fountainPulse = Math.max(0, this.fountainPulse - dt * 1.2);
    if (this.follow && !this.inIntFlag) this.desiredTarget.set(walker.position[0], 0, walker.position[1]);
    this.updateCamera(false);

    if (this.inIntFlag) {
      this.syncRemote3D(peers, dt);
      this.interiors.update(dt, this.time, this.yaw);
      this.renderer.render(this.interiors.active.scene, this.camera);
      return;
    }

    const ctx = this.ctx, mood = MOODS[this.moodName];
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = '#256c8f';
    ctx.fillRect(0, 0, this.vw, this.vh);

    // Apply camera transform
    ctx.translate(this.vw / 2, this.vh / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.target.x, -this.target.z);

    // 1. Crisp illustrated 1344x756 harbour atlas!
    if (this.mapReady) ctx.drawImage(this.mapImg, 0, 0, worldBounds.width, worldBounds.depth);

    // 2. Subtle animated ocean shimmer glints
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 197 + 440) % 420) + 340;
      const gy = ((i * 131 + 140) % 520) + 90;
      const a = 0.25 + 0.75 * Math.max(0, Math.sin(this.time * 2.2 + i * 1.7));
      ctx.globalAlpha = a * 0.35;
      ctx.fillRect(gx, gy, 10, 2);
    }
    ctx.globalAlpha = 1;

    // 3. Moving sailboats across Victoria Strait
    for (const b of this.boats) {
      b.bounce = Math.max(0, b.bounce - dt * 1.8);
      const bx = b.u * 13.44 + Math.sin(this.time * 0.16 + b.phase) * 18;
      const by = b.v * 7.56 + Math.cos(this.time * 0.2 + b.phase) * 8 + Math.sin(this.time * 12) * b.bounce * 3;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(0, 5, 11, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9ee'; ctx.strokeStyle = '#5c4632'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(6, 2); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9c6842'; ctx.beginPath(); ctx.roundRect(-7, 2, 14, 4, 2); ctx.fill();
      ctx.restore();
    }

    // 4. Sweeping Lighthouse Beam at SW port tip!
    const lx = 63.9 * 13.44, ly = 80.6 * 7.56;
    const beamAngle = this.time * 0.65;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(beamAngle);
    const bg = ctx.createLinearGradient(0, 0, 140, 0);
    bg.addColorStop(0, `rgba(255,244,175,${mood.beamAlpha})`);
    bg.addColorStop(1, 'rgba(255,244,175,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(140, -24); ctx.lineTo(140, 24); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    ctx.restore();

    // 5. Animated glowing high-speed bullet train pulse gliding along curved track!
    const tPos = ((this.time * 0.08 * (1 + this.trainBoost)) % 1 + 1) % 1;
    const segF = tPos * (RAIL_ARC_PTS.length - 1);
    const si = Math.floor(segF), frac = segF - si;
    const pA = RAIL_ARC_PTS[si], pB = RAIL_ARC_PTS[Math.min(RAIL_ARC_PTS.length - 1, si + 1)];
    const tx = (pA[0] + (pB[0] - pA[0]) * frac) * 13.44, ty = (pA[1] + (pB[1] - pA[1]) * frac) * 7.56;
    ctx.save(); ctx.fillStyle = 'rgba(130,245,255,0.85)'; ctx.shadowColor = '#5ef2ff'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(tx, ty, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // 6. Active navigation route line & pulsing destination ring
    if (walker.route.length) {
      ctx.save(); ctx.strokeStyle = 'rgba(98,244,255,0.82)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -this.time * 36;
      ctx.beginPath(); ctx.moveTo(walker.position[0], walker.position[1]);
      for (const n of walker.route) ctx.lineTo(roads[n][0], roads[n][1]);
      ctx.stroke(); ctx.restore();
      const dst = roads[walker.destination];
      if (dst) {
        const pr = 11 + Math.sin(this.time * 5) * 4;
        ctx.strokeStyle = '#62f4ff'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(dst[0], dst[1], pr, pr * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // 7. Depth-sorted robots (self + remote online visitors — ready for 1,000 live peers!)
    const drawList = [];
    if (peers) for (const [uid, p] of peers) {
      if (p.interior) continue;
      drawList.push({ x: p.x, z: p.z, color: p.color, moving: p.moving, sailing: p.sailing, aura: p.active_status, cosmetics: p.cosmetics, seed: uid.length });
    }
    this.lastRobotX = walker.position[0]; this.lastRobotZ = walker.position[1];
    drawList.push({
      x: walker.position[0], z: walker.position[1], color: this.robotColor,
      moving: walker.moving, sailing: walker.sailing, aura: this.robotAura,
      cosmetics: this.robotCosmetics, emote: this.time < this.robotEmoteUntil ? this.robotEmote : null,
      scale: 1.08, seed: 0.7
    });
    drawList.sort((a, b) => a.z - b.z);
    for (const r of drawList) this.drawRobot2D(ctx, r.x, r.z, r.color, r);

    // 8. Click particle bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i]; b.age += dt;
      if (b.age >= b.life) { this.bursts.splice(i, 1); continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 45 * dt;
      ctx.globalAlpha = 1 - b.age / b.life; ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 9. HD-2D Dusk / Night atmospheric grading + glowing warm city lanterns!
    if (mood.nightAlpha > 0) {
      ctx.fillStyle = mood.tint;
      ctx.fillRect(0, 0, worldBounds.width, worldBounds.depth);
    }
    if (mood.lampAlpha > 0.1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [lu, lv, lr, rgb] of NIGHT_LIGHTS) {
        const lx2 = lu * 13.44, ly2 = lv * 7.56;
        const pulse = 0.9 + Math.sin(this.time * 2.4 + lu) * 0.1;
        const g = ctx.createRadialGradient(lx2, ly2, 2, lx2, ly2, lr * pulse);
        g.addColorStop(0, `rgba(${rgb},${0.45 * mood.lampAlpha})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx2, ly2, lr * pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 10. Gentle ultra-soft drifting clouds (subtle daylight puffs only!)
    if (mood.nightAlpha < 0.45) {
      for (const c of this.clouds) {
        c.x = (c.x + c.speed * dt) % (worldBounds.width + 240);
        const cx = c.x - 120, cy = c.y;
        const a = c.alpha * (1 - mood.nightAlpha * 2.0) * 0.65;
        const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, c.r);
        cg.addColorStop(0, `rgba(255,255,255,${a})`);
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, c.r, c.r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 11. Sakura petals / Starfall weather layer
    if (this.weather !== 'clear') {
      for (const p of this.particles) {
        const mul = this.weather === 'starfall' ? 2.4 : 1;
        p.x = (p.x + p.vx * mul * dt) % worldBounds.width;
        p.y = (p.y + p.vy * mul * dt) % worldBounds.depth;
        if (this.weather === 'sakura') {
          ctx.fillStyle = 'rgba(255,192,220,0.85)';
          ctx.beginPath(); ctx.ellipse(p.x + Math.sin(this.time * 2 + p.ph) * 8, p.y, p.r * 1.4, p.r * 0.75, this.time + p.ph, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(180,235,255,0.85)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 10, p.y - 12); ctx.stroke();
        }
      }
    }

    ctx.restore();
  }
}

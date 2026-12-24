'use strict';

// Real-time Three.js 2.5D next-gen future/fantasy/sci-fi city renderer for Xinghai City.
const MOODS = {
  day: {
    label: '晴昼',
    icon: 'sun',
    skyTop: 0x1674d6, skyMid: 0x5ccdf9, skyHorizon: 0xe6f8ff,
    sunDir: [0.5, 0.65, 0.58], sunColor: 0xfff8e8, sunGlow: 0xffeab8,
    keyColor: 0xfff9ee, keyInt: 2.55,
    hemiSky: 0xa6e8ff, hemiGround: 0x4b94ad, hemiInt: 1.32,
    rimColor: 0x70efff, rimInt: 0.72,
    fogColor: 0xc9effd, fogDensity: 0.0029,
    waterDeep: 0x0f72b8, waterShallow: 0x2de6f0, waterSpec: 0xfff8e0,
    emissiveBoost: 0.5, auroraAlpha: 0.0, starAlpha: 0.0,
    exposure: 1.12, beamAlpha: 0.06, groundLight: 0.45
  },
  dusk: {
    label: '星暮',
    icon: 'sun',
    skyTop: 0x1d256b, skyMid: 0x6e4ea8, skyHorizon: 0xffa68e,
    sunDir: [-0.54, 0.46, 0.7], sunColor: 0xffd2a8, sunGlow: 0xff8ea8,
    keyColor: 0xffd6b5, keyInt: 2.25,
    hemiSky: 0xa6a2ff, hemiGround: 0x324f78, hemiInt: 1.18,
    rimColor: 0x5ef0ff, rimInt: 1.15,
    fogColor: 0x5a5896, fogDensity: 0.0033,
    waterDeep: 0x0f326e, waterShallow: 0x28b8d4, waterSpec: 0xffd8a8,
    emissiveBoost: 1.22, auroraAlpha: 0.34, starAlpha: 0.55,
    exposure: 1.18, beamAlpha: 0.16, groundLight: 0.85
  },
  night: {
    label: '极夜',
    icon: 'moon',
    skyTop: 0x050b1f, skyMid: 0x0c214a, skyHorizon: 0x194775,
    sunDir: [0.46, 0.58, 0.68], sunColor: 0xa8ddff, sunGlow: 0x52f2d2,
    keyColor: 0x90cbff, keyInt: 1.55,
    hemiSky: 0x4278c4, hemiGround: 0x122c4a, hemiInt: 0.92,
    rimColor: 0x4ef7e6, rimInt: 1.38,
    fogColor: 0x0e2648, fogDensity: 0.0034,
    waterDeep: 0x061f47, waterShallow: 0x15a2bd, waterSpec: 0x70f5ff,
    emissiveBoost: 1.85, auroraAlpha: 0.92, starAlpha: 0.95,
    exposure: 1.24, beamAlpha: 0.28, groundLight: 1.15
  }
};

class XinghaiScene {
  constructor(container) {
    this.container = container;
    this.moodName = 'dusk';
    this.time = 0;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.emissiveMats = [];
    this.rotators = [];
    this.floaters = [];
    this.trees = [];
    this.fountainJets = [];
    this.avCrafts = [];
    this.yachts = [];
    this.wakeRings = [];
    this.wakeTimer = 0;
    this.routeBeads = [];
    this.routeLine = null;
    this.targetRing = null;
    this.lastRouteKey = '';
    this.robotColor = 'blue';
    this.robotBlink = false;
    this.visorTexNormal = null;
    this.visorTexBlink = null;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = MOODS.dusk.exposure;
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.prepend(this.renderer.domElement);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(MOODS.dusk.fogColor, MOODS.dusk.fogDensity);

    this.camera = new THREE.PerspectiveCamera(34, container.clientWidth / Math.max(1, container.clientHeight), 0.5, 900);

    // Camera rig state (heroic 2.5D framing fitting full Crystal Spire + halo rings + pins cleanly!)
    this.target = new THREE.Vector3(46, 4.5, -2.5);
    this.desiredTarget = this.target.clone();
    this.distance = 98;
    this.desiredDistance = 98;
    this.yaw = -0.14;
    this.desiredYaw = -0.14;
    this.pitch = 0.56;
    this.desiredPitch = 0.56;
    this.minDistance = 24;
    this.maxDistance = 195;
    this.follow = true;
    this.overview = false;
    this.pointers = new Map();
    this.dragMoved = false;

    // Shared textures & materials
    this.tex = {
      glassAzure: Textures.glassFacade('azure'),
      glassRose: Textures.glassFacade('rose'),
      glassTeal: Textures.glassFacade('teal'),
      glassGold: Textures.glassFacade('gold'),
      titanium: Textures.titaniumPanels(),
      plaza: Textures.plazaTiles(),
      grass: Textures.grassVelvet(),
      seawall: Textures.seawallStone(),
      holoCyan: Textures.holoRing('#5ff2ff', '#a8ffff'),
      holoGold: Textures.holoRing('#ffe188', '#5ff2ff'),
      holoRose: Textures.holoRing('#ff9bd2', '#ffe0a8'),
      glowCyan: Textures.glowSprite('#ffffff', '#5ef2ff', 'rgba(40,180,255,0)'),
      glowGold: Textures.glowSprite('#ffffff', '#ffdf88', 'rgba(255,180,60,0)'),
      glowRose: Textures.glowSprite('#ffffff', '#ff98cf', 'rgba(255,90,170,0)'),
      path: Textures.pathDeck()
    };

    this.mats = {
      titanium: new THREE.MeshStandardMaterial({ map: this.tex.titanium, color: 0xffffff, roughness: 0.28, metalness: 0.22, emissive: 0x243b5e, emissiveIntensity: 0.14 }),
      titaniumDark: new THREE.MeshStandardMaterial({ color: 0x4b688f, roughness: 0.36, metalness: 0.52 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xf7d282, roughness: 0.22, metalness: 0.85, emissive: 0x825918, emissiveIntensity: 0.28 }),
      roseGold: new THREE.MeshStandardMaterial({ color: 0xf5bbd0, roughness: 0.24, metalness: 0.7, emissive: 0x6b2c4c, emissiveIntensity: 0.24 }),
      coral: new THREE.MeshStandardMaterial({ color: 0xff7078, roughness: 0.36, metalness: 0.18, emissive: 0x401218, emissiveIntensity: 0.12 }),
      glassClear: new THREE.MeshStandardMaterial({ color: 0x88e6ff, roughness: 0.08, metalness: 0.32, transparent: true, opacity: 0.52, emissive: 0x1e7ab8, emissiveIntensity: 0.34 }),
      glassSapphire: new THREE.MeshStandardMaterial({ color: 0x3b9eff, roughness: 0.08, metalness: 0.45, transparent: true, opacity: 0.76, emissive: 0x1465c2, emissiveIntensity: 0.44 }),
      glassTeal: new THREE.MeshStandardMaterial({ color: 0x2fd6bc, roughness: 0.1, metalness: 0.38, transparent: true, opacity: 0.82, emissive: 0x107a72, emissiveIntensity: 0.4 }),
      grass: new THREE.MeshStandardMaterial({ map: this.tex.grass, roughness: 0.82, metalness: 0.0 }),
      sand: new THREE.MeshStandardMaterial({ color: 0xf5e7c6, roughness: 0.88, metalness: 0.0 }),
      plaza: new THREE.MeshStandardMaterial({ map: this.tex.plaza.map, emissiveMap: this.tex.plaza.emissiveMap, emissive: 0x4ee8ff, emissiveIntensity: 0.38, roughness: 0.3, metalness: 0.16 }),
      path: new THREE.MeshStandardMaterial({ map: this.tex.path.map, emissiveMap: this.tex.path.emissiveMap, emissive: 0x4ceeff, emissiveIntensity: 0.52, roughness: 0.32, metalness: 0.18 }),
      seawall: new THREE.MeshStandardMaterial({ map: this.tex.seawall, roughness: 0.42, metalness: 0.2 }),
      cyanGlow: new THREE.MeshBasicMaterial({ color: 0x62f4ff }),
      goldGlow: new THREE.MeshBasicMaterial({ color: 0xffe28a }),
      roseGlow: new THREE.MeshBasicMaterial({ color: 0xff94d4 }),
      mintGlow: new THREE.MeshBasicMaterial({ color: 0x6fffd4 })
    };
    this.emissiveMats.push(
      { mat: this.mats.plaza, base: 0.42 },
      { mat: this.mats.path, base: 0.65 },
      { mat: this.mats.glassClear, base: 0.35 },
      { mat: this.mats.glassSapphire, base: 0.45 },
      { mat: this.mats.glassTeal, base: 0.42 },
      { mat: this.mats.gold, base: 0.22 }
    );

    const makeGlassTowerMat = (tex, tint = 0xffffff, baseEm = 0.68) => {
      const m = new THREE.MeshStandardMaterial({
        map: tex.map, emissiveMap: tex.emissiveMap, emissive: 0xffffff,
        emissiveIntensity: baseEm, color: tint, roughness: 0.14, metalness: 0.52
      });
      this.emissiveMats.push({ mat: m, base: baseEm });
      return m;
    };
    this.mats.towerAzure = makeGlassTowerMat(this.tex.glassAzure, 0xd8f0ff, 0.72);
    this.mats.towerRose = makeGlassTowerMat(this.tex.glassRose, 0xf2e4ff, 0.72);
    this.mats.towerTeal = makeGlassTowerMat(this.tex.glassTeal, 0xd8fff7, 0.72);
    this.mats.towerGold = makeGlassTowerMat(this.tex.glassGold, 0xfff3d8, 0.75);

    this.buildLights();
    this.buildSkyDome();
    this.buildOcean();
    this.buildDistantHorizon();
    this.buildIslands();
    this.buildRoadNetwork();
    this.buildSkyBridge();
    this.buildBayLandmarks();
    this.buildSpireLandmarks();
    this.buildMaglevLoop();
    this.buildTreesAndProps();
    this.buildAmbientLife();
    this.buildRouteFX();
    this.buildRobot();
    this.applyMood(this.moodName);
    this.bindControls();
    this.updateCamera(true);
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

  buildLights() {
    this.hemi = new THREE.HemisphereLight(0x90deff, 0x2c6887, 1.0);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xfff6e5, 2.2);
    this.keyLight.position.set(55, 78, 42);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 230;
    const sc = 88;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc * 0.7;
    this.keyLight.shadow.camera.bottom = -sc * 0.7;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x4ae8ff, 1.0);
    this.rimLight.position.set(-60, 42, -55);
    this.scene.add(this.rimLight);
  }

  buildSkyDome() {
    const m = MOODS[this.moodName];
    this.skyUniforms = {
      uTop: { value: new THREE.Color(m.skyTop) },
      uMid: { value: new THREE.Color(m.skyMid) },
      uHorizon: { value: new THREE.Color(m.skyHorizon) },
      uSunDir: { value: new THREE.Vector3(...m.sunDir).normalize() },
      uSunColor: { value: new THREE.Color(m.sunColor) },
      uSunGlow: { value: new THREE.Color(m.sunGlow) },
      uTime: { value: 0 },
      uAurora: { value: m.auroraAlpha },
      uStars: { value: m.starAlpha }
    };
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uTop, uMid, uHorizon, uSunDir, uSunColor, uSunGlow;
        uniform float uTime, uAurora, uStars;
        varying vec3 vWorldDir;
        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        void main() {
          vec3 d = normalize(vWorldDir);
          float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
          float up = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, up));
          col = mix(col, uTop, smoothstep(0.18, 0.85, up));
          // Sun / moon glow
          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSunGlow * pow(sunDot, 7.0) * 0.42;
          col += uSunColor * pow(sunDot, 96.0) * 1.1;
          // Aurora ribbons in dusk/night
          if (uAurora > 0.01 && d.y > 0.02) {
            float wave1 = sin(d.x * 5.0 + uTime * 0.18 + sin(d.z * 3.5 + uTime * 0.12) * 1.5);
            float wave2 = sin(d.z * 4.5 - uTime * 0.14 + d.x * 2.2);
            float band = smoothstep(0.15, 0.85, wave1 * 0.5 + 0.5) * smoothstep(0.0, 0.9, wave2 * 0.5 + 0.5);
            float vmask = smoothstep(0.05, 0.28, d.y) * (1.0 - smoothstep(0.45, 0.85, d.y));
            vec3 aCol = mix(vec3(0.18, 0.96, 0.82), vec3(0.55, 0.48, 1.0), smoothstep(-0.6, 0.6, d.x));
            col += aCol * band * vmask * uAurora * 0.52;
          }
          // Crisp starfield
          if (uStars > 0.01 && d.y > 0.03) {
            vec3 cell = floor(d * 180.0);
            float st = hash(cell);
            if (st > 0.9965) {
              float twinkle = 0.55 + 0.45 * sin(uTime * 2.6 + st * 900.0);
              col += vec3(0.88, 0.95, 1.0) * uStars * twinkle * smoothstep(0.03, 0.25, d.y) * 1.1;
            }
          }
          gl_FragColor = vec4(col, 1.0);
        }`
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), skyMat);
    this.scene.add(sky);
  }

  buildOcean() {
    const m = MOODS[this.moodName];
    this.oceanUniforms = {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(m.waterDeep) },
      uShallow: { value: new THREE.Color(m.waterShallow) },
      uSkyHorizon: { value: new THREE.Color(m.skyHorizon) },
      uSkyTop: { value: new THREE.Color(m.skyTop) },
      uSunDir: { value: new THREE.Vector3(...m.sunDir).normalize() },
      uSpec: { value: new THREE.Color(m.waterSpec) },
      uFogColor: { value: new THREE.Color(m.fogColor) },
      uFogDensity: { value: m.fogDensity }
    };
    const waterMat = new THREE.ShaderMaterial({
      uniforms: this.oceanUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWave;
        void main() {
          vec3 p = position;
          float w = sin(p.x * 0.14 + uTime * 1.1) * cos(p.z * 0.11 + uTime * 0.85) * 0.18
                  + sin(p.x * 0.06 - p.z * 0.09 + uTime * 0.6) * 0.14;
          p.y += w;
          vWave = w;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform float uTime, uFogDensity;
        uniform vec3 uDeep, uShallow, uSkyHorizon, uSkyTop, uSunDir, uSpec, uFogColor;
        varying vec3 vWorldPos;
        varying float vWave;
        float islandDist(vec2 p, vec2 c, vec2 r) {
          return length((p - c) / r);
        }
        void main() {
          vec2 p = vWorldPos.xz;
          // Analytic animated ripples for crisp Fresnel normals
          float nx = cos(p.x * 0.55 + uTime * 1.35) * 0.08 + cos(p.y * 0.42 - p.x * 0.2 + uTime * 0.9) * 0.06;
          float nz = sin(p.y * 0.48 + uTime * 1.2) * 0.08 + sin(p.x * 0.36 + p.y * 0.18 - uTime * 0.8) * 0.06;
          vec3 N = normalize(vec3(nx, 1.0, nz));
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

          float dBay = islandDist(p, vec2(-46.0, 0.0), vec2(29.8, 22.8));
          float dSpire = islandDist(p, vec2(46.0, 0.0), vec2(29.8, 22.8));
          float dMin = min(dBay, dSpire);
          float shallow = 1.0 - smoothstep(0.92, 1.48, dMin);

          // Caustic shimmer near reefs
          float caustic = sin(p.x * 1.15 + uTime * 1.7) * sin(p.y * 1.05 - uTime * 1.4) * 0.5 + 0.5;
          vec3 water = mix(uDeep, uShallow, shallow * 0.85 + caustic * 0.08);

          // Subtle luminous shoreline foam pulse
          float foamBand = smoothstep(1.055, 0.985, dMin) * smoothstep(0.88, 0.97, dMin);
          float ripple = smoothstep(0.55, 0.95, sin(dMin * 52.0 - uTime * 2.8) * 0.5 + 0.5);
          water = mix(water, vec3(0.82, 0.98, 1.0), foamBand * (0.42 + 0.45 * ripple));

          // Strait energy sheen under the sky-bridge
          float straitGlow = exp(-pow(p.x * 0.11, 2.0)) * exp(-pow((p.y - 12.5) * 0.15, 2.0));
          water += vec3(0.12, 0.72, 0.95) * straitGlow * 0.16;

          vec3 skyRefl = mix(uSkyHorizon, uSkyTop, clamp(reflect(-V, N).y, 0.0, 1.0));
          vec3 col = mix(water, skyRefl, fresnel * 0.62);

          // Sparkling sun specular path
          vec3 H = normalize(normalize(uSunDir) + V);
          float spec = pow(max(dot(N, H), 0.0), 110.0);
          float glitter = pow(max(dot(N, H), 0.0), 22.0) * (0.2 + 0.8 * caustic);
          col += uSpec * (spec * 1.1 + glitter * 0.24);

          // Exponential distance fog matching scene
          float dist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(col, 1.0);
        }`
    });
    const geo = new THREE.PlaneGeometry(760, 760, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const ocean = new THREE.Mesh(geo, waterMat);
    ocean.position.y = -0.35;
    this.scene.add(ocean);
  }

  buildDistantHorizon() {
    // Distant silhouetted ocean-ring arches & clusters grounded low on the far horizon
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b6594, roughness: 0.5, metalness: 0.35, emissive: 0x164a78, emissiveIntensity: 0.35 });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x5ff0ff, transparent: true, opacity: 0.25 });

    const ringPositions = [
      [-125, -0.4, -108, 22], [122, -0.4, -112, 24], [0, -0.4, -148, 30]
    ];
    for (const [x, y, z, r] of ringPositions) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(r, 1.0, 10, 48, Math.PI), mat);
      arch.position.set(x, y, z);
      arch.rotation.y = x * 0.006;
      this.scene.add(arch);
      const glowArch = new THREE.Mesh(new THREE.TorusGeometry(r - 1.4, 0.24, 8, 48, Math.PI), ringMat);
      glowArch.position.copy(arch.position);
      glowArch.rotation.copy(arch.rotation);
      this.scene.add(glowArch);
    }

    const clusters = [
      [-145, -102], [-88, -135], [14, -155], [96, -130], [148, -96]
    ];
    clusters.forEach(([cx, cz], idx) => {
      const g = new THREE.Group();
      g.position.set(cx, -0.35, cz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 2.0, 12), mat);
      g.add(base);
      for (let i = 0; i < 4; i++) {
        const h = 14 + ((idx * 17 + i * 11) % 24);
        const w = 2.6 + (i % 2) * 1.4;
        const spire = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
        spire.position.set((i - 1.5) * 4.5, h / 2, ((i % 2) - 0.5) * 4.5);
        g.add(spire);
        this.addGlowSprite(g, this.tex.glowCyan, 3.6, spire.position.x, h + 1, spire.position.z, 0.32);
      }
      this.scene.add(g);
    });
  }

  createIsland(cx, cz, rx, rz, plazaCenter, isSpire) {
    const group = new THREE.Group();
    group.position.set(cx, 0, cz);

    // Sculpted submerged base & crisp seawall ring
    const baseGeo = new THREE.CylinderGeometry(1, 1.09, 2.35, 56);
    baseGeo.scale(rx, 1, rz);
    const base = new THREE.Mesh(baseGeo, this.mats.seawall);
    base.position.y = -0.35;
    base.receiveShadow = true;
    group.add(base);

    // Glowing titanium coastal light rim
    const rimGeo = new THREE.TorusGeometry(1, 0.012, 8, 96);
    rimGeo.rotateX(Math.PI / 2);
    rimGeo.scale(rx * 1.01, 1, rz * 1.01);
    const rim = new THREE.Mesh(rimGeo, isSpire ? this.mats.cyanGlow : this.mats.mintGlow);
    rim.position.y = 0.65;
    group.add(rim);

    // Main terraced grass / emerald bio-deck
    const deckGeo = new THREE.CylinderGeometry(0.975, 0.99, 0.45, 56);
    deckGeo.scale(rx, 1, rz);
    const deck = new THREE.Mesh(deckGeo, this.mats.grass);
    deck.position.y = 0.72;
    deck.receiveShadow = true;
    group.add(deck);

    // Central sunlit geometric plaza disc
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 11.4, 0.24, 48), this.mats.plaza);
    plaza.position.set(plazaCenter[0] - cx, 0.92, plazaCenter[1] - cz);
    plaza.receiveShadow = true;
    group.add(plaza);

    // Glowing recessed plaza compass ring
    this.addHoloRing(group, isSpire ? this.tex.holoGold : this.tex.holoCyan, 7.6, 1.07, 0, 0, isSpire ? 0.14 : -0.1, 0.46).position.set(plazaCenter[0] - cx, 1.08, plazaCenter[1] - cz);

    // Sleek titanium plaza rim
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(10.85, 0.16, 8, 64), this.mats.titanium);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.set(plazaCenter[0] - cx, 1.04, plazaCenter[1] - cz);
    group.add(innerRim);

    if (!isSpire) {
      // Sunlit crescent sandy cove beach along south of bay island
      const sandGeo = new THREE.CylinderGeometry(14, 15.5, 0.34, 40);
      sandGeo.scale(1.15, 1, 0.56);
      const sand = new THREE.Mesh(sandGeo, this.mats.sand);
      sand.position.set(-0.5, 0.76, 14.5);
      sand.receiveShadow = true;
      group.add(sand);
      // Sleek waterfront marina deck tucked snugly along the sandy bay cove
      const marina = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.34, 3.0), this.mats.titanium);
      marina.position.set(-14.5, 0.25, 16.5);
      marina.rotation.y = 0.28;
      marina.receiveShadow = true;
      group.add(marina);
      const pierL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 5.0), this.mats.titanium);
      pierL.position.set(-16.2, -0.02, 19.6);
      pierL.receiveShadow = true;
      group.add(pierL);
      const pierR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 4.6), this.mats.titanium);
      pierR.position.set(-12.2, -0.02, 19.4);
      pierR.receiveShadow = true;
      group.add(pierR);
    } else {
      // Elevated crystal terraces on Spire island + outer energy fin arcs
      const backTerrace = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 15.8, 0.9, 40), this.mats.titanium);
      backTerrace.scale.set(1.65, 1, 0.72);
      backTerrace.position.set(0, 1.12, -13.2);
      backTerrace.receiveShadow = true;
      group.add(backTerrace);

      // Decorative vertical energy-fin monoliths flanking seawall
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        if (Math.abs(Math.sin(a)) < 0.28 && Math.cos(a) < 0) continue; // clear ferry side
        const fx = Math.cos(a) * rx * 0.97;
        const fz = Math.sin(a) * rz * 0.97;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 0.9), this.mats.titanium);
        fin.position.set(fx, 0.3, fz);
        fin.rotation.y = -a;
        group.add(fin);
      }
    }

    this.scene.add(group);
  }

  buildIslands() {
    this.createIsland(-46, 0, 29.5, 22.5, [-46, 0.5], false);
    this.createIsland(46, 0, 29.5, 22.5, [46, 0.5], true);

    // Ferry Hydro-Docks (east bayDock & west spireDock)
    const buildDock = (x, z, dir) => {
      const g = new THREE.Group();
      g.position.set(x, 0.35, z);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 4.2), this.mats.titanium);
      deck.position.x = dir * -2.2;
      deck.receiveShadow = true;
      deck.castShadow = true;
      g.add(deck);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.14, 4.35), this.mats.cyanGlow);
      edge.position.set(dir * -2.2, 0.22, 0);
      g.add(edge);
      // Sleek arch gateway beacon
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.2, 8, 28, Math.PI), this.mats.titanium);
      arch.position.set(dir * 0.9, 0.2, 0);
      arch.rotation.y = Math.PI / 2;
      g.add(arch);
      const archGlow = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.08, 6, 28, Math.PI), this.mats.cyanGlow);
      archGlow.position.copy(arch.position);
      archGlow.rotation.copy(arch.rotation);
      g.add(archGlow);
      this.addGlowSprite(g, this.tex.glowCyan, 5.2, dir * 0.9, 2.5, 0, 0.6);
      this.scene.add(g);
    };
    buildDock(-16, 12.5, 1);
    buildDock(16, 12.5, -1);
  }

  buildRoadNetwork() {
    // Draw sleek illuminated elevated promenades between all land street nodes
    const drawn = new Set();
    const addSegment = (aName, bName) => {
      const key = [aName, bName].sort().join(':');
      if (drawn.has(key)) return;
      drawn.add(key);
      const a = roads[aName], b = roads[bName];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const len = Math.hypot(dx, dz);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.18, len + 0.5), this.mats.path);
      seg.position.set((a[0] + b[0]) / 2, 0.96, (a[1] + b[1]) / 2);
      seg.rotation.y = Math.atan2(dx, dz);
      seg.receiveShadow = true;
      this.scene.add(seg);
      // Soft node pad
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.17, 16), this.mats.titanium);
      pad.position.set(a[0], 0.96, a[1]);
      pad.receiveShadow = true;
      this.scene.add(pad);
    };
    for (const district of Object.values(districts)) {
      for (const path of district.paths) {
        for (let i = 1; i < path.length; i++) addSegment(path[i - 1], path[i]);
      }
    }
    // Glowing dashed ferry hydro-lane across the strait
    const lanePts = [new THREE.Vector3(-16, 0.02, 12.5), new THREE.Vector3(0, 0.02, 12.5), new THREE.Vector3(16, 0.02, 12.5)];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = -14.5 + t * 29;
      const marker = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.42), this.mats.cyanGlow);
      marker.position.set(x, -0.22, 12.5);
      this.scene.add(marker);
    }
    this.addGlowSprite(this.scene, this.tex.glowCyan, 4.5, lanePts[1].x, 0.3, lanePts[1].z, 0.55);
  }

  buildSkyBridge() {
    // Iconic holographic glass-arch bridge soaring high over the strait connecting Bay & Spire
    const g = new THREE.Group();
    g.position.set(0, 0, -2.5);
    const span = 42;
    const deckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-span / 2, 1.6, 0),
      new THREE.Vector3(-span / 4, 5.2, 0),
      new THREE.Vector3(0, 6.4, 0),
      new THREE.Vector3(span / 4, 5.2, 0),
      new THREE.Vector3(span / 2, 1.6, 0)
    ]);
    const pts = deckCurve.getPoints(36);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const seg = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b) + 0.15, 0.36, 3.6), this.mats.titanium);
      seg.position.copy(a).lerp(b, 0.5);
      seg.lookAt(b);
      seg.rotateY(Math.PI / 2);
      seg.castShadow = seg.receiveShadow = true;
      g.add(seg);
    }

    const railPtsL = deckCurve.getPoints(36).map(p => new THREE.Vector3(p.x, p.y + 0.25, p.z + 1.8));
    const railPtsR = deckCurve.getPoints(36).map(p => new THREE.Vector3(p.x, p.y + 0.25, p.z - 1.8));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPtsL), 40, 0.1, 6, false), this.mats.cyanGlow));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPtsR), 40, 0.1, 6, false), this.mats.cyanGlow));

    // Sweeping parabolic golden-cyan energy arch
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-span / 2 + 2, 1.0, 0),
      new THREE.Vector3(-10, 12.5, 0),
      new THREE.Vector3(0, 16.5, 0),
      new THREE.Vector3(10, 12.5, 0),
      new THREE.Vector3(span / 2 - 2, 1.0, 0)
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.38, 10, false), this.mats.titanium);
    arch.castShadow = true;
    g.add(arch);
    const archGlow = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 48, 0.16, 8, false), this.mats.goldGlow);
    archGlow.position.y = -0.25;
    g.add(archGlow);

    // Suspended light-cables
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const pTop = archCurve.getPoint(t);
      const pBot = deckCurve.getPoint(t);
      const h = pTop.y - pBot.y;
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 5), this.mats.glassClear);
      cable.position.set(pTop.x, (pTop.y + pBot.y) / 2, 0);
      g.add(cable);
    }

    // Twin sleek bridge pylon portals
    [-span / 2 + 1.5, span / 2 - 1.5].forEach(px => {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.25, 10.5, 6), this.mats.titanium);
      pylon.position.set(px, 4.8, 0);
      pylon.castShadow = true;
      g.add(pylon);
      this.addGlowSprite(g, this.tex.glowCyan, 4.2, px, 10.2, 0, 0.65);
    });
    this.scene.add(g);
  }

  buildBayLandmarks() {
    // 1. 樱花学校 (Sakura Academy) — Curved white-glass campus + floating clock ring + sports court
    {
      const g = new THREE.Group();
      g.position.set(-64, 0.95, -13);
      const wingMain = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 4.4), this.mats.titanium);
      wingMain.position.set(0, 2.1, -1);
      wingMain.castShadow = wingMain.receiveShadow = true;
      g.add(wingMain);
      // Warm luminous glass window ribbon along academy facade
      const facadeGlass = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.9, 0.22), this.mats.towerRose);
      facadeGlass.position.set(0, 2.25, 1.2);
      g.add(facadeGlass);
      // Curved rose-gold overhanging roof canopy
      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.48, 5.2), this.mats.titanium);
      roof.position.set(0, 4.4, -1);
      roof.castShadow = true;
      g.add(roof);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.16, 5.3), this.mats.roseGlow);
      trim.position.set(0, 4.18, -1);
      g.add(trim);
      // Side pavilion wings
      [-4.6, 4.6].forEach(wx => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 4.8), this.mats.titanium);
        wing.position.set(wx, 1.6, 2.1);
        wing.castShadow = wing.receiveShadow = true;
        g.add(wing);
      });
      // Floating sculptural clock-ring tower with crisp dark-sapphire dial & glowing hands
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 8.2, 12), this.mats.titanium);
      tower.position.set(0, 4.1, -0.8);
      tower.castShadow = true;
      g.add(tower);
      const clockRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.18, 8, 36), this.mats.gold);
      clockRing.position.set(0, 9.2, -0.8);
      g.add(clockRing);
      const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.52, 28), new THREE.MeshBasicMaterial({ color: 0x16335e, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
      clockFace.position.set(0, 9.2, -0.8);
      g.add(clockFace);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.12), this.mats.goldGlow);
      hand.position.set(0, 9.2, -0.66);
      hand.geometry.translate(0, 0.42, 0);
      g.add(hand);
      this.rotators.push({ obj: hand, axis: 'z', speed: -0.45 });
      this.addGlowSprite(g, this.tex.glowRose, 5.2, 0, 9.2, -0.8, 0.36);
      // Sunken glowing sports court
      const court = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 4.2), new THREE.MeshStandardMaterial({ color: 0x19a87a, roughness: 0.6, emissive: 0x0a5948, emissiveIntensity: 0.3 }));
      court.position.set(-2.2, 0.08, 6.4);
      court.receiveShadow = true;
      g.add(court);
      const line = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.05, 3.6), this.mats.cyanGlow);
      line.position.set(-2.2, 0.17, 6.4);
      line.scale.set(1, 1, 0.04);
      g.add(line);
      this.scene.add(g);
    }

    // 2. 云端 CBD (Cloud CBD) — Soaring cluster of 6 sculpted skyscrapers + sky-bridges + crown halos
    {
      const g = new THREE.Group();
      g.position.set(-46, 0.95, -16);
      const towers = [
        [0, 0, 3.6, 19.5, 3.6, this.mats.towerAzure, 0.1],
        [-5.2, 0.8, 3.1, 13.5, 3.1, this.mats.towerTeal, -0.18],
        [5.1, 1.1, 3.0, 15.2, 3.0, this.mats.towerAzure, 0.22],
        [-3.0, -3.5, 2.8, 16.5, 2.8, this.mats.towerGold, 0.35],
        [3.3, -3.2, 2.8, 12.2, 2.8, this.mats.towerRose, -0.25],
        [-8.0, -1.6, 2.6, 9.6, 2.6, this.mats.towerAzure, 0.4]
      ];
      towers.forEach(([x, z, w, h, d, mat, rot], idx) => {
        const tg = new THREE.Group();
        tg.position.set(x, 0, z);
        tg.rotation.y = rot;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.56, w * 0.72, h, 8), mat);
        body.position.y = h / 2;
        body.castShadow = body.receiveShadow = true;
        tg.add(body);
        // Sculpted titanium rib crown
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.32, w * 0.62, 1.6, 8), this.mats.titanium);
        cap.position.y = h + 0.7;
        tg.add(cap);
        const strip = new THREE.Mesh(new THREE.TorusGeometry(w * 0.56, 0.1, 6, 24), idx % 2 === 0 ? this.mats.cyanGlow : this.mats.goldGlow);
        strip.rotation.x = Math.PI / 2;
        strip.position.y = h - 0.5;
        tg.add(strip);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 3.5 + (idx === 0 ? 2.5 : 0), 6), this.mats.titanium);
        ant.position.y = h + 3.0;
        tg.add(ant);
        this.addGlowSprite(tg, idx === 0 ? this.tex.glowCyan : this.tex.glowGold, idx === 0 ? 5.2 : 2.8, 0, h + (idx === 0 ? 5.2 : 4.2), 0, 0.68);
        g.add(tg);
      });
      // Illuminated sky-bridges linking towers mid-air
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.65, 1.35), this.mats.glassClear);
      b1.position.set(-2.6, 9.2, 0.4);
      b1.rotation.y = -0.15;
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 1.35), this.mats.glassClear);
      b2.position.set(2.5, 11.4, 0.55);
      b2.rotation.y = 0.22;
      g.add(b2);
      // Floating holo halo around tallest tower
      this.addHoloRing(g, this.tex.holoCyan, 4.4, 17.8, 0.2, 0.1, 0.45, 0.68);
      this.scene.add(g);
    }

    // 3. 星光商场 (Starlight Mall) — Sweeping curved pearl-ceramic & rose-gold dome + floating prism
    {
      const g = new THREE.Group();
      g.position.set(-28, 0.95, -12.5);
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 2.2, 32), this.mats.titanium);
      podium.scale.set(1.22, 1, 0.9);
      podium.position.y = 1.1;
      podium.castShadow = podium.receiveShadow = true;
      g.add(podium);
      const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.6, 2.6, 32), this.mats.towerRose);
      glassBand.scale.set(1.18, 1, 0.86);
      glassBand.position.y = 3.2;
      glassBand.castShadow = true;
      g.add(glassBand);
      const roofDeck = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.8, 0.55, 32), this.mats.titanium);
      roofDeck.scale.set(1.22, 1, 0.9);
      roofDeck.position.y = 4.65;
      g.add(roofDeck);
      // Glowing holographic ribbon rings
      const ribbon1 = new THREE.Mesh(new THREE.TorusGeometry(7.35, 0.14, 8, 48), this.mats.roseGlow);
      ribbon1.rotation.x = Math.PI / 2;
      ribbon1.scale.set(1.22, 0.9, 1);
      ribbon1.position.y = 2.3;
      g.add(ribbon1);
      const ribbon2 = ribbon1.clone();
      ribbon2.material = this.mats.goldGlow;
      ribbon2.position.y = 4.6;
      g.add(ribbon2);
      // Central translucent glass atrium dome
      const atrium = new THREE.Mesh(new THREE.SphereGeometry(3.8, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassClear);
      atrium.position.y = 4.8;
      g.add(atrium);
      // Floating rotating prismatic star sculpture on top
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 0), new THREE.MeshStandardMaterial({ color: 0xff8ed2, emissive: 0xff4fa8, emissiveIntensity: 0.9, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.9 }));
      prism.position.y = 10.2;
      g.add(prism);
      this.floaters.push({ obj: prism, baseY: 10.2, amp: 0.55, speed: 1.6 });
      this.rotators.push({ obj: prism, axis: 'y', speed: 0.9 });
      this.addGlowSprite(g, this.tex.glowRose, 6.5, 0, 10.2, 0, 0.72);
      this.scene.add(g);
    }

    // 4. 喷泉公园 (Fountain Park) — Multi-tiered luminous glass-and-marble fountain + glowing arches
    {
      const g = new THREE.Group();
      g.position.set(-63.5, 0.95, 9.5);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.75, 32), this.mats.titanium);
      basin.position.y = 0.36;
      basin.receiveShadow = true;
      g.add(basin);
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.55, 0.25, 32), this.mats.glassClear);
      pool.position.y = 0.68;
      g.add(pool);
      const mid = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.3, 1.5, 24), this.mats.titanium);
      mid.position.y = 1.4;
      g.add(mid);
      const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), this.mats.cyanGlow);
      topOrb.position.y = 3.1;
      g.add(topOrb);
      this.addGlowSprite(g, this.tex.glowCyan, 7.5, 0, 3.2, 0, 0.68);
      this.addHoloRing(g, this.tex.holoCyan, 4.8, 0.9, 0, 0, 0.32, 0.55);
      // Graceful garden light-arches around the pool
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 6, 20, Math.PI), this.mats.titanium);
        arch.position.set(Math.cos(a) * 6.0, 0.1, Math.sin(a) * 6.0);
        arch.rotation.y = -a + Math.PI / 2;
        g.add(arch);
      }
      this.createFountainJets(g, 0, 2.2, 0, 24, 3.2, 3.4);
      this.scene.add(g);
    }

    // 5. 汉堡餐厅 (Coastal Bistro) — Sleek warm-copper glass dome cafe + glowing floating burger beacon
    {
      const g = new THREE.Group();
      g.position.set(-37.5, 0.95, 6.2);
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 5.2, 0.55, 28), this.mats.sand);
      deck.position.y = 0.25;
      deck.receiveShadow = true;
      g.add(deck);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 2.7, 24), this.mats.towerGold);
      base.position.y = 1.6;
      base.castShadow = true;
      g.add(base);
      const awning = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.32, 10, 32), this.mats.coral);
      awning.rotation.x = Math.PI / 2;
      awning.position.y = 2.95;
      g.add(awning);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.titanium);
      dome.scale.set(1, 0.45, 1);
      dome.position.y = 3.05;
      g.add(dome);
      // Floating stylized glossy warm-brioche burger beacon (non-metallic so it never reflects dark sky!)
      const burger = new THREE.Group();
      burger.position.y = 6.2;
      const bunMat = new THREE.MeshStandardMaterial({ color: 0xffb94a, roughness: 0.36, metalness: 0.1, emissive: 0x704208, emissiveIntensity: 0.25 });
      const bunTop = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), bunMat);
      bunTop.position.y = 0.22;
      const patty = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.38, 22), new THREE.MeshStandardMaterial({ color: 0x8a3d24, roughness: 0.58 }));
      const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.44, 0.18, 22), this.mats.mintGlow);
      lettuce.position.y = 0.2;
      const bunBot = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.16, 0.35, 22), bunMat);
      bunBot.position.y = -0.32;
      burger.add(bunTop, patty, lettuce, bunBot);
      g.add(burger);
      this.floaters.push({ obj: burger, baseY: 6.2, amp: 0.38, speed: 1.9 });
      this.rotators.push({ obj: burger, axis: 'y', speed: 0.65 });
      this.addGlowSprite(g, this.tex.glowGold, 6.0, 0, 6.2, 0, 0.62);
      // Terrace parasols
      [[-3.7, 2.2], [3.6, 2.1], [0.2, 3.8]].forEach(([px, pz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.9, 6), this.mats.titanium);
        pole.position.set(px, 1.2, pz);
        g.add(pole);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.5, 12), this.mats.coral);
        cap.position.set(px, 2.15, pz);
        cap.castShadow = true;
        g.add(cap);
      });
      this.scene.add(g);
    }

    // 6. 海角灯塔 (Lighthouse Beacon) — Aerodynamic tapering spire + rotating volumetric beam
    {
      const g = new THREE.Group();
      g.position.set(-22.5, 0.95, 5.5);
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.4, 2.2, 14), this.mats.seawall);
      rock.position.y = 0.5;
      rock.receiveShadow = true;
      g.add(rock);
      const segs = [
        [2.05, 1.55, 2.6, 2.8, this.mats.titanium],
        [1.55, 1.22, 2.4, 5.3, this.mats.coral],
        [1.22, 0.96, 2.4, 7.7, this.mats.titanium],
        [0.96, 0.78, 2.0, 9.9, this.mats.coral]
      ];
      segs.forEach(([rt, rb, h, y, mat]) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, rt, h, 24), mat);
        m.position.y = y;
        m.castShadow = true;
        g.add(m);
      });
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.3, 0.35, 24), this.mats.titanium);
      deck.position.y = 11.0;
      g.add(deck);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), this.mats.goldGlow);
      lens.position.y = 12.1;
      g.add(lens);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.8, 20), this.mats.coral);
      cap.position.y = 13.7;
      g.add(cap);
      this.addGlowSprite(g, this.tex.glowGold, 9.5, 0, 12.1, 0, 0.85);
      // Rotating volumetric sweep beams
      const beamRig = new THREE.Group();
      beamRig.position.y = 12.1;
      const beamGeo = new THREE.ConeGeometry(5.2, 28, 20, 1, true);
      beamGeo.rotateZ(-Math.PI / 2);
      beamGeo.translate(14, 0, 0);
      this.beamMat = new THREE.MeshBasicMaterial({ color: 0xffeaa2, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const b1 = new THREE.Mesh(beamGeo, this.beamMat);
      const b2 = b1.clone();
      b2.rotation.y = Math.PI;
      beamRig.add(b1, b2);
      g.add(beamRig);
      this.rotators.push({ obj: beamRig, axis: 'y', speed: 0.55 });
      this.scene.add(g);
    }
  }

  buildSpireLandmarks() {
    // 1. 望星天文台 (Observatory) — Sapphire dome + twin rotating golden armillary spheres + waterfalls
    {
      const g = new THREE.Group();
      g.position.set(30.5, 1.55, -13);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 7.6, 2.2, 32), this.mats.titanium);
      plinth.position.y = 0.8;
      plinth.receiveShadow = plinth.castShadow = true;
      g.add(plinth);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 2.8, 28), this.mats.titanium);
      drum.position.y = 3.1;
      drum.castShadow = true;
      g.add(drum);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4.55, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassSapphire);
      dome.position.y = 4.4;
      dome.castShadow = true;
      g.add(dome);
      // Golden meridian ribs
      for (let i = 0; i < 3; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.14, 8, 48, Math.PI), this.mats.gold);
        rib.position.y = 4.4;
        rib.rotation.y = (i * Math.PI) / 3;
        g.add(rib);
      }
      // Twin rotating celestial armillary spheres above the dome
      const arm1 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.16, 8, 48), this.mats.gold);
      arm1.position.y = 7.4;
      arm1.rotation.x = 0.65;
      g.add(arm1);
      this.rotators.push({ obj: arm1, axis: 'y', speed: 0.42 });
      const arm2 = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.12, 8, 48), this.mats.cyanGlow);
      arm2.position.y = 7.4;
      arm2.rotation.z = 0.55;
      g.add(arm2);
      this.rotators.push({ obj: arm2, axis: 'x', speed: -0.35 });
      // Gleaming angled telescope barrel
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 5.8, 16), this.mats.gold);
      scope.position.set(2.2, 8.2, 1.5);
      scope.rotation.z = -0.68;
      scope.rotation.y = 0.45;
      g.add(scope);
      this.addGlowSprite(g, this.tex.glowCyan, 7.5, 4.0, 10.2, 2.5, 0.65);
      // Grounded turquoise waterfalls pouring right down the front cliff of the plinth into side lagoons
      [-3.8, 3.8].forEach(wx => {
        const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.38, 22), this.mats.titanium);
        basin.position.set(wx, -0.42, 7.6);
        g.add(basin);
        const pool = new THREE.Mesh(new THREE.CircleGeometry(1.85, 20), new THREE.MeshBasicMaterial({ color: 0x4cf2ff, transparent: true, opacity: 0.78 }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(wx, -0.2, 7.6);
        g.add(pool);
        const fall = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.25, 0.18), new THREE.MeshBasicMaterial({ color: 0x69f6ff, transparent: true, opacity: 0.62 }));
        fall.position.set(wx, 0.85, 6.72);
        fall.rotation.x = -0.34;
        g.add(fall);
      });
      this.scene.add(g);
    }

    // 2. 星晶大厦 (Crystal Spire Citadel) — The Crown Jewel! Faceted crystal core + halo rings + sky-beam
    {
      const g = new THREE.Group();
      g.position.set(61.5, 1.55, -13.5);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 8.6, 2.2, 8), this.mats.titanium);
      base.position.y = 0.8;
      base.castShadow = base.receiveShadow = true;
      g.add(base);
      // Four sculpted flanking curved glass sub-towers
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const sub = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.85, 12.5, 6), this.mats.towerAzure);
        sub.position.set(Math.cos(a) * 5.2, 6.2, Math.sin(a) * 5.2);
        sub.castShadow = true;
        g.add(sub);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 6), this.mats.titanium);
        crown.position.set(sub.position.x, 13.8, sub.position.z);
        g.add(crown);
        // Glowing sky-bridge strut to central crystal
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 0.9), this.mats.glassClear);
        bridge.position.set(Math.cos(a) * 2.8, 7.5, Math.sin(a) * 2.8);
        bridge.rotation.y = -a;
        g.add(bridge);
      }
      // Massive towering faceted sapphire-cyan crystal core with sculptural titanium buttress fins
      const outerGeo = new THREE.OctahedronGeometry(3.2, 0);
      outerGeo.scale(1, 3.85, 1);
      const outerCrystal = new THREE.Mesh(outerGeo, new THREE.MeshStandardMaterial({
        color: 0x3ec8ff, emissive: 0x1680e8, emissiveIntensity: 0.92,
        roughness: 0.08, metalness: 0.42, transparent: true, opacity: 0.92, flatShading: true
      }));
      outerCrystal.position.y = 13.0;
      outerCrystal.castShadow = true;
      g.add(outerCrystal);
      this.emissiveMats.push({ mat: outerCrystal.material, base: 0.92 });

      const innerGeo = new THREE.OctahedronGeometry(1.75, 0);
      innerGeo.scale(1, 3.25, 1);
      const innerCore = new THREE.Mesh(innerGeo, new THREE.MeshBasicMaterial({ color: 0xe6fbff }));
      innerCore.position.y = 13.0;
      g.add(innerCore);
      this.rotators.push({ obj: outerCrystal, axis: 'y', speed: 0.28 });

      // Sweeping pearl-titanium diagonal citadel fins cradling the crystal
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 13.5, 2.2), this.mats.titanium);
        fin.position.set(Math.cos(a) * 3.1, 7.2, Math.sin(a) * 3.1);
        fin.rotation.y = -a;
        fin.rotation.z = -0.14;
        fin.castShadow = true;
        g.add(fin);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 13.6, 0.24), this.mats.gold);
        edge.position.set(Math.cos(a) * 3.8, 7.2, Math.sin(a) * 3.8);
        edge.rotation.y = -a;
        edge.rotation.z = -0.14;
        g.add(edge);
      }

      // Three majestic counter-rotating golden & cyan halo rings
      this.addHoloRing(g, this.tex.holoGold, 6.2, 17.5, 0.35, 0.12, 0.48, 0.88);
      this.addHoloRing(g, this.tex.holoCyan, 7.8, 13.0, -0.25, 0.28, -0.32, 0.72);
      this.addHoloRing(g, this.tex.holoGold, 4.6, 21.8, 0.15, -0.2, 0.65, 0.9);

      // Vertical ethereal translucent sky-beam fading upward
      const beamGeo = new THREE.CylinderGeometry(0.35, 1.35, 48, 16, 1, true);
      const skyBeamMat = new THREE.MeshBasicMaterial({ color: 0x70f4ff, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const beam = new THREE.Mesh(beamGeo, skyBeamMat);
      beam.position.y = 40;
      g.add(beam);
      this.skyBeamMat = skyBeamMat;
      this.addGlowSprite(g, this.tex.glowCyan, 13.5, 0, 22.8, 0, 0.85);
      this.addGlowSprite(g, this.tex.glowGold, 9.0, 0, 17.5, 0, 0.55);
      this.scene.add(g);
    }

    // 3. 星海美术馆 (Art Gallery) — Classical-future white marble colonnade + fluted emerald-teal dome
    {
      const g = new THREE.Group();
      g.position.set(34.5, 0.95, 7.6);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.8, 0.95, 8), this.mats.titanium);
      plinth.scale.set(1.06, 1, 0.78);
      plinth.position.y = 0.45;
      plinth.receiveShadow = plinth.castShadow = true;
      g.add(plinth);
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, 1.8), this.mats.titanium);
      step1.position.set(0, 0.25, 4.4);
      g.add(step1);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.4, 5.2), this.mats.titanium);
      hall.position.y = 2.6;
      hall.castShadow = hall.receiveShadow = true;
      g.add(hall);
      // Recessed sapphire arched entrance & side windows
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.3, 0.22), this.mats.glassSapphire);
      door.position.set(0, 2.05, 2.62);
      g.add(door);
      [-2.8, 2.8].forEach(wx => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 0.2), this.mats.towerTeal);
        win.position.set(wx, 2.4, 2.62);
        g.add(win);
      });
      // Glowing colonnade
      for (let i = -3; i <= 3; i++) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.3, 14), this.mats.titanium);
        col.position.set(i * 1.32, 2.55, 3.1);
        col.castShadow = true;
        g.add(col);
      }
      // Sculpted pearl cornice + delicate gold rim light (NOT a giant flat yellow box!)
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.48, 5.9), this.mats.titanium);
      cornice.position.y = 4.45;
      cornice.castShadow = true;
      g.add(cornice);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(9.32, 0.14, 6.02), this.mats.gold);
      goldTrim.position.y = 4.35;
      g.add(goldTrim);
      // Drum + fluted iridescent teal glass dome with gold meridian ribs
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.9, 32), this.mats.titanium);
      drum.position.y = 5.0;
      g.add(drum);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.38, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassTeal);
      dome.position.y = 5.35;
      dome.castShadow = true;
      g.add(dome);
      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(3.44, 0.08, 6, 40, Math.PI), this.mats.gold);
        rib.position.y = 5.35;
        rib.rotation.y = (i * Math.PI) / 4;
        g.add(rib);
      }
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.7, 16), this.mats.titanium);
      lantern.position.y = 8.75;
      g.add(lantern);
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), this.mats.goldGlow);
      finial.position.y = 9.75;
      g.add(finial);
      this.rotators.push({ obj: finial, axis: 'y', speed: 0.75 });
      this.addGlowSprite(g, this.tex.glowGold, 4.2, 0, 9.75, 0, 0.45);
      // Small plaza fountain in front
      const fPool = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.45, 24), this.mats.titanium);
      fPool.position.set(0, 0.22, 6.2);
      g.add(fPool);
      const fWater = new THREE.Mesh(new THREE.CircleGeometry(1.65, 22), new THREE.MeshBasicMaterial({ color: 0x58efff, transparent: true, opacity: 0.75 }));
      fWater.rotation.x = -Math.PI / 2;
      fWater.position.set(0, 0.46, 6.2);
      g.add(fWater);
      this.createFountainJets(g, 0, 0.8, 6.2, 12, 1.35, 1.65);
      this.scene.add(g);
    }

    // 4. 星穹车站 (Maglev Terminus) — Enclosed sculpted glass-arch station + clean entrance portals
    {
      const g = new THREE.Group();
      g.position.set(60.2, 0.95, 7.5);
      const platform = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.15, 7.8), this.mats.titanium);
      platform.position.y = 0.56;
      platform.receiveShadow = platform.castShadow = true;
      g.add(platform);
      const sideGlow = new THREE.Mesh(new THREE.BoxGeometry(13.7, 0.14, 7.9), this.mats.cyanGlow);
      sideGlow.position.y = 0.98;
      g.add(sideGlow);
      // Sculpted side wing concourses
      [-3.5, 3.5].forEach(wz => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.15, 1.3), this.mats.titanium);
        wing.position.set(0, 1.68, wz);
        wing.castShadow = true;
        g.add(wing);
      });
      // Barrel-vaulted curved translucent glass roof aligned tightly along track axis (X)
      const vault = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 12.2, 28, 1, true, 0, Math.PI), this.mats.glassClear);
      vault.rotation.z = Math.PI / 2;
      vault.rotation.y = Math.PI / 2;
      vault.position.y = 1.15;
      g.add(vault);
      // Rhythmic glowing structural titanium & gold arches
      for (let i = -3; i <= 3; i++) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.18, 8, 32, Math.PI), i % 2 === 0 ? this.mats.titanium : this.mats.gold);
        arch.position.set(i * 1.92, 1.15, 0);
        arch.rotation.y = Math.PI / 2;
        g.add(arch);
      }
      // Subtle translucent cyan arch portal glows (no blinding white blobs!)
      this.addGlowSprite(g, this.tex.glowCyan, 4.4, -6.1, 2.8, 0, 0.36);
      this.addGlowSprite(g, this.tex.glowCyan, 4.4, 6.1, 2.8, 0, 0.36);
      this.scene.add(g);
    }
  }

  buildMaglevLoop() {
    // Elevated sleek looping maglev track gracefully framing the OUTER coastline (never blocking plazas!)
    const pts = [
      new THREE.Vector3(52, 2.8, 7.5),
      new THREE.Vector3(68, 2.8, 7.5),
      new THREE.Vector3(76.5, 3.8, 2.5),
      new THREE.Vector3(77.5, 5.2, -13.5),
      new THREE.Vector3(62, 6.2, -24.5),
      new THREE.Vector3(44, 5.8, -23.5),
      new THREE.Vector3(27, 4.8, -23.0),
      new THREE.Vector3(17.5, 3.6, -11.0),
      new THREE.Vector3(19.0, 5.2, 10.5),
      new THREE.Vector3(24.5, 3.6, 21.5),
      new THREE.Vector3(44, 3.2, 22.8),
      new THREE.Vector3(56, 3.0, 19.5)
    ];
    this.maglevCurve = new THREE.CatmullRomCurve3(pts, true);
    const segCount = 64;
    for (let i = 0; i < segCount; i++) {
      const a = this.maglevCurve.getPoint(i / segCount);
      const b = this.maglevCurve.getPoint((i + 1) / segCount);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, a.distanceTo(b) + 0.2), this.mats.titanium);
      seg.position.copy(a).lerp(b, 0.5);
      seg.lookAt(b);
      this.scene.add(seg);
    }
    const railPts = this.maglevCurve.getPoints(96).map(p => new THREE.Vector3(p.x, p.y + 0.2, p.z));
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 120, 0.09, 6, true), this.mats.cyanGlow);
    this.scene.add(rail);

    // Support pylons
    for (let i = 0; i < 16; i++) {
      const p = this.maglevCurve.getPoint(i / 16);
      if (p.y < 0.8) continue;
      const py = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, p.y + 0.6, 6), this.mats.titaniumDark);
      py.position.set(p.x, (p.y - 0.6) / 2, p.z);
      this.scene.add(py);
    }

    // Streamlined 4-car bullet monorail train
    this.trainCars = [];
    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, i === 0 || i === 3 ? 1.5 : 1.7, 6, 12), this.mats.titanium);
      body.rotation.x = Math.PI / 2;
      car.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 1.8), this.mats.cyanGlow);
      stripe.position.y = 0.08;
      car.add(stripe);
      if (i === 0) this.addGlowSprite(car, this.tex.glowCyan, 2.2, 0, 0, 1.2, 0.8);
      this.scene.add(car);
      this.trainCars.push(car);
    }
  }

  createFountainJets(parent, ox, oy, oz, count, radius, height) {
    for (let i = 0; i < count; i++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), this.mats.cyanGlow);
      parent.add(drop);
      this.fountainJets.push({
        mesh: drop, ox, oy, oz,
        angle: (i / count) * Math.PI * 2,
        phase: (i / count) * Math.PI * 2,
        radius, height
      });
    }
  }

  buildTreesAndProps() {
    const leafMats = {
      emerald: new THREE.MeshStandardMaterial({ color: 0x35c998, roughness: 0.72, emissive: 0x0b3828, emissiveIntensity: 0.14 }),
      jade:    new THREE.MeshStandardMaterial({ color: 0x56dfa8, roughness: 0.68, emissive: 0x0f3b2a, emissiveIntensity: 0.14 }),
      sakura:  new THREE.MeshStandardMaterial({ color: 0xffb6d8, roughness: 0.58, emissive: 0x852b54, emissiveIntensity: 0.24 }),
      gold:    new THREE.MeshStandardMaterial({ color: 0xffd978, roughness: 0.6, emissive: 0x6e4a0c, emissiveIntensity: 0.18 })
    };
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0xd9e4f0, roughness: 0.45, metalness: 0.16 });

    const addTree = (x, z, type = 'emerald', scale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0.92, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.2 * scale, 1.75 * scale, 8), trunkMat);
      trunk.position.y = 0.88 * scale;
      g.add(trunk);
      const puffs = [
        [0, 2.2, 0, 1.15, 0.82],
        [0.62, 1.78, 0.28, 0.78, 0.68],
        [-0.52, 1.85, -0.32, 0.72, 0.64]
      ];
      for (const [px, py, pz, r, sy] of puffs) {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 16, 12), leafMats[type]);
        crown.position.set(px * scale, py * scale, pz * scale);
        crown.scale.set(1.05, sy, 1.05);
        crown.castShadow = true;
        g.add(crown);
      }
      this.scene.add(g);
      this.trees.push({ obj: g, phase: x * 0.4 + z * 0.3 });
    };

    // Sakura clusters around Academy & Gallery
    const sakuraPts = [
      [-69, -9], [-68, -16], [-56, -15], [-59, -18], [-69, -5], [-54, -13],
      [25, 6], [28, 12], [29, 3], [41, 10], [42, 6], [24, -10]
    ];
    sakuraPts.forEach(([x, z], i) => addTree(x, z, 'sakura', 0.92 + (i % 3) * 0.14));

    // Emerald & jade botanical groves across both islands
    const lushPts = [
      [-69, 4], [-67, 15], [-56, 16], [-52, 17], [-60, 1], [-55, -20],
      [-37, -18], [-22, -14], [-22, -5], [-21, 0], [-30, 16], [-41, 18],
      [-34, -2], [-27, 3], [-52, 5], [-40, -14],
      [22, -4], [24, -15], [38, -18], [50, -18], [70, -5], [69, 1],
      [68, 14], [47, 17], [38, -3], [52, -3], [29, 17], [53, 17], [65, -19]
    ];
    lushPts.forEach(([x, z], i) => addTree(x, z, i % 5 === 0 ? 'gold' : i % 2 === 0 ? 'emerald' : 'jade', 0.85 + (i % 4) * 0.12));

    // Sleek glowing architectural bollard street lamps + curved plaza benches
    const lamps = [
      [-46, -5.8], [-46, 6.2], [-51.5, 0.5], [-40.5, 0.5], [-55, -6.5], [-36, -6.5],
      [46, -5.8], [46, 6.2], [40.5, 0.5], [51.5, 0.5], [36, -4], [56, -4]
    ];
    for (const [lx, lz] of lamps) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.3, 6), this.mats.titanium);
      pole.position.set(lx, 2.1, lz);
      this.scene.add(pole);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), this.mats.cyanGlow);
      orb.position.set(lx, 3.35, lz);
      this.scene.add(orb);
      this.addGlowSprite(this.scene, this.tex.glowCyan, 2.0, lx, 3.35, lz, 0.36);
    }
    [[-46, 0.5], [46, 0.5]].forEach(([px, pz]) => {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.42, 16), this.mats.titanium);
        planter.position.set(px + Math.cos(a) * 8.4, 1.18, pz + Math.sin(a) * 8.4);
        this.scene.add(planter);
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), leafMats[i % 2 === 0 ? 'emerald' : 'sakura']);
        bush.position.set(planter.position.x, 1.55, planter.position.z);
        bush.scale.set(1.2, 0.65, 1.2);
        this.scene.add(bush);
      }
    });

    // Minimalist futuristic yachts gently bobbing on the bay
    const yachtCoords = [[-64, 24.5, 0.3], [-58, 26.8, -0.2], [-10, -14, 0.8], [9, 24, -0.5]];
    for (const [yx, yz, yr] of yachtCoords) {
      const yg = new THREE.Group();
      yg.position.set(yx, -0.1, yz);
      yg.rotation.y = yr;
      const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.8, 6, 10), this.mats.titanium);
      hull.rotation.x = Math.PI / 2;
      hull.scale.set(1, 1, 0.45);
      yg.add(hull);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassClear);
      canopy.position.set(0, 0.25, 0.2);
      canopy.scale.set(0.85, 0.7, 1.5);
      yg.add(canopy);
      const wake = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.45, 20), this.mats.cyanGlow);
      wake.rotation.x = -Math.PI / 2;
      wake.position.y = -0.18;
      wake.material = wake.material.clone();
      wake.material.transparent = true;
      wake.material.opacity = 0.28;
      yg.add(wake);
      this.scene.add(yg);
      this.yachts.push({ obj: yg, baseY: -0.05, phase: yx });
    }
  }

  buildAmbientLife() {
    // 18 autonomous sleek flying AV light-craft gliding along sky lanes across both districts
    const avColors = [this.tex.glowCyan, this.tex.glowGold, this.tex.glowRose];
    for (let i = 0; i < 18; i++) {
      const craft = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 6), this.mats.titanium);
      body.rotation.x = Math.PI / 2;
      craft.add(body);
      this.addGlowSprite(craft, avColors[i % 3], 2.5, 0, 0, -0.7, 0.78);
      this.scene.add(craft);
      const orbitR = 18 + (i % 6) * 8.5;
      this.avCrafts.push({
        obj: craft,
        cx: i % 3 === 0 ? 0 : (i % 2 === 0 ? -46 : 46),
        cz: -2 + ((i % 5) - 2) * 3.5,
        rx: i % 3 === 0 ? 52 : orbitR,
        rz: i % 3 === 0 ? 15 : orbitR * 0.62,
        y: 12.5 + (i % 7) * 2.6,
        speed: (0.14 + (i % 4) * 0.045) * (i % 2 === 0 ? 1 : -1),
        phase: (i / 18) * Math.PI * 2
      });
    }

    // 420 floating bioluminescent sky-motes & sakura petals
    const count = 420;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [new THREE.Color(0x70f4ff), new THREE.Color(0xffb5d8), new THREE.Color(0xffe799)];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 165;
      pos[i * 3 + 1] = 1.5 + Math.random() * 28;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 65;
      const c = palette[i % 3];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.72, map: this.tex.glowCyan, vertexColors: true,
      transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending
    });
    this.motes = new THREE.Points(geo, mat);
    this.scene.add(this.motes);
  }

  buildRouteFX() {
    // Pulsing destination holographic target ring
    const ringMat = new THREE.MeshBasicMaterial({ map: this.tex.holoCyan, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    this.targetRing = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), ringMat);
    this.targetRing.rotation.x = -Math.PI / 2;
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);
  }

  buildRobot() {
    this.robotGroup = new THREE.Group();
    this.robotPivot = new THREE.Group();
    this.robotGroup.add(this.robotPivot);

    this.robotAccentMat = new THREE.MeshStandardMaterial({ color: 0x31b0ff, roughness: 0.22, metalness: 0.65, emissive: 0x174ec9, emissiveIntensity: 0.45 });
    this.robotCoreMat = new THREE.MeshBasicMaterial({ color: 0x7ce7ff });
    this.visorMat = new THREE.MeshBasicMaterial({ map: Textures.robotVisor('#7ce7ff', false) });

    // Capsule head + crisp metallic bezel & adorable rear hover-fins
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 22), this.mats.titanium);
    head.scale.set(1.16, 0.92, 0.98);
    head.position.y = 2.6;
    head.castShadow = true;
    this.robotPivot.add(head);

    // Panoramic curved glass visor facing +Z
    const visorGeo = new THREE.SphereGeometry(0.96, 28, 18, -0.78, 1.56, 1.02, 1.02);
    visorGeo.rotateY(Math.PI / 2);
    const visor = new THREE.Mesh(visorGeo, this.visorMat);
    visor.scale.set(1.14, 0.9, 1.02);
    visor.position.set(0, 2.58, 0.08);
    this.robotPivot.add(visor);

    // Cute glowing rear power-fin badge so robot looks futuristic from behind too!
    const backBadge = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20), this.robotCoreMat);
    backBadge.position.set(0, 1.32, -0.62);
    this.robotPivot.add(backBadge);
    [-0.36, 0.36].forEach(fx => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.42), this.robotAccentMat);
      fin.position.set(fx, 1.48, -0.55);
      fin.rotation.x = -0.35;
      this.robotPivot.add(fin);
    });

    // Sculpted side ear-pods
    [-1.12, 1.12].forEach(ex => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16), this.robotAccentMat);
      pod.rotation.z = Math.PI / 2;
      pod.position.set(ex, 2.6, 0);
      this.robotPivot.add(pod);
    });

    // Floating rotating halo antenna ring
    this.robotHalo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 32), this.robotCoreMat);
    this.robotHalo.rotation.x = Math.PI / 2;
    this.robotHalo.position.y = 3.72;
    this.robotPivot.add(this.robotHalo);

    // Hovering pearl torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 1.18, 20), this.mats.titanium);
    torso.position.y = 1.28;
    torso.castShadow = true;
    this.robotPivot.add(torso);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.09, 8, 24), this.robotAccentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.72;
    this.robotPivot.add(collar);
    // Glowing chest energy core
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.robotCoreMat);
    core.position.set(0, 1.32, 0.62);
    this.robotPivot.add(core);

    // Floating articulated arm pods
    this.leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 6, 10), this.mats.titanium);
    this.leftArm.position.set(-0.92, 1.25, 0);
    this.leftArm.rotation.z = 0.24;
    this.robotPivot.add(this.leftArm);
    this.rightArm = this.leftArm.clone();
    this.rightArm.position.x = 0.92;
    this.rightArm.rotation.z = -0.24;
    this.robotPivot.add(this.rightArm);

    // Anti-gravity thruster ring + glowing shadow halo
    this.thrusterRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 24), this.robotCoreMat);
    this.thrusterRing.rotation.x = Math.PI / 2;
    this.thrusterRing.position.y = 0.42;
    this.robotPivot.add(this.thrusterRing);
    this.botGlow = this.addGlowSprite(this.robotGroup, this.tex.glowCyan, 4.2, 0, 0.35, 0, 0.68);

    // Translucent glass Hydro-Skimmer pod (visible when sailing across the strait!)
    this.skimmer = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 2.8, 8, 16), this.mats.titanium);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.1, 1, 0.42);
    hull.position.y = 0.15;
    this.skimmer.add(hull);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 8, 32), this.mats.cyanGlow);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, 1.85, 1);
    rim.position.y = 0.15;
    this.skimmer.add(rim);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.glassClear);
    canopy.scale.set(0.95, 0.85, 1.6);
    canopy.position.y = 0.35;
    this.skimmer.add(canopy);
    this.skimmer.visible = false;
    this.robotGroup.add(this.skimmer);

    // Overview locator beam (fades in smoothly when zoomed far out!)
    this.locatorBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.55, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x62f4ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    this.locatorBeacon.position.y = 12;
    this.robotGroup.add(this.locatorBeacon);

    // Subtle hero fill light so our pearl-white MeRobot & glowing visor ALWAYS shine crisply!
    this.robotLight = new THREE.PointLight(0x9ceeff, 1.6, 14);
    this.robotLight.position.set(0, 3.6, 3.8);
    this.robotGroup.add(this.robotLight);

    this.scene.add(this.robotGroup);
  }

  setRobotColor(colorKey) {
    if (!Object.hasOwn(colors, colorKey)) return;
    this.robotColor = colorKey;
    const [, primary, deep, , glow] = colors[colorKey];
    this.robotAccentMat.color.set(primary);
    this.robotAccentMat.emissive.set(deep);
    this.robotCoreMat.color.set(glow);
    this.visorTexNormal?.dispose();
    this.visorTexBlink?.dispose();
    this.visorTexNormal = Textures.robotVisor(glow, false);
    this.visorTexBlink = Textures.robotVisor(glow, true);
    this.visorMat.map = this.robotBlink ? this.visorTexBlink : this.visorTexNormal;
    this.visorMat.needsUpdate = true;
    this.locatorBeacon.material.color.set(glow);
  }

  applyMood(moodKey) {
    if (!Object.hasOwn(MOODS, moodKey)) return;
    this.moodName = moodKey;
    const m = MOODS[moodKey];
    this.renderer.toneMappingExposure = m.exposure;
    this.scene.fog.color.setHex(m.fogColor);
    this.scene.fog.density = m.fogDensity;

    this.hemi.color.setHex(m.hemiSky);
    this.hemi.groundColor.setHex(m.hemiGround);
    this.hemi.intensity = m.hemiInt;
    this.keyLight.color.setHex(m.keyColor);
    this.keyLight.intensity = m.keyInt;
    this.keyLight.position.set(m.sunDir[0] * 110, m.sunDir[1] * 110, m.sunDir[2] * 110);
    this.rimLight.color.setHex(m.rimColor);
    this.rimLight.intensity = m.rimInt;

    this.skyUniforms.uTop.value.setHex(m.skyTop);
    this.skyUniforms.uMid.value.setHex(m.skyMid);
    this.skyUniforms.uHorizon.value.setHex(m.skyHorizon);
    this.skyUniforms.uSunDir.value.set(...m.sunDir).normalize();
    this.skyUniforms.uSunColor.value.setHex(m.sunColor);
    this.skyUniforms.uSunGlow.value.setHex(m.sunGlow);
    this.skyUniforms.uAurora.value = m.auroraAlpha;
    this.skyUniforms.uStars.value = m.starAlpha;

    this.oceanUniforms.uDeep.value.setHex(m.waterDeep);
    this.oceanUniforms.uShallow.value.setHex(m.waterShallow);
    this.oceanUniforms.uSkyHorizon.value.setHex(m.skyHorizon);
    this.oceanUniforms.uSkyTop.value.setHex(m.skyTop);
    this.oceanUniforms.uSunDir.value.set(...m.sunDir).normalize();
    this.oceanUniforms.uSpec.value.setHex(m.waterSpec);
    this.oceanUniforms.uFogColor.value.setHex(m.fogColor);
    this.oceanUniforms.uFogDensity.value = m.fogDensity;

    for (const item of this.emissiveMats) {
      item.mat.emissiveIntensity = item.base * m.emissiveBoost;
    }
    if (this.beamMat) this.beamMat.opacity = m.beamAlpha;
    if (this.skyBeamMat) this.skyBeamMat.opacity = m.beamAlpha * 1.15;
    document.body.dataset.mood = moodKey;
  }

  updateRoute(walker) {
    const key = walker.route.length ? walker.destination + '|' + walker.route.join(',') : '';
    if (key !== this.lastRouteKey) {
      this.lastRouteKey = key;
      if (this.routeLine) {
        this.scene.remove(this.routeLine);
        this.routeLine.geometry.dispose();
        this.routeLine = null;
      }
      for (const b of this.routeBeads) this.scene.remove(b);
      this.routeBeads = [];

      if (walker.route.length) {
        const pts = [new THREE.Vector3(walker.position[0], 1.25, walker.position[1])];
        for (const node of walker.route) {
          const p = roads[node];
          pts.push(new THREE.Vector3(p[0], node === 'buoy' ? 0.35 : 1.25, p[1]));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        this.routeCurve = curve;
        const tube = new THREE.TubeGeometry(curve, Math.max(16, walker.route.length * 14), 0.24, 6, false);
        const mat = new THREE.MeshBasicMaterial({ color: 0x5ff6ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
        this.routeLine = new THREE.Mesh(tube, mat);
        this.scene.add(this.routeLine);

        const beadCount = Math.min(18, Math.max(6, Math.floor(curve.getLength() / 4)));
        for (let i = 0; i < beadCount; i++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), this.mats.goldGlow);
          this.scene.add(bead);
          this.routeBeads.push(bead);
        }
        const dest = roads[walker.destination];
        this.targetRing.position.set(dest[0], 1.15, dest[1]);
        this.targetRing.visible = true;
      } else {
        this.routeCurve = null;
        this.targetRing.visible = false;
      }
    }

    if (this.routeCurve && this.routeBeads.length) {
      this.routeBeads.forEach((bead, i) => {
        const t = ((this.time * 0.28) + i / this.routeBeads.length) % 1;
        bead.position.copy(this.routeCurve.getPoint(t));
      });
      this.targetRing.rotation.z = this.time * 1.4;
      const pulse = 1 + Math.sin(this.time * 4.5) * 0.14;
      this.targetRing.scale.set(pulse, pulse, 1);
    }
  }

  spawnWake(x, z) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x7ef8ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.9, 20), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, -0.18, z);
    this.scene.add(ring);
    this.wakeRings.push({ mesh: ring, age: 0 });
  }

  bindControls() {
    const el = this.renderer.domElement;
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => {
      e.preventDefault();
      this.zoomBy(Math.exp(e.deltaY * 0.0012));
    }, { passive: false });

    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button, shift: e.shiftKey });
      this.dragMoved = false;
    });

    el.addEventListener('pointermove', e => {
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      if (Math.hypot(dx, dy) > 2) this.dragMoved = true;

      if (this.pointers.size === 2) {
        const other = [...this.pointers.entries()].find(([id]) => id !== e.pointerId)?.[1];
        if (other) {
          const oldD = Math.hypot(prev.x - other.x, prev.y - other.y);
          const newD = Math.hypot(e.clientX - other.x, e.clientY - other.y);
          if (oldD > 4) this.zoomBy(oldD / Math.max(4, newD));
        }
      } else if (prev.button === 2 || prev.shift) {
        // Right-drag or Shift-drag orbits the futuristic diorama!
        this.desiredYaw -= dx * 0.0055;
        this.desiredPitch = Math.max(0.32, Math.min(1.18, this.desiredPitch + dy * 0.0045));
      } else {
        // Smooth camera-basis ground panning
        this.follow = false;
        const speed = this.desiredDistance * 0.00165;
        const rightX = Math.cos(this.yaw);
        const rightZ = -Math.sin(this.yaw);
        const fwdX = -Math.sin(this.yaw);
        const fwdZ = -Math.cos(this.yaw);
        this.desiredTarget.x = Math.max(-88, Math.min(88, this.desiredTarget.x - (dx * rightX - dy * fwdX) * speed));
        this.desiredTarget.z = Math.max(-42, Math.min(42, this.desiredTarget.z - (dx * rightZ - dy * fwdZ) * speed));
      }
      prev.x = e.clientX;
      prev.y = e.clientY;
    });

    const release = e => this.pointers.delete(e.pointerId);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  zoomBy(factor) {
    this.desiredDistance = Math.max(this.minDistance, Math.min(this.maxDistance, this.desiredDistance * factor));
    this.overview = this.desiredDistance > 125;
  }

  lookAt([x, z], dist = 96) {
    this.follow = false;
    this.desiredTarget.set(x, 4.5, z);
    this.desiredDistance = dist;
    this.overview = dist > 120;
  }

  showCity() {
    this.follow = false;
    this.overview = true;
    this.desiredTarget.set(0, 3.5, 0);
    this.desiredDistance = this.camera.aspect < 1 ? 186 : 162;
    this.desiredYaw = 0;
    this.desiredPitch = 0.62;
  }

  locate([x, z]) {
    this.follow = true;
    this.overview = false;
    this.desiredTarget.set(x, 4.5, z);
    if (this.desiredDistance > 112 || this.desiredDistance < 76) this.desiredDistance = 96;
  }

  updateCamera(snap = false) {
    const lerp = snap ? 1 : 0.1;
    this.target.lerp(this.desiredTarget, lerp);
    this.distance += (this.desiredDistance - this.distance) * lerp;
    this.yaw += (this.desiredYaw - this.yaw) * lerp;
    this.pitch += (this.desiredPitch - this.pitch) * lerp;
    this.overview = this.distance > 125;

    const horiz = Math.cos(this.pitch) * this.distance;
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * horiz,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * horiz
    );
    this.camera.lookAt(this.target);
  }

  project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    if (v.z > 1 || v.z < -1) return null;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h, v.z];
  }

  render(walker, dt) {
    this.time += this.reducedMotion ? dt * 0.15 : dt;
    this.skyUniforms.uTime.value = this.time;
    this.oceanUniforms.uTime.value = this.time;

    // Update blinking visor texture
    const shouldBlink = (this.time % 4.1) < 0.15;
    if (shouldBlink !== this.robotBlink) {
      this.robotBlink = shouldBlink;
      this.visorMat.map = shouldBlink ? this.visorTexBlink : this.visorTexNormal;
      this.visorMat.needsUpdate = true;
    }

    // Update 3D MeRobot position & hover animation (scale slightly larger for clear readable hero silhouette!)
    const sailing = walker.sailing;
    const groundY = sailing ? 0.08 : 1.05;
    this.robotGroup.position.set(walker.position[0], groundY, walker.position[1]);
    this.robotGroup.scale.setScalar(1.25);
    this.robotGroup.rotation.y = walker.moving ? walker.heading : this.yaw * 0.6;
    this.robotPivot.position.y = (sailing ? 0.55 : 0.12) + Math.sin(this.time * 3.2) * 0.16;
    this.robotPivot.rotation.x = walker.moving ? 0.14 : 0;
    this.robotHalo.rotation.z = this.time * 1.8;
    const armSwing = walker.moving ? Math.sin(this.time * 9) * 0.25 : Math.sin(this.time * 2) * 0.06;
    this.leftArm.rotation.x = armSwing;
    this.rightArm.rotation.x = -armSwing;
    this.skimmer.visible = sailing;
    this.botGlow.material.opacity = sailing ? 0.92 : 0.65;

    // Fade in overview beacon ONLY in wide panoramic city overview
    const beaconAlpha = Math.max(0, Math.min(0.65, (this.distance - 118) / 38));
    this.locatorBeacon.material.opacity = beaconAlpha;
    this.locatorBeacon.visible = beaconAlpha > 0.02;

    if (sailing) {
      this.wakeTimer += dt;
      if (this.wakeTimer > 0.18) {
        this.wakeTimer = 0;
        this.spawnWake(walker.position[0], walker.position[1]);
      }
    }

    if (this.follow) {
      this.desiredTarget.set(walker.position[0], 3.2, walker.position[1]);
    }
    this.updateCamera(false);
    this.updateRoute(walker);

    // Animate wake rings
    for (let i = this.wakeRings.length - 1; i >= 0; i--) {
      const w = this.wakeRings[i];
      w.age += dt;
      const t = w.age / 1.1;
      if (t >= 1) {
        this.scene.remove(w.mesh);
        w.mesh.geometry.dispose();
        w.mesh.material.dispose();
        this.wakeRings.splice(i, 1);
      } else {
        const s = 1 + t * 4.5;
        w.mesh.scale.set(s, s, 1);
        w.mesh.material.opacity = (1 - t) * 0.6;
      }
    }

    // Animate holo rings, armillary spheres, prism, lighthouse beam
    for (const r of this.rotators) r.obj.rotation[r.axis] += r.speed * dt;
    for (const f of this.floaters) f.obj.position.y = f.baseY + Math.sin(this.time * f.speed) * f.amp;

    // Animate maglev train gliding continuously along its curved loop
    if (this.maglevCurve && this.trainCars) {
      this.trainCars.forEach((car, i) => {
        const t = ((this.time * 0.042) - i * 0.024 + 10) % 1;
        const p = this.maglevCurve.getPoint(t);
        const look = this.maglevCurve.getPoint((t + 0.008) % 1);
        car.position.set(p.x, p.y + 0.58, p.z);
        car.lookAt(look.x, look.y + 0.58, look.z);
      });
    }

    // Animate autonomous flying AV light-craft
    for (const av of this.avCrafts) {
      const a = this.time * av.speed + av.phase;
      const nx = av.cx + Math.cos(a) * av.rx;
      const nz = av.cz + Math.sin(a) * av.rz;
      const nextA = a + Math.sign(av.speed) * 0.08;
      const tx = av.cx + Math.cos(nextA) * av.rx;
      const tz = av.cz + Math.sin(nextA) * av.rz;
      const ny = av.y + Math.sin(this.time * 1.4 + av.phase) * 0.65;
      av.obj.position.set(nx, ny, nz);
      av.obj.lookAt(tx, ny, tz);
    }

    // Animate gentle tree sway & bobbing yachts
    for (const tr of this.trees) {
      tr.obj.rotation.z = Math.sin(this.time * 1.4 + tr.phase) * 0.028;
    }
    for (const y of this.yachts) {
      y.obj.position.y = y.baseY + Math.sin(this.time * 1.7 + y.phase) * 0.09;
      y.obj.rotation.z = Math.sin(this.time * 1.3 + y.phase) * 0.04;
    }

    // Animate parabolic fountain water droplet arcs
    for (const f of this.fountainJets) {
      const u = (this.time * 0.9 + f.phase / (Math.PI * 2)) % 1;
      const r = u * f.radius;
      const y = Math.sin(u * Math.PI) * f.height;
      f.mesh.position.set(f.ox + Math.cos(f.angle) * r, f.oy + y, f.oz + Math.sin(f.angle) * r);
    }

    // Drift sky-motes gently upward
    if (this.motes) {
      this.motes.rotation.y = Math.sin(this.time * 0.05) * 0.08;
      this.motes.position.y = Math.sin(this.time * 0.3) * 0.9;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

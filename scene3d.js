'use strict';

// Lean Three.js 2.5D scene orchestrator: moods (with auto clock sync), sky/ocean shaders,
// weather particles (sakura/starfall), raycast interactions, interiors, and V4 remote avatar slot.
const MOODS = {
  day: {
    label: '晴昼', icon: 'sun',
    skyTop: 0x1674d6, skyMid: 0x5ccdf9, skyHorizon: 0xe6f8ff,
    sunDir: [-0.56, 0.94, 0.55], sunColor: 0xfff8e8, sunGlow: 0xffeab8,
    keyColor: 0xfff9ee, keyInt: 2.55,
    hemiSky: 0xfffaff, hemiGround: 0xa8a4c6, hemiInt: 1.58,
    rimColor: 0xaddaff, rimInt: 0.52,
    fogColor: 0xc9effd, fogDensity: 0.00125,
    waterDeep: 0x437faf, waterShallow: 0x68dbcb, waterSpec: 0xfff8e0,
    emissiveBoost: 0.5, auroraAlpha: 0.0, starAlpha: 0.0,
    exposure: 0.96, beamAlpha: 0.05
  },
  dusk: {
    label: '星暮', icon: 'sun',
    skyTop: 0x1d256b, skyMid: 0x6e4ea8, skyHorizon: 0xffa68e,
    sunDir: [-0.54, 0.46, 0.7], sunColor: 0xffd2a8, sunGlow: 0xff8ea8,
    keyColor: 0xffd6b5, keyInt: 2.25,
    hemiSky: 0xa6a2ff, hemiGround: 0x324f78, hemiInt: 1.18,
    rimColor: 0x5ef0ff, rimInt: 1.15,
    fogColor: 0x5a5896, fogDensity: 0.00145,
    waterDeep: 0x0f326e, waterShallow: 0x28b8d4, waterSpec: 0xffd8a8,
    emissiveBoost: 1.22, auroraAlpha: 0.34, starAlpha: 0.55,
    exposure: 1.18, beamAlpha: 0.1
  },
  night: {
    label: '极夜', icon: 'moon',
    skyTop: 0x050b1f, skyMid: 0x0c214a, skyHorizon: 0x194775,
    sunDir: [0.46, 0.58, 0.68], sunColor: 0xa8ddff, sunGlow: 0x52f2d2,
    keyColor: 0x90cbff, keyInt: 1.55,
    hemiSky: 0x4278c4, hemiGround: 0x122c4a, hemiInt: 0.92,
    rimColor: 0x4ef7e6, rimInt: 1.38,
    fogColor: 0x0e2648, fogDensity: 0.0015,
    waterDeep: 0x061f47, waterShallow: 0x15a2bd, waterSpec: 0x70f5ff,
    emissiveBoost: 1.85, auroraAlpha: 0.92, starAlpha: 0.95,
    exposure: 1.24, beamAlpha: 0.14
  }
};

function moodForCurrentHour() {
  const h = new Date().getHours();
  if (h >= 6 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}

class XinghaiScene {
  constructor(container, hooks = {}) {
    this.container = container;
    this.hooks = hooks;
    this.moodName = 'day';
    this.weather = 'sakura';
    this.time = 0;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.emissiveMats = [];
    this.avCrafts = [];
    this.wakeRings = [];
    this.wakeTimer = 0;
    this.routeBeads = [];
    this.routeLine = null;
    this.targetRing = null;
    this.lastRouteKey = '';
    this.trainBoost = 0;
    this.remoteAvatars = new Map(); // Reserved cleanly for V4.0 multiplayer sync

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = MOODS.day.exposure;
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.prepend(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(MOODS.day.fogColor, MOODS.day.fogDensity);
    this.camera = new THREE.PerspectiveCamera(34, container.clientWidth / Math.max(1, container.clientHeight), 0.5, 3500);

    // Camera state — opens on sunlit harbourfront plaza framed by skyline, fountain & cherry blossoms!
    this.target = new THREE.Vector3(16, 6.0, 2);
    this.desiredTarget = this.target.clone();
    this.distance = 72;
    this.desiredDistance = 72;
    this.yaw = -0.06;
    this.desiredYaw = -0.06;
    this.pitch = 0.56;
    this.desiredPitch = 0.56;
    this.minDistance = 12;
    this.maxDistance = 950;
    this.follow = true;
    this.overview = false;
    this.savedExteriorCam = null;

    this.raycaster = new THREE.Raycaster();
    this.pointers = new Map();
    this.downPos = null;
    this.dragMoved = false;

    this.initTexturesAndMaterials();
    this.buildLights();
    this.buildSkyDome();
    this.buildOcean();

    this.city = new CityBuilder(this.scene, this.mats, this.tex, this.emissiveMats);
    this.city.buildAll();

    this.buildAmbientLife();
    this.buildWeather();
    this.buildRouteFX();

    this.avatar = new RobotAvatar(this.mats, this.tex.glowCyan, 'blue', 1.25);
    this.scene.add(this.avatar.group);

    this.interiors = new InteriorStage(this.mats, this.tex);

    this.applyMood(this.moodName);
    this.bindControls();
    this.updateCamera(true);
  }

  get inInterior() {
    return Boolean(this.interiors.activeId);
  }

  initTexturesAndMaterials() {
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
      glowCyan: Textures.glowSprite('rgba(255,255,255,0.9)', 'rgba(95,240,255,0.45)', 'rgba(40,180,255,0)'),
      glowGold: Textures.glowSprite('rgba(255,255,255,0.9)', 'rgba(255,220,130,0.48)', 'rgba(255,180,60,0)'),
      glowRose: Textures.glowSprite('rgba(255,255,255,0.9)', 'rgba(255,152,208,0.46)', 'rgba(255,90,170,0)'),
      path: Textures.pathDeck()
    };

    this.mats = {
      titanium: new THREE.MeshStandardMaterial({ map: this.tex.titanium, color: 0xffffff, roughness: 0.28, metalness: 0.22, emissive: 0x243b5e, emissiveIntensity: 0.14 }),
      titaniumDark: new THREE.MeshStandardMaterial({ color: 0x4b688f, roughness: 0.36, metalness: 0.52 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xf7d282, roughness: 0.22, metalness: 0.85, emissive: 0x825918, emissiveIntensity: 0.28 }),
      coral: new THREE.MeshStandardMaterial({ color: 0xff7078, roughness: 0.36, metalness: 0.18, emissive: 0x401218, emissiveIntensity: 0.12 }),
      glassClear: new THREE.MeshStandardMaterial({ color: 0x88e6ff, roughness: 0.08, metalness: 0.32, transparent: true, opacity: 0.52, emissive: 0x1e7ab8, emissiveIntensity: 0.34 }),
      glassSapphire: new THREE.MeshStandardMaterial({ color: 0x3b9eff, roughness: 0.08, metalness: 0.45, transparent: true, opacity: 0.76, emissive: 0x1465c2, emissiveIntensity: 0.44 }),
      glassTeal: new THREE.MeshStandardMaterial({ color: 0x2fd6bc, roughness: 0.1, metalness: 0.38, transparent: true, opacity: 0.82, emissive: 0x107a72, emissiveIntensity: 0.4 }),
      grass: new THREE.MeshStandardMaterial({ map: this.tex.grass, roughness: 0.82 }),
      sand: new THREE.MeshStandardMaterial({ color: 0xf5e7c6, roughness: 0.88 }),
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
    const towerMat = (t, tint, base) => {
      const m = new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.emissiveMap, emissive: 0xffffff, emissiveIntensity: base, color: tint, roughness: 0.14, metalness: 0.52 });
      this.emissiveMats.push({ mat: m, base });
      return m;
    };
    this.mats.towerAzure = towerMat(this.tex.glassAzure, 0xd8f0ff, 0.72);
    this.mats.towerRose = towerMat(this.tex.glassRose, 0xf2e4ff, 0.72);
    this.mats.towerTeal = towerMat(this.tex.glassTeal, 0xd8fff7, 0.72);
    this.mats.towerGold = towerMat(this.tex.glassGold, 0xfff3d8, 0.75);
  }

  buildLights() {
    this.hemi = new THREE.HemisphereLight(0x90deff, 0x2c6887, 1.0);
    this.keyLight = new THREE.DirectionalLight(0xfff6e5, 2.2);
    this.keyLight.position.set(55, 78, 42);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 380;
    const sc = 175;
    Object.assign(this.keyLight.shadow.camera, { left: -sc, right: sc, top: sc * 0.8, bottom: -sc * 0.8 });
    this.keyLight.shadow.bias = -0.00018;
    this.keyLight.shadow.normalBias = .058;
    this.rimLight = new THREE.DirectionalLight(0x4ae8ff, 1.0);
    this.rimLight.position.set(-60, 42, -55);
    this.scene.add(this.hemi, this.keyLight, this.rimLight);
  }

  buildSkyDome() {
    const m = MOODS[this.moodName];
    this.skyUniforms = {
      uTop: { value: new THREE.Color(m.skyTop) }, uMid: { value: new THREE.Color(m.skyMid) },
      uHorizon: { value: new THREE.Color(m.skyHorizon) }, uSunDir: { value: new THREE.Vector3(...m.sunDir).normalize() },
      uSunColor: { value: new THREE.Color(m.sunColor) }, uSunGlow: { value: new THREE.Color(m.sunGlow) },
      uTime: { value: 0 }, uAurora: { value: m.auroraAlpha }, uStars: { value: m.starAlpha }
    };
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.skyUniforms,
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uTop,uMid,uHorizon,uSunDir,uSunColor,uSunGlow;
        uniform float uTime,uAurora,uStars; varying vec3 vD;
        float hash(vec3 p){ p=fract(p*0.3183099+0.1)*17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        void main(){
          vec3 d=normalize(vD); float up=clamp(d.y,0.0,1.0);
          vec3 col=mix(uHorizon,uMid,smoothstep(0.0,0.28,up));
          col=mix(col,uTop,smoothstep(0.18,0.85,up));
          float sd=max(dot(d,normalize(uSunDir)),0.0);
          col+=uSunGlow*pow(sd,7.0)*0.42+uSunColor*pow(sd,96.0)*1.1;
          if(uAurora>0.01&&d.y>0.02){
            float w1=sin(d.x*5.0+uTime*0.18+sin(d.z*3.5+uTime*0.12)*1.5);
            float w2=sin(d.z*4.5-uTime*0.14+d.x*2.2);
            float band=smoothstep(0.15,0.85,w1*0.5+0.5)*smoothstep(0.0,0.9,w2*0.5+0.5);
            float vm=smoothstep(0.05,0.28,d.y)*(1.0-smoothstep(0.45,0.85,d.y));
            col+=mix(vec3(0.18,0.96,0.82),vec3(0.55,0.48,1.0),smoothstep(-0.6,0.6,d.x))*band*vm*uAurora*0.52;
          }
          if(uStars>0.01&&d.y>0.03){
            float st=hash(floor(d*180.0));
            if(st>0.9965) col+=vec3(0.88,0.95,1.0)*uStars*(0.55+0.45*sin(uTime*2.6+st*900.0))*smoothstep(0.03,0.25,d.y)*1.1;
          }
          gl_FragColor=vec4(col,1.0);
          #include <colorspace_fragment>
        }`
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(850, 32, 20), mat));
  }

  buildOcean() {
    const m = MOODS[this.moodName];
    this.oceanUniforms = {
      uTime: { value: 0 }, uDeep: { value: new THREE.Color(m.waterDeep) }, uShallow: { value: new THREE.Color(m.waterShallow) },
      uSkyHorizon: { value: new THREE.Color(m.skyHorizon) }, uSkyTop: { value: new THREE.Color(m.skyTop) },
      uSunDir: { value: new THREE.Vector3(...m.sunDir).normalize() }, uSpec: { value: new THREE.Color(m.waterSpec) },
      uFogColor: { value: new THREE.Color(m.fogColor) }, uFogDensity: { value: m.fogDensity }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.oceanUniforms,
      vertexShader: `uniform float uTime; varying vec3 vW;
        void main(){ vec3 p=position; p.y+=sin(p.x*0.14+uTime*1.1)*cos(p.z*0.11+uTime*0.85)*0.18+sin(p.x*0.06-p.z*0.09+uTime*0.6)*0.14;
        vec4 wp=modelMatrix*vec4(p,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
      fragmentShader: `uniform float uTime,uFogDensity; uniform vec3 uDeep,uShallow,uSkyHorizon,uSkyTop,uSunDir,uSpec,uFogColor; varying vec3 vW;
        void main(){
          vec2 p=vW.xz;
          float nx=cos(p.x*0.55+uTime*1.35)*0.08+cos(p.y*0.42-p.x*0.2+uTime*0.9)*0.06;
          float nz=sin(p.y*0.48+uTime*1.2)*0.08+sin(p.x*0.36+p.y*0.18-uTime*0.8)*0.06;
          vec3 N=normalize(vec3(nx,1.0,nz)); vec3 V=normalize(cameraPosition-vW);
          float fres=pow(1.0-max(dot(N,V),0.0),3.2);
          float dPen=length((p-vec2(-178.0,0.0))/vec2(114.0,185.0));
          float dIsl=length((p-vec2(78.0,0.0))/vec2(118.0,114.0));
          float dLib=length((p-vec2(-55.0,48.0))/vec2(6.5,6.5));
          float dTav=length((p-vec2(-55.0,-28.0))/vec2(10.0,10.0));
          float dR=length((p-vec2(-26.0,122.0))/vec2(24.0,16.0));
          float dS=length((p-vec2(176.0,118.0))/vec2(27.0,19.0));
          float dK=length((p-vec2(182.0,-114.0))/vec2(23.0,17.0));
          float dMin=min(min(min(dPen,dIsl),min(dLib,dTav)),min(min(dR,dS),dK));
          float shallow=1.0-smoothstep(0.92,1.42,dMin);
          float caustic=sin(p.x*.82+sin(p.y*.52)+uTime*1.7)*sin(p.y*2.6+sin(p.x*.56)-uTime*1.4)*0.5+0.5;
          vec3 w=mix(uDeep,uShallow,shallow*0.82+caustic*0.045);
          float foam=(1.0-smoothstep(.985,1.07,dMin))*smoothstep(0.88,0.97,dMin)*(0.42+0.45*smoothstep(0.55,0.95,sin(dMin*46.0-uTime*2.8)*0.5+0.5));
          w=mix(w,vec3(0.82,0.98,1.0),foam);
          w+=vec3(0.12,0.72,0.95)*exp(-pow(p.x*0.08,2.0))*exp(-pow((p.y-12.0)*0.08,2.0))*0.14;
          vec3 col=mix(w,mix(uSkyHorizon,uSkyTop,clamp(reflect(-V,N).y,0.0,1.0)),fres*0.62);
          vec3 H=normalize(normalize(uSunDir)+V);
          col+=uSpec*(pow(max(dot(N,H),0.0),110.0)*1.1+pow(max(dot(N,H),0.0),22.0)*(0.2+0.8*caustic)*0.24);
          col=mix(col,uFogColor,clamp(1.0-exp(-pow(length(cameraPosition-vW)*uFogDensity,2.0)),0.0,1.0));
          gl_FragColor=vec4(col,1.0);
          #include <colorspace_fragment>
        }`
    });
    const geo = new THREE.PlaneGeometry(4500, 4500, 88, 88);
    geo.rotateX(-Math.PI / 2);
    const ocean = new THREE.Mesh(geo, mat);
    ocean.position.y = -0.35;
    this.scene.add(ocean);
  }

  buildAmbientLife() {
    const avTex = [this.tex.glowCyan, this.tex.glowGold, this.tex.glowRose];
    for (let i = 0; i < 18; i++) {
      const craft = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 6), this.mats.titanium);
      body.rotation.x = Math.PI / 2;
      craft.add(body);
      this.city.addGlowSprite(craft, avTex[i % 3], 2.5, 0, 0, -0.7, 0.78);
      this.scene.add(craft);
      this.avCrafts.push({
        obj: craft, cx: i % 3 === 0 ? 0 : (i % 2 === 0 ? -46 : 46), cz: -2 + ((i % 5) - 2) * 3.5,
        rx: i % 3 === 0 ? 52 : 18 + (i % 6) * 8.5, rz: i % 3 === 0 ? 15 : (18 + (i % 6) * 8.5) * 0.62,
        y: 24 + (i % 7) * 2.6, speed: (0.14 + (i % 4) * 0.045) * (i % 2 === 0 ? 1 : -1), phase: (i / 18) * Math.PI * 2
      });
    }
  }

  buildWeather() {
    // Gentle weather particles: Sakura petals or Starfall streaks!
    const count = 360;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 240;
      pos[i * 3 + 1] = Math.random() * 52;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 124;
      vel[i * 3] = 1.2 + Math.random() * 1.4;
      vel[i * 3 + 1] = -(1.4 + Math.random() * 2.2);
      vel[i * 3 + 2] = (Math.random() - 0.5) * 1.1;
    }
    this.weatherGeo = new THREE.BufferGeometry();
    this.weatherGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.weatherVel = vel;
    this.weatherMat = new THREE.PointsMaterial({
      size: 0.95, map: this.tex.glowRose, color: 0xffc8e2,
      transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending
    });
    this.weatherPoints = new THREE.Points(this.weatherGeo, this.weatherMat);
    this.scene.add(this.weatherPoints);
    this.setWeather(this.weather);
  }

  setWeather(mode) {
    this.weather = mode;
    if (!this.weatherPoints) return;
    if (mode === 'clear') {
      this.weatherPoints.visible = false;
    } else if (mode === 'sakura') {
      this.weatherPoints.visible = true;
      this.weatherMat.map = this.tex.glowRose;
      this.weatherMat.color.setHex(0xffc2df);
      this.weatherMat.size = 1.0;
      this.weatherMat.opacity = 0.82;
    } else {
      this.weatherPoints.visible = true;
      this.weatherMat.map = this.tex.glowCyan;
      this.weatherMat.color.setHex(0xa8f4ff);
      this.weatherMat.size = 1.25;
      this.weatherMat.opacity = 0.92;
    }
  }

  buildRouteFX() {
    this.targetRing = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({ map: this.tex.holoCyan, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    this.targetRing.rotation.x = -Math.PI / 2;
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);
  }

  setRobotColor(colorKey) {
    this.avatar.setColor(colorKey);
  }

  triggerEmote(kind) {
    this.avatar.triggerEmote(kind);
  }

  boostTrain() {
    this.trainBoost = 2.6;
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
    this.emissiveMats.forEach(item => { item.mat.emissiveIntensity = item.base * m.emissiveBoost; });
    for (const mat of this.city.art.plants) mat.color.setHex({ day: 0xffffff, dusk: 0xe4bad1, night: 0x748dcc }[moodKey]);
    if (this.city.beamMat) this.city.beamMat.opacity = m.beamAlpha;
    if (this.city.skyBeamMat) this.city.skyBeamMat.opacity = m.beamAlpha * 1.15;
    document.body.dataset.mood = moodKey;
  }

  enterInterior(id) {
    if (this.inInterior) this.interiors.exit(this.scene);
    else this.savedExteriorCam = {
      target: this.desiredTarget.clone(), dist: this.desiredDistance,
      yaw: this.desiredYaw, pitch: this.desiredPitch, follow: this.follow
    };
    const ok = this.interiors.enter(id, this.avatar);
    if (!ok) return false;
    this.follow = false;
    this.overview = false;
    this.desiredTarget.set(0, id === 'nexus' ? 1.5 : 2.5, id === 'nexus' ? -0.4 : -0.6);
    this.desiredDistance = id === 'nexus' ? 35.5 : 28.5;
    this.desiredYaw = 0.0;
    this.desiredPitch = id === 'nexus' ? 0.68 : 0.4;
    this.updateCamera(true);
    return true;
  }

  exitInterior() {
    const id = this.interiors.exit(this.scene);
    if (!id) return null;
    if (this.savedExteriorCam) {
      this.desiredTarget.copy(this.savedExteriorCam.target);
      this.desiredDistance = this.savedExteriorCam.dist;
      this.desiredYaw = this.savedExteriorCam.yaw;
      this.desiredPitch = this.savedExteriorCam.pitch;
      this.follow = this.savedExteriorCam.follow;
      this.updateCamera(true);
    }
    return id;
  }

  setCosmetics(list) {
    this.avatar.setCosmetics(list);
  }

  setStatusAura(key) {
    this.avatar.setStatusAura(key);
  }

  updateRoute(walker) {
    const key = walker.route.length ? walker.destination + '|' + walker.route.join(',') : '';
    if (key !== this.lastRouteKey) {
      this.lastRouteKey = key;
      if (this.routeLine) { this.scene.remove(this.routeLine); this.routeLine.geometry.dispose(); this.routeLine = null; }
      this.routeBeads.forEach(b => this.scene.remove(b));
      this.routeBeads = [];
      if (walker.route.length) {
        const pts = [new THREE.Vector3(walker.position[0], walker.elevation + 1.25, walker.position[1])];
        walker.route.forEach(n => {
          const p = roads[n];
          const elev = nodeElevation[n] ?? 0;
          pts.push(new THREE.Vector3(p[0], n === 'buoy' ? 0.35 : elev + 1.25, p[1]));
        });
        this.routeCurve = new THREE.CatmullRomCurve3(pts);
        this.routeLine = new THREE.Mesh(
          new THREE.TubeGeometry(this.routeCurve, Math.max(16, walker.route.length * 14), 0.24, 6, false),
          new THREE.MeshBasicMaterial({ color: 0x5ff6ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        this.scene.add(this.routeLine);
        const bc = Math.min(18, Math.max(6, Math.floor(this.routeCurve.getLength() / 4)));
        for (let i = 0; i < bc; i++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), this.mats.goldGlow);
          this.scene.add(bead);
          this.routeBeads.push(bead);
        }
        const dest = roads[walker.destination];
        this.targetRing.position.set(dest[0], (nodeElevation[walker.destination] ?? 0) + 1.15, dest[1]);
        this.targetRing.visible = true;
      } else {
        this.routeCurve = null;
        this.targetRing.visible = false;
      }
    }
    if (this.routeCurve && this.routeBeads.length) {
      this.routeBeads.forEach((b, i) => b.position.copy(this.routeCurve.getPoint(((this.time * 0.28) + i / this.routeBeads.length) % 1)));
      this.targetRing.rotation.z = this.time * 1.4;
      const p = 1 + Math.sin(this.time * 4.5) * 0.14;
      this.targetRing.scale.set(p, p, 1);
    }
  }

  spawnWake(x, z) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.9, 20), new THREE.MeshBasicMaterial({ color: 0x7ef8ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, -0.18, z);
    this.scene.add(ring);
    this.wakeRings.push({ mesh: ring, age: 0 });
  }

  handleTap(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);

    if (this.inInterior) {
      const st = this.interiors.active;
      const hitEx = this.raycaster.intersectObjects(st.interactables, true)[0];
      if (hitEx?.object.userData.interact) {
        this.avatar.spawnBurst(0xffe084, 14, 0.85);
        this.hooks.onInteract?.(hitEx.object.userData.interact);
        return;
      }
      const hitFloor = this.raycaster.intersectObject(st.floor, false)[0];
      if (hitFloor) this.interiors.walkTo(hitFloor.point.x, hitFloor.point.z);
      return;
    }

    const hits = this.raycaster.intersectObjects(this.city.interactables, true);
    if (hits.length && hits[0].object.userData.interact) {
      this.hooks.onInteract?.(hits[0].object.userData.interact);
    }
  }

  bindControls() {
    const el = this.renderer.domElement;
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { e.preventDefault(); this.zoomBy(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button, shift: e.shiftKey });
      this.downPos = [e.clientX, e.clientY];
      this.dragMoved = false;
    });
    el.addEventListener('pointermove', e => {
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      if (this.downPos && Math.hypot(e.clientX - this.downPos[0], e.clientY - this.downPos[1]) > 5) this.dragMoved = true;
      if (this.pointers.size === 2) {
        const other = [...this.pointers.entries()].find(([id]) => id !== e.pointerId)?.[1];
        if (other) {
          const oldD = Math.hypot(prev.x - other.x, prev.y - other.y);
          const newD = Math.hypot(e.clientX - other.x, e.clientY - other.y);
          if (oldD > 4) this.zoomBy(oldD / Math.max(4, newD));
        }
      } else if (prev.button === 2 || prev.shift || this.inInterior) {
        this.desiredYaw -= dx * 0.006;
        this.desiredPitch = Math.max(0.24, Math.min(1.18, this.desiredPitch + dy * 0.0045));
      } else {
        this.follow = false;
        const speed = this.desiredDistance * 0.00165;
        const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
        const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
        this.desiredTarget.x = Math.max(worldBounds.minX, Math.min(worldBounds.maxX, this.desiredTarget.x - (dx * rx - dy * fx) * speed));
        this.desiredTarget.z = Math.max(worldBounds.minZ, Math.min(worldBounds.maxZ, this.desiredTarget.z - (dx * rz - dy * fz) * speed));
      }
      prev.x = e.clientX; prev.y = e.clientY;
    });
    const end = e => {
      const wasClick = this.pointers.size === 1 && !this.dragMoved && e.type === 'pointerup' && e.button === 0;
      this.pointers.delete(e.pointerId);
      if (wasClick) this.handleTap(e.clientX, e.clientY);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = this.container.clientWidth, h = Math.max(1, this.container.clientHeight);
    const fitWorld = this.overview && this.desiredDistance > 400;
    this.camera.aspect = w / h;
    if (fitWorld) this.showCity();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  zoomBy(factor) {
    const minD = this.inInterior ? 12 : 24;
    const maxD = this.inInterior ? 38 : this.maxDistance;
    this.desiredDistance = Math.max(minD, Math.min(maxD, this.desiredDistance * factor));
    if (!this.inInterior) this.overview = this.desiredDistance > 250;
  }

  lookAt([x, z], dist = 168, elev = 0) {
    if (this.inInterior) return;
    this.follow = false;
    this.desiredTarget.set(x, elev + 5.5, z);
    this.desiredDistance = dist;
    this.overview = dist > 250;
  }

  showCity() {
    if (this.inInterior) return;
    this.follow = false;
    this.overview = true;
    this.desiredTarget.set(2, 8.0, 4);
    this.desiredDistance = Math.min(this.maxDistance, Math.max(465, 825 / this.camera.aspect));
    this.desiredYaw = 0;
    this.desiredPitch = 0.86;
  }

  locate([x, z], elev = 0) {
    if (this.inInterior) {
      this.desiredTarget.set(this.interiors.robotPos[0], 2.2, this.interiors.robotPos[1]);
      this.desiredDistance = 24;
      return;
    }
    this.follow = true;
    this.overview = false;
    this.desiredTarget.set(x, elev + 5.5, z);
    if (this.desiredDistance > 98) {
      this.desiredDistance = 62;
      this.desiredYaw = -0.08;
      this.desiredPitch = 0.56;
    }
  }

  updateCamera(snap = false) {
    const l = snap ? 1 : 0.1;
    this.target.lerp(this.desiredTarget, l);
    this.distance += (this.desiredDistance - this.distance) * l;
    this.yaw += (this.desiredYaw - this.yaw) * l;
    this.pitch += (this.desiredPitch - this.pitch) * l;
    if (!this.inInterior) this.overview = this.distance > 250;
    const h = Math.cos(this.pitch) * this.distance;
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * h,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * h
    );
    this.camera.lookAt(this.target);
  }

  project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    if (v.z > 1 || v.z < -1) return null;
    return [(v.x * 0.5 + 0.5) * this.container.clientWidth, (-v.y * 0.5 + 0.5) * this.container.clientHeight, v.z];
  }

  robotWorldPos(walker) {
    if (this.inInterior) return [this.interiors.robotPos[0], 0.04, this.interiors.robotPos[1]];
    return [walker.position[0], walker.sailing ? 0.08 : walker.elevation + 1.05, walker.position[1]];
  }

  triggerRemoteEmote(uid, kind) {
    const entry = this.remoteAvatars.get(uid);
    if (entry) entry.avatar.triggerEmote(kind);
  }

  disposeAvatar(avatar) {
    avatar.group.parent?.remove(avatar.group);
    Object.values(avatar.visorTextures).forEach(t => t.dispose());
    avatar.accentMat.dispose();
    avatar.coreMat.dispose();
    avatar.visorMat.dispose();
    avatar.botGlow.material.dispose();
    avatar.locatorBeacon.material.dispose();
  }

  syncRemoteAvatars(peers, dt) {
    const activeIds = new Set();
    const curInterior = this.interiors.activeId;
    const targetScene = curInterior ? this.interiors.active.scene : this.scene;

    if (peers) {
      for (const [uid, peer] of peers) {
        activeIds.add(uid);
        let entry = this.remoteAvatars.get(uid);
        if (!entry) {
          const av = new RobotAvatar(this.mats, this.tex.glowCyan, peer.color, 1.12);
          av.group.position.set(peer.x, peer.interior ? 0.04 : (peer.y ?? 1.05), peer.z);
          entry = { avatar: av, x: peer.x, y: peer.y ?? 1.05, z: peer.z, heading: peer.heading, interior: peer.interior };
          this.remoteAvatars.set(uid, entry);
        }
        if (entry.avatar.colorKey !== peer.color) entry.avatar.setColor(peer.color);
        if (Array.isArray(peer.cosmetics)) entry.avatar.setCosmetics(peer.cosmetics);
        entry.avatar.setStatusAura(peer.active_status || '');

        const sameSpace = (peer.interior || null) === (curInterior || null);
        if (sameSpace) {
          if (entry.avatar.group.parent !== targetScene) targetScene.add(entry.avatar.group);
          entry.avatar.group.visible = true;
          entry.avatar.group.scale.setScalar(curInterior ? 0.96 : 1.12);
        } else {
          entry.avatar.group.visible = false;
        }

        const lerp = Math.min(1, dt * 8.5);
        entry.x += (peer.x - entry.x) * lerp;
        entry.y += ((peer.y ?? 1.05) - entry.y) * lerp;
        entry.z += (peer.z - entry.z) * lerp;
        let dh = peer.heading - entry.heading;
        while (dh > Math.PI) dh -= Math.PI * 2;
        while (dh < -Math.PI) dh += Math.PI * 2;
        entry.heading += dh * lerp;
        entry.interior = peer.interior;

        entry.avatar.update(dt, {
          moving: peer.moving, sailing: !curInterior && peer.sailing, flying: !curInterior && Boolean(peer.flying),
          heading: entry.heading, cameraYaw: this.yaw,
          groundY: curInterior ? 0.04 : (peer.sailing ? 0.08 : entry.y),
          position: [entry.x, entry.z], overviewBeaconAlpha: 0
        });
      }
    }

    for (const [uid, entry] of [...this.remoteAvatars.entries()]) {
      if (!activeIds.has(uid)) {
        this.disposeAvatar(entry.avatar);
        this.remoteAvatars.delete(uid);
      }
    }
  }

  getRemoteProjections(peers) {
    const list = [];
    if (!peers || (this.overview && !this.inInterior)) return list;
    const curInterior = this.interiors.activeId;
    for (const [uid, peer] of peers) {
      if ((peer.interior || null) !== (curInterior || null)) continue;
      const entry = this.remoteAvatars.get(uid);
      if (!entry || !entry.avatar.group.visible) continue;
      const gy = curInterior ? 0.04 : (peer.sailing ? 0.08 : entry.y);
      const head = this.project(entry.x, gy + 4.15, entry.z);
      if (head) list.push({ uid, peer, head });
    }
    return list;
  }

  render(walker, dt, peers = null) {
    this.time += this.reducedMotion ? dt * 0.15 : dt;
    this.updateCamera(false);
    const haze = MOODS[this.moodName].fogDensity * Math.min(1, 150 / this.distance);
    this.scene.fog.density = this.oceanUniforms.uFogDensity.value = haze;
    this.syncRemoteAvatars(peers, dt);

    if (this.inInterior) {
      this.interiors.update(dt, this.time, this.yaw);
      this.renderer.render(this.interiors.active.scene, this.camera);
      return;
    }

    this.skyUniforms.uTime.value = this.time;
    this.oceanUniforms.uTime.value = this.time;
    this.trainBoost = Math.max(0, this.trainBoost - dt * 1.1);

    const beaconAlpha = Math.max(0, Math.min(0.24, (this.distance - 220) / 100));
    this.avatar.update(dt, {
      moving: walker.moving, sailing: walker.sailing, flying: walker.flying, heading: walker.heading,
      cameraYaw: this.yaw, groundY: walker.sailing ? 0.08 : walker.elevation + 1.05,
      position: walker.position, overviewBeaconAlpha: beaconAlpha
    });

    if (walker.sailing) {
      this.wakeTimer += dt;
      if (this.wakeTimer > 0.18) { this.wakeTimer = 0; this.spawnWake(walker.position[0], walker.position[1]); }
    }
    if (this.follow) this.desiredTarget.set(walker.position[0], walker.elevation + 4.5, walker.position[1]);
    this.updateRoute(walker);

    for (let i = this.wakeRings.length - 1; i >= 0; i--) {
      const w = this.wakeRings[i];
      w.age += dt;
      const t = w.age / 1.1;
      if (t >= 1) { this.scene.remove(w.mesh); w.mesh.geometry.dispose(); w.mesh.material.dispose(); this.wakeRings.splice(i, 1); }
      else { w.mesh.scale.set(1 + t * 4.5, 1 + t * 4.5, 1); w.mesh.material.opacity = (1 - t) * 0.6; }
    }

    this.city.animate(this.time, dt, 1 + this.trainBoost);

    for (const av of this.avCrafts) {
      const a = this.time * av.speed + av.phase;
      const na = a + Math.sign(av.speed) * 0.08;
      const ny = av.y + Math.sin(this.time * 1.4 + av.phase) * 0.65;
      av.obj.position.set(av.cx + Math.cos(a) * av.rx, ny, av.cz + Math.sin(a) * av.rz);
      av.obj.lookAt(av.cx + Math.cos(na) * av.rx, ny, av.cz + Math.sin(na) * av.rz);
    }

    if (this.weatherPoints.visible) {
      const arr = this.weatherGeo.attributes.position.array;
      const fallMul = this.weather === 'starfall' ? 3.2 : 1.0;
      const driftMul = this.weather === 'starfall' ? 2.4 : 1.0;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += this.weatherVel[i] * driftMul * dt;
        arr[i + 1] += this.weatherVel[i + 1] * fallMul * dt;
        arr[i + 2] += this.weatherVel[i + 2] * dt + (this.weather === 'sakura' ? Math.sin(this.time * 1.8 + i) * 0.018 : 0);
        if (arr[i + 1] < 0) { arr[i + 1] = 52; arr[i] = (Math.random() - 0.5) * 240; }
        if (arr[i] > 125) arr[i] = -125;
      }
      this.weatherGeo.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

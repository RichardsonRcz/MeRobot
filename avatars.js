'use strict';

// Reusable 3D MeRobot avatar builder with expressions, emotes, hydro-skimmer & particle bursts.
// Structured so V4.0 multiplayer can instantiate remote players with `new RobotAvatar(...)`.
class RobotAvatar {
  constructor(mats, glowTex, colorKey = 'blue', scale = 1.25) {
    this.mats = mats;
    this.glowTex = glowTex;
    this.baseScale = scale;
    this.colorKey = colorKey;
    this.expression = 'normal';
    this.visorTextures = {};
    this.emote = null;
    this.emoteAge = 0;
    this.emoteDur = 0;
    this.bursts = [];
    this.time = 0;

    this.group = new THREE.Group();
    this.group.scale.setScalar(scale);
    this.pivot = new THREE.Group();
    this.group.add(this.pivot);

    this.accentMat = new THREE.MeshStandardMaterial({
      color: 0x31b0ff, roughness: 0.22, metalness: 0.65,
      emissive: 0x174ec9, emissiveIntensity: 0.45
    });
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0x7ce7ff });
    this.visorMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Capsule head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 22), mats.titanium);
    head.scale.set(1.16, 0.92, 0.98);
    head.position.y = 2.6;
    head.castShadow = true;
    this.pivot.add(head);

    // Panoramic curved glass visor facing +Z
    const visorGeo = new THREE.SphereGeometry(0.96, 28, 18, -0.78, 1.56, 1.02, 1.02);
    visorGeo.rotateY(Math.PI / 2);
    const visor = new THREE.Mesh(visorGeo, this.visorMat);
    visor.scale.set(1.14, 0.9, 1.02);
    visor.position.set(0, 2.58, 0.08);
    this.pivot.add(visor);

    // Side ear-pods
    [-1.12, 1.12].forEach(ex => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16), this.accentMat);
      pod.rotation.z = Math.PI / 2;
      pod.position.set(ex, 2.6, 0);
      this.pivot.add(pod);
    });

    // Floating rotating halo antenna ring
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 32), this.coreMat);
    this.halo.rotation.x = Math.PI / 2;
    this.halo.position.y = 3.72;
    this.pivot.add(this.halo);

    // Hovering pearl torso & collar
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 1.18, 20), mats.titanium);
    torso.position.y = 1.28;
    torso.castShadow = true;
    this.pivot.add(torso);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.09, 8, 24), this.accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.72;
    this.pivot.add(collar);

    // Chest luminous energy core + rear badge/wings
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.coreMat);
    core.position.set(0, 1.32, 0.62);
    this.pivot.add(core);
    const backBadge = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20), this.coreMat);
    backBadge.position.set(0, 1.32, -0.62);
    this.pivot.add(backBadge);
    [-0.36, 0.36].forEach(fx => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.42), this.accentMat);
      fin.position.set(fx, 1.48, -0.55);
      fin.rotation.x = -0.35;
      this.pivot.add(fin);
    });

    // Floating articulated arms
    this.leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 6, 10), mats.titanium);
    this.leftArm.position.set(-0.92, 1.25, 0);
    this.leftArm.rotation.z = 0.24;
    this.pivot.add(this.leftArm);
    this.rightArm = this.leftArm.clone();
    this.rightArm.position.x = 0.92;
    this.rightArm.rotation.z = -0.24;
    this.pivot.add(this.rightArm);

    // Anti-gravity thruster ring & ground glow sprite
    this.thrusterRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 24), this.coreMat);
    this.thrusterRing.rotation.x = Math.PI / 2;
    this.thrusterRing.position.y = 0.42;
    this.pivot.add(this.thrusterRing);

    const glowMat = new THREE.SpriteMaterial({
      map: glowTex, transparent: true, opacity: 0.68,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    this.botGlow = new THREE.Sprite(glowMat);
    this.botGlow.scale.set(4.2, 4.2, 1);
    this.botGlow.position.set(0, 0.35, 0);
    this.group.add(this.botGlow);

    // Translucent glass Hydro-Skimmer pod (visible while sailing across strait)
    this.skimmer = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 2.8, 8, 16), mats.titanium);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.1, 1, 0.42);
    hull.position.y = 0.15;
    this.skimmer.add(hull);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 8, 32), mats.cyanGlow);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, 1.85, 1);
    rim.position.y = 0.15;
    this.skimmer.add(rim);
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      mats.glassClear
    );
    canopy.scale.set(0.95, 0.85, 1.6);
    canopy.position.y = 0.35;
    this.skimmer.add(canopy);
    this.skimmer.visible = false;
    this.group.add(this.skimmer);

    // Overview vertical beacon (only visible in wide city overview)
    this.locatorBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.55, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x62f4ff, transparent: true, opacity: 0.0,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
      })
    );
    this.locatorBeacon.position.y = 12;
    this.group.add(this.locatorBeacon);

    // Soft local fill light so hero robot shines in dusk & night
    this.fillLight = new THREE.PointLight(0x9ceeff, 1.5, 14);
    this.fillLight.position.set(0, 3.6, 3.8);
    this.group.add(this.fillLight);

    this.burstGroup = new THREE.Group();
    this.group.add(this.burstGroup);

    // V5.0 Unlockable 3D Cosmetics (double halo, orbiting mini-drone, stardust trail)
    this.cosmeticSet = new Set();
    this.doubleHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.05, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.9 })
    );
    this.doubleHalo.position.y = 3.72;
    this.doubleHalo.rotation.set(Math.PI / 2.3, 0.35, 0);
    this.doubleHalo.visible = false;
    this.pivot.add(this.doubleHalo);

    this.dronePivot = new THREE.Group();
    this.dronePivot.position.y = 2.6;
    const droneBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mats.titanium);
    droneBall.position.x = 1.9;
    const droneEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), this.coreMat);
    droneEye.position.set(1.9, 0.02, 0.24);
    this.dronePivot.add(droneBall, droneEye);
    this.dronePivot.visible = false;
    this.group.add(this.dronePivot);
    this.dustTimer = 0;

    // Aero-pod jet ring (visible when ascending Sky-Lift bridges to Aether floating island!)
    this.aeroRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.1, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe288, transparent: true, opacity: 0.88 })
    );
    this.aeroRing.rotation.x = Math.PI / 2;
    this.aeroRing.position.y = 0.25;
    this.aeroRing.visible = false;
    this.group.add(this.aeroRing);

    // V6.5 Ambient Social Status Aura (ground glowing halo ring synced with online friends!)
    this.statusAuraKey = '';
    this.auraMat = new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false });
    this.auraOuterMat = new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false });
    this.auraGroup = new THREE.Group();
    this.auraInner = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.38, 40), this.auraMat);
    this.auraInner.rotation.x = -Math.PI / 2;
    this.auraInner.position.y = 0.08;
    this.auraOuter = new THREE.Mesh(new THREE.RingGeometry(1.62, 1.76, 40), this.auraOuterMat);
    this.auraOuter.rotation.x = -Math.PI / 2;
    this.auraOuter.position.y = 0.06;
    this.auraGroup.add(this.auraInner, this.auraOuter);
    this.auraGroup.visible = false;
    this.group.add(this.auraGroup);

    this.setColor(colorKey);
  }

  setStatusAura(key) {
    const k = typeof key === 'string' && Object.hasOwn(STATUS_AURAS, key) ? key : '';
    this.statusAuraKey = k;
    const def = STATUS_AURAS[k];
    if (!def || !def.color) {
      this.auraGroup.visible = false;
      return;
    }
    this.auraGroup.visible = true;
    this.auraMat.color.setHex(def.color);
    this.auraOuterMat.color.setHex(def.color);
  }

  setCosmetics(list) {
    this.cosmeticSet = new Set(Array.isArray(list) ? list : [...(list || [])]);
    this.doubleHalo.visible = this.cosmeticSet.has('double_halo');
    this.dronePivot.visible = this.cosmeticSet.has('drone');
  }

  setColor(colorKey) {
    if (!Object.hasOwn(colors, colorKey)) return;
    this.colorKey = colorKey;
    const [, primary, deep, , glow] = colors[colorKey];
    this.accentMat.color.set(primary);
    this.accentMat.emissive.set(deep);
    this.coreMat.color.set(glow);
    this.locatorBeacon.material.color.set(glow);

    Object.values(this.visorTextures).forEach(t => t.dispose());
    this.visorTextures = {
      normal: Textures.robotVisor(glow, 'normal'),
      blink: Textures.robotVisor(glow, 'blink'),
      happy: Textures.robotVisor(glow, 'happy'),
      star: Textures.robotVisor(glow, 'star'),
      sleepy: Textures.robotVisor(glow, 'sleepy')
    };
    this.applyExpression(this.expression);
  }

  applyExpression(expr) {
    const tex = this.visorTextures[expr] ?? this.visorTextures.normal;
    if (tex && this.visorMat.map !== tex) {
      this.visorMat.map = tex;
      this.visorMat.needsUpdate = true;
    }
    this.expression = expr;
  }

  triggerEmote(kind, duration = 2.6) {
    this.emote = kind;
    this.emoteAge = 0;
    this.emoteDur = kind === 'rest' ? 999 : duration;
    const colorMap = { wave: 0x70f4ff, cheer: 0xffe07d, rest: 0xc2b8ff, sparkle: 0xffb3da };
    this.spawnBurst(colorMap[kind] ?? 0x70f4ff, kind === 'cheer' ? 18 : 10, kind === 'rest' ? 0.45 : 1.0);
  }

  clearEmote() {
    this.emote = null;
    this.emoteAge = 0;
    this.emoteDur = 0;
  }

  spawnBurst(hex = 0x70f4ff, count = 12, power = 1) {
    const geo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.95 });
      const mesh = new THREE.Mesh(geo, mat);
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = (1.6 + Math.random() * 2.2) * power;
      mesh.position.set(0, 2.8, 0);
      this.burstGroup.add(mesh);
      this.bursts.push({
        mesh, age: 0, life: 0.75 + Math.random() * 0.55,
        vx: Math.cos(a) * spd, vy: (2.2 + Math.random() * 2.4) * power, vz: Math.sin(a) * spd
      });
    }
  }

  update(dt, opts) {
    const { moving, sailing, flying = false, heading, cameraYaw, groundY, position, overviewBeaconAlpha = 0 } = opts;
    this.time += dt;
    this.group.position.set(position[0], groundY, position[1]);
    this.group.rotation.y = moving ? heading : cameraYaw * 0.55;
    this.aeroRing.visible = Boolean(flying);
    if (this.auraGroup.visible) {
      const pulse = 1 + Math.sin(this.time * 2.8) * 0.08;
      this.auraOuter.scale.set(pulse, pulse, 1);
      this.auraOuterMat.opacity = 0.28 + (Math.sin(this.time * 2.8) * 0.5 + 0.5) * 0.24;
      this.auraInner.rotation.z = this.time * 0.55;
    }
    if (this.doubleHalo.visible) {
      this.doubleHalo.rotation.z -= 1.4 * dt;
      this.doubleHalo.rotation.y = Math.sin(this.time * 1.1) * 0.35;
    }
    if (this.dronePivot.visible) {
      this.dronePivot.rotation.y += 1.65 * dt;
      this.dronePivot.position.y = 2.6 + Math.sin(this.time * 3.1) * 0.22;
    }
    if (moving && this.cosmeticSet.has('stardust')) {
      this.dustTimer += dt;
      if (this.dustTimer > 0.14) {
        this.dustTimer = 0;
        this.spawnBurst(0xffe084, 2, 0.25);
      }
    }

    if (moving && this.emote === 'rest') this.clearEmote();
    if (this.emote) {
      this.emoteAge += dt;
      if (this.emoteAge >= this.emoteDur) this.clearEmote();
    }

    // Expressions & blinking
    let expr = 'normal';
    if (this.emote === 'wave') expr = 'happy';
    else if (this.emote === 'cheer') expr = 'star';
    else if (this.emote === 'rest') expr = 'sleepy';
    else if (this.time % 4.1 < 0.15) expr = 'blink';
    this.applyExpression(expr);

    // Base hover, tilt & arm poses
    let pivotY = (sailing ? 0.55 : 0.14) + Math.sin(this.time * 3.2) * 0.16;
    let pivotRotX = moving ? 0.14 : 0;
    let pivotRotZ = 0;
    let leftX = moving ? Math.sin(this.time * 9) * 0.25 : Math.sin(this.time * 2) * 0.06;
    let rightX = -leftX;
    let leftZ = 0.24, rightZ = -0.24;
    let haloSpeed = 1.8;

    if (this.emote === 'wave') {
      rightZ = -2.35 + Math.sin(this.time * 14) * 0.35;
      rightX = 0.15;
      pivotRotZ = 0.08 * Math.sin(this.time * 7);
      haloSpeed = 3.6;
    } else if (this.emote === 'cheer') {
      pivotY += Math.abs(Math.sin(this.time * 7.5)) * 0.85;
      leftZ = 2.55;
      rightZ = -2.55;
      haloSpeed = 6.0;
    } else if (this.emote === 'rest') {
      pivotY = -0.22 + Math.sin(this.time * 1.4) * 0.06;
      pivotRotX = -0.06;
      leftZ = 0.12;
      rightZ = -0.12;
      haloSpeed = 0.65;
    }

    this.pivot.position.y = pivotY;
    this.pivot.rotation.x = pivotRotX;
    this.pivot.rotation.z = pivotRotZ;
    this.leftArm.rotation.x = leftX;
    this.rightArm.rotation.x = rightX;
    this.leftArm.rotation.z = leftZ;
    this.rightArm.rotation.z = rightZ;
    this.halo.rotation.z += haloSpeed * dt;

    this.skimmer.visible = Boolean(sailing);
    this.botGlow.material.opacity = sailing ? 0.92 : this.emote === 'rest' ? 0.38 : 0.66;
    this.locatorBeacon.material.opacity = overviewBeaconAlpha;
    this.locatorBeacon.visible = overviewBeaconAlpha > 0.02;

    // Particle bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      if (b.age >= b.life) {
        this.burstGroup.remove(b.mesh);
        b.mesh.material.dispose();
        this.bursts.splice(i, 1);
      } else {
        b.vy -= 5.8 * dt;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        b.mesh.rotation.x += 4 * dt;
        b.mesh.rotation.y += 4 * dt;
        b.mesh.material.opacity = 1 - b.age / b.life;
      }
    }
  }
}

'use strict';

// The three embedded WebP sheets work offline, including in a file:// tab.
// Split once on decode so each tile has independent mipmaps and wrap modes.
const harbourSheets = [];
function readTiles(source, regions) {
  const image = new Image();
  const maps = regions.map(() => {
    const map = new THREE.Texture();
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return map;
  });
  image.onload = () => {
    regions.forEach(([x, y, w, h], i) => {
      const c = document.createElement('canvas');
      c.width = Math.round(w * image.width);
      c.height = Math.round(h * image.height);
      c.getContext('2d').drawImage(image, Math.round(x * image.width), Math.round(y * image.height),
        c.width, c.height, 0, 0, c.width, c.height);
      maps[i].image = c;
      maps[i].needsUpdate = true;
    });
  };
  harbourSheets.push(new Promise(resolve => {
    image.addEventListener('load', resolve, {once:true});
    image.addEventListener('error', resolve, {once:true});
  }));
  image.src = source;
  return maps;
}

class HarbourArt {
  constructor(city) {
    this.city = city;
    const [tiles, stone, paving, turf] = readTiles(SURFACES_ATLAS, [
      [.002, .001, .496, .48], [.502, .002, .496, .496],
      [.002, .502, .496, .496], [.502, .502, .496, .496]
    ]);
    const [shop, upper, tracery, gates] = readTiles(FACADES_ATLAS, [
      [.001, .001, .496, .474], [.502, .003, .496, .472],
      [.001, .48, .496, .516], [.502, .502, .496, .496]
    ]);
    this.plants = readTiles(GARDEN_ATLAS, [
      [0, 0, .496, .498], [.5, 0, .5, .498], [0, .606, .498, .296], [.5, .5, .5, .5]
    ]).map(map => new THREE.SpriteMaterial({ map, alphaTest: .32, transparent: false, toneMapped: false }));
    const surface = (map, color = 0xffffff) => new THREE.MeshLambertMaterial({ map, color });
    const lit = map => {
      const mat = surface(map);
      mat.emissiveMap = map;
      mat.emissive.setHex(0xffc47c);
      city.emissiveMats.push({ mat, base: .32 });
      return mat;
    };
    this.shop = lit(shop);
    this.windows = lit(upper);
    this.tracery = lit(tracery);
    this.door = lit(gates);
    this.roof = surface(tiles);
    this.ashlar = surface(stone);
    this.cobbles = surface(paving, 0xfff7ec);
    this.wood = surface(null, 0x763e2a);
    this.brass = surface(null, 0xffbe55);
    this.slate = surface(null, 0x296481);
    this.cream = surface(null, 0xffedca);
    this.turf = surface(turf, 0xb6e1ad);
    turf.repeat.setScalar(.15);
    this.cube = new THREE.BoxGeometry();
    this.plane = new THREE.PlaneGeometry();
    this.shadow = new THREE.MeshBasicMaterial({
      map: Textures.glowSprite('rgba(55,28,37,.56)', 'rgba(62,39,40,.28)', 'rgba(55,38,39,0)'),
      transparent: true, depthWrite: false
    });
  }

  mesh(parent, geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  box(parent, mat, w, h, d, x, y, z) {
    const m = this.mesh(parent, this.cube, mat, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }

  // Keep the courses of stone at a fixed world scale, even across long roads.
  path(parent, x, z, width, length, yaw = 0, y = 1.025) {
    const geo = new THREE.PlaneGeometry(width, length);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * width / 6, uv.getY(i) * length / 6);
    geo.rotateX(-Math.PI / 2);
    const panel = this.mesh(parent, geo, this.cobbles, x, y, z);
    panel.castShadow = false;
    panel.rotation.y = yaw;
    return panel;
  }

  shade(parent, x, z, width, depth, y = 1.085) {
    const m = this.mesh(parent, this.plane, this.shadow, x, y, z);
    m.rotation.x = -Math.PI / 2;
    m.scale.set(width, depth, 1);
    m.castShadow = m.receiveShadow = false;
  }

  plant(parent, type, x, z, size, y = 1.06) {
    const s = new THREE.Sprite(this.plants[type]);
    s.center.set(type === 3 ? .44 : .5, type === 3 ? .035 : .025);
    s.scale.set(size, type === 2 ? size * .6 : size, 1);
    s.position.set(x, y, z);
    parent.add(s);
    this.shade(parent, x, z, size * (type === 3 ? .44 : 1.15), size * .75, y + .025);
  }

  garden(parent, trees, lamps = [], flowers = []) {
    trees.forEach(([x, z, size, blossom]) => {
      this.plant(parent, blossom ? 1 : 0, x, z, size);
      this.plant(parent, 2, x + .5, z + .65, size * .38);
    });
    lamps.forEach(([x, z]) => this.plant(parent, 3, x, z, 3.6));
    flowers.forEach(([x, z, size]) => this.plant(parent, 2, x, z, size || 2.1));
  }

  // A pitched roof with independent sloped faces, a ridge, and inset stone gables.
  pitched(g, w, d, base, rise, mat = this.roof) {
    const run = d / 2 + .35;
    const slope = Math.hypot(run, rise);
    const triangle = new THREE.Shape();
    triangle.moveTo(-d / 2, 0);
    triangle.lineTo(d / 2, 0);
    triangle.lineTo(0, rise);
    triangle.closePath();
    const ends = new THREE.ShapeGeometry(triangle);
    const uv = ends.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / d + .5, uv.getY(i) / rise);
    for (const side of [-1, 1]) {
      const slopePanel = this.box(g, mat, w + .78, .18, slope, 0, base + rise / 2, side * run / 2);
      slopePanel.rotation.order = 'YXZ';
      slopePanel.rotation.set(Math.atan2(rise, run), side > 0 ? 0 : Math.PI, 0);
      this.box(g, this.wood, w + .8, .19, .19, 0, base - .09, side * run);
      this.mesh(g, ends, this.ashlar, side * w / 2, base, 0).rotation.y = side * Math.PI / 2;
    }
    this.box(g, this.wood, w + .92, .2, .25, 0, base + rise, 0);
  }

  turret(g, x, z, r, height) {
    const drum = (top, bottom, h, y, mat) =>
      this.mesh(g, new THREE.CylinderGeometry(top, bottom, h, 12), mat, x, y, z);
    drum(r, r, height, height / 2, this.ashlar);
    for (const y of [.35, height - .35, height]) drum(r * 1.13, r * 1.13, .18, y, this.brass);
    drum(.04, r * 1.42, r * 2.8, height + r * 1.4, this.slate);
    drum(.04, r * 1.1, r * 2.55, height + r * 1.9, this.slate);
    drum(.01, .14, .85, height + r * 3.18, this.brass);
    this.mesh(g, new THREE.SphereGeometry(.18, 10, 8), this.brass, x, height + r * 3.22, z);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const win = this.mesh(g, this.plane, this.tracery, x + r * Math.sin(a), height - 1.75, z + r * Math.cos(a));
      win.scale.set(r * .85, 2, 1);
      win.rotation.y = a;
    }
  }

  house(parent, x, z, w, d, floors, kind, y = 1.04) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    const manor = ['gallery', 'school', 'crystal'].includes(kind);
    const front = manor ? this.door : this.shop;
    const side = manor ? this.tracery : this.windows;
    const h = 3.45;
    this.shade(parent, x, z, w * 1.7, d * 2, y + .055);
    this.box(g, this.ashlar, w + .34, .36, d + .4, 0, .18, 0);
    for (let i = 0; i < floors; i++) {
      const level = i * h + .32;
      this.box(g, [side, side, this.wood, this.wood, i ? side : front, side], w, h, d, 0, level + h / 2, 0);
      this.box(g, this.wood, w + .36, .22, d + .38, 0, level + h, 0);
      for (const s of [-1, 1]) {
        this.box(g, manor ? this.cream : this.wood, .26, h, .28, s * w / 2, level + h / 2, d / 2);
      }
    }
    const top = h * floors + .4;
    this.pitched(g, w, d, top, d * .52);
    if (manor || kind === 'mall') {
      for (const s of [-1, 1]) this.turret(g, s * w * .52, d * .24, w * .165, top + .66);
    } else {
      this.box(g, this.ashlar, .8, 2.3, .76, w * .28, top + d * .43, -.56);
      this.box(g, this.wood, .95, .23, .91, w * .28, top + d * .43 + 1.12, -.56);
    }
    for (const s of [-1, 1]) this.plant(g, 2, s * w * .4, d / 2 + .34, 1.76, .055);
    if (kind === 'crystal' || kind === 'nexus') {
      const jewel = this.mesh(g, new THREE.OctahedronGeometry(1.1), kind === 'crystal' ? this.city.mats.cyanGlow : this.city.mats.goldGlow, 0, top + d * .52 + 2, 0);
      jewel.scale.y = 1.55;
      this.city.rotators.push({ obj: jewel, axis: 'y', speed: .65 });
      this.city.addGlowSprite(g, this.city.tex.glowGold, 6, 0, jewel.position.y, 0);
    }
    if (places[kind]?.interior) this.city.tagInteractable(g, { type: 'landmark', place: kind, interior: kind });
    return g;
  }
}

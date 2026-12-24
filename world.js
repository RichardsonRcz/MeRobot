'use strict';

// World coordinates match the source image. An edge represents a walkable path.
const roads = {
  plaza: [804, 467],
  west: [580, 411], steps: [451, 395], school: [423, 329],
  cbd: [812, 342],
  east: [966, 394], avenue: [1148, 401], mall: [1247, 356],
  south: [735, 564], gate: [737, 691], beach: [735, 761],
  sand: [417, 769], garden: [372, 695], park: [327, 643],
  cove: [1063, 776], slope: [1089, 704], food: [1057, 654],
  shore: [1228, 783], jetty: [1263, 744], tower: [1348, 669]
};

const streets = [
  ['school','steps','west','plaza','east','avenue','mall'],
  ['west','cbd','east'], ['cbd','plaza'],
  ['west','south'], ['plaza','south','gate','beach'],
  ['park','garden','sand','beach','cove','shore','jetty','tower'],
  ['cove','slope','food']
];

const places = {
  school: { name: '樱花学校', pin: [326, 209], stroll: [[394,305],[424,331],[442,350],[409,317]] },
  cbd: { name: '云端 CBD', pin: [822, 172], stroll: [[767,349],[805,322],[843,342],[868,363]] },
  mall: { name: '星光商场', pin: [1310, 247], stroll: [[1216,365],[1243,352],[1293,356],[1274,367]] },
  park: { name: '喷泉公园', pin: [324, 492], stroll: [[273,632],[324,643],[360,638],[388,647]] },
  food: { name: '汉堡餐厅', pin: [997, 561], stroll: [[1005,658],[1046,662],[1086,651],[1060,671]] },
  tower: { name: '海角灯塔', pin: [1434, 526], stroll: [[1307,691],[1336,667],[1371,660],[1319,678]] }
};

const distance = (a,b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const neighbors = Object.fromEntries(Object.keys(roads).map(key => [key, []]));
for (const street of streets) {
  for (let i = 1; i < street.length; i++) {
    const a = street[i - 1], b = street[i];
    neighbors[a].push(b);
    neighbors[b].push(a);
  }
}

function shortestPath(start, end) {
  const unvisited = new Set(Object.keys(roads));
  const cost = Object.fromEntries([...unvisited].map(key => [key, Infinity]));
  cost[start] = 0;
  const via = {};
  while (unvisited.size) {
    const node = [...unvisited].reduce((a,b) => cost[a] < cost[b] ? a : b);
    if (node === end) break;
    unvisited.delete(node);
    for (const next of neighbors[node]) {
      const score = cost[node] + distance(roads[node], roads[next]);
      if (score < cost[next]) {
        cost[next] = score;
        via[next] = node;
      }
    }
  }
  const path = [end];
  while (path[0] !== start) path.unshift(via[path[0]]);
  return { path, length: cost[end] };
}

class Walker {
  constructor(place) {
    this.at = place;
    this.destination = place;
    this.position = [...roads[place]];
    this.route = [];
    this.rest = 2;
    this.strollIndex = -1;
  }

  travel(destination) {
    // A new order halfway along a street can continue or turn back.
    const options = [this.at];
    if (this.route.length) options.push(this.route[0]);
    const routes = options.map(node => {
      const route = shortestPath(node, destination);
      route.length += distance(this.position, roads[node]);
      return route;
    });
    this.route = routes.sort((a,b) => a.length - b.length)[0].path;
    this.destination = destination;
    this.strollTarget = null;
    this.strollIndex = -1;
    this.rest = 0;
  }

  advance(dt) {
    if (this.rest > 0) {
      this.rest -= dt;
      return;
    }
    const next = this.route[0];
    if (!next && !this.strollTarget) {
      const spots = places[this.at]?.stroll;
      if (!spots) return;
      const choices = spots.filter((_, i) => i !== this.strollIndex);
      const spot = choices[Math.floor(Math.random() * choices.length)];
      this.strollIndex = spots.indexOf(spot);
      this.strollTarget = [spot[0] + Math.random() * 8 - 4, spot[1] + Math.random() * 5 - 2];
    }
    const target = next ? roads[next] : this.strollTarget;
    const remaining = distance(this.position, target);
    const step = dt * (next ? 222 : 31);
    if (remaining <= step) {
      this.position = [...target];
      if (next) this.at = this.route.shift();
      if (!this.route.length) {
        this.strollTarget = null;
        this.rest = 1.2 + Math.random() * 2.5;
      }
      return;
    }
    this.position = this.position.map((v, i) => v + (target[i] - v) * step / remaining);
  }
}

const viewport = document.querySelector('#viewport');
const scene = document.querySelector('#scene');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const worldWidth = 1672;
const worldHeight = 941;

class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
    this.follow = true;
    this.pointers = new Map();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    viewport.addEventListener('wheel', event => {
      const message = event.target.closest('.speech')?.querySelector('span');
      if (message && message.scrollHeight > message.clientHeight) return;
      event.preventDefault();
      this.scale(this.zoom * Math.exp(-event.deltaY * 0.0012), event.clientX, event.clientY);
    }, { passive: false });
    viewport.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('button')) return;
      viewport.setPointerCapture(event.pointerId);
      this.pointers.set(event.pointerId, [event.clientX, event.clientY]);
    });
    viewport.addEventListener('pointermove', event => this.drag(event));
    viewport.addEventListener('lostpointercapture', event => this.pointers.delete(event.pointerId));
  }

  resize() {
    this.width = viewport.clientWidth;
    this.height = viewport.clientHeight;
    const fitWidth = this.width / worldWidth;
    const fitHeight = this.height / worldHeight;
    // Fit the landmarks on landscape screens, allow horizontal panning on phones.
    const landscape = this.width / this.height >= 1.2;
    this.base = Math.max(fitWidth, fitHeight * (landscape ? .84 : 1));
    this.ratio = Math.max(.78, fitHeight / this.base);
    this.minZoom = Math.min(1, Math.max(.68, fitWidth / this.base));
    this.zoom = clamp(this.zoom, this.minZoom, 2.2);
    this.render();
  }

  render() {
    this.sx = this.base * this.zoom;
    this.sy = this.sx * this.ratio;
    const gapX = this.width - worldWidth * this.sx;
    const gapY = this.height - worldHeight * this.sy;
    this.x = gapX < 0 ? clamp(this.x, gapX, 0) : gapX / 2;
    this.y = gapY < 0 ? clamp(this.y, gapY, 0) : gapY / 2;
    scene.style.transform = `translate(${this.x}px,${this.y}px) scale(${this.sx},${this.sy})`;
    scene.style.setProperty('--ix', 1 / this.sx);
    scene.style.setProperty('--iy', 1 / this.sy);
    document.querySelector('#zoom-in').disabled = this.zoom >= 2.2;
    document.querySelector('#zoom-out').disabled = this.zoom <= this.minZoom;
  }

  scale(zoom, x = this.width / 2, y = this.height / 2) {
    const value = clamp(zoom, this.minZoom, 2.2);
    const factor = value / this.zoom;
    this.x = x - (x - this.x) * factor;
    this.y = y - (y - this.y) * factor;
    this.zoom = value;
    this.follow = false;
    this.render();
  }

  focus([x,y], snap = false) {
    if (this.zoom < 1) {
      this.y = (this.height - worldHeight * this.sy) / 2;
    }
    const k = snap ? 1 : .14;
    const tx = clamp(this.width / 2 - x * this.sx, Math.min(0, this.width - worldWidth * this.sx), 0);
    const ty = this.zoom < 1 ? this.y : clamp(this.height * .53 - y * this.sy, Math.min(0, this.height - worldHeight * this.sy), 0);
    if (Math.abs(tx - this.x) + Math.abs(ty - this.y) < .1) return;
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k;
    this.render();
  }

  drag(event) {
    const old = this.pointers.get(event.pointerId);
    if (!old) return;
    const current = [event.clientX,event.clientY];
    this.pointers.set(event.pointerId,current);
    this.follow = false;
    if (this.pointers.size === 2) {
      const other = [...this.pointers.values()].find(point => point !== current);
      this.scale(this.zoom * distance(current,other) / Math.max(1,distance(old,other)), ...other);
    } else {
      this.x += current[0] - old[0];
      this.y += current[1] - old[1];
      this.render();
    }
  }
}

const trail = document.querySelector('#trail').getContext('2d');
function drawTrail(walker, time) {
  trail.clearRect(0, 0, worldWidth, worldHeight);
  if (!walker.route.length) return;
  trail.beginPath();
  trail.moveTo(...walker.position);
  for (const node of walker.route) trail.lineTo(...roads[node]);
  trail.lineCap = 'round';
  trail.setLineDash([1, 17]);
  trail.lineDashOffset = -time / 55;
  trail.strokeStyle = '#fffef1';
  trail.lineWidth = 10;
  trail.stroke();
  trail.strokeStyle = '#2478ee';
  trail.lineWidth = 6;
  trail.stroke();
}

const fx = document.querySelector('#effects').getContext('2d');
const sparkles = Array.from({length: 48}, (_,i) => {
  if (i < 14) return [1580 + Math.random() * 90, Math.random() * 750];
  return [Math.random() * worldWidth, 851 + Math.random() * 87];
});

function environment(time) {
  fx.clearRect(0, 0, worldWidth, worldHeight);
  sparkles.forEach(([x,y], i) => {
    const size = Math.round(Math.sin(time / 540 + i * 7) ** 16 * 7);
    if (!size) return;
    fx.fillStyle = '#fff';
    fx.fillRect(x - size, y, size * 2, 2);
    fx.fillRect(x - 1, y - size, 2, size * 2);
  });
  for (let i = 0; i < 24; i++) {
    const age = (time / 7600 + i * .29) % 1;
    const x = Math.round(((i * 351) % 1430) + age * 130 + Math.sin(14 * age) * 16);
    const y = Math.round(80 + ((i * 439) % 460) + age * 190);
    fx.globalAlpha = Math.sin(age * Math.PI);
    fx.fillStyle = '#f48198';
    fx.fillRect(x,y,6,4);
    fx.fillStyle = '#ffd4e1';
    fx.fillRect(x+2,y-2,5,3);
  }
  fx.globalAlpha = 1;
}

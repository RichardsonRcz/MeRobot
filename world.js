'use strict';

// Graph navigation and 3D locomotion (walk, sea ferry skimmer, and sky-lift flight!).
const roads = { ...seaNodes, ...skyNodes };
const places = {};
const streets = [...ferries, ...skyLinks];

for (const [id, district] of Object.entries(districts)) {
  for (const [name, point] of Object.entries(district.nodes)) {
    if (roads[name]) throw new Error('Duplicate road node ' + name);
    roads[name] = point;
  }
  streets.push(...district.paths);
  for (const [name, landmark] of Object.entries(district.landmarks)) {
    places[name] = {
      district: id,
      name: landmark.name,
      icon: landmark.icon ?? name,
      anchor: landmark.anchor,
      interior: landmark.interior ?? null,
      streetScene: Boolean(landmark.streetScene),
      pin: landmark.pin,
      elevation: nodeElevation[name] ?? district.elevation ?? 0,
      stroll: landmark.stroll
    };
  }
}

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const neighbors = Object.fromEntries(Object.keys(roads).map(key => [key, []]));
for (const street of streets) {
  for (let i = 1; i < street.length; i++) {
    const a = street[i - 1], b = street[i];
    if (!neighbors[a].includes(b)) neighbors[a].push(b);
    if (!neighbors[b].includes(a)) neighbors[b].push(a);
  }
}

function shortestPath(start, end) {
  const unvisited = new Set(Object.keys(roads));
  const cost = Object.fromEntries([...unvisited].map(key => [key, Infinity]));
  cost[start] = 0;
  const via = {};
  while (unvisited.size) {
    const node = [...unvisited].reduce((a, b) => cost[a] < cost[b] ? a : b);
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
  if (!Number.isFinite(cost[end])) throw new Error('No route from ' + start + ' to ' + end);
  const path = [end];
  while (path[0] !== start) path.unshift(via[path[0]]);
  return { path, length: cost[end] };
}

class Walker {
  constructor(place) {
    this.at = place;
    this.destination = place;
    this.position = [...roads[place]];
    this.elevation = nodeElevation[place] ?? 0;
    this.heading = 0;
    this.route = [];
    this.rest = 2;
    this.strollIndex = -1;
    this.strollTarget = null;
  }

  travel(destination) {
    const options = [this.at];
    if (this.route.length) options.push(this.route[0]);
    const routes = options.map(node => {
      const route = shortestPath(node, destination);
      route.length += distance(this.position, roads[node]);
      return route;
    });
    const { path } = routes.sort((a, b) => a.length - b.length)[0];
    if (this.route.length && path[0] === this.at && this.at !== this.route[0]) {
      this.at = this.route[0];
    }
    this.route = path;
    this.destination = destination;
    this.strollTarget = null;
    this.strollIndex = -1;
    this.rest = 0;
  }

  get sailing() {
    return ferries.some(([a, b]) =>
      (this.at === a && this.route[0] === b) || (this.at === b && this.route[0] === a));
  }

  get flying() {
    return skyLinks.some(([a, b]) =>
      (this.at === a && this.route[0] === b) || (this.at === b && this.route[0] === a));
  }

  get moving() {
    return this.route.length > 0 || Boolean(this.strollTarget);
  }

  advance(dt) {
    if (this.rest > 0) {
      this.rest -= dt;
      return;
    }
    const next = this.route[0];
    if (!next && !this.strollTarget) {
      const spots = places[this.at]?.stroll;
      if (!spots || !spots.length) return;
      const choices = spots.filter((_, i) => i !== this.strollIndex);
      const spot = choices[Math.floor(Math.random() * choices.length)] ?? spots[0];
      this.strollIndex = spots.indexOf(spot);
      this.strollTarget = [spot[0] + (Math.random() - 0.5) * 8.0, spot[1] + (Math.random() - 0.5) * 6.0];
    }
    const target = next ? roads[next] : this.strollTarget;
    const targetElev = next ? (nodeElevation[next] ?? 0) : (places[this.at]?.elevation ?? 0);
    const dx = target[0] - this.position[0];
    const dz = target[1] - this.position[1];
    const remaining = Math.hypot(dx, dz);
    if (remaining > 0.01) {
      const targetAngle = Math.atan2(dx, dz);
      let delta = targetAngle - this.heading;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.heading += delta * Math.min(1, dt * 8);
    }
    const step = dt * (this.flying ? 128 : this.sailing ? 112 : next ? 88 : 16);
    if (remaining <= step) {
      this.position = [...target];
      this.elevation = targetElev;
      if (next) this.at = this.route.shift();
      if (!this.route.length) {
        this.strollTarget = null;
        this.rest = 1.4 + Math.random() * 2.4;
      }
      return;
    }
    const frac = step / remaining;
    this.position = [this.position[0] + dx * frac, this.position[1] + dz * frac];
    this.elevation += (targetElev - this.elevation) * frac;
  }
}

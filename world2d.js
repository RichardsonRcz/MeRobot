'use strict';

// World coordinates stay in the original 1344 × 756 logical space.
// The street is a separate illustration anchored to the forum node.
const MOODS = {
  day:   { label: '晴昼', icon: 'sun',    tint: 'rgba(255,248,225,0.03)', lampAlpha: 0.14, nightAlpha: 0.0,  beamAlpha: 0.10 },
  dusk:  { label: '星暮', icon: 'sunset', tint: 'rgba(72,32,96,0.28)',    lampAlpha: 0.80, nightAlpha: 0.34, beamAlpha: 0.34 },
  night: { label: '极夜', icon: 'moon',   tint: 'rgba(8,18,52,0.54)',     lampAlpha: 1.0,  nightAlpha: 0.64, beamAlpha: 0.56 }
};

function moodForCurrentHour() {
  const h = new Date().getHours();
  if (h >= 6 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}

const TERMINAL_LORE = [
  '西岸的山间有座天文台，沿河还能找到古老的宫苑。',
  '从跨海大桥东侧沿着木栈道，可以走到岛上的图灵酒馆。',
  '回到维港中心大道，试试轻点喷泉或长椅。'
];

// Local scenery uses coordinates measured on the 1200 × 675 harbour plate.
const HARBOUR_SCALE = worldBounds.width / 1200;
const RAIL_ROUTE = 'M900 539 C943 564 970 588 1033 575 C1050 571 1077 554 1099 539 C1120 525 1120 499 1106 481 C1084 457 1076 438 1101 415 C1126 396 1147 379 1119 342';
const RAIL_BEND = new Path2D('M1024 577 Q1040 576 1058 565 L1099 540 Q1105 536 1110 528');
const STREAMS = new Path2D(
  'M215 50 C241 48 220 70 260 68 S288 83 327 88 Q348 91 350 106 ' +
  'M387 99 C306 95 359 121 321 143 Q291 161 326 172 Q356 189 328 207 ' +
  'M135 163 Q154 165 167 179 M177 215 Q228 229 203 255 Q184 276 238 293 ' +
  'M258 309 Q285 344 238 373 M378 323 Q322 347 282 333 ' +
  'M213 396 Q190 427 243 445 M259 465 Q272 472 281 488'
);
const CASCADES = [[127,132,3,31,12],[167,179,4,35,16],[281,486,2,23,24]];
const SEA_LANES = [
  // Open water between the harbour, islands and bridge piers.
  [502,320,663,320,-6,29,0.17],
  [691,91,480,49,12,37,0.38],
  [472,587,632,631,10,34,0.58]
];

class HarbourMotion {
  constructor() {
    const rail = document.createElementNS('http://www.w3.org/2000/svg','path');
    rail.setAttribute('d',RAIL_ROUTE);
    this.length = Math.ceil(rail.getTotalLength());
    // Sample once so carriages follow curves at constant speed without DOM work per frame.
    this.track = Array.from({length:this.length+1},(_,i)=>rail.getPointAtLength(i));
    // A small, reusable strip of shrubs blends the repaired rail bed into the hillside.
    this.hedge = document.createElement('canvas');
    this.hedge.width = 336;
    this.hedge.height = 246;
    const g = this.hedge.getContext('2d');
    g.scale(3,3);
    g.translate(-1010,-502);
    for (let i=0;i<19;i++) {
      const x = 1023+i*4.35;
      const y = 566-Math.pow(i/18,1.36)*43 + Math.sin(i*2.3)*1.7;
      const r = 5.8+Math.cos(i*1.7)*1.7;
      const shade = g.createRadialGradient(x-2,y-3,0,x,y,r);
      shade.addColorStop(0,i%3?'#819645':'#97a74d');
      shade.addColorStop(.82,'#536d33');
      shade.addColorStop(1,'#354e30');
      g.fillStyle=shade;
      g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
    }
    this.clock = 0;
    this.trainTime = 0;
    this.cars = [];
    this.ferries = [];
  }

  update(dt,boost) {
    this.clock += dt;
    const tick = Math.floor(this.clock*12);
    if (this.tick === tick) return;
    const t = tick/12;
    this.trainTime += (tick-(this.tick ?? tick))/12*(1+boost*.45);
    this.tick = tick;
    const trip = (this.trainTime/23+.37)%2;
    const distance = (1-Math.abs(trip-1))*(this.length-72)+36;
    this.cars = [-24,0,24].map(offset=>{
      const i = Math.round(distance+offset);
      const a = this.track[i-9], b = this.track[i+9];
      return {p:this.track[i],angle:Math.atan2(b.y-a.y,b.x-a.x),offset};
    });
    this.ferries = SEA_LANES.map(([x,y,u,v,bend,period,start])=>{
      const f = (t/period+start)%1;
      return {x:x+(u-x)*f,y:y+(v-y)*f+bend*Math.sin(Math.PI*f),
        dir:Math.sign(u-x),alpha:Math.min(1,f*9,(1-f)*9)};
    });
  }

  draw(ctx,dt,boost,scene) {
    this.update(dt,boost);
    const t = this.tick/12;
    const halfW = scene.vw/(2*scene.zoom*HARBOUR_SCALE);
    const halfH = scene.vh/(2*scene.zoom*HARBOUR_SCALE);
    const cx = scene.target.x/HARBOUR_SCALE, cy = scene.target.z/HARBOUR_SCALE;
    const water = cx-halfW<410 && cy-halfH<530;
    const rail = cx+halfW>875 && cy+halfH>300;
    const sea = cx+halfW>440 && cx-halfW<720;
    if (!water && !rail && !sea) return;
    ctx.save();
    ctx.scale(HARBOUR_SCALE,HARBOUR_SCALE);
    ctx.lineCap = 'round';
    if (water) this.drawStreams(ctx,t);
    if (sea) this.drawBoats(ctx,t);
    if (rail) this.drawTrain(ctx);
    ctx.restore();
  }

  drawStreams(ctx,t) {
    ctx.save();
    ctx.strokeStyle = 'rgba(221,255,255,.52)';
    ctx.lineWidth = 1.15;
    ctx.setLineDash([4,9,2,17]);
    ctx.lineDashOffset = -t*6;
    ctx.stroke(STREAMS);
    ctx.restore();
    for (const [x,y,dx,h,w] of CASCADES) {
      ctx.strokeStyle = 'rgba(245,255,255,.62)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i=0;i<6;i++) {
        const f = (t*(.65+.09*(i%3))+i*.38)%1;
        const a = x+w*(i/6-.42)+dx*f;
        ctx.moveTo(a,y+f*(h-7));
        ctx.lineTo(a+dx*.22,y+f*(h-7)+7);
      }
      ctx.stroke();
      for(let i=0;i<2;i++) {
        const f = (t*.64+i*.5)%1;
        ctx.globalAlpha = 1-f;
        ctx.beginPath();
        ctx.ellipse(x+dx,y+h+f*5,w*(.35+.48*f),2+3*f,0,0,Math.PI);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  drawBoats(ctx,t) {
    this.ferries.forEach((boat,i)=>{
      ctx.save();
      ctx.translate(boat.x,boat.y+Math.sin(t*1.6+i)*.7);
      ctx.scale(boat.dir,1);
      ctx.globalAlpha = boat.alpha;
      ctx.strokeStyle = 'rgba(227,255,255,.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-20,-1); ctx.quadraticCurveTo(-10,3,7,2); ctx.lineTo(-18,7);
      ctx.stroke();
      ctx.fillStyle = '#19465688';
      ctx.beginPath(); ctx.ellipse(0,3,10,2.5,0,0,Math.PI*2); ctx.fill();
      ctx.lineWidth = .9;
      ctx.strokeStyle = '#34434a';
      ctx.fillStyle = '#ffefca';
      ctx.beginPath();ctx.moveTo(-9,-2);ctx.lineTo(11,-2);ctx.lineTo(6,3);ctx.lineTo(-6,3);ctx.closePath();
      ctx.fill();ctx.stroke();
      ctx.fillStyle = '#a9472f';ctx.fillRect(-6,1,12,1.6);
      if (i===1) {
        ctx.fillStyle='#fff5cd';
        ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(7,-3);ctx.lineTo(-7,-3);ctx.closePath();
        ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(0,-2);ctx.stroke();
      } else {
        ctx.fillStyle='#fff1cb';ctx.fillRect(-6,-7,11,5);ctx.strokeRect(-6,-7,11,5);
        ctx.fillStyle='#24617c';ctx.fillRect(-5,-6,4,3);ctx.fillRect(1,-6,3,3);
        ctx.fillStyle=i?'#eaa444':'#b94f33';ctx.fillRect(-7,-8,13,2);
      }
      ctx.restore();
    });
  }

  drawTrain(ctx) {
    // Continue the rails beneath the train painted into the original bend.
    ctx.save();
    ctx.save();
    ctx.translate(-4,-8);
    ctx.lineWidth=15;
    ctx.lineCap='butt';
    ctx.strokeStyle='#526d39';
    ctx.stroke(RAIL_BEND);
    ctx.restore();
    ctx.drawImage(this.hedge,1010,502,112,82);
    ctx.lineCap='butt';
    for (const [width,color] of [[10,'#71543a'],[8,'#aa8a61'],[6,'#d3bd91'],[4,'#735542']]) {
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(RAIL_BEND);
    }
    ctx.lineCap='butt';ctx.setLineDash([1.3,3]);ctx.lineWidth=8;ctx.strokeStyle='#54362499';ctx.stroke(RAIL_BEND);
    ctx.restore();
    for (const {p,angle,offset} of this.cars) {
      ctx.save();
      ctx.translate(p.x,p.y-2);
      ctx.rotate(angle);
      if (offset<0) ctx.scale(-1,1);
      ctx.beginPath();
      ctx.moveTo(-12,-5);ctx.lineTo(5,-5);
      if (offset) ctx.bezierCurveTo(11,-5,20,5,10,5);
      else {ctx.lineTo(12,-5);ctx.lineTo(12,5);}
      ctx.lineTo(-12,5);ctx.closePath();
      ctx.fillStyle='#fffbed';ctx.fill();
      ctx.strokeStyle='#434552';ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle='#316493';ctx.fillRect(-11,2,offset?21:23,1.8);
      ctx.fillStyle='#233e58';
      for(let j=-10;j<(offset?4:11);j+=4) ctx.fillRect(j,-1,3,2.5);
      if(offset){ctx.beginPath();ctx.moveTo(5,-4);ctx.lineTo(8,-3);ctx.lineTo(12,1);ctx.lineTo(6,1);ctx.fill();}
      ctx.restore();
    }
  }
}

// Gentle animated wake ripples around the 3 painted sailboats on harbour-1920.webp
const PAINTED_BOATS = [
  { u: 38.0, v: 43.4, phase: 0.0, bounce: 0 },
  { u: 58.8, v: 18.8, phase: 2.1, bounce: 0 },
  { u: 37.6, v: 28.8, phase: 4.0, bounce: 0 }
];

// Exact measured street lanterns & warm windows on forum-1920.webp ([u, v, radiusFactor, rgb])
const STREET_LAMPS = [
  [0.193, 0.875, 0.13, '255,196,92'],   // Lower-left cottage wall lantern
  [0.398, 0.275, 0.09, '255,204,110'],  // Bakery left hanging lamp
  [0.448, 0.275, 0.09, '255,204,110'],  // Bakery right hanging lamp
  [0.446, 0.138, 0.07, '255,212,126'],  // Bakery upper window
  [0.520, 0.310, 0.09, '255,198,100'],  // Bakery green door warm spill
  [0.742, 0.295, 0.10, '255,204,108'],  // Clocktower left sconce
  [0.858, 0.295, 0.10, '255,204,108'],  // Clocktower right sconce
  [0.920, 0.565, 0.13, '255,200,104'],  // Sakura tree street lamp
  [0.925, 0.900, 0.08, '255,196,98']    // Lower-right cottage window
];

// Warm/cool city lamp pools visible in Dusk & Night moods ([u%, v%, radiusPx, colorRgba])
const NIGHT_LIGHTS = [
  [46.8, 30.8, 66, '255,198,96'],   // Turing Tavern main warm amber dome & windows
  [50.0, 38.2, 26, '255,204,110'],  // Tavern footbridge lanterns
  [53.4, 41.8, 26, '255,204,110'],
  [56.4, 45.2, 26, '255,204,110'],
  [43.9, 49.0, 22, '255,220,130'],  // Harbour bridge pylon W tip
  [52.8, 49.0, 22, '255,220,130'],  // Harbour bridge pylon E tip
  [46.8, 63.8, 40, '255,218,112'],  // Statue of Liberty torch
  [63.9, 81.2, 46, '255,234,142'],  // Lighthouse lantern
  [92.8, 25.0, 50, '104,242,255'],  // Crystal Reef cyan glow
  [63.6, 22.8, 36, '255,120,180'],  // Oriental Pearl Tower
  [75.8, 25.0, 36, '255,140,90'],   // Tokyo Tower
  [67.2, 22.0, 36, '110,220,255'],  // HK BoC / IFC
  [73.8, 20.5, 36, '110,210,255'],  // Shanghai Tower
  [79.5, 22.0, 34, '255,215,130'],  // Empire State
  [84.6, 30.0, 40, '150,235,255'],  // London Eye
  [85.2, 42.0, 34, '255,196,110'],  // Eiffel Tower
  [73.5, 38.8, 42, '255,175,225'],  // Disney Castle
  [79.8, 63.5, 38, '255,205,135'],  // Starlight Mall
  [73.6, 64.5, 34, '255,198,120'],  // Burger Diner & Boba Shop
  [66.0, 59.8, 36, '130,240,245'],  // Museum
  [72.2, 51.8, 36, '255,215,150'],  // Sakura School
  [26.2, 34.5, 48, '255,195,95'],   // Chinese Palace
  [31.2, 31.8, 30, '255,170,90'],   // Pagoda
  [27.8, 60.0, 44, '255,210,115'],  // Thai golden temple
  [10.8, 69.5, 46, '255,198,110'],  // Egyptian Pyramids warm torchlight
  [7.8,  43.0, 38, '255,186,105'],  // Mayan temple warm glow
  [14.2, 10.5, 30, '130,225,255'],  // Observatory dome
  [25.2, 85.2, 32, '255,180,205']   // SW Sakura gazebo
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
    this.boats = PAINTED_BOATS.map(b => ({ ...b }));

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

    this.plates = new Map();
    this.pan = 0;
    this.streetBounds = '';
    this.onStreet = false;
    this.streetZoom = 1;
    this.preview = document.querySelector('#minimap img');

    // Pure 2D illustrated InteriorStage (8K/4K plates, zero Three.js runtime load!)
    this.interiors = new InteriorStage(this);
    this.inIntFlag = false;

    this.initWeather();
    this.bindControls();
    this.resize();
    this.applyMood(this.moodName);
  }

  get inInterior() { return this.inIntFlag; }

  // Request only the current scene. Keep a decoded plate across camera moves.
  plate(name) {
    const width = navigator.connection?.saveData ? 1920 : 3840;
    const key = name + '-' + width;
    if (!this.plates.has(key)) {
      const img = new Image();
      img.decoding = 'async';
      img.fetchPriority = 'high';
      const fallback = () => {
        img.onerror = null;
        img.src = 'assets/' + name + '-1920.webp';
      };
      img.onerror = () => {
        img.onerror = fallback;
        img.src = 'assets/' + key + '.webp';
      };
      if (name === 'forum') {
        img.id = 'street-art';
        img.alt = '';
        img.draggable = false;
        this.canvas.before(img);
      }
      if (width === 1920) fallback();
      else img.src = 'assets/' + key + '.avif';
      this.plates.set(key, img);
    }
    const img = this.plates.get(key);
    if (img.naturalWidth && img.complete) return img;
    return name === 'harbour' && this.preview.naturalWidth ? this.preview : null;
  }

  streetLayout() {
    const width = Math.max(this.vw, this.vh * 16 / 9) * this.streetZoom;
    const height = width * 9 / 16;
    const top = Math.max(this.vh - height, Math.min(0, this.vh * .68 - height * .69));
    const limit = (width - this.vw) / 2;
    const offset = Math.min(limit, Math.max(-limit, this.pan));
    return { width, height, left: (this.vw - width) / 2 + offset, top,
      x: this.vw / 2 + offset, y: top + height * .69, scale: Math.min(width / 460, this.vw / 156) };
  }

  streetPoint(x, z) {
    const layout = this.streetLayout();
    return [layout.x + (x - roads.forum[0]) * layout.scale,
            layout.y + (z - roads.forum[1]) * layout.scale];
  }

  streetTap(x, y) {
    const r = this.canvas.getBoundingClientRect();
    const lx = x - r.left, ly = y - r.top;
    const l = this.streetLayout();
    const u = (lx - l.left) / l.width, v = (ly - l.top) / l.height;
    if (u > .20 && u < .41 && v > .24 && v < .58) {
      this.hooks.onInteract?.({type:'fountain', name:'星盘喷泉'});
    } else if (u > .77 && u < .90 && v > .64 && v < .79) {
      this.hooks.onInteract?.({type:'bench', place:'forum'});
    } else if (u > .08 && u < .21 && v > .16 && v < .30) {
      this.hooks.onInteract?.({type:'yacht', idx:0});
      this.avatar.spawnBurst(0x8edfff);
    } else if (u > .34 && u < .61 && v > .08 && v < .41) {
      this.hooks.onInteract?.({type:'landmark', place:'forum', interior:'forum'});
    } else if (u > .64 && u < .95 && v > .05 && v < .43) {
      this.hooks.onInteract?.({type:'exhibit', title:'海港钟楼', text:'青铜指针迎着海风走动，整点钟声会传遍维港两岸。'});
    } else if (v > .43 && v < .88 && u > .16 && u < .84) {
      const dx = Math.max(-30, Math.min(30, (lx-l.x) / l.scale));
      const dz = Math.max(-18, Math.min(20, (ly-l.y) / l.scale));
      this.hooks.onStroll?.([roads.forum[0] + dx, roads.forum[1] + dz]);
    }
  }

  drawBursts(ctx,street) {
    const dt = this.effectStep;
    ctx.save();
    for (let i=this.bursts.length-1; i>=0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      if (b.age >= b.life) { this.bursts.splice(i,1); continue; }
      b.x += b.vx*dt;
      b.y += b.vy*dt;
      b.vy += 45*dt;
      const [x,y] = street ? this.streetPoint(b.x,b.y) : [b.x,b.y];
      ctx.globalAlpha = 1-b.age/b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  drawStarfall(ctx, w, h, count, dt, inMap) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const p = this.particles[i % this.particles.length];
      if (inMap) {
        p.x = (p.x + p.vx * 2.1 * dt) % worldBounds.width;
        p.y = (p.y + p.vy * 2.3 * dt) % worldBounds.depth;
      }
      const x = inMap ? p.x : ((i * 0.631 + this.time * 0.32 + p.ph * 0.1) % 1.15 - 0.08) * w;
      const y = inMap ? p.y : ((i * 0.373 + this.time * 0.42 + p.ph * 0.07) % 1.15 - 0.08) * h;
      const len = inMap ? 16 : 22;
      const g = ctx.createLinearGradient(x, y, x - len, y - len * 1.1);
      g.addColorStop(0, 'rgba(255,248,200,0.95)');
      g.addColorStop(0.35, 'rgba(155,232,255,0.72)');
      g.addColorStop(1, 'rgba(155,232,255,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = inMap ? 1.8 : 2.1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y - len * 1.1); ctx.stroke();
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath(); ctx.arc(x, y, inMap ? 1.4 : 1.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawStreet(ctx, walker, peers, mood) {
    const l = this.streetLayout();
    const img = this.plate('forum');
    if (!img) return;
    // Let the browser composite the static artwork once, separate from the animated layer.
    const bounds = [l.width,l.height,l.left,l.top].join(',');
    if (bounds !== this.streetBounds) {
      this.streetBounds = bounds;
      Object.assign(img.style, {width:l.width+'px',height:l.height+'px',left:l.left+'px',top:l.top+'px'});
    }
    const waterX = l.left + l.width*.302, waterY = l.top + l.height*.478;
    ctx.save();
    ctx.translate(waterX,waterY);
    ctx.scale(l.width/1672,l.height/941);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i=0; i<24; i++) {
      const phase = (this.time*1.2+i*.391)%1;
      const spread = Math.sin(i*47.2);
      const rise = 10 + this.fountainPulse*38;
      ctx.beginPath();
      ctx.arc(spread*122, 8 - rise * Math.sin(Math.PI*phase) + 14*Math.cos(i), 1.3+phase*1.2,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
    this.drawBursts(ctx,true);
    for (const [, p] of peers || []) {
      if (p.interior || p.place !== 'forum' || p.sailing) continue;
      const [x,y] = this.streetPoint(p.x,p.z);
      if (Math.abs(p.x-roads.forum[0]) <= 32 && Math.abs(p.z-roads.forum[1]) <= 24)
        this.drawRobot2D(ctx,x,y,p.color,{...p, scale:l.scale*.88, aura:p.active_status});
    }
    const [x,y] = this.streetPoint(...walker.position);
    this.lastRobotX = walker.position[0];
    this.lastRobotZ = walker.position[1];
    this.drawRobot2D(ctx,x,y,this.robotColor,{scale:l.scale, moving:walker.moving, aura:this.robotAura,
      cosmetics:this.robotCosmetics, emote:this.time < this.robotEmoteUntil ? this.robotEmote : null});
    if (mood.nightAlpha > 0) {
      ctx.fillStyle = mood.tint;
      ctx.fillRect(0, 0, this.vw, this.vh);
    }
    if (mood.lampAlpha > 0.2) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [u, v, rad, rgb] of STREET_LAMPS) {
        const lx = l.left + l.width * u, ly = l.top + l.height * v;
        const rr = l.height * rad * (0.94 + Math.sin(this.time * 2.5 + u * 12) * 0.06);
        const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, rr);
        glow.addColorStop(0, `rgba(${rgb},${0.55 * mood.lampAlpha})`);
        glow.addColorStop(0.5, `rgba(${rgb},${0.18 * mood.lampAlpha})`);
        glow.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(lx, ly, rr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (this.weather === 'sakura') {
      for (let i = 0; i < 18; i++) {
        const a = this.time * .09 + i * .373;
        const px = ((i*.631 + a*.16) % 1) * this.vw + Math.sin(a*6)*12;
        const py = (a % 1) * this.vh;
        ctx.fillStyle = seasonColors[town.season];
        ctx.beginPath(); ctx.ellipse(px,py,town.season%2?2:4.2,1.8,a*5,0,Math.PI*2); ctx.fill();
      }
    } else if (this.weather === 'starfall') {
      this.drawStarfall(ctx, this.vw, this.vh, 22, this.effectStep, false);
    }
  }

  ensureThreeForInteriors() {}

  initWeather() {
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

  enterInterior(id, img) {
    if (!img) return false;
    if (!this.inIntFlag) this.savedExteriorCam = { x: this.desiredTarget.x, z: this.desiredTarget.z, zoom: this.desiredZoom, follow: this.follow };
    this.onStreet = false;
    this.inIntFlag = true;
    this.follow = false;
    this.overview = false;
    this.canvas.style.display = 'block';
    this.interiors.enter(id, img);
    return true;
  }

  exitInterior() {
    if (!this.inIntFlag) return null;
    const prev = this.interiors.exit();
    this.inIntFlag = false;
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
    const w = Math.max(1, this.container.clientWidth), h = Math.max(1, this.container.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
    this.vw = w; this.vh = h;
    const fitting = this.overview && !this.follow && !this.inIntFlag;
    this.minZoom = Math.min(w / worldBounds.width, h / worldBounds.depth);
    if (fitting) this.showCity();
    this.maxZoom = Math.max(this.minZoom * 1.55, 3840 / worldBounds.width);
    if (this.desiredZoom < this.minZoom) this.desiredZoom = this.zoom = this.minZoom;
    this.desiredZoom = Math.min(this.desiredZoom, this.maxZoom);
    if (this.inIntFlag) this.interiors.layout();
  }

  clampCamera(pos, zoom) {
    const halfW = this.vw / (2 * zoom);
    const halfH = this.vh / (2 * zoom);
    pos.x = halfW >= worldBounds.width / 2 ? worldBounds.width / 2 : Math.max(halfW, Math.min(worldBounds.width - halfW, pos.x));
    pos.z = halfH >= worldBounds.depth / 2 ? worldBounds.depth / 2 : Math.max(halfH, Math.min(worldBounds.depth - halfH, pos.z));
  }

  zoomBy(factor) {
    if (this.inIntFlag) {
      this.interiors.zoomBy(factor);
      return;
    }
    if (this.onStreet && this.follow) {
      this.pan = 0;
      if (factor < 1 || this.streetZoom > 1.01) {
        this.streetZoom = Math.max(1, Math.min(1.35, this.streetZoom / factor));
        return;
      }
      this.follow = false;
      this.showCity();
      return;
    }
    this.desiredZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.desiredZoom / factor));
    this.overview = this.desiredZoom <= this.minZoom * 1.12;
  }

  lookAt([x, z], dist = null) {
    if (this.inIntFlag) return;
    this.follow = false;
    this.desiredTarget.set(x, 0, z);
    const detail = Math.max(this.minZoom * 1.52, (this.vh / worldBounds.depth) * 1.08);
    this.desiredZoom = Math.min(this.maxZoom, Math.max(detail, dist < 80 ? this.desiredZoom : 0));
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
      this.interiors.locate();
      return;
    }
    this.follow = true;
    this.streetZoom = 1;
    this.pan = 0;
    this.overview = false;
    this.desiredTarget.set(x, 0, z);
    this.desiredZoom = Math.max(this.minZoom * 1.45, Math.min(this.maxZoom, this.desiredZoom));
    this.clampCamera(this.desiredTarget, this.desiredZoom);
  }

  updateCamera(snap = false) {
    if (this.inIntFlag) return;
    const l = snap ? 1 : 0.14;
    this.zoom += (this.desiredZoom - this.zoom) * l;
    this.clampCamera(this.desiredTarget, this.desiredZoom);
    this.target.x += (this.desiredTarget.x - this.target.x) * l;
    this.target.z += (this.desiredTarget.z - this.target.z) * l;
    this.clampCamera(this.target, this.zoom);
    this.overview = this.zoom <= this.minZoom * 1.12;
    this.distance = Math.max(18, 120 / this.zoom);
  }

  project(x, y, z) {
    if (this.inIntFlag) return this.interiors.project(x, y, z);
    if (this.onStreet) {
      const [sx,sy] = this.streetPoint(x,z);
      return [sx,sy - y*this.streetLayout().scale*6.1,0];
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
    if (this.onStreet) return this.streetTap(clientX,clientY);
    const [mx, mz] = this.screenToMap(clientX, clientY);
    if (mx < 0 || mx > worldBounds.width || mz < 0 || mz > worldBounds.depth) return;
    if (!this.overview) for (const p of town.people) {
      const [x,z]=p.avatar.position;
      if (Math.abs(mx-x)<11 && mz>z-36 && mz<z+3) return town.greet(p);
    }
    if (Math.hypot(mx-roads.forum[0], mz-roads.forum[1]) < 22) {
      this.hooks.onInteract?.({type:'landmark', place:'forum'});
      return;
    }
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
      this.canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) { down = { x: e.clientX, y: e.clientY }; moved = false; this.canvas.style.cursor = 'grabbing'; }
      else if (pointers.size === 2) {
        const pts = [...pointers.values()]; lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };
    const onMove = e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) moved = true;
        if (moved) {
          if (this.inIntFlag) { this.interiors.panBy(dx, dy); return; }
          if (this.onStreet && this.vw < this.vh) {
            const limit = (this.streetLayout().width - this.vw) / 2;
            this.pan = Math.max(-limit,Math.min(limit,this.pan+dx));
            return;
          }
          this.follow = false;
          this.desiredTarget.x -= dx / this.zoom;
          this.desiredTarget.z -= dy / this.zoom;
          this.clampCamera(this.desiredTarget, this.desiredZoom);
        }
      } else if (pointers.size === 2) {
        moved = true;
        const pts = [...pointers.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinch > 0 && d > 0) this.zoomBy(lastPinch / d);
        lastPinch = d;
      }
    };
    const onUp = e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      this.canvas.style.cursor = 'grab';
      if (e.type === 'pointerup' && pointers.size === 0 && !moved && down) {
        if (this.inIntFlag) {
          const r = this.canvas.getBoundingClientRect();
          this.interiors.tap(e.clientX - r.left, e.clientY - r.top);
        } else {
          this.handleTap2D(e.clientX, e.clientY);
        }
      }
    };
    this.canvas.addEventListener('pointerdown', onDown);
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('pointercancel', onUp);
    this.canvas.addEventListener('wheel', e => {
      e.preventDefault();
      this.zoomBy(e.deltaY > 0 ? 1.14 : 0.88);
    }, { passive: false });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => this.resize()).observe(this.container);
    window.addEventListener('resize', () => this.resize());
  }

  triggerRemoteEmote(uid, kind) {
    if (this.inIntFlag) this.interiors.triggerRemoteEmote(uid, kind);
  }

  getRemoteProjections(peers) {
    const list = [];
    if (!peers || (this.overview && !this.inIntFlag)) return list;
    const curInt = this.inIntFlag ? this.interiors.activeId : null;
    for (const [uid, peer] of peers) {
      if ((peer.interior || null) !== curInt) continue;
      if (this.inIntFlag) {
        const head = this.interiors.project(peer.x, 2.6, peer.z);
        if (head) list.push({ uid, peer, head });
      } else {
        if (this.onStreet && (peer.place !== 'forum' || Math.abs(peer.x-roads.forum[0]) > 32 ||
          Math.abs(peer.z-roads.forum[1]) > 24 || peer.sailing)) continue;
        const head = this.project(peer.x, 6.2, peer.z);
        if (head) list.push({ uid, peer, head });
      }
    }
    return list;
  }

  syncRemote3D() {}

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

    const shell = ctx.createLinearGradient(-5,-28,7,-10);
    shell.addColorStop(0,'#fff');
    shell.addColorStop(.56,'#f5faff');
    shell.addColorStop(1,'#a7bdd7');
    const capsule = (x,y,w,h,r,paint) => {
      ctx.fillStyle = paint;
      ctx.strokeStyle = '#243653';
      ctx.lineWidth = .52;
      ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill(); ctx.stroke();
    };
    capsule(-5.4,-15,10.8,12,5,shell);
    ctx.save(); ctx.translate(0,-8); ctx.rotate(Math.PI/4);
    ctx.fillStyle = fill; ctx.fillRect(-1.7,-1.7,3.4,3.4); ctx.restore();
    for (const side of [-1,1]) {
      const raise = emote === 'cheer' || (emote === 'wave' && side === 1);
      ctx.save();
      ctx.translate(side * (raise ? 11 : 7),raise ? -14 : -9);
      ctx.rotate(side*(raise ? .4 + Math.sin(this.time*14)*.5 : -.65));
      capsule(-1.8,-2.8,3.6,5.6,2,shell);
      ctx.restore();
    }
    capsule(-10.6,-29,21.2,18,9,shell);
    capsule(-13,-23,4,7.2,1.8,fill);
    capsule(9,-23,4,7.2,1.8,fill);
    capsule(-9,-23.1,18,10.8,5,'#091737');
    ctx.strokeStyle = '#70f6ff'; ctx.lineWidth = 1.05; ctx.lineCap = 'round';
    ctx.shadowColor = '#12ccff'; ctx.shadowBlur = 4;
    for (const x of [-3.8,3.8]) {
      ctx.beginPath(); ctx.moveTo(x-1.65,-16.9);
      const blink = emote === 'rest' || Math.sin(this.time*1.4 + (opts.seed || 0)) > .987;
      ctx.quadraticCurveTo(x,blink ? -16.9 : -21.4,x+1.65,-16.9); ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.ellipse(0,-33,7.2,2.45,0,0,Math.PI*2);
    ctx.lineWidth = 1.7; ctx.strokeStyle = '#94531d'; ctx.stroke();
    ctx.lineWidth = .95; ctx.strokeStyle = '#ffde61'; ctx.stroke();
    // Companion mini drone cosmetic
    if (opts.cosmetics?.has?.('drone') || (Array.isArray(opts.cosmetics) && opts.cosmetics.includes('drone'))) {
      const dx = Math.cos(this.time * 2.5) * 18, dy = -26 + Math.sin(this.time * 4) * 3;
      ctx.fillStyle = '#ffe084'; ctx.beginPath(); ctx.arc(dx, dy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  advancePeers(peers, dt) {
    if (!peers) return;
    for (const p of peers.values()) {
      const tx = Number.isFinite(p.tx) ? p.tx : p.x;
      const tz = Number.isFinite(p.tz) ? p.tz : p.z;
      const dx = tx - p.x, dz = tz - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.35) { p.x = tx; p.z = tz; p.moving = false; continue; }
      const speed = p.interior ? 15 : (p.sailing ? 112 : 84);
      const step = Math.min(d, speed * dt);
      p.x += (dx / d) * step;
      p.z += (dz / d) * step;
      p.moving = true;
    }
  }

  enterStreet() {
    if (this.inIntFlag) this.exitInterior();
    this.onStreet = true;
    this.streetZoom = 1;
    this.pan = 0;
    this.follow = true;
    this.overview = false;
    document.body.classList.add('street');
    this.bursts.length = 0;
  }

  exitStreet() {
    if (!this.onStreet) return false;
    this.onStreet = false;
    this.streetZoom = 1;
    this.pan = 0;
    document.body.classList.remove('street');
    this.bursts.length = 0;
    return true;
  }

  render(walker, dt, peers = null) {
    this.time += this.reducedMotion ? dt * 0.15 : dt;
    this.effectStep = dt;
    this.advancePeers(peers, dt);
    this.trainBoost = Math.max(0, this.trainBoost - dt * 1.1);
    this.fountainPulse = Math.max(0, this.fountainPulse - dt * 1.2);
    if (this.follow && !this.inIntFlag && !this.onStreet) this.desiredTarget.set(walker.position[0], 0, walker.position[1]);
    // Forum street view is now strictly opt-in via the Enter button (auto-exits if player leaves forum!)
    if (this.onStreet && (this.inIntFlag || walker.at !== 'forum' || walker.route.length > 0)) {
      this.exitStreet();
    }
    const street = !this.inIntFlag && this.onStreet;
    this.updateCamera(false);
    if (street) this.overview = false;

    if (this.inIntFlag) {
      this.interiors.render(dt, peers);
      return;
    }

    const ctx = this.ctx, mood = MOODS[this.moodName];
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    if (street) ctx.clearRect(0,0,this.vw,this.vh);
    else {
      // Rich turquoise-to-deep-ocean gradient backdrop (seamless on portrait mobile!)
      const og = ctx.createLinearGradient(0, 0, 0, this.vh);
      og.addColorStop(0, mood.nightAlpha > 0.4 ? '#0c2344' : '#2d82a3');
      og.addColorStop(0.5, mood.nightAlpha > 0.4 ? '#102e54' : '#267294');
      og.addColorStop(1, mood.nightAlpha > 0.4 ? '#081933' : '#1b5575');
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, this.vw, this.vh);
      if (this.vh > this.vw) {
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        for (let i = 0; i < 16; i++) {
          const wy = ((i * 97 + this.time * 4) % this.vh);
          const wx = ((i * 151) % Math.max(40, this.vw - 36));
          ctx.fillRect(wx, wy, 28 + (i % 3) * 12, 2);
        }
      }
    }

    if (street) {
      this.drawStreet(ctx, walker, peers, mood);
      ctx.restore();
      return;
    }
    // Apply camera transform
    ctx.translate(this.vw / 2, this.vh / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.target.x, -this.target.z);

    const atlas = this.plate('harbour');
    ctx.imageSmoothingQuality = 'high';
    if (atlas) ctx.drawImage(atlas, 0, 0, worldBounds.width, worldBounds.depth);

    if (atlas && !this.reducedMotion && !document.hidden) {
      this.harbourMotion ??= new HarbourMotion();
      this.harbourMotion.draw(ctx,dt,this.trainBoost,this);
    }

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

    // 3. Subtle animated wake ripples around the 3 painted sailboats (zero clashing triangles!)
    for (const b of this.boats) {
      b.bounce = Math.max(0, b.bounce - dt * 1.8);
      const bx = b.u * 13.44, by = b.v * 7.56 + Math.sin(this.time * 12) * b.bounce * 2;
      const p = (this.time * 0.55 + b.phase) % 1;
      ctx.save(); ctx.translate(bx, by);
      ctx.strokeStyle = `rgba(255,255,255,${(1 - p) * 0.45})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 10 + p * 16, 3 + p * 6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 4. Active navigation route line & pulsing destination ring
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

    // 5. Depth-sorted robots (self + remote online visitors — ready for 1,000 live peers!)
    const drawList = [];
    town.outdoors(drawList,dt,this);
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
    for (const r of drawList) {
      this.drawRobot2D(ctx,r.x,r.z,r.color,r);
      if (r.person) town.label(ctx,r.person,r.x,r.z,r.scale);
    }

    this.drawBursts(ctx,false);

    // 6. HD-2D Dusk / Night atmospheric grading
    if (mood.nightAlpha > 0) {
      ctx.fillStyle = mood.tint;
      ctx.fillRect(0, 0, worldBounds.width, worldBounds.depth);
    }

    // 8. Glowing Lighthouse Sweeping Beam drawn ON TOP of night grading so it truly illuminates!
    const lx = 63.9 * 13.44, ly = 81.2 * 7.56;
    const beamAngle = this.time * 0.65;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(lx, ly); ctx.rotate(beamAngle);
    const bg = ctx.createLinearGradient(0, 0, 155, 0);
    bg.addColorStop(0, `rgba(255,244,175,${mood.beamAlpha})`);
    bg.addColorStop(1, 'rgba(255,244,175,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(155, -26); ctx.lineTo(155, 26); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    ctx.restore();

    // 9. Warm / cool city lanterns & architectural glow pools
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

    // 10. Unified Sakura petals / Starfall meteor weather layer
    if (this.weather === 'sakura') {
      const season=town.season;
      ctx.fillStyle=['#f984ac09','#ffe7650a','#ff831719','#80cfff1c'][season];
      ctx.fillRect(0,0,worldBounds.width,worldBounds.depth);
      ctx.fillStyle=seasonColors[season];
      for (let i=0;i<this.particles.length;i+=town.data.eco?3:1) {
        const p=this.particles[i];
        if (!this.reducedMotion) {
          p.x=(p.x+p.vx*dt*.6)%worldBounds.width;
          p.y=(p.y+p.vy*dt*(season===1?-.24:.72)+worldBounds.depth)%worldBounds.depth;
        }
        const phase=this.reducedMotion?p.ph:this.time+p.ph;
        if (season===1) ctx.globalAlpha=.55+.4*Math.sin(phase*2);
        ctx.beginPath();ctx.ellipse(p.x+Math.sin(phase)*8,p.y,p.r*(season%2?.8:1.5),p.r*.75,phase,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    } else if (this.weather === 'starfall') {
      this.drawStarfall(ctx, worldBounds.width, worldBounds.depth, 30, dt, true);
    }

    ctx.restore();
  }
}

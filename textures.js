'use strict';

// High-craft refined procedural PBR textures for Xinghai City (no chunky low-res tiling!).
const Textures = (() => {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  }

  function finish(canvas, repeatX = 1, repeatY = 1, isColor = true) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Ultra-refined skyscraper curtain wall: delicate mullions, subtle reflective sky gradient, micro-lit bands
  function glassFacade(theme = 'azure') {
    const w = 512, h = 512;
    const [cc, ctx] = makeCanvas(w, h);
    const [ec, ectx] = makeCanvas(w, h);

    const palettes = {
      azure: { base0: '#78bde8', base1: '#235187', base2: '#133159', mullion: '#e8f5ff', glowA: '#70ecff', glowB: '#ffe9b8' },
      rose:  { base0: '#b39ed6', base1: '#494280', base2: '#252652', mullion: '#f7ecfa', glowA: '#ffc2e2', glowB: '#ffe7be' },
      teal:  { base0: '#64c9c9', base1: '#1a5f7a', base2: '#0f364b', mullion: '#dcf8f7', glowA: '#6bfae1', glowB: '#e0faff' },
      gold:  { base0: '#98bdd9', base1: '#2d537d', base2: '#172e4f', mullion: '#f6ead0', glowA: '#ffdf8c', glowB: '#8cf0ff' }
    };
    const p = palettes[theme] ?? palettes.azure;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, p.base0);
    grad.addColorStop(0.55, p.base1);
    grad.addColorStop(1, p.base2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Silky diagonal environmental reflection band
    const refl = ctx.createLinearGradient(0, 0, w, h * 0.85);
    refl.addColorStop(0, 'rgba(255,255,255,0.22)');
    refl.addColorStop(0.28, 'rgba(200,240,255,0.04)');
    refl.addColorStop(0.52, 'rgba(255,255,255,0.24)');
    refl.addColorStop(0.75, 'rgba(180,225,255,0.03)');
    refl.addColorStop(1, 'rgba(255,255,255,0.12)');
    ctx.fillStyle = refl;
    ctx.fillRect(0, 0, w, h);

    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, w, h);

    let seed = theme.charCodeAt(0) * 197 + 41;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    const cols = 16, rows = 32;
    const cw = w / cols, ch = h / rows;

    // Fine interior office glow micro-panes (subtle, cohesive, luxury high-rise feel)
    for (let r = 0; r < rows; r++) {
      const floorBand = rand();
      const litStrip = r % 8 === 0;
      for (let c = 0; c < cols; c++) {
        const x = c * cw + 2, y = r * ch + 2;
        const ww = cw - 4, wh = ch - 4;
        const v = rand();
        if (litStrip || (floorBand > 0.35 && v > 0.45)) {
          const isWarm = rand() > 0.55;
          const intensity = litStrip ? 0.52 : (0.14 + v * 0.38);
          ctx.fillStyle = isWarm
            ? `rgba(255, 240, 204, ${intensity * 0.55})`
            : `rgba(145, 238, 255, ${intensity * 0.55})`;
          ctx.fillRect(x, y, ww, wh);
          ectx.fillStyle = isWarm ? p.glowB : p.glowA;
          ectx.globalAlpha = intensity * 0.85;
          ectx.fillRect(x, y, ww, wh);
          ectx.globalAlpha = 1;
        }
      }
      // Subtle architectural floor slab line
      ctx.fillStyle = p.mullion;
      ctx.globalAlpha = r % 8 === 0 ? 0.58 : r % 4 === 0 ? 0.28 : 0.12;
      ctx.fillRect(0, r * ch, w, r % 8 === 0 ? 3 : 1);
      ctx.globalAlpha = 1;
      if (r % 8 === 0) {
        ectx.fillStyle = p.glowA;
        ectx.globalAlpha = 0.26;
        ectx.fillRect(0, r * ch + 1, w, 1.5);
        ectx.globalAlpha = 1;
      }
    }

    // Fine vertical curtain-wall mullions
    ctx.fillStyle = p.mullion;
    for (let c = 0; c < cols; c++) {
      ctx.globalAlpha = c % 4 === 0 ? 0.36 : 0.12;
      ctx.fillRect(c * cw, 0, c % 4 === 0 ? 2 : 1, h);
    }
    ctx.globalAlpha = 1;

    return { map: finish(cc, 1, 1, true), emissiveMap: finish(ec, 1, 1, true) };
  }

  function titaniumPanels() {
    const [c, ctx] = makeCanvas(512, 512);
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#f2f6fc');
    g.addColorStop(1, '#e1eaf5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(130, 160, 195, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1;
    for (let i = 3; i < 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    }
    return finish(c, 2, 2, true);
  }

  function plazaTiles() {
    const [cc, ctx] = makeCanvas(512, 512);
    const [ec, ectx] = makeCanvas(512, 512);

    ctx.fillStyle = '#eff4fa';
    ctx.fillRect(0, 0, 512, 512);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 512, 512);

    const step = 64;
    for (let y = 0; y < 512; y += step) {
      for (let x = 0; x < 512; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = alt ? '#f8fbff' : '#e8eff8';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    // Delicate architectural grid seams
    ctx.strokeStyle = 'rgba(120, 160, 200, 0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    // Subtle luminous diagonal crystal inlay
    ctx.strokeStyle = '#62ebff';
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(512, 256); ctx.lineTo(256, 512); ctx.lineTo(0, 256); ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 1;

    ectx.strokeStyle = '#4eeaff';
    ectx.lineWidth = 2.5;
    ectx.globalAlpha = 0.42;
    ectx.beginPath();
    ectx.moveTo(256, 0); ectx.lineTo(512, 256); ectx.lineTo(256, 512); ectx.lineTo(0, 256); ectx.closePath();
    ectx.stroke();
    ectx.globalAlpha = 1;

    return { map: finish(cc, 2, 2, true), emissiveMap: finish(ec, 2, 2, true) };
  }

  // Smooth, silky, zero-banding botanical lawn gradient (no circle-stamp polka dots!)
  function grassVelvet() {
    const [c, ctx] = makeCanvas(512, 512);
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#50c492');
    g.addColorStop(0.5, '#3aa87f');
    g.addColorStop(1, '#44b888');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle soft atmospheric mowed-stripe sheen (clean architectural park look)
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(10,70,50,0.035)';
      ctx.fillRect(i * 64, 0, 64, 512);
    }
    // Delicate smooth organic variation via soft micro-speckles (sub-pixel texture feel)
    let seed = 4219;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 2400; i++) {
      const x = rand() * 512, y = rand() * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(165, 255, 214, 0.055)' : 'rgba(20, 95, 70, 0.045)';
      ctx.fillRect(x, y, 2.5 + rand() * 3, 2.5 + rand() * 3);
    }
    return finish(c, 3, 3, true);
  }

  function seawallStone() {
    const [c, ctx] = makeCanvas(512, 128);
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#f7fbff');
    g.addColorStop(0.32, '#d9e7f5');
    g.addColorStop(0.75, '#8aadc9');
    g.addColorStop(1, '#4f7a9e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillStyle = 'rgba(85, 236, 255, 0.72)';
    ctx.fillRect(0, 18, 512, 5);
    ctx.strokeStyle = 'rgba(70, 105, 140, 0.16)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke();
    }
    return finish(c, 10, 1, true);
  }

  function holoRing(colorA = '#5ff2ff', colorB = '#ffe188') {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.clearRect(0, 0, 512, 512);
    ctx.translate(256, 256);

    ctx.strokeStyle = colorA;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.88;
    ctx.beginPath(); ctx.arc(0, 0, 218, 0, Math.PI * 1.48); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 218, Math.PI * 1.62, Math.PI * 1.92); ctx.stroke();

    ctx.strokeStyle = colorB;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.82;
    ctx.setLineDash([28, 18, 6, 14]);
    ctx.beginPath(); ctx.arc(0, 0, 190, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = colorA;
    ctx.lineWidth = 2;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const r0 = i % 8 === 0 ? 158 : 168;
      ctx.globalAlpha = i % 8 === 0 ? 0.9 : 0.35;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * 176, Math.sin(a) * 176);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function glowSprite(inner = 'rgba(255,255,255,0.9)', mid = 'rgba(95,240,255,0.45)', outer = 'rgba(40,180,255,0)') {
    const [c, ctx] = makeCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(0.22, mid);
    g.addColorStop(0.56, outer.replace(/,0\)$/, ',0.12)'));
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function pathDeck() {
    const [cc, ctx] = makeCanvas(256, 256);
    const [ec, ectx] = makeCanvas(256, 256);
    ctx.fillStyle = '#f5f8fc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#d8e5f2';
    ctx.fillRect(0, 0, 18, 256);
    ctx.fillRect(238, 0, 18, 256);
    ctx.fillStyle = '#70edff';
    ctx.fillRect(14, 0, 6, 256);
    ctx.fillRect(236, 0, 6, 256);
    for (let y = 0; y < 256; y += 64) {
      ctx.fillStyle = 'rgba(130, 165, 200, 0.16)';
      ctx.fillRect(18, y, 220, 2);
      ctx.fillStyle = 'rgba(102, 236, 255, 0.36)';
      ctx.fillRect(124, y + 20, 8, 24);
    }

    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 256, 256);
    ectx.fillStyle = '#5eeaff';
    ectx.fillRect(13, 0, 8, 256);
    ectx.fillRect(235, 0, 8, 256);
    ectx.globalAlpha = 0.35;
    for (let y = 0; y < 256; y += 64) ectx.fillRect(124, y + 20, 8, 24);
    ectx.globalAlpha = 1;

    return { map: finish(cc, 1, 2, true), emissiveMap: finish(ec, 1, 2, true) };
  }

  function robotVisor(glowHex = '#7ce7ff', expr = 'normal') {
    const [c, ctx] = makeCanvas(256, 128);
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#18345e');
    g.addColorStop(0.55, '#0a1730');
    g.addColorStop(1, '#060e1f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    const blush = (x) => {
      const bg = ctx.createRadialGradient(x, 86, 2, x, 86, 24);
      bg.addColorStop(0, expr === 'happy' || expr === 'star' ? 'rgba(255, 130, 198, 0.75)' : 'rgba(255, 160, 214, 0.5)');
      bg.addColorStop(1, 'rgba(255, 160, 214, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(x, 86, 24, 0, Math.PI * 2); ctx.fill();
    };
    blush(48); blush(208);

    ctx.save();
    ctx.shadowColor = expr === 'star' ? '#ffe07d' : glowHex;
    ctx.shadowBlur = 20;
    ctx.fillStyle = expr === 'star' ? '#ffe07d' : glowHex;
    ctx.strokeStyle = expr === 'star' ? '#ffe07d' : glowHex;

    if (expr === 'blink' || expr === 'happy') {
      ctx.lineWidth = expr === 'happy' ? 12 : 11;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(92, 68, expr === 'happy' ? 22 : 20, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.beginPath(); ctx.arc(164, 68, expr === 'happy' ? 22 : 20, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (expr === 'sleepy') {
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(72, 66); ctx.lineTo(110, 66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(146, 66); ctx.lineTo(184, 66); ctx.stroke();
    } else if (expr === 'star') {
      const star = (cx, cy, r) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? r : r * 0.42;
          const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          if (i === 0) ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
          else ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      };
      star(92, 58, 25);
      star(164, 58, 25);
    } else {
      const eye = (cx) => {
        ctx.beginPath();
        ctx.roundRect(cx - 18, 34, 36, 50, 18);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.beginPath(); ctx.ellipse(cx - 5, 48, 7.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = glowHex;
        ctx.shadowBlur = 20;
      };
      eye(92); eye(164);
    }

    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.globalAlpha = expr === 'sleepy' ? 0.4 : 0.72;
    ctx.beginPath();
    if (expr === 'happy' || expr === 'star') ctx.arc(128, 76, 17, Math.PI * 0.12, Math.PI * 0.88);
    else ctx.arc(128, 78, 14, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    glassFacade, titaniumPanels, plazaTiles, grassVelvet,
    seawallStone, holoRing, glowSprite, pathDeck, robotVisor
  };
})();

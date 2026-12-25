'use strict';

// Next-gen metallic & aurora finishes (IDs preserved for existing localStorage profiles).
const colors = {
  blue:   ['星穹蓝', '#31b0ff', '#174ec9', 'radial-gradient(circle at 30% 24%, #8ce8ff 0%, #1d57b8 62%, #0c1f42 100%)', '#7ce7ff'],
  mint:   ['极光青', '#1de5bc', '#088782', 'radial-gradient(circle at 30% 24%, #9bffea 0%, #0e7874 62%, #07262e 100%)', '#7affea'],
  orange: ['曜金橙', '#ffaa38', '#c65018', 'radial-gradient(circle at 30% 24%, #ffe8a3 0%, #b3521d 62%, #2c1812 100%)', '#ffd985'],
  pink:   ['樱梦粉', '#ff73b8', '#b82e7b', 'radial-gradient(circle at 30% 24%, #ffd4ec 0%, #a22d6c 62%, #2b112c 100%)', '#ffb8df'],
  purple: ['星云紫', '#a478ff', '#5731c9', 'radial-gradient(circle at 30% 24%, #e5ceff 0%, #522fb0 62%, #191038 100%)', '#d0b5ff'],
  red:    ['苍绯红', '#ff5f6e', '#b52647', 'radial-gradient(circle at 30% 24%, #ffc7cd 0%, #9b2441 62%, #2c101d 100%)', '#ffa6b0']
};

const SVG_NS = 'http://www.w3.org/2000/svg';
let svgUid = 0;

function makeSvg(markup, viewBox = '0 0 24 24', className = '') {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<svg xmlns="${SVG_NS}" viewBox="${viewBox}" fill="none" aria-hidden="true"${className ? ` class="${className}"` : ''}>${markup}</svg>`;
  return wrap.firstElementChild;
}

function robot(color, pose = 'stand') {
  const safe = Object.hasOwn(colors, color) ? color : 'blue';
  const [, primary, deep, , glow] = colors[safe];
  const uid = 'rb' + (++svgUid);

  const defs = `
    <defs>
      <linearGradient id="${uid}-shell" x1="20%" y1="4%" x2="80%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="56%" stop-color="#e8f1fb"/>
        <stop offset="100%" stop-color="#b7cae3"/>
      </linearGradient>
      <linearGradient id="${uid}-shell2" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#f7fbff"/>
        <stop offset="65%" stop-color="#dce7f6"/>
        <stop offset="100%" stop-color="#9db5d6"/>
      </linearGradient>
      <linearGradient id="${uid}-accent" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${glow}"/>
        <stop offset="48%" stop-color="${primary}"/>
        <stop offset="100%" stop-color="${deep}"/>
      </linearGradient>
      <linearGradient id="${uid}-visor" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#172c52"/>
        <stop offset="45%" stop-color="#0a162e"/>
        <stop offset="100%" stop-color="#071022"/>
      </linearGradient>
      <linearGradient id="${uid}-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${uid}-thruster" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
        <stop offset="35%" stop-color="${glow}" stop-opacity="0.85"/>
        <stop offset="72%" stop-color="${primary}" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="${primary}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${uid}-core" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="${glow}"/>
        <stop offset="100%" stop-color="${primary}"/>
      </radialGradient>
      <filter id="${uid}-blur" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="2.2" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>`;

  const eyes = pose === 'blink'
    ? `<path d="M36 53.5 Q42.5 47 49 53.5" stroke="${glow}" stroke-width="4.2" stroke-linecap="round" filter="url(#${uid}-blur)"/>
       <path d="M71 53.5 Q77.5 47 84 53.5" stroke="${glow}" stroke-width="4.2" stroke-linecap="round" filter="url(#${uid}-blur)"/>`
    : `<g filter="url(#${uid}-blur)">
         <rect x="${pose === 'step' ? 37.5 : 37}" y="${pose === 'step' ? 45.5 : 46}" width="11.5" height="${pose === 'step' ? 15.5 : 14.5}" rx="5.75" fill="${glow}"/>
         <rect x="${pose === 'step' ? 72.5 : 71.5}" y="${pose === 'step' ? 45.5 : 46}" width="11.5" height="${pose === 'step' ? 15.5 : 14.5}" rx="5.75" fill="${glow}"/>
         <ellipse cx="${pose === 'step' ? 41 : 40.5}" cy="49.5" rx="2.6" ry="3.2" fill="#ffffff" fill-opacity="0.92"/>
         <ellipse cx="${pose === 'step' ? 76 : 75}" cy="49.5" rx="2.6" ry="3.2" fill="#ffffff" fill-opacity="0.92"/>
       </g>`;

  const headGroup = `
    <!-- Floating halo antenna -->
    <g>
      <ellipse cx="60" cy="18.5" rx="18" ry="4.4" stroke="url(#${uid}-accent)" stroke-width="2.1" stroke-opacity="0.88" stroke-dasharray="22 8 10 6"/>
      <path d="M60 27 L60 15.5" stroke="url(#${uid}-shell2)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="13.5" r="5" fill="url(#${uid}-core)" filter="url(#${uid}-blur)"/>
      <circle cx="58.6" cy="12.1" r="1.5" fill="#ffffff"/>
    </g>
    <!-- Sculpted ear pods -->
    <g>
      <rect x="13" y="42" width="12" height="23" rx="6" fill="url(#${uid}-accent)"/>
      <rect x="15.5" y="45" width="4.5" height="17" rx="2.2" fill="#ffffff" fill-opacity="0.35"/>
      <rect x="17" y="49" width="2.5" height="9" rx="1.25" fill="${glow}" filter="url(#${uid}-blur)"/>
      <rect x="95" y="42" width="12" height="23" rx="6" fill="url(#${uid}-accent)"/>
      <rect x="100" y="45" width="4.5" height="17" rx="2.2" fill="#0d2347" fill-opacity="0.22"/>
      <rect x="100.5" y="49" width="2.5" height="9" rx="1.25" fill="${glow}" filter="url(#${uid}-blur)"/>
    </g>
    <!-- Ceramic capsule head -->
    <path d="M60 23.5 C83 23.5 98.5 34.5 98.5 53.5 C98.5 72.5 83.5 82.5 60 82.5 C36.5 82.5 21.5 72.5 21.5 53.5 C21.5 34.5 37 23.5 60 23.5 Z" fill="url(#${uid}-shell)" stroke="rgba(255,255,255,0.85)" stroke-width="1.2"/>
    <!-- Subtle head crown accent -->
    <path d="M44 26.5 Q60 22.8 76 26.5" stroke="url(#${uid}-accent)" stroke-width="3" stroke-linecap="round" stroke-opacity="0.9"/>
    <!-- Top specular highlight -->
    <path d="M35 35 C42 28.5 72 27.5 84 34.5 C71 31.8 47 32.2 35 35 Z" fill="#ffffff" fill-opacity="0.72"/>
    <!-- Lower rim bounce light -->
    <path d="M34 74 C44 80.5 76 80.5 86 74" stroke="${glow}" stroke-width="1.4" stroke-opacity="0.35" stroke-linecap="round"/>
    <!-- Panoramic dark glass visor -->
    <rect x="27.5" y="36.5" width="65" height="33.5" rx="16.5" fill="url(#${uid}-visor)" stroke="url(#${uid}-accent)" stroke-width="1.9"/>
    <rect x="29.8" y="38.8" width="60.4" height="28.9" rx="14.5" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1"/>
    <!-- Expressive cheeks -->
    <ellipse cx="33.5" cy="59.5" rx="3.8" ry="2.1" fill="#ff9bd0" fill-opacity="0.35"/>
    <ellipse cx="86.5" cy="59.5" rx="3.8" ry="2.1" fill="#ff9bd0" fill-opacity="0.35"/>
    <!-- Glowing eyes -->
    ${eyes}
    <!-- Curved mouth / subtle smile wave -->
    <path d="M55.5 61.5 Q60 64.5 64.5 61.5" stroke="${glow}" stroke-width="1.8" stroke-linecap="round" stroke-opacity="${pose === 'blink' ? 0.9 : 0.52}"/>
    <!-- Glossy visor reflection -->
    <path d="M35 41.5 C44 37.5 72 37.5 83.5 41.5 C76 47.5 47 47.5 35 41.5 Z" fill="url(#${uid}-sheen)"/>`;

  if (pose === 'logo') {
    return makeSvg(`${defs}<g transform="translate(0, 2)">${headGroup}</g>`, '8 6 104 86', 'robot-svg robot-logo');
  }

  const leftArmTransform = pose === 'step' ? 'translate(-2, -3) rotate(12 29 98)' : 'translate(0, 0) rotate(5 29 98)';
  const rightArmTransform = pose === 'step' ? 'translate(2, 3) rotate(-14 91 98)' : 'translate(0, 0) rotate(-5 91 98)';
  const jetRadius = pose === 'step' ? 28 : 22;

  const bodyGroup = `
    <!-- Anti-gravity hover glow -->
    <ellipse cx="60" cy="130" rx="${jetRadius}" ry="8.5" fill="url(#${uid}-thruster)"/>
    <ellipse cx="60" cy="127" rx="19" ry="5.5" stroke="${glow}" stroke-width="2" stroke-opacity="0.82" fill="none"/>
    <ellipse cx="60" cy="127" rx="12" ry="3.2" fill="#ffffff" fill-opacity="0.82"/>
    <!-- Neck collar -->
    <ellipse cx="60" cy="84" rx="15" ry="4.5" fill="#15284a"/>
    <ellipse cx="60" cy="84.5" rx="13" ry="3.5" stroke="url(#${uid}-accent)" stroke-width="2"/>
    <!-- Floating sleek arms -->
    <g transform="${leftArmTransform}">
      <path d="M32 88 C23 90 19 101 23 111 C25 116 32 115 33 108 C34 102 35 94 32 88 Z" fill="url(#${uid}-shell2)" stroke="rgba(255,255,255,0.8)" stroke-width="1"/>
      <ellipse cx="27" cy="99" rx="3" ry="6" fill="url(#${uid}-accent)" opacity="0.9"/>
    </g>
    <g transform="${rightArmTransform}">
      <path d="M88 88 C97 90 101 101 97 111 C95 116 88 115 87 108 C86 102 85 94 88 88 Z" fill="url(#${uid}-shell2)" stroke="rgba(255,255,255,0.8)" stroke-width="1"/>
      <ellipse cx="93" cy="99" rx="3" ry="6" fill="url(#${uid}-accent)" opacity="0.9"/>
    </g>
    <!-- Tapered hovering torso -->
    <path d="M37 86 C37 82 83 82 83 86 C83 106 76 122 60 124.5 C44 122 37 106 37 86 Z" fill="url(#${uid}-shell)" stroke="rgba(255,255,255,0.85)" stroke-width="1.2"/>
    <!-- Shoulder armor trim -->
    <path d="M38.5 89.5 Q60 95.5 81.5 89.5" stroke="url(#${uid}-accent)" stroke-width="3.6" stroke-linecap="round"/>
    <!-- Lower thruster cowl -->
    <path d="M47 119.5 Q60 124.5 73 119.5 L70.5 124.5 Q60 128 49.5 124.5 Z" fill="url(#${uid}-accent)"/>
    <!-- Chest luminous energy core -->
    <polygon points="60,96 68,101 68,109.5 60,114.5 52,109.5 52,101" fill="#0d2142" stroke="url(#${uid}-accent)" stroke-width="1.6"/>
    <polygon points="60,99.5 64.8,102.5 64.8,108 60,111 55.2,108 55.2,102.5" fill="url(#${uid}-core)" filter="url(#${uid}-blur)"/>
    <circle cx="58.7" cy="103.5" r="1.4" fill="#ffffff"/>
    <!-- Torso glossy sheen -->
    <path d="M43 92 C43 101 45.5 111 50 116 C45 109 44.5 99 46.5 92 Z" fill="#ffffff" fill-opacity="0.55"/>`;

  return makeSvg(`${defs}${bodyGroup}${headGroup}`, '0 0 120 144', 'robot-svg');
}

function robotDataUrl(color = 'blue') {
  const svg = robot(color, 'logo');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
}

const iconDefs = {
  map: `<path d="M3.5 6.2 9 4l6 2.2L20.5 4v13.8L15 20l-6-2.2L3.5 20V6.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="currentColor" fill-opacity=".14"/>
        <path d="M9 4v13.8M15 6.2V20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="12" cy="11.5" r="1.7" fill="#63f3ff"/>`,
  star: `<path d="M12 2.8 14.4 9.6 21.2 12 14.4 14.4 12 21.2 9.6 14.4 2.8 12 9.6 9.6Z" fill="#ffd977" fill-opacity=".28" stroke="#ffd977" stroke-width="1.7" stroke-linejoin="round"/>
         <circle cx="12" cy="12" r="2.1" fill="#fff7da"/>`,
  observatory: `<path d="M5 18.5h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M6.5 18.5V14a5.5 5.5 0 0 1 9.4-3.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="#70dcff" fill-opacity=".18"/>
                <path d="M12 13 18.2 6.8" stroke="#75f4ff" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="19" cy="6" r="1.8" fill="#ffe184"/>
                <path d="M8.5 18.5v-3.2a2.5 2.5 0 0 1 5 0v3.2" stroke="currentColor" stroke-width="1.4"/>`,
  crystal: `<path d="M12 2.5 18.5 10 12 21.5 5.5 10 12 2.5Z" fill="#6beeff" fill-opacity=".22" stroke="#7af0ff" stroke-width="1.7" stroke-linejoin="round"/>
            <path d="M5.5 10h13M12 2.5 9.2 10 12 21.5M12 2.5 14.8 10 12 21.5" stroke="#aef7ff" stroke-width="1.2" stroke-linejoin="round"/>`,
  gallery: `<path d="M4.5 19.5h15M6 16.5h12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            <path d="M6.5 11.5a5.5 5.5 0 0 1 11 0H6.5Z" fill="#5fe9d1" fill-opacity=".26" stroke="#7ff5e0" stroke-width="1.7" stroke-linejoin="round"/>
            <path d="M12 4.2v1.8M8 11.5v5M12 11.5v5M16 11.5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  station: `<rect x="5" y="4" width="14" height="12.5" rx="4" fill="#70dcff" fill-opacity=".2" stroke="currentColor" stroke-width="1.8"/>
            <path d="M8.2 8h7.6a1 1 0 0 1 1 1v2.8H7.2V9a1 1 0 0 1 1-1Z" fill="#6ef3ff" fill-opacity=".55"/>
            <circle cx="9" cy="14" r="1.1" fill="#ffe17e"/><circle cx="15" cy="14" r="1.1" fill="#ffe17e"/>
            <path d="M8.5 16.8 6.5 20M15.5 16.8l2 3.2M7.5 19.2h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  school: `<path d="M4 11.2 12 5l8 6.2" stroke="#ff9dc8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
           <path d="M6 10.5V19h12v-8.5" fill="#ff9dc8" fill-opacity=".16" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
           <circle cx="12" cy="11.5" r="2.2" stroke="#85efff" stroke-width="1.5"/>
           <path d="M12 10.4v1.2l.8.6M10.2 19v-3.5h3.6V19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  cbd: `<path d="M5.5 20V8.5l5-2.5v14M10.5 20V4l5.5 2.8V20M16 20v-9l3.5 1.7V20" fill="#6fd6ff" fill-opacity=".2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M13 8.5v2M13 12.5v2M13 16.5v1.5M8 11.5v1.5M8 15v1.5" stroke="#8af6ff" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M3.5 20h17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  mall: `<path d="M6 8.5h12l1.2 10.5a1.5 1.5 0 0 1-1.5 1.7H6.3A1.5 1.5 0 0 1 4.8 19L6 8.5Z" fill="#ff9fd1" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
         <path d="M9 9.5V6.8a3 3 0 0 1 6 0v2.7" stroke="#ffb8dd" stroke-width="1.8" stroke-linecap="round"/>
         <path d="M9.5 13.8c1 1.4 4 1.4 5 0" stroke="#ffe49e" stroke-width="1.6" stroke-linecap="round"/>`,
  park: `<path d="M12 3.5a5.5 5.5 0 0 1 4.3 8.9 4 4 0 0 1-2.5 5.1h-3.6a4 4 0 0 1-2.5-5.1A5.5 5.5 0 0 1 12 3.5Z" fill="#46f0a5" fill-opacity=".24" stroke="#6ff5be" stroke-width="1.7" stroke-linejoin="round"/>
         <path d="M12 9.5v11M9.5 14l2.5-2 2.5 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  food: `<path d="M4.5 11.5a7.5 6 0 0 1 15 0H4.5Z" fill="#ffbd6b" fill-opacity=".3" stroke="#ffcb7a" stroke-width="1.7" stroke-linejoin="round"/>
         <path d="M4 14.2c2-1.2 3.5 1.2 5.3 0s3.5 1.2 5.4 0 3.3 1.2 5.3 0" stroke="#76f5ba" stroke-width="1.7" stroke-linecap="round"/>
         <rect x="4.5" y="16.4" width="15" height="3.2" rx="1.6" fill="#ff9e6b" fill-opacity=".3" stroke="currentColor" stroke-width="1.6"/>`,
  tower: `<path d="M9 20.5 10.6 7h2.8L15 20.5H9Z" fill="#fff" fill-opacity=".14" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M12 3.2v2.1M8.2 7h7.6M5.5 6l2.3 1M18.5 6l-2.3 1M9.8 14h4.4" stroke="#ff8d91" stroke-width="1.7" stroke-linecap="round"/>
          <circle cx="12" cy="5.8" r="1.4" fill="#ffe794"/>`,
  pin: `<path d="M12 21.2s6.8-5.9 6.8-11.2a6.8 6.8 0 1 0-13.6 0c0 5.3 6.8 11.2 6.8 11.2Z" fill="#5fe8ff" fill-opacity=".22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="12" cy="10" r="2.6" fill="#7ff2ff"/>`,
  chat: `<path d="M5 5.5h14a2.2 2.2 0 0 1 2.2 2.2v7.2a2.2 2.2 0 0 1-2.2 2.2h-8l-4.2 3.4v-3.4H5A2.2 2.2 0 0 1 2.8 14.9V7.7A2.2 2.2 0 0 1 5 5.5Z" fill="#63f5d4" fill-opacity=".2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
         <circle cx="8.5" cy="11.3" r="1.15" fill="currentColor"/><circle cx="12" cy="11.3" r="1.15" fill="currentColor"/><circle cx="15.5" cy="11.3" r="1.15" fill="currentColor"/>`,
  sun: `<circle cx="12" cy="12" r="4.1" fill="#ffd973" fill-opacity=".42" stroke="#ffe184" stroke-width="1.8"/>
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" stroke="#ffe184" stroke-width="1.8" stroke-linecap="round"/>`,
  sunset: `<path d="M4 16.5h16M7 19.5h10" stroke="#ffb36b" stroke-width="1.7" stroke-linecap="round"/>
           <path d="M7.5 16.5a4.5 4.5 0 0 1 9 0" fill="#ff9d5c" fill-opacity=".45" stroke="#ffd28a" stroke-width="1.8"/>
           <path d="M12 5.2v2.4M6.2 8.2l1.6 1.6M17.8 8.2l-1.6 1.6" stroke="#ffd28a" stroke-width="1.6" stroke-linecap="round"/>`,
  moon: `<path d="M19.2 14.4A7.6 7.6 0 1 1 9.6 4.8a6 6 0 0 0 9.6 9.6Z" fill="#9bd2ff" fill-opacity=".3" stroke="#b9e2ff" stroke-width="1.8" stroke-linejoin="round"/>
         <path d="M16.5 4.2 17 5.8 18.6 6.3 17 6.8 16.5 8.4 16 6.8 14.4 6.3 16 5.8Z" fill="#ffe799"/>`,
  pencil: `<path d="m14.8 4.8 4.4 4.4L8.6 19.8H4.2v-4.4L14.8 4.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="currentColor" fill-opacity=".14"/>
           <path d="m12.8 6.8 4.4 4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  plus: `<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  minus: `<path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  target: `<circle cx="12" cy="12" r="6.8" stroke="currentColor" stroke-width="1.8"/>
           <circle cx="12" cy="12" r="2.2" fill="#63efff"/>
           <path d="M12 2.4v2.8M12 18.8v2.8M2.4 12h2.8M18.8 12h2.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  expand: `<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  shrink: `<path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  help: `<circle cx="12" cy="12" r="8.8" stroke="currentColor" stroke-width="1.7" fill="currentColor" fill-opacity=".08"/>
         <path d="M9.6 9.3a2.6 2.6 0 1 1 4.1 2.1c-.9.7-1.7 1.1-1.7 2.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
         <circle cx="12" cy="16.9" r="1.1" fill="currentColor"/>`,
  close: `<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  volume: `<path d="M4.5 9.5H8l4.5-3.8v12.6L8 14.5H4.5v-5Z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
           <path d="M15.8 9a4.2 4.2 0 0 1 0 6M18.4 6.6a7.6 7.6 0 0 1 0 10.8" stroke="#68eeff" stroke-width="1.7" stroke-linecap="round"/>`,
  mute: `<path d="M4.5 9.5H8l4.5-3.8v12.6L8 14.5H4.5v-5Z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
         <path d="m16 9.5 4.5 5M20.5 9.5l-4.5 5" stroke="#ff8f9e" stroke-width="1.8" stroke-linecap="round"/>`,
  door: `<path d="M6 20V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5V20" fill="#68ebff" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
         <path d="M4 20h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
         <circle cx="14.2" cy="12" r="1.2" fill="#ffe084"/>`,
  exit: `<path d="M9.5 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
         <path d="M14 8l4.5 4-4.5 4M9.5 12h9" stroke="#68eeff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  wave: `<path d="M8.5 12.5V6.5a1.5 1.5 0 0 1 3 0v4M11.5 10.5V5a1.5 1.5 0 0 1 3 0v5.5M14.5 10.5V6.8a1.5 1.5 0 0 1 3 0V13a6 6 0 0 1-11.5 2.4L4.2 12a1.4 1.4 0 0 1 2.4-1.4L8.5 12.5Z" fill="#68efff" fill-opacity=".2" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  sparkle: `<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" fill="#ffe184" fill-opacity=".35" stroke="#ffe184" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="m18.5 15.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" fill="#82f3ff"/>`,
  sleep: `<path d="M6 7h6l-6 6h6M13.5 11.5H18l-4.5 4.5H18" stroke="#b9c8ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  sakura: `<path d="M12 3.5c2 1.8 2.5 4.2.9 6 2.2-1 4.6-.1 5.6 2-2.2 1.4-4.5 1.4-5.7.1 1.4 1.9 1.1 4.4-.7 6.1-1.9-1.6-2.4-3.8-1.4-5.5-2.1 1.2-4.6.5-5.7-1.6 1.9-1.4 4.2-1.6 5.6-.3-1.3-1.9-.9-4.7 1.4-6.8Z" fill="#ffb8da" fill-opacity=".55" stroke="#ff95c8" stroke-width="1.3" stroke-linejoin="round"/>`,
  leaf: `<path d="M19 5c-6.5.2-11.8 4-13 11.2-.2 1.1.7 2 1.8 1.8C15 16.8 18.8 11.5 19 5Z" fill="#f7a948" fill-opacity=".42" stroke="#ffb85c" stroke-width="1.6" stroke-linejoin="round"/>
         <path d="M6.8 17.2 14.2 9.8" stroke="#ffe099" stroke-width="1.5" stroke-linecap="round"/>`,
  snow: `<path d="M12 3.5v17M4.6 7.8l14.8 8.4M19.4 7.8 4.6 16.2" stroke="#b8eeff" stroke-width="1.6" stroke-linecap="round"/>
         <path d="M12 3.5l-1.8 2.2M12 3.5l1.8 2.2M12 20.5l-1.8-2.2M12 20.5l1.8-2.2" stroke="#e6f9ff" stroke-width="1.4" stroke-linecap="round"/>`,
  cloud: `<path d="M6.8 18.2h10.5a4.2 4.2 0 0 0 .6-8.35A5.6 5.6 0 0 0 7.1 8.4a3.9 3.9 0 0 0-.3 9.8Z" fill="#a8eeff" fill-opacity=".28" stroke="#9beeff" stroke-width="1.7" stroke-linejoin="round"/>`,
  nexus: `<circle cx="12" cy="12" r="3.1" fill="#70f4ff" fill-opacity=".65" stroke="#d8fcff" stroke-width="1.6"/>
          <ellipse cx="12" cy="12" rx="9" ry="4" stroke="#75f4ff" stroke-width="1.4" transform="rotate(-24 12 12)"/>
          <ellipse cx="12" cy="12" rx="9" ry="4" stroke="#ffd978" stroke-width="1.4" transform="rotate(36 12 12)"/>`,
  coin: `<circle cx="12" cy="12" r="8.6" fill="#ffd96b" fill-opacity=".28" stroke="#ffe184" stroke-width="1.7"/>
         <path d="M12 6.8 13.7 10.3 17.2 12 13.7 13.7 12 17.2 10.3 13.7 6.8 12 10.3 10.3Z" fill="#ffe794"/>`,
  calendar: `<rect x="4" y="5.5" width="16" height="14.5" rx="3" fill="#6eeeff" fill-opacity=".16" stroke="currentColor" stroke-width="1.7"/>
             <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
             <circle cx="9.5" cy="14.5" r="1.3" fill="#75f5ff"/><circle cx="14.5" cy="14.5" r="1.3" fill="#ffe084"/>`,
  boat: `<defs>
           <linearGradient id="skimmer-hull" x1="0%" y1="0%" x2="100%" y2="0%">
             <stop offset="0%" stop-color="#d7ecff"/>
             <stop offset="45%" stop-color="#ffffff"/>
             <stop offset="100%" stop-color="#c3e5ff"/>
           </linearGradient>
           <linearGradient id="skimmer-glass" x1="0%" y1="0%" x2="0%" y2="100%">
             <stop offset="0%" stop-color="#7ef2ff" stop-opacity="0.72"/>
             <stop offset="100%" stop-color="#1d65b8" stop-opacity="0.45"/>
           </linearGradient>
           <radialGradient id="skimmer-wake" cx="50%" cy="50%" r="50%">
             <stop offset="0%" stop-color="#7bf9ff" stop-opacity="0.82"/>
             <stop offset="65%" stop-color="#28b8ff" stop-opacity="0.32"/>
             <stop offset="100%" stop-color="#28b8ff" stop-opacity="0"/>
           </radialGradient>
         </defs>
         <ellipse cx="60" cy="40" rx="54" ry="12" fill="url(#skimmer-wake)"/>
         <ellipse cx="60" cy="39" rx="46" ry="8" stroke="#9bfaff" stroke-opacity="0.65" stroke-width="1.6"/>
         <path d="M22 25 C28 11 45 7 62 7 C80 7 95 14 99 25 Z" fill="url(#skimmer-glass)" stroke="#b8fbff" stroke-opacity="0.7" stroke-width="1.3"/>
         <path d="M10 28 C18 22 42 20 62 20 C84 20 104 23 111 28 C108 36 88 39 60 39 C30 39 13 35 10 28 Z" fill="url(#skimmer-hull)" stroke="rgba(255,255,255,0.9)" stroke-width="1.2"/>
         <path d="M16 30.5 Q60 36 105 30.5" stroke="#42e8ff" stroke-width="2.6" stroke-linecap="round"/>
         <path d="M27 25.5 C34 15 47 12.5 61 12.5" stroke="#ffffff" stroke-opacity="0.62" stroke-width="2" stroke-linecap="round"/>`
};

function icon(name) {
  if (name === 'logo') return robot('blue', 'logo');
  if (name === 'boat') return makeSvg(iconDefs.boat, '0 0 120 56', 'skimmer-svg');
  return makeSvg(iconDefs[name] ?? iconDefs.pin, '0 0 24 24', 'icon-svg');
}

document.querySelectorAll('[data-icon]').forEach(el => el.append(icon(el.dataset.icon)));

'use strict';

const $ = selector => document.querySelector(selector);
const guestPrefix = 'merobot.guest.';
const activeKey = 'merobot.active';
const defaults = { name: '小蓝', color: 'blue', message: '欢迎来到星海市！', place: 'forum' };
const allowed = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〆〇A-Za-zÁÉÍÓÚÜÑáéíóúüñА-Яа-яЁё\u3000 .,!?¿¡;:'"()\-，。！？、；：“”‘’「」『』（）《》…—·・～〜]*$/u;
const normalize = value => value.normalize('NFC');
const count = value => Array.from(normalize(value)).length;

const speech = $('#speech');
const robotHit = $('#robot-hit');
const words = $('#words');
const nickname = $('#nickname');
let noticeTimeout;

// Set crisp inline SVG favicon
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/svg+xml';
favicon.href = robotDataUrl('blue');
document.head.append(favicon);

function notify(message) {
  clearTimeout(noticeTimeout);
  $('#notice').textContent = message;
  $('#notice').hidden = false;
  noticeTimeout = setTimeout(() => { $('#notice').hidden = true; }, 3200);
}

function validProfile(data) {
  return data &&
    typeof data.color === 'string' && Object.hasOwn(colors, data.color) &&
    typeof data.place === 'string' && Object.hasOwn(places, data.place) &&
    typeof data.message === 'string' && count(data.message) <= 512 && allowed.test(data.message) &&
    typeof data.name === 'string' && data.name.trim() && count(data.name) <= 10;
}

function newGuestId() {
  return guestPrefix + crypto.getRandomValues(new Uint32Array(4)).join('-');
}

function readProfile(id) {
  if (!id?.startsWith(guestPrefix)) return null;
  try {
    const data = JSON.parse(localStorage.getItem(id));
    return validProfile(data) ? data : null;
  } catch {
    return null;
  }
}

function lastGuest() {
  try {
    const id = sessionStorage.getItem(activeKey) || localStorage.getItem(activeKey);
    if (readProfile(id)) return id;
  } catch {
    notify('浏览器无法读取存档，已进入临时访客模式');
  }
  return newGuestId();
}

const worldScene = new XinghaiScene($('#viewport'));
let guestId;
let guest;
let walker;

function save(changes) {
  Object.assign(guest, readProfile(guestId), changes);
  try {
    localStorage.setItem(guestId, JSON.stringify(guest));
    sessionStorage.setItem(activeKey, guestId);
    localStorage.setItem(activeKey, guestId);
  } catch {
    notify('浏览器无法保存，改动仅在本次访问中生效');
  }
}

function enterWorld(id, profile) {
  guestId = id;
  guest = profile;
  walker = new Walker(guest.place);
  save({});
  renderRobot();
  renderStatus();
  worldScene.locate(walker.position);
}

function renderRobot() {
  worldScene.setRobotColor(guest.color);
  $('.portrait').replaceChildren(robot(guest.color, 'logo'));
  $('.portrait').style.background = colors[guest.color][3];
  $('#name').textContent = guest.name;
  $('.profile').title = guest.name + ' · 装扮机器人';
  speech.hidden = !guest.message;
  speech.querySelector('span').textContent = guest.message;
  favicon.href = robotDataUrl(guest.color);
}

function renderStatus() {
  const name = places[walker.destination].name;
  const moving = walker.route.length > 0;
  $('#status').textContent = walker.sailing ? '水翼航行中' : moving ? '前往' + name : name;
  $('.status').classList.toggle('moving', moving);
  document.querySelectorAll('[data-place]').forEach(button => {
    if (button.dataset.place === walker.destination) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  });
}

function travel(place) {
  $('#places').close();
  walker.travel(place);
  if (!worldScene.follow) worldScene.locate(walker.position);
  save({ place });
  renderStatus();
}

function browse(district) {
  worldScene.lookAt(roads[district.center], 96);
}

let selectedDistrict;
function selectDistrict(id) {
  selectedDistrict = id;
  for (const tab of $('#district-tabs').children) {
    tab.setAttribute('aria-pressed', String(tab.dataset.district === id));
  }
  for (const button of $('#destination-list').children) {
    button.hidden = places[button.dataset.place].district !== id;
  }
}

const districtLabels = [];
for (const [id, district] of Object.entries(districts)) {
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.dataset.district = id;
  tab.textContent = district.name;
  tab.onclick = () => selectDistrict(id);
  $('#district-tabs').append(tab);

  const label = document.createElement('button');
  label.type = 'button';
  label.className = 'district glass';
  label.dataset.district = id;
  label.append(icon(district.symbol), district.name);
  label.onclick = () => browse(district);
  $('#districts').append(label);
  districtLabels.push({ el: label, pos: [district.origin[0], 24, district.origin[1]] });
}

const markerItems = [];
for (const [id, place] of Object.entries(places)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.place = id;
  button.append(icon(place.icon), place.name);
  button.onclick = () => travel(id);
  $('#destination-list').append(button);

  if (place.pin) {
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'marker';
    marker.dataset.place = id;
    marker.append(icon(place.icon), place.name);
    marker.onclick = () => travel(id);
    $('#markers').append(marker);
    markerItems.push({ el: marker, pos: place.pin });
  }
}

// Mood switcher (晴昼 / 星暮 / 极夜)
document.querySelectorAll('.mood-switch button').forEach(btn => {
  btn.onclick = () => {
    const mood = btn.dataset.mood;
    worldScene.applyMood(mood);
    document.querySelectorAll('.mood-switch button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    $('#clock-icon').replaceChildren(icon(MOODS[mood].icon));
  };
});

// Radar minimap click & drag
const minimap = $('#minimap');
const moveCameraFromMinimap = event => {
  const rect = minimap.getBoundingClientRect();
  const u = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const v = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  worldScene.lookAt(minimapToWorld(u, v), worldScene.overview ? 60 : Math.min(82, worldScene.desiredDistance));
};
minimap.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  minimap.setPointerCapture(e.pointerId);
  moveCameraFromMinimap(e);
});
minimap.addEventListener('pointermove', e => {
  if (minimap.hasPointerCapture(e.pointerId)) moveCameraFromMinimap(e);
});

$('#preview-area').onclick = () => {
  $('#places').close();
  browse(districts[selectedDistrict]);
};
$('#other-side').onclick = () => {
  const target = districts[$('#other-side').dataset.district];
  if (target) browse(target);
};
$('#overview').onclick = () => worldScene.showCity();

for (const dialog of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.setAttribute('aria-label', '关闭');
  close.append(icon('close'));
  close.onclick = () => dialog.close();
  dialog.append(close);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

for (const [id, [label, fill]] of Object.entries(colors)) {
  const swatch = document.createElement('input');
  swatch.type = 'radio';
  swatch.name = 'color';
  swatch.value = id;
  swatch.style.backgroundColor = fill;
  swatch.title = label;
  swatch.setAttribute('aria-label', label);
  swatch.onchange = () => $('#preview').replaceChildren(robot(id));
  $('#colors').append(swatch);
}

function customize(create) {
  const profile = create ? defaults : guest;
  $('#custom-title').textContent = create ? '创建机器人' : '我的机器人';
  $('#custom-save').textContent = create ? '创建并进入' : '保存配置';
  $('#switch-guest').hidden = create;
  $('#customize .error').textContent = '';
  nickname.value = create ? '' : profile.name;
  $('#custom-form').elements.color.value = profile.color;
  $('#preview').replaceChildren(robot(profile.color));
  $('#customize').showModal();
  if (create) nickname.focus();
}

$('#profile').onclick = robotHit.onclick = () => customize(false);
$('#create-guest').onclick = () => {
  $('#guests').close();
  customize(true);
};
$('#switch-guest').onclick = () => {
  const list = $('#guest-list');
  list.replaceChildren();
  try {
    const ids = Object.keys(localStorage).filter(id => id.startsWith(guestPrefix));
    for (const id of ids) {
      const profile = readProfile(id);
      if (!profile) continue;
      const button = document.createElement('button');
      const status = document.createElement('span');
      status.textContent = id === guestId ? '当前档案' : '进入';
      button.append(robot(profile.color, 'logo'), profile.name, status);
      button.onclick = () => {
        const current = readProfile(id);
        if (current && id !== guestId) enterWorld(id, current);
        $('#guests').close();
      };
      list.append(button);
    }
  } catch {
    $('#customize .error').textContent = '当前浏览器无法访问访客存档';
    return;
  }
  $('#customize').close();
  $('#guests').showModal();
};

$('#custom-form').onsubmit = event => {
  event.preventDefault();
  const name = normalize(nickname.value.trim());
  if (!name || count(name) > 10 || !allowed.test(name.replace(/[0-9]/g, ''))) {
    $('#customize .error').textContent = '请使用 1 到 10 个中、英、日、俄、西语字符或数字';
    return;
  }
  const color = event.target.elements.color.value;
  if ($('#switch-guest').hidden) {
    enterWorld(newGuestId(), { ...defaults, name, color });
  } else {
    save({ name, color });
    renderRobot();
  }
  $('#customize').close();
};

function validateMessage() {
  const value = normalize(words.value);
  const size = count(value);
  $('#length').textContent = size + ' / 512';
  $('#length').classList.toggle('invalid', size > 512);
  let error = '';
  if (size > 512) error = '超出 ' + (size - 512) + ' 个字，请缩短后再保存';
  else if (!allowed.test(value)) error = '包含不支持的字符，请使用指定语言和常用标点，保持一行';
  $('#message .error').textContent = error;
  words.setAttribute('aria-invalid', String(Boolean(error)));
  $('#message [type=submit]').disabled = Boolean(error);
  return !error;
}

$('#say').onclick = speech.onclick = () => {
  words.value = guest.message;
  validateMessage();
  $('#message').showModal();
  words.focus();
  words.select();
};
words.oninput = validateMessage;
$('#clear').onclick = () => {
  words.value = '';
  validateMessage();
  words.focus();
};
$('#message-form').onsubmit = event => {
  event.preventDefault();
  if (!validateMessage()) return;
  save({ message: normalize(words.value.trim()) });
  renderRobot();
  $('#message').close();
};

$('#go').onclick = () => {
  const current = districtAt([worldScene.target.x, worldScene.target.z]);
  selectDistrict(current?.id ?? places[walker.destination].district);
  $('#places').showModal();
};
$('#help').onclick = () => $('#guide').showModal();
$('#zoom-in').onclick = () => worldScene.zoomBy(0.76);
$('#zoom-out').onclick = () => worldScene.zoomBy(1.3);
$('#locate').onclick = () => worldScene.locate(walker.position);
$('#fullscreen').hidden = !document.fullscreenEnabled;
$('#fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify('当前浏览器无法切换全屏');
  }
};
document.addEventListener('fullscreenchange', () => {
  const full = Boolean(document.fullscreenElement);
  const button = $('#fullscreen');
  button.replaceChildren(icon(full ? 'shrink' : 'expand'));
  button.title = full ? '退出全屏' : '全屏';
  button.setAttribute('aria-label', button.title);
});

function updateClock() {
  $('time').textContent = new Date().toTimeString().slice(0, 5);
}
updateClock();
setInterval(updateClock, 10000);

window.addEventListener('storage', event => {
  if (event.key !== guestId) return;
  const profile = readProfile(guestId);
  if (!profile) return;
  if (profile.place !== guest.place) walker.travel(profile.place);
  Object.assign(guest, profile);
  renderRobot();
  renderStatus();
});

function updateOverlay() {
  document.body.classList.toggle('overview', worldScene.overview);
  const w = $('#viewport').clientWidth;
  const h = $('#viewport').clientHeight;
  const headerBottom = $('header').getBoundingClientRect().bottom;
  const dockTop = $('.dock').getBoundingClientRect().top;

  // Update live district indicator & quick-jump pill
  const area = districtAt([worldScene.target.x, worldScene.target.z]);
  const title = worldScene.overview ? '星海市' : area?.name ?? '星海海峡';
  if ($('#town-label').textContent !== title) $('#town-label').textContent = title;

  const westbound = worldScene.target.x > 0;
  const other = $('#other-side');
  const nextDist = westbound ? districts.bay : districts.spire;
  if (other.dataset.district !== nextDist.id) {
    other.dataset.district = nextDist.id;
    other.classList.toggle('left', westbound);
    other.replaceChildren(icon(nextDist.symbol), nextDist.name);
  }

  // Minimap beacon & camera box
  const [bx, by] = worldToMinimap(walker.position);
  $('#beacon').style.left = bx + '%';
  $('#beacon').style.top = by + '%';
  const [cx, cy] = worldToMinimap([worldScene.target.x, worldScene.target.z]);
  $('#cam-dot').style.left = Math.max(4, Math.min(96, cx)) + '%';
  $('#cam-dot').style.top = Math.max(6, Math.min(94, cy)) + '%';
  const boxScale = Math.max(0.6, Math.min(2.6, worldScene.distance / 52));
  $('#cam-dot').style.width = (22 * boxScale) + 'px';
  $('#cam-dot').style.height = (12 * boxScale) + 'px';

  // Project 3D district overview labels
  for (const d of districtLabels) {
    const p = worldScene.project(...d.pos);
    if (!p || !worldScene.overview) {
      d.el.style.display = 'none';
      continue;
    }
    d.el.style.display = 'flex';
    d.el.style.left = p[0] + 'px';
    d.el.style.top = p[1] + 'px';
  }

  // Project 3D floating landmark pins
  for (const m of markerItems) {
    const p = worldScene.project(...m.pos);
    const out = !p || p[0] < 46 || p[0] > w - 46 || p[1] < headerBottom + 18 || p[1] > dockTop - 22 || worldScene.overview;
    m.el.classList.toggle('obscured', out);
    if (p && !out) {
      m.el.style.left = p[0] + 'px';
      m.el.style.top = p[1] + 'px';
    }
  }

  // Project robot hit target & speech bubble
  const botBase = walker.sailing ? 0.1 : 1.05;
  const botScreen = worldScene.project(walker.position[0], botBase + 1.8, walker.position[1]);
  const headScreen = worldScene.project(walker.position[0], botBase + 4.35, walker.position[1]);
  if (botScreen && !worldScene.overview) {
    robotHit.style.display = 'block';
    robotHit.style.left = botScreen[0] + 'px';
    robotHit.style.top = botScreen[1] + 'px';
  } else {
    robotHit.style.display = 'none';
  }
  if (headScreen && !worldScene.overview && guest.message &&
      headScreen[0] > 40 && headScreen[0] < w - 40 && headScreen[1] > headerBottom + 10 && headScreen[1] < dockTop) {
    speech.hidden = false;
    speech.style.left = Math.max(110, Math.min(w - 110, headScreen[0])) + 'px';
    speech.style.top = Math.max(headerBottom + 76, headScreen[1] - 12) + 'px';
  } else {
    speech.hidden = true;
  }
}

let lastTime = 0;
function frame(time) {
  const dt = Math.min(0.06, (time - lastTime) / 1000 || 0.016);
  lastTime = time;
  const traveling = walker.route.length > 0;
  const sailing = walker.sailing;
  walker.advance(dt);
  if (sailing !== walker.sailing || (traveling && !walker.route.length)) renderStatus();
  worldScene.render(walker, dt);
  updateOverlay();
  requestAnimationFrame(frame);
}

const initialId = lastGuest();
enterWorld(initialId, readProfile(initialId) ?? { ...defaults });

// Optional URL parameters for deep-linking moods & camera views (?mood=day&view=overview)
const params = new URLSearchParams(location.search);
const moodParam = params.get('mood');
if (moodParam && Object.hasOwn(MOODS, moodParam)) {
  worldScene.applyMood(moodParam);
  document.querySelectorAll('.mood-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mood === moodParam)));
  $('#clock-icon').replaceChildren(icon(MOODS[moodParam].icon));
}
const viewParam = params.get('view');
if (params.get('go') && Object.hasOwn(places, params.get('go'))) {
  travel(params.get('go'));
}
if (viewParam === 'overview') {
  worldScene.showCity();
  worldScene.updateCamera(true);
} else if (viewParam && Object.hasOwn(districts, viewParam)) {
  browse(districts[viewParam]);
  worldScene.updateCamera(true);
}
requestAnimationFrame(frame);

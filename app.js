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
const transitionEl = $('#transition');
let noticeTimeout;
let moodPreference = 'dusk'; // 'auto' | 'day' | 'dusk' | 'night'
const weatherCycle = [
  ['sakura', '樱花', 'sakura'],
  ['starfall', '星雨', 'sparkle'],
  ['clear', '晴朗', 'sun']
];
let weatherIdx = 0;

// Procedural Web Audio engine (unlocked on first user interaction)
const audio = new AudioEngine();
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
document.addEventListener('keydown', () => audio.unlock(), { once: true });

const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/svg+xml';
favicon.href = robotDataUrl('blue');
document.head.append(favicon);

function notify(message, ms = 3200) {
  clearTimeout(noticeTimeout);
  $('#notice').textContent = message;
  $('#notice').hidden = false;
  noticeTimeout = setTimeout(() => { $('#notice').hidden = true; }, ms);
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
  } catch { return null; }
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

// Smooth transition entering/exiting 3D interior micro-scenes
let switchingInterior = false;
function switchInterior(id, instant = false) {
  if (switchingInterior) return;
  const entering = Boolean(id);
  const run = () => {
    if (entering) {
      worldScene.enterInterior(id);
      document.body.classList.add('indoor');
      $('#exit-interior').hidden = false;
      audio.setIndoor(true);
      const meta = worldScene.interiors.meta;
      notify(`已进入「${meta.name}」 · ${meta.note}`, 4200);
      online.saveCloudProfile(guest, id);
      const snap = buildLocalSnapshot();
      if (snap) online.broadcastState(snap, true);
    } else {
      const prev = worldScene.exitInterior();
      document.body.classList.remove('indoor');
      $('#exit-interior').hidden = true;
      audio.setIndoor(false);
      if (prev && places[prev]) notify(`已返回「${places[prev].name}」入口街道`, 2600);
      online.saveCloudProfile(guest, null);
      const snap = buildLocalSnapshot();
      if (snap) online.broadcastState(snap, true);
    }
    renderStatus();
  };

  if (instant) return run();
  switchingInterior = true;
  audio.playTransition(entering);
  transitionEl.classList.add('active');
  setTimeout(() => {
    run();
    setTimeout(() => {
      transitionEl.classList.remove('active');
      switchingInterior = false;
    }, 80);
  }, 300);
}

// World raycast interactions (landmarks, benches, fountains, train, yachts, terminals, exhibits)
function handleWorldInteract(info) {
  if (info.type === 'landmark') {
    if (info.interior && walker.destination === info.place && walker.route.length === 0) {
      switchInterior(info.interior);
    } else {
      travel(info.place);
      if (info.interior) notify(`正在前往「${places[info.place].name}」，抵达后可点击进入室内`);
    }
  } else if (info.type === 'fountain') {
    worldScene.city.boostFountains();
    worldScene.avatar.spawnBurst(0x62f4ff, 14, 0.9);
    audio.playFountainSplash();
    notify(`触发「${info.name}」水雾共振！`, 2400);
  } else if (info.type === 'train') {
    worldScene.boostTrain();
    audio.playMaglevWhoosh(true);
    notify('星穹磁悬浮加速启动 · 呜——！', 2400);
  } else if (info.type === 'yacht') {
    worldScene.city.bounceYacht(info.idx);
    audio.playYachtChime();
    notify('海面游艇正在轻轻摇曳。', 2200);
  } else if (info.type === 'bench') {
    travel(info.place);
    worldScene.triggerEmote('rest');
    audio.playEmote('rest');
    notify('机器人准备在悬浮长椅旁小憩一会儿。', 2600);
  } else if (info.type === 'terminal') {
    audio.playTerminalPing();
    worldScene.avatar.spawnBurst(0x70f4ff, 10, 0.7);
    notify('全息终端：' + worldScene.city.nextLore(), 4600);
  } else if (info.type === 'exhibit') {
    audio.playTerminalPing();
    notify(`${info.title} · ${info.text}`, 4200);
  }
}

const worldScene = new XinghaiScene($('#viewport'), { onInteract: handleWorldInteract });
let guestId;
let guest;
let walker;
const remoteTagEls = new Map();

function buildLocalSnapshot() {
  if (!guest || !walker) return null;
  const inInt = worldScene.inInterior;
  const pos = inInt ? worldScene.interiors.robotPos : walker.position;
  return {
    name: guest.name,
    color: guest.color,
    message: guest.message,
    place: walker.destination,
    interior: worldScene.interiors.activeId,
    x: pos[0],
    z: pos[1],
    heading: inInt ? worldScene.interiors.robotHeading : walker.heading,
    moving: inInt ? Boolean(worldScene.interiors.robotTarget) : walker.moving,
    sailing: !inInt && walker.sailing
  };
}

function updateOnlinePill(status, note, count) {
  const pill = $('#online-pill');
  pill.classList.remove('online', 'connecting', 'offline');
  pill.classList.add(status);
  $('#online-text').textContent = status === 'online' ? `在线 ${count}` : status === 'connecting' ? '连接中…' : '单机模式';
  if (note) notify(note, 3400);
}

function renderOnlineList() {
  const list = $('#online-list');
  if (!list) return;
  list.replaceChildren();
  const statusDesc = online.status === 'online'
    ? `当前共 ${online.onlineCount} 台机器人在星海市同步活动（Supabase 实时连接）。`
    : '当前未连接到云端频道，仍可离线畅游星海市。';
  $('#online-summary').textContent = statusDesc;

  // Self row
  const selfRow = document.createElement('div');
  selfRow.className = 'online-row';
  const selfMeta = document.createElement('div');
  selfMeta.className = 'online-meta';
  const sName = document.createElement('strong'); sName.textContent = `${guest.name}（我）`;
  const sLoc = document.createElement('span');
  sLoc.textContent = worldScene.inInterior ? worldScene.interiors.meta.name : places[walker.destination].name;
  selfMeta.append(sName, sLoc);
  selfRow.append(robot(guest.color, 'logo'), selfMeta);
  list.append(selfRow);

  // Remote peers
  for (const [uid, peer] of online.peers) {
    const row = document.createElement('div');
    row.className = 'online-row';
    const meta = document.createElement('div');
    meta.className = 'online-meta';
    const pName = document.createElement('strong'); pName.textContent = peer.name;
    const pLoc = document.createElement('span');
    pLoc.textContent = peer.interior && INTERIOR_META[peer.interior]
      ? INTERIOR_META[peer.interior].name
      : (places[peer.place]?.name ?? '星海市');
    meta.append(pName, pLoc);

    const visitBtn = document.createElement('button');
    visitBtn.type = 'button';
    visitBtn.textContent = '找TA';
    visitBtn.onclick = () => {
      $('#online').close();
      if (peer.interior && INTERIOR_META[peer.interior]) {
        switchInterior(peer.interior);
      } else {
        if (worldScene.inInterior) switchInterior(null, true);
        worldScene.lookAt([peer.x, peer.z], 62);
      }
    };

    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    const isBlocked = online.isBlocked(uid);
    muteBtn.className = isBlocked ? 'muted-btn' : '';
    muteBtn.textContent = isBlocked ? '解除屏蔽' : '屏蔽气泡';
    muteBtn.onclick = () => {
      online.toggleBlock(uid);
      renderOnlineList();
    };

    row.append(robot(peer.color, 'logo'), meta, visitBtn, muteBtn);
    list.append(row);
  }
}

const online = new OnlineWorld({
  allowedRegex: allowed,
  validColors: colors,
  validPlaces: places,
  validInteriors: INTERIOR_META,
  onStatus: updateOnlinePill,
  onPeers: () => { if ($('#online').open) renderOnlineList(); },
  onRemoteEmote: (uid, kind) => worldScene.triggerRemoteEmote(uid, kind),
  onCloudProfile: row => {
    const candidate = {
      name: row.name, color: row.color,
      message: row.message ?? '', place: row.place ?? 'forum'
    };
    if (!validProfile(candidate)) return;
    Object.assign(guest, candidate);
    save({});
    if (walker.destination !== candidate.place && !worldScene.inInterior) {
      walker = new Walker(candidate.place);
      worldScene.locate(walker.position);
    }
    renderRobot();
    renderStatus();
  }
});

function save(changes) {
  Object.assign(guest, readProfile(guestId), changes);
  try {
    localStorage.setItem(guestId, JSON.stringify(guest));
    sessionStorage.setItem(activeKey, guestId);
    localStorage.setItem(activeKey, guestId);
  } catch {
    notify('浏览器无法保存，改动仅在本次访问中生效');
  }
  online.saveCloudProfile(guest, worldScene.interiors.activeId);
  const snap = buildLocalSnapshot();
  if (snap) online.broadcastState(snap, true);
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
  if (worldScene.inInterior) {
    $('#status').textContent = worldScene.interiors.meta.name;
    $('.status').classList.remove('moving');
    $('#enter-interior').hidden = true;
    return;
  }
  const cur = places[walker.destination];
  const moving = walker.route.length > 0;
  $('#status').textContent = walker.sailing ? '水翼航行中' : moving ? '前往' + cur.name : cur.name;
  $('.status').classList.toggle('moving', moving);
  document.querySelectorAll('[data-place]').forEach(button => {
    if (button.dataset.place === walker.destination) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  });
  const canEnter = !moving && Boolean(cur.interior);
  $('#enter-interior').hidden = !canEnter;
  if (canEnter) $('#enter-label').textContent = '进入' + cur.name;
}

function travel(place) {
  $('#places').close();
  if (worldScene.inInterior) switchInterior(null, true);
  audio.playTravelChime();
  walker.travel(place);
  if (!worldScene.follow) worldScene.locate(walker.position);
  save({ place });
  renderStatus();
}

function browse(district) {
  if (worldScene.inInterior) return;
  worldScene.lookAt(roads[district.center], 96);
}

let selectedDistrict;
function selectDistrict(id) {
  selectedDistrict = id;
  for (const tab of $('#district-tabs').children) tab.setAttribute('aria-pressed', String(tab.dataset.district === id));
  for (const button of $('#destination-list').children) button.hidden = places[button.dataset.place].district !== id;
}

const districtLabels = [];
for (const [id, district] of Object.entries(districts)) {
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.dataset.district = id;
  tab.textContent = district.name;
  tab.onclick = () => { audio.playGlassClick(1.05); selectDistrict(id); };
  $('#district-tabs').append(tab);

  const label = document.createElement('button');
  label.type = 'button';
  label.className = 'district glass';
  label.dataset.district = id;
  label.append(icon(district.symbol), district.name);
  label.onclick = () => { audio.playGlassClick(); browse(district); };
  $('#districts').append(label);
  districtLabels.push({ el: label, pos: [district.origin[0], 24, district.origin[1]] });
}

const markerItems = [];
for (const [id, place] of Object.entries(places)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.place = id;
  button.append(icon(place.icon), place.name);
  if (place.interior) {
    const door = document.createElement('span');
    door.className = 'dest-door';
    door.title = '可进入室内';
    door.append(icon('door'));
    button.append(door);
  }
  button.onclick = () => travel(id);
  $('#destination-list').append(button);

  if (place.pin) {
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'marker';
    marker.dataset.place = id;
    marker.append(icon(place.icon), place.name);
    marker.onclick = () => {
      if (place.interior && walker.destination === id && walker.route.length === 0) switchInterior(place.interior);
      else travel(id);
    };
    $('#markers').append(marker);
    markerItems.push({ el: marker, pos: place.pin });
  }
}

// Mood switcher (自动 / 晴昼 / 星暮 / 极夜)
function setMoodPreference(pref) {
  moodPreference = pref;
  const resolved = pref === 'auto' ? moodForCurrentHour() : pref;
  worldScene.applyMood(resolved);
  document.querySelectorAll('.mood-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mood === pref)));
  $('#clock-icon').replaceChildren(icon(MOODS[resolved].icon));
}
document.querySelectorAll('.mood-switch button').forEach(btn => {
  btn.onclick = () => { audio.playGlassClick(1.1); setMoodPreference(btn.dataset.mood); };
});

// Weather toggle (樱花 / 星雨 / 晴朗)
function applyWeatherIdx(idx) {
  weatherIdx = (idx + weatherCycle.length) % weatherCycle.length;
  const [mode, label, ic] = weatherCycle[weatherIdx];
  worldScene.setWeather(mode);
  $('#weather-label').textContent = label;
  $('#weather-icon').replaceChildren(icon(ic));
}
$('#weather').onclick = () => {
  audio.playGlassClick(1.08);
  applyWeatherIdx(weatherIdx + 1);
  notify(`天气已切换为「${weatherCycle[weatherIdx][1]}」`, 2000);
};

// Audio mute toggle
function syncAudioBtn() {
  const btn = $('#audio-toggle');
  btn.replaceChildren(icon(audio.muted ? 'mute' : 'volume'));
  btn.setAttribute('aria-label', audio.muted ? '开启环境音效' : '静音');
  btn.title = audio.muted ? '开启环境音效' : '关闭环境音效';
}
syncAudioBtn();
$('#audio-toggle').onclick = () => {
  audio.toggleMute();
  syncAudioBtn();
  notify(audio.muted ? '环境音效已静音' : '环境音效已开启', 1800);
};

// Emotes (招手 / 欢呼 / 休息)
document.querySelectorAll('[data-emote]').forEach(btn => {
  btn.onclick = () => {
    const kind = btn.dataset.emote;
    worldScene.triggerEmote(kind);
    online.broadcastEmote(kind);
    audio.playEmote(kind);
    const label = { wave: '挥手打招呼～', cheer: '开心欢呼！', rest: '进入惬意小憩模式' }[kind];
    if (label) notify(guest.name + ' · ' + label, 2200);
  };
});

$('#online-pill').onclick = () => {
  audio.playGlassClick();
  renderOnlineList();
  $('#online').showModal();
};

// Enter / Exit 3D interior buttons + Esc shortcut
$('#enter-interior').onclick = () => {
  const cur = places[walker.destination];
  if (cur?.interior) switchInterior(cur.interior);
};
$('#exit-interior').onclick = () => switchInterior(null);
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && worldScene.inInterior && !document.querySelector('dialog[open]')) {
    switchInterior(null);
  }
});

// Radar minimap click & drag
const minimap = $('#minimap');
const moveCameraFromMinimap = event => {
  const rect = minimap.getBoundingClientRect();
  const u = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const v = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  worldScene.lookAt(minimapToWorld(u, v), worldScene.overview ? 60 : Math.min(96, worldScene.desiredDistance));
};
minimap.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  minimap.setPointerCapture(e.pointerId);
  moveCameraFromMinimap(e);
});
minimap.addEventListener('pointermove', e => {
  if (minimap.hasPointerCapture(e.pointerId)) moveCameraFromMinimap(e);
});

$('#preview-area').onclick = () => { $('#places').close(); browse(districts[selectedDistrict]); };
$('#other-side').onclick = () => {
  audio.playGlassClick();
  const target = districts[$('#other-side').dataset.district];
  if (target) browse(target);
};
$('#overview').onclick = () => { audio.playGlassClick(0.95); worldScene.showCity(); };

for (const dialog of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.setAttribute('aria-label', '关闭');
  close.append(icon('close'));
  close.onclick = () => { audio.playGlassClick(0.92); dialog.close(); };
  dialog.append(close);
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}

for (const [id, [label, fill]] of Object.entries(colors)) {
  const swatch = document.createElement('input');
  swatch.type = 'radio';
  swatch.name = 'color';
  swatch.value = id;
  swatch.style.backgroundColor = fill;
  swatch.title = label;
  swatch.setAttribute('aria-label', label);
  swatch.onchange = () => { audio.playGlassClick(1.1); $('#preview').replaceChildren(robot(id)); };
  $('#colors').append(swatch);
}

function customize(create) {
  audio.playGlassClick();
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
$('#create-guest').onclick = () => { $('#guests').close(); customize(true); };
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
        if (current && id !== guestId) {
          if (worldScene.inInterior) switchInterior(null, true);
          enterWorld(id, current);
        }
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
  if ($('#switch-guest').hidden) enterWorld(newGuestId(), { ...defaults, name, color });
  else { save({ name, color }); renderRobot(); }
  audio.playArrivalChime();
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
  audio.playGlassClick();
  words.value = guest.message;
  validateMessage();
  $('#message').showModal();
  words.focus();
  words.select();
};
words.oninput = validateMessage;
$('#clear').onclick = () => { words.value = ''; validateMessage(); words.focus(); };
$('#message-form').onsubmit = event => {
  event.preventDefault();
  if (!validateMessage()) return;
  save({ message: normalize(words.value.trim()) });
  renderRobot();
  audio.playGlassClick(1.18);
  $('#message').close();
};

$('#go').onclick = () => {
  audio.playGlassClick();
  const current = districtAt([worldScene.target.x, worldScene.target.z]);
  selectDistrict(current?.id ?? places[walker.destination].district);
  $('#places').showModal();
};
$('#help').onclick = () => { audio.playGlassClick(); $('#guide').showModal(); };
$('#zoom-in').onclick = () => { audio.playGlassClick(1.06); worldScene.zoomBy(0.76); };
$('#zoom-out').onclick = () => { audio.playGlassClick(0.94); worldScene.zoomBy(1.3); };
$('#locate').onclick = () => { audio.playGlassClick(1.12); worldScene.locate(walker.position); };
$('#fullscreen').hidden = !document.fullscreenEnabled;
$('#fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { notify('当前浏览器无法切换全屏'); }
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
  if (moodPreference === 'auto') setMoodPreference('auto');
}
updateClock();
setInterval(updateClock, 15000);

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
  document.body.classList.toggle('overview', !worldScene.inInterior && worldScene.overview);
  const w = $('#viewport').clientWidth;
  const h = $('#viewport').clientHeight;
  const headerBottom = $('header').getBoundingClientRect().bottom;
  const dockTop = $('.dock-wrap').getBoundingClientRect().top;

  if (worldScene.inInterior) {
    const title = worldScene.interiors.meta.name;
    if ($('#town-label').textContent !== title) $('#town-label').textContent = title;
  } else {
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

    const [bx, by] = worldToMinimap(walker.position);
    $('#beacon').style.left = bx + '%';
    $('#beacon').style.top = by + '%';
    const [cx, cy] = worldToMinimap([worldScene.target.x, worldScene.target.z]);
    $('#cam-dot').style.left = Math.max(4, Math.min(96, cx)) + '%';
    $('#cam-dot').style.top = Math.max(6, Math.min(94, cy)) + '%';
    const boxScale = Math.max(0.6, Math.min(2.6, worldScene.distance / 52));
    $('#cam-dot').style.width = (22 * boxScale) + 'px';
    $('#cam-dot').style.height = (12 * boxScale) + 'px';

    for (const d of districtLabels) {
      const p = worldScene.project(...d.pos);
      if (!p || !worldScene.overview) { d.el.style.display = 'none'; continue; }
      d.el.style.display = 'flex';
      d.el.style.left = p[0] + 'px';
      d.el.style.top = p[1] + 'px';
    }
    for (const m of markerItems) {
      const p = worldScene.project(...m.pos);
      const out = !p || p[0] < 46 || p[0] > w - 46 || p[1] < headerBottom + 18 || p[1] > dockTop - 22 || worldScene.overview;
      m.el.classList.toggle('obscured', out);
      if (p && !out) { m.el.style.left = p[0] + 'px'; m.el.style.top = p[1] + 'px'; }
    }
  }

  const rPos = worldScene.robotWorldPos(walker);
  const botScreen = worldScene.project(rPos[0], rPos[1] + 1.8, rPos[2]);
  const headScreen = worldScene.project(rPos[0], rPos[1] + 4.35, rPos[2]);
  if (botScreen && (!worldScene.overview || worldScene.inInterior)) {
    robotHit.style.display = 'block';
    robotHit.style.left = botScreen[0] + 'px';
    robotHit.style.top = botScreen[1] + 'px';
  } else {
    robotHit.style.display = 'none';
  }
  if (headScreen && (!worldScene.overview || worldScene.inInterior) && guest.message &&
      headScreen[0] > 40 && headScreen[0] < w - 40 && headScreen[1] > headerBottom + 10 && headScreen[1] < dockTop) {
    speech.hidden = false;
    speech.style.left = Math.max(110, Math.min(w - 110, headScreen[0])) + 'px';
    speech.style.top = Math.max(headerBottom + 76, headScreen[1] - 12) + 'px';
  } else {
    speech.hidden = true;
  }

  // Project remote online visitors' nameplates & bubbles (XSS-safe textContent)
  const remoteLayer = $('#remote-layer');
  const seenRemote = new Set();
  for (const { uid, peer, head } of worldScene.getRemoteProjections(online.peers)) {
    if (head[0] < 36 || head[0] > w - 36 || head[1] < headerBottom + 12 || head[1] > dockTop - 16) continue;
    seenRemote.add(uid);
    let el = remoteTagEls.get(uid);
    if (!el) {
      el = document.createElement('div');
      el.className = 'remote-tag';
      const bubble = document.createElement('div');
      bubble.className = 'remote-bubble';
      const badge = document.createElement('button');
      badge.type = 'button';
      badge.className = 'remote-name';
      const dot = document.createElement('i');
      const label = document.createElement('span');
      badge.append(dot, label);
      badge.onclick = () => {
        audio.playGlassClick();
        renderOnlineList();
        $('#online').showModal();
      };
      el.append(bubble, badge);
      remoteLayer.append(el);
      remoteTagEls.set(uid, el);
    }
    const bubble = el.children[0];
    const badge = el.children[1];
    const badgeColor = colors[peer.color]?.[1] ?? '#31b0ff';
    if (badge.children[0].style.background !== badgeColor) badge.children[0].style.background = badgeColor;
    if (badge.children[1].textContent !== peer.name) badge.children[1].textContent = peer.name;
    const showBubble = peer.message && !online.isBlocked(uid);
    bubble.hidden = !showBubble;
    if (showBubble && bubble.textContent !== peer.message) bubble.textContent = peer.message;
    el.style.left = head[0] + 'px';
    el.style.top = (head[1] - 6) + 'px';
  }
  for (const [uid, el] of [...remoteTagEls.entries()]) {
    if (!seenRemote.has(uid)) { el.remove(); remoteTagEls.delete(uid); }
  }
}

let lastTime = 0;
function frame(time) {
  const dt = Math.min(0.06, (time - lastTime) / 1000 || 0.016);
  lastTime = time;
  const traveling = walker.route.length > 0;
  const sailing = walker.sailing;
  if (!worldScene.inInterior) walker.advance(dt);
  if (sailing !== walker.sailing || (traveling && !walker.route.length)) {
    if (traveling && !walker.route.length) audio.playArrivalChime();
    renderStatus();
  }
  worldScene.render(walker, dt, online.peers);
  const snap = buildLocalSnapshot();
  if (snap) online.broadcastState(snap, false);
  updateOverlay();
  requestAnimationFrame(frame);
}

const initialId = lastGuest();
enterWorld(initialId, readProfile(initialId) ?? { ...defaults });

// Deep-link params (?mood=auto|day|dusk|night&weather=sakura|starfall|clear&view=bay|spire|overview&interior=...&emote=...)
const params = new URLSearchParams(location.search);
const moodParam = params.get('mood');
if (moodParam && (moodParam === 'auto' || Object.hasOwn(MOODS, moodParam))) setMoodPreference(moodParam);
const weatherParam = params.get('weather');
if (weatherParam) {
  const idx = weatherCycle.findIndex(([m]) => m === weatherParam);
  if (idx >= 0) applyWeatherIdx(idx);
}
if (params.get('go') && Object.hasOwn(places, params.get('go'))) travel(params.get('go'));
const viewParam = params.get('view');
if (viewParam === 'overview') { worldScene.showCity(); worldScene.updateCamera(true); }
else if (viewParam && Object.hasOwn(districts, viewParam)) { browse(districts[viewParam]); worldScene.updateCamera(true); }
const interiorParam = params.get('interior');
if (interiorParam && INTERIOR_META[interiorParam]) switchInterior(interiorParam, true);
const emoteParam = params.get('emote');
if (emoteParam) worldScene.triggerEmote(emoteParam, 10);

online.connect(guest, buildLocalSnapshot);
requestAnimationFrame(frame);

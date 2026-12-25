'use strict';

const $ = selector => document.querySelector(selector);
const guestPrefix = 'merobot.guest.';
const activeKey = 'merobot.active';
const defaults = { name: '小蓝', color: 'blue', message: '', place: 'forum' };
const allowed = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〆〇A-Za-zÁÉÍÓÚÜÑáéíóúüñА-Яа-яЁё\u3000 .,!?¿¡;:'"()\-，。！？、；：“”‘’「」『』（）《》…—·・～〜]*$/u;
const normalize = value => value.normalize('NFC');
const count = value => Array.from(normalize(value)).length;

const speech = $('#speech');
const robotHit = $('#robot-hit');
const words = $('#words');
const nickname = $('#nickname');
const transitionEl = $('#transition');
let noticeTimeout;
let moodPreference = 'day'; // 'auto' | 'day' | 'dusk' | 'night'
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

// Smooth transition entering/exiting 2D illustrated interior scenes
let switchingInterior = false;
let roomRequest = 0;
let returnToStreet = false;
async function switchInterior(id, instant = false) {
  if (switchingInterior && !instant) return;
  const entering = Boolean(id);
  const request = ++roomRequest;
  let roomImg = null;
  if (entering) {
    try {
      roomImg = await worldScene.interiors.prepare(id);
      if (request !== roomRequest) return;
    } catch {
      notify('室内手绘场景暂时无法加载，请检查网络或刷新重试。');
      return;
    }
  }
  const run = () => {
    if (request !== roomRequest) return;
    if (entering) {
      returnToStreet = id === 'forum' && worldScene.onStreet;
      worldScene.enterInterior(id, roomImg);
      document.body.classList.add('indoor');
      document.body.classList.remove('street');
      $('#exit-interior').hidden = false;
      $('#exit-label').textContent = returnToStreet ? '返回大道' : '返回地图';
      $('#tavern-bar').hidden = id !== 'nexus';
      audio.setIndoor(true, id === 'forum' ? 'bakery' : id);
      const meta = worldScene.interiors.meta;
      notify(`已进入「${meta.name}」 · ${meta.note}`, 4200);
      if (id === 'nexus') {
        online.fetchTavernNotes(22).then(d => {
          if (worldScene.interiors.activeId === 'nexus' && Array.isArray(d?.notes)) {
            worldScene.interiors.setTavernWisps(d.notes);
          }
        }).catch(() => {});
      }
      online.saveCloudProfile(guest, id, life.snapshot(), true);
      const snap = buildLocalSnapshot();
      if (snap) online.broadcastState(snap, true);
    } else {
      const prev = worldScene.exitInterior();
      document.body.classList.remove('indoor');
      $('#exit-interior').hidden = true;
      $('#tavern-bar').hidden = true;
      audio.setIndoor(false, 'default');
      if (returnToStreet && !instant) {
        worldScene.enterStreet();
        $('#exit-interior').hidden = false;
        $('#exit-label').textContent = '返回地图';
        audio.setIndoor(false, 'forum');
      }
      returnToStreet = false;
      if (prev && places[prev]) notify(`已返回「${places[prev].name}」入口街道`, 2600);
      online.saveCloudProfile(guest, null, life.snapshot(), true);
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

function switchStreet(enter, instant = false) {
  if (switchingInterior) return;
  roomRequest++;
  const run = () => {
    if (enter) {
      if (worldScene.inInterior) switchInterior(null, true);
      worldScene.enterStreet();
      $('#exit-interior').hidden = false;
      $('#exit-label').textContent = '返回地图';
      audio.setIndoor(false, 'forum');
      notify('已进入「维港中心大道」 · 点面包屋进店，或沿石板路漫步', 3000);
    } else {
      worldScene.exitStreet();
      $('#exit-interior').hidden = true;
      audio.setIndoor(false, 'default');
      notify('已返回星海维港世界地图', 2200);
    }
    renderStatus();
  };
  if (instant) return run();
  switchingInterior = true;
  audio.playTransition(enter);
  transitionEl.classList.add('active');
  setTimeout(() => {
    run();
    setTimeout(() => {
      transitionEl.classList.remove('active');
      switchingInterior = false;
    }, 80);
  }, 260);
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
    const got = life.earn(5, `在「${info.name}」触发水雾共振`, 'fountain', 20000);
    if (got) { syncLifeHUD(); save({}); }
    notify(`触发「${info.name}」水雾共振！` + (got ? ' +5 星币' : ''), 2400);
  } else if (info.type === 'train') {
    worldScene.boostTrain();
    audio.playMaglevWhoosh(true);
    const got = life.earn(5, '为星穹磁悬浮加速鸣笛', 'train', 20000);
    if (got) { syncLifeHUD(); save({}); }
    notify('星穹磁悬浮加速启动 · 呜——！' + (got ? ' +5 星币' : ''), 2400);
  } else if (info.type === 'yacht') {
    worldScene.city.bounceYacht(info.idx);
    audio.playYachtChime();
    notify('海面游艇正在轻轻摇曳。', 2200);
  } else if (info.type === 'bench') {
    if (worldScene.onStreet) {
      walker.strollTarget = [roads.forum[0]+28, roads.forum[1]+4];
      walker.rest = 0;
    } else travel(info.place);
    worldScene.triggerEmote('rest');
    audio.playEmote('rest');
    notify('去树下的长椅旁歇一会儿。', 2600);
  } else if (info.type === 'terminal') {
    audio.playTerminalPing();
    worldScene.avatar.spawnBurst(0x70f4ff, 10, 0.7);
    const got = life.earn(4, '查阅星海全息终端情报', 'terminal', 20000);
    if (got) { syncLifeHUD(); save({}); }
    notify('全息终端：' + worldScene.city.nextLore(), 4600);
  } else if (info.type === 'exhibit') {
    audio.playTerminalPing();
    const got = life.earn(6, `互动展品「${info.title}」`, 'exhibit:' + info.title, 25000);
    if (got) { syncLifeHUD(); save({}); }
    notify(`${info.title} · ${info.text}` + (got ? ' (+6 星币)' : ''), 4200);
  }
}

const worldScene = new XinghaiScene($('#viewport'), { onInteract: handleWorldInteract,
  onStroll(point) {
    walker.strollTarget = point;
    walker.rest = 0;
  }
});
const life = new LifeSystem();
worldScene.setCosmetics(life.cosmetics);
let guestId;
let guest;
let walker;
const remoteTagEls = new Map();

function syncLifeHUD() {
  $('#coin-count').textContent = String(life.coins);
  $('#shop-balance').textContent = `当前星币：✦ ${life.coins}`;
  $('#auto-life-toggle').checked = life.autoLife;
  worldScene.setCosmetics(life.cosmetics);
  worldScene.setStatusAura(life.activeStatus);
  const pill = $('#focus-btn');
  pill.classList.remove('aura-focus', 'aura-coffee', 'aura-dnd', 'aura-rest');
  if (life.activeStatus) pill.classList.add('aura-' + life.activeStatus);
  document.querySelectorAll('#aura-list button').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.aura === life.activeStatus))
  );
}

function buildLocalSnapshot() {
  if (!guest || !walker) return null;
  const inInt = worldScene.inInterior;
  const pos = inInt ? worldScene.interiors.robotPos : walker.position;
  // Skip random ambient strolling in broadcasts — only sync intentional travel destinations!
  const destPt = inInt
    ? (worldScene.interiors.robotTarget || pos)
    : (walker.route.length ? roads[walker.destination] : roads[walker.at] || pos);
  return {
    name: guest.name,
    color: guest.color,
    message: guest.message,
    place: walker.destination,
    interior: worldScene.interiors.activeId,
    x: pos[0],
    y: inInt ? 0.04 : (walker.sailing ? 0.08 : walker.elevation + 1.05),
    z: pos[1],
    tx: destPt[0],
    tz: destPt[1],
    heading: inInt ? worldScene.interiors.robotHeading : walker.heading,
    moving: inInt ? Boolean(worldScene.interiors.robotTarget) : walker.route.length > 0,
    sailing: !inInt && walker.sailing,
    flying: !inInt && walker.flying,
    cosmetics: [...life.cosmetics],
    active_status: life.activeStatus
  };
}

function updateOnlinePill(status, note, count) {
  const pill = $('#online-pill');
  pill.classList.remove('online', 'connecting', 'offline', 'idle');
  pill.classList.add(status);
  $('#online-text').textContent = status === 'online'
    ? `在线 ${count}`
    : status === 'connecting'
      ? '连接中…'
      : status === 'idle'
        ? '休眠省流'
        : '单机模式';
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

    const dmBtn = document.createElement('button');
    dmBtn.type = 'button';
    const hasUnread = online.dmUnread.has(uid);
    dmBtn.className = 'dm-btn' + (hasUnread ? ' unread' : '');
    dmBtn.textContent = hasUnread ? '私聊 · 新' : '私聊';
    dmBtn.onclick = () => {
      $('#online').close();
      openDmDialog(uid, peer.name);
    };

    const giftBtn = document.createElement('button');
    giftBtn.type = 'button';
    giftBtn.textContent = '送星光';
    giftBtn.onclick = () => {
      online.broadcastReaction(uid, guest.name, 'sparkle');
      audio.playGiftPing();
      notify(`已向「${peer.name}」送出一颗星光`, 2000);
    };

    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    const isBlocked = online.isBlocked(uid);
    muteBtn.className = isBlocked ? 'muted-btn' : '';
    muteBtn.textContent = isBlocked ? '解除屏蔽' : '屏蔽气泡';
    muteBtn.onclick = () => {
      const nowBlocked = online.toggleBlock(uid);
      if (nowBlocked) { online.dmUnread.delete(uid); syncDmBadge(); }
      renderOnlineList();
    };

    row.append(robot(peer.color, 'logo'), meta, visitBtn, dmBtn, giftBtn, muteBtn);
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
  onReaction: (fromName, kind) => {
    worldScene.triggerEmote('cheer');
    worldScene.avatar.spawnBurst(kind === 'coffee' ? 0xffb85c : 0xffe084, 18, 1.0);
    audio.playGiftPing();
    notify(`收到来自「${fromName}」的星光回应！`, 3400);
  },
  onDmInvite: (fromUid, fromName) => {
    syncDmBadge();
    audio.playGiftPing();
    notify(`收到来自「${fromName}」的私聊邀请 · 点左上角在线人数查看`, 4500);
    if ($('#online').open) renderOnlineList();
  },
  onDmMessage: (peerUid) => {
    if (activeDmUid === peerUid && $('#dm').open) renderDmHistory(peerUid);
    else { online.dmUnread.add(peerUid); syncDmBadge(); audio.playGlassClick(1.16); }
  },
  onPublicMessage: entry => {
    pubChatHistory.push(entry);
    if (pubChatHistory.length > 60) pubChatHistory.shift();
    renderPublicChat();
  },
  onCloudProfile: row => {
    const candidate = {
      name: row.name, color: row.color,
      message: row.message ?? '', place: row.place ?? 'forum'
    };
    if (!validProfile(candidate)) return;
    life.mergeCloud(row);
    syncLifeHUD();
    Object.assign(guest, candidate);
    save({});
    if (walker.destination !== candidate.place && !worldScene.inInterior) {
      walker = new Walker(candidate.place);
      worldScene.locate(walker.position, walker.elevation);
    }
    renderRobot();
    renderStatus();
  }
});

function save(changes, forceBroadcast = true) {
  Object.assign(guest, readProfile(guestId), changes);
  try {
    localStorage.setItem(guestId, JSON.stringify(guest));
    sessionStorage.setItem(activeKey, guestId);
    localStorage.setItem(activeKey, guestId);
  } catch {
    notify('浏览器无法保存，改动仅在本次访问中生效');
  }
  online.saveCloudProfile(guest, worldScene.interiors.activeId, life.snapshot());
  const snap = buildLocalSnapshot();
  if (snap) online.broadcastState(snap, forceBroadcast);
}

function enterWorld(id, profile) {
  guestId = id;
  guest = profile;
  walker = new Walker(guest.place);
  save({});
  renderRobot();
  renderStatus();
  worldScene.locate(walker.position, walker.elevation);
}

function renderRobot() {
  worldScene.setRobotColor(guest.color);
  $('.portrait').replaceChildren(robot(guest.color, 'logo'));
  $('.portrait').style.background = colors[guest.color][3];
  $('#name').textContent = guest.name;
  $('#player-tag').textContent = guest.name;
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
  $('#status').textContent = walker.flying ? '升空跃迁中' : walker.sailing ? '水翼航行中' : moving ? '前往' + cur.name : cur.name;
  $('.status').classList.toggle('moving', moving);
  document.querySelectorAll('[data-place]').forEach(button => {
    if (button.dataset.place === walker.destination) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  });
  const canEnter = !moving && Boolean(cur.interior || cur.streetScene);
  $('#enter-interior').hidden = !canEnter;
  if (canEnter) $('#enter-label').textContent = worldScene.onStreet ? '进入街头面包屋' : '进入' + cur.name;
}

function travel(place, fromAuto = false) {
  roomRequest++;
  $('#places').close();
  if (worldScene.inInterior) switchInterior(null, true);
  if (worldScene.onStreet && place !== 'forum') switchStreet(false, true);
  if (!fromAuto && life.autoLife) {
    life.autoLife = false;
    syncLifeHUD();
    notify('已由你手动接管行程（自主日程已暂停）', 2400);
  }
  audio.playTravelChime();
  walker.travel(place);
  if (!worldScene.follow || place === 'forum') worldScene.locate(walker.position, walker.elevation);
  save({ place }, false);
  renderStatus();
}

function browse(district) {
  if (worldScene.inInterior) return;
  worldScene.lookAt(district.origin, 132);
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

  const [x, z] = id === 'coast' ? px(91.0, 29.5) : district.origin;
  const label = document.createElement('button');
  label.type = 'button';
  label.className = 'district glass';
  label.dataset.district = id;
  label.append(icon(district.symbol), district.name);
  label.onclick = () => { audio.playGlassClick(); worldScene.lookAt([x, z], 132); };
  $('#districts').append(label);
  districtLabels.push({ el: label, pos: [x, 0, z] });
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
    const got = life.earn(2, `执行互动姿态「${{ wave: '招手', cheer: '欢呼', rest: '休息' }[kind]}」`, 'emote:' + kind, 15000);
    if (got) { syncLifeHUD(); save({}); }
    const label = { wave: '挥手打招呼～', cheer: '开心欢呼！', rest: '进入惬意小憩模式' }[kind];
    if (label) notify(guest.name + ' · ' + label + (got ? ' (+2 星币)' : ''), 2200);
  };
});

// V5.0 Life modal (Schedule / Shop / Diary) & quick social status presets
function renderLifeModal() {
  const nowSlot = currentScheduleSlot();
  const sList = $('#schedule-list');
  sList.replaceChildren();
  for (const slot of LIFE_SCHEDULE) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sched-row' + (slot === nowSlot ? ' now' : '');
    const left = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${String(slot.start).padStart(2, '0')}:00-${String(slot.end).padStart(2, '0')}:00 · ${slot.label}`;
    const sub = document.createElement('small');
    sub.textContent = `${slot.desc}（${places[slot.place]?.name ?? slot.place}）`;
    left.append(title, sub);
    const goTag = document.createElement('span');
    goTag.textContent = slot === nowSlot ? '当前' : '前往';
    btn.append(left, goTag);
    btn.onclick = () => { $('#life').close(); travel(slot.place); };
    sList.append(btn);
  }

  const shList = $('#shop-list');
  shList.replaceChildren();
  $('#shop-balance').textContent = `当前星币：✦ ${life.coins}`;
  for (const item of SHOP_ITEMS) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    const info = document.createElement('div');
    const n = document.createElement('strong'); n.textContent = item.name;
    const d = document.createElement('small'); d.textContent = item.desc;
    info.append(n, d);
    const b = document.createElement('button');
    b.type = 'button';
    const owned = life.cosmetics.has(item.id);
    b.className = owned ? 'owned' : '';
    b.textContent = owned ? '已解锁' : `✦ ${item.price}`;
    b.disabled = owned;
    b.onclick = () => {
      const res = life.buy(item.id);
      if (res.ok) {
        audio.playArrivalChime();
        worldScene.avatar.spawnBurst(0xffe084, 18, 1.0);
        syncLifeHUD();
        save({});
        renderLifeModal();
        notify(`成功解锁「${res.item.name}」！`, 2800);
      } else {
        notify(res.reason, 2200);
      }
    };
    row.append(info, b);
    shList.append(row);
  }

  const dList = $('#diary-list');
  dList.replaceChildren();
  const entries = life.diary.length ? life.diary : [{ time: '--:--', text: '还没有活动记录，去探索星海市或开启自主日程吧！' }];
  for (const item of entries) {
    const row = document.createElement('div');
    row.className = 'diary-row';
    const t = document.createElement('time'); t.textContent = item.time;
    const tx = document.createElement('span'); tx.textContent = item.text;
    row.append(t, tx);
    dList.append(row);
  }
}

document.querySelectorAll('[data-life-tab]').forEach(tab => {
  tab.onclick = () => {
    audio.playGlassClick(1.06);
    const which = tab.dataset.lifeTab;
    document.querySelectorAll('[data-life-tab]').forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    $('#life-schedule').hidden = which !== 'schedule';
    $('#life-shop').hidden = which !== 'shop';
    $('#life-diary').hidden = which !== 'diary';
  };
});

$('#life-btn').onclick = () => {
  audio.playGlassClick();
  syncLifeHUD();
  renderLifeModal();
  $('#life').showModal();
};
$('#auto-life-toggle').onchange = e => {
  life.autoLife = e.target.checked;
  life.saveLocal();
  save({});
  notify(life.autoLife ? '已开启自主生活托管，机器人将按日程漫游！' : '已关闭自主生活托管', 2600);
  if (life.autoLife) {
    const slot = currentScheduleSlot();
    if (walker.destination !== slot.place) travel(slot.place, true);
  }
};

// V6.5 Focus Pomodoro Timer & Status Aura selector
const BASE_TITLE = document.title;
const focusTimer = new FocusTimer({
  onTick: (text, running, mode) => {
    $('#focus-label').textContent = running ? text : (life.activeStatus ? STATUS_AURAS[life.activeStatus].short : text);
    $('#focus-clock').textContent = text;
    $('#focus-btn').classList.toggle('running', running);
    $('#focus-toggle').textContent = running ? '暂停' : '开始' + (mode.id === 'break5' ? '小憩' : '专注');
    document.title = running ? `(${text}) ${BASE_TITLE}` : BASE_TITLE;
  },
  onStateChange: (running, mode) => {
    $('#focus-mode-note').textContent = running
      ? `计时进行中 · 完成后自动奖励 +${mode.reward} 星币`
      : `开启后自动切换「${STATUS_AURAS[mode.aura].label}」光环并前往${places[mode.place].name}`;
  },
  onComplete: mode => {
    audio.playBellChime();
    worldScene.triggerEmote('cheer');
    life.earn(mode.reward, `完成「${mode.label}」`);
    if (mode.id !== 'break5') recordFocusSession(mode.minutes);
    if (mode.breakNext) {
      setStatusAura('coffee', false);
      travel('food', true);
      focusTimer.selectMode('break5');
      notify(`「${mode.label}」完成！+${mode.reward} 星币 · 已切换摸鱼光环，可打开「纪念卡」保存今日记录`, 5600);
    } else {
      setStatusAura('focus', false);
      focusTimer.selectMode('focus25');
      notify(`小憩结束！+${mode.reward} 星币 · 准备好开始下一轮专注了吗？`, 4200);
    }
    syncLifeHUD();
    save({});
  }
});

function setStatusAura(key, announce = true) {
  life.activeStatus = Object.hasOwn(STATUS_AURAS, key) ? key : '';
  life.saveLocal();
  syncLifeHUD();
  $('#focus-label').textContent = focusTimer.running
    ? focusTimer.format()
    : (life.activeStatus ? STATUS_AURAS[life.activeStatus].short : focusTimer.format());
  save({});
  if (announce) {
    const def = STATUS_AURAS[life.activeStatus];
    worldScene.avatar.spawnBurst(def.color ?? 0x70f4ff, 12, 0.8);
    audio.playGlassClick(1.12);
    notify(`状态光环已切换为「${def.label}」` + (def.color ? '（已同步给在线好友）' : ''), 2400);
  }
}

for (const mode of FOCUS_MODES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.mode = mode.id;
  b.textContent = mode.label;
  b.setAttribute('aria-pressed', String(mode.id === focusTimer.modeId));
  b.onclick = () => {
    audio.playGlassClick(1.06);
    focusTimer.selectMode(mode.id);
    document.querySelectorAll('#focus-modes button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  };
  $('#focus-modes').append(b);
}

for (const aura of Object.values(STATUS_AURAS)) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.aura = aura.id;
  const dot = document.createElement('i');
  if (aura.color) dot.style.background = '#' + aura.color.toString(16).padStart(6, '0');
  b.append(dot, aura.label);
  b.onclick = () => {
    setStatusAura(aura.id);
    if (aura.place) travel(aura.place, true);
  };
  $('#aura-list').append(b);
}

$('#focus-btn').onclick = () => {
  audio.playGlassClick();
  syncLifeHUD();
  $('#focus').showModal();
};
$('#focus-toggle').onclick = () => {
  audio.playGlassClick(1.12);
  if (focusTimer.running) {
    focusTimer.pause();
  } else {
    const mode = focusTimer.mode;
    setStatusAura(mode.aura, false);
    if (walker.destination !== mode.place) travel(mode.place, true);
    focusTimer.start();
    $('#focus').close();
    notify(`已开启「${mode.label}」· 切换「${STATUS_AURAS[mode.aura].label}」光环！`, 2800);
  }
};
$('#focus-reset').onclick = () => {
  audio.playGlassClick(0.95);
  focusTimer.stop(true);
};

// Daily ambient social status presets inside 说句话 modal
STATUS_PRESETS.forEach(text => {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.textContent = text;
  chip.onclick = () => {
    audio.playGlassClick(1.1);
    words.value = text;
    validateMessage();
  };
  $('#status-presets').append(chip);
});

// V7.0 Turing Tavern Whispers panel (shared by humans & AI agents via MCP / Edge Function!)
let tavernKind = 'whisper';
const KIND_LABELS = { whisper: '低语', observation: '观察', progress: '进度', christmas: '圣诞' };

async function loadTavernNotes() {
  const list = $('#tavern-list');
  list.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'muted';
  loading.textContent = '正在感应酒馆里的低语…';
  list.append(loading);
  try {
    const data = await online.fetchTavernNotes(30);
    list.replaceChildren();
    const notes = Array.isArray(data?.notes) ? data.notes : [];
    if (!notes.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = '酒馆安静得很，来留第一条痕迹吧。';
      list.append(empty);
      return;
    }
    for (const n of notes) {
      const card = document.createElement('div');
      card.className = 'tavern-note kind-' + (KIND_LABELS[n.kind] ? n.kind : 'whisper');
      const head = document.createElement('div');
      head.className = 'tavern-note-head';
      const dot = document.createElement('i');
      dot.style.background = colors[n.color]?.[1] ?? '#31b0ff';
      const alias = document.createElement('strong');
      alias.textContent = n.alias || '路人';
      const badge = document.createElement('span');
      badge.className = 'tavern-badge';
      badge.textContent = KIND_LABELS[n.kind] ?? '低语';
      const src = document.createElement('span');
      src.className = 'tavern-source';
      src.textContent = n.source === 'agent_mcp' ? '· 经由 MCP / API' : n.source === 'founder' ? '· 守夜人' : '';
      const tm = document.createElement('time');
      tm.textContent = n.created_at ? new Date(n.created_at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      head.append(dot, alias, badge, src, tm);
      const body = document.createElement('p');
      body.textContent = n.content || '';
      card.append(head, body);
      list.append(card);
    }
  } catch {
    list.replaceChildren();
    const err = document.createElement('p');
    err.className = 'muted';
    err.textContent = '暂时无法连入图灵酒馆留言墙，请稍后重试。';
    list.append(err);
  }
}

document.querySelectorAll('.tavern-kinds button').forEach(btn => {
  btn.onclick = () => {
    audio.playGlassClick(1.06);
    tavernKind = btn.dataset.kind;
    document.querySelectorAll('.tavern-kinds button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  };
});

$('#tavern-form').onsubmit = async e => {
  e.preventDefault();
  const content = $('#tavern-input').value.normalize('NFC').trim();
  if (!content) return;
  try {
    await online.saveTavernNote({
      alias: guest.name, color: guest.color, kind: tavernKind, content, place: walker.destination
    });
    $('#tavern-input').value = '';
    audio.playGiftPing();
    const got = life.earn(6, '在「图灵酒馆」留下一段低语', 'tavern_note', 30000);
    if (got) { syncLifeHUD(); save({}); }
    notify('已留在图灵酒馆！' + (got ? ' +6 星币' : ''), 2600);
    loadTavernNotes();
  } catch {
    notify('请先等待左上角连接成功后再留言（单机模式暂不可写入酒馆）。', 3200);
  }
};

$('#online-pill').onclick = () => {
  audio.playGlassClick();
  renderOnlineList();
  $('#online').showModal();
};

// 1-on-1 Realtime DM & optional Public Room Chat (0 extra cost when closed/off!)
let activeDmUid = null;
const pubChatHistory = [];

function syncDmBadge() {
  $('#online-pill').classList.toggle('has-unread', online.dmUnread.size > 0);
}

function renderChatList(container, entries, emptyText) {
  container.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.style.padding = '8px';
    empty.textContent = emptyText;
    container.append(empty);
    return;
  }
  for (const m of entries) {
    const row = document.createElement('div');
    row.className = 'chat-msg' + (m.self ? ' self' : '');
    const head = document.createElement('div');
    head.className = 'chat-msg-head';
    const who = document.createElement('strong');
    who.textContent = m.self ? guest.name : (m.fromName || '访客');
    const tm = document.createElement('time');
    tm.textContent = m.ts ? new Date(m.ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '';
    head.append(who, tm);
    const body = document.createElement('span');
    body.textContent = m.text;
    row.append(head, body);
    container.append(row);
  }
  container.scrollTop = container.scrollHeight;
}

function renderDmHistory(peerUid) {
  renderChatList($('#dm-list'), online.loadDmHistory(peerUid), '暂无记录，先打个招呼吧（仅对方在线且打开聊天窗时可实时收到）。');
}

function openDmDialog(peerUid, peerName) {
  activeDmUid = peerUid;
  $('#dm-title').textContent = `私聊 · ${peerName}`;
  online.openDmChannel(peerUid);
  syncDmBadge();
  renderDmHistory(peerUid);
  $('#dm').showModal();
  $('#dm-input').focus();
}

$('#dm').addEventListener('close', () => {
  activeDmUid = null;
  online.closeDmChannel();
});

$('#dm-form').onsubmit = e => {
  e.preventDefault();
  if (!activeDmUid) return;
  const res = online.sendDmMessage(activeDmUid, guest, $('#dm-input').value);
  if (res.reason === 'blocked') { notify('你已屏蔽该访客，请先解除屏蔽再发私聊。', 2400); return; }
  if (res.entry) {
    $('#dm-input').value = '';
    renderDmHistory(activeDmUid);
    if (res.reason === 'offline') notify('当前处于单机模式，消息已仅保存在本地。', 2400);
  }
};

function renderPublicChat() {
  renderChatList($('#pubchat-list'), pubChatHistory, '公共频道已开启，发一句问候吧（不会打扰未开启的人）。');
}

$('#pubchat-toggle').onchange = e => {
  const on = online.setPublicChat(e.target.checked);
  $('#pubchat-panel').hidden = !on;
  if (on) {
    renderPublicChat();
    if (online.status !== 'online') notify('当前处于单机模式，联机后公共频道将自动生效。', 2600);
  }
};

$('#pubchat-form').onsubmit = e => {
  e.preventDefault();
  const res = online.sendPublicMessage(guest, $('#pubchat-input').value);
  if (res.ok) {
    $('#pubchat-input').value = '';
    pubChatHistory.push(res.entry);
    if (pubChatHistory.length > 60) pubChatHistory.shift();
    renderPublicChat();
  } else if (res.reason === 'off') {
    notify('请等待联机连接成功并开启公共聊天频道。', 2200);
  }
};

// Enter / Exit interior & opt-in forum street scene buttons + Esc shortcut
$('#enter-interior').onclick = () => {
  const cur = places[walker.destination];
  if (cur?.streetScene && !worldScene.onStreet) switchStreet(true);
  else if (cur?.interior) switchInterior(cur.interior);
};
$('#exit-interior').onclick = () => {
  if (worldScene.inInterior) switchInterior(null);
  else if (worldScene.onStreet) switchStreet(false);
};
$('#open-tavern').onclick = () => {
  audio.playGlassClick(1.06);
  $('#tavern').showModal();
  loadTavernNotes();
};

// Daily Tarot + Focus Stats + Commemorative Postcard PNG generator (100% client-side!)
function todayKey() {
  return new Date().toISOString().slice(0, 10);
}
function readFocusStats(day = todayKey()) {
  try {
    const raw = JSON.parse(localStorage.getItem('merobot.focusStats.' + day) || 'null');
    if (raw && typeof raw === 'object') return { sessions: Number(raw.sessions) || 0, minutes: Number(raw.minutes) || 0 };
  } catch {}
  return { sessions: 0, minutes: 0 };
}
function recordFocusSession(mins) {
  const day = todayKey();
  const s = readFocusStats(day);
  s.sessions += 1;
  s.minutes += Number(mins) || 0;
  try { localStorage.setItem('merobot.focusStats.' + day, JSON.stringify(s)); } catch {}
}
function ensureDailyTarot(grantReward = false) {
  const dayKey = todayKey();
  const storageKey = 'merobot.tarot.' + guestId + '.' + dayKey;
  let idx;
  try {
    const saved = localStorage.getItem(storageKey);
    idx = saved !== null ? Number(saved) : -1;
  } catch { idx = -1; }
  if (!Number.isInteger(idx) || idx < 0 || idx >= 22) {
    let h = 2166136261;
    for (const ch of dayKey + '|' + guestId) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    idx = Math.abs(h) % 22;
    try { localStorage.setItem(storageKey, String(idx)); } catch {}
    if (grantReward) {
      const got = life.earn(5, '在「图灵酒馆」抽取今日塔罗', 'tarot:' + dayKey, 86400000);
      if (got) { syncLifeHUD(); save({}); }
    }
  }
  return { idx, card: arcana[idx] };
}
function renderCommemorativeCard() {
  const canvas = $('#card-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const { card } = ensureDailyTarot(false);
  const stats = readFocusStats();
  const day = todayKey();

  // Deep twilight-to-navy parchment backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#13284b'); bg.addColorStop(0.55, '#1b355c'); bg.addColorStop(1, '#2a2244');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Inner parchment frame
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath(); ctx.roundRect(30, 30, W - 60, H - 60, 22); ctx.fill();
  ctx.strokeStyle = '#d4a14f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(42, 42, W - 84, H - 84, 16); ctx.stroke();
  ctx.strokeStyle = '#2d537d'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(52, 52, W - 104, H - 104, 12); ctx.stroke();

  // Subtle corner stars
  ctx.fillStyle = '#c8923a';
  ctx.font = 'bold 20px Georgia,serif';
  ctx.textAlign = 'center';
  for (const [sx, sy] of [[78, 84], [W - 78, 84], [78, H - 72], [W - 78, H - 72]]) ctx.fillText('✦', sx, sy);

  // Title header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1b3f6b';
  ctx.font = 'bold italic 34px Georgia,serif';
  ctx.fillText('MeRobot · 星海市纪念卡', 84, 118);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7e623d';
  ctx.font = '600 20px "Microsoft YaHei",sans-serif';
  ctx.fillText(day, W - 84, 115);

  ctx.strokeStyle = 'rgba(202,154,74,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(84, 140); ctx.lineTo(W - 84, 140); ctx.stroke();

  // Left card panel: Robot portrait & daily focus stats
  const cardBg = ctx.createLinearGradient(84, 170, 84, 495);
  cardBg.addColorStop(0, '#eef6fd'); cardBg.addColorStop(1, '#f8efe0');
  ctx.fillStyle = cardBg;
  ctx.strokeStyle = '#c9a063'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(84, 170, 290, 330, 16); ctx.fill(); ctx.stroke();

  // Cute Q-version robot drawn natively on card canvas
  worldScene.drawRobot2D(ctx, 229, 326, guest.color, { scale: 2.8, aura: life.activeStatus, cosmetics: life.cosmetics });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c3e66';
  ctx.font = 'bold 24px "Microsoft YaHei",sans-serif';
  ctx.fillText(guest.name, 229, 384);
  ctx.fillStyle = '#6a5943';
  ctx.font = '600 17px "Microsoft YaHei",sans-serif';
  ctx.fillText(`今日专注 ${stats.sessions} 轮 · 共 ${stats.minutes} 分钟`, 229, 424);
  ctx.fillStyle = '#8b6a38';
  ctx.font = '15px "Microsoft YaHei",sans-serif';
  ctx.fillText(`当前星币 ✦ ${life.coins}`, 229, 460);

  // Right panel: Daily Major Arcana Tarot Card
  const tBg = ctx.createLinearGradient(410, 170, W - 84, 500);
  tBg.addColorStop(0, '#182b4f'); tBg.addColorStop(1, '#2a2042');
  ctx.fillStyle = tBg;
  ctx.beginPath(); ctx.roundRect(410, 170, 466, 330, 16); ctx.fill();
  ctx.strokeStyle = '#e5b964'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(420, 180, 446, 310, 12); ctx.stroke();

  ctx.textAlign = 'center';
  const sideColor = card[2] === '熵' ? '#70f5e6' : '#ffd884';
  ctx.fillStyle = sideColor;
  ctx.font = '600 16px system-ui,sans-serif';
  ctx.fillText(`图灵酒馆 · 二十二席塔罗 · ${card[2]}`, 643, 226);

  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 46px "Noto Serif SC","Songti SC","Microsoft YaHei",serif';
  ctx.fillText(`${card[0]} · ${card[1]}`, 643, 300);

  ctx.strokeStyle = 'rgba(235,195,112,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(476, 332); ctx.lineTo(810, 332); ctx.stroke();

  // Balanced Chinese quote wrapping (avoids awkward 1-char orphan lines!)
  ctx.fillStyle = '#e8eef7';
  ctx.font = '21px "Microsoft YaHei",sans-serif';
  const quote = card[3];
  const chars = Array.from(quote);
  const lineLen = chars.length > 16 ? Math.ceil(chars.length / Math.ceil(chars.length / 16)) : chars.length;
  const lines = [];
  for (let i = 0; i < chars.length; i += lineLen) lines.push(chars.slice(i, i + lineLen).join(''));
  let qy = lines.length === 1 ? 404 : 384;
  for (const ln of lines) {
    ctx.fillText(ln, 643, qy);
    qy += 34;
  }

  // Footer motto
  ctx.fillStyle = '#735b3d';
  ctx.font = '15px "Microsoft YaHei",sans-serif';
  ctx.fillText('左「焓」右「熵」 · 碳基半岛与硅基群岛之间，灯一直亮着。', W / 2, H - 58);
}

function openCardDialog() {
  audio.playGlassClick(1.08);
  renderCommemorativeCard();
  $('#card-dialog').showModal();
}
$('#open-card-tavern').onclick = openCardDialog;
$('#open-card-focus').onclick = openCardDialog;
$('#download-card').onclick = () => {
  const canvas = $('#card-canvas');
  const link = document.createElement('a');
  link.download = `MeRobot-${todayKey()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  audio.playArrivalChime();
  notify('纪念卡已保存为 PNG！', 2400);
};

// Scene-aware Ambient White-Noise Mixer dialog
function renderMixerModal() {
  $('#auto-mix-toggle').checked = audio.autoMix;
  const list = $('#mixer-list');
  list.replaceChildren();
  for (const [key, meta] of Object.entries(AMBIENT_LAYERS)) {
    const row = document.createElement('div');
    row.className = 'mixer-row';
    const label = document.createElement('span');
    label.textContent = meta.label;
    label.title = meta.desc;
    const range = document.createElement('input');
    range.type = 'range'; range.min = '0'; range.max = '100';
    const curVal = Math.round((audio.mix[key] || 0) * 100);
    range.value = String(curVal);
    const out = document.createElement('output');
    out.textContent = curVal + '%';
    range.oninput = () => {
      audio.unlock();
      if (audio.muted) { audio.setMuted(false); syncAudioBtn(); }
      audio.setLayerVolume(key, Number(range.value) / 100);
      out.textContent = range.value + '%';
      $('#auto-mix-toggle').checked = false;
    };
    row.append(label, range, out);
    list.append(row);
  }
}
$('#mixer-btn').onclick = () => {
  audio.unlock();
  audio.playGlassClick(1.06);
  renderMixerModal();
  $('#mixer').showModal();
};
$('#auto-mix-toggle').onchange = e => {
  audio.setAutoMix(e.target.checked);
  renderMixerModal();
  notify(e.target.checked ? '已开启跟随场景自动混音' : '已切换为手动自定义混音', 2000);
};

$('#draw-tarot').onclick = () => {
  if (worldScene.interiors.activeId !== 'nexus') return;
  const { idx, card } = ensureDailyTarot(true);
  worldScene.interiors.focusSeat(idx);
  audio.playArrivalChime();
  if (card) notify(`今日塔罗 · ${card[0]}「${card[1]}」（${card[2]}）— ${card[3]}`, 6000);
};
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
    if (worldScene.inInterior) switchInterior(null);
    else if (worldScene.onStreet) switchStreet(false);
  }
});

// Radar minimap click & drag
const minimap = $('#minimap');
$('#map-size').onclick = () => {
  const big = $('.atlas').classList.toggle('expanded');
  $('#map-size').setAttribute('aria-expanded', String(big));
  $('#map-size').setAttribute('aria-label', big ? '缩小地图' : '放大地图');
};
const moveCameraFromMinimap = event => {
  const rect = minimap.getBoundingClientRect();
  const u = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const v = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  worldScene.lookAt(minimapToWorld(u, v), 60);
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
$('#overview').onclick = () => {
  if ($('.atlas').classList.contains('expanded')) $('#map-size').click();
  audio.playGlassClick(.95);
  worldScene.showCity();
};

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
$('#locate').onclick = () => { audio.playGlassClick(1.12); worldScene.locate(walker.position, walker.elevation); };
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
  if (life.autoLife && walker && walker.route.length === 0 && !worldScene.inInterior) {
    const slot = currentScheduleSlot();
    if (walker.destination !== slot.place) {
      life.earn(6, `自主日程启程前往「${places[slot.place].name}」`, 'auto:' + slot.place, 60000);
      syncLifeHUD();
      travel(slot.place, true);
    }
  }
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
  const street = worldScene.onStreet;
  const titleText = worldScene.inInterior ? worldScene.interiors.meta.name : street ? places.forum.name :
    worldScene.overview ? '星海维港' : districtAt([worldScene.target.x, worldScene.target.z])?.name ?? '维港海峡';
  if ($('#location-name').textContent !== titleText) $('#location-name').textContent = titleText;
  const headerBottom = $('#scene-title').getBoundingClientRect().bottom;
  const dockTop = $('.dock-wrap').getBoundingClientRect().top;

  if (worldScene.inInterior) {
    const title = worldScene.interiors.meta.name;
    if ($('#town-label').textContent !== title) $('#town-label').textContent = title;
  } else {
    const area = districtAt([worldScene.target.x, worldScene.target.z]);
    const title = worldScene.overview ? '星海维港' : area?.name ?? '维港海峡';
    if ($('#town-label').textContent !== title) $('#town-label').textContent = title;

    const order = ['bay', 'spire', 'coast'];
    const curDist = districtAt([worldScene.target.x, worldScene.target.z]);
    const nextId = order[(order.indexOf(curDist?.id ?? 'bay') + 1) % order.length];
    const nextDist = districts[nextId];
    const other = $('#other-side');
    if (other.dataset.district !== nextDist.id) {
      other.dataset.district = nextDist.id;
      other.classList.toggle('left', nextId === 'bay');
      other.replaceChildren(icon(nextDist.symbol), nextDist.name);
    }

    const [bx, by] = worldToMinimap(walker.position);
    $('#beacon').style.left = bx + '%';
    $('#beacon').style.top = by + '%';
    const [cx, cy] = worldToMinimap([worldScene.target.x, worldScene.target.z]);
    $('#cam-dot').style.left = Math.max(4, Math.min(96, cx)) + '%';
    $('#cam-dot').style.top = Math.max(6, Math.min(94, cy)) + '%';
    const mmW = $('#minimap').clientWidth || 200, mmH = $('#minimap').clientHeight || 112;
    const viewFracW = Math.min(1, (w / Math.max(0.01, worldScene.zoom)) / worldBounds.width);
    const viewFracH = Math.min(1, (h / Math.max(0.01, worldScene.zoom)) / worldBounds.depth);
    $('#cam-dot').style.width = Math.max(12, mmW * viewFracW) + 'px';
    $('#cam-dot').style.height = Math.max(8, mmH * viewFracH) + 'px';

    for (const d of districtLabels) {
      const p = worldScene.project(...d.pos);
      if (!p || !worldScene.overview) { d.el.style.display = 'none'; continue; }
      d.el.style.display = 'flex';
      d.el.style.left = Math.max(58, Math.min(w - 58, p[0])) + 'px';
      d.el.style.top = Math.max(headerBottom + 24, Math.min(dockTop - 28, p[1])) + 'px';
    }
    for (const m of markerItems) {
      const p = worldScene.project(...m.pos);
      const out = street || !p || p[0] < 46 || p[0] > w - 46 || p[1] < headerBottom + 18 || p[1] > dockTop - 22 || worldScene.overview;
      m.el.classList.toggle('obscured', out);
      if (p && !out) { m.el.style.left = p[0] + 'px'; m.el.style.top = p[1] + 'px'; }
    }
  }

  const rPos = worldScene.robotWorldPos(walker);
  const botScreen = worldScene.project(rPos[0], worldScene.inInterior ? 0.8 : 2.6, rPos[2]);
  const headScreen = worldScene.project(rPos[0], worldScene.inInterior ? 2.6 : 6.2, rPos[2]);
  const tag = $('#player-tag');
  tag.hidden = !street;
  if (street) {
    const [x, y] = worldScene.project(...rPos);
    tag.hidden = x < 0 || x > w;
    tag.style.left = x + 'px';
    tag.style.top = (y + 12) + 'px';
  }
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
    speech.style.top = Math.max(headerBottom + 76, headScreen[1] - 34) + 'px';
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
    const badgeName = Array.isArray(peer.cosmetics) && peer.cosmetics.includes('ai_badge') ? '✦ ' + peer.name : peer.name;
    if (badge.children[1].textContent !== badgeName) badge.children[1].textContent = badgeName;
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
    if (traveling && !walker.route.length) {
      audio.playArrivalChime();
      const got = life.earn(8, `抵达「${places[walker.destination].name}」`, 'arrive:' + walker.destination, 25000);
      if (got) { syncLifeHUD(); save({}); notify(`抵达「${places[walker.destination].name}」 · +8 星币`, 2600); }
      const snap = buildLocalSnapshot();
      if (snap) online.broadcastState(snap, true);
    }
    renderStatus();
  }
  worldScene.render(walker, dt, online.peers);
  const snap = buildLocalSnapshot();
  if (snap) online.broadcastState(snap, false);
  updateOverlay();
  requestAnimationFrame(frame);
}

const settings = $('#scene-tools');
function showTools(open) {
  settings.hidden = !open;
  $('#scene-title').setAttribute('aria-expanded', String(open));
}
$('#scene-title').onclick = () => showTools(settings.hidden);
document.addEventListener('pointerdown', e => {
  if (!settings.hidden && !e.target.closest('#scene-title,#scene-tools')) showTools(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') showTools(false); });
const initialId = lastGuest();
enterWorld(initialId, readProfile(initialId) ?? { ...defaults });
worldScene.updateCamera(true);
syncLifeHUD();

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
if (interiorParam && Object.hasOwn(INTERIOR_META,interiorParam)) {
  walker = new Walker(interiorParam);
  worldScene.locate(walker.position, walker.elevation);
  renderStatus();
  switchInterior(interiorParam, true);
}
const emoteParam = params.get('emote');
if (emoteParam) worldScene.triggerEmote(emoteParam, 10);
const auraParam = params.get('aura');
if (auraParam && Object.hasOwn(STATUS_AURAS, auraParam)) setStatusAura(auraParam, false);
if (params.has('street') && !interiorParam) {
  walker = new Walker('forum');
  worldScene.locate(walker.position, walker.elevation);
  switchStreet(true, true);
}
if (params.has('openfocus')) $('#focus').showModal();
if (params.has('opentavern')) { $('#tavern').showModal(); loadTavernNotes(); }
if (params.has('opencard')) openCardDialog();
if (params.has('openmixer')) { renderMixerModal(); $('#mixer').showModal(); }

if (!params.has('offline')) online.connect(guest, buildLocalSnapshot);
else updateOnlinePill('offline', '', 1);
requestAnimationFrame(frame);

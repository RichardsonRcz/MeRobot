'use strict';

const $ = selector => document.querySelector(selector);
const guestPrefix = 'merobot.guest.';
const activeKey = 'merobot.active';
const defaults = { name: '小蓝', color: 'blue', message: '你好，世界！', place: 'plaza' };
const allowed = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〆〇A-Za-zÁÉÍÓÚÜÑáéíóúüñА-Яа-яЁё\u3000 .,!?¿¡;:'"()\-，。！？、；：“”‘’「」『』（）《》…—·・～〜]*$/u;
const normalize = value => value.normalize('NFC');
const count = value => Array.from(normalize(value)).length;
const player = $('#player');
const sprite = $('.sprite');
const speech = $('.speech');
const words = $('#words');
const nickname = $('#nickname');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = icon('logo').toDataURL();
document.head.append(favicon);
let noticeTimeout;

function notify(message) {
  clearTimeout(noticeTimeout);
  $('#notice').textContent = message;
  $('#notice').hidden = false;
  noticeTimeout = setTimeout(() => $('#notice').hidden = true, 3000);
}

function validProfile(data) {
  return data && typeof data.color === 'string' && Object.hasOwn(colors, data.color) &&
    typeof data.place === 'string' &&
    (data.place === 'plaza' || Object.hasOwn(places, data.place)) &&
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

let guestId;
let guest;
let walker;
const camera = new Camera();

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
  drawTrail(walker,0);
  camera.follow = true;
  camera.focus(walker.position,true);
}

function renderRobot() {
  sprite.replaceChildren(...['stand','blink','step'].map(pose => robot(guest.color, pose)));
  $('.portrait').replaceChildren(robot(guest.color, 'logo'));
  $('.portrait').style.background = colors[guest.color][3];
  $('#name').textContent = guest.name;
  $('.profile').title = guest.name + ' · 装扮机器人';
  speech.hidden = !guest.message;
  speech.querySelector('span').textContent = guest.message;
  speech.classList.toggle('long',count(guest.message) > 20);
}

function renderStatus() {
  const name = places[walker.destination]?.name ?? '中央广场';
  const moving = walker.route.length > 0;
  $('#status').textContent = moving ? '前往' + name : name;
  $('.status').classList.toggle('moving',moving);
  document.querySelectorAll('[data-place]').forEach(button => {
    if (button.dataset.place === walker.destination) button.setAttribute('aria-current','location');
    else button.removeAttribute('aria-current');
  });
}

function travel(place) {
  $('#places').close();
  walker.travel(place);
  camera.follow = true;
  save({ place });
  renderStatus();
}

for (const [id, place] of Object.entries(places)) {
  for (const list of [$('#markers'), $('#destination-list')]) {
    const button = document.createElement('button');
    button.dataset.place = id;
    button.append(icon(id), place.name);
    if (list.id === 'markers') {
      button.className = 'marker frame';
      button.style.left = place.pin[0] + 'px';
      button.style.top = place.pin[1] + 'px';
    } else button.className = 'key';
    button.onclick = () => travel(id);
    list.append(button);
  }
}

const homeButton = document.createElement('button');
homeButton.className = 'key';
homeButton.dataset.place = 'plaza';
homeButton.append(icon('logo'), '中央广场');
homeButton.onclick = () => travel('plaza');
$('#destination-list').append(homeButton);

const markers = [...document.querySelectorAll('.marker')];
function placeLabels() {
  const [x, y] = walker.position;
  const screenX = camera.x + x * camera.sx;
  const screenY = camera.y + y * camera.sy;
  const topSpace = screenY - $('header').getBoundingClientRect().bottom - sprite.offsetHeight;
  speech.classList.toggle('compact', topSpace < 147);
  const side = camera.width >= 530 && topSpace < 84;
  speech.classList.toggle('right', side && screenX < camera.width / 2);
  speech.classList.toggle('left', side && screenX >= camera.width / 2);
  const bubble = speech.getBoundingClientRect();
  const bot = sprite.getBoundingClientRect();
  for (const marker of markers) {
    const pin = marker.getBoundingClientRect();
    const outside = pin.left < 0 || pin.right > camera.width || pin.bottom < 0 || pin.top > camera.height;
    const overlaps = rect => pin.left < rect.right + 6 && pin.right > rect.left - 6 &&
      pin.top < rect.bottom + 12 && pin.bottom > rect.top - 16;
    marker.classList.toggle('obscured', outside || overlaps(bot) || (!speech.hidden && overlaps(bubble)));
  }
}

for (const dialog of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.setAttribute('aria-label','关闭');
  close.append(icon('close'));
  close.onclick = () => dialog.close();
  dialog.append(close);
  dialog.addEventListener('click',event => {
    if (event.target === dialog) dialog.close();
  });
}

for (const [id,[label,fill]] of Object.entries(colors)) {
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
  $('#custom-save').textContent = create ? '创建并进入' : '保存';
  $('#switch-guest').hidden = create;
  $('#customize .error').textContent = '';
  nickname.value = create ? '' : profile.name;
  $('#custom-form').elements.color.value = profile.color;
  $('#preview').replaceChildren(robot(profile.color));
  $('#customize').showModal();
  if (create) nickname.focus();
}
$('#profile').onclick = $('.sprite').onclick = () => customize(false);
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
      status.textContent = id === guestId ? '当前访客' : '进入';
      button.append(robot(profile.color, 'logo'),profile.name,status);
      button.onclick = () => {
        const current = readProfile(id);
        if (current && id !== guestId) enterWorld(id,current);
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
  if (!name || count(name) > 10 || !allowed.test(name.replace(/[0-9]/g,''))) {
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
  $('#length').classList.toggle('invalid',size > 512);
  let error = '';
  if (size > 512) error = '超出 ' + (size - 512) + ' 个字，请缩短后再保存';
  else if (!allowed.test(value)) error = '包含不支持的字符，请使用指定语言和常用标点，保持一行';
  $('#message .error').textContent = error;
  words.setAttribute('aria-invalid',String(Boolean(error)));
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

$('#go').onclick = () => $('#places').showModal();
$('#help').onclick = () => $('#guide').showModal();
$('#zoom-in').onclick = () => camera.scale(camera.zoom * 1.25);
$('#zoom-out').onclick = () => camera.scale(camera.zoom / 1.25);
$('#locate').onclick = () => {
  camera.follow = true;
  camera.focus(walker.position,true);
};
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
  const full = !!document.fullscreenElement;
  const button = $('#fullscreen');
  button.replaceChildren(icon(full ? 'shrink' : 'expand'));
  button.title = full ? '退出全屏' : '全屏';
  button.setAttribute('aria-label',button.title);
});

function updateClock() {
  $('time').textContent = new Date().toTimeString().slice(0,5);
}
updateClock();
setInterval(updateClock,10000);

window.addEventListener('storage',event => {
  if (event.key !== guestId) return;
  const profile = readProfile(guestId);
  if (!profile) return;
  if (profile.place !== guest.place) walker.travel(profile.place);
  Object.assign(guest,profile);
  renderRobot();
  renderStatus();
});

let lastTime = 0;
let lastEffects = 0;
let lastLayout = 0;
function frame(time) {
  const dt = Math.min(.08,(time - lastTime) / 1000);
  lastTime = time;
  const traveling = walker.route.length > 0;
  walker.advance(dt);
  if (traveling) {
    drawTrail(walker,time);
    if (!walker.route.length) renderStatus();
  }
  player.style.left = walker.position[0] + 'px';
  player.style.top = walker.position[1] + 'px';
  player.classList.toggle('walking', !!(walker.route.length || walker.strollTarget));
  player.classList.toggle('blink',time % 4100 < 145);
  if (camera.follow) camera.focus(walker.position);
  if (time - lastLayout > 65) {
    lastLayout = time;
    placeLabels();
  }
  if (time - lastEffects > 90 && !reducedMotion.matches) {
    lastEffects = time;
    environment(time);
  }
  requestAnimationFrame(frame);
}

const initialId = lastGuest();
enterWorld(initialId, readProfile(initialId) ?? { ...defaults });
requestAnimationFrame(frame);

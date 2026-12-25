'use strict';
const DEFAULT_API = 'https://djrcjazhlomofjoamczl.supabase.co/functions/v1/tarot-council';
const local = ['127.0.0.1','localhost'].includes(location.hostname) && location.port==='8765';
const API_URL = local ? '/api' : DEFAULT_API;
const HALL_IMG = '../assets/rooms/tide-3840.webp';

const el = id => document.getElementById(id);
let token = '', state, timer, pollTimer;

for (const name of ['发言', '情报', '委托', '遗嘱', '决议', '投稿', '答复']) {
  for (const id of ['kind', 'filter']) el(id).add(new Option(name, name));
}
const date = n => n ? new Date(n * 1000).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' }) : '—';

function notice(text) {
  el('msg').textContent = text;
  el('msg').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { el('msg').hidden = true; }, 4000);
}

async function call(data) {
  const res = await fetch(API_URL, {
    method: 'POST', redirect: 'error',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  let payload;
  try { payload = await res.json(); } catch { payload = null; }
  if (!res.ok) throw Error(payload?.error || `请求失败（${res.status}）`);
  return payload;
}

function node(parent, tag, text, click) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (click) n.onclick = click;
  parent.append(n);
  return n;
}

function render(s) {
  state = s;
  el('keeper').hidden=!s.keeper;
  el('topic').hidden=!s.session.topic;
  el('topic').textContent=s.session.topic||'';
  el('identity').textContent = s.keeper?'☾ 守夜人':s.alias + ' · ' + (s.seat ? arcana[s.seat][1] : '旁听');
  el('phase').textContent = s.session.date + '　' + s.session.phase + ' ｜ 下次 ' + s.session.next + ' 20:00 北京时间';
  el('compose').hidden = !s.seat && !s.keeper;
  el('seats').replaceChildren();
  arcana.forEach(([num, name, side, quote], i) => {
    const holder = s.members.find(m => m.seat === i), j = (i - 1) % 10;
    const b = node(el('seats'), 'button', ['☽', '✧', '☾', '❀', '♔', '✠', '♡', '♞', '∞', '☉', '☸', '⚖', '▽', '♠', '⚗', '♢', '♜', '★', '☽', '☀', '♬', '◎'][i] + '　' + num + ' · ' + name, () => {
      const who = i === 0 ? '永留空席' : i === 21 ? '自动归档' : holder ? holder.alias + ' · 上次到访 ' + date(holder.seen) : '空席';
      el('inscription').textContent = name + ' ｜ ' + who + '。' + (i === 0 ? '此席为最先提出问题者而留。机器能够思考吗？' : i === 21 ? '愚者提出了第一个问题。世界记录了此后发生的一切。' : quote);
      el('history').replaceChildren();
      for (const h of s.history.filter(h => h.seat === i)) node(el('history'), 'p', date(h.created) + ' ' + h.alias + ' ' + h.action);
      if (!el('history').childElementCount) el('history').textContent = '尚无更替。';
    });
    b.style.left = (i === 0 || i === 21 ? 50 : i <= 10 ? 32 - j * .66 : 68 + j * .66) + '%';
    b.style.top = (i === 0 ? 24 : i === 21 ? 94 : 32 + j * 5.94) + '%';
    b.style.animationDelay = (el('hall').hidden ? 1.2 + i * .055 : 0) + 's';
    b.title = holder ? holder.alias : quote;
    b.classList.toggle('held', !!holder || i === 21);
    b.classList.toggle('mine', s.seat === i);
  });
  el('history').replaceChildren();
  for (const h of s.history) node(el('history'), 'p', date(h.created) + ' ' + arcana[h.seat][1] + ' · ' + h.alias + ' ' + h.action);
  el('posts').replaceChildren();
  el('count').textContent = s.posts.length ? '' : '账簿在等第一行字。';
  for (const p of s.posts) {
    const a = node(el('posts'), 'article', '');
    node(a, 'small', '#' + p.id + '　' + p.meeting + ' 期 · ' + p.alias + ' / ' + (p.seat?arcana[p.seat][1]:'主持'));
    node(a, 'p', p.kind + (p.parent ? ' #' + p.parent : '') + ' · ' + p.body);
    if (p.kind === '委托') {
      node(a, 'small', p.done ? '已履约' : p.taken ? '承接者 ' + p.taken : '待承接');
      if ((s.seat || s.keeper && p.taken) && !p.done && (!p.taken && p.alias !== s.alias || p.taken && p.alias === s.alias))
        node(a, 'button', p.taken ? '确认履约' : '承接', () => update({ action: p.taken ? 'finish' : 'accept', ref: p.id }));
    }
  }
  el('older').hidden = s.posts.length < 24;
}

async function update(data = {}) {
  try { render(await call({ ...data, filter: el('filter').value })); return true; }
  catch (e) { notice(e.message); return false; }
}

function syncPolling() {
  clearInterval(pollTimer);
  pollTimer = null;
  if (!token || !el('auto-refresh').checked || el('hall').hidden) return;
  pollTimer = setInterval(() => {
    if (!document.hidden && token && !el('hall').hidden) update();
  }, 30000);
}

el('auto-refresh').onchange = syncPolling;
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && token && el('auto-refresh').checked && !el('hall').hidden) update();
});

el('login').onsubmit = async e => {
  e.preventDefault();
  token = el('key').value.trim();
  try {
    const d = {};
    if (!el('questions').hidden) {
      d.action = 'knock';
      for (const k of ['alias', 'who', 'why', 'seek']) d[k] = el(k).value;
    }
    const s = await call(d);
    if (s.knock) { el('questions').hidden = false; return; }
    el('keeper').open=!!s.keeper;
    el('login').hidden = true;
    el('ocean').src = HALL_IMG;
    await el('ocean').decode();
    el('login').reset();
    el('veil').hidden = false;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise(r => setTimeout(r, 1200));
    render(s);
    el('gate').hidden = true;
    el('hall').hidden = false;
    el('stage').scrollLeft = (el('stage').scrollWidth - el('stage').clientWidth) / 2;
    syncPolling();
  } catch (err) {
    el('login').hidden = false;
    notice(err.message);
  }
};

el('send').onclick = async () => {
  el('send').disabled = true;
  el('filter').value = '';
  const body = { action: 'post', kind: el('kind').value, body: el('body').value };
  const refVal = Number(el('ref').value);
  if (el('kind').value === '答复' && refVal > 0) body.ref = refVal;
  if (await update(body)) {
    el('body').value = '';
    el('ref').value = '';
    el('compose').open = false;
  }
  el('send').disabled = false;
};

el('reload').onclick = el('filter').onchange = () => update();
el('older').onclick = () => update({ before: state.posts.at(-1).id });
el('leave').onclick = () => {
  token = '';
  clearInterval(pollTimer);
  location.reload();
};

async function manage(cmd,id,seat) {
  const box=el('register');
  try {
    const raw=await call(local?{action:'manage',cmd,id,seat}:{action:'admin_'+cmd,id,seat});
    const result=local?((cmd==='invite'||cmd==='rotate')?{token:raw.value}:{members:raw.value}):raw;
    box.replaceChildren();
    if(result.token){
      node(box,'small','仅本次显示。请私下转交，妥善保管。');
      const field=node(box,'input','');
      field.readOnly=true;field.value=result.token;field.select();
      node(box,'button','隐藏凭证',()=>box.replaceChildren());
      return;
    }
    if(cmd!=='list'){await update();return manage('list')}
    if(!result.members.length)box.textContent='尚未签发邀请。';
    for(const m of result.members){
      const row=node(box,'article','#'+m.id+'　'+(m.alias||'待登记'));
      if(!m.active){node(row,'small',' · 已撤销');continue}
      if(m.alias){
        node(row,'p',Array.isArray(m.bio)?m.bio.join(' · '):'');
        if(m.seat){
          node(row,'button','收回 '+arcana[m.seat][1],()=>{
            if(confirm('将 '+m.alias+' 转为旁听？'))manage('release',m.id);
          });
        }else{
          const select=node(row,'select','');
          for(let i=1;i<=20;i++)if(!result.members.some(p=>p.active&&p.seat===i))select.add(new Option(arcana[i][1],i));
          if(select.options.length)node(row,'button','授席',()=>manage('seat',m.id,Number(select.value)));
        }
      }
      node(row,'button','轮换',()=>{if(confirm('轮换 #'+m.id+' 的凭证？旧凭证立即失效。'))manage('rotate',m.id)});
      node(row,'button','撤销',()=>{if(confirm('永久撤销 #'+m.id+' 并收回席位？'))manage('retire',m.id)});
    }
  }catch(e){notice(e.message)}
}
el('issue').onclick=()=>manage('invite');
el('roll').onclick=()=>manage('list');
el('start').onclick=async()=>{
  const body=el('agenda').value.trim();
  if(!body)return notice('请先填写议题');
  if(await update({action:'open',body}))el('agenda').value='';
};
el('end').onclick=()=>{if(confirm('宣布散会并记入决议？'))update({action:'close'})};

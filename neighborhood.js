'use strict';

// Local-only routines. No residents or household state enter multiplayer snapshots.
const residents = [
  ['小麦','orange','forum','park','food','第一炉面包刚出炉，尝尝脆皮吧。','忙完了，沿河走一圈刚刚好。'],
  ['星野','purple','school','crystal','observatory','我把昨夜的星图带到课堂来了。','今夜往北看，那里有一颗双星。'],
  ['铃音','pink','mall','bellport','tower','今天要挑几种玻璃色。','风停的时候，铃声会留在记忆里。'],
  ['阿渡','blue','moonbay','station','everwood','退潮前还有一趟船。','海风里有椰子的香气。'],
  ['青禾','mint','roseport','sanctum','park','朝露还在花瓣上，别惊动它。','莲池旁那张茶席，给你留了位置。'],
  ['旧时钟','red','aerie','aetherGate','station','我得去校准灯塔的透镜。','齿轮转一圈，末班车就到站了。']
];
const trades = [
  ['烘焙师','forum',['砖砌烤炉','甜点柜'],'鲜花矮桌'],
  ['天文学家','observatory',['望远镜','行星仪'],'星球仪'],
  ['园艺师','roseport',['温室老樱','插花台'],'花架']
];
const stool = '<ellipse cx="50" cy="88" rx="32" ry="6" fill="#522d2544" stroke="none"/><path d="M28 86l4-32h36l4 32M50 63v28" stroke="#7a432a" stroke-width="8" fill="none"/><rect x="15" y="38" width="70" height="26" rx="12" fill="#a64932"/><ellipse cx="50" cy="39" rx="35" ry="13" fill="#cc6544"/><path d="M20 46q30 20 60 0" stroke="#ffcf70" fill="none"/>';
const decor = [
  '<path fill="#974730" d="M22 56h8v32h-8zm48 0h8v32h-8z"/><ellipse cx="50" cy="53" rx="45" ry="13" fill="#c97e41"/><ellipse cx="50" cy="49" rx="45" ry="12" fill="#ffdb90"/><path fill="#fff5db" d="M39 29h22l-4 20H43z"/><circle cx="42" cy="23" r="10" fill="#ed7980"/><circle cx="59" cy="25" r="10" fill="#ffd147"/>',
  '<ellipse cx="50" cy="88" rx="24" ry="6" fill="#aa7135"/><path d="M50 50v37" stroke="#9e6722" stroke-width="8"/><circle cx="50" cy="42" r="32" fill="#215787" stroke="#ffce69" stroke-width="5"/><ellipse transform="rotate(-24 50 42)" cx="50" cy="42" rx="44" ry="10" fill="none" stroke="#ffcf65" stroke-width="5"/><path fill="#fffca9" d="M47 15l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/>',
  '<path d="M25 89l7-34h36l7 34M25 60h50" stroke="#894425" stroke-width="7" fill="none"/><path fill="#dc845a" d="M19 32h62L70 56H30z"/><path fill="#41955d" d="M50 38Q0 38 9 8Q45 6 50 38Q76 0 93 13Q87 39 50 38"/><circle fill="#ff9daa" cx="48" cy="19" r="15"/><circle fill="#ffe681" cx="48" cy="19" r="7"/>'
];
const seasonNames = ['花雨','流萤','金叶','飘雪'];
const seasonIcons = ['sakura','sparkle','leaf','snow'];
const seasonColors = ['#ffafd4df','#fff79cde','#f39730df','#ffffffdf'];
const town = {
  people: [],
  load(id) {
    this.key = 'merobot.neighborhood.'+id;
    let stored;
    try { stored = JSON.parse(localStorage.getItem(this.key)); } catch {}
    const d = this.data = {job:0, xp:[0,0,0], day:'', step:0, rug:0, side:0, piece:3, season:'auto', eco:false};
    if (stored && typeof stored==='object') {
      for (const key of ['job','step','rug','side','piece']) {
        const max = key==='side'||key==='step'?1:key==='piece'?3:2;
        if (Number.isInteger(stored[key]) && stored[key]>=(key==='piece'?-1:0) && stored[key]<=max) d[key]=stored[key];
      }
      if (Array.isArray(stored.xp)) d.xp=d.xp.map((_,i)=>Math.max(0,Math.min(9999,Number(stored.xp[i])|0)));
      if (typeof stored.day==='string') d.day=stored.day;
      if (['0','1','2','3'].includes(stored.season)) d.season=stored.season;
      d.eco=stored.eco===true;
    }
    if (d.piece>=0 && d.piece<3 && !d.xp[d.piece]) d.piece=3;
    this.refresh();
    this.refreshClock();
    this.applySeason();
  },
  persist() {
    try { localStorage.setItem(this.key,JSON.stringify(this.data)); }
    catch { notify('本机存储不可用，家园改动仅在本次访问中保留。'); }
  },
  refreshClock(now=new Date()) {
    const h=now.getHours(), shift=h<6||h>=18?2:h<12?0:1;
    this.today=[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
    this.month=now.getMonth();
    if (this.shift!==shift) {
      this.shift=shift;
      this.people=residents.map(([name,color,a,b,c,morning,evening],i)=>{
        const place=[a,b,c][shift];
        return {name,color,place,line:shift===0?morning:shift===1?'我在'+places[place].name+'值午班，晚点去'+places[c].name+'。':evening,
          avatar:new Walker(place),seed:i+1};
      });
    }
    const season=this.data.season==='auto'?Math.floor(((this.month+10)%12)/3):Number(this.data.season);
    if (season!==this.season) {this.season=season;this.applySeason();}
    if (this.data.day!==this.today) this.data.step=0;
  },
  applySeason() {
    weatherCycle[0][1]=seasonNames[this.season];
    weatherCycle[0][2]=seasonIcons[this.season];
    if (weatherIdx===0) applyWeatherIdx(0);
  },
  refresh() {
    $('#eco').checked=this.data.eco;
    $('#season').value=this.data.season;
  },
  // Town residents wander only around their current landmark.
  outdoors(list,dt,scene) {
    if (scene.overview) return;
    for (const person of this.people) {
      const a=person.avatar;
      if (!scene.reducedMotion) a.advance(dt);
      const [x,z]=a.position;
      if (Math.abs(x-scene.target.x)*scene.zoom>scene.vw/2+35 || Math.abs(z-scene.target.z)*scene.zoom>scene.vh/2+45) continue;
      list.push({x,z,color:person.color,seed:person.seed,moving:!scene.reducedMotion&&a.moving,scale:.73,person});
    }
  },
  indoors(room,actors) {
    for (const p of this.people) {
      if (p.place!==room.activeId) continue;
      const [left,top,right,bottom]=room.meta.floor;
      const t=room.scene.reducedMotion?0:room.scene.time*.28;
      // Keep the arrival point clear, including on narrow portrait screens.
      const travel=Math.min(11,room.scene.vw/room.w*31);
      const x=Math.max(left,50-travel*(1+.22*Math.sin(t+p.seed)));
      actors.push({x,z:top+(bottom-top)*.55,color:p.color,seed:p.seed,person:p});
    }
  },
  label(ctx,p,x,y,scale) {
    ctx.save();
    ctx.font='bold 12px sans-serif';ctx.textAlign='center';
    ctx.lineWidth=3;ctx.strokeStyle='#253851';ctx.fillStyle='#ffe3a2';
    ctx.strokeText(p.name,x,y-36*scale-3);
    ctx.fillText(p.name,x,y-36*scale-3);
    ctx.restore();
  },
  greet(p) {
    notify(p.name+'　「'+p.line+'」',3600);
    worldScene.triggerEmote('wave');
  },
  task(title) {
    this.refreshClock();
    const d=this.data,[job,place,steps,reward]=trades[d.job];
    if (this.done()||worldScene.interiors.activeId!==place||title!==steps[d.step]) return;
    d.day=this.today;
    if (d.step===0) {
      d.step=1;
      notify(job+' · 下一步请点「'+steps[1]+'」',3800);
    } else {
      d.step=0;d.xp[d.job]++;
      const text=job+'委托完成 · 熟练度 '+d.xp[d.job]+(d.xp[d.job]===1?' · 解锁'+reward:'');
      life.log(text);notify(text,4200);
    }
    this.persist();
  },
  done() { return this.data.day===this.today && this.data.step===0; },
  panel() {
    this.refreshClock();this.refresh();
    const d=this.data, [job,id,steps]=trades[d.job];
    $('#jobs').replaceChildren(...trades.map(([label],i)=>{
      const b=document.createElement('button');b.textContent=label;
      b.setAttribute('aria-pressed',String(i===d.job));
      b.onclick=()=>{
        if (i!==d.job) {
          if (d.step) {d.step=0;d.day='';}
          d.job=i;this.persist();this.panel();
        }
      };
      return b;
    }));
    const rank=['学徒','熟手','大师'][d.xp[d.job]>=7?2:d.xp[d.job]>=3?1:0];
    $('#assignment').textContent=rank+' · 已完成 '+d.xp[d.job]+' 次。'+(this.done()?'今日委托已完成，明天再来。':
      '每日任选一职。在'+INTERIOR_META[id].name+'依次点「'+steps.join('」→「')+'」。下一步是'+steps[d.step]+'。首单解锁'+trades[d.job][3]+'。');
    $('#work-go').onclick=()=>this.visit(id);
    $('#neighbors').replaceChildren(...this.people.map(p=>{
      const b=document.createElement('button'),label=document.createElement('span'),loc=document.createElement('small');
      label.textContent=p.name;loc.textContent=places[p.place].name;
      label.append(loc);b.append(robot(p.color,'logo'),label);
      b.onclick=()=>this.visit(p.place);
      return b;
    }));
    $('#save-state').textContent='家居和职业保存在本机 · '+(online.saveState||'单机模式');
  },
  visit(id) {
    $('#life').close();
    if (worldScene.interiors.activeId===id) return;
    if (walker.at===id&&!walker.route.length) switchInterior(id);
    else travel(id);
  },
  furnish() {
    const d=this.data;
    $('#rug').style.background=['#286189','#883a46','#217d69'][d.rug];
    $('#home-piece').style.left=d.side?'76%':'24%';
    $('#home-piece').innerHTML=d.piece<0?'':'<svg viewBox="0 0 100 100" stroke="#683716" stroke-width="2">'+(d.piece===3?stool:decor[d.piece])+'</svg>';
    const free=document.createElement('button');
    free.textContent='软垫圆凳';
    free.onclick=()=>this.changeHome('piece',3);
    $('#piece-side').disabled=$('#piece-clear').disabled=d.piece<0;
    $('#furniture').replaceChildren(free,...trades.map(([label,,,item],i)=>{
      const b=document.createElement('button');
      b.disabled=!d.xp[i];b.textContent=b.disabled?label+'解锁'+item:item;
      b.onclick=()=>this.changeHome('piece',i);
      return b;
    }));
  },
  changeHome(k,v) { this.data[k]=v;this.persist();this.furnish(); },
  bind() {
    $('#season').onchange=e=>{
      this.data.season=e.target.value;this.persist();this.refreshClock();applyWeatherIdx(0);
    };
    $('#eco').onchange=e=>{this.data.eco=e.target.checked;this.persist();};
    $('#home-open').onclick=()=>{
      $('#home-tip').textContent='点地板走动。家居和职业进度保存在这台设备的当前档案。';
      $('#attic-art').src='assets/rooms/home-3840.webp';
      $('#attic-title').textContent=guest.name+'的海景阁楼';
      $('#home-bot').replaceChildren(robot(guest.color,'logo'));
      Object.assign($('#home-bot').style,{left:'50%',top:'81%'});
      this.furnish();$('#attic').showModal();
    };
    $('#attic-art').onerror=()=>{$('#home-tip').textContent='住宅加载失败，请重新进入。';};
    $('#room-view').onclick=e=>{
      const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      if(y>.6) Object.assign($('#home-bot').style,{left:Math.min(80,Math.max(20,x*100))+'%',top:Math.min(96,Math.max(69,y*100))+'%'});
    };
    $('#attic').onclose=()=>{ $('#attic-art').removeAttribute('src');this.panel(); };
    $('#home-close').onclick=()=>$('#attic').close();
    $('#rug-color').onclick=()=>this.changeHome('rug',(this.data.rug+1)%3);
    $('#piece-side').onclick=()=>this.changeHome('side',1-this.data.side);
    $('#piece-clear').onclick=()=>this.changeHome('piece',-1);
    const refresh=()=>{
      if (document.hidden) return;
      if ($('#life').open && !$('#life-town').hidden && !$('#attic').open) this.panel();
      else this.refreshClock();
    };
    document.addEventListener('visibilitychange',refresh);
    setInterval(refresh,60000);
  }
};

// Source coordinates are percentages of the room illustration.
const roomDetails = {
  nexus:['ember',90,40],park:['ripple',50,34],tower:['petal',25,18],everwood:['glint',48,31],
  forum:['ember',23,33],aetherGate:['ember',88,44],aerie:['beam',50,25],
  bellport:['glint',45,13],moonbay:['bubble',85,37],starhill:['bubble',51,39],
  roseport:['petal',51,22],plaza:['glint',50,29],sanctum:['ripple',24,46],
  station:['clock',50,15.6],cbd:['glint',61,17],sunfield:['grain',26,62],
  gallery:['glint',33,40],food:['steam',50,32],school:['petal',26,20],
  mall:['glint',50,15],observatory:['glint',70,21],crystal:['glint',50,22]
};
function drawLocalDetails(room,c,time) {
  const def=roomDetails[room.activeId];
  if (!def) return;
  const [kind,u,v]=def,[x,y]=room.project(u,0,v);
  if (x < -room.w*.2 || x>room.scene.vw+room.w*.2) return;
  const t=Math.floor(time*12)/12;
  c.save();c.translate(x,y);c.scale(room.h/680,room.h/680);
  if (kind==='clock') {
    c.rotate(new Date().getSeconds()*Math.PI/30);
    c.fillStyle='#873825';c.fillRect(-.65,-38,1.3,46);
  } else if (kind==='beam') {
    c.rotate(Math.sin(t*.55)*.4);
    const beam=c.createLinearGradient(0,0,340,0);
    beam.addColorStop(0,'#fff7a786');beam.addColorStop(1,'#fff7a700');
    c.fillStyle=beam;c.beginPath();c.moveTo(0,0);c.lineTo(340,-56);c.lineTo(340,56);c.fill();
  } else for(let i=0;i<7;i++){
    const a=t*.28+i*.39,f=a%1,dx=Math.sin(i*21)*42;
    c.globalAlpha=Math.sin(f*Math.PI)*.85;
    c.beginPath();
    if (kind==='ripple') {
      if (i>=2) break;
      c.strokeStyle='#fffbd7';c.ellipse(0,0,f*54,f*12,0,0,Math.PI*2);c.stroke();
    } else if (kind==='bubble') {
      c.strokeStyle='#dcffff';c.arc(dx+Math.sin(t+i)*4,-f*137,1+i%4,0,Math.PI*2);c.stroke();
    } else if (kind==='ember'||kind==='steam') {
      c.fillStyle=kind==='ember'?'#ffdc68':'#fff9';
      c.ellipse(dx*.65+Math.sin(t*3+i)*3,-f*46,1.8,kind==='ember'?3:8,.25,0,Math.PI*2);c.fill();
    } else if(kind==='petal'||kind==='grain'){
      const petal=kind==='petal';
      c.fillStyle=petal?'#ffbeda':'#ffe18b';
      c.ellipse(petal?dx*2+f*65:dx*.13,f*(petal?200:26),petal?4:1.5,1.7,i+t,0,Math.PI*2);c.fill();
    } else {
      const sx=dx,sy=Math.cos(i*14)*28,r=1+3*Math.sin(f*Math.PI);
      c.fillStyle='#fffde3';c.fillRect(sx-r,sy-1,2*r,2);c.fillRect(sx-1,sy-r,2,2*r);
    }
  }
  c.restore();
}

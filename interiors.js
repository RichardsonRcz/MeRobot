const INTERIOR_META = {
  park: {name:'清溪莲池 · 听荷茶室', width:3840, note:'点茶席，或透过月洞门看荷花。', floor:[30,55,90,90], exhibits:[
    [5,42,23,60,'青瓷茶席','壶盖轻响，杯里浮起一片嫩绿的茶叶。'],
    [39,8,61,42,'月洞门','白石桥的倒影和桥身凑成了一个圆。'],
    [81,10,92,39,'溪山图','挂轴里那道小瀑布，正是清溪的源头。']
  ]},
  tower: {name:'樱花观海亭 · 暮樱琴室', width:3840, note:'点长琴或屏风，听一听海潮。', floor:[24,55,78,90], exhibits:[
    [1,46,22,62,'长琴','海风掠过琴弦，一片落樱停在琴码旁。'],
    [39,26,61,42,'落日海湾','海面上那条金色的小路一直铺到灯塔下。'],
    [77,28,98,54,'扇面屏风','展开的折扇上，金箔被夕阳照得发亮。']
  ]},
  everwood: {name:'常青椰林 · 椰风果吧', width:3840, note:'点吧台，看看今天的鲜榨果汁。', floor:[20,57,81,90], exhibits:[
    [4,30,15,54,'椰子筐','刚剥开的青椰还带着清甜的草木香。'],
    [27,19,73,52,'果汁吧台','芒果、青柠和椰汁分成三层，杯沿结着水珠。'],
    [86,17,99,53,'冲浪板','板尾留着一小圈晒干的海盐。']
  ]},
  forum: {name:'维港中心大道 · 街头面包屋', width:3840, note:'点砖炉或甜点柜，看看新出炉的点心。', floor:[17,60,88,90], exhibits:[
    [13,17,32,42,'砖砌烤炉','面包的裂口慢慢张开，露出金黄的脆壳。'],
    [38,5,62,28,'海港窗景','钟楼敲响时，第一艘帆船刚好进港。'],
    [68,24,94,47,'甜点柜','今天的莓果挞上多了一颗红樱桃。']
  ]},
  aetherGate: {name:'山腰步道 · 林间驿站', width:3840, note:'点墙上的路线图找山间小径。', floor:[14,59,84,90], exhibits:[
    [5,25,18,53,'登山装备','蓝色背包侧袋里露出一角防水地图。'],
    [43,10,74,41,'步道图','沿着瀑布上游走，山坳里藏着一汪蓝色的湖。'],
    [80,31,96,55,'石壁炉','松木烧得噼啪响，炉边的靴子快烘干了。']
  ]},
  aerie: {name:'凌霄观海台 · 云端灯室', width:3840, note:'点中央透镜，看看灯塔怎样照亮海面。', floor:[18,59,82,90], exhibits:[
    [16,28,26,52,'旧船舵','木柄上刻着第一任守塔人的名字。'],
    [36,3,64,55,'菲涅尔透镜','一圈圈玻璃棱环把灯光聚成一束，送向远海。'],
    [77,23,90,43,'信号旗','红白相间的旗子还留着上次出航时的折痕。']
  ]},
  bellport: {name:'风铃东岸 · 玻璃风铃坊', width:3840, note:'点屋檐下的风铃，看看玻璃上的花纹。', floor:[30,60,72,90], exhibits:[
    [3,32,27,58,'熔炉','一小团橙红的玻璃在吹管末端慢慢鼓起。'],
    [14,4,82,25,'彩绘风铃','透过蓝色铃壳，远处的帆船也染上了海水的颜色。'],
    [77,27,96,60,'风铃架','每排风铃都有不同的花纹，最下层还放着空白纸签。']
  ]},
  moonbay: {name:'月白湾 · 月光贝窟', width:3840, note:'点珍珠或水母缸，寻找海底微光。', floor:[18,55,81,90], exhibits:[
    [8,10,30,46,'月光珠','珠面映出一轮小小的月亮。'],
    [40,7,65,33,'望月洞口','海浪把银色的月影揉碎，又轻轻拼好。'],
    [76,5,94,40,'水母缸','透明的伞盖一张一合，像几盏缓缓上升的小灯。']
  ]},
  starhill: {name:'繁星水晶礁 · 海底研究室', width:3840, note:'点圆窗观察礁石，或检查右侧的样本。', floor:[22,58,79,90], exhibits:[
    [1,9,14,44,'紫晶簇','细小的晶面把灯光折成了点点紫星。'],
    [35,4,65,42,'海底舷窗','一群银鱼忽然转向，钻进了珊瑚丛。'],
    [72,16,97,46,'矿物工作台','显微镜下，晶体里封存着一颗小气泡。']
  ]},
  roseport: {name:'蔷薇樱花岛 · 花岛温室', width:3840, note:'点老樱树，或到右边看看插花台。', floor:[22,58,78,90], exhibits:[
    [1,5,17,52,'蔷薇拱门','红蔷薇沿着白色铁架，一直爬到了玻璃屋顶。'],
    [36,4,66,55,'温室老樱','粗壮的树干上长出一小簇新花。'],
    [77,28,97,59,'插花台','丝带旁留着一张压了花瓣的书签。']
  ]},
  plaza: {name:'古韵御苑宫殿', width:3840, note:'点山水屏风或铜鹤，听宫苑旧事。', floor:[14,57,86,90], exhibits:[
    [42,24,58,43,'金漆宝座','扶手上的牡丹由整块木料雕成，每一瓣都不重样。'],
    [30,25,36,43,'西侧铜鹤','一缕细烟从鹤喙升起，绕过屏上的山峰。'],
    [64,25,70,43,'东侧铜鹤','鹤喙朝西，正对着另一只铜鹤。'],
    [30,10,70,24,'青绿山水屏','沿山径望去，云间藏着一座小亭。'],
    [93,36,100,51,'浑仪','铜环上刻着二十八宿的名字。']
  ]},
  sanctum: {name:'金塔佛苑 · 莲池佛殿', width:3840, note:'看看两侧莲池里的倒影。', floor:[15,60,85,90], exhibits:[
    [44,10,56,36,'莲台','微风穿过廊柱，殿里静得能听见水滴落下。'],
    [15,39,33,51,'西莲池','一滴水从荷叶滚落，荡开了金塔的倒影。'],
    [67,39,85,51,'东莲池','一朵粉莲刚刚展开最外层的花瓣。'],
    [46,36,54,46,'供灯','三点烛光映在金色的灯座上。']
  ]},
  station: {name:'明珠高铁站 · 玻璃穹厅', width:3840, note:'点站钟、列车或左边的售票机。', floor:[18,51,79,90], exhibits:[
    [45,5,55,25,'站钟','指针指向两点十分，站台上传来一声短哨。'],
    [24,29,90,44,'明珠号','车窗映着玻璃穹顶，下一程将沿海岸向北。'],
    [4,35,16,61,'售票机','屏幕上滚动着沿海线的候车信息。'],
    [81,45,100,72,'候车长椅','这里恰好能看见列车驶出穹顶。']
  ]},
  cbd: {name:'中央商务区 · 云端会客厅', width:3840, note:'透过望远镜找找海湾地标。', floor:[12,59,88,90], exhibits:[
    [77,23,90,51,'黄铜望远镜','镜头越过云层，停在对岸的金塔尖上。'],
    [5,31,38,55,'会客区','桌上的绣球花还沾着晨露。'],
    [57,5,66,31,'明珠塔','两颗粉色圆球在海湾投下长长的影子。'],
    [69,3,76,33,'星晶大厦','贴着玻璃幕墙向上看，云正从楼腰穿过。']
  ]},
  sunfield: {name:'风车牧场 · 麦田工坊', width:3840, note:'点石磨，看看麦粒怎样变成面粉。', floor:[36,57,80,90], exhibits:[
    [6,4,25,30,'木齿轮','海风推着叶片，木齿一格一格咬合。'],
    [8,30,32,73,'石磨','麦粒从漏斗落下，细白的面粉顺着木槽流进桶里。'],
    [45,12,65,44,'门外的风车','风从海面吹来，金色麦浪一路涌到门前。'],
    [79,33,99,56,'工作台','木勺旁放着今天磨出的第一碗新粉。']
  ]},
  gallery: {name:'星海美术馆展厅', note:'点选雕塑或画作，听听它们的故事。', floor:[12,60,88,90], exhibits:[
    [24,30,45,58,'回环','沿着金色曲面走一圈，你会回到光的另一面。'],
    [14,13,31,36,'潮汐','画家在同一片海岸等了七个清晨。'],
    [41,13,59,36,'花信','落在画布上的第一瓣樱花，至今还在颜料里。'],
    [69,13,86,36,'归航','最后一束夕光，恰好照亮回家的航道。']
  ]},
  observatory: {name:'望星天文台穹顶', note:'点望远镜或行星仪观星。', floor:[12,57,88,90], exhibits:[
    [23,16,43,54,'行星仪','黄铜齿轮轻响，最远的行星又向前走了一格。'],
    [63,10,82,53,'望远镜','镜中那颗微蓝的星，今晚多了一位同行者。']
  ]},
  mall: {name:'星光商场中庭', note:'点亮水晶灯，逛逛三间小店。', floor:[16,56,84,90], exhibits:[
    [42,0,58,25,'水晶吊灯','一束彩光从棱镜滑落，照亮中庭。'],
    [10,26,32,54,'樱梦橱窗','裙摆上绣着四月的落樱。'],
    [36,26,64,54,'光翼概念店','这对翅膀会跟着呼吸明灭。'],
    [67,26,90,54,'星辰甜品屋','今天有刚出炉的星形饼干。']
  ]},
  food: {name:'汉堡餐厅', note:'点一下吧台上的小铃。', floor:[16,58,84,90], exhibits:[
    [35,29,41,38,'取餐铃','叮！靠窗的位置还空着。'],
    [63,18,73,37,'汽水机','冰块在杯里碰出一串气泡。'],
    [24,28,77,56,'星味汉堡','面包烤得焦香，芝士还在慢慢融化。']
  ]},
  school: {name:'樱花教室', note:'点黑板，看看今天的课题。', floor:[24,48,84,90], exhibits:[
    [37,11,67,30,'今日课题','如果把记忆复制一份，谁会记得第一次看见樱花？'],
    [43,32,62,46,'讲台','点名册夹着一枚风干的花瓣。'],
    [71,10,81,24,'地球仪','指尖停在了一座小小的海岛上。']
  ]},
  crystal: {name:'星晶大厦观景台', note:'点中央的星晶，感受它的脉动。', floor:[22,52,78,90], exhibits:[
    [39,6,61,44,'星晶核心','蓝色脉冲穿过圆环，远处的灯塔也闪了一下。'],
    [16,24,30,46,'观景镜','跨海大桥上，一列车正驶向彼岸。'],
    [84,24,96,43,'星球仪','云层下藏着一条细细的金线。']
  ]},
  nexus: {name:'图灵酒馆',width:3840,note:'海风有点凉，来炉边坐坐吧。',floor:[25,64,86,91],exhibits:[
    [22,6,29,28,'挂钟','钟摆走得很慢，刚好与潮声合拍。'],
    [21,29,31,37,'旧账簿','第一页被撕走了。余下的纸上只记着面包和苹果酒的价钱。'],
    [82,48,92,57,'黑猫','它翻了个身，把尾巴卷得更紧了。'],
    [83,28,96,47,'壁炉','松柴裂开，火星打着旋儿升上烟道。'],
    [1,15,20,49,'吧台','一杯温热的苹果汁，杯沿还挂着柠檬。'],
    [31,38,76,59,'橡木长桌','木头上的杯印一圈叠着一圈。'],
    [36,6,71,29,'港湾','最后一艘帆船正趁着落日返航。']
  ]}
};

class InteriorStage {
  constructor(scene) {
    this.scene = scene;
    this.activeId = null;
    this.emotes = new Map();
  }
  get meta() { return INTERIOR_META[this.activeId]; }

  async prepare(id) {
    if (!Object.hasOwn(INTERIOR_META,id)) throw new Error('Unknown room');
    const img = new Image();
    img.alt = '';
    img.className = 'room-art';
    if (INTERIOR_META[id].width !== 3840 && !town.data.eco && !navigator.connection?.saveData) {
      img.src = 'assets/rooms/'+id+'-7680.webp';
      try { await img.decode(); return img; } catch { /* Retry with a smaller bitmap. */ }
    }
    img.src = 'assets/rooms/'+(id==='nexus'?'inn':id)+'-3840.webp';
    await img.decode();
    return img;
  }

  enter(id,img) {
    this.exit();
    this.neighborHits=[];
    this.activeId = id;
    this.image = img;
    this.scene.canvas.before(img);
    this.robotPos = [50,Math.max(69,this.meta.floor[1]+10)];
    this.robotHeading = 0;
    this.locate();
  }
  exit() {
    const prev = this.activeId;
    this.image?.remove();
    this.image = this.activeId = this.robotTarget = this.flash = null;
    this.emotes.clear();
    return prev;
  }

  locate() {
    this.zoom = 1;
    this.cx = this.robotPos[0];
    this.cy = 50;
    this.layout();
  }
  zoomBy(factor) {
    this.zoom = Math.min(4,Math.max(1,this.zoom/factor));
    this.layout();
  }
  panBy(dx,dy) {
    this.cx -= dx*100/this.w;
    this.cy -= dy*100/this.h;
    this.layout();
  }
  layout() {
    if (!this.image) return;
    const {vw,vh} = this.scene;
    this.w = Math.max(vw,vh*16/9)*this.zoom;
    this.h = this.w*9/16;
    this.left = Math.min(0,Math.max(vw-this.w,vw/2-this.cx*this.w/100));
    this.top = Math.min(0,Math.max(vh-this.h,vh/2-this.cy*this.h/100));
    this.cx = (vw/2-this.left)*100/this.w;
    this.cy = (vh/2-this.top)*100/this.h;
    this.scale = Math.min(this.w/475, Math.min(vw,vh)/185*this.zoom);
    Object.assign(this.image.style,{width:this.w+'px',height:this.h+'px',left:this.left+'px',top:this.top+'px'});
  }
  triggerRemoteEmote(uid, kind) {
    this.emotes.set(uid, { kind, until: this.scene.time + 2.6 });
  }
  drawRoomFX(ctx, s, dt) {
    const mood = MOODS[s.moodName] || MOODS.day;
    const pulse = 0.9 + Math.sin(s.time * 3.1) * 0.1;
    if (mood.nightAlpha > 0 && this.activeId !== 'observatory') {
      ctx.fillStyle = mood.tint;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(0, 0, s.vw, s.vh);
      ctx.globalAlpha = 1;
    }
    if (this.activeId === 'observatory' || this.activeId === 'crystal') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const [u, v, rgb] = this.activeId === 'crystal' ? [50, 26, '92,232,255'] : [33, 33, '255,214,120'];
      const [gx, gy] = this.project(u, 0, v);
      const rr = this.h * 0.22 * pulse;
      const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, rr);
      g.addColorStop(0, `rgba(${rgb},0.34)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, rr, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if ((this.activeId === 'school' || this.activeId === 'mall') && s.weather !== 'clear') {
      for (let i = 0; i < 14; i++) {
        const a = s.time * 0.08 + i * 0.43;
        const px = ((i * 0.67 + a * 0.18) % 1) * s.vw + Math.sin(a * 5) * 14;
        const py = (a % 1) * s.vh;
        ctx.fillStyle = 'rgba(255,186,214,0.78)';
        ctx.beginPath(); ctx.ellipse(px, py, 4.2, 2.0, a * 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  project(x,y,z) {
    return [this.left+x*this.w/100,this.top+z*this.h/100-y*this.scale*6.1,0];
  }
  hit(px,py) {
    const x = (px-this.left)*100/this.w, z = (py-this.top)*100/this.h;
    const item = this.meta.exhibits.find(([l,t,r,b])=>x>=l && x<=r && z>=t && z<=b);
    return {x,z,item};
  }
  tap(px,py) {
    for (const h of this.neighborHits||[]) {
      if (Math.abs(px-h.x)<14*h.scale && py<h.y+3 && py>h.y-40*h.scale-12) return town.greet(h.person);
    }
    const {x,z,item} = this.hit(px,py);
    if (readFragment(this.activeId,x,z)) return;
    if (item) {
      this.flash = {x,z,age:0};
      this.scene.hooks.onInteract?.({type:'exhibit',title:item[4],text:item[5]});
      return;
    }
    const [l,t,r,b] = this.meta.floor;
    if (z>=t-3) this.robotTarget = [Math.max(l,Math.min(r,x)),Math.max(t,Math.min(b,z))];
  }
  update(dt) {
    if (!this.robotTarget) return;
    const [x,z] = this.robotPos;
    const dx = this.robotTarget[0]-x, dz = this.robotTarget[1]-z;
    const dist = Math.hypot(dx,dz*9/16);
    this.robotHeading = Math.atan2(dx,dz);
    if (dist <= dt*15) {
      this.robotPos = this.robotTarget;
      this.robotTarget = null;
    } else this.robotPos = [x+dx*dt*15/dist,z+dz*dt*15/dist];
  }
  render(dt,peers) {
    this.update(dt);
    const s = this.scene, ctx = s.ctx;
    ctx.save();
    ctx.scale(s.dpr,s.dpr);
    ctx.clearRect(0,0,s.vw,s.vh);
    this.drawRoomFX(ctx,s,dt);
    if (!s.reducedMotion && !town.data.eco) drawLocalDetails(this,ctx,s.time);
    const actors = [];
    town.indoors(this,actors);
    this.neighborHits=[];
    for (const [uid,e] of this.emotes) if (e.until<s.time) this.emotes.delete(uid);
    for (const [uid,p] of peers || []) {
      if (p.interior===this.activeId) actors.push({...p,aura:p.active_status,emote:this.emotes.get(uid)?.kind});
    }
    actors.push({x:this.robotPos[0],z:this.robotPos[1],color:s.robotColor,moving:!!this.robotTarget,
      aura:s.robotAura,cosmetics:s.robotCosmetics,emote:s.time<s.robotEmoteUntil?s.robotEmote:null});
    for (const actor of actors.sort((a,b)=>a.z-b.z)) {
      const [x,y] = this.project(actor.x,0,actor.z);
      const scale=actor.person?this.scale*.78:this.scale;
      s.drawRobot2D(ctx,x,y,actor.color,{...actor,scale});
      if (actor.person) {
        town.label(ctx,actor.person,x,y,scale);
        this.neighborHits.push({x,y,scale,person:actor.person});
      }
    }
    if (this.flash) {
      const [x,y] = this.project(this.flash.x,0,this.flash.z);
      const k = Math.min(1,this.flash.age+=dt*2);
      ctx.strokeStyle = 'rgba(255,243,170,'+(1-k)+')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x,y,s.reducedMotion?16:6+45*k,0,Math.PI*2);
      ctx.stroke();
      if (k===1) this.flash = null;
    }
    ctx.restore();
  }
}

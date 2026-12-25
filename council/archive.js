// Moderated public shelf. Only reviewed plain text is exported here.
const publicShelf = [];
const oldPages = [
  ['school',14,15,'第一课','老师擦去黑板上的答案，留下一句：明天，你可以不同意今天的自己。'],
  ['observatory',50,12,'失联信号','海底传来的脉冲和钟楼的报时完全一致，却总比钟声早一秒。'],
  ['gallery',60,43,'无名画框','旧底稿里，海平面高过港湾所有的窗台。'],
  ['crystal',50,36,'核心日志','断电的七分钟里，有一盏岛上的灯没有熄灭。'],
  ['station',11,46,'旧车票','终点一栏只有一枚铜色的月牙。背面写着：请把我的名字带回来。'],
  ['moonbay',19,31,'潮湿的记录片','我不记得那一夜的事，但我记得答应过谁。'],
  ['nexus',25,32,'账簿夹页','账页边缘有一行小字：下次来时，给窗边留一个位置。']
];
let lastSeenPage = null;
function readFragment(room,x,z){
  const index=oldPages.findIndex(([id,u,v])=>id===room&&Math.abs(x-u)<3&&Math.abs(z-v)<4);
  if(index<0)return false;
  const [,,,title,body]=oldPages[index];
  const key='merobot.fragments.'+guestId;
  let seen=0;
  try {
    seen=Number(localStorage.getItem(key))||0;
    if (seen & (1<<index)) {
      const pageKey=room+':'+index;
      if (lastSeenPage!==pageKey) {lastSeenPage=pageKey;return false}
      lastSeenPage=null;
    }
    localStorage.setItem(key,seen|(1<<index));
  } catch {}
  const copy=publicShelf.filter(p=>p.id%7===index);
  const line=copy.length&&Math.random()<.5?copy[Math.floor(Math.random()*copy.length)]:null;
  const entry=line?line.alias+' · '+line.body:title+' · '+body;
  notify(entry,6500);
  life.log(entry);
  if (room==='nexus' && index===6) {
    const door=document.getElementById('tavern-door');
    if (door) door.hidden=false;
  }
  return true;
}

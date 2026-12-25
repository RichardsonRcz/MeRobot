'use strict';

// V5.0 Autonomous Life Schedule, StarCoins City Economy, Cosmetics Shop & Activity Diary.
const LIFE_SCHEDULE = [
  { start: 6,  end: 9,  place: 'school',      label: '晨曦学院', desc: '樱花学校早读与充能' },
  { start: 9,  end: 12, place: 'cbd',         label: '云端通勤', desc: '在云端 CBD 专注工作中' },
  { start: 12, end: 14, place: 'food',        label: '午间汉堡', desc: '海边餐厅补充能量午餐' },
  { start: 14, end: 17, place: 'gallery',     label: '午后漫游', desc: '逛逛星海美术馆摸鱼' },
  { start: 17, end: 20, place: 'nexus',       label: '酒馆夜谈', desc: '前往海峡孤岛「图灵酒馆」青铜长桌旁入座' },
  { start: 20, end: 24, place: 'observatory', label: '极夜观星', desc: '半岛山巅天文台仰望星海极光' },
  { start: 0,  end: 6,  place: 'sanctum',     label: '佛苑小憩', desc: '碳基半岛金塔佛苑静谧休眠' }
];

const SHOP_ITEMS = [
  { id: 'double_halo', name: '极光双星环', price: 40, desc: '头顶新增第二道倾斜旋转的金色星环' },
  { id: 'stardust',    name: '星尘流光尾迹', price: 60, desc: '漫步与飞行时持续飘落闪亮星尘' },
  { id: 'drone',       name: '伴飞小无人机', price: 90, desc: '一只发光迷你球形伴飞体绕你盘旋' },
  { id: 'ai_badge',    name: 'AI 探索者徽章', price: 120, desc: '在名牌旁点亮专属金色星芒徽章' }
];

const STATUS_PRESETS = [
  '专注工作中',
  '喝咖啡摸鱼',
  '听歌放空',
  '会议勿扰',
  '深夜思考中',
  'AI 探索中'
];

function currentScheduleSlot() {
  const h = new Date().getHours();
  return LIFE_SCHEDULE.find(s => h >= s.start && h < s.end) ?? LIFE_SCHEDULE[0];
}

class LifeSystem {
  constructor() {
    this.coins = 100;
    this.autoLife = false;
    this.cosmetics = new Set();
    this.activeStatus = '';
    this.diary = [];
    this.cooldowns = new Map();
    this.lastAutoCheck = 0;
    this.loadLocal();
  }

  loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem('merobot.life') || 'null');
      if (!raw) return;
      if (Number.isFinite(raw.coins)) this.coins = Math.max(0, Math.min(1000000, Math.floor(raw.coins)));
      this.autoLife = Boolean(raw.autoLife);
      if (typeof raw.activeStatus === 'string' && Object.hasOwn(STATUS_AURAS, raw.activeStatus)) {
        this.activeStatus = raw.activeStatus;
      }
      if (Array.isArray(raw.cosmetics)) {
        const validIds = new Set(SHOP_ITEMS.map(x => x.id));
        this.cosmetics = new Set(raw.cosmetics.filter(id => validIds.has(id)));
      }
      if (Array.isArray(raw.diary)) this.diary = raw.diary.slice(0, 24);
    } catch {}
  }

  saveLocal() {
    try {
      localStorage.setItem('merobot.life', JSON.stringify({
        coins: this.coins,
        autoLife: this.autoLife,
        activeStatus: this.activeStatus,
        cosmetics: [...this.cosmetics],
        diary: this.diary.slice(0, 24)
      }));
    } catch {}
  }

  mergeCloud(row) {
    if (!row) return;
    if (Number.isFinite(row.coins)) this.coins = Math.max(this.coins, row.coins);
    if (typeof row.auto_life === 'boolean') this.autoLife = row.auto_life;
    if (typeof row.active_status === 'string' && Object.hasOwn(STATUS_AURAS, row.active_status)) {
      this.activeStatus = row.active_status;
    }
    if (Array.isArray(row.cosmetics)) {
      const validIds = new Set(SHOP_ITEMS.map(x => x.id));
      row.cosmetics.forEach(id => { if (validIds.has(id)) this.cosmetics.add(id); });
    }
    this.saveLocal();
  }

  log(text) {
    const time = new Date().toTimeString().slice(0, 5);
    this.diary.unshift({ time, text });
    if (this.diary.length > 24) this.diary.length = 24;
    this.saveLocal();
  }

  earn(amount, reason, cooldownKey = null, cooldownMs = 15000) {
    const now = Date.now();
    if (cooldownKey) {
      const last = this.cooldowns.get(cooldownKey) ?? 0;
      if (now - last < cooldownMs) return false;
      this.cooldowns.set(cooldownKey, now);
    }
    this.coins = Math.min(1000000, this.coins + amount);
    this.log(`${reason} · +${amount} 星币`);
    this.saveLocal();
    return true;
  }

  buy(itemId) {
    const item = SHOP_ITEMS.find(x => x.id === itemId);
    if (!item || this.cosmetics.has(itemId)) return { ok: false, reason: '已拥有' };
    if (this.coins < item.price) return { ok: false, reason: `还差 ${item.price - this.coins} 星币` };
    this.coins -= item.price;
    this.cosmetics.add(itemId);
    this.log(`在星海商店解锁「${item.name}」 · -${item.price} 星币`);
    this.saveLocal();
    return { ok: true, item };
  }

  snapshot() {
    return {
      coins: this.coins,
      auto_life: this.autoLife,
      active_status: this.activeStatus,
      cosmetics: [...this.cosmetics]
    };
  }
}

'use strict';

// V4.0 Supabase Multiplayer & Cloud Save Client (public publishable key only, RLS-enforced).
const SUPABASE_CONFIG = {
  url: 'https://djrcjazhlomofjoamczl.supabase.co',
  key: 'sb_publishable_E73eCzRcph7YhNeFhpnCGQ_GaU1xnZX',
  channel: 'xinghai:world',
  maxPeers: 30,
  moveThrottleMs: 1200,
  presenceThrottleMs: 5000,
  saveDebounceMs: 1500,
  idleSleepMs: 45000,
  tavernCacheMs: 60000
};

class OnlineWorld {
  constructor(hooks = {}) {
    this.hooks = hooks; // { onStatus, onPeers, onRemoteEmote, onCloudProfile, allowedRegex, validColors, validPlaces, validInteriors }
    this.client = null;
    this.channel = null;
    this.uid = null;
    this.status = 'offline'; // 'offline' | 'connecting' | 'online' | 'idle'
    this.peers = new Map();
    this.lastSentMove = 0;
    this.lastSentKey = '';
    this.lastTrackAt = 0;
    this.lastTrackKey = '';
    this.pendingSave = null;
    this.saveTimer = null;
    this.sleepTimer = null;
    this.sleeping = false;
    this.visibilityBound = false;
    this.getStateFn = null;
    this.tavernCache = { data: null, at: 0 };
    this.blocked = this.loadBlocked();
    this.pruneTimer = null;
  }

  loadBlocked() {
    try {
      const raw = JSON.parse(localStorage.getItem('merobot.blocked') || '[]');
      return new Set(Array.isArray(raw) ? raw.filter(x => typeof x === 'string') : []);
    } catch { return new Set(); }
  }

  saveBlocked() {
    try { localStorage.setItem('merobot.blocked', JSON.stringify([...this.blocked])); } catch {}
  }

  toggleBlock(uid) {
    if (!uid || uid === this.uid) return false;
    if (this.blocked.has(uid)) this.blocked.delete(uid);
    else this.blocked.add(uid);
    this.saveBlocked();
    this.hooks.onPeers?.(this.peers);
    return this.blocked.has(uid);
  }

  isBlocked(uid) {
    return this.blocked.has(uid);
  }

  setStatus(next, note = '') {
    this.status = next;
    this.hooks.onStatus?.(next, note, this.onlineCount);
  }

  get onlineCount() {
    return this.status === 'online' ? 1 + this.peers.size : 1;
  }

  sanitizePeer(uid, raw) {
    if (!uid || typeof uid !== 'string' || uid === this.uid || !raw || typeof raw !== 'object') return null;
    const { allowedRegex, validColors, validPlaces, validInteriors } = this.hooks;
    const nameRaw = typeof raw.name === 'string' ? raw.name.normalize('NFC').trim() : '访客';
    const name = Array.from(nameRaw).slice(0, 10).join('') || '访客';
    const color = validColors && Object.hasOwn(validColors, raw.color) ? raw.color : 'blue';
    let message = typeof raw.message === 'string' ? raw.message.normalize('NFC').trim() : '';
    if (Array.from(message).length > 512 || (allowedRegex && !allowedRegex.test(message))) message = '';
    const place = validPlaces && Object.hasOwn(validPlaces, raw.place) ? raw.place : 'forum';
    const interior = raw.interior && validInteriors && Object.hasOwn(validInteriors, raw.interior) ? raw.interior : null;
    const x = Number.isFinite(raw.x) ? Math.max(worldBounds.minX, Math.min(worldBounds.maxX, raw.x)) : 46;
    const y = Number.isFinite(raw.y) ? Math.max(-2, Math.min(35, raw.y)) : 1.05;
    const z = Number.isFinite(raw.z) ? Math.max(worldBounds.minZ, Math.min(worldBounds.maxZ, raw.z)) : 0.5;
    const tx = Number.isFinite(raw.tx) ? Math.max(worldBounds.minX, Math.min(worldBounds.maxX, raw.tx)) : x;
    const tz = Number.isFinite(raw.tz) ? Math.max(worldBounds.minZ, Math.min(worldBounds.maxZ, raw.tz)) : z;
    const heading = Number.isFinite(raw.heading) ? raw.heading : 0;
    const sailing = Boolean(raw.sailing);
    const flying = Boolean(raw.flying);
    const moving = Boolean(raw.moving);
    const cosmetics = Array.isArray(raw.cosmetics) ? raw.cosmetics.filter(c => typeof c === 'string').slice(0, 8) : [];
    const activeStatus = typeof raw.active_status === 'string' && Object.hasOwn(STATUS_AURAS, raw.active_status) ? raw.active_status : '';
    return {
      uid, name, color, message, place, interior, x, y, z, tx, tz, heading, sailing, flying, moving, cosmetics,
      active_status: activeStatus,
      emote: typeof raw.emote === 'string' ? raw.emote : null,
      emoteAt: Number.isFinite(raw.emoteAt) ? raw.emoteAt : 0,
      lastSeen: Date.now()
    };
  }

  async connect(localProfile, getState) {
    if (!window.supabase?.createClient) {
      this.setStatus('offline', '联机模块未加载，已进入单机模式');
      return;
    }
    this.setStatus('connecting');
    try {
      this.client = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
        realtime: { params: { eventsPerSecond: 12 } }
      });

      const { data: sessionData } = await this.client.auth.getSession();
      let session = sessionData?.session ?? null;
      if (!session) {
        const { data: anonData, error: anonErr } = await this.client.auth.signInAnonymously();
        if (anonErr) throw anonErr;
        session = anonData?.session ?? null;
      }
      if (!session?.user?.id) throw new Error('No anonymous session');
      this.uid = session.user.id;

      // Sync durable cloud profile (Postgres + RLS strictly tied to auth.uid())
      const { data: row, error: readErr } = await this.client
        .from('robots')
        .select('name, color, message, place, interior, coins, auto_life, cosmetics, active_status')
        .eq('user_id', this.uid)
        .maybeSingle();
      if (!readErr && row) {
        this.hooks.onCloudProfile?.(row);
      } else {
        await this.saveCloudProfile(localProfile, null);
      }

      this.getStateFn = getState;
      this.joinChannel(getState);
      this.setupVisibilitySleep();

      clearInterval(this.pruneTimer);
      this.pruneTimer = setInterval(() => {
        if (this.status !== 'online') return;
        const now = Date.now();
        let changed = false;
        for (const [id, peer] of this.peers) {
          if (now - peer.lastSeen > 90000) {
            this.peers.delete(id);
            changed = true;
          }
        }
        if (changed) {
          this.hooks.onPeers?.(this.peers);
          this.setStatus(this.status);
        }
      }, 15000);

      const cleanup = () => {
        try { this.channel?.untrack(); } catch {}
      };
      window.addEventListener('pagehide', cleanup);
    } catch (err) {
      console.warn('[MeRobot Online] fallback to offline:', err?.message || err);
      this.setStatus('offline', '云端连接暂不可用，已进入单机模式');
    }
  }

  joinChannel(getState = this.getStateFn) {
    if (!this.client || !this.uid) return;
    if (this.channel) {
      try { this.client.removeChannel(this.channel); } catch {}
      this.channel = null;
    }
    this.sleeping = false;
    this.channel = this.client.channel(SUPABASE_CONFIG.channel, {
      config: { presence: { key: this.uid }, broadcast: { self: false, ack: false } }
    });
    this.channel
      .on('presence', { event: 'sync' }, () => this.handlePresenceSync())
      .on('presence', { event: 'leave' }, ({ key }) => {
        if (key && this.peers.delete(key)) {
          this.hooks.onPeers?.(this.peers);
          this.setStatus('online');
        }
      })
      .on('broadcast', { event: 'state' }, ({ payload }) => this.handleRemotePacket(payload))
      .on('broadcast', { event: 'emote' }, ({ payload }) => this.handleRemoteEmote(payload))
      .on('broadcast', { event: 'react' }, ({ payload }) => this.handleRemoteReaction(payload))
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          this.setStatus('online');
          const snapshot = getState?.();
          if (snapshot) {
            this.lastTrackAt = Date.now();
            this.lastTrackKey = this.intentKey(snapshot);
            await this.channel.track({ ...snapshot, uid: this.uid, ts: Date.now() });
            this.broadcastState(snapshot, true);
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          if (!this.sleeping) this.setStatus('offline', '联机连接波动，已切换单机继续游玩');
        }
      });
  }

  pauseRealtime() {
    if (this.sleeping || !this.channel) return;
    this.sleeping = true;
    try { this.channel.untrack(); } catch {}
    try { this.client?.removeChannel(this.channel); } catch {}
    this.channel = null;
    this.peers.clear();
    this.hooks.onPeers?.(this.peers);
    this.setStatus('idle');
  }

  resumeRealtime() {
    if (!this.sleeping || !this.client || !this.uid) return;
    this.setStatus('connecting');
    this.joinChannel(this.getStateFn);
  }

  setupVisibilitySleep() {
    if (this.visibilityBound) return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      clearTimeout(this.sleepTimer);
      if (document.hidden) {
        this.sleepTimer = setTimeout(() => {
          if (document.hidden && this.status === 'online') this.pauseRealtime();
        }, SUPABASE_CONFIG.idleSleepMs);
      } else if (this.sleeping) {
        this.resumeRealtime();
      }
    });
  }

  intentKey(s) {
    const tx = Math.round((Number.isFinite(s.tx) ? s.tx : s.x) * 2);
    const tz = Math.round((Number.isFinite(s.tz) ? s.tz : s.z) * 2);
    return [
      s.name, s.color, s.message, s.place, s.interior ?? '',
      s.active_status ?? '', s.moving ? 1 : 0, s.sailing ? 1 : 0, tx, tz
    ].join('|');
  }

  handlePresenceSync() {
    if (!this.channel) return;
    const state = this.channel.presenceState();
    const presentIds = new Set();
    let changed = false;
    for (const [key, metas] of Object.entries(state)) {
      if (key === this.uid) continue;
      if (presentIds.size >= SUPABASE_CONFIG.maxPeers) break;
      const latest = Array.isArray(metas) ? metas[metas.length - 1] : null;
      const clean = this.sanitizePeer(key, latest);
      if (!clean) continue;
      presentIds.add(key);
      const prev = this.peers.get(key);
      this.peers.set(key, prev ? { ...prev, ...clean, lastSeen: Date.now() } : clean);
      changed = true;
    }
    for (const id of [...this.peers.keys()]) {
      if (!presentIds.has(id)) {
        this.peers.delete(id);
        changed = true;
      }
    }
    if (changed) {
      this.hooks.onPeers?.(this.peers);
      this.setStatus(this.status);
    }
  }

  handleRemotePacket(payload) {
    const clean = this.sanitizePeer(payload?.uid, payload);
    if (!clean) return;
    if (!this.peers.has(clean.uid) && this.peers.size >= SUPABASE_CONFIG.maxPeers) return;
    const prev = this.peers.get(clean.uid);
    if (prev && clean.lastSeen - prev.lastSeen < 180) return;
    // Keep visual position continuous across room/world transitions; let renderer glide toward tx/tz
    if (prev && (prev.interior || null) === (clean.interior || null) && Math.hypot(prev.x - clean.x, prev.z - clean.z) < 280) {
      clean.x = prev.x;
      clean.z = prev.z;
    }
    this.peers.set(clean.uid, clean);
    this.hooks.onPeers?.(this.peers);
    if (!prev) this.setStatus(this.status);
  }

  handleRemoteEmote(payload) {
    const uid = payload?.uid;
    if (!uid || uid === this.uid || !this.peers.has(uid)) return;
    const kind = ['wave', 'cheer', 'rest'].includes(payload?.emote) ? payload.emote : null;
    if (!kind) return;
    this.hooks.onRemoteEmote?.(uid, kind);
  }

  handleRemoteReaction(payload) {
    if (!payload || payload.to !== this.uid || payload.from === this.uid) return;
    const kind = ['sparkle', 'coffee', 'poke'].includes(payload.kind) ? payload.kind : null;
    if (!kind) return;
    const fromName = typeof payload.fromName === 'string' ? Array.from(payload.fromName).slice(0, 10).join('') : '访客';
    this.hooks.onReaction?.(fromName, kind, payload.from);
  }

  async saveTavernNote(note) {
    if (!this.client || !this.uid) throw new Error('Offline');
    const { data, error } = await this.client
      .from('tavern_notes')
      .insert({
        author_id: this.uid,
        alias: Array.from(String(note.alias || '访客').trim()).slice(0, 16).join(''),
        color: note.color || 'blue',
        kind: ['whisper', 'observation', 'progress', 'christmas'].includes(note.kind) ? note.kind : 'whisper',
        content: Array.from(String(note.content || '').trim()).slice(0, 280).join(''),
        place: note.place || 'nexus',
        source: 'visitor'
      })
      .select('id, alias, color, kind, content, place, source, created_at')
      .single();
    if (error) throw error;
    this.tavernCache.at = 0; // Invalidate local cache so caller sees newly saved note
    return data;
  }

  async fetchTavernNotes(limit = 25, force = false) {
    const now = Date.now();
    if (!force && this.tavernCache.data && now - this.tavernCache.at < SUPABASE_CONFIG.tavernCacheMs) {
      return this.tavernCache.data;
    }
    const endpoint = `${SUPABASE_CONFIG.url}/functions/v1/turing-tavern?limit=${Math.max(1, Math.min(50, limit))}`;
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    this.tavernCache = { data, at: now };
    return data;
  }

  broadcastReaction(toUid, fromName, kind = 'sparkle') {
    if (!this.channel || !this.uid || this.status !== 'online' || !toUid) return;
    this.channel.send({
      type: 'broadcast',
      event: 'react',
      payload: { from: this.uid, fromName, to: toUid, kind }
    });
  }

  async saveCloudProfile(profile, interior = null, lifeSnap = null, immediate = false) {
    if (!this.client || !this.uid) return;
    this.pendingSave = {
      user_id: this.uid,
      name: profile.name,
      color: profile.color,
      message: profile.message || '',
      place: profile.place || 'forum',
      interior: interior || null,
      ...(lifeSnap ? {
        coins: lifeSnap.coins,
        auto_life: lifeSnap.auto_life,
        cosmetics: lifeSnap.cosmetics,
        active_status: lifeSnap.active_status ?? ''
      } : {})
    };
    const flush = async () => {
      const payload = this.pendingSave;
      this.pendingSave = null;
      if (!payload || !this.client || !this.uid) return;
      try {
        await this.client.from('robots').upsert(payload, { onConflict: 'user_id' });
        const key = `${payload.name}|${payload.color}|${payload.message}|${payload.place}|${payload.interior ?? ''}|${payload.active_status ?? ''}`;
        const now = Date.now();
        if (this.channel && this.status === 'online' && (key !== this.lastTrackKey && (immediate || now - this.lastTrackAt >= SUPABASE_CONFIG.presenceThrottleMs))) {
          this.lastTrackKey = key;
          this.lastTrackAt = now;
          this.channel.track({ ...payload, ts: now });
        }
      } catch {}
    };
    clearTimeout(this.saveTimer);
    if (immediate) return flush();
    this.saveTimer = setTimeout(flush, SUPABASE_CONFIG.saveDebounceMs);
  }

  broadcastState(snapshot, force = false) {
    if (!this.channel || !this.uid || this.status !== 'online') return;
    const now = performance.now();
    const key = this.intentKey(snapshot);
    if (!force && key === this.lastSentKey) return;
    if (!force && now - this.lastSentMove < SUPABASE_CONFIG.moveThrottleMs) return;
    this.lastSentMove = now;
    this.lastSentKey = key;
    this.channel.send({
      type: 'broadcast',
      event: 'state',
      payload: { ...snapshot, uid: this.uid, ts: Date.now() }
    });
  }

  broadcastEmote(kind) {
    if (!this.channel || !this.uid || this.status !== 'online') return;
    this.channel.send({
      type: 'broadcast',
      event: 'emote',
      payload: { uid: this.uid, emote: kind }
    });
  }
}

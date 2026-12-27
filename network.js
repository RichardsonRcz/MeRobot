'use strict';

// V4.0 Supabase Multiplayer & Cloud Save Client (public publishable key only, RLS-enforced).
const SUPABASE_CONFIG = {
  url: 'https://djrcjazhlomofjoamczl.supabase.co',
  key: 'sb_publishable_E73eCzRcph7YhNeFhpnCGQ_GaU1xnZX',
  channel: 'xinghai:world',
  publicChatChannel: 'xinghai:chat',
  maxPeers: 30,
  moveThrottleMs: 10000,
  presenceThrottleMs: 5000,
  saveDebounceMs: 2500,
  saveIntervalMs: 15000,
  idleSleepMs: 45000,
  tavernCacheMs: 60000
};

const DM_PREFIX = 'merobot.dm.';
const DM_MAX_HISTORY = 60;

class OnlineWorld {
  constructor(hooks = {}) {
    this.hooks = hooks; // { onStatus, onPeers, onRemoteEmote, onCloudProfile, onDmInvite, onDmMessage, onPublicMessage, allowedRegex, validColors, validPlaces, validInteriors }
    this.client = null;
    this.channel = null;
    this.dmChannel = null;
    this.dmPeerUid = null;
    this.dmReady = false;
    this.dmPeerReady = false;
    this.dmPulling = false;
    this.dmInvited = new Set();
    this.dmPending = new Map();
    this.dmUnread = new Set();
    this.dmSenders = new Map();
    this.publicChatChannel = null;
    this.publicChatOn = false;
    this.uid = null;
    this.status = 'offline'; // 'offline' | 'connecting' | 'online' | 'idle'
    this.peers = new Map();
    this.lastSentMove = 0;
    this.lastSentKey = '';
    this.lastTrackAt = 0;
    this.lastTrackKey = '';
    this.saveReady = false;
    this.saveState = '单机模式';
    this.lastWrite = 0;
    this.failures = 0;
    this.legacyRooms = new Set();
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
    this.saveReady=false;
    const initialProfile=this.hooks.profileId?.();
    const initialName=JSON.stringify(localProfile);
    this.setStatus('connecting');
    this.reportSave('读取云档中');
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
      if (readErr) throw readErr; // An unreadable row must never be treated as a new profile.
      this.saveReady = true;
      const pending = this.readPending();
      if (initialProfile!==this.hooks.profileId?.() || initialName!==JSON.stringify(localProfile)) {
        // Don't restore a delayed read into a different local guest or overwrite edits made during login.
        this.reportSave('已保留本机改动');
      } else if (pending) {
        this.hooks.onCloudProfile?.(pending);
        this.saveCloudProfile(pending,pending.interior,pending);
      } else if (row) {
        this.lastSaved = JSON.stringify(this.profilePayload(row,row.interior,row));
        this.hooks.onCloudProfile?.(row);
        this.reportSave('云档已读取');
      } else {
        this.saveCloudProfile(localProfile, getState()?.interior, this.hooks.lifeSnapshot?.());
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
      this.saveReady=false;
      this.reportSave('云端不可用，保留本机进度');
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
      .on('broadcast', { event: 'dm_open' }, ({ payload }) => this.handleDmInvite(payload))
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          this.setStatus('online');
          this.pullDmInbox();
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
    this.closeDmChannel();
    if (this.publicChatChannel) {
      try { this.client?.removeChannel(this.publicChatChannel); } catch {}
      this.publicChatChannel = null;
    }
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
    if (this.publicChatOn) this.setPublicChat(true);
  }

  setupVisibilitySleep() {
    if (this.visibilityBound) return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      clearTimeout(this.sleepTimer);
      if (document.hidden) {
        if (this.failures<2) this.flushSave();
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

  cleanChatText(raw, maxLen) {
    if (typeof raw !== 'string') return '';
    return raw.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  }

  newMsgId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  loadDmHistory(peerUid) {
    if (!peerUid) return [];
    try {
      const list = JSON.parse(localStorage.getItem(DM_PREFIX + peerUid) || '[]');
      return Array.isArray(list) ? list.slice(-DM_MAX_HISTORY) : [];
    } catch { return []; }
  }

  appendDmHistory(peerUid, entry) {
    if (!peerUid || !entry) return [];
    const list = this.loadDmHistory(peerUid);
    if (entry.id && list.some(m => m.id === entry.id)) return list;
    list.push(entry);
    const trimmed = list.slice(-DM_MAX_HISTORY);
    try { localStorage.setItem(DM_PREFIX + peerUid, JSON.stringify(trimmed)); } catch {}
    return trimmed;
  }

  async pullDmInbox(peerUid = null) {
    if (!this.client || !this.uid || this.dmPulling) return 0;
    this.dmPulling = true;
    let received = 0;
    try {
      let query = this.client
        .from('dm_messages')
        .select('id, sender_id, sender_name, sender_color, body, created_at')
        .eq('recipient_id', this.uid)
        .order('created_at', { ascending: true })
        .limit(60);
      if (peerUid) query = query.eq('sender_id', peerUid);
      const { data, error } = await query;
      if (error || !Array.isArray(data) || !data.length) return 0;
      const ackIds = [];
      for (const row of data) {
        ackIds.push(row.id);
        if (!row.sender_id || row.sender_id === this.uid || this.isBlocked(row.sender_id)) continue;
        const text = this.cleanChatText(row.body, 280);
        if (!text) continue;
        const fromName = this.cleanChatText(row.sender_name, 10) || '访客';
        const color = this.hooks.validColors && Object.hasOwn(this.hooks.validColors, row.sender_color) ? row.sender_color : 'blue';
        const entry = {
          id: row.id,
          self: false,
          from: row.sender_id,
          fromName,
          text,
          ts: Date.parse(row.created_at) || Date.now()
        };
        this.appendDmHistory(row.sender_id, entry);
        this.dmSenders.set(row.sender_id, { name: fromName, color });
        if (this.dmPeerUid !== row.sender_id) this.dmUnread.add(row.sender_id);
        received++;
        this.hooks.onDmMessage?.(row.sender_id, entry);
      }
      if (ackIds.length) {
        await this.client.from('dm_messages').delete().in('id', ackIds);
      }
    } catch (err) {
      console.warn('[MeRobot DM] inbox pull failed:', err?.message || err);
    } finally {
      this.dmPulling = false;
    }
    return received;
  }

  dmChannelName(peerUid) {
    return 'dm:' + [this.uid, peerUid].sort().join('_');
  }

  handleDmInvite(payload) {
    if (!payload || payload.to !== this.uid || !payload.from || payload.from === this.uid) return;
    if (this.isBlocked(payload.from)) return;
    const fromName = this.cleanChatText(payload.fromName, 10) || '访客';
    const fromColor = this.hooks.validColors && Object.hasOwn(this.hooks.validColors, payload.fromColor) ? payload.fromColor : 'blue';
    this.dmSenders.set(payload.from, { name: fromName, color: fromColor });
    if (this.dmPeerUid !== payload.from) this.dmUnread.add(payload.from);
    this.pullDmInbox(payload.from);
    this.hooks.onDmInvite?.(payload.from, fromName, fromColor);
  }

  openDmChannel(peerUid) {
    if (!this.client || !this.uid || !peerUid || peerUid === this.uid || this.status !== 'online') return false;
    this.dmUnread.delete(peerUid);
    if (this.dmPeerUid === peerUid && this.dmChannel) return true;
    this.closeDmChannel();
    this.dmPeerUid = peerUid;
    this.dmReady = false;
    this.dmPeerReady = false;
    this.dmChannel = this.client.channel(this.dmChannelName(peerUid), {
      config: { broadcast: { self: false, ack: false } }
    });
    this.dmChannel
      .on('broadcast', { event: 'dm_msg' }, ({ payload }) => {
        if (!payload || payload.from !== peerUid || this.isBlocked(peerUid)) return;
        const text = this.cleanChatText(payload.text, 280);
        if (!text) return;
        const entry = {
          id: typeof payload.id === 'string' ? payload.id : undefined,
          self: false,
          from: peerUid,
          fromName: this.cleanChatText(payload.fromName, 10) || '访客',
          text,
          ts: Number.isFinite(payload.ts) ? payload.ts : Date.now()
        };
        this.appendDmHistory(peerUid, entry);
        this.hooks.onDmMessage?.(peerUid, entry);
      })
      .on('broadcast', { event: 'dm_ready' }, ({ payload }) => {
        if (!payload || payload.from !== peerUid) return;
        this.dmPeerReady = true;
        this.flushPendingDm(peerUid);
      })
      .subscribe(status => {
        if (status === 'SUBSCRIBED') {
          this.dmReady = true;
          this.dmChannel?.send({ type: 'broadcast', event: 'dm_ready', payload: { from: this.uid } });
          if (this.dmPeerReady) this.flushPendingDm(peerUid);
        }
      });
    return true;
  }

  closeDmChannel() {
    if (this.dmChannel) {
      try { this.client?.removeChannel(this.dmChannel); } catch {}
      this.dmChannel = null;
    }
    this.dmPeerUid = null;
    this.dmReady = false;
    this.dmPeerReady = false;
  }

  flushPendingDm(peerUid) {
    const queue = this.dmPending.get(peerUid);
    if (!queue?.length || !this.dmChannel || !this.dmReady || !this.dmPeerReady) return;
    this.dmPending.delete(peerUid);
    for (const msg of queue) {
      this.dmChannel.send({ type: 'broadcast', event: 'dm_msg', payload: msg });
    }
  }

  sendDmMessage(peerUid, fromProfile, rawText) {
    const text = this.cleanChatText(rawText, 280);
    if (!text || !peerUid || peerUid === this.uid) return { ok: false, reason: 'empty' };
    if (this.isBlocked(peerUid)) return { ok: false, reason: 'blocked' };
    const id = this.newMsgId();
    const ts = Date.now();
    const entry = { id, self: true, from: this.uid, fromName: fromProfile.name, text, ts };
    this.appendDmHistory(peerUid, entry);
    if (this.status !== 'online' || !this.client || !this.uid) return { ok: false, reason: 'offline', entry };

    const packet = { id, from: this.uid, fromName: fromProfile.name, text, ts };
    const shouldKnock = !this.dmInvited.has(peerUid);
    if (shouldKnock) this.dmInvited.add(peerUid);

    const notifyPeer = () => {
      if (shouldKnock && this.channel) {
        this.channel.send({
          type: 'broadcast',
          event: 'dm_open',
          payload: { from: this.uid, to: peerUid, fromName: fromProfile.name, fromColor: fromProfile.color }
        });
      }
      if (this.dmChannel && this.dmPeerUid === peerUid && this.dmReady && this.dmPeerReady) {
        this.dmChannel.send({ type: 'broadcast', event: 'dm_msg', payload: packet });
      } else {
        const q = this.dmPending.get(peerUid) || [];
        q.push(packet);
        this.dmPending.set(peerUid, q.slice(-10));
        if (!this.dmChannel || this.dmPeerUid !== peerUid) this.openDmChannel(peerUid);
      }
    };

    // Persist to Supabase inbox first so peer receives message #1 even if dialog is closed or sender leaves
    this.client.from('dm_messages').insert({
      id,
      sender_id: this.uid,
      recipient_id: peerUid,
      sender_name: fromProfile.name,
      sender_color: fromProfile.color,
      body: text
    }).then(({ error }) => {
      if (error) console.warn('[MeRobot DM] inbox insert failed:', error.message);
      notifyPeer();
    }, err => {
      console.warn('[MeRobot DM] inbox insert error:', err?.message || err);
      notifyPeer();
    });
    return { ok: true, entry };
  }

  setPublicChat(enabled) {
    this.publicChatOn = Boolean(enabled);
    if (!this.publicChatOn) {
      if (this.publicChatChannel) {
        try { this.client?.removeChannel(this.publicChatChannel); } catch {}
        this.publicChatChannel = null;
      }
      return false;
    }
    if (!this.client || !this.uid || this.status !== 'online' || this.publicChatChannel) return this.publicChatOn;
    this.publicChatChannel = this.client.channel(SUPABASE_CONFIG.publicChatChannel, {
      config: { broadcast: { self: false, ack: false } }
    });
    this.publicChatChannel
      .on('broadcast', { event: 'pub_msg' }, ({ payload }) => {
        if (!payload || !payload.from || payload.from === this.uid || this.isBlocked(payload.from)) return;
        const text = this.cleanChatText(payload.text, 160);
        if (!text) return;
        this.hooks.onPublicMessage?.({
          self: false,
          from: payload.from,
          fromName: this.cleanChatText(payload.fromName, 10) || '访客',
          color: this.hooks.validColors && Object.hasOwn(this.hooks.validColors, payload.color) ? payload.color : 'blue',
          text,
          ts: Number.isFinite(payload.ts) ? payload.ts : Date.now()
        });
      })
      .subscribe();
    return true;
  }

  sendPublicMessage(fromProfile, rawText) {
    const text = this.cleanChatText(rawText, 160);
    if (!text) return { ok: false, reason: 'empty' };
    if (!this.publicChatOn || !this.publicChatChannel || this.status !== 'online') return { ok: false, reason: 'off' };
    const ts = Date.now();
    const packet = { from: this.uid, fromName: fromProfile.name, color: fromProfile.color, text, ts };
    this.publicChatChannel.send({ type: 'broadcast', event: 'pub_msg', payload: packet });
    return { ok: true, entry: { ...packet, self: true } };
  }

  broadcastReaction(toUid, fromName, kind = 'sparkle') {
    if (!this.channel || !this.uid || this.status !== 'online' || !toUid) return;
    this.channel.send({
      type: 'broadcast',
      event: 'react',
      payload: { from: this.uid, fromName, to: toUid, kind }
    });
  }

  reportSave(label) {
    this.saveState=label;
    this.hooks.onSaveState?.(label);
  }

  profilePayload(profile,interior,life) {
    return {
      user_id:this.uid, name:profile.name, color:profile.color,
      message:profile.message || '', place:profile.place || 'forum', interior:interior || null,
      ...(life ? {coins:life.coins, auto_life:life.auto_life,
        cosmetics:life.cosmetics, active_status:life.active_status ?? ''} : {})
    };
  }

  get pendingKey() { return 'merobot.pending.'+this.uid+'.'+this.hooks.profileId?.(); }

  readPending() {
    try {
      const p=JSON.parse(localStorage.getItem(this.pendingKey));
      if (p?.user_id===this.uid && this.hooks.validLocal?.(p)) return this.profilePayload(p,p.interior,p);
    } catch {}
    return null;
  }

  saveCloudProfile(profile,interior=null,life=null) {
    if (!this.client || !this.uid || !this.saveReady) return;
    const payload=this.profilePayload(profile,interior,life);
    const key=JSON.stringify(payload);
    if (this.pendingSave?.key===key || (!this.pendingSave && key===this.lastSaved)) return;
    const storage=this.pendingKey;
    this.pendingSave={payload,key,storage};
    try { localStorage.setItem(storage,key); } catch {}
    this.reportSave('等待同步');
    this.queueSave();
  }

  queueSave() {
    clearTimeout(this.saveTimer);
    const wait=Math.max(SUPABASE_CONFIG.saveDebounceMs,
      this.lastWrite+SUPABASE_CONFIG.saveIntervalMs*2**this.failures-Date.now());
    this.saveTimer=setTimeout(()=>this.flushSave(),wait);
  }

  async flushSave() {
    if (!this.pendingSave || this.writing || !this.saveReady) return;
    if (Date.now()-this.lastWrite<SUPABASE_CONFIG.saveIntervalMs*2**this.failures) {
      this.queueSave();
      return;
    }
    clearTimeout(this.saveTimer);
    const entry=this.pendingSave;
    const {payload,key,storage}=entry;
    this.writing=true;
    try {
      if (key!==this.lastSaved) {
        this.lastWrite=Date.now();
        const send=()=>this.client.from('robots').upsert(
          this.legacyRooms.has(payload.interior)?{...payload,interior:null}:payload,{onConflict:'user_id'});
        let {error}=await send();
        if (payload.interior && !this.legacyRooms.has(payload.interior) &&
            error?.code==='23514' && error.message?.includes('robots_interior_valid')) {
          this.legacyRooms.add(payload.interior);
          ({error}=await send());
        }
        if (error) throw error;
        this.lastSaved=key;
      }
      this.failures=0;
      if (this.pendingSave===entry) {
        this.pendingSave=null;
        try { if (localStorage.getItem(storage)===key) localStorage.removeItem(storage); } catch {}
        this.reportSave(this.legacyRooms.has(payload.interior)?'进度已同步，云端暂不支持此房间':'进度已同步');
        const state=this.getStateFn?.();
        if (state && this.channel && this.status==='online' && this.intentKey(state)!==this.lastTrackKey &&
            Date.now()-this.lastTrackAt>=SUPABASE_CONFIG.presenceThrottleMs) {
          this.lastTrackKey=this.intentKey(state);
          this.lastTrackAt=Date.now();
          this.channel.track({...state,uid:this.uid,ts:this.lastTrackAt});
        }
      }
    } catch (error) {
      this.failures=Math.min(2,this.failures+1);
      if (error?.code?.startsWith?.('23') || error?.code==='42501') this.failures=2;
      this.reportSave(this.failures===1?'保存失败，稍后重试':'云档未同步，保留本机进度');
    } finally {
      this.writing=false;
      if (this.pendingSave && (this.pendingSave!==entry || this.failures<2)) this.queueSave();
    }
  }

  broadcastState(snapshot, force = false) {
    if (!this.channel || !this.uid || this.status !== 'online') return;
    const now = performance.now();
    const key = this.intentKey(snapshot);
    if (key === this.lastSentKey || (this.lastSentMove && now-this.lastSentMove<1200)) return;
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

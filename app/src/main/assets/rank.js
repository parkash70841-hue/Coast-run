/* Coast Run v16 — Dual-Mode Offline + Online Ranking System (Career RP, MMR, Local Leaderboards & Sync Queue) */
(function(){
  'use strict';

  const TIERS = [
    { name: 'Bronze',   min: 0,    color: '#cd7f32', badge: '🥉' },
    { name: 'Silver',   min: 300,  color: '#c0c8d8', badge: '🥈' },
    { name: 'Gold',     min: 700,  color: '#ffd24d', badge: '🥇' },
    { name: 'Platinum', min: 1200, color: '#35d6ff', badge: '💠' },
    { name: 'Diamond',  min: 1900, color: '#a86bff', badge: '💎' },
    { name: 'Legend',   min: 2800, color: '#ff5e8a', badge: '👑' }
  ];

  function genId() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function ensureRank() {
    if (!S.rank || typeof S.rank !== 'object') {
      S.rank = {
        rp: 0,
        mmr: 1000,
        peakMmr: 1000,
        wins: 0,
        losses: 0,
        streak: 0,
        boards: {},
        history: [],
        queue: [],
        lastSync: 0
      };
    }
    const r = S.rank;
    if (!Number.isFinite(+r.rp)) r.rp = 0;
    if (!Number.isFinite(+r.mmr)) r.mmr = 1000;
    if (!Number.isFinite(+r.peakMmr)) r.peakMmr = r.mmr;
    if (!Number.isFinite(+r.wins)) r.wins = 0;
    if (!Number.isFinite(+r.losses)) r.losses = 0;
    if (!Number.isFinite(+r.streak)) r.streak = 0;
    if (!r.boards || typeof r.boards !== 'object') r.boards = {};
    if (!Array.isArray(r.history)) r.history = [];
    if (!Array.isArray(r.queue)) r.queue = [];
    return r;
  }

  function getTier(rp) {
    let idx = 0;
    for (let i = 0; i < TIERS.length; i++) {
      if (rp >= TIERS[i].min) idx = i;
    }
    const cur = TIERS[idx];
    const next = TIERS[idx + 1] || null;
    const pct = next ? Math.max(0, Math.min(100, ((rp - cur.min) / (next.min - cur.min)) * 100)) : 100;
    return { cur, next, pct, idx };
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function recordMatch(ev) {
    const r = ensureRank();
    const isWin = ev.place === 1 && ev.total > 1;
    const online = !!ev.online;
    const mult = online ? 1.0 : 0.65;

    const prevTier = getTier(r.rp);
    // Career RP with Rank Minus penalty on poor finishes / losses
    let rpGain = 0;
    if (ev.total <= 1) {
      rpGain = Math.round((20 + (ev.diff || 0) * 6) * mult);
    } else if (ev.mode === 'arena') {
      const k = ev.kills || 0;
      if (isWin) rpGain = Math.round((45 + k * 10) * mult);
      else if (ev.place <= Math.ceil(ev.total / 2)) rpGain = Math.round((12 + k * 6) * mult);
      else rpGain = -Math.round(Math.max(8, (ev.place - Math.ceil(ev.total / 2)) * 14 - k * 3) * mult);
    } else {
      if (isWin) rpGain = Math.round((40 + (ev.diff || 0) * 10) * mult);
      else if (ev.place === 2 && ev.total >= 3) rpGain = Math.round((18 + (ev.diff || 0) * 6) * mult);
      else if (ev.place === ev.total) rpGain = -Math.round((26 - (ev.diff || 0) * 2) * mult);
      else if (ev.place > Math.ceil(ev.total / 2)) rpGain = -Math.round((14 + (ev.place - Math.ceil(ev.total / 2)) * 6) * mult);
      else rpGain = Math.round(6 * mult);
    }

    // Streak bonus
    if (isWin) {
      r.wins++;
      r.streak = Math.max(0, r.streak) + 1;
      if (r.streak >= 2) rpGain += Math.min(40, r.streak * 6);
    } else {
      r.losses++;
      r.streak = 0;
    }

    // Elo-style MMR delta (softer locally offline so players aren't punished harshly vs AI)
    const exp = 0.5;
    const score = ev.total <= 1 ? 0.6 : Math.max(0, Math.min(1, (ev.total - ev.place) / (ev.total - 1)));
    const K = online ? 32 : 16;
    const mmrDelta = Math.round(K * (score - exp));

    r.rp = Math.max(0, Math.round(r.rp + rpGain));
    r.mmr = Math.max(100, Math.round(r.mmr + mmrDelta));
    if (r.mmr > r.peakMmr) r.peakMmr = r.mmr;

    const entry = {
      id: genId(),
      ts: Date.now(),
      player: String(S.name || 'Driver').slice(0, 14),
      tag: typeof S.tag === 'string' ? S.tag : '',
      mode: ev.mode,
      mapId: ev.mapId,
      mapName: ev.mapName,
      place: ev.place,
      total: ev.total,
      value: ev.value,     // time in seconds (race) or score/KOs (arena)
      valueLabel: ev.valueLabel,
      rpDelta: rpGain,
      mmrDelta,
      online,
      synced: false
    };
    entry.sig = simpleHash(`${entry.id}|${entry.player}|${entry.mode}|${entry.mapId}|${entry.value}|${entry.ts}`);

    // Update deterministic local top-5 leaderboard
    const boardKey = `${ev.mode}:${ev.mapId}`;
    if (!Array.isArray(r.boards[boardKey])) r.boards[boardKey] = [];
    r.boards[boardKey].push({
      id: entry.id,
      player: entry.player,
      car: S.car || 'Sunburst',
      value: ev.value,
      valueLabel: ev.valueLabel,
      ts: entry.ts,
      online
    });
    if (ev.mode === 'race') {
      r.boards[boardKey].sort((a, b) => (a.value - b.value) || (a.ts - b.ts));
    } else {
      r.boards[boardKey].sort((a, b) => (b.value - a.value) || (a.ts - b.ts));
    }
    r.boards[boardKey] = r.boards[boardKey].slice(0, 5);

    // Keep recent 30 matches
    r.history.unshift(entry);
    if (r.history.length > 30) r.history.length = 30;

    // Append to offline write-ahead sync queue
    r.queue.push(entry);
    if (r.queue.length > 100) r.queue.shift();

    save();
    // Opportunistic background sync when online
    if (navigator.onLine) setTimeout(() => syncRank(false), 600);
    const newTier = getTier(r.rp);
    const tierChange = newTier.idx > prevTier.idx ? 'up' : (newTier.idx < prevTier.idx ? 'down' : '');
    return { rpGain, mmrDelta, entry, tier: newTier, tierChange };
  }

  let _syncing = false;
  let _syncMsg = '';
  let _selBoard = '';

  function syncEndpoint() {
    if (location.protocol === 'http:' || location.protocol === 'https:') return '/api/rank/sync';
    return 'https://coast-run.onrender.com/api/rank/sync';
  }

  async function syncRank(manual) {
    const r = ensureRank();
    if (_syncing) return;
    if (!navigator.onLine) {
      _syncMsg = 'Offline — saved locally';
      if (manual && typeof say === 'function') say('Offline: progress saved locally', 1400);
      return;
    }
    if (!r.queue.length) {
      _syncMsg = 'Up to date';
      if (manual && typeof say === 'function') say('Rank already synced', 1200);
      return;
    }
    _syncing = true;
    _syncMsg = 'Syncing…';
    const batch = r.queue.slice(0, 25);
    try {
      const res = await fetch(syncEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player: S.name || 'Driver',
          tag: S.tag || '',
          rp: r.rp,
          mmr: r.mmr,
          events: batch
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const ackIds = new Set(Array.isArray(data.acceptedIds) ? data.acceptedIds : batch.map(e => e.id));
      r.queue = r.queue.filter(e => !ackIds.has(e.id));
      r.history.forEach(h => { if (ackIds.has(h.id)) h.synced = true; });
      r.lastSync = Date.now();
      save();
      _syncMsg = r.queue.length ? `${r.queue.length} queued` : 'Synced';
      if (manual && typeof say === 'function') say('Rank synced!', 1200);
    } catch (_) {
      _syncMsg = `Local-only (${r.queue.length} queued)`;
      if (manual && typeof say === 'function') say('Server unreachable — kept locally', 1500);
    } finally {
      _syncing = false;
      if ($('panel')?.style.display === 'block' && $('panel').querySelector('.cr-rank-wrap')) {
        renderRankPanel();
      }
    }
  }

  /* ---------- CSS for Rank Panel ---------- */
  const css = `
  .cr-rank-wrap { display: flex; flex-direction: column; gap: 10px; }
  .cr-rank-hero {
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    background: linear-gradient(135deg, rgba(20,38,72,0.88), rgba(8,14,30,0.94));
    border: 1px solid var(--rk-c, #35d6ff);
    border-radius: 12px; padding: 12px 14px;
  }
  .cr-rank-tier { display: flex; align-items: center; gap: 10px; }
  .cr-rank-ico { font-size: 32px; line-height: 1; }
  .cr-rank-name { font-size: 20px; font-weight: 900; letter-spacing: 1px; color: var(--rk-c, #35d6ff); }
  .cr-rank-sub { font-size: 11px; color: #b9d2ef; }
  .cr-rank-bar { height: 7px; border-radius: 6px; background: rgba(255,255,255,0.12); overflow: hidden; margin-top: 6px; width: 100%; }
  .cr-rank-bar i { display: block; height: 100%; background: var(--rk-c, #35d6ff); }
  .cr-rank-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .cr-rank-stats div { background: rgba(255,255,255,0.06); border-radius: 8px; padding: 8px 6px; text-align: center; }
  .cr-rank-stats b { display: block; font-size: 16px; color: #35d6ff; }
  .cr-rank-stats span { font-size: 10px; opacity: 0.78; }
  .cr-rank-sync {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    font-size: 12px; background: rgba(255,255,255,0.05); border-radius: 8px; padding: 7px 10px;
  }
  .cr-rank-tabs { display: flex; gap: 5px; flex-wrap: wrap; }
  .cr-rank-tabs button { padding: 5px 9px; font-size: 11px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #eaf6ff; cursor: pointer; }
  .cr-rank-tabs button.on { background: #35d6ff; color: #071322; border-color: #35d6ff; font-weight: 800; }
  .cr-rank-sec { font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #8ecfff; margin-top: 2px; font-weight: 800; }
  .cr-rank-delta { font-size: 11px; font-weight: 800; }
  .cr-rank-pos { color: #67f2a8; }
  .cr-rank-neg { color: #ff7b7b; }
  `;
  document.head.insertAdjacentHTML('beforeend', `<style id="cr-rank-css">${css}</style>`);

  function renderRankPanel() {
    const r = ensureRank();
    const t = getTier(r.rp);
    const boardKeys = Object.keys(r.boards);
    if (!_selBoard || !r.boards[_selBoard]) {
      _selBoard = boardKeys[0] || (typeof MAPS !== 'undefined' && MAPS[0] ? 'race:' + MAPS[0].id : 'race:J');
    }
    const entries = r.boards[_selBoard] || [];
    const syncLabel = _syncMsg || (r.queue.length ? `${r.queue.length} queued (offline)` : (r.lastSync ? 'Synced' : 'Local-only'));

    const html = `
    <div class="cr-rank-wrap" style="--rk-c:${t.cur.color}">
      <div class="cr-rank-hero">
        <div class="cr-rank-tier">
          <div class="cr-rank-ico">${t.cur.badge}</div>
          <div>
            <div class="cr-rank-name">${t.cur.name.toUpperCase()}</div>
            <div class="cr-rank-sub">${r.rp} RP${t.next ? ` · ${t.next.min - r.rp} RP to ${t.next.name}` : ' · MAX TIER'}</div>
          </div>
        </div>
        <div style="text-align:right">
          <div style="font-size:20px;font-weight:900;color:#fff">${r.mmr} MMR</div>
          <div class="cr-rank-sub">Peak ${r.peakMmr}</div>
        </div>
        <div class="cr-rank-bar"><i style="width:${t.pct.toFixed(1)}%"></i></div>
      </div>

      <div class="cr-rank-stats">
        <div><b>${r.wins}</b><span>Wins</span></div>
        <div><b>${r.losses}</b><span>Losses</span></div>
        <div><b>${r.streak}</b><span>Streak</span></div>
        <div><b>${r.queue.length}</b><span>Queued</span></div>
      </div>

      <div class="cr-rank-sync">
        <span>Status: <b>${esc(syncLabel)}</b></span>
        <button data-a="ranksync" type="button">Sync Now</button>
      </div>

      <div class="cr-rank-sec">Local Leaderboards (Top 5)</div>
      <div class="cr-rank-tabs">
        ${(boardKeys.length ? boardKeys : [_selBoard]).map(k => {
          const [m, id] = k.split(':');
          const mObj = typeof MAPS !== 'undefined' ? MAPS.find(x => x.id === id) : null;
          const lbl = m === 'arena' ? `Arena: ${id}` : (mObj ? mObj.n : `Track ${id}`);
          return `<button type="button" data-a="ranktab:${esc(k)}" class="${k === _selBoard ? 'on' : ''}">${esc(lbl)}</button>`;
        }).join('')}
      </div>
      ${entries.length
        ? entries.map((e, i) => row(`${i + 1}. ${esc(e.player)} <small style="opacity:.7">${esc(e.car)}${e.online ? ' · 🌐' : ' · 📱'}</small>`, `<b>${esc(e.valueLabel)}</b>`)).join('')
        : '<div class="it"><span>No local runs yet — finish a race to appear here!</span></div>'
      }

      <div class="cr-rank-sec">Recent Matches</div>
      ${r.history.length
        ? r.history.slice(0, 6).map(h => {
            const cls = h.mmrDelta >= 0 ? 'cr-rank-pos' : 'cr-rank-neg';
            const sign = h.mmrDelta >= 0 ? '+' : '';
            return row(
              `${esc(h.mapName)} · #${h.place}/${h.total} <small style="opacity:.7">${h.synced ? '✓' : 'local'}</small>`,
              `<span class="cr-rank-delta"><span class="${h.rpDelta >= 0 ? 'cr-rank-pos' : 'cr-rank-neg'}">${h.rpDelta >= 0 ? '+' : ''}${h.rpDelta} RP</span> · <span class="${cls}">${sign}${h.mmrDelta} MMR</span></span>`
            );
          }).join('')
        : '<div class="it"><span>Play a solo race, friend room, or arena match to build your rank.</span></div>'
      }
    </div>`;
    show('Rank & Leaderboards', html);
  }

  /* ---------- Register Panel & Nav Button ---------- */
  if (typeof PANELS !== 'undefined') PANELS.rank = renderRankPanel;

  const nav = $('nav');
  if (nav && !nav.querySelector('[data-a="rank"]')) {
    const profBtn = nav.querySelector('[data-a="prof"]');
    const btnHtml = `<button data-a="rank">Rank</button>`;
    if (profBtn) profBtn.insertAdjacentHTML('afterend', btnHtml);
    else nav.insertAdjacentHTML('beforeend', btnHtml);
  }

  $('stage').addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const raw = b.dataset.a || '';
    if (raw === 'rank') renderRankPanel();
    else if (raw === 'ranksync') syncRank(true);
    else if (raw.startsWith('ranktab:')) { _selBoard = raw.slice(8); renderRankPanel(); }
  });

  /* ---------- Hook finish() & arenaEnd() ---------- */
  if (typeof finish === 'function') {
    const _origFinish = finish;
    finish = function() {
      const p = typeof place_ === 'function' ? place_() : 1;
      const n = (typeof rivals !== 'undefined' ? rivals.length : 0) + 1;
      const m = (typeof MAPS !== 'undefined' && MAPS[map]) ? MAPS[map] : { id: 'J', n: 'Track' };
      const tVal = typeof time !== 'undefined' ? time : 0;
      const isOnline = typeof NET !== 'undefined' && !!NET.racing;
      _origFinish();
      const res = recordMatch({
        mode: 'race',
        mapId: m.id,
        mapName: m.n,
        place: p,
        total: n,
        value: +tVal.toFixed(2),
        valueLabel: tVal.toFixed(2) + ' s',
        diff: typeof diff !== 'undefined' ? diff : 0,
        online: isOnline
      });
      const sign = res.mmrDelta >= 0 ? '+' : '';
      const pEl = $('panel')?.querySelector('p');
      if (pEl) {
        pEl.insertAdjacentHTML('beforeend',
          `<br><b style="color:${res.tier.cur.color}">${res.tier.cur.badge} ${res.tier.cur.name}</b> · <span style="color:${res.rpGain>=0?'#67f2a8':'#ff7b7b'};font-weight:800">${res.rpGain>=0?'+':''}${res.rpGain} RP</span> · ${sign}${res.mmrDelta} MMR${res.tierChange==='up'?' · ▲ PROMOTED!':res.tierChange==='down'?' · ▼ DEMOTED':''} ${navigator.onLine ? '(syncing)' : '(saved offline)'}`
        );
      }
    };
  }

  if (typeof arenaEnd === 'function') {
    const _origArenaEnd = arenaEnd;
    arenaEnd = function() {
      const sortVal = f => AR.mode === 'koth' ? f.pts : (AR.mode === 'lms' ? (f.lives * 1000 + f.score * 10 - f.deaths) : f.score * 100 - f.deaths);
      const rank_ = AR.f.slice().sort((a, b) => sortVal(b) - sortVal(a));
      const me2 = me_();
      const p = rank_.indexOf(me2) + 1;
      const kills = me2 ? me2.score : 0;
      const modeName = (typeof ARENA_MODES !== 'undefined' && ARENA_MODES[AR.mode]) ? ARENA_MODES[AR.mode].name : AR.mode;
      _origArenaEnd();
      const res = recordMatch({
        mode: 'arena',
        mapId: AR.mode || 'ffa',
        mapName: modeName,
        place: p,
        total: rank_.length,
        value: AR.mode === 'koth' ? Math.round(me2?.pts || 0) : kills,
        valueLabel: AR.mode === 'koth' ? `${Math.round(me2?.pts || 0)} pts` : `${kills} KO`,
        kills,
        online: !!AR.online
      });
      const sign = res.mmrDelta >= 0 ? '+' : '';
      const pEl = $('panel')?.querySelector('p');
      if (pEl) {
        pEl.insertAdjacentHTML('beforeend',
          `<br><b style="color:${res.tier.cur.color}">${res.tier.cur.badge} ${res.tier.cur.name}</b> · <span style="color:${res.rpGain>=0?'#67f2a8':'#ff7b7b'};font-weight:800">${res.rpGain>=0?'+':''}${res.rpGain} RP</span> · ${sign}${res.mmrDelta} MMR${res.tierChange==='up'?' · ▲ PROMOTED!':res.tierChange==='down'?' · ▼ DEMOTED':''}`
        );
      }
    };
  }

  /* ---------- Backup integration ---------- */
  if (window.CRBackup && typeof window.CRBackup.createPayload === 'function') {
    const _origCreate = window.CRBackup.createPayload;
    window.CRBackup.createPayload = function() {
      const p = _origCreate();
      if (p && p.data) p.data.rank = ensureRank();
      return p;
    };
    const _origApply = window.CRBackup.applyPayload;
    window.CRBackup.applyPayload = function(input) {
      const out = _origApply(input);
      if (out && out.ok) {
        try {
          const obj = typeof input === 'string' ? JSON.parse(input) : input;
          const d = (obj && obj.data && typeof obj.data === 'object') ? obj.data : obj;
          if (d && d.rank && typeof d.rank === 'object') {
            S.rank = d.rank;
            ensureRank();
            save();
          }
        } catch (_) {}
      }
      return out;
    };
  }

  /* ---------- Auto-sync on reconnect ---------- */
  addEventListener('online', () => setTimeout(() => syncRank(false), 1200));

  window.CRRank = { get: ensureRank, getTier, sync: syncRank, recordMatch, open: renderRankPanel };
  ensureRank();
})();

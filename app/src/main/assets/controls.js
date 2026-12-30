/* Coast Run v15 — Hold-type Nitro, Esports Race Buttons, Saved Settings, In-Match Settings & Customize Buttons */
(function(){
  'use strict';

  /* ---------- 1. CSS: Upgraded Race Buttons, In-Match Settings, HUD Editor ---------- */
  const css = `
  /* Upgraded tactile esports race controls */
  .pad {
    position: absolute;
    bottom: 18px;
    width: 78px;
    height: 78px;
    padding: 0;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.22);
    background: radial-gradient(circle at 35% 30%, rgba(28,44,82,0.82), rgba(7,12,26,0.92));
    box-shadow: 0 8px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.22);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #eaf6ff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    font-weight: 800;
    letter-spacing: 0.8px;
    font-size: 10px;
    text-transform: uppercase;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
    transition: transform 0.08s ease, box-shadow 0.12s ease, border-color 0.12s ease, background 0.12s ease;
    opacity: var(--hud-op, 0.92);
    --btn-s: var(--hud-sc, 1);
    transform: scale(var(--btn-s));
    z-index: 9;
  }
  .pad.cr-placed {
    transform: translate(-50%, -50%) scale(var(--btn-s));
    bottom: auto !important;
    right: auto !important;
  }
  .pad:active, .pad.is-pressed {
    transform: scale(calc(var(--btn-s) * 0.91));
  }
  .pad.cr-placed:active, .pad.cr-placed.is-pressed {
    transform: translate(-50%, -50%) scale(calc(var(--btn-s) * 0.91));
  }
  .pad svg { width: 28px; height: 28px; pointer-events: none; filter: drop-shadow(0 1px 3px rgba(0,0,0,0.6)); }
  .pad .cr-lbl { font-size: 9px; font-weight: 800; letter-spacing: 1px; line-height: 1; opacity: 0.9; pointer-events: none; }

  #left, #right {
    border-color: rgba(53,214,255,0.48);
    background: radial-gradient(circle at 35% 30%, rgba(20,62,102,0.82), rgba(7,14,30,0.92));
    box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 14px rgba(53,214,255,0.18), inset 0 1px 0 rgba(160,240,255,0.28);
  }
  #left { left: 20px; width: 82px; height: 82px; }
  #right { left: 114px; width: 82px; height: 82px; }
  #left:active, #right:active, #left.is-pressed, #right.is-pressed {
    border-color: #35d6ff;
    background: radial-gradient(circle at 35% 30%, rgba(53,214,255,0.52), rgba(14,42,74,0.95));
    box-shadow: 0 0 26px rgba(53,214,255,0.55), inset 0 0 14px rgba(53,214,255,0.3);
  }

  #brake {
    right: 120px;
    width: 78px;
    height: 78px;
    border-color: rgba(255,75,75,0.65);
    background: radial-gradient(circle at 35% 30%, rgba(165,30,36,0.86), rgba(52,8,12,0.94));
    box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 16px rgba(255,60,60,0.24), inset 0 1px 0 rgba(255,170,170,0.3);
    color: #fff;
  }
  #brake:active, #brake.is-pressed {
    border-color: #ff6b6b;
    background: radial-gradient(circle at 35% 30%, rgba(255,75,75,0.92), rgba(110,12,18,0.96));
    box-shadow: 0 0 28px rgba(255,60,60,0.65), inset 0 0 16px rgba(255,150,150,0.35);
  }

  #nitro {
    right: 18px;
    width: 90px;
    height: 90px;
    border: 0;
    --n: 50%;
    background:
      radial-gradient(circle at 35% 30%, rgba(14,56,88,0.92), rgba(6,16,34,0.96)) padding-box,
      conic-gradient(from -90deg, #35d6ff 0%, #6ff3ff var(--n), rgba(255,255,255,0.12) var(--n)) border-box;
    border: 4px solid transparent;
    box-shadow: 0 8px 26px rgba(0,0,0,0.5), 0 0 20px rgba(53,214,255,0.32), inset 0 1px 0 rgba(180,245,255,0.35);
    color: #eafdff;
  }
  #nitro svg { width: 30px; height: 30px; color: #5ce6ff; }
  #nitro .cr-lbl { font-size: 9px; color: #9ff3ff; }
  #nitro .cr-sub { font-size: 7.5px; letter-spacing: 1.2px; opacity: 0.72; margin-top: 1px; pointer-events: none; }
  #nitro.is-boosting, #nitro:active {
    background:
      radial-gradient(circle at 35% 30%, rgba(0,195,255,0.9), rgba(22,38,145,0.96)) padding-box,
      conic-gradient(from -90deg, #fff 0%, #35d6ff var(--n), rgba(255,255,255,0.18) var(--n)) border-box;
    box-shadow: 0 0 36px rgba(53,214,255,0.9), 0 0 60px rgba(0,140,255,0.45), inset 0 0 18px rgba(255,255,255,0.45);
    animation: crNitroPulse 0.35s ease-in-out infinite alternate;
  }
  @keyframes crNitroPulse {
    from { filter: brightness(1.0); }
    to { filter: brightness(1.22); }
  }

  /* Top-right Pause + In-Match Settings cluster */
  #pause, #match-set {
    position: absolute;
    top: 40px;
    width: 44px;
    height: 44px;
    padding: 0;
    border-radius: 12px;
    border: 1px solid rgba(255,255,255,0.22);
    background: rgba(10,16,34,0.78);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    box-shadow: 0 6px 18px rgba(0,0,0,0.4);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 12;
    cursor: pointer;
    touch-action: none;
    opacity: var(--hud-op, 0.92);
    --btn-s: var(--hud-sc, 1);
    transform: scale(var(--btn-s));
    transition: transform 0.08s ease, border-color 0.12s ease, background 0.12s ease;
  }
  #pause { right: 14px; }
  #match-set { right: 66px; }
  #pause.cr-placed, #match-set.cr-placed {
    transform: translate(-50%, -50%) scale(var(--btn-s));
    right: auto !important;
  }
  #pause:active, #match-set:active {
    border-color: #35d6ff;
    background: rgba(20,56,92,0.92);
    transform: scale(calc(var(--btn-s) * 0.92));
  }
  #pause.cr-placed:active, #match-set.cr-placed:active {
    transform: translate(-50%, -50%) scale(calc(var(--btn-s) * 0.92));
  }
  #pause svg, #match-set svg { width: 20px; height: 20px; pointer-events: none; }

  /* Enhanced Settings bar/panel */
  #set {
    z-index: 40 !important;
    gap: 8px !important;
    padding: 12px 14px !important;
    border: 1px solid rgba(53,214,255,0.45) !important;
    background: rgba(8,14,30,0.93) !important;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    box-shadow: 0 12px 36px rgba(0,0,0,0.65);
    border-radius: 14px !important;
    align-items: center;
  }
  #set.in-match {
    left: 50% !important;
    right: auto !important;
    bottom: auto !important;
    top: 50% !important;
    transform: translate(-50%, -50%);
    max-width: min(92vw, 480px);
    width: 92vw;
    padding: 16px !important;
  }
  #set .cr-set-head {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255,255,255,0.12);
    font-weight: 800;
    letter-spacing: 2px;
    font-size: 13px;
    color: #35d6ff;
    text-transform: uppercase;
  }
  #set button {
    border-radius: 10px !important;
    font-size: 13px !important;
    padding: 8px 12px !important;
    border: 1px solid rgba(255,255,255,0.18);
    background: rgba(255,255,255,0.08);
    color: #fff;
    cursor: pointer;
  }
  #set button:hover { border-color: #35d6ff; }
  #set .cr-btn-cust {
    background: linear-gradient(135deg, #1b5c80, #2396b8) !important;
    border-color: #5ee6ff !important;
    font-weight: 800;
  }
  #set .cr-btn-done {
    background: #35d6ff !important;
    color: #08121f !important;
    font-weight: 800;
    border-color: #35d6ff !important;
  }

  /* Customize Buttons live drag overlay */
  #cr-hud-ed {
    position: fixed;
    inset: 0;
    z-index: 950;
    background: rgba(4,9,22,0.52);
    display: none;
    pointer-events: auto;
  }
  #cr-hud-ed.open { display: block; }
  #cr-hud-ed-bar {
    position: fixed;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 960;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 10px 14px;
    background: rgba(8,14,30,0.95);
    border: 1px solid rgba(53,214,255,0.55);
    border-radius: 14px;
    box-shadow: 0 12px 34px rgba(0,0,0,0.7);
    max-width: 94vw;
    color: #eaf6ff;
    font-size: 12px;
  }
  #cr-hud-ed-bar label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    white-space: nowrap;
  }
  #cr-hud-ed-bar input[type=range] { width: 90px; accent-color: #35d6ff; }
  #cr-hud-ed-bar button {
    padding: 7px 12px;
    border-radius: 9px;
    border: 1px solid rgba(255,255,255,0.25);
    background: rgba(255,255,255,0.1);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  #cr-hud-ed-bar button.save { background: #35d6ff; color: #06121f; border-color: #35d6ff; }
  #cr-hud-ed-bar button.reset { border-color: #ff6b6b; color: #ffb3b3; }
  .cr-edit-target {
    outline: 2px dashed #35d6ff !important;
    outline-offset: 4px;
    z-index: 955 !important;
    cursor: grab !important;
    display: flex !important;
    visibility: visible !important;
  }
  .cr-edit-target:active { cursor: grabbing !important; outline-style: solid !important; }
  #cr-hud-hint {
    position: fixed;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(8,14,30,0.88);
    border: 1px solid rgba(53,214,255,0.4);
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 11px;
    color: #9ff3ff;
    pointer-events: none;
    z-index: 956;
  }
  @media (max-height: 460px) {
    #left, #right { width: 68px; height: 68px; bottom: 12px; }
    #left { left: 16px; }
    #right { left: 94px; }
    #brake { width: 66px; height: 66px; right: 100px; bottom: 12px; }
    #nitro { width: 76px; height: 76px; right: 16px; bottom: 12px; }
    #pause, #match-set { top: 34px; width: 38px; height: 38px; }
    #match-set { right: 58px; }
  }
  `;
  document.head.insertAdjacentHTML('beforeend', `<style id="cr-controls-css">${css}</style>`);

  /* ---------- 2. Upgrade Race Buttons DOM + In-Match Settings Button ---------- */
  const ICONS = {
    left:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`,
    right: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`,
    brake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M9 9h6v6H9z" fill="currentColor" stroke="none"/></svg>`,
    nitro: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4.5 13.2H11l-1 8.8 8.5-11.2H12l1-8.8z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>`,
    gear:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h.01a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.01a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`
  };

  if ($('left'))  $('left').innerHTML  = ICONS.left  + '<span class="cr-lbl">LEFT</span>';
  if ($('right')) $('right').innerHTML = ICONS.right + '<span class="cr-lbl">RIGHT</span>';
  if ($('brake')) $('brake').innerHTML = ICONS.brake + '<span class="cr-lbl">BRAKE</span>';
  if ($('nitro')) $('nitro').innerHTML = ICONS.nitro + '<span class="cr-lbl">NITRO</span><span class="cr-sub">HOLD</span>';
  if ($('pause')) $('pause').innerHTML = ICONS.pause;

  if (!$('match-set') && $('pause')) {
    $('pause').insertAdjacentHTML('afterend',
      `<button id="match-set" type="button" aria-label="Settings" style="display:none">${ICONS.gear}</button>`
    );
  }

  /* Tactile pressed state for Left/Right/Brake */
  ['left', 'right', 'brake'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('pointerdown', () => el.classList.add('is-pressed'));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
      el.addEventListener(ev, () => el.classList.remove('is-pressed'))
    );
  });

  /* ---------- 3. HOLD-TYPE NITRO (Cleanly overrides pro3.js double-tap) ---------- */
  const _nitroPtrs = new Set();
  let _holdNitro = false;
  let _keyNitro = false;
  let _padNitro = false;
  let _editingHud = false;

  const setNitroVisual = on => {
    const nb = $('nitro');
    if (!nb) return;
    nb.classList.toggle('is-boosting', !!on);
    nb.classList.toggle('is-pressed', !!on);
  };

  const nitroEl = $('nitro');
  if (nitroEl) {
    nitroEl.onpointerdown = e => {
      if (_editingHud) return;
      e.preventDefault();
      try { nitroEl.setPointerCapture(e.pointerId); } catch (_) {}
      _nitroPtrs.add(e.pointerId);
      _holdNitro = true;
      if (typeof nitro !== 'undefined' && nitro > 0 && run && !paused) {
        if (typeof sfx === 'function') sfx(300, 0.35, 0.16, 'sawtooth', 0, 'fx', 1400);
        setNitroVisual(true);
      }
    };
    const releaseNitro = e => {
      _nitroPtrs.delete(e.pointerId);
      _holdNitro = _nitroPtrs.size > 0;
      if (!_holdNitro && !_keyNitro) setNitroVisual(false);
    };
    nitroEl.onpointerup = releaseNitro;
    nitroEl.onpointercancel = releaseNitro;
    nitroEl.onlostpointercapture = releaseNitro;
  }

  // Override keyboard & right-click nitro to hold-type as well
  addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'Shift' || e.code === 'KeyN') {
      _keyNitro = true;
      if (typeof nitro !== 'undefined' && nitro > 0 && run && !paused) setNitroVisual(true);
    }
  });
  addEventListener('keyup', e => {
    if (e.key === 'Shift' || e.code === 'KeyN') {
      _keyNitro = false;
      if (!_holdNitro) setNitroVisual(false);
    }
  });
  const clearHeldNitro = () => {
    _nitroPtrs.clear();
    _holdNitro = false;
    _keyNitro = false;
    setNitroVisual(false);
  };
  addEventListener('blur', clearHeldNitro);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearHeldNitro(); });

  // Override pro3.js double-tap helper so old gamepad/right-click calls don't latch armed=true
  if (typeof tapNitro === 'function') {
    window.tapNitro = function() {};
  }

  // Wrap update(dt) AFTER ultra.js so pro3.js's `boost = armed` uses live hold state!
  if (typeof update === 'function') {
    const _updCtrl = update;
    update = function(dt) {
      const want = (_holdNitro || _keyNitro || _padNitro) && run && !paused && nitro > 1 && (typeof cd === 'undefined' || cd <= 0);
      if (typeof armed !== 'undefined') armed = want;
      boost = want;
      _updCtrl(dt);
      if (nitro <= 1) {
        if (typeof armed !== 'undefined') armed = false;
        boost = false;
        setNitroVisual(false);
      } else {
        setNitroVisual(want);
      }
      if (nitroEl) nitroEl.style.setProperty('--n', Math.max(0, Math.min(100, Math.round(nitro))) + '%');
    };
  }

  // Also sync hold-nitro during Arena matches
  if (typeof arenaStep === 'function') {
    const _aStepCtrl = arenaStep;
    arenaStep = function(dt) {
      const want = (_holdNitro || _keyNitro || _padNitro) && run && !paused && nitro > 1 && (typeof cd === 'undefined' || cd <= 0);
      if (typeof armed !== 'undefined') armed = want;
      boost = want;
      _aStepCtrl(dt);
      setNitroVisual(want);
      if (nitroEl) nitroEl.style.setProperty('--n', Math.max(0, Math.min(100, Math.round(nitro))) + '%');
    };
  }

  /* Expose hold state for inspection/testing */
  window.CRControls = {
    isNitroHeld: () => _holdNitro || _keyNitro || _padNitro,
    setPadNitro: on => { _padNitro = !!on; if (!_holdNitro && !_keyNitro && !_padNitro) setNitroVisual(false); else if (typeof nitro !== "undefined" && nitro > 0 && run && !paused) setNitroVisual(true); },
    openEditor: () => openHudEditor(),
    resetLayout: () => resetHudLayout()
  };

  /* ---------- 4. AUTOMATIC SETTINGS PERSISTENCE ---------- */
  function ensureCfg() {
    if (!S.cfg || typeof S.cfg !== 'object') {
      S.cfg = { cam: 'chase', look: 0, tilt: false, sound: true };
    }
    return S.cfg;
  }

  function applySavedCfg() {
    const cfg = ensureCfg();
    // Camera
    const isClose = cfg.cam === 'close';
    CAMH = isClose ? 2.4 : 3.6;
    CAMZ = isClose ? 6.2 : 8.2;
    const camBtn = $('set')?.querySelector('[data-a="cam"]');
    if (camBtn) camBtn.textContent = 'Camera: ' + (isClose ? 'close' : 'chase');

    // Look / filter
    if (typeof LOOKS !== 'undefined' && Number.isFinite(+cfg.look)) {
      look = ((+cfg.look | 0) % LOOKS.length + LOOKS.length) % LOOKS.length;
      if (typeof grade === 'function') grade();
    }

    // Sound toggle (synced with audio.js S.audio.mute)
    if (S.audio && typeof S.audio.mute === 'boolean') {
      cfg.sound = !S.audio.mute;
      sound = !S.audio.mute;
      if ($('snd')) $('snd').textContent = 'Sound: ' + (S.audio.mute ? 'off' : 'on');
    }

    // Tilt preference (update button label; live sensor listener attaches on user tap on iOS)
    if (typeof cfg.tilt === 'boolean') {
      tiltOn = cfg.tilt;
      if ($('tilt')) $('tilt').textContent = 'Tilt steering: ' + (tiltOn ? 'on' : 'off');
      if (tiltOn && typeof onTilt === 'function') {
        try { addEventListener('deviceorientation', onTilt); } catch (_) {}
      }
    }
  }

  // Save whenever any setting control is toggled
  $('stage').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const a = b.dataset.a || '';
    if (a === 'cam') {
      const cfg = ensureCfg();
      cfg.cam = CAMH > 3 ? 'chase' : 'close';
      save();
    } else if (b.id === 'look') {
      const cfg = ensureCfg();
      cfg.look = look;
      save();
    } else if (b.id === 'snd') {
      const cfg = ensureCfg();
      cfg.sound = !(S.audio && S.audio.mute);
      save();
    } else if (b.id === 'tilt') {
      // Allow original async tilt handler to run first
      setTimeout(() => {
        const cfg = ensureCfg();
        cfg.tilt = !!tiltOn;
        save();
      }, 60);
    } else if (a === 'custbtn') {
      openHudEditor();
    } else if (a === 'setdone') {
      e.preventDefault(); e.stopPropagation();
      closeSettings();
    }
  });

  // Also persist S.cfg & S.hudCfg when CRBackup exports/imports
  if (window.CRBackup && typeof window.CRBackup.createPayload === 'function') {
    const _origCreate = window.CRBackup.createPayload;
    window.CRBackup.createPayload = function() {
      const p = _origCreate();
      if (p && p.data) {
        p.data.cfg = ensureCfg();
        if (S.hudCfg) p.data.hudCfg = S.hudCfg;
      }
      return p;
    };
    const _origApply = window.CRBackup.applyPayload;
    window.CRBackup.applyPayload = function(input) {
      const res = _origApply(input);
      if (res && res.ok) {
        try {
          const obj = typeof input === 'string' ? JSON.parse(input) : input;
          const d = (obj && obj.data && typeof obj.data === 'object') ? obj.data : obj;
          if (d && d.cfg && typeof d.cfg === 'object') S.cfg = {
            cam: d.cfg.cam === 'close' ? 'close' : 'chase',
            look: Number.isFinite(+d.cfg.look) ? (+d.cfg.look | 0) : 0,
            tilt: !!d.cfg.tilt,
            sound: d.cfg.sound !== false
          };
          if (d && d.hudCfg && typeof d.hudCfg === 'object') S.hudCfg = d.hudCfg;
          save();
          applySavedCfg();
          applyHudCfg();
        } catch (_) {}
      }
      return res;
    };
  }

  /* ---------- 5. IN-MATCH SETTINGS BUTTON & ENHANCED #set PANEL ---------- */
  const setBox = $('set');
  if (setBox && !setBox.querySelector('.cr-set-head')) {
    setBox.insertAdjacentHTML('afterbegin',
      `<div class="cr-set-head"><span>Settings</span><button data-a="setdone" class="cr-btn-done" type="button">Done</button></div>`
    );
  }
  if (setBox && !setBox.querySelector('[data-a="custbtn"]')) {
    setBox.insertAdjacentHTML('beforeend',
      `<button data-a="custbtn" class="cr-btn-cust" type="button">Customize Buttons</button>`
    );
  }

  function openSettingsInMatch() {
    if (!run) return;
    paused = true;
    clearHeldNitro();
    if (typeof engine === 'function') engine();
    if (setBox) {
      setBox.classList.add('in-match');
      setBox.style.display = 'flex';
      const doneBtn = setBox.querySelector('[data-a="setdone"]');
      if (doneBtn) doneBtn.textContent = 'Resume';
    }
  }

  let _setClosedAt = 0;
  document.addEventListener('click', e => {
    if (Date.now() - _setClosedAt < 320 && e.target.closest && e.target.closest('#lobby, #car3')) {
      e.preventDefault(); e.stopPropagation();
    }
  }, true);
  function closeSettings() {
    _setClosedAt = Date.now();
    if (!setBox) return;
    setBox.style.display = 'none';
    setBox.classList.remove('in-match');
    const doneBtn = setBox.querySelector('[data-a="setdone"]');
    if (doneBtn) doneBtn.textContent = 'Done';
    if (run && $('panel')?.style.display !== 'block') {
      paused = false;
    }
  }

  const msBtn = $('match-set');
  if (msBtn) {
    msBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (setBox && setBox.style.display === 'flex' && setBox.classList.contains('in-match')) closeSettings();
      else openSettingsInMatch();
    });
  }

  // Wrap hud(on) so #match-set appears during matches and hides in lobby
  if (typeof hud === 'function') {
    const _hudCtrl = hud;
    hud = function(on) {
      _hudCtrl(on);
      if ($('match-set')) $('match-set').style.display = on ? 'flex' : 'none';
      if (!on) {
        clearHeldNitro();
        if (setBox) setBox.classList.remove('in-match');
      }
      applyHudCfg();
    };
  }

  /* ---------- 6. CUSTOMIZE BUTTONS EDITOR (Drag, Scale, Opacity, Save, Reset) ---------- */
  const EDIT_IDS = ['left', 'right', 'brake', 'nitro', 'pause', 'match-set'];

  function applyHudCfg(cfgOverride) {
    const cfg = cfgOverride !== undefined ? cfgOverride : S.hudCfg;
    const scale = cfg && Number.isFinite(+cfg.scale) ? Math.max(0.7, Math.min(1.5, +cfg.scale)) : 1;
    const opacity = cfg && Number.isFinite(+cfg.opacity) ? Math.max(0.4, Math.min(1, +cfg.opacity)) : 0.92;
    document.documentElement.style.setProperty('--hud-sc', scale.toFixed(2));
    document.documentElement.style.setProperty('--hud-op', opacity.toFixed(2));

    const pos = (cfg && cfg.pos && typeof cfg.pos === 'object') ? cfg.pos : {};
    EDIT_IDS.forEach(id => {
      const el = $(id);
      if (!el) return;
      const p = pos[id];
      if (p && Number.isFinite(+p.x) && Number.isFinite(+p.y)) {
        el.classList.add('cr-placed');
        el.style.left = Math.max(4, Math.min(96, +p.x)).toFixed(2) + '%';
        el.style.top  = Math.max(5, Math.min(95, +p.y)).toFixed(2) + '%';
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      } else {
        el.classList.remove('cr-placed');
        el.style.left = '';
        el.style.top = '';
        el.style.right = '';
        el.style.bottom = '';
      }
    });
  }

  function resetHudLayout() {
    S.hudCfg = { scale: 1, opacity: 0.92, pos: {} };
    save();
    applyHudCfg();
    if (typeof say === 'function') say('Buttons reset to default', 1100);
  }

  let _edOverlay = null;
  let _edDraft = null;
  let _wasHudOn = false;

  function ensureEditorDOM() {
    if (_edOverlay) return _edOverlay;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="cr-hud-ed">
        <div id="cr-hud-ed-bar">
          <label>Size <input id="cr-ed-sz" type="range" min="70" max="150" value="100"><span id="cr-ed-sz-v">100%</span></label>
          <label>Opacity <input id="cr-ed-op" type="range" min="40" max="100" value="92"><span id="cr-ed-op-v">92%</span></label>
          <button type="button" id="cr-ed-reset" class="reset">Reset</button>
          <button type="button" id="cr-ed-cancel">Cancel</button>
          <button type="button" id="cr-ed-save" class="save">Save Layout</button>
        </div>
        <div id="cr-hud-hint">Drag any button to reposition it</div>
      </div>
    `);
    _edOverlay = $('cr-hud-ed');

    $('cr-ed-sz').oninput = e => {
      const v = +e.target.value;
      $('cr-ed-sz-v').textContent = v + '%';
      _edDraft.scale = v / 100;
      applyHudCfg(_edDraft);
    };
    $('cr-ed-op').oninput = e => {
      const v = +e.target.value;
      $('cr-ed-op-v').textContent = v + '%';
      _edDraft.opacity = v / 100;
      applyHudCfg(_edDraft);
    };
    $('cr-ed-reset').onclick = () => {
      _edDraft = { scale: 1, opacity: 0.92, pos: {} };
      $('cr-ed-sz').value = 100; $('cr-ed-sz-v').textContent = '100%';
      $('cr-ed-op').value = 92;  $('cr-ed-op-v').textContent = '92%';
      applyHudCfg(_edDraft);
    };
    $('cr-ed-cancel').onclick = () => closeHudEditor(false);
    $('cr-ed-save').onclick   = () => closeHudEditor(true);

    // Attach drag handlers to all editable buttons
    EDIT_IDS.forEach(id => {
      const el = $(id);
      if (!el) return;
      let dragging = false;
      el.addEventListener('pointerdown', e => {
        if (!_editingHud) return;
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }, true);
      el.addEventListener('pointermove', e => {
        if (!_editingHud || !dragging) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = $('stage').getBoundingClientRect();
        const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / (rect.width || 1)) * 100));
        const yPct = Math.max(6, Math.min(94, ((e.clientY - rect.top)  / (rect.height || 1)) * 100));
        _edDraft.pos[id] = { x: +xPct.toFixed(2), y: +yPct.toFixed(2) };
        applyHudCfg(_edDraft);
      }, true);
      const stopDrag = e => {
        if (!dragging) return;
        dragging = false;
        if (_editingHud) { e.preventDefault(); e.stopPropagation(); }
      };
      el.addEventListener('pointerup', stopDrag, true);
      el.addEventListener('pointercancel', stopDrag, true);
    });

    return _edOverlay;
  }

  function openHudEditor() {
    ensureEditorDOM();
    if (setBox) setBox.style.display = 'none';
    _wasHudOn = run;
    _editingHud = true;
    const base = (S.hudCfg && typeof S.hudCfg === 'object') ? S.hudCfg : { scale: 1, opacity: 0.92, pos: {} };
    _edDraft = {
      scale: Number.isFinite(+base.scale) ? +base.scale : 1,
      opacity: Number.isFinite(+base.opacity) ? +base.opacity : 0.92,
      pos: JSON.parse(JSON.stringify(base.pos || {}))
    };
    const sz = Math.round(_edDraft.scale * 100);
    const op = Math.round(_edDraft.opacity * 100);
    $('cr-ed-sz').value = sz; $('cr-ed-sz-v').textContent = sz + '%';
    $('cr-ed-op').value = op; $('cr-ed-op-v').textContent = op + '%';

    EDIT_IDS.forEach(id => {
      const el = $(id);
      if (el) el.classList.add('cr-edit-target');
    });
    _edOverlay.classList.add('open');
  }

  function closeHudEditor(doSave) {
    _editingHud = false;
    if (doSave && _edDraft) {
      S.hudCfg = _edDraft;
      save();
      if (typeof say === 'function') say('Button layout saved!', 1100);
    }
    EDIT_IDS.forEach(id => {
      const el = $(id);
      if (!el) return;
      el.classList.remove('cr-edit-target');
      if (!_wasHudOn) el.style.display = 'none';
    });
    applyHudCfg();
    if (_edOverlay) _edOverlay.classList.remove('open');
    if (setBox) setBox.style.display = 'flex';
  }

  /* ---------- 7. Apply saved Settings & HUD Layout on startup ---------- */
  applySavedCfg();
  applyHudCfg();
})();

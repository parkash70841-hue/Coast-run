/* Coast Run v17 — Full Controller Support (Hold Nitro + UI Nav & Scroll), Auto-Rotate, Pro Audio FX & Physics/Particles */
(function(){
  'use strict';

  /* ---------- 1. CSS: Controller Focus Ring ---------- */
  const css = `
  body.cr-pad-mode button:focus, body.cr-pad-mode a:focus { outline: none !important; }
  .cr-pad-focus {
    outline: 2.5px solid #35d6ff !important;
    outline-offset: 2px;
    box-shadow: 0 0 18px rgba(53,214,255,0.75) !important;
    transition: outline 0.08s ease, box-shadow 0.08s ease;
  }
  #cr-pad-badge {
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 980;
    padding: 5px 12px;
    border-radius: 16px;
    background: rgba(8,16,36,0.92);
    border: 1px solid rgba(53,214,255,0.55);
    color: #9ff3ff;
    font-size: 11px;
    font-weight: 700;
    pointer-events: none;
    display: none;
    box-shadow: 0 6px 18px rgba(0,0,0,0.45);
  }
  `;
  document.head.insertAdjacentHTML('beforeend', `<style id="cr-v17-css">${css}</style>`);
  document.body.insertAdjacentHTML('beforeend', '<div id="cr-pad-badge"></div>');

  let _badgeT = 0;
  function showPadBadge(msg) {
    const el = $('cr-pad-badge');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(_badgeT);
    _badgeT = setTimeout(() => { el.style.display = 'none'; }, 2200);
  }

  /* ---------- 2. AUTO-ROTATE (Follows phone sensor + saved Settings toggle) ---------- */
  function ensureAutoRotCfg() {
    if (!S.cfg || typeof S.cfg !== 'object') S.cfg = { cam: 'chase', look: 0, tilt: false, sound: true, autoRotate: true };
    if (typeof S.cfg.autoRotate !== 'boolean') S.cfg.autoRotate = true;
    return S.cfg.autoRotate;
  }

  function applyOrientationLock() {
    const autoOn = ensureAutoRotCfg();
    try {
      if (screen.orientation) {
        if (autoOn && typeof screen.orientation.unlock === 'function') {
          screen.orientation.unlock();
        } else if (!autoOn && typeof screen.orientation.lock === 'function') {
          screen.orientation.lock('landscape').catch(() => {});
        }
      }
    } catch (_) {}
  }

  function handleRotate() {
    if (!ensureAutoRotCfg()) return;
    setTimeout(() => {
      try { if (typeof fit === 'function') fit(); } catch (_) {}
      try {
        if (window.CRControls && typeof S.hudCfg === 'object') {
          // Trigger resize reflow on canvas & HUD
          window.dispatchEvent(new Event('resize'));
        }
      } catch (_) {}
    }, 120);
  }

  addEventListener('orientationchange', handleRotate);
  if (screen.orientation && typeof screen.orientation.addEventListener === 'function') {
    screen.orientation.addEventListener('change', handleRotate);
  }

  // Add Auto-Rotate toggle button to #set panel
  const setBox = $('set');
  if (setBox && !setBox.querySelector('[data-a="autorot"]')) {
    const on = ensureAutoRotCfg();
    setBox.insertAdjacentHTML('beforeend',
      `<button data-a="autorot" type="button">Auto-Rotate: ${on ? 'on' : 'off'}</button>`
    );
  }
  $('stage').addEventListener('click', e => {
    const b = e.target.closest('[data-a="autorot"]');
    if (!b) return;
    const next = !ensureAutoRotCfg();
    S.cfg.autoRotate = next;
    save();
    b.textContent = 'Auto-Rotate: ' + (next ? 'on' : 'off');
    applyOrientationLock();
    if (next) handleRotate();
  });
  applyOrientationLock();

  /* ---------- 3. FULL GAMEPAD / CONTROLLER SUPPORT (Driving + Hold Nitro + Menu Nav & Scroll) ---------- */
  let _padConnected = false;
  let _padPrev = {};
  let _focusIdx = -1;
  let _navCooldown = 0;
  let _actCooldown = 0;

  addEventListener('gamepadconnected', e => {
    _padConnected = true;
    showPadBadge('🎮 Controller connected: ' + (e.gamepad.id || 'Gamepad').slice(0, 26));
  });
  addEventListener('gamepaddisconnected', () => {
    _padConnected = false;
    if (window.CRControls && window.CRControls.setPadNitro) window.CRControls.setPadNitro(false);
    keys.ArrowLeft = keys.ArrowRight = keys.ArrowDown = false;
    braking = false;
    clearPadFocus();
    showPadBadge('Controller disconnected');
  });

  function isMenuActive() {
    const pOpen = $('panel')?.style.display === 'block';
    const sOpen = $('set')?.style.display === 'flex';
    return !run || paused || pOpen || sOpen;
  }

  function getFocusableButtons() {
    const scope = $('panel')?.style.display === 'block'
      ? $('panel')
      : ($('set')?.style.display === 'flex' ? $('set') : $('lobby'));
    if (!scope) return [];
    return [...scope.querySelectorAll('button:not([disabled]), a[href]')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden';
    });
  }

  function clearPadFocus() {
    document.querySelectorAll('.cr-pad-focus').forEach(el => el.classList.remove('cr-pad-focus'));
  }

  function movePadFocus(delta) {
    const items = getFocusableButtons();
    if (!items.length) return;
    _focusIdx = (_focusIdx + delta + items.length) % items.length;
    document.body.classList.add('cr-pad-mode');
    if (document.activeElement && document.activeElement.blur) try { document.activeElement.blur(); } catch (_) {}
    clearPadFocus();
    const target = items[_focusIdx];
    target.classList.add('cr-pad-focus');
    try { target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }); } catch (_) {}
  }

  function scrollActiveContainer(dy) {
    const panel = $('panel');
    const target = (panel && panel.style.display === 'block') ? panel : document.scrollingElement || document.documentElement;
    if (target) target.scrollTop += dy;
  }

  function pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const g = [...pads].find(x => x && x.connected);
    if (!g) return;
    _padConnected = true;

    const btn = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.35));
    const edge = i => btn(i) && !_padPrev[i];
    const ax0 = Math.abs(g.axes[0] || 0) > 0.18 ? g.axes[0] : 0;
    const ax1 = Math.abs(g.axes[1] || 0) > 0.18 ? g.axes[1] : 0;
    const ax3 = Math.abs(g.axes[3] || 0) > 0.18 ? g.axes[3] : 0; // Right stick Y for scrolling!

    const inMenu = isMenuActive();

    if (!inMenu) {
      // ---- DRIVING MODE ----
      clearPadFocus();
      const steerL = btn(14) || ax0 < -0.25;
      const steerR = btn(15) || ax0 > 0.25;
      keys.ArrowLeft = steerL;
      keys.ArrowRight = steerR;

      // Brake / reverse: L2 (6) or B/Circle (1)
      const brk = btn(6) || btn(1);
      keys.ArrowDown = brk;
      braking = brk;

      // Gas / Race ONLY: R2/RT (7) — never triggers nitro!
      keys.ArrowUp = btn(7);

      // Hold-type NITRO (separate dedicated buttons): X/Square (2), L1/LB (4), or R1/RB (5)
      const nit = btn(2) || btn(4) || btn(5);
      if (window.CRControls && window.CRControls.setPadNitro) {
        window.CRControls.setPadNitro(nit);
      }

      // Pause: Start (9)
      if (edge(9) && $('pause')) $('pause').click();
      // In-Match Settings: Select/Back (8)
      if (edge(8) && $('match-set')) $('match-set').click();
    } else {
      // ---- MENU / UI NAVIGATION & SCROLLING MODE ----
      if (window.CRControls && window.CRControls.setPadNitro) window.CRControls.setPadNitro(false);
      keys.ArrowLeft = keys.ArrowRight = keys.ArrowDown = false;
      braking = false;

      // Smooth scrolling with Right Stick Y (or held Left Stick Y)
      if (Math.abs(ax3) > 0.2) scrollActiveContainer(ax3 * 18);

      const now = performance.now();
      const dUp = btn(12) || ax1 < -0.5;
      const dDown = btn(13) || ax1 > 0.5;
      const dLeft = btn(14) || ax0 < -0.55;
      const dRight = btn(15) || ax0 > 0.55;

      if (now >= _navCooldown) {
        if (dDown || dRight) { movePadFocus(1); _navCooldown = now + 260; }
        else if (dUp || dLeft) { movePadFocus(-1); _navCooldown = now + 260; }
      }

      // Confirm: A/Cross (0) with anti-double-press debounce
      if (edge(0) && now >= _actCooldown) {
        _actCooldown = now + 280;
        const items = getFocusableButtons();
        if (items.length) {
          const el = items[Math.max(0, Math.min(_focusIdx, items.length - 1))];
          el.click();
          _focusIdx = Math.max(0, Math.min(_focusIdx, getFocusableButtons().length - 1));
        }
      }
      // Back / Close: B/Circle (1)
      if (edge(1)) {
        if ($('set')?.style.display === 'flex') {
          _actCooldown = now + 320;
          _focusIdx = -1; clearPadFocus();
          $('set').querySelector('[data-a="setdone"]')?.click();
        } else if ($('panel')?.style.display === 'block') {
          _actCooldown = now + 320;
          _focusIdx = -1; clearPadFocus();
          $('panel').querySelector('[data-a="close"], [data-a="resume"]')?.click();
        }
      }
      // Resume: Start (9)
      if (edge(9) && paused) {
        const rBtn = $('set')?.querySelector('[data-a="setdone"]') || $('panel')?.querySelector('[data-a="resume"]');
        if (rBtn) rBtn.click();
      }
    }

    // Store previous button states for edge detection
    for (let i = 0; i < 16; i++) _padPrev[i] = btn(i);
  }

  // Expose helper for testing/inspection
  window.CRGamepad = {
    isConnected: () => _padConnected,
    poll: pollGamepad,
    moveFocus: movePadFocus,
    scroll: scrollActiveContainer
  };

  /* ---------- 4. PRO AUDIO FX (Turbo Blow-Off, Gear Shifts, Tire Screech, Crash Crunch) ---------- */
  let _wasBoosting = false;
  let _lastGear = 1;
  let _lastHits = 0;
  let _screechT = 0;

  function noiseBurst(dur, freq, q, gainAmt) {
    if (!ac || ac.state !== 'running' || (S.audio && S.audio.mute)) return;
    try {
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const flt = ac.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = freq;
      flt.Q.value = q;
      const g = ac.createGain();
      const fxVol = (S.audio && Number.isFinite(+S.audio.fx)) ? +S.audio.fx : 0.7;
      g.gain.setValueAtTime(gainAmt * fxVol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      src.connect(flt).connect(g).connect(ac.destination);
      src.start();
    } catch (_) {}
  }

  function gearThump() {
    if (!ac || ac.state !== 'running' || (S.audio && S.audio.mute)) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const fxVol = (S.audio && Number.isFinite(+S.audio.fx)) ? +S.audio.fx : 0.7;
      o.type = 'triangle';
      o.frequency.setValueAtTime(140, ac.currentTime);
      o.frequency.exponentialRampToValueAtTime(48, ac.currentTime + 0.09);
      g.gain.setValueAtTime(0.18 * fxVol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + 0.1);
    } catch (_) {}
  }

  /* ---------- 5. REAL-FEEL PHYSICS & PARTICLES (Suspension Roll/Pitch + Nitro/Drift/Brake FX) ---------- */
  let _roll = 0;
  let _pitch = 0;
  let _fxAcc = 0;

  if (typeof update === 'function') {
    const _updV17 = update;
    update = function(dt) {
      _updV17(dt);
      if (!run || paused) return;

      const spd = Math.max(0, typeof v !== 'undefined' ? v : 0);
      const steer = ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) + (typeof tiltOn !== 'undefined' && tiltOn ? tilt : 0));
      const isBoost = !!(typeof boost !== 'undefined' && boost && typeof nitro !== 'undefined' && nitro > 0);
      const isBrake = !!(typeof braking !== 'undefined' && braking || keys.ArrowDown);

      // Pro Audio: Turbo blow-off valve hiss on nitro release
      if (_wasBoosting && !isBoost && spd > 40) {
        noiseBurst(0.26, 2600, 1.8, 0.22);
      }
      _wasBoosting = isBoost;

      // Pro Audio: Dynamic gear-shift thump
      const gear = spd < 45 ? 1 : spd < 90 ? 2 : spd < 140 ? 3 : spd < 190 ? 4 : spd < 240 ? 5 : 6;
      if (gear > _lastGear && spd > 35) gearThump();
      _lastGear = gear;

      // Pro Audio: Metallic crash crunch on hit increment
      if (typeof hits !== 'undefined' && hits > _lastHits) {
        noiseBurst(0.32, 650, 0.9, 0.35);
        gearThump();
      }
      _lastHits = typeof hits !== 'undefined' ? hits : 0;

      // Pro Audio: Drift tire screech when turning hard at speed
      _screechT -= dt;
      if (Math.abs(steer) > 0.7 && spd > 95 && _screechT <= 0) {
        noiseBurst(0.14, 1750 + Math.random() * 250, 6.0, 0.08);
        _screechT = 0.12;
      }

      // Real-Feel Suspension: Body roll into turns & squat/dive pitch
      if (typeof me !== 'undefined' && me && me.rotation) {
        const targetRoll = -steer * Math.min(1, spd / 160) * 0.075;
        const targetPitch = isBoost ? -0.045 : (isBrake && spd > 20 ? 0.055 : 0);
        const k = Math.min(1, dt * 10);
        _roll += (targetRoll - _roll) * k;
        _pitch += (targetPitch - _pitch) * k;
        me.rotation.z = _roll;
        me.rotation.x = _pitch;
      }

      // Particles via existing glow.emit() pool
      _fxAcc += dt;
      if (typeof glow !== 'undefined' && glow && typeof glow.emit === 'function' && _fxAcc >= 0.03) {
        _fxAcc = 0;
        const cx = (typeof x !== 'undefined' ? x : 0) * 6;
        // Nitro plasma exhaust burst
        if (isBoost) {
          for (let i = 0; i < 3; i++) {
            glow.emit(cx + (i - 1) * 0.45 + (Math.random() - 0.5) * 0.2, 0.45, 2.5,
              (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 0.9, 9 + Math.random() * 6,
              0.28, 0.65, i === 1 ? '#ffffff' : '#35d6ff', 10);
          }
        }
        // Drift tire smoke & sparks
        if (Math.abs(steer) > 0.7 && spd > 95) {
          [-0.85, 0.85].forEach(side => {
            glow.emit(cx + side, 0.18, 1.5, -steer * 2.2, 0.6 + Math.random() * 0.6, 3.5,
              0.38, 0.55, '#d6e6ff', 7);
            if (Math.random() < 0.55) {
              glow.emit(cx + side, 0.22, 1.6, -steer * 3.5, 1.2 + Math.random(), 5.5,
                0.22, 0.45, '#ffbb44', 5);
            }
          });
        }
        // Brake rotor sparks
        if (isBrake && spd > 110) {
          [-0.8, 0.8].forEach(side => {
            glow.emit(cx + side, 0.25, 1.4, (Math.random() - 0.5) * 1.5, 0.8, 4.5,
              0.2, 0.4, '#ff4d4d', 5);
          });
        }
      }
    };
  }

  /* ---------- Start 60Hz Gamepad polling loop ---------- */
  setInterval(pollGamepad, 16);
})();

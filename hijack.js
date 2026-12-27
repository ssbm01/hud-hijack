/* ==========================================================
   HUD HIJACK - Layer 2 Screen-Glass Hijackers & Flick/Smash
   Phase 3 Fix: Null-Safe Scramble Restore, Pro Mimic (Wave 4+),
                Pause Freeze & Reliable Boss Hijacker Spawns
   100% Pure ASCII - Zero HTML/CSS Changes Required
   ========================================================== */

(function () {
  let nextHijackerId = 1;

  class HijackManager {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.layerEl = document.getElementById('hijackLayer');
      this.fireBtn = document.getElementById('fireBtn');
      this.fireAnchor = document.getElementById('fireBtnAnchor');
      this.fireTether = document.getElementById('fireTether');
      this.dashBtn = document.getElementById('dashBtn');
      this.hpContainer = document.getElementById('hpBarContainer');
      this.joystickZone = document.getElementById('joystickZone');
      this.joystickBase = document.getElementById('joystickBase');
      this.actionZone = document.getElementById('actionZone');
      this.jammedLabel = document.getElementById('jammedLabel');

      this.vignetteEl = document.getElementById('hijackVignette');
      this.alertBanner = document.getElementById('alertBanner');
      this.alertText = document.getElementById('alertText');
      this.crackLayer = document.getElementById('crackLayer');
      this.glitchOverlay = document.getElementById('glitchOverlay');
      this.glitchBars = document.getElementById('glitchBars');
      this.shockOverlay = document.getElementById('shockOverlay');
      this.shockSvg = document.getElementById('shockSvg');

      this.activeHijackers = [];
      this.smashProjectiles = [];
      this.fireOffset = { x: 0, y: 0 };
      this.fireHomeCenter = { x: 0, y: 0 };
      this.fireReturning = false;
      this.lastTapInfo = new Map();
      this.totalSmashed = 0;

      // Phase 3 states: Pause freeze + Boss HUD Scramble + Boss Alert override
      this.paused = false;
      this.scrambled = false;
      this.bossAlertOverride = '';

      this.updateAnchors();
    }

    reset() {
      this.setPaused(false);
      this.setScrambled(false);
      this.bossAlertOverride = '';

      this.activeHijackers.forEach((h) => h && h.el && h.el.remove());
      this.smashProjectiles.forEach((p) => p && p.el && p.el.remove());
      this.activeHijackers = [];
      this.smashProjectiles = [];
      this.fireOffset = { x: 0, y: 0 };
      this.fireReturning = false;
      this.totalSmashed = 0;
      this.lastTapInfo.clear();

      if (this.fireBtn) {
        this.fireBtn.style.transform = 'translate3d(0, 0, 0)';
        this.fireBtn.classList.remove('hijacked-thief');
      }
      if (this.fireTether) this.fireTether.classList.add('hidden');
      if (this.hpContainer) this.hpContainer.classList.remove('hijacked-leech');
      if (this.joystickBase) this.joystickBase.classList.remove('hijacked-jammer');
      if (this.jammedLabel) this.jammedLabel.classList.add('hidden');
      if (this.vignetteEl) this.vignetteEl.classList.remove('warning');
      if (this.alertBanner) this.alertBanner.classList.add('hidden');
      if (this.crackLayer) this.crackLayer.innerHTML = '';
      if (this.shockSvg) this.shockSvg.innerHTML = '';
      if (this.glitchBars) this.glitchBars.innerHTML = '';
      this.updateAnchors();
    }

    /**
     * Freeze or resume all glass hijackers and CSS keyframe animations when game pauses
     */
    setPaused(paused) {
      this.paused = !!paused;
      const playState = this.paused ? 'paused' : 'running';

      const setTreePlayState = (root) => {
        if (!root) return;
        root.style.animationPlayState = playState;
        const nodes = root.querySelectorAll('*');
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].style.animationPlayState = playState;
        }
      };

      setTreePlayState(this.layerEl);
      if (this.vignetteEl) this.vignetteEl.style.animationPlayState = playState;
      if (this.hpContainer) this.hpContainer.style.animationPlayState = playState;
      if (this.joystickBase) this.joystickBase.style.animationPlayState = playState;
      if (this.alertBanner) this.alertBanner.style.animationPlayState = playState;
    }

    /**
     * Boss Special Attack (HUD SCRAMBLE): Swaps Left Joystick and Right Fire/Dash positions cleanly
     */
    setScrambled(active) {
      const next = !!active;
      this.scrambled = next;
      this._applyScrambleLayout(next);

      // Reset Fire drag offset cleanly whenever controls swap or restore
      this.fireOffset.x = 0;
      this.fireOffset.y = 0;
      if (this.fireBtn) {
        this.fireBtn.style.transform = 'translate3d(0, 0, 0)';
      }
      if (!this.isFireHijacked()) {
        this.fireReturning = false;
        if (this.fireTether) this.fireTether.classList.add('hidden');
      }

      this.updateAnchors();
      requestAnimationFrame(() => this.updateAnchors());
      this._refreshAlerts();
    }

    _applyScrambleLayout(scrambled) {
      if (!this.joystickZone || !this.actionZone) return;
      if (scrambled) {
        this.joystickZone.style.left = 'auto';
        this.joystickZone.style.right = 'max(22px, env(safe-area-inset-right))';
        this.actionZone.style.right = 'auto';
        this.actionZone.style.left = 'max(24px, env(safe-area-inset-left))';
        this.actionZone.style.flexDirection = 'row-reverse';
      } else {
        this.joystickZone.style.left = '';
        this.joystickZone.style.right = '';
        this.actionZone.style.right = '';
        this.actionZone.style.left = '';
        this.actionZone.style.flexDirection = '';
      }
    }

    isScrambled() {
      return !!this.scrambled;
    }

    setBossAlert(text) {
      this.bossAlertOverride = text || '';
      this._refreshAlerts();
    }

    clearAllHijackers() {
      this.activeHijackers.forEach((h) => h && h.el && h.el.remove());
      this.activeHijackers = [];
      this.fireOffset.x = 0;
      this.fireOffset.y = 0;
      this.fireReturning = false;
      if (this.fireBtn) {
        this.fireBtn.style.transform = 'translate3d(0, 0, 0)';
        this.fireBtn.classList.remove('hijacked-thief');
      }
      if (this.fireTether) this.fireTether.classList.add('hidden');
      if (this.hpContainer) this.hpContainer.classList.remove('hijacked-leech');
      if (this.joystickBase) this.joystickBase.classList.remove('hijacked-jammer');
      if (this.jammedLabel) this.jammedLabel.classList.add('hidden');
      this._refreshAlerts();
    }

    updateAnchors() {
      if (!this.fireAnchor) return;
      const r = this.fireAnchor.getBoundingClientRect();
      this.fireHomeCenter.x = r.left + r.width * 0.5;
      this.fireHomeCenter.y = r.top + r.height * 0.5;
    }

    hasType(type) {
      return this.activeHijackers.some((h) => h && h.type === type);
    }

    isFireHijacked() {
      return this.activeHijackers.some((h) => h && h.type === 'thief' && h.state === 'attached');
    }

    isJoystickJammed() {
      return this.activeHijackers.some((h) => h && h.type === 'jammer' && h.state === 'attached');
    }

    /**
     * Launch a hijacker from arena coords onto the phone glass.
     * waveNum controls Pro Mimic mode (Wave 4+ hides "FAKE! SWIPE" and shows "F1RE"/"D4SH" + red sparks).
     */
    launchFromArena(type, startX, startY, waveNum = 1) {
      if (!this.layerEl) return false;
      if (this.hasType(type)) return false;
      this.updateAnchors();

      const vw = window.innerWidth || 800;
      const vh = window.innerHeight || 400;
      const safeStartX = Math.max(32, Math.min(vw - 32, Number.isFinite(startX) ? startX : vw * 0.5));
      const safeStartY = Math.max(70, Math.min(vh - 32, Number.isFinite(startY) ? startY : vh * 0.4));

      const mimicStyle = type === 'mimic' ? (Math.random() < 0.65 ? 'fire' : 'dash') : null;
      const isProMimic = type === 'mimic' && waveNum >= 4;
      const target = this._getAttachTarget(type, mimicStyle);
      const id = nextHijackerId++;
      const el = this._createHijackerDOM(id, type, mimicStyle, isProMimic);
      this.layerEl.appendChild(el);

      const hijacker = {
        id,
        type,
        mimicStyle,
        isProMimic,
        state: 'jumping',
        x: safeStartX,
        y: safeStartY,
        startX: safeStartX,
        startY: safeStartY,
        targetX: target.x,
        targetY: target.y,
        jumpProgress: 0,
        jumpDuration: 0.46,
        vx: 0,
        vy: 0,
        steerTimer: 0,
        scratchTimer: 0,
        biteTimer: 0.5,
        phase: 0,
        mimicLife: 13.5,
        sparkTimer: 0.35,
        touchHoldTimer: 0,
        grabbedByTouchId: null,
        el,
      };

      this.activeHijackers.push(hijacker);
      if (window.Sound) window.Sound.playHijackJump();
      this._refreshAlerts();
      return true;
    }

    _getAttachTarget(type, mimicStyle) {
      const vw = window.innerWidth || 800;

      if (type === 'thief' && this.fireBtn) {
        const r = this.fireBtn.getBoundingClientRect();
        return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.34 };
      }
      if (type === 'leech' && this.hpContainer) {
        const r = this.hpContainer.getBoundingClientRect();
        return { x: r.left + r.width * 0.62, y: r.top + r.height * 0.52 };
      }
      if (type === 'jammer' && this.joystickBase) {
        const r = this.joystickBase.getBoundingClientRect();
        const xOff = this.scrambled ? r.width * 0.22 : r.width * 0.78;
        return { x: r.left + xOff, y: r.top + r.height * 0.14 };
      }
      if (mimicStyle === 'dash' && this.dashBtn) {
        const r = this.dashBtn.getBoundingClientRect();
        const shiftX = this.scrambled ? 54 : -54;
        return {
          x: Math.max(58, Math.min(vw - 58, r.left + r.width * 0.5 + shiftX)),
          y: Math.max(115, r.top - 42),
        };
      }
      if (this.fireAnchor) {
        const rf = this.fireAnchor.getBoundingClientRect();
        return {
          x: Math.max(58, Math.min(vw - 58, rf.left + rf.width * 0.48)),
          y: Math.max(115, rf.top - 60),
        };
      }
      return { x: vw * 0.7, y: 180 };
    }

    _createHijackerDOM(id, type, mimicStyle, isProMimic) {
      const wrap = document.createElement('div');
      wrap.className = `hijacker-entity type-${type}`;
      if (type === 'mimic' && mimicStyle === 'dash') {
        wrap.classList.add('mimic-dash');
      }
      wrap.dataset.hid = String(id);

      if (type === 'mimic') {
        const isFire = mimicStyle === 'fire';
        const lookClass = isFire ? 'mimic-fire-look' : 'mimic-dash-look';
        const iconSvg = isFire
          ? `<svg class="btn-svg fire-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
               <circle cx="12" cy="12" r="7"></circle>
               <circle cx="12" cy="12" r="2.2" fill="currentColor"></circle>
               <path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"></path>
             </svg>`
          : `<svg class="btn-svg" viewBox="0 0 24 24" fill="currentColor">
               <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"></path>
             </svg>`;

        // Wave 1-3: Training label ("FIRE"/"DASH" + "FAKE! SWIPE" hint)
        // Wave 4+: Pro Mimic hides "FAKE! SWIPE" and shows subtle glitch text ("F1RE" / "D4SH") + subtle red sparks
        const label = isProMimic ? (isFire ? 'F1RE' : 'D4SH') : (isFire ? 'FIRE' : 'DASH');
        const hintHtml = isProMimic ? '' : '<div class="mimic-hint">FAKE! SWIPE</div>';
        const sparkHtml = isProMimic
          ? `<svg class="mimic-red-spark" viewBox="0 0 100 100" fill="none" style="position:absolute;inset:-8px;width:calc(100% + 16px);height:calc(100% + 16px);pointer-events:none;opacity:0;transition:opacity 0.08s linear;filter:drop-shadow(0 0 6px #ff1e56);">
               <path d="M74 14 L82 22 L77 28 L88 35" stroke="#ff2a55" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
               <circle cx="84" cy="20" r="2.5" fill="#ff99b3"/>
               <path d="M18 76 L24 69 L16 64" stroke="#ff1e56" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
               <circle cx="20" cy="73" r="2" fill="#ff5a79"/>
             </svg>`
          : '';

        wrap.innerHTML = `
          <div class="mimic-shell ${lookClass}">
            <div class="btn-pulse-ring"></div>
            <div class="mimic-glitch-line"></div>
            <div class="btn-inner">
              ${iconSvg}
              <span class="btn-text" style="${isProMimic ? 'letter-spacing:1.6px;text-shadow:1px 0 4px rgba(255,30,86,0.75);' : ''}">${label}</span>
            </div>
          </div>
          ${sparkHtml}
          ${hintHtml}
        `;
        return wrap;
      }

      let svgContent = '';
      let tagText = 'FLICK!';
      if (type === 'thief') {
        tagText = 'FLICK THIEF';
        svgContent = `<svg class="hijacker-svg" viewBox="0 0 64 64">
          <g stroke="#ffb800" stroke-width="3" stroke-linecap="round" fill="none">
            <path d="M16 20 L4 10 M14 32 L2 32 M16 44 L4 54" />
            <path d="M48 20 L60 10 M50 32 L62 32 M48 44 L60 54" />
          </g>
          <circle cx="32" cy="32" r="17" fill="#2b0c12" stroke="#ffb800" stroke-width="2.5"/>
          <circle cx="26" cy="29" r="3.5" fill="#00f0ff"/>
          <circle cx="38" cy="29" r="3.5" fill="#00f0ff"/>
          <path d="M24 39 L29 44 L35 44 L40 39" stroke="#ff1e56" stroke-width="2.5" fill="none"/>
        </svg>`;
      } else if (type === 'leech') {
        tagText = 'FLICK LEECH';
        svgContent = `<svg class="hijacker-svg" viewBox="0 0 64 64">
          <ellipse cx="32" cy="32" rx="22" ry="15" fill="#420518" stroke="#ff4d79" stroke-width="2.5"/>
          <path d="M15 24 Q32 14 49 24 M15 40 Q32 50 49 40" stroke="#ff8aa5" stroke-width="2" fill="none"/>
          <circle cx="24" cy="32" r="4" fill="#ff1e56"/>
          <circle cx="32" cy="32" r="5" fill="#fff0f5"/>
          <circle cx="40" cy="32" r="4" fill="#ff1e56"/>
        </svg>`;
      } else if (type === 'jammer') {
        tagText = 'FLICK JAMMER';
        svgContent = `<svg class="hijacker-svg" viewBox="0 0 64 64">
          <polygon points="32,8 54,20 54,44 32,56 10,44 10,20" fill="#23073d" stroke="#c366ff" stroke-width="2.5"/>
          <circle cx="32" cy="32" r="10" fill="none" stroke="#00f0ff" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M25 25 L39 39 M39 25 L25 39" stroke="#ff3366" stroke-width="3" stroke-linecap="round"/>
        </svg>`;
      }

      wrap.innerHTML = `
        <div class="hijacker-halo"></div>
        <div class="hijacker-body">${svgContent}</div>
        <div class="hijacker-tag">${tagText}</div>
      `;
      return wrap;
    }

    _spawnGlassCrack(screenX, screenY) {
      if (!this.crackLayer) return;
      const w = window.innerWidth || 1000;
      const h = window.innerHeight || 500;
      const cx = (screenX / w) * 1000;
      const cy = (screenY / h) * 500;

      const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const rays = 7;
      for (let i = 0; i < rays; i++) {
        const ang = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.42;
        const len1 = 22 + Math.random() * 24;
        const len2 = 48 + Math.random() * 58;
        const midX = cx + Math.cos(ang + 0.14) * len1;
        const midY = cy + Math.sin(ang + 0.14) * len1;
        const endX = cx + Math.cos(ang) * len2;
        const endY = cy + Math.sin(ang) * len2;

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${midX.toFixed(1)} ${midY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`);
        path.setAttribute('class', 'glass-crack-path');
        group.appendChild(path);

        const subAng = ang + (Math.random() < 0.5 ? 0.55 : -0.55);
        const subX = midX + Math.cos(subAng) * (18 + Math.random() * 24);
        const subY = midY + Math.sin(subAng) * (18 + Math.random() * 24);
        const subPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        subPath.setAttribute('d', `M ${midX.toFixed(1)} ${midY.toFixed(1)} L ${subX.toFixed(1)} ${subY.toFixed(1)}`);
        subPath.setAttribute('class', 'glass-crack-sub');
        group.appendChild(subPath);
      }

      this.crackLayer.appendChild(group);
      setTimeout(() => {
        if (group.parentNode) group.parentNode.removeChild(group);
      }, 4900);
    }

    triggerGlitchBurst(slices = 4) {
      if (this.glitchOverlay) {
        this.glitchOverlay.classList.remove('glitch-burst');
        void this.glitchOverlay.offsetWidth;
        this.glitchOverlay.classList.add('glitch-burst');
      }

      if (!this.glitchBars) return;
      for (let i = 0; i < slices; i++) {
        const bar = document.createElement('div');
        bar.className = 'glitch-slice';
        bar.style.top = `${Math.floor(Math.random() * 92)}%`;
        bar.style.height = `${4 + Math.floor(Math.random() * 14)}px`;
        this.glitchBars.appendChild(bar);
        setTimeout(() => {
          if (bar.parentNode) bar.parentNode.removeChild(bar);
        }, 300);
      }
    }

    _spawnElectricShockFX(originX, originY) {
      if (this.shockOverlay) {
        this.shockOverlay.classList.remove('active');
        void this.shockOverlay.offsetWidth;
        this.shockOverlay.classList.add('active');
      }
      this.triggerGlitchBurst(6);

      if (!this.shockSvg) return;
      const w = window.innerWidth || 1000;
      const h = window.innerHeight || 500;
      const sx = (originX / w) * 1000;
      const sy = (originY / h) * 500;

      for (let b = 0; b < 5; b++) {
        const ang = (Math.PI * 2 * b) / 5 + Math.random() * 0.5;
        let px = sx;
        let py = sy;
        let d = `M ${px.toFixed(1)} ${py.toFixed(1)}`;
        for (let seg = 1; seg <= 6; seg++) {
          const step = 45 + Math.random() * 55;
          px += Math.cos(ang + (Math.random() - 0.5) * 0.8) * step;
          py += Math.sin(ang + (Math.random() - 0.5) * 0.8) * step;
          d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        const bolt = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        bolt.setAttribute('d', d);
        bolt.setAttribute('class', 'shock-bolt');
        this.shockSvg.appendChild(bolt);
        setTimeout(() => {
          if (bolt.parentNode) bolt.parentNode.removeChild(bolt);
        }, 440);
      }
    }

    _refreshAlerts() {
      if (!this.vignetteEl || !this.alertBanner || !this.alertText) return;
      const attached = this.activeHijackers.filter((h) => h && h.state === 'attached');

      if (this.scrambled) {
        this.vignetteEl.classList.add('warning');
        this.alertBanner.classList.remove('hidden');
        this.alertText.textContent = 'HUD SCRAMBLE! CONTROLS SWAPPED!';
        return;
      }

      if (this.bossAlertOverride) {
        this.vignetteEl.classList.add('warning');
        this.alertBanner.classList.remove('hidden');
        this.alertText.textContent = this.bossAlertOverride;
        return;
      }

      if (attached.length === 0) {
        this.vignetteEl.classList.remove('warning');
        this.alertBanner.classList.add('hidden');
        return;
      }

      this.vignetteEl.classList.add('warning');
      this.alertBanner.classList.remove('hidden');

      if (attached.length >= 2) {
        this.alertText.textContent = `MULTIPLE BREACH (${attached.length})! SWIPE OFF GLASS!`;
        return;
      }

      const h = attached[0];
      if (h.type === 'thief') {
        this.alertText.textContent = 'THIEF STEALING FIRE! SWIPE IT OFF!';
      } else if (h.type === 'leech') {
        this.alertText.textContent = 'LEECH DRAINING HEALTH! SWIPE IT OFF!';
      } else if (h.type === 'jammer') {
        this.alertText.textContent = 'JOYSTICK JAMMED & REVERSED! SWIPE IT!';
      } else if (h.type === 'mimic') {
        this.alertText.textContent = h.isProMimic
          ? 'ANOMALY ON HUD! CHECK YOUR BUTTONS!'
          : 'FAKE BUTTON DETECTED! SWIPE, DO NOT TAP!';
      }
    }

    findHijackerAt(clientX, clientY) {
      let best = null;
      let bestDist = Infinity;

      for (const h of this.activeHijackers) {
        if (!h || h.state !== 'attached') continue;
        const hitRadius = h.type === 'mimic' ? 50 : h.type === 'jammer' ? 48 : 60;
        const dist = Math.hypot(clientX - h.x, clientY - h.y);
        if (dist < hitRadius && dist < bestDist) {
          bestDist = dist;
          best = h;
        }
      }
      return best;
    }

    onHijackerTouchStart(hijacker, touchId) {
      if (!hijacker || !hijacker.el) return false;
      hijacker.grabbedByTouchId = touchId;
      hijacker.touchHoldTimer = 0;
      hijacker.el.classList.add('grabbed');

      if (hijacker.type === 'mimic') {
        return false;
      }

      const now = performance.now();
      const prevTap = this.lastTapInfo.get(hijacker.id) || 0;
      this.lastTapInfo.set(hijacker.id, now);

      if (now - prevTap < 380) {
        this.lastTapInfo.delete(hijacker.id);
        this.smashHijacker(hijacker, 0, 0, true);
        return true;
      }
      return false;
    }

    onHijackerTouchMove(hijackerId, dx, dy) {
      const h = this.activeHijackers.find((item) => item && item.id === hijackerId);
      if (!h || h.state !== 'attached') return false;

      const dist = Math.hypot(dx, dy);
      if (dist >= 24) {
        this.smashHijacker(h, dx / dist, dy / dist, false);
        return true;
      }
      return false;
    }

    onHijackerTouchEnd(hijackerId, totalMoveDist) {
      const h = this.activeHijackers.find((item) => item && item.id === hijackerId);
      if (!h) return;

      h.grabbedByTouchId = null;
      h.touchHoldTimer = 0;
      if (h.el) h.el.classList.remove('grabbed');

      if (h.type === 'mimic' && h.state === 'attached' && totalMoveDist < 20) {
        this._detonateMimicTrap(h);
      }
    }

    _detonateMimicTrap(h) {
      const idx = this.activeHijackers.indexOf(h);
      if (idx === -1) return;
      this.activeHijackers.splice(idx, 1);

      const shockX = h.x;
      const shockY = h.y;
      if (h.el && h.el.parentNode) h.el.parentNode.removeChild(h.el);

      if (window.Sound) window.Sound.playElectricShock();
      this._spawnElectricShockFX(shockX, shockY);
      this._refreshAlerts();

      if (this.cb && this.cb.onElectricShock) {
        this.cb.onElectricShock(2.0, 8);
      }
    }

    smashHijacker(hijacker, dirX, dirY, isDoubleTap) {
      const idx = this.activeHijackers.indexOf(hijacker);
      if (idx === -1) return;
      this.activeHijackers.splice(idx, 1);

      if (hijacker.el && hijacker.el.parentNode) {
        hijacker.el.parentNode.removeChild(hijacker.el);
      }

      if (hijacker.type === 'thief') {
        if (this.fireBtn) this.fireBtn.classList.remove('hijacked-thief');
        this.fireReturning = true;
      } else if (hijacker.type === 'leech') {
        if (this.hpContainer) this.hpContainer.classList.remove('hijacked-leech');
      } else if (hijacker.type === 'jammer') {
        if (this.joystickBase) this.joystickBase.classList.remove('hijacked-jammer');
        if (this.jammedLabel) this.jammedLabel.classList.add('hidden');
      }

      this.totalSmashed++;
      if (window.Sound) window.Sound.playFlick();
      this._refreshAlerts();

      if (!this.cb || !this.cb.getArenaTargetForFlick || !this.layerEl) return;

      const target = this.cb.getArenaTargetForFlick(
        hijacker.x,
        hijacker.y,
        dirX,
        dirY,
        isDoubleTap
      );

      const projEl = document.createElement('div');
      projEl.className = 'smash-projectile';
      this.layerEl.appendChild(projEl);

      this.smashProjectiles.push({
        type: hijacker.type,
        startX: hijacker.x,
        startY: hijacker.y,
        targetScreenX: target.screenX,
        targetScreenY: target.screenY,
        worldX: target.worldX,
        worldY: target.worldY,
        progress: 0,
        duration: 0.34,
        el: projEl,
      });
    }

    update(dt) {
      if (this.paused || !Number.isFinite(dt)) return;

      const vw = window.innerWidth || 800;
      const vh = window.innerHeight || 400;

      for (let i = this.activeHijackers.length - 1; i >= 0; i--) {
        const h = this.activeHijackers[i];
        if (!h || !h.el) {
          this.activeHijackers.splice(i, 1);
          continue;
        }

        if (h.state === 'jumping') {
          h.jumpProgress += dt / h.jumpDuration;
          const t = Math.min(1, h.jumpProgress);
          const ease = 1 - Math.pow(1 - t, 3);

          const liveTarget = this._getAttachTarget(h.type, h.mimicStyle);
          h.x = h.startX + (liveTarget.x - h.startX) * ease;
          h.y = h.startY + (liveTarget.y - h.startY) * ease - Math.sin(t * Math.PI) * 52;

          const scale = 0.28 + ease * 0.82;
          h.el.style.transform = `translate3d(${h.x}px, ${h.y}px, 0) scale(${scale.toFixed(3)})`;

          if (t >= 1) {
            h.state = 'attached';
            h.x = liveTarget.x;
            h.y = liveTarget.y;
            this._onGlassImpact(h);
          }
        } else if (h.state === 'attached') {
          if (h.type === 'thief') {
            this._updateThief(h, dt, vw, vh);
          } else if (h.type === 'leech') {
            this._updateLeech(h, dt);
          } else if (h.type === 'jammer') {
            this._updateJammer(h, dt);
          } else if (h.type === 'mimic') {
            if (h.isProMimic) {
              h.sparkTimer -= dt;
              if (h.sparkTimer <= 0) {
                const sparkEl = h.el.querySelector('.mimic-red-spark');
                if (sparkEl) {
                  const flashOn = sparkEl.style.opacity !== '1';
                  if (flashOn) {
                    sparkEl.style.opacity = '1';
                    sparkEl.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
                    h.sparkTimer = 0.14 + Math.random() * 0.1;
                  } else {
                    sparkEl.style.opacity = '0';
                    h.sparkTimer = 0.65 + Math.random() * 0.85;
                  }
                } else {
                  h.sparkTimer = 0.8;
                }
              }
            }

            if (h.grabbedByTouchId !== null) {
              h.touchHoldTimer += dt;
              if (h.touchHoldTimer >= 0.26) {
                this._detonateMimicTrap(h);
                continue;
              }
            }
            h.mimicLife -= dt;
            if (h.mimicLife <= 0) {
              if (h.el.parentNode) h.el.parentNode.removeChild(h.el);
              this.activeHijackers.splice(i, 1);
              this._refreshAlerts();
              continue;
            }
          }
          h.el.style.transform = `translate3d(${h.x}px, ${h.y}px, 0) scale(1)`;
        }
      }

      // Spring-return Fire button back home after Thief is smashed
      if (this.fireReturning && !this.isFireHijacked() && this.fireBtn) {
        const spring = Math.min(1, dt * 11);
        this.fireOffset.x += (0 - this.fireOffset.x) * spring;
        this.fireOffset.y += (0 - this.fireOffset.y) * spring;

        if (Math.hypot(this.fireOffset.x, this.fireOffset.y) < 1.2) {
          this.fireOffset.x = 0;
          this.fireOffset.y = 0;
          this.fireReturning = false;
          if (this.fireTether) this.fireTether.classList.add('hidden');
        } else {
          this._updateFireTether();
        }
        this.fireBtn.style.transform = `translate3d(${this.fireOffset.x.toFixed(1)}px, ${this.fireOffset.y.toFixed(1)}px, 0)`;
      }

      // Update smashed hijackers flying back down into the arena as grenades
      for (let i = this.smashProjectiles.length - 1; i >= 0; i--) {
        const p = this.smashProjectiles[i];
        if (!p || !p.el) {
          this.smashProjectiles.splice(i, 1);
          continue;
        }
        p.progress += dt / p.duration;
        const t = Math.min(1, p.progress);

        const curX = p.startX + (p.targetScreenX - p.startX) * t;
        const curY = p.startY + (p.targetScreenY - p.startY) * t - Math.sin(t * Math.PI) * 38;
        const scale = 1.25 - t * 0.88;

        p.el.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(${scale.toFixed(3)})`;
        p.el.style.opacity = String(1 - t * 0.25);

        if (t >= 1) {
          if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
          this.smashProjectiles.splice(i, 1);
          if (this.cb && this.cb.onGrenadeImpact) {
            this.cb.onGrenadeImpact(p.worldX, p.worldY, p.type);
          }
        }
      }
    }

    _onGlassImpact(h) {
      if (window.Sound) window.Sound.playGlassImpact();
      this._spawnGlassCrack(h.x, h.y);
      this.triggerGlitchBurst(4);
      if (this.cb && this.cb.onGlassHit) this.cb.onGlassHit(h.type);

      if (h.type === 'thief') {
        if (this.fireBtn) this.fireBtn.classList.add('hijacked-thief');
        this.fireReturning = false;
        if (this.fireTether) this.fireTether.classList.remove('hidden');
        h.vx = (this.scrambled ? 1 : -1) * (155 + Math.random() * 65);
        h.vy = -(120 + Math.random() * 75);
        h.steerTimer = 1.1;
      } else if (h.type === 'leech') {
        if (this.hpContainer) this.hpContainer.classList.add('hijacked-leech');
      } else if (h.type === 'jammer') {
        if (this.joystickBase) this.joystickBase.classList.add('hijacked-jammer');
        if (this.jammedLabel) this.jammedLabel.classList.remove('hidden');
        if (window.Sound) window.Sound.playJammerStatic();
      }
      this._refreshAlerts();
    }

    _updateThief(h, dt, vw, vh) {
      if (!this.fireBtn) return;
      this.updateAnchors();

      h.steerTimer -= dt;
      if (h.steerTimer <= 0) {
        h.steerTimer = 0.85 + Math.random() * 0.75;
        const angle = Math.random() * Math.PI * 2;
        const speed = 155 + Math.random() * 70;
        h.vx = Math.cos(angle) * speed;
        h.vy = Math.sin(angle) * speed;
      }

      h.scratchTimer -= dt;
      if (h.scratchTimer <= 0) {
        h.scratchTimer = 0.9;
        if (window.Sound) window.Sound.playThiefScratch();
      }

      this.fireOffset.x += h.vx * dt;
      this.fireOffset.y += h.vy * dt;

      const minScreenX = this.scrambled ? 68 : Math.max(175, vw * 0.26);
      const maxScreenX = this.scrambled ? Math.min(vw - 175, vw * 0.74) : vw - 68;
      const minScreenY = 104;
      const maxScreenY = vh - 68;

      let curCenterX = this.fireHomeCenter.x + this.fireOffset.x;
      let curCenterY = this.fireHomeCenter.y + this.fireOffset.y;

      if (curCenterX < minScreenX) {
        curCenterX = minScreenX;
        h.vx = Math.abs(h.vx);
      } else if (curCenterX > maxScreenX) {
        curCenterX = maxScreenX;
        h.vx = -Math.abs(h.vx);
      }

      if (curCenterY < minScreenY) {
        curCenterY = minScreenY;
        h.vy = Math.abs(h.vy);
      } else if (curCenterY > maxScreenY) {
        curCenterY = maxScreenY;
        h.vy = -Math.abs(h.vy);
      }

      this.fireOffset.x = curCenterX - this.fireHomeCenter.x;
      this.fireOffset.y = curCenterY - this.fireHomeCenter.y;

      this.fireBtn.style.transform = `translate3d(${this.fireOffset.x.toFixed(1)}px, ${this.fireOffset.y.toFixed(1)}px, 0)`;
      this._updateFireTether();

      h.x = curCenterX;
      h.y = curCenterY - 12;
    }

    _updateFireTether() {
      if (!this.fireTether) return;
      const dx = this.fireOffset.x;
      const dy = this.fireOffset.y;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      this.fireTether.style.left = `${this.fireHomeCenter.x}px`;
      this.fireTether.style.top = `${this.fireHomeCenter.y}px`;
      this.fireTether.style.width = `${dist}px`;
      this.fireTether.style.transform = `rotate(${angle}rad)`;
    }

    _updateLeech(h, dt) {
      if (!this.hpContainer) return;
      const r = this.hpContainer.getBoundingClientRect();
      h.phase += dt * 3.8;
      h.x = r.left + r.width * (0.58 + Math.sin(h.phase) * 0.24);
      h.y = r.top + r.height * 0.56;

      h.biteTimer -= dt;
      if (h.biteTimer <= 0) {
        h.biteTimer = 0.6;
        if (window.Sound) window.Sound.playLeechBite();
        if (this.cb && this.cb.onDrainHp) this.cb.onDrainHp(3.8);
      }
    }

    _updateJammer(h, dt) {
      if (!this.joystickBase) return;
      const r = this.joystickBase.getBoundingClientRect();
      h.phase += dt * 4.5;
      const xAnchor = this.scrambled ? 0.22 : 0.78;
      h.x = r.left + r.width * xAnchor + Math.cos(h.phase) * 4;
      h.y = r.top + r.height * 0.14 + Math.sin(h.phase) * 4;

      h.scratchTimer -= dt;
      if (h.scratchTimer <= 0) {
        h.scratchTimer = 1.4;
        if (window.Sound) window.Sound.playJammerStatic();
      }
    }
  }

  window.HijackManager = HijackManager;
})();

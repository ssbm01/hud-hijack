/* ==========================================================
   HUD HIJACK - AAA Metallic Rooftop Helipad 3D Engine (Three.js r128)
   Procedural PBR Steel Deck, Open Skyline, Real-Time Soft Shadows,
   Exo-Suit Operative, Armored Drones, Overlord War-Mech (<50% Smoke/Sparks),
   Z-Axis Lens Leap, Camera Weight Tilt & Boss 3D Camera Hijack
   Locked 60 FPS Mobile Architecture (Pure ASCII)
   ========================================================== */

(function () {
  // 3D Rooftop Helipad World Dimensions (XZ Deck Plane at Y = 0)
  const ARENA_HALF_W = 21.0;
  const ARENA_MIN_Z = -12.0;
  const ARENA_MAX_Z = 13.5;
  const ARENA_W = ARENA_HALF_W * 2;
  const ARENA_D = ARENA_MAX_Z - ARENA_MIN_Z;
  const ARENA_CENTER_Z = (ARENA_MIN_Z + ARENA_MAX_Z) * 0.5;

  const MAX_LEVELS = 10;
  const WAVES_PER_LEVEL = 5;

  const STORAGE_KEY_SCORE = 'hud_hijack_best_score_v1';
  const STORAGE_KEY_WAVE = 'hud_hijack_best_wave_v1';
  const STORAGE_KEY_UNLOCKED = 'hud_hijack_unlocked_level_v1';
  const STORAGE_KEY_STARS = 'hud_hijack_level_stars_v1';

  // 4 Symmetrical Armored Steel & Concrete Cover Barriers
  const PILLARS = [
    { cx: -10.0, cz: -4.2, w: 3.3, d: 2.3, h: 2.65 },
    { cx: 10.0, cz: -4.2, w: 3.3, d: 2.3, h: 2.65 },
    { cx: -10.0, cz: 5.2, w: 3.3, d: 2.3, h: 2.65 },
    { cx: 10.0, cz: 5.2, w: 3.3, d: 2.3, h: 2.65 },
  ].map((p) => ({
    ...p,
    minX: p.cx - p.w * 0.5,
    maxX: p.cx + p.w * 0.5,
    minZ: p.cz - p.d * 0.5,
    maxZ: p.cz + p.d * 0.5,
  }));

  // 10 Distinct Rooftop Atmospheric Lighting Moods & Progressive Difficulty (Level 1 -> Level 10)
  const LEVEL_CONFIGS = [
    {
      level: 1, name: 'OUTPOST', mood: 'TWILIGHT BLUE',
      primary: '#00f5ff', secondary: '#3b82f6',
      hexPrimary: 0x00f5ff, hexSecondary: 0x3b82f6,
      hexSky: 0x162442, hexFog: 0x13203b,
      hexDirLight: 0xcfe8ff, dirIntensity: 1.55,
      hexHemiSky: 0x7cb8ff, hexHemiGround: 0x1d263b,
      baseQuota: 7, quotaStep: 2, enemyHpMult: 0.9, enemySpeedMult: 0.92,
      bossHp: 1450, bossSpeed: 4.8, scrambleMin: 11.2, hijackInterval: 6.4,
    },
    {
      level: 2, name: 'GRIDLINE', mood: 'SUNSET AMBER',
      primary: '#ff9a2e', secondary: '#ff3b7f',
      hexPrimary: 0xff9a2e, hexSecondary: 0xff3b7f,
      hexSky: 0x3b1f2b, hexFog: 0x361c26,
      hexDirLight: 0xffc078, dirIntensity: 1.65,
      hexHemiSky: 0xff9d66, hexHemiGround: 0x291821,
      baseQuota: 8, quotaStep: 3, enemyHpMult: 1.0, enemySpeedMult: 0.98,
      bossHp: 1785, bossSpeed: 5.2, scrambleMin: 10.8, hijackInterval: 6.0,
    },
    {
      level: 3, name: 'RELAY', mood: 'STORMY VIOLET',
      primary: '#b967ff', secondary: '#38bdf8',
      hexPrimary: 0xb967ff, hexSecondary: 0x38bdf8,
      hexSky: 0x22173d, hexFog: 0x1e1436,
      hexDirLight: 0xdcc4ff, dirIntensity: 1.52,
      hexHemiSky: 0x9b7cff, hexHemiGround: 0x1a142e,
      baseQuota: 9, quotaStep: 3, enemyHpMult: 1.12, enemySpeedMult: 1.04,
      bossHp: 2125, bossSpeed: 5.6, scrambleMin: 10.4, hijackInterval: 5.7,
    },
    {
      level: 4, name: 'NEXUS', mood: 'GOLDEN DUSK',
      primary: '#ffcf33', secondary: '#ff7a00',
      hexPrimary: 0xffcf33, hexSecondary: 0xff7a00,
      hexSky: 0x362819, hexFog: 0x302316,
      hexDirLight: 0xffe099, dirIntensity: 1.68,
      hexHemiSky: 0xffcb77, hexHemiGround: 0x241b12,
      baseQuota: 10, quotaStep: 3, enemyHpMult: 1.24, enemySpeedMult: 1.09,
      bossHp: 2465, bossSpeed: 6.0, scrambleMin: 10.0, hijackInterval: 5.4,
    },
    {
      level: 5, name: 'CITADEL', mood: 'CRIMSON OVERCAST',
      primary: '#ff2e63', secondary: '#ff7b33',
      hexPrimary: 0xff2e63, hexSecondary: 0xff7b33,
      hexSky: 0x38131f, hexFog: 0x30101b,
      hexDirLight: 0xffb3ba, dirIntensity: 1.58,
      hexHemiSky: 0xff6e84, hexHemiGround: 0x240f17,
      baseQuota: 11, quotaStep: 3, enemyHpMult: 1.36, enemySpeedMult: 1.14,
      bossHp: 2890, bossSpeed: 6.4, scrambleMin: 9.7, hijackInterval: 5.1,
    },
    {
      level: 6, name: 'VORTEX', mood: 'EMERALD NIGHTFALL',
      primary: '#16f296', secondary: '#00d9ff',
      hexPrimary: 0x16f296, hexSecondary: 0x00d9ff,
      hexSky: 0x0f2d2e, hexFog: 0x0d2729,
      hexDirLight: 0xbefae5, dirIntensity: 1.55,
      hexHemiSky: 0x62e8c7, hexHemiGround: 0x102124,
      baseQuota: 12, quotaStep: 4, enemyHpMult: 1.5, enemySpeedMult: 1.19,
      bossHp: 3315, bossSpeed: 6.8, scrambleMin: 9.4, hijackInterval: 4.8,
    },
    {
      level: 7, name: 'PHANTOM', mood: 'ARCTIC DAWN',
      primary: '#5ce1ff', secondary: '#c084fc',
      hexPrimary: 0x5ce1ff, hexSecondary: 0xc084fc,
      hexSky: 0x1b2e4a, hexFog: 0x182942,
      hexDirLight: 0xe3f4ff, dirIntensity: 1.65,
      hexHemiSky: 0xa6dcff, hexHemiGround: 0x1c2438,
      baseQuota: 13, quotaStep: 4, enemyHpMult: 1.64, enemySpeedMult: 1.24,
      bossHp: 3740, bossSpeed: 7.2, scrambleMin: 9.1, hijackInterval: 4.5,
    },
    {
      level: 8, name: 'APEX', mood: 'SOLAR FLARE',
      primary: '#ff7a18', secondary: '#ff1f8f',
      hexPrimary: 0xff7a18, hexSecondary: 0xff1f8f,
      hexSky: 0x3b1b1e, hexFog: 0x331619,
      hexDirLight: 0xffc68f, dirIntensity: 1.7,
      hexHemiSky: 0xff935c, hexHemiGround: 0x261218,
      baseQuota: 14, quotaStep: 4, enemyHpMult: 1.78, enemySpeedMult: 1.29,
      bossHp: 4250, bossSpeed: 7.6, scrambleMin: 8.8, hijackInterval: 4.3,
    },
    {
      level: 9, name: 'ECLIPSE', mood: 'ACID ECLIPSE',
      primary: '#a3ff12', secondary: '#c026d3',
      hexPrimary: 0xa3ff12, hexSecondary: 0xc026d3,
      hexSky: 0x1d2621, hexFog: 0x18211d,
      hexDirLight: 0xe2ffbd, dirIntensity: 1.56,
      hexHemiSky: 0xa9e878, hexHemiGround: 0x1c1529,
      baseQuota: 15, quotaStep: 4, enemyHpMult: 1.94, enemySpeedMult: 1.34,
      bossHp: 4845, bossSpeed: 8.0, scrambleMin: 8.6, hijackInterval: 4.1,
    },
    {
      level: 10, name: 'OVERLORD', mood: 'APOCALYPSE CRIMSON',
      primary: '#ff1755', secondary: '#ffcf33',
      hexPrimary: 0xff1755, hexSecondary: 0xffcf33,
      hexSky: 0x3d111a, hexFog: 0x330d16,
      hexDirLight: 0xffd19c, dirIntensity: 1.72,
      hexHemiSky: 0xff7070, hexHemiGround: 0x260c12,
      baseQuota: 16, quotaStep: 5, enemyHpMult: 2.12, enemySpeedMult: 1.4,
      bossHp: 5525, bossSpeed: 8.5, scrambleMin: 8.4, hijackInterval: 3.9,
    },
  ];

  const HIJACK_COLORS = {
    thief: { css: '#ffcf33', hex: 0xffcf33 },
    leech: { css: '#ff00aa', hex: 0xff00aa },
    jammer: { css: '#c366ff', hex: 0xc366ff },
    mimic: { css: '#00f5ff', hex: 0x00f5ff },
  };

  class ArenaGame {
    constructor() {
      window.__levelLogicBound = true;

      this.canvas = document.getElementById('arenaCanvas');

      // Core UI elements
      this.container = document.getElementById('gameContainer');
      this.hudLayer = document.getElementById('hudLayer');
      this.lobbyScreen = document.getElementById('lobbyScreen');
      this.pauseScreen = document.getElementById('pauseScreen');
      this.gameOverScreen = document.getElementById('gameOverScreen');
      this.levelMapScreen = document.getElementById('levelMapScreen');
      this.levelClearScreen = document.getElementById('levelClearScreen');
      this.damageFlash = document.getElementById('damageFlash');
      this.waveBanner = document.getElementById('waveBanner');
      this.waveBannerTitle = document.getElementById('waveBannerTitle');
      this.waveBannerSub = document.getElementById('waveBannerSub');

      // Lobby, Roadmap & Level Clear UI
      this.bestScoreValue = document.getElementById('bestScoreValue');
      this.bestWaveValue = document.getElementById('bestWaveValue');
      this.lobbyCurrentLevel = document.getElementById('lobbyCurrentLevel');
      this.selectLevelBtn = document.getElementById('selectLevelBtn');
      this.lobbyMuteText = document.getElementById('lobbyMuteText');
      this.lobbyFpsBtn = document.getElementById('lobbyFpsBtn');
      this.lobbyFpsText = document.getElementById('lobbyFpsText');
      this.fpsBadge = document.getElementById('fpsBadge');
      this.newBestBadge = document.getElementById('newBestBadge');

      this.roadmapTotalStars = document.getElementById('roadmapTotalStars');
      this.roadmapUnlockedCount = document.getElementById('roadmapUnlockedCount');
      this.levelRoadmapScroll = document.getElementById('levelRoadmapScroll');
      this.roadmapProgressLine = document.getElementById('roadmapProgressLine');
      this.levelNodeEls = Array.from(document.querySelectorAll('.level-node[data-level]'));

      this.levelClearTitle = document.getElementById('levelClearTitle');
      this.levelClearSub = document.getElementById('levelClearSub');
      this.levelClearStars = document.getElementById('levelClearStars');
      this.clearScoreEl = document.getElementById('clearScore');
      this.clearLevelEl = document.getElementById('clearLevel');
      this.clearSmashedEl = document.getElementById('clearSmashed');
      this.clearBonusEl = document.getElementById('clearBonus');
      this.nextLevelBtn = document.getElementById('nextLevelBtn');

      // In-Game HUD UI
      this.hpBarContainer = document.getElementById('hpBarContainer');
      this.hpFill = document.getElementById('hpFill');
      this.hpValue = document.getElementById('hpValue');
      this.chargeFill = document.getElementById('chargeFill');
      this.chargePct = document.getElementById('chargePct');
      this.overchargeBadge = document.getElementById('overchargeBadge');
      this.scoreValue = document.getElementById('scoreValue');
      this.waveValue = document.getElementById('waveValue');
      this.hudLevelValue = document.getElementById('hudLevelValue');
      this.waveLeftValue = document.getElementById('waveLeftValue');
      this.comboValue = document.getElementById('comboValue');
      this.centerHud = document.getElementById('centerHud');

      this.joystickBase = document.getElementById('joystickBase');
      this.joystickKnob = document.getElementById('joystickKnob');
      this.fireBtn = document.getElementById('fireBtn');
      this.gunJamOverlay = document.getElementById('gunJamOverlay');
      this.gunJamTimerEl = document.getElementById('gunJamTimer');
      this.dashBtn = document.getElementById('dashBtn');
      this.dashCooldownFill = document.getElementById('dashCooldownFill');
      this.rotateStatusMsg = document.getElementById('rotateStatusMsg');

      // Saved Campaign Progress (localStorage)
      this.bestScore = this._readStorageInt(STORAGE_KEY_SCORE, 0);
      this.bestWave = this._readStorageInt(STORAGE_KEY_WAVE, 1);
      this.unlockedLevel = Math.max(1, Math.min(MAX_LEVELS, this._readStorageInt(STORAGE_KEY_UNLOCKED, 1)));
      this.levelStars = this._readStarsMap();

      // Active & Selected Lobby Level
      this.selectedLobbyLevel = this.unlockedLevel;
      this.currentLevel = this.unlockedLevel;
      this.levelConfig = this._getLevelConfig(this.currentLevel);

      // Viewport & 3D Camera State
      this.viewW = window.innerWidth || 800;
      this.viewH = window.innerHeight || 400;
      this.cam = {
        x: 0,
        z: 1.5,
        shake: 0,
        weightTilt: 0,
        scrambleBlend: 0,
      };

      // Game State & Lightweight FPS Meter
      this.state = 'lobby';
      if (window.Sound) window.Sound.stopBgm();
      this.lastTime = 0;
      this.elapsed = 0;
      this.showFps = false;
      this.fpsFrames = 0;
      this.fpsAccum = 0;

      // Dynamic 3D Entities & FX Arrays
      this.player = null;
      this.bullets = [];
      this.bossProjectiles = [];
      this.enemies = [];
      this.boss = null;
      this.lensLeapers = [];
      this.hudSlams = [];
      this.particles = [];
      this.shockwaves = [];
      this.scorchMarks = [];
      this.afterimages = [];
      this.floatingTexts = [];
      this.cornerBeacons = [];
      this.blastLights = [];
      this._blastLightCursor = 0;

      // Structured 5-Wave Level System + Boss Scramble State
      this.score = 0;
      this.kills = 0;
      this.wave = 1;
      this.waveQuota = 8;
      this.waveSpawned = 0;
      this.waveKilled = 0;
      this.wavePauseTimer = 0;
      this.levelClearDelayTimer = 0;
      this.pendingLevelClearData = null;
      this.combo = 1;
      this.comboTimer = 0;
      this.spawnTimer = 0;
      this.hijackSpawnTimer = 5.5;
      this.jamClickCooldown = 0;
      this.hudScrambleTimer = 0;
      this.shieldHintCooldown = 0;
      this._bossBarBottom = 112;
      this._bossDamageFxTimer = 0;

      // Multi-Touch Tracking (Strictly independent per touch.identifier)
      this.activeTouches = new Map();
      this.joyTouchId = null;
      this.joyCenter = { x: 0, y: 0 };
      this.joyRadius = 42;
      this.joyVec = { x: 0, y: 0 };
      this.fireTouchIds = new Set();

      // Desktop Fallback
      this.keys = {};
      this.mouseFiring = false;
      this.mouseDragHijacker = null;

      // 1. Upgrade Lobby LEVELS Button with Glowing Current Level Pill (Zero index.html edit!)
      this._initSelectLevelButtonBadge();

      // 2. Create Lightweight DOM Boss HP Bar & Floating Text Layer
      this._createDynamicDomOverlays();

      // 3. Initialize Three.js AAA Rooftop Helipad 3D Engine
      this.hasThree = typeof window.THREE !== 'undefined';
      if (this.hasThree) {
        this._initThreeEngine();
      } else {
        console.error('Three.js r128 failed to load.');
      }

      // Layer 2 Hijack Manager (All 4 Hijackers + Pro Mimic + Scramble)
      this.hijack = new window.HijackManager({
        onDrainHp: (amt) => this.damagePlayer(amt, true),
        onElectricShock: (jamSecs, dmg) => this.applyElectricShock(jamSecs, dmg),
        onGlassHit: () => this.addShake(1.0),
        onGrenadeImpact: (wx, wz, type) => this.triggerHijackGrenade(wx, wz, type),
        getArenaTargetForFlick: (sx, sy, dx, dy, isDoubleTap) =>
          this.computeFlickArenaTarget(sx, sy, dx, dy, isDoubleTap),
      });

      this._resize();
      this._bindUI();
      this._bindMultiTouch();
      this._bindDesktopFallback();
      this._syncLobbyStats();
      this._syncRoadmapUI();
      this._resetWorld(this.unlockedLevel);

      this.lastTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _getLevelConfig(levelNum) {
      const idx = Math.max(0, Math.min(LEVEL_CONFIGS.length - 1, (levelNum || 1) - 1));
      return LEVEL_CONFIGS[idx];
    }

    /* ==========================================================
       1. LOBBY LEVELS BUTTON — CURRENT LEVEL BADGE ENHANCEMENT
       ========================================================== */
    _initSelectLevelButtonBadge() {
      if (!this.selectLevelBtn) return;
      const inner = this.selectLevelBtn.querySelector('.select-level-inner');
      if (!inner) return;
      if (inner.querySelector('#levelsBtnCurrentBadge')) {
        this.levelsBtnCurrentBadge = inner.querySelector('#levelsBtnCurrentBadge');
        return;
      }

      const svg = inner.querySelector('svg');
      const topRow = document.createElement('span');
      topRow.className = 'levels-btn-top';
      if (svg) topRow.appendChild(svg);
      const label = document.createElement('span');
      label.textContent = 'LEVELS';
      topRow.appendChild(label);

      const badge = document.createElement('span');
      badge.id = 'levelsBtnCurrentBadge';
      badge.className = 'levels-btn-lvl-pill';
      badge.textContent = 'LVL 01 \u2022 OUTPOST';

      inner.innerHTML = '';
      inner.appendChild(topRow);
      inner.appendChild(badge);
      this.levelsBtnCurrentBadge = badge;
    }

    /* ==========================================================
       DYNAMIC DOM OVERLAYS (Boss HP Bar + 3D Floating Pop-Ups)
       ========================================================== */
    _createDynamicDomOverlays() {
      this.floatLayerEl = document.createElement('div');
      this.floatLayerEl.id = 'floatingTextLayer3D';
      this.floatLayerEl.style.cssText =
        'position:absolute;inset:0;z-index:22;pointer-events:none;overflow:hidden;';
      if (this.container) this.container.appendChild(this.floatLayerEl);

      const bossBar = document.createElement('div');
      bossBar.id = 'bossHudBar3D';
      bossBar.style.cssText = [
        'position:fixed',
        'top:74px',
        'left:50%',
        'width:300px',
        'z-index:23',
        'pointer-events:none',
        'display:none',
        'padding:6px 12px 7px',
        'background:linear-gradient(135deg,rgba(14,18,34,0.9),rgba(28,14,48,0.86))',
        'border:1.5px solid #00f5ff',
        'clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% calc(100% - 8px),calc(100% - 10px) 100%,10px 100%,0 calc(100% - 8px),0 10px)',
        'backdrop-filter:blur(10px)',
        '-webkit-backdrop-filter:blur(10px)',
        'box-shadow:0 0 18px rgba(0,245,255,0.34)',
      ].join(';');

      bossBar.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-style:italic;font-weight:900;font-size:10px;letter-spacing:0.9px;">
          <span id="bossDomName" style="color:#ffffff;text-shadow:0 0 8px rgba(0,245,255,0.7);">OVERLORD MK.1</span>
          <span id="bossDomStatus" style="color:#00f5ff;">SHIELD ON - FLICK BUGS</span>
        </div>
        <div style="position:relative;height:13px;background:rgba(255,255,255,0.12);overflow:hidden;border:1px solid rgba(255,255,255,0.16);">
          <div id="bossDomFill" style="width:100%;height:100%;background:linear-gradient(90deg,#ff0077,#c366ff,#00f5ff);box-shadow:0 0 10px #ff00aa;transition:width 0.08s linear;"></div>
          <div id="bossDomShieldLine" style="position:absolute;top:0;left:0;right:0;height:2px;background:#ffffff;opacity:0.9;"></div>
          <div id="bossDomHpText" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:900;color:#ffffff;text-shadow:0 1px 4px #000000;font-variant-numeric:tabular-nums;">1450 / 1450</div>
        </div>
      `;

      if (this.container) this.container.appendChild(bossBar);
      this.bossBarEl = bossBar;
      this.bossDomName = bossBar.querySelector('#bossDomName');
      this.bossDomStatus = bossBar.querySelector('#bossDomStatus');
      this.bossDomFill = bossBar.querySelector('#bossDomFill');
      this.bossDomShieldLine = bossBar.querySelector('#bossDomShieldLine');
      this.bossDomHpText = bossBar.querySelector('#bossDomHpText');
    }

    _updateBossDomBar() {
      if (!this.bossBarEl) return;
      const b = this.boss;
      if (!b || this.state === 'lobby' || this.state === 'levelclear' || this.state === 'gameover') {
        this.bossBarEl.style.display = 'none';
        this._bossBarBottom = 96;
        return;
      }

      const w = this.viewW;
      let safeLeft = 24;
      if (this.hpBarContainer) {
        const hr = this.hpBarContainer.getBoundingClientRect();
        if (hr.right > 0) safeLeft = Math.ceil(hr.right + 16);
      }
      const safeRight = w - 18;
      const availW = Math.max(195, safeRight - safeLeft);
      const barW = Math.min(315, Math.max(195, availW - 14));

      let targetCenterX = w * 0.5;
      let topY = 68;
      if (this.centerHud) {
        const cr = this.centerHud.getBoundingClientRect();
        if (cr.width > 0) targetCenterX = cr.left + cr.width * 0.5;
        if (cr.bottom > 0) topY = Math.max(66, Math.min(138, Math.floor(cr.bottom + 8)));
      }

      const idealX = Math.floor(targetCenterX - barW * 0.5);
      const x = Math.max(safeLeft + 6, Math.min(safeRight - barW - 6, idealX));

      const theme = this.levelConfig || LEVEL_CONFIGS[0];
      const hpRatio = Math.max(0, Math.min(1, b.hp / b.maxHp));

      this.bossBarEl.style.display = 'block';
      this.bossBarEl.style.left = `${x}px`;
      this.bossBarEl.style.top = `${topY}px`;
      this.bossBarEl.style.width = `${barW}px`;
      this.bossBarEl.style.borderColor = b.shieldActive ? theme.primary : '#ffcf33';
      this.bossBarEl.style.boxShadow = b.shieldActive
        ? `0 0 18px ${theme.primary}66`
        : '0 0 20px rgba(255, 207, 51, 0.52)';

      if (this.bossDomName) {
        this.bossDomName.textContent = `OVERLORD MK.${b.tier}`;
      }
      if (this.bossDomStatus) {
        if (this.hudScrambleTimer > 0) {
          this.bossDomStatus.style.color = '#ff6bd0';
          this.bossDomStatus.textContent = `SCRAMBLE ${this.hudScrambleTimer.toFixed(1)}s`;
        } else if (b.shieldActive) {
          this.bossDomStatus.style.color = theme.primary;
          this.bossDomStatus.textContent = 'SHIELD ON - FLICK BUGS';
        } else {
          this.bossDomStatus.style.color = '#ffcf33';
          this.bossDomStatus.textContent = `BROKEN 2.5X (${b.shieldBreakTimer.toFixed(1)}s)`;
        }
      }
      if (this.bossDomFill) {
        this.bossDomFill.style.width = `${(hpRatio * 100).toFixed(1)}%`;
        this.bossDomFill.style.background = b.shieldActive
          ? `linear-gradient(90deg, ${theme.secondary}, ${theme.primary})`
          : 'linear-gradient(90deg, #ff0055, #ff7a00, #ffcf33)';
      }
      if (this.bossDomShieldLine) {
        this.bossDomShieldLine.style.display = b.shieldActive ? 'block' : 'none';
      }
      if (this.bossDomHpText) {
        this.bossDomHpText.textContent = `${Math.ceil(Math.max(0, b.hp))} / ${b.maxHp}`;
      }
      this._bossBarBottom = topY + (this.bossBarEl.offsetHeight || 42);
    }

    _showTopAlert(text, durationMs = 2400) {
      if (!this.hijack) return;
      clearTimeout(this._bossAlertTid);
      this.hijack.setBossAlert(text || '');
      if (text && durationMs > 0) {
        this._bossAlertTid = setTimeout(() => {
          if (this.hijack) this.hijack.setBossAlert('');
        }, durationMs);
      }
    }

    /* ==========================================================
       2. PROCEDURAL PBR TEXTURES (CREATED ONCE & REUSED -> 60 FPS)
       Steel Helipad Deck (map, bumpMap, roughnessMap),
       Brushed Steel/Concrete Cover Maps, Skyscraper Windows, Scorch
       ========================================================== */
    _createProceduralPbrTextures() {
      const THREE = window.THREE;

      // A. Shared Helipad Steel Deck Bump + Roughness Maps (Generated ONCE!)
      const w = 1024;
      const h = 640;

      const bumpCanvas = document.createElement('canvas');
      bumpCanvas.width = w;
      bumpCanvas.height = h;
      const bg = bumpCanvas.getContext('2d');
      bg.fillStyle = '#808080';
      bg.fillRect(0, 0, w, h);

      const roughCanvas = document.createElement('canvas');
      roughCanvas.width = w;
      roughCanvas.height = h;
      const rg = roughCanvas.getContext('2d');
      rg.fillStyle = '#929292'; // Balanced brushed metallic sheen
      rg.fillRect(0, 0, w, h);

      // Subtle brushed steel grain & metallic micro-scratches
      for (let i = 0; i < 650; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        const len = 14 + Math.random() * 68;
        const ang = (Math.random() - 0.5) * 0.35;
        const shade = Math.random() > 0.5 ? '#9c9c9c' : '#686868';
        bg.strokeStyle = shade;
        bg.lineWidth = 0.8 + Math.random() * 0.8;
        bg.beginPath();
        bg.moveTo(sx, sy);
        bg.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        bg.stroke();

        rg.strokeStyle = Math.random() > 0.5 ? '#606060' : '#b8b8b8';
        rg.lineWidth = 1.0;
        rg.beginPath();
        rg.moveTo(sx, sy);
        rg.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        rg.stroke();
      }

      // Steel deck plate panel joints (recessed grooves) & raised rivets
      const tileX = 128;
      const tileY = 128;
      bg.strokeStyle = '#303030';
      bg.lineWidth = 3;
      rg.strokeStyle = '#cfcfcf';
      rg.lineWidth = 3;
      bg.beginPath();
      rg.beginPath();
      for (let x = 0; x <= w; x += tileX) {
        bg.moveTo(x, 0); bg.lineTo(x, h);
        rg.moveTo(x, 0); rg.lineTo(x, h);
      }
      for (let y = 0; y <= h; y += tileY) {
        bg.moveTo(0, y); bg.lineTo(w, y);
        rg.moveTo(0, y); rg.lineTo(w, y);
      }
      bg.stroke();
      rg.stroke();

      // Corner & seam rivets
      bg.fillStyle = '#dcdcdc';
      rg.fillStyle = '#4c4c4c';
      for (let x = 0; x < w; x += tileX) {
        for (let y = 0; y < h; y += tileY) {
          const pts = [
            [x + 12, y + 12], [x + tileX - 12, y + 12],
            [x + 12, y + tileY - 12], [x + tileX - 12, y + tileY - 12],
            [x + tileX * 0.5, y + 12], [x + tileX * 0.5, y + tileY - 12],
          ];
          for (const [rx, ry] of pts) {
            bg.beginPath(); bg.arc(rx, ry, 2.4, 0, Math.PI * 2); bg.fill();
            rg.beginPath(); rg.arc(rx, ry, 2.6, 0, Math.PI * 2); rg.fill();
          }
        }
      }

      this.helipadBumpTex = new THREE.CanvasTexture(bumpCanvas);
      this.helipadBumpTex.anisotropy = 4;

      this.helipadRoughTex = new THREE.CanvasTexture(roughCanvas);
      this.helipadRoughTex.anisotropy = 4;

      // B. Base Helipad Diffuse Canvas (cached so stamping "H-01".."H-10" takes <2ms!)
      this._deckBaseCanvas = document.createElement('canvas');
      this._deckBaseCanvas.width = w;
      this._deckBaseCanvas.height = h;
      const dg = this._deckBaseCanvas.getContext('2d');

      // Realistic Gunmetal Brushed Steel Deck Base
      const deckGrad = dg.createRadialGradient(w * 0.5, h * 0.5, 45, w * 0.5, h * 0.5, w * 0.65);
      deckGrad.addColorStop(0, '#3a4354');
      deckGrad.addColorStop(0.55, '#2b3342');
      deckGrad.addColorStop(1, '#1e2531');
      dg.fillStyle = deckGrad;
      dg.fillRect(0, 0, w, h);

      // Subtle alternating steel plate tonal variation
      for (let x = 0; x < w; x += tileX) {
        for (let y = 0; y < h; y += tileY) {
          const tint = ((x / tileX + y / tileY) % 2 === 0) ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.045)';
          dg.fillStyle = tint;
          dg.fillRect(x + 2, y + 2, tileX - 4, tileY - 4);
        }
      }

      // Metallic surface scratches & wear streaks
      for (let i = 0; i < 420; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        const len = 12 + Math.random() * 54;
        const ang = (Math.random() - 0.5) * 0.4;
        dg.strokeStyle = Math.random() > 0.45 ? 'rgba(205, 224, 245, 0.06)' : 'rgba(10, 14, 22, 0.09)';
        dg.lineWidth = 1;
        dg.beginPath();
        dg.moveTo(sx, sy);
        dg.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        dg.stroke();
      }

      // Crisp panel joint lines & beveled highlight edges
      dg.strokeStyle = 'rgba(10, 14, 22, 0.72)';
      dg.lineWidth = 2.6;
      dg.beginPath();
      for (let x = 0; x <= w; x += tileX) { dg.moveTo(x, 0); dg.lineTo(x, h); }
      for (let y = 0; y <= h; y += tileY) { dg.moveTo(0, y); dg.lineTo(w, y); }
      dg.stroke();

      dg.strokeStyle = 'rgba(195, 220, 250, 0.14)';
      dg.lineWidth = 1.1;
      dg.beginPath();
      for (let x = 0; x < w; x += tileX) { dg.moveTo(x + 2, 0); dg.lineTo(x + 2, h); }
      for (let y = 0; y < h; y += tileY) { dg.moveTo(0, y + 2); dg.lineTo(w, y + 2); }
      dg.stroke();

      // Painted steel bolts / rivets on diffuse
      for (let x = 0; x < w; x += tileX) {
        for (let y = 0; y < h; y += tileY) {
          const pts = [
            [x + 12, y + 12], [x + tileX - 12, y + 12],
            [x + 12, y + tileY - 12], [x + tileX - 12, y + tileY - 12],
            [x + tileX * 0.5, y + 12], [x + tileX * 0.5, y + tileY - 12],
          ];
          for (const [rx, ry] of pts) {
            dg.fillStyle = 'rgba(14, 18, 26, 0.75)';
            dg.beginPath(); dg.arc(rx + 1, ry + 1, 2.5, 0, Math.PI * 2); dg.fill();
            dg.fillStyle = 'rgba(175, 195, 218, 0.48)';
            dg.beginPath(); dg.arc(rx, ry, 2.0, 0, Math.PI * 2); dg.fill();
          }
        }
      }

      // Perimeter Yellow-Black Industrial Hazard Stripes around all 4 edges!
      const bandW = 26;
      dg.save();
      dg.beginPath();
      dg.rect(0, 0, w, h);
      dg.rect(bandW, bandW, w - bandW * 2, h - bandW * 2);
      dg.clip('evenodd');

      dg.fillStyle = '#d9a41e';
      dg.fillRect(0, 0, w, h);
      dg.strokeStyle = '#14171f';
      dg.lineWidth = 18;
      for (let d = -h; d < w + h; d += 36) {
        dg.beginPath();
        dg.moveTo(d, 0);
        dg.lineTo(d + h, h);
        dg.stroke();
      }
      // Subtle grime wear over hazard stripes
      dg.fillStyle = 'rgba(20, 24, 34, 0.18)';
      dg.fillRect(0, 0, w, h);
      dg.restore();

      // Inner painted safety line
      dg.strokeStyle = 'rgba(235, 242, 250, 0.32)';
      dg.lineWidth = 2.5;
      dg.strokeRect(bandW + 6, bandW + 6, w - (bandW + 6) * 2, h - (bandW + 6) * 2);

      // Center Helipad Tactical Landing Circle & Chevrons
      const cx = w * 0.5;
      const cy = h * 0.5;
      dg.save();
      dg.strokeStyle = 'rgba(232, 185, 58, 0.58)';
      dg.lineWidth = 8;
      dg.beginPath();
      dg.arc(cx, cy, 152, 0, Math.PI * 2);
      dg.stroke();

      dg.strokeStyle = 'rgba(220, 232, 245, 0.28)';
      dg.lineWidth = 3;
      dg.setLineDash([22, 16]);
      dg.beginPath();
      dg.arc(cx, cy, 174, 0, Math.PI * 2);
      dg.stroke();
      dg.setLineDash([]);

      // Big Industrial "H" Helipad Stencil in Center
      dg.fillStyle = 'rgba(232, 238, 246, 0.28)';
      dg.fillRect(cx - 56, cy - 68, 22, 136);
      dg.fillRect(cx + 34, cy - 68, 22, 136);
      dg.fillRect(cx - 34, cy - 11, 68, 22);

      // Tactical landing approach ticks (N, S, E, W)
      dg.fillStyle = 'rgba(232, 185, 58, 0.45)';
      dg.fillRect(cx - 18, 42, 36, 8);
      dg.fillRect(cx - 18, h - 50, 36, 8);
      dg.fillRect(42, cy - 18, 8, 36);
      dg.fillRect(w - 50, cy - 18, 8, 36);
      dg.restore();

      // Dynamic deck canvas where "H-01".."H-10" is stamped per level
      this._deckStampedCanvas = document.createElement('canvas');
      this._deckStampedCanvas.width = w;
      this._deckStampedCanvas.height = h;
      this.helipadDiffuseTex = new THREE.CanvasTexture(this._deckStampedCanvas);
      this.helipadDiffuseTex.anisotropy = 4;

      // C. Brushed Armored Steel & Dark Concrete Cover Barrier PBR Textures (Shared!)
      const bSize = 256;
      const armorDiffC = document.createElement('canvas');
      armorDiffC.width = bSize;
      armorDiffC.height = bSize;
      const ad = armorDiffC.getContext('2d');
      ad.fillStyle = '#384152';
      ad.fillRect(0, 0, bSize, bSize);
      for (let i = 0; i < 160; i++) {
        ad.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.06)';
        ad.fillRect(Math.random() * bSize, Math.random() * bSize, 26 + Math.random() * 48, 2);
      }
      ad.strokeStyle = 'rgba(10, 14, 22, 0.65)';
      ad.lineWidth = 4;
      ad.strokeRect(4, 4, bSize - 8, bSize - 8);
      ad.strokeStyle = 'rgba(200, 220, 240, 0.18)';
      ad.lineWidth = 2;
      ad.strokeRect(10, 10, bSize - 20, bSize - 20);

      // Dark metallic ventilation grille slats in the middle of the barrier texture
      ad.fillStyle = '#151922';
      ad.fillRect(36, 98, bSize - 72, 68);
      ad.fillStyle = '#2c3444';
      for (let vy = 104; vy < 162; vy += 10) {
        ad.fillRect(42, vy, bSize - 84, 4);
      }
      // Corner rivets on armored plate
      ad.fillStyle = '#9aa8bd';
      [[20, 20], [bSize - 20, 20], [20, bSize - 20], [bSize - 20, bSize - 20]].forEach(([rx, ry]) => {
        ad.beginPath(); ad.arc(rx, ry, 4, 0, Math.PI * 2); ad.fill();
      });

      this.barrierDiffTex = new THREE.CanvasTexture(armorDiffC);
      this.barrierDiffTex.anisotropy = 4;

      const concC = document.createElement('canvas');
      concC.width = 128;
      concC.height = 128;
      const cg = concC.getContext('2d');
      cg.fillStyle = '#252933';
      cg.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 420; i++) {
        const v = 25 + Math.floor(Math.random() * 35);
        cg.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
        cg.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
      }
      this.concreteTex = new THREE.CanvasTexture(concC);

      // D. Procedural Cyber Skyscraper Window Grid Texture (Reused across all skyline towers!)
      const winC = document.createElement('canvas');
      winC.width = 128;
      winC.height = 256;
      const wg = winC.getContext('2d');
      wg.fillStyle = '#0e1322';
      wg.fillRect(0, 0, 128, 256);
      for (let row = 8; row < 248; row += 10) {
        const litRow = Math.random() > 0.25;
        for (let col = 8; col < 120; col += 14) {
          if (litRow && Math.random() > 0.42) {
            const warm = Math.random();
            wg.fillStyle = warm > 0.65 ? '#ffd699' : warm > 0.3 ? '#8be8ff' : '#d6b3ff';
            wg.fillRect(col, row, 9, 5);
          } else {
            wg.fillStyle = '#182035';
            wg.fillRect(col, row, 9, 5);
          }
        }
      }
      this.skylineWindowTex = new THREE.CanvasTexture(winC);
      this.skylineWindowTex.wrapS = THREE.RepeatWrapping;
      this.skylineWindowTex.wrapT = THREE.RepeatWrapping;

      // E. Radial Charred Scorch Mark Texture (Shared across all floor scorch marks!)
      const scC = document.createElement('canvas');
      scC.width = 128;
      scC.height = 128;
      const sg = scC.getContext('2d');
      const scGrad = sg.createRadialGradient(64, 64, 6, 64, 64, 62);
      scGrad.addColorStop(0, 'rgba(6, 5, 8, 0.92)');
      scGrad.addColorStop(0.45, 'rgba(18, 12, 10, 0.68)');
      scGrad.addColorStop(0.75, 'rgba(42, 22, 12, 0.24)');
      scGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sg.fillStyle = scGrad;
      sg.fillRect(0, 0, 128, 128);
      this.scorchTex = new THREE.CanvasTexture(scC);
    }

    _stampHelipadLevelMarking(cfg) {
      if (!this._deckBaseCanvas || !this._deckStampedCanvas || !this.helipadDiffuseTex) return;
      const ctx = this._deckStampedCanvas.getContext('2d');
      const w = this._deckStampedCanvas.width;
      const h = this._deckStampedCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(this._deckBaseCanvas, 0, 0);

      // Subtle painted "H-01" .. "H-10" helipad sector stamp below the center H
      const padCode = `H-${String(cfg.level).padStart(2, '0')}`;
      ctx.save();
      ctx.font = '900 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(236, 244, 255, 0.42)';
      ctx.fillText(padCode, w * 0.5, h * 0.5 + 114);

      ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = cfg.primary;
      ctx.globalAlpha = 0.52;
      ctx.fillText(`SECTOR ${cfg.name}`, w * 0.5, h * 0.5 + 134);
      ctx.restore();

      this.helipadDiffuseTex.needsUpdate = true;
    }

    /* ==========================================================
       3. THREE.JS r128 AAA ROOFTOP SCENE, REAL-TIME SHADOWS & LIGHTS
       ========================================================== */
    _initThreeEngine() {
      const THREE = window.THREE;

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.setSize(this.viewW, this.viewH, false);

      // Real-Time Soft Shadows on the Steel Helipad Deck!
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(this.levelConfig.hexSky);
      this.scene.fog = new THREE.FogExp2(this.levelConfig.hexFog, 0.0115);

      // 45-degree Dynamic Angled 3D Perspective Camera
      this.camera = new THREE.PerspectiveCamera(48, this.viewW / Math.max(1, this.viewH), 0.4, 220);
      this.camera.position.set(0, 17.5, 19.0);
      this.camera.lookAt(0, 0, 1.5);

      this.raycaster = new THREE.Raycaster();
      this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      this._ndc = new THREE.Vector2();
      this._tmpVec = new THREE.Vector3();
      this._hitPt = new THREE.Vector3();

      // Strong Atmospheric Rooftop Lighting + 1024x1024 Real-Time Shadow DirectionalLight
      this.hemiLight = new THREE.HemisphereLight(
        this.levelConfig.hexHemiSky,
        this.levelConfig.hexHemiGround,
        0.95
      );
      this.scene.add(this.hemiLight);

      this.dirLight = new THREE.DirectionalLight(this.levelConfig.hexDirLight, this.levelConfig.dirIntensity);
      this.dirLight.position.set(16, 28, 14);
      this.dirLight.castShadow = true;
      this.dirLight.shadow.mapSize.set(1024, 1024);
      this.dirLight.shadow.camera.left = -26;
      this.dirLight.shadow.camera.right = 26;
      this.dirLight.shadow.camera.top = 20;
      this.dirLight.shadow.camera.bottom = -20;
      this.dirLight.shadow.camera.near = 6;
      this.dirLight.shadow.camera.far = 75;
      this.dirLight.shadow.bias = -0.0006;
      this.dirLight.shadow.normalBias = 0.04;
      this.scene.add(this.dirLight);

      // Subtle cool rim fill light from opposite skyline side
      this.rimLight = new THREE.DirectionalLight(0x6ecbff, 0.42);
      this.rimLight.position.set(-18, 14, -16);
      this.scene.add(this.rimLight);

      // Dynamic Muzzle Flash PointLight (pre-allocated -> zero runtime shader recompile!)
      this.muzzleLight = new THREE.PointLight(0xffcf66, 0, 11, 2.0);
      this.muzzleLight.position.set(0, 1.5, 0);
      this.scene.add(this.muzzleLight);

      // 2 Pre-Allocated Transient Explosion PointLights (zero shader hitch on blasts!)
      this.blastLights = [];
      for (let i = 0; i < 2; i++) {
        const bl = new THREE.PointLight(0xffaa33, 0, 18, 1.8);
        bl.position.set(0, 2.0, 0);
        this.scene.add(bl);
        this.blastLights.push({ light: bl, life: 0, maxLife: 0.35, peakIntensity: 4.0 });
      }

      // Boss ambient reactor glow light
      this.bossLight = new THREE.PointLight(0xff00aa, 0, 16, 1.6);
      this.bossLight.position.set(0, 3.0, -4);
      this.scene.add(this.bossLight);

      // Generate All Procedural PBR Textures ONCE
      this._createProceduralPbrTextures();

      // Shared Reusable Procedural Geometries (Marked shared so disposal never frees them)
      this.geo = {
        bullet: new THREE.CylinderGeometry(0.1, 0.1, 1.25, 6),
        bossBolt: new THREE.SphereGeometry(0.32, 10, 10),
        spark: new THREE.BoxGeometry(0.16, 0.16, 0.32),
        debris: new THREE.OctahedronGeometry(0.24, 0),
        smoke: new THREE.DodecahedronGeometry(0.42, 0),
        shockRing: new THREE.RingGeometry(0.76, 1.0, 32),
        scorch: new THREE.PlaneGeometry(3.2, 3.2),
        droneChassis: new THREE.CylinderGeometry(0.48, 0.58, 0.42, 8),
        droneTurbine: new THREE.TorusGeometry(0.76, 0.08, 6, 16),
        droneBlade: new THREE.BoxGeometry(0.32, 0.05, 0.12),
        droneLens: new THREE.SphereGeometry(0.22, 10, 10),
        heavyHull: new THREE.CylinderGeometry(0.78, 0.92, 1.22, 6),
        heavyShoulder: new THREE.BoxGeometry(0.42, 0.72, 0.88),
        heavyCore: new THREE.OctahedronGeometry(0.38, 0),
        fastFuselage: new THREE.ConeGeometry(0.42, 1.38, 5),
        fastWing: new THREE.BoxGeometry(0.48, 0.08, 1.36),
        leaperBody: new THREE.IcosahedronGeometry(0.56, 0),
        leaperRing: new THREE.RingGeometry(0.85, 1.02, 24),
        afterimage: new THREE.CylinderGeometry(0.5, 0.6, 1.2, 8),
        slamCore: new THREE.IcosahedronGeometry(1.45, 0),
        slamInner: new THREE.OctahedronGeometry(0.85, 0),
        slamRing: new THREE.TorusGeometry(2.15, 0.14, 8, 24),
        slamBeam: new THREE.CylinderGeometry(0.55, 1.4, 22, 12, 1, true),
        leaperCore: new THREE.OctahedronGeometry(0.65, 0),
        leaperEye: new THREE.SphereGeometry(0.16, 8, 8),
        leaperLeg: new THREE.BoxGeometry(0.55, 0.09, 0.09),
      };
      this.geo.bullet.rotateZ(Math.PI * 0.5);
      this.geo.fastFuselage.rotateZ(-Math.PI * 0.5);

      Object.values(this.geo).forEach((g) => {
        g.userData = g.userData || {};
        g.userData.shared = true;
      });

      // Shared Reusable Materials Cache
      this.matCache = new Map();
      this.sharedMat = {
        whiteFlash: new THREE.MeshBasicMaterial({ color: 0xffffff }),
        darkSteel: new THREE.MeshStandardMaterial({
          color: 0x3b4557,
          roughness: 0.34,
          metalness: 0.82,
        }),
        gunmetal: new THREE.MeshStandardMaterial({
          color: 0x242b38,
          roughness: 0.42,
          metalness: 0.76,
        }),
        debrisMetal: new THREE.MeshStandardMaterial({
          color: 0x627087,
          roughness: 0.3,
          metalness: 0.88,
        }),
        smokeDark: new THREE.MeshStandardMaterial({
          color: 0x252832,
          roughness: 0.95,
          metalness: 0.05,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        }),
        slamWire: new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: true }),
        slamInner: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
        slamRing: new THREE.MeshBasicMaterial({ color: 0xff00aa, transparent: true, opacity: 0.9 }),
      };
      Object.values(this.sharedMat).forEach((m) => {
        m.userData = m.userData || {};
        m.userData.shared = true;
      });

      // Build Rooftop Helipad, Safety Railings, Distant Cyber Skyline, Armored Cover Barriers & Exo-Suit Player
      this._buildRooftopHelipad3D();
      this._buildSkyline3D();
      this._buildPlayerExoSuit3D();
      this._applyLevelTheme3D(this.levelConfig);
    }

    _buildRooftopHelipad3D() {
      const THREE = window.THREE;

      // 1. PBR Steel Helipad Deck Slab (receives real-time shadows!)
      this.floorMat = new THREE.MeshStandardMaterial({
        map: this.helipadDiffuseTex,
        bumpMap: this.helipadBumpTex,
        bumpScale: 0.08,
        roughnessMap: this.helipadRoughTex,
        roughness: 0.56,
        metalness: 0.62,
      });

      const deckThickness = 2.8;
      const deckSlab = new THREE.Mesh(
        new THREE.BoxGeometry(ARENA_W + 0.6, deckThickness, ARENA_D + 0.6),
        [
          this.sharedMat.gunmetal,
          this.sharedMat.gunmetal,
          this.floorMat, // Top surface (+Y) is the PBR Steel Helipad!
          this.sharedMat.gunmetal,
          this.sharedMat.gunmetal,
          this.sharedMat.gunmetal,
        ]
      );
      deckSlab.position.set(0, -deckThickness * 0.5, ARENA_CENTER_Z);
      deckSlab.receiveShadow = true;
      this.scene.add(deckSlab);

      // Massive skyscraper structural tower shaft descending beneath the rooftop helipad
      const towerShaft = new THREE.Mesh(
        new THREE.BoxGeometry(ARENA_W - 1.5, 42, ARENA_D - 1.5),
        new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.78, metalness: 0.35 })
      );
      towerShaft.position.set(0, -23.5, ARENA_CENTER_Z);
      this.scene.add(towerShaft);

      // 2. Industrial Safety Railings & Perimeter Curbs (Open sightlines to skyline!)
      const curbMat = new THREE.MeshStandardMaterial({
        map: this.concreteTex,
        color: 0x3b4250,
        roughness: 0.72,
        metalness: 0.3,
      });
      const railSteelMat = this.sharedMat.darkSteel;
      this.accentStripMat = new THREE.MeshBasicMaterial({ color: this.levelConfig.hexPrimary });

      // Low perimeter curbs
      const curbSpecs = [
        { x: 0, z: ARENA_MIN_Z - 0.18, w: ARENA_W + 0.6, d: 0.36 },
        { x: 0, z: ARENA_MAX_Z + 0.18, w: ARENA_W + 0.6, d: 0.36 },
        { x: -ARENA_HALF_W - 0.18, z: ARENA_CENTER_Z, w: 0.36, d: ARENA_D + 0.6 },
        { x: ARENA_HALF_W + 0.18, z: ARENA_CENTER_Z, w: 0.36, d: ARENA_D + 0.6 },
      ];
      for (const cs of curbSpecs) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(cs.w, 0.34, cs.d), curbMat);
        curb.position.set(cs.x, 0.17, cs.z);
        curb.receiveShadow = true;
        this.scene.add(curb);
      }

      // Open Industrial Safety Railings along Back, Left & Right edges (front kept low so camera view is unobstructed!)
      const postGeo = new THREE.BoxGeometry(0.14, 1.05, 0.14);
      const addRailRun = (x1, z1, x2, z2, heightScale = 1.0) => {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const posts = Math.max(2, Math.round(len / 4.2));
        for (let i = 0; i <= posts; i++) {
          const t = i / posts;
          const post = new THREE.Mesh(postGeo, railSteelMat);
          post.scale.y = heightScale;
          post.position.set(x1 + dx * t, 0.34 + 0.52 * heightScale, z1 + dz * t);
          post.castShadow = true;
          this.scene.add(post);
        }
        const horiz = Math.abs(dx) > Math.abs(dz);
        const railGeo = horiz
          ? new THREE.BoxGeometry(len, 0.08, 0.08)
          : new THREE.BoxGeometry(0.08, 0.08, len);
        for (const hFrac of [0.52, 0.98]) {
          const bar = new THREE.Mesh(railGeo, railSteelMat);
          bar.position.set((x1 + x2) * 0.5, 0.34 + 1.02 * heightScale * hFrac, (z1 + z2) * 0.5);
          this.scene.add(bar);
        }
      };

      addRailRun(-ARENA_HALF_W - 0.16, ARENA_MIN_Z - 0.16, ARENA_HALF_W + 0.16, ARENA_MIN_Z - 0.16, 1.0);
      addRailRun(-ARENA_HALF_W - 0.16, ARENA_MIN_Z - 0.16, -ARENA_HALF_W - 0.16, ARENA_MAX_Z + 0.16, 0.92);
      addRailRun(ARENA_HALF_W + 0.16, ARENA_MIN_Z - 0.16, ARENA_HALF_W + 0.16, ARENA_MAX_Z + 0.16, 0.92);
      addRailRun(-ARENA_HALF_W - 0.16, ARENA_MAX_Z + 0.16, ARENA_HALF_W + 0.16, ARENA_MAX_Z + 0.16, 0.42);

      // 4 Rooftop Aviation Corner Warning Beacons
      const beaconPoleGeo = new THREE.CylinderGeometry(0.14, 0.2, 1.9, 8);
      const beaconBulbGeo = new THREE.SphereGeometry(0.24, 10, 10);
      this.cornerBeacons = [];
      const corners = [
        [-ARENA_HALF_W - 0.2, ARENA_MIN_Z - 0.2],
        [ARENA_HALF_W + 0.2, ARENA_MIN_Z - 0.2],
        [-ARENA_HALF_W - 0.2, ARENA_MAX_Z + 0.2],
        [ARENA_HALF_W + 0.2, ARENA_MAX_Z + 0.2],
      ];
      corners.forEach(([bx, bz], idx) => {
        const pole = new THREE.Mesh(beaconPoleGeo, this.sharedMat.gunmetal);
        pole.position.set(bx, 0.95, bz);
        pole.castShadow = true;
        this.scene.add(pole);

        const bulbMat = new THREE.MeshBasicMaterial({ color: this.levelConfig.hexPrimary });
        const bulb = new THREE.Mesh(beaconBulbGeo, bulbMat);
        bulb.position.set(bx, 2.02, bz);
        this.scene.add(bulb);
        this.cornerBeacons.push({ mesh: bulb, mat: bulbMat, phase: idx * 1.5 });
      });

      // 3. Realistic Armored Brushed Steel & Dark Concrete Cover Barriers (Cast & Receive Shadows!)
      this.barrierConcreteMat = new THREE.MeshStandardMaterial({
        map: this.concreteTex,
        color: 0x3b404c,
        roughness: 0.82,
        metalness: 0.18,
      });
      this.barrierSteelMat = new THREE.MeshStandardMaterial({
        map: this.barrierDiffTex,
        bumpMap: this.barrierDiffTex,
        bumpScale: 0.06,
        color: 0x9aa9bd,
        roughness: 0.36,
        metalness: 0.78,
      });
      this.barrierStripMat = new THREE.MeshBasicMaterial({ color: this.levelConfig.hexPrimary });

      for (const p of PILLARS) {
        const g = new THREE.Group();
        g.position.set(p.cx, 0, p.cz);

        // Heavy Dark Concrete Armored Base Plinth
        const baseMesh = new THREE.Mesh(
          new THREE.BoxGeometry(p.w + 0.24, 0.62, p.d + 0.24),
          this.barrierConcreteMat
        );
        baseMesh.position.y = 0.31;
        baseMesh.castShadow = true;
        baseMesh.receiveShadow = true;
        g.add(baseMesh);

        // Main Brushed Steel Armored Block (with recessed vent grille texture!)
        const upperH = p.h - 0.62;
        const armorMesh = new THREE.Mesh(
          new THREE.BoxGeometry(p.w, upperH, p.d),
          this.barrierSteelMat
        );
        armorMesh.position.y = 0.62 + upperH * 0.5;
        armorMesh.castShadow = true;
        armorMesh.receiveShadow = true;
        g.add(armorMesh);

        // Beveled Top Armored Cap Plate
        const capMesh = new THREE.Mesh(
          new THREE.BoxGeometry(p.w * 0.86, 0.22, p.d * 0.84),
          this.sharedMat.gunmetal
        );
        capMesh.position.y = p.h + 0.11;
        capMesh.castShadow = true;
        capMesh.receiveShadow = true;
        g.add(capMesh);

        // Thin Sleek Recessed Energy Trim Strips along top perimeter edges
        const stripF = new THREE.Mesh(new THREE.BoxGeometry(p.w * 0.78, 0.08, 0.08), this.barrierStripMat);
        stripF.position.set(0, p.h - 0.06, p.d * 0.5 + 0.02);
        const stripB = stripF.clone();
        stripB.position.z = -p.d * 0.5 - 0.02;
        const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, p.d * 0.72), this.barrierStripMat);
        stripL.position.set(-p.w * 0.5 - 0.02, p.h - 0.06, 0);
        const stripR = stripL.clone();
        stripR.position.x = p.w * 0.5 + 0.02;
        g.add(stripF, stripB, stripL, stripR);

        // 4 Corner Steel Reinforcement Brackets
        const brGeo = new THREE.BoxGeometry(0.28, upperH * 0.85, 0.28);
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const br = new THREE.Mesh(brGeo, this.sharedMat.gunmetal);
            br.position.set(sx * (p.w * 0.5 - 0.04), 0.62 + upperH * 0.5, sz * (p.d * 0.5 - 0.04));
            g.add(br);
          }
        }

        this.scene.add(g);
      }

      // Dynamic gameplay entities group
      this.dynamicGroup = new THREE.Group();
      this.scene.add(this.dynamicGroup);
    }

    /**
     * Open Rooftop Skyline: Low-Poly Distant Cyber Skyscrapers with Lit Windows
     * Rising from far below the rooftop so it genuinely feels like a skyscraper helipad!
     */
    _buildSkyline3D() {
      const THREE = window.THREE;
      this.skylineGroup = new THREE.Group();

      const bldgMatA = new THREE.MeshStandardMaterial({
        map: this.skylineWindowTex,
        color: 0x3b4863,
        emissive: 0x202d48,
        emissiveMap: this.skylineWindowTex,
        emissiveIntensity: 0.65,
        roughness: 0.72,
        metalness: 0.38,
      });
      const bldgMatB = new THREE.MeshStandardMaterial({
        map: this.skylineWindowTex,
        color: 0x2c364d,
        emissive: 0x302647,
        emissiveMap: this.skylineWindowTex,
        emissiveIntensity: 0.55,
        roughness: 0.76,
        metalness: 0.32,
      });
      const roofCapMat = this.sharedMat.gunmetal;
      this.skylineBeaconMat = new THREE.MeshBasicMaterial({ color: this.levelConfig.hexSecondary });

      // Deterministic skyline layout around the rooftop (heaviest behind/sides in camera view)
      const towerSpecs = [
        // Back horizon panorama (negative Z)
        { x: -46, z: -38, w: 10, d: 10, h: 42 },
        { x: -33, z: -32, w: 8, d: 9, h: 34 },
        { x: -22, z: -42, w: 12, d: 11, h: 52 },
        { x: -9, z: -34, w: 9, d: 8, h: 30 },
        { x: 4, z: -44, w: 13, d: 12, h: 56 },
        { x: 18, z: -35, w: 9, d: 9, h: 38 },
        { x: 31, z: -40, w: 11, d: 10, h: 48 },
        { x: 45, z: -34, w: 10, d: 10, h: 36 },
        // Left flank towers
        { x: -40, z: -18, w: 9, d: 9, h: 34 },
        { x: -48, z: -2, w: 12, d: 11, h: 46 },
        { x: -38, z: 12, w: 8, d: 9, h: 28 },
        { x: -44, z: 26, w: 10, d: 10, h: 36 },
        // Right flank towers
        { x: 40, z: -16, w: 9, d: 9, h: 35 },
        { x: 48, z: 0, w: 12, d: 11, h: 44 },
        { x: 39, z: 14, w: 9, d: 8, h: 29 },
        { x: 46, z: 28, w: 10, d: 10, h: 38 },
        // Deep distant silhouettes
        { x: -58, z: -56, w: 14, d: 14, h: 62 },
        { x: -12, z: -60, w: 15, d: 14, h: 66 },
        { x: 24, z: -58, w: 14, d: 14, h: 60 },
        { x: 58, z: -52, w: 13, d: 13, h: 54 },
      ];

      const antennaGeo = new THREE.CylinderGeometry(0.08, 0.14, 4.5, 5);
      const tipGeo = new THREE.SphereGeometry(0.28, 6, 6);

      towerSpecs.forEach((ts, idx) => {
        const baseY = -36; // Rises from deep urban canyon below the rooftop
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(ts.w, ts.h, ts.d),
          idx % 2 === 0 ? bldgMatA : bldgMatB
        );
        mesh.position.set(ts.x, baseY + ts.h * 0.5, ts.z);
        this.skylineGroup.add(mesh);

        // Rooftop mechanical crown & aviation beacon on taller skyscrapers
        const topY = baseY + ts.h;
        const crown = new THREE.Mesh(
          new THREE.BoxGeometry(ts.w * 0.62, 1.4, ts.d * 0.62),
          roofCapMat
        );
        crown.position.set(ts.x, topY + 0.7, ts.z);
        this.skylineGroup.add(crown);

        if (ts.h >= 38) {
          const ant = new THREE.Mesh(antennaGeo, roofCapMat);
          ant.position.set(ts.x, topY + 3.4, ts.z);
          this.skylineGroup.add(ant);

          const tip = new THREE.Mesh(tipGeo, this.skylineBeaconMat);
          tip.position.set(ts.x, topY + 5.7, ts.z);
          this.skylineGroup.add(tip);
        }
      });

      this.scene.add(this.skylineGroup);
    }

    /* ==========================================================
       4A. EXO-SUIT OPERATIVE (PLAYER 3D MULTI-PART ARMORED MODEL)
       Helmet + Visor, Chest Armor, Shoulder Pads, Articulated Legs,
       Rear Dual-Nozzle Thruster Backpack & Twin-Barrel Pulse Rifle
       ========================================================== */
    _buildPlayerExoSuit3D() {
      const THREE = window.THREE;

      this.playerGroup = new THREE.Group();

      // Tilting Upper/Whole Body Rig
      this.playerBody = new THREE.Group();
      this.playerGroup.add(this.playerBody);

      this.playerArmorMat = new THREE.MeshStandardMaterial({
        color: 0x3b4d66,
        roughness: 0.34,
        metalness: 0.78,
        emissive: 0x071526,
      });
      this.playerPlateMat = new THREE.MeshStandardMaterial({
        color: 0x5c718f,
        roughness: 0.28,
        metalness: 0.85,
      });
      this.playerTrimMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
      this.thrusterGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });

      // Articulated Left & Right Armored Legs (pivoting at hip Y = 0.68)
      const makeLeg = (zOffset) => {
        const hip = new THREE.Group();
        hip.position.set(0, 0.68, zOffset);
        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.24), this.playerArmorMat);
        thigh.position.y = -0.18;
        thigh.castShadow = true;
        const shin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.22), this.playerPlateMat);
        shin.position.set(0.03, -0.48, 0);
        shin.castShadow = true;
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.24), this.sharedMat.gunmetal);
        boot.position.set(0.08, -0.62, 0);
        hip.add(thigh, shin, boot);
        return hip;
      };
      this.playerLeftLeg = makeLeg(-0.22);
      this.playerRightLeg = makeLeg(0.22);
      this.playerBody.add(this.playerLeftLeg, this.playerRightLeg);

      // Waist Tactical Belt
      const waist = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.68), this.sharedMat.gunmetal);
      waist.position.y = 0.76;
      waist.castShadow = true;
      this.playerBody.add(waist);

      // Sculpted Exo-Suit Chest Armor + Glowing Core Slit
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.78), this.playerPlateMat);
      chest.position.y = 1.12;
      chest.castShadow = true;
      this.playerBody.add(chest);

      const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.24), this.playerTrimMat);
      chestCore.position.set(0.25, 1.15, 0);
      this.playerBody.add(chestCore);

      // Angled Armored Shoulder Pauldrons
      const padGeo = new THREE.BoxGeometry(0.46, 0.32, 0.34);
      const lPad = new THREE.Mesh(padGeo, this.playerArmorMat);
      lPad.position.set(0, 1.32, -0.52);
      lPad.rotation.x = 0.25;
      lPad.castShadow = true;
      const rPad = new THREE.Mesh(padGeo, this.playerArmorMat);
      rPad.position.set(0, 1.32, 0.52);
      rPad.rotation.x = -0.25;
      rPad.castShadow = true;
      this.playerBody.add(lPad, rPad);

      // Tactical Armored Helmet + Glowing Visor (facing +X)
      const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.46), this.playerPlateMat);
      helmet.position.set(0.04, 1.62, 0);
      helmet.castShadow = true;
      this.playerBody.add(helmet);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.44), this.playerTrimMat);
      visor.position.set(0.24, 1.64, 0);
      this.playerBody.add(visor);

      // Rear Dual-Nozzle Thruster Backpack
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.56), this.sharedMat.gunmetal);
      pack.position.set(-0.36, 1.16, 0);
      pack.castShadow = true;
      this.playerBody.add(pack);

      const nozzleGeo = new THREE.CylinderGeometry(0.09, 0.13, 0.24, 8);
      const flameGeo = new THREE.ConeGeometry(0.1, 0.36, 6);
      flameGeo.rotateX(Math.PI);
      this.thrusterFlames = [];
      for (const zOff of [-0.15, 0.15]) {
        const noz = new THREE.Mesh(nozzleGeo, this.sharedMat.darkSteel);
        noz.position.set(-0.44, 0.9, zOff);
        noz.rotation.z = -0.35;
        this.playerBody.add(noz);

        const flame = new THREE.Mesh(flameGeo, this.thrusterGlowMat);
        flame.position.set(-0.52, 0.72, zOff);
        flame.rotation.z = -0.35;
        this.playerBody.add(flame);
        this.thrusterFlames.push(flame);
      }

      // Twin-Barrel Pulse Rifle (Right Side, pointing +X)
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.26), this.sharedMat.gunmetal);
      receiver.position.set(0.54, 1.05, 0.44);
      receiver.castShadow = true;
      this.playerBody.add(receiver);

      const barrelGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.78, 8);
      barrelGeo.rotateZ(Math.PI * 0.5);
      const topBarrel = new THREE.Mesh(barrelGeo, this.sharedMat.darkSteel);
      topBarrel.position.set(1.06, 1.11, 0.44);
      const botBarrel = new THREE.Mesh(barrelGeo, this.sharedMat.darkSteel);
      botBarrel.position.set(1.06, 0.99, 0.44);
      this.playerBody.add(topBarrel, botBarrel);

      this.rifleGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
      const pulseRail = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.3), this.rifleGlowMat);
      pulseRail.position.set(0.76, 1.05, 0.44);
      this.playerBody.add(pulseRail);

      // Dual-Barrel Muzzle Flash
      this.muzzleFlashMat = new THREE.MeshBasicMaterial({ color: 0xffdf6b, transparent: true, opacity: 0.95 });
      this.muzzleFlashMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), this.muzzleFlashMat);
      this.muzzleFlashMesh.position.set(1.52, 1.05, 0.44);
      this.muzzleFlashMesh.visible = false;
      this.playerBody.add(this.muzzleFlashMesh);

      // Subtle Forward Tactical Flashlight Beam
      const beamGeo = new THREE.ConeGeometry(2.5, 8.2, 20, 1, true);
      beamGeo.translate(0, -4.1, 0);
      beamGeo.rotateZ(Math.PI * 0.5);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xaef6ff,
        transparent: true,
        opacity: 0.095,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.flashlightMesh = new THREE.Mesh(beamGeo, beamMat);
      this.flashlightMesh.position.set(0.6, 0.85, 0);
      this.playerBody.add(this.flashlightMesh);

      // Overcharge Rotating Halo Ring & Gun-Jammed Warning Ring
      this.overchargeRingMesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.08, 0.065, 6, 20),
        new THREE.MeshBasicMaterial({ color: 0x00f5ff })
      );
      this.overchargeRingMesh.rotation.x = Math.PI * 0.5;
      this.overchargeRingMesh.position.y = 0.16;
      this.overchargeRingMesh.visible = false;
      this.playerGroup.add(this.overchargeRingMesh);

      this.jamRingMesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.065, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0xff0055 })
      );
      this.jamRingMesh.rotation.x = Math.PI * 0.5;
      this.jamRingMesh.position.y = 0.2;
      this.jamRingMesh.visible = false;
      this.playerGroup.add(this.jamRingMesh);

      this.scene.add(this.playerGroup);
    }

    _applyLevelTheme3D(cfg) {
      if (!this.hasThree || !cfg) return;

      // Level-Specific Rooftop Atmospheric Mood (Sky, Fog, Directional Sun/Moon, Hemi bounce, Strips)
      this.scene.background.setHex(cfg.hexSky);
      if (this.scene.fog) this.scene.fog.color.setHex(cfg.hexFog);

      if (this.dirLight) {
        this.dirLight.color.setHex(cfg.hexDirLight);
        this.dirLight.intensity = cfg.dirIntensity;
      }
      if (this.hemiLight) {
        this.hemiLight.color.setHex(cfg.hexHemiSky);
        this.hemiLight.groundColor.setHex(cfg.hexHemiGround);
      }
      if (this.rimLight) {
        this.rimLight.color.setHex(cfg.hexPrimary);
      }
      if (this.barrierStripMat) this.barrierStripMat.color.setHex(cfg.hexPrimary);
      if (this.accentStripMat) this.accentStripMat.color.setHex(cfg.hexPrimary);
      if (this.skylineBeaconMat) this.skylineBeaconMat.color.setHex(cfg.hexSecondary);
      for (const cb of this.cornerBeacons) {
        cb.mat.color.setHex(cfg.hexPrimary);
      }

      this._stampHelipadLevelMarking(cfg);
    }

    _getBasicMat(colorHex) {
      let mat = this.matCache.get(colorHex);
      if (!mat) {
        mat = new window.THREE.MeshBasicMaterial({ color: colorHex });
        mat.userData = { shared: true };
        this.matCache.set(colorHex, mat);
      }
      return mat;
    }

    _disposeObject3D(obj) {
      if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      if (typeof obj.traverse !== 'function') return;
      obj.traverse((child) => {
        if (child.geometry && !(child.geometry.userData && child.geometry.userData.shared)) {
          child.geometry.dispose();
        }
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (let i = 0; i < mats.length; i++) {
            const m = mats[i];
            if (m && !(m.userData && m.userData.shared)) {
              m.dispose();
            }
          }
        }
      });
    }

    _clearDynamic3D() {
      if (!this.dynamicGroup) return;
      while (this.dynamicGroup.children.length > 0) {
        this._disposeObject3D(this.dynamicGroup.children[0]);
      }
      if (this.floatLayerEl) this.floatLayerEl.innerHTML = '';
    }

    /* ==========================================================
       4B. ARMORED COMBAT DRONES & OVERLORD WAR-MECH BUILDERS
       ========================================================== */
    _createEnemyMesh3D(kind, colorHex) {
      const THREE = window.THREE;
      const g = new THREE.Group();

      // Per-instance armor material (supports crisp white hit-flash on bullet hit!)
      const armorMat = new THREE.MeshStandardMaterial({
        color: kind === 'heavy' ? 0x3b354d : kind === 'fast' ? 0x354759 : 0x3f4654,
        emissive: 0x090b12,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.82,
      });
      const lensMat = this._getBasicMat(colorHex);

      const body = new THREE.Group();
      body.position.y = kind === 'heavy' ? 0.85 : 1.05;
      g.add(body);

      let spinPart = null;
      let telegraphRing = null;

      if (kind === 'heavy') {
        // Armored Heavy Combat Mech-Drone
        const hull = new THREE.Mesh(this.geo.heavyHull, armorMat);
        hull.castShadow = true;
        body.add(hull);

        const lShield = new THREE.Mesh(this.geo.heavyShoulder, this.sharedMat.gunmetal);
        lShield.position.set(0.1, 0.1, -0.88);
        lShield.castShadow = true;
        const rShield = new THREE.Mesh(this.geo.heavyShoulder, this.sharedMat.gunmetal);
        rShield.position.set(0.1, 0.1, 0.88);
        rShield.castShadow = true;
        body.add(lShield, rShield);

        const optic = new THREE.Mesh(this.geo.droneLens, lensMat);
        optic.position.set(0.82, 0.15, 0);
        body.add(optic);

        const turbine = new THREE.Mesh(this.geo.droneTurbine, this.sharedMat.darkSteel);
        turbine.rotation.x = Math.PI * 0.5;
        turbine.scale.set(1.25, 1.25, 1.25);
        turbine.position.y = 0.65;
        body.add(turbine);

        const core = new THREE.Mesh(this.geo.heavyCore, lensMat);
        core.position.y = 0.72;
        body.add(core);
        spinPart = turbine;
      } else if (kind === 'fast') {
        // Swept-Wing Metallic Stealth Interceptor Drone
        const fuse = new THREE.Mesh(this.geo.fastFuselage, armorMat);
        fuse.castShadow = true;
        const wings = new THREE.Mesh(this.geo.fastWing, this.sharedMat.gunmetal);
        wings.position.set(-0.1, 0, 0);
        wings.castShadow = true;
        const optic = new THREE.Mesh(this.geo.droneLens, lensMat);
        optic.scale.set(0.75, 0.75, 0.75);
        optic.position.set(0.55, 0.04, 0);
        const exhaust = new THREE.Mesh(this.geo.heavyCore, lensMat);
        exhaust.scale.set(0.45, 0.45, 0.45);
        exhaust.position.set(-0.72, 0, 0);
        body.add(fuse, wings, optic, exhaust);
      } else if (kind === 'hijacker') {
        // Armored Arachnid Cyber Hijacker Drone
        const carapace = new THREE.Mesh(this.geo.leaperBody, armorMat);
        carapace.castShadow = true;
        body.add(carapace);

        const core = new THREE.Mesh(this.geo.droneLens, lensMat);
        core.position.set(0.45, 0.05, 0);
        body.add(core);

        const ring = new THREE.Mesh(this.geo.droneTurbine, lensMat);
        ring.rotation.x = Math.PI * 0.5;
        ring.scale.set(0.85, 0.85, 0.85);
        body.add(ring);
        spinPart = ring;

        telegraphRing = new THREE.Mesh(
          this.geo.leaperRing,
          new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
        );
        telegraphRing.rotation.x = -Math.PI * 0.5;
        telegraphRing.position.y = 0.05;
        g.add(telegraphRing);
      } else {
        // Armored Combat Drone: Brushed Steel Chassis + Spinning Turbine Ring + Glowing Target Lens
        const chassis = new THREE.Mesh(this.geo.droneChassis, armorMat);
        chassis.castShadow = true;
        body.add(chassis);

        const lens = new THREE.Mesh(this.geo.droneLens, lensMat);
        lens.position.set(0.52, 0, 0);
        body.add(lens);

        const turbine = new THREE.Group();
        const outerRing = new THREE.Mesh(this.geo.droneTurbine, this.sharedMat.darkSteel);
        outerRing.rotation.x = Math.PI * 0.5;
        outerRing.castShadow = true;
        turbine.add(outerRing);

        for (let i = 0; i < 4; i++) {
          const ang = (Math.PI * 0.5) * i;
          const blade = new THREE.Mesh(this.geo.droneBlade, lensMat);
          blade.position.set(Math.cos(ang) * 0.76, 0, Math.sin(ang) * 0.76);
          blade.rotation.y = -ang;
          turbine.add(blade);
        }
        body.add(turbine);
        spinPart = turbine;
      }

      this.dynamicGroup.add(g);
      return { mesh: g, body, spinPart, telegraphRing, armorMat };
    }

    /**
     * 4C. Wave 5 Boss — Heavy Armor-Plated War-Mech (OVERLORD MK.1 - MK.10)
     * Layered Steel Plates, Rotating Power Core, Twin Heavy Plasma Pods & 3D Shield Cage
     */
    _createBossMesh3D(theme) {
      const THREE = window.THREE;
      const g = new THREE.Group();

      const chassis = new THREE.Group();
      chassis.position.y = 1.9;
      g.add(chassis);

      const hullMat = new THREE.MeshStandardMaterial({
        color: 0x3b4354,
        emissive: 0x10131f,
        emissiveIntensity: 0.35,
        roughness: 0.34,
        metalness: 0.84,
      });
      const plateMat = new THREE.MeshStandardMaterial({
        color: 0x545f75,
        roughness: 0.28,
        metalness: 0.88,
      });
      const primaryMat = new THREE.MeshBasicMaterial({ color: theme.hexPrimary });
      const secondaryMat = new THREE.MeshBasicMaterial({ color: theme.hexSecondary });

      // Massive Octagonal Armored War-Mech Torso
      const hullGeo = new THREE.CylinderGeometry(2.0, 2.38, 1.85, 8);
      const hull = new THREE.Mesh(hullGeo, hullMat);
      hull.castShadow = true;
      hull.receiveShadow = true;
      chassis.add(hull);

      // 4 Heavy Sloped Armor Shoulder Plates around hull
      const armorSlabGeo = new THREE.BoxGeometry(1.15, 1.35, 1.6);
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI * 0.5) * i + Math.PI * 0.25;
        const slab = new THREE.Mesh(armorSlabGeo, plateMat);
        slab.position.set(Math.cos(a) * 1.92, 0.1, Math.sin(a) * 1.92);
        slab.rotation.y = -a;
        slab.castShadow = true;
        chassis.add(slab);
      }

      // Dorsal Armored Command Turret + Vent Stack
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.52, 0.72, 8), plateMat);
      turret.position.y = 1.22;
      turret.castShadow = true;
      chassis.add(turret);

      // Central Rotating High-Energy Power Core (Exposed on top crown!)
      const powerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), secondaryMat);
      powerCore.position.y = 1.98;
      chassis.add(powerCore);

      const coreCage = new THREE.Mesh(
        new THREE.TorusGeometry(0.96, 0.08, 6, 8),
        primaryMat
      );
      coreCage.position.y = 1.98;
      chassis.add(coreCage);

      // Glowing Red/Accent Targeting Optic Eye (facing +X)
      const eyeMat = new THREE.MeshBasicMaterial({ color: theme.hexSecondary });
      const eyeHousing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 1.15), this.sharedMat.gunmetal);
      eyeHousing.position.set(1.92, 0.2, 0);
      chassis.add(eyeHousing);

      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.92), eyeMat);
      eye.position.set(2.22, 0.2, 0);
      chassis.add(eye);

      // Twin Heavy Armored Weapon Pods & Dual Barrels (pointing +X)
      const podGeo = new THREE.BoxGeometry(1.6, 0.85, 0.78);
      const barrelGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.85, 8);
      barrelGeo.rotateZ(Math.PI * 0.5);
      const tipGeo = new THREE.BoxGeometry(0.22, 0.28, 0.28);

      for (const side of [-1, 1]) {
        const pod = new THREE.Mesh(podGeo, this.sharedMat.gunmetal);
        pod.position.set(1.15, 0.15, side * 1.95);
        pod.castShadow = true;
        chassis.add(pod);

        const gun = new THREE.Mesh(barrelGeo, this.sharedMat.darkSteel);
        gun.position.set(2.25, 0.15, side * 1.95);
        gun.castShadow = true;
        chassis.add(gun);

        const tip = new THREE.Mesh(tipGeo, primaryMat);
        tip.position.set(3.15, 0.15, side * 1.95);
        chassis.add(tip);
      }

      // Counter-Rotating 3D Shield Cage around Boss
      const shieldGroup = new THREE.Group();
      shieldGroup.position.y = 1.95;
      g.add(shieldGroup);

      const shieldMat = new THREE.MeshBasicMaterial({
        color: theme.hexPrimary,
        transparent: true,
        opacity: 0.85,
      });
      const shieldRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.11, 6, 6), shieldMat);
      shieldRing1.rotation.x = Math.PI * 0.5;
      shieldGroup.add(shieldRing1);

      const shieldRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.08, 6, 8), shieldMat);
      shieldRing2.rotation.x = Math.PI * 0.36;
      shieldGroup.add(shieldRing2);

      const shieldDomeMat = new THREE.MeshBasicMaterial({
        color: theme.hexPrimary,
        transparent: true,
        opacity: 0.13,
        wireframe: true,
      });
      const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(3.22, 1), shieldDomeMat);
      shieldGroup.add(shieldDome);

      this.dynamicGroup.add(g);
      return {
        mesh: g,
        chassis,
        powerCore,
        coreCage,
        shieldGroup,
        shieldRing1,
        shieldRing2,
        hullMat,
        eyeMat,
        shieldMat,
        shieldDomeMat,
      };
    }

    /**
     * Trigger Pre-Allocated Transient Explosion Light on Steel Deck (Zero Shader Hitch!)
     */
    _flashExplosionLight(wx, wz, colorHex, peakIntensity = 4.2, duration = 0.34) {
      if (!this.blastLights || this.blastLights.length === 0) return;
      const slot = this.blastLights[this._blastLightCursor % this.blastLights.length];
      this._blastLightCursor++;
      slot.light.color.setHex(colorHex);
      slot.light.position.set(wx, 2.2, wz);
      slot.light.intensity = peakIntensity;
      slot.peakIntensity = peakIntensity;
      slot.life = duration;
      slot.maxLife = duration;
    }

    /**
     * Z-Axis Lens Leap: 3D cyber bug launches from helipad straight into the camera lens!
     */
    _spawnLensLeaper3D(type, startX, startZ) {
      if (!this.hasThree || !this.hijack) return false;
      if (this._isHijackerBusy(type)) return false;

      const THREE = window.THREE;
      const col = HIJACK_COLORS[type] || HIJACK_COLORS.thief;

      const bugGroup = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x262d3d,
        emissive: col.hex,
        emissiveIntensity: 0.78,
        roughness: 0.25,
        metalness: 0.8,
      });
      const accentMat = this._getBasicMat(col.hex);

      const core = new THREE.Mesh(this.geo.leaperCore, bodyMat);
      bugGroup.add(core);

      const eyeMat = this.sharedMat.whiteFlash;
      const e1 = new THREE.Mesh(this.geo.leaperEye, eyeMat);
      e1.position.set(-0.22, 0.15, 0.52);
      const e2 = new THREE.Mesh(this.geo.leaperEye, eyeMat);
      e2.position.set(0.22, 0.15, 0.52);
      bugGroup.add(e1, e2);

      for (const side of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          const leg = new THREE.Mesh(this.geo.leaperLeg, accentMat);
          leg.position.set(side * 0.72, -0.1, k * 0.34);
          leg.rotation.z = side * -0.45;
          bugGroup.add(leg);
        }
      }

      bugGroup.position.set(startX, 1.0, startZ);
      this.dynamicGroup.add(bugGroup);

      let ndcX = 0.55;
      let ndcY = -0.35;
      if (type === 'leech') { ndcX = -0.55; ndcY = 0.65; }
      else if (type === 'jammer') { ndcX = this.hijack.isScrambled() ? 0.62 : -0.62; ndcY = -0.52; }
      else if (type === 'mimic') { ndcX = this.hijack.isScrambled() ? -0.55 : 0.55; ndcY = -0.25; }
      else if (type === 'thief') { ndcX = this.hijack.isScrambled() ? -0.65 : 0.65; ndcY = -0.5; }

      this.lensLeapers.push({
        type,
        mesh: bugGroup,
        startPos: new THREE.Vector3(startX, 1.0, startZ),
        ndcX,
        ndcY,
        progress: 0,
        duration: 0.42,
      });

      if (window.Sound) window.Sound.playHijackJump();
      this._spawnBurst(startX, 1.0, startZ, col.hex, 10, 7.5);
      return true;
    }

    _isHijackerBusy(type) {
      if (this.hijack && this.hijack.hasType(type)) return true;
      if (this.lensLeapers.some((l) => l.type === type)) return true;
      if (this.enemies.some((e) => e && e.hijackType === type)) return true;
      return false;
    }

    _trigger3DHudSlam(tx, tz) {
      if (!this.hasThree) return;
      const THREE = window.THREE;

      const group = new THREE.Group();
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x00f5ff,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const core = new THREE.Mesh(this.geo.slamCore, this.sharedMat.slamWire);
      const inner = new THREE.Mesh(this.geo.slamInner, this.sharedMat.slamInner);
      const ring1 = new THREE.Mesh(this.geo.slamRing, this.sharedMat.slamRing);
      ring1.rotation.x = Math.PI * 0.5;
      const ring2 = new THREE.Mesh(this.geo.slamRing, this.sharedMat.slamWire);
      ring2.rotation.y = Math.PI * 0.5;
      const beam = new THREE.Mesh(this.geo.slamBeam, beamMat);
      beam.position.y = 10;

      group.add(core, inner, ring1, ring2, beam);
      group.position.set(tx, 19.0, tz);
      this.dynamicGroup.add(group);

      this.hudSlams.push({
        x: tx,
        z: tz,
        y: 19.0,
        impacted: false,
        fade: 0.35,
        mesh: group,
        ring1,
        ring2,
        beamMat,
      });
    }

    /* ==========================================================
       3D <-> 2D PROJECTION & RAYCASTER HELPERS
       ========================================================== */
    _worldToScreen(wx, wy, wz) {
      if (!this.hasThree || !this.camera) {
        return { x: this.viewW * 0.5, y: this.viewH * 0.5 };
      }
      this._tmpVec.set(wx, wy, wz);
      this._tmpVec.project(this.camera);
      return {
        x: (this._tmpVec.x * 0.5 + 0.5) * this.viewW,
        y: (-this._tmpVec.y * 0.5 + 0.5) * this.viewH,
      };
    }

    _screenToGround3D(sx, sy) {
      if (!this.hasThree || !this.camera || !this.raycaster) {
        return { x: 0, z: 0 };
      }
      this._ndc.set((sx / this.viewW) * 2 - 1, -(sy / this.viewH) * 2 + 1);
      this.raycaster.setFromCamera(this._ndc, this.camera);
      const hit = this.raycaster.ray.intersectPlane(this.groundPlane, this._hitPt);
      if (!hit) return { x: this.cam.x, z: this.cam.z };
      return {
        x: Math.max(-ARENA_HALF_W + 1.4, Math.min(ARENA_HALF_W - 1.4, hit.x)),
        z: Math.max(ARENA_MIN_Z + 1.4, Math.min(ARENA_MAX_Z - 1.4, hit.z)),
      };
    }

    /* ==========================================================
       LOCALSTORAGE PROGRESS & ROADMAP SYNC (LEVEL 1 TO 10)
       ========================================================== */
    _readStorageInt(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        const val = parseInt(raw, 10);
        return Number.isFinite(val) ? val : fallback;
      } catch (_) {
        return fallback;
      }
    }

    _writeStorageInt(key, value) {
      try {
        localStorage.setItem(key, String(value));
      } catch (_) {}
    }

    _readStarsMap() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_STARS);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};
        const clean = {};
        for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
          const v = parseInt(parsed[String(lvl)], 10);
          if (Number.isFinite(v) && v >= 1 && v <= 3) clean[String(lvl)] = v;
        }
        return clean;
      } catch (_) {
        return {};
      }
    }

    _writeStarsMap() {
      try {
        localStorage.setItem(STORAGE_KEY_STARS, JSON.stringify(this.levelStars));
      } catch (_) {}
    }

    _syncLobbyStats() {
      const displayLvl = Math.max(1, Math.min(this.unlockedLevel, this.selectedLobbyLevel || this.unlockedLevel));
      const cfg = this._getLevelConfig(displayLvl);
      const lvlPad = String(displayLvl).padStart(2, '0');

      if (this.bestScoreValue) this.bestScoreValue.textContent = String(this.bestScore);
      if (this.bestWaveValue) this.bestWaveValue.textContent = String(this.bestWave);
      if (this.lobbyCurrentLevel) {
        this.lobbyCurrentLevel.textContent = `LEVEL ${displayLvl} - ${cfg.name}`;
      }
      if (this.levelsBtnCurrentBadge) {
        this.levelsBtnCurrentBadge.textContent = `LVL ${lvlPad} \u2022 ${cfg.name}`;
      }
    }

    _syncRoadmapUI() {
      let totalStars = 0;

      for (const node of this.levelNodeEls) {
        const lvl = parseInt(node.dataset.level, 10);
        if (!Number.isFinite(lvl)) continue;

        const earned = this.levelStars[String(lvl)] || 0;
        totalStars += earned;

        node.classList.remove('state-completed', 'state-current', 'state-unlocked', 'state-locked');

        if (lvl > this.unlockedLevel) {
          node.classList.add('state-locked');
          node.disabled = true;
        } else if ((earned > 0 && lvl < this.unlockedLevel) || (earned > 0 && lvl === MAX_LEVELS)) {
          node.classList.add('state-completed');
          node.disabled = false;
        } else if (lvl === this.unlockedLevel) {
          node.classList.add('state-current');
          node.disabled = false;
        } else {
          node.classList.add('state-unlocked');
          node.disabled = false;
        }

        const stars = node.querySelectorAll('.node-star');
        stars.forEach((starEl, idx) => {
          starEl.classList.toggle('star-filled', idx < earned);
        });
      }

      if (this.roadmapTotalStars) {
        this.roadmapTotalStars.textContent = `${totalStars} / ${MAX_LEVELS * 3}`;
      }
      if (this.roadmapUnlockedCount) {
        this.roadmapUnlockedCount.textContent = `${this.unlockedLevel} / ${MAX_LEVELS}`;
      }

      if (this.roadmapProgressLine && typeof this.roadmapProgressLine.getTotalLength === 'function') {
        try {
          const totalLen = this.roadmapProgressLine.getTotalLength();
          const frac = (this.unlockedLevel - 1) / (MAX_LEVELS - 1);
          const visibleLen = Math.max(0, totalLen * frac);
          this.roadmapProgressLine.style.strokeDasharray = `${totalLen}`;
          this.roadmapProgressLine.style.strokeDashoffset = `${Math.max(0, totalLen - visibleLen)}`;
        } catch (_) {}
      }
    }

    openLevelMap() {
      this._syncRoadmapUI();
      if (this.levelClearScreen) this.levelClearScreen.classList.add('hidden');
      if (this.levelMapScreen) this.levelMapScreen.classList.remove('hidden');

      requestAnimationFrame(() => {
        if (!this.levelRoadmapScroll) return;
        const targetNode = this.levelNodeEls.find((el) => parseInt(el.dataset.level, 10) === this.selectedLobbyLevel);
        if (targetNode) {
          const leftPos = targetNode.offsetLeft - this.levelRoadmapScroll.clientWidth * 0.45;
          this.levelRoadmapScroll.scrollTo({ left: Math.max(0, leftPos), behavior: 'smooth' });
        }
      });
    }

    closeLevelMap() {
      if (this.levelMapScreen) this.levelMapScreen.classList.add('hidden');
    }

    _syncAudioButtons(muted) {
      const muteIcon = document.getElementById('muteIcon');
      if (muteIcon) muteIcon.textContent = muted ? 'SFX OFF' : 'SFX ON';
      if (this.lobbyMuteText) this.lobbyMuteText.textContent = muted ? 'OFF' : 'ON';
    }

    _resize() {
      this.viewW = window.innerWidth || 800;
      this.viewH = window.innerHeight || 400;
      if (this.hasThree && this.renderer && this.camera) {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        this.renderer.setSize(this.viewW, this.viewH, false);
        this.camera.aspect = this.viewW / Math.max(1, this.viewH);
        this.camera.updateProjectionMatrix();
      }
      this._refreshJoystickMetrics();
      if (this.hijack) this.hijack.updateAnchors();
    }

    _refreshJoystickMetrics() {
      if (!this.joystickBase) return;
      const r = this.joystickBase.getBoundingClientRect();
      this.joyCenter.x = r.left + r.width * 0.5;
      this.joyCenter.y = r.top + r.height * 0.5;
      this.joyRadius = Math.max(34, r.width * 0.38);
    }

    _bindUI() {
      window.addEventListener('resize', () => this._resize());
      window.addEventListener('orientationchange', () => setTimeout(() => this._resize(), 180));

      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.state === 'playing') {
          this.setPaused(true);
        }
      });

      const bindBtn = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.Sound) {
            window.Sound.init();
            window.Sound.playUiClick();
          }
          fn();
        });
      };

      bindBtn('tapLandscapeBtn', () => this._launchLandscapeMode());

      bindBtn('playBtn', () => {
        this._requestFullscreenAndLock();
        this.startLevel(this.selectedLobbyLevel || this.unlockedLevel);
      });

      bindBtn('selectLevelBtn', () => this.openLevelMap());
      bindBtn('closeLevelMapBtn', () => this.closeLevelMap());

      for (const node of this.levelNodeEls) {
        node.addEventListener('click', (e) => {
          e.stopPropagation();
          const lvl = parseInt(node.dataset.level, 10);
          if (!Number.isFinite(lvl)) return;
          if (window.Sound) window.Sound.init();

          if (lvl > this.unlockedLevel) {
            if (window.Sound) window.Sound.playGunJammedClick();
            return;
          }
          if (window.Sound) window.Sound.playUiClick();
          this.selectedLobbyLevel = lvl;
          this._syncLobbyStats();
          this.closeLevelMap();
          this._requestFullscreenAndLock();
          this.startLevel(lvl);
        });
      }

      bindBtn('nextLevelBtn', () => {
        const nextLvl = this.currentLevel < MAX_LEVELS ? this.currentLevel + 1 : MAX_LEVELS;
        this.selectedLobbyLevel = nextLvl;
        this._syncLobbyStats();
        this.startLevel(nextLvl);
      });
      bindBtn('levelClearMapBtn', () => {
        this.showLobby();
        this.openLevelMap();
      });
      bindBtn('levelClearLobbyBtn', () => this.showLobby());

      bindBtn('retryBtn', () => this.startLevel(this.currentLevel));
      bindBtn('pauseRestartBtn', () => this.startLevel(this.currentLevel));
      bindBtn('resumeBtn', () => this.setPaused(false));
      bindBtn('pauseBtn', () => {
        if (this.state === 'playing') this.setPaused(true);
      });
      bindBtn('pauseLobbyBtn', () => this.showLobby());
      bindBtn('gameOverLobbyBtn', () => this.showLobby());

      const toggleAudio = () => {
        if (!window.Sound) return;
        const muted = window.Sound.toggleMute();
        this._syncAudioButtons(muted);
      };
      bindBtn('muteBtn', toggleAudio);
      bindBtn('lobbyMuteBtn', toggleAudio);

      bindBtn('lobbyFpsBtn', () => {
        this.showFps = !this.showFps;
        if (this.fpsBadge) this.fpsBadge.classList.toggle('hidden', !this.showFps);
        if (this.lobbyFpsBtn) this.lobbyFpsBtn.classList.toggle('active-toggle', this.showFps);
        if (this.lobbyFpsText) this.lobbyFpsText.textContent = this.showFps ? 'FPS ON' : 'FPS';
      });
    }

    async _launchLandscapeMode() {
      const el = document.documentElement;
      if (this.rotateStatusMsg) this.rotateStatusMsg.classList.add('hidden');

      try {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
      } catch (_) {}

      let locked = false;
      try {
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
          locked = true;
        }
      } catch (_) {
        try {
          if (screen.orientation && screen.orientation.lock) {
            await screen.orientation.lock('landscape-primary');
            locked = true;
          }
        } catch (__) {}
      }

      setTimeout(() => {
        this._resize();
        if (!locked && window.innerHeight > window.innerWidth && this.rotateStatusMsg) {
          this.rotateStatusMsg.textContent = 'Turn on phone Auto-Rotate or open in Chrome for auto-landscape.';
          this.rotateStatusMsg.classList.remove('hidden');
        }
      }, 280);
    }

    _requestFullscreenAndLock() {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen()
          .then(() => {
            if (screen.orientation && screen.orientation.lock) {
              screen.orientation.lock('landscape').catch(() => {});
            }
          })
          .catch(() => {});
      }
    }

    /* ==========================================================
       BULLETPROOF MULTI-TOUCH CONTROLLER (Per touch.identifier)
       ========================================================== */
    _bindMultiTouch() {
      const isInsideRect = (x, y, el, pad = 10) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
      };

      const onTouchStart = (e) => {
        if (this.state !== 'playing') return;
        if (e.target && e.target.closest && e.target.closest('.ui-btn')) return;

        e.preventDefault();
        if (window.Sound) window.Sound.init();
        this._refreshJoystickMetrics();

        const isScrambled = this.hijack && this.hijack.isScrambled();

        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const x = t.clientX;
          const y = t.clientY;
          const id = t.identifier;

          const hitHijacker = this.hijack ? this.hijack.findHijackerAt(x, y) : null;
          if (hitHijacker) {
            const instantlySmashed = this.hijack.onHijackerTouchStart(hitHijacker, id);
            if (!instantlySmashed) {
              this.activeTouches.set(id, {
                role: 'hijacker',
                startX: x,
                startY: y,
                maxMove: 0,
                hijackerId: hitHijacker.id,
              });
            }
            continue;
          }

          if (isInsideRect(x, y, this.dashBtn, 12)) {
            this.activeTouches.set(id, { role: 'dash', startX: x, startY: y });
            if (this.dashBtn) this.dashBtn.classList.add('active');
            this.triggerDash();
            continue;
          }

          if (isInsideRect(x, y, this.fireBtn, 14)) {
            this.activeTouches.set(id, { role: 'fire', startX: x, startY: y });
            this.fireTouchIds.add(id);
            if (this.fireBtn) this.fireBtn.classList.add('active');
            continue;
          }

          const inJoyHalf = isScrambled ? x > this.viewW * 0.48 : x < this.viewW * 0.52;
          if (this.joyTouchId === null && (isInsideRect(x, y, this.joystickBase, 24) || inJoyHalf)) {
            this.joyTouchId = id;
            this.activeTouches.set(id, { role: 'joystick', startX: x, startY: y });
            if (this.joystickBase) this.joystickBase.classList.add('active');
            this._updateJoystickFromPoint(x, y);
            continue;
          }

          this.activeTouches.set(id, { role: 'none', startX: x, startY: y });
        }
      };

      const onTouchMove = (e) => {
        if (this.state !== 'playing') return;
        if (e.target && e.target.closest && e.target.closest('.ui-btn')) return;
        e.preventDefault();

        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const rec = this.activeTouches.get(t.identifier);
          if (!rec) continue;

          if (rec.role === 'joystick') {
            this._updateJoystickFromPoint(t.clientX, t.clientY);
          } else if (rec.role === 'hijacker' && this.hijack) {
            const dx = t.clientX - rec.startX;
            const dy = t.clientY - rec.startY;
            const dist = Math.hypot(dx, dy);
            rec.maxMove = Math.max(rec.maxMove || 0, dist);
            const smashed = this.hijack.onHijackerTouchMove(rec.hijackerId, dx, dy);
            if (smashed) rec.role = 'none';
          }
        }
      };

      const onTouchEndOrCancel = (e) => {
        if (this.state !== 'playing') return;

        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const rec = this.activeTouches.get(t.identifier);
          if (!rec) continue;

          if (rec.role === 'joystick') {
            this.joyTouchId = null;
            this.joyVec.x = 0;
            this.joyVec.y = 0;
            if (this.joystickBase) this.joystickBase.classList.remove('active');
            if (this.joystickKnob) this.joystickKnob.style.transform = 'translate3d(0, 0, 0)';
          } else if (rec.role === 'fire') {
            this.fireTouchIds.delete(t.identifier);
            if (this.fireTouchIds.size === 0 && this.fireBtn) {
              this.fireBtn.classList.remove('active');
            }
          } else if (rec.role === 'dash') {
            if (this.dashBtn) this.dashBtn.classList.remove('active');
          } else if (rec.role === 'hijacker' && this.hijack) {
            this.hijack.onHijackerTouchEnd(rec.hijackerId, rec.maxMove || 0);
          }

          this.activeTouches.delete(t.identifier);
        }
      };

      this.container.addEventListener('touchstart', onTouchStart, { passive: false });
      this.container.addEventListener('touchmove', onTouchMove, { passive: false });
      this.container.addEventListener('touchend', onTouchEndOrCancel, { passive: false });
      this.container.addEventListener('touchcancel', onTouchEndOrCancel, { passive: false });
    }

    _updateJoystickFromPoint(px, py) {
      let dx = px - this.joyCenter.x;
      let dy = py - this.joyCenter.y;
      const dist = Math.hypot(dx, dy);
      if (dist > this.joyRadius) {
        dx = (dx / dist) * this.joyRadius;
        dy = (dy / dist) * this.joyRadius;
      }
      this.joyVec.x = dx / this.joyRadius;
      this.joyVec.y = dy / this.joyRadius;
      if (this.joystickKnob) {
        this.joystickKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }
    }

    _bindDesktopFallback() {
      window.addEventListener('keydown', (e) => {
        this.keys[e.code] = true;
        if (e.code === 'Space' && this.state === 'playing') {
          e.preventDefault();
          this.triggerDash();
        }
        if (e.code === 'Escape') {
          if (this.levelMapScreen && !this.levelMapScreen.classList.contains('hidden')) {
            this.closeLevelMap();
          } else if (this.state === 'playing') {
            this.setPaused(true);
          } else if (this.state === 'paused') {
            this.setPaused(false);
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      this.container.addEventListener('mousedown', (e) => {
        if (this.state !== 'playing') return;
        if (e.target && e.target.closest && e.target.closest('.ui-btn')) return;
        if (window.Sound) window.Sound.init();

        const hitHijacker = this.hijack ? this.hijack.findHijackerAt(e.clientX, e.clientY) : null;
        if (hitHijacker) {
          const smashed = this.hijack.onHijackerTouchStart(hitHijacker, 'mouse');
          if (!smashed) {
            this.mouseDragHijacker = { id: hitHijacker.id, startX: e.clientX, startY: e.clientY, maxMove: 0 };
          }
          return;
        }

        if (this.dashBtn) {
          const rDash = this.dashBtn.getBoundingClientRect();
          if (e.clientX >= rDash.left && e.clientX <= rDash.right && e.clientY >= rDash.top && e.clientY <= rDash.bottom) {
            this.triggerDash();
            return;
          }
        }

        this.mouseFiring = true;
        if (this.fireBtn) this.fireBtn.classList.add('active');
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.mouseDragHijacker || !this.hijack) return;
        const dx = e.clientX - this.mouseDragHijacker.startX;
        const dy = e.clientY - this.mouseDragHijacker.startY;
        this.mouseDragHijacker.maxMove = Math.max(this.mouseDragHijacker.maxMove, Math.hypot(dx, dy));
        if (this.hijack.onHijackerTouchMove(this.mouseDragHijacker.id, dx, dy)) {
          this.mouseDragHijacker = null;
        }
      });

      window.addEventListener('mouseup', () => {
        this.mouseFiring = false;
        if (this.fireTouchIds.size === 0 && this.fireBtn) this.fireBtn.classList.remove('active');
        if (this.mouseDragHijacker && this.hijack) {
          this.hijack.onHijackerTouchEnd(this.mouseDragHijacker.id, this.mouseDragHijacker.maxMove);
          this.mouseDragHijacker = null;
        }
      });
    }

    _clearInputs() {
      this.activeTouches.clear();
      this.joyTouchId = null;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      this.fireTouchIds.clear();
      this.mouseFiring = false;
      this.mouseDragHijacker = null;
      if (this.joystickBase) this.joystickBase.classList.remove('active');
      if (this.joystickKnob) this.joystickKnob.style.transform = 'translate3d(0, 0, 0)';
      if (this.fireBtn) this.fireBtn.classList.remove('active');
      if (this.dashBtn) this.dashBtn.classList.remove('active');
    }

    /* ==========================================================
       HUD SCRAMBLE + BOSS 3D CAMERA HIJACK CONTROL
       ========================================================== */
    _setHudScrambled(active) {
      if (!this.hijack) return;
      if (active) {
        this.hudScrambleTimer = 6.0;
        this._clearInputs();
        this.hijack.setScrambled(true);
        this.hijack.triggerGlitchBurst(7);
        this.addShake(1.2);
        if (window.Sound) window.Sound.playScramble();
        if (this.player) {
          this._addFloatingText(this.player.x, 2.6, this.player.z, 'HUD SCRAMBLE! 3D CAMERA HIJACKED!', '#ff00aa', 16);
        }
      } else {
        const wasScrambled = this.hijack.isScrambled();
        this.hudScrambleTimer = 0;
        if (wasScrambled) this._clearInputs();
        this.hijack.setScrambled(false);
        if (wasScrambled && this.state === 'playing' && this.player) {
          this.hijack.triggerGlitchBurst(3);
          this._addFloatingText(this.player.x, 2.5, this.player.z, 'CAMERA & CONTROLS RESTORED', '#00f5ff', 14);
        }
      }
      this._refreshJoystickMetrics();
      requestAnimationFrame(() => {
        this._refreshJoystickMetrics();
        if (this.hijack) this.hijack.updateAnchors();
      });
    }

    /* ==========================================================
       GAME LIFECYCLE: 5 WAVES = 1 LEVEL (LEVEL 1 TO LEVEL 10)
       ========================================================== */
    _resetWorld(levelNum) {
      clearTimeout(this._bossAlertTid);
      clearTimeout(this._waveBannerTid);

      const safeLevel = Math.max(1, Math.min(MAX_LEVELS, levelNum || this.currentLevel || 1));
      this.currentLevel = safeLevel;
      this.levelConfig = this._getLevelConfig(safeLevel);

      this._clearDynamic3D();
      this._applyLevelTheme3D(this.levelConfig);

      this.player = {
        x: 0,
        z: 2.2,
        vx: 0,
        vz: 0,
        radius: 0.72,
        angle: -Math.PI * 0.5,
        hp: 100,
        maxHp: 100,
        speed: 9.8,
        fireCooldown: 0,
        dashCooldown: 0,
        dashMaxCooldown: 2.0,
        dashTimer: 0,
        dashDirX: 0,
        dashDirZ: -1,
        invulnTimer: 0,
        gunJamTimer: 0,
        gunCharge: 0,
        overchargeTimer: 0,
        overchargeMax: 5.5,
        muzzleFlash: 0,
        tiltX: 0,
        tiltZ: 0,
        walkPhase: 0,
      };

      this.bullets = [];
      this.bossProjectiles = [];
      this.enemies = [];
      this.boss = null;
      this.lensLeapers = [];
      this.hudSlams = [];
      this.particles = [];
      this.shockwaves = [];
      this.scorchMarks = [];
      this.afterimages = [];
      this.floatingTexts = [];

      this.score = 0;
      this.kills = 0;
      this.wave = 1;
      this.combo = 1;
      this.comboTimer = 0;
      this.wavePauseTimer = 0;
      this.levelClearDelayTimer = 0;
      this.pendingLevelClearData = null;
      this.jamClickCooldown = 0;
      this.hudScrambleTimer = 0;
      this.shieldHintCooldown = 0;
      this._bossDamageFxTimer = 0;

      this.cam.x = 0;
      this.cam.z = 2.0;
      this.cam.shake = 0;
      this.cam.weightTilt = 0;
      this.cam.scrambleBlend = 0;

      if (this.muzzleLight) this.muzzleLight.intensity = 0;
      if (this.bossLight) this.bossLight.intensity = 0;
      for (const bl of this.blastLights) {
        bl.life = 0;
        bl.light.intensity = 0;
      }

      if (this.playerGroup) {
        this.playerGroup.position.set(this.player.x, 0, this.player.z);
        this.playerGroup.rotation.y = -this.player.angle;
      }

      if (this.hijack) this.hijack.reset();
      this._clearInputs();
      this._setupWave(1, false);
      this._updateBossDomBar();
      this._syncHud();
    }

    _setupWave(waveNum, showAnnounce = true) {
      const cfg = this.levelConfig;
      this.wave = Math.max(1, Math.min(WAVES_PER_LEVEL, waveNum));
      this.boss = null;
      this.bossProjectiles = [];
      if (this.bossLight) this.bossLight.intensity = 0;
      if (this.hijack) this.hijack.setBossAlert('');
      this._setHudScrambled(false);

      const isBossWave = this.wave === WAVES_PER_LEVEL;
      this.waveQuota = isBossWave ? 1 : cfg.baseQuota + (this.wave - 1) * cfg.quotaStep;
      this.waveSpawned = 0;
      this.waveKilled = 0;
      this.spawnTimer = 0.55;
      this.hijackSpawnTimer = Math.max(3.2, cfg.hijackInterval - (this.wave - 1) * 0.35);

      const globalWave = (this.currentLevel - 1) * WAVES_PER_LEVEL + this.wave;
      if (globalWave > this.bestWave) {
        this.bestWave = globalWave;
        this._writeStorageInt(STORAGE_KEY_WAVE, this.bestWave);
        this._syncLobbyStats();
      }

      if (isBossWave) {
        this._spawnBoss();
        return;
      }

      if (showAnnounce) {
        let sub = `SECTOR ${cfg.name} - WAVE ${this.wave} OF ${WAVES_PER_LEVEL}`;
        if (this.currentLevel === 1) {
          if (this.wave === 1) sub = 'WATCH OUT FOR THIEF & LEECH';
          else if (this.wave === 2) sub = 'NEW THREAT: THE JAMMER (INVERTS JOYSTICK)';
          else if (this.wave === 3) sub = 'NEW THREAT: THE MIMIC (FAKE BUTTON TRAP)';
          else if (this.wave === 4) sub = 'PRO MIMIC ACTIVE - WATCH FOR F1RE / D4SH!';
        } else if (this.wave === 4) {
          sub = `FINAL WAVE BEFORE LVL ${this.currentLevel} OVERLORD!`;
        }
        this._showWaveBanner(`LVL ${this.currentLevel} // WAVE ${this.wave}`, sub);
      }
    }

    _spawnBoss() {
      const cfg = this.levelConfig;
      const tier = this.currentLevel;
      const maxHp = cfg.bossHp;

      const spawnX = Math.max(-ARENA_HALF_W + 4.5, Math.min(ARENA_HALF_W - 4.5, this.cam.x));
      const spawnZ = Math.max(ARENA_MIN_Z + 4.2, Math.min(0, this.cam.z - 4.5));

      const meshParts = this.hasThree ? this._createBossMesh3D(cfg) : null;
      if (meshParts) meshParts.mesh.position.set(spawnX, 0, spawnZ);

      this.boss = {
        name: tier === MAX_LEVELS ? 'OMEGA OVERLORD' : 'HUD OVERLORD',
        tier,
        x: spawnX,
        z: spawnZ,
        radius: 2.35,
        hp: maxHp,
        maxHp,
        shieldActive: true,
        shieldBreakTimer: 0,
        shieldBreakDuration: Math.max(6.8, 8.8 - (tier - 1) * 0.2),
        patrolDir: 1,
        speed: cfg.bossSpeed,
        angle: Math.PI * 0.5,
        flash: 0,
        shieldFlash: 0,
        attackTimer: 1.9,
        volleyCount: 0,
        scrambleTimer: 4.0, // First HUD SCRAMBLE + 3D Camera Hijack just 4s after Boss spawns!
        hijackOrderTimer: 2.2,
        minionTimer: Math.max(3.8, 6.2 - (tier - 1) * 0.22),
        view: meshParts,
      };

      if (this.bossLight) {
        this.bossLight.color.setHex(cfg.hexSecondary);
        this.bossLight.intensity = 2.4;
      }

      this.waveSpawned = 1;
      if (this.hijack) this.hijack.triggerGlitchBurst(8);
      this.addShake(1.4);
      this._flashExplosionLight(spawnX, spawnZ, cfg.hexSecondary, 4.5, 0.5);
      if (window.Sound) {
        window.Sound.playBossAppear();
        window.Sound.setBgmMode(true);
      }

      const subTitle =
        tier === MAX_LEVELS
          ? 'FINAL BOSS: OMEGA OVERLORD'
          : `OVERLORD MK.${tier} DETECTED`;

      this._showWaveBanner('WARNING', subTitle, 2400);
      this._showTopAlert(`WARNING: ${subTitle}`, 2600);
      this._updateBossDomBar();
    }

    _showWaveBanner(title, sub, durationMs = 2100) {
      if (!this.waveBanner || !this.waveBannerTitle || !this.waveBannerSub) return;
      this.waveBannerTitle.textContent = title;
      this.waveBannerSub.textContent = sub;
      this.waveBanner.classList.remove('hidden');
      clearTimeout(this._waveBannerTid);
      this._waveBannerTid = setTimeout(() => {
        if (this.waveBanner) this.waveBanner.classList.add('hidden');
      }, durationMs);
    }

    startLevel(levelNum) {
      const safeLvl = Math.max(1, Math.min(MAX_LEVELS, levelNum || this.selectedLobbyLevel || this.unlockedLevel || 1));
      this.selectedLobbyLevel = safeLvl;
      this._resetWorld(safeLvl);
      this._syncLobbyStats();
      this.state = 'playing';
      if (this.lobbyScreen) this.lobbyScreen.classList.add('hidden');
      if (this.levelMapScreen) this.levelMapScreen.classList.add('hidden');
      if (this.levelClearScreen) this.levelClearScreen.classList.add('hidden');
      if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
      if (this.gameOverScreen) this.gameOverScreen.classList.add('hidden');
      if (this.hudLayer) this.hudLayer.classList.remove('hidden');
      if (this.playerGroup) this.playerGroup.visible = true;

      if (window.Sound) {
        window.Sound.init();
        window.Sound.startBgm(false);
      }
      const cfg = this.levelConfig;
      this._showWaveBanner(`LEVEL ${cfg.level}: ${cfg.name}`, `HELIPAD H-${String(cfg.level).padStart(2, '0')} // WAVE 1 OF 5`);
      setTimeout(() => {
        this._refreshJoystickMetrics();
        if (this.hijack) this.hijack.updateAnchors();
      }, 50);
    }

    startGame() {
      this.startLevel(this.selectedLobbyLevel || this.unlockedLevel);
    }

    setPaused(paused) {
      if (paused) {
        this.state = 'paused';
        this._clearInputs();
        if (this.hijack) this.hijack.setPaused(true);
        if (window.Sound) window.Sound.stopBgm();
        if (this.pauseScreen) this.pauseScreen.classList.remove('hidden');
      } else {
        this.state = 'playing';
        if (this.hijack) this.hijack.setPaused(false);
        if (window.Sound) window.Sound.startBgm(!!this.boss);
        if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
        this.lastTime = performance.now();
        this._refreshJoystickMetrics();
        if (this.hijack) this.hijack.updateAnchors();
      }
    }

    showLobby() {
      this._resetWorld(this.selectedLobbyLevel || this.unlockedLevel);
      this._syncLobbyStats();
      this._syncRoadmapUI();
      this.state = 'lobby';
      if (window.Sound) window.Sound.stopBgm();
      if (this.hudLayer) this.hudLayer.classList.add('hidden');
      if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
      if (this.gameOverScreen) this.gameOverScreen.classList.add('hidden');
      if (this.levelClearScreen) this.levelClearScreen.classList.add('hidden');
      if (this.levelMapScreen) this.levelMapScreen.classList.add('hidden');
      if (this.waveBanner) this.waveBanner.classList.add('hidden');
      if (this.lobbyScreen) this.lobbyScreen.classList.remove('hidden');
      this._updateBossDomBar();
    }

    _openLevelClearModal(data) {
      this.state = 'levelclear';
      this._setHudScrambled(false);
      this._clearInputs();
      if (this.hijack) this.hijack.setPaused(true);
      if (window.Sound) {
        window.Sound.stopBgm();
        window.Sound.playLevelClear();
      }
      if (this.waveBanner) this.waveBanner.classList.add('hidden');
      this._updateBossDomBar();

      const clearedLvl = data.level;
      const stars = data.stars;
      const isFinalConquest = clearedLvl >= MAX_LEVELS;

      if (this.levelClearTitle) {
        this.levelClearTitle.textContent = isFinalConquest ? 'ALL LEVELS CONQUERED!' : 'LEVEL CLEAR!';
      }
      if (this.levelClearSub) {
        if (isFinalConquest) {
          this.levelClearSub.textContent = 'ALL 10 ROOFTOPS LIBERATED - ULTIMATE HUD MASTER!';
        } else {
          const nextCfg = this._getLevelConfig(clearedLvl + 1);
          this.levelClearSub.textContent = `LEVEL ${clearedLvl} CLEARED - LEVEL ${clearedLvl + 1} (${nextCfg.name}) UNLOCKED!`;
        }
      }

      if (this.levelClearStars) {
        const starEls = this.levelClearStars.querySelectorAll('.clear-star');
        starEls.forEach((el, idx) => {
          el.classList.toggle('star-earned', idx < stars);
        });
      }

      if (this.clearScoreEl) this.clearScoreEl.textContent = String(data.score);
      if (this.clearLevelEl) this.clearLevelEl.textContent = `LVL ${clearedLvl}`;
      if (this.clearSmashedEl) this.clearSmashedEl.textContent = String(data.smashed);
      if (this.clearBonusEl) this.clearBonusEl.textContent = `+${data.bonus}`;

      if (this.nextLevelBtn) {
        const spanEl = this.nextLevelBtn.querySelector('.play-btn-inner span');
        if (spanEl) {
          spanEl.textContent = isFinalConquest ? 'REPLAY LVL 10' : `NEXT LEVEL (${clearedLvl + 1})`;
        }
      }

      this._syncLobbyStats();
      this._syncRoadmapUI();
      if (this.levelClearScreen) this.levelClearScreen.classList.remove('hidden');
    }

    triggerGameOver() {
      this.state = 'gameover';
      this._setHudScrambled(false);
      this._clearInputs();
      if (this.hijack) this.hijack.setPaused(true);
      if (this.waveBanner) this.waveBanner.classList.add('hidden');
      this._updateBossDomBar();
      if (window.Sound) {
        window.Sound.stopBgm();
        window.Sound.playGameOver();
      }

      let isNewBest = false;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this._writeStorageInt(STORAGE_KEY_SCORE, this.bestScore);
        isNewBest = true;
      }
      const globalWave = (this.currentLevel - 1) * WAVES_PER_LEVEL + this.wave;
      if (globalWave > this.bestWave) {
        this.bestWave = globalWave;
        this._writeStorageInt(STORAGE_KEY_WAVE, this.bestWave);
      }
      this._syncLobbyStats();

      if (this.newBestBadge) {
        this.newBestBadge.classList.toggle('hidden', !isNewBest);
      }

      const fScore = document.getElementById('finalScore');
      const fKills = document.getElementById('finalKills');
      const fSmash = document.getElementById('finalSmashed');
      const fWave = document.getElementById('finalWave');
      if (fScore) fScore.textContent = String(this.score);
      if (fKills) fKills.textContent = String(this.kills);
      if (fSmash) fSmash.textContent = String(this.hijack ? this.hijack.totalSmashed : 0);
      if (fWave) fWave.textContent = `L${this.currentLevel}-W${this.wave}`;

      if (this.gameOverScreen) this.gameOverScreen.classList.remove('hidden');
    }

    /* ==========================================================
       COMBAT, 3D OVERCHARGE SLAM, ELECTRIC SHOCK & FLICK-SMASH
       ========================================================== */
    addGunCharge(amount) {
      const p = this.player;
      if (!p) return;
      if (p.overchargeTimer > 0) {
        p.overchargeTimer = Math.min(p.overchargeMax, p.overchargeTimer + amount * 0.03);
        return;
      }
      p.gunCharge = Math.min(100, p.gunCharge + amount);
      if (p.gunCharge >= 100) {
        p.gunCharge = 0;
        p.overchargeTimer = p.overchargeMax;
        if (window.Sound) window.Sound.playOverchargeReady();
        this._addFloatingText(p.x, 2.7, p.z, 'OVERCHARGE 3D SLAM!', '#00f5ff', 16);
        this._trigger3DHudSlam(p.x, p.z);
      }
    }

    applyElectricShock(jamDuration, damage) {
      const p = this.player;
      if (!p || this.state !== 'playing') return;
      p.gunJamTimer = Math.max(p.gunJamTimer, jamDuration);
      this.addShake(1.3);
      this.damagePlayer(damage, true);
      this._addFloatingText(p.x, 2.5, p.z, 'SHOCKED! GUN JAMMED!', '#ff3366', 15);
      this._syncHud();
    }

    triggerDash() {
      const p = this.player;
      if (!p || p.dashCooldown > 0 || p.dashTimer > 0) return;

      const move = this._getMoveInput();
      if (Math.hypot(move.x, move.z) > 0.15) {
        const len = Math.hypot(move.x, move.z);
        p.dashDirX = move.x / len;
        p.dashDirZ = move.z / len;
      } else {
        p.dashDirX = Math.cos(p.angle);
        p.dashDirZ = Math.sin(p.angle);
      }

      p.dashTimer = 0.17;
      p.dashCooldown = p.dashMaxCooldown;
      p.invulnTimer = Math.max(p.invulnTimer, 0.25);

      if (window.Sound) window.Sound.playDash();
      this._spawnBurst(p.x, 0.85, p.z, 0x00f5ff, 10, 8.5);
      this.addShake(0.35);
    }

    addShake(amount) {
      this.cam.shake = Math.min(2.2, this.cam.shake + amount);
    }

    damagePlayer(amount, bypassInvuln = false) {
      if (this.state !== 'playing' || !this.player) return;
      if (this.levelClearDelayTimer > 0) return;

      const p = this.player;
      if (!bypassInvuln && p.invulnTimer > 0) return;

      p.hp = Math.max(0, p.hp - amount);
      if (!bypassInvuln) {
        p.invulnTimer = 0.45;
        if (window.Sound) window.Sound.playPlayerHurt();
        this.addShake(0.8);
      } else {
        this.addShake(0.35);
      }

      if (this.damageFlash) {
        this.damageFlash.classList.add('active');
        clearTimeout(this._flashTid);
        this._flashTid = setTimeout(() => {
          if (this.damageFlash) this.damageFlash.classList.remove('active');
        }, 110);
      }

      if (p.hp <= 0) this.triggerGameOver();
      this._syncHud();
    }

    damageBoss(rawDamage, isSmashGrenade = false) {
      const b = this.boss;
      if (!b || !Number.isFinite(b.hp) || b.hp <= 0) return;

      const safeRaw = Math.max(1, Number(rawDamage) || 1);

      if (isSmashGrenade) {
        const wasShielded = !!b.shieldActive;
        b.shieldActive = false;
        b.shieldBreakTimer = b.shieldBreakDuration;
        const dmg = Math.round(safeRaw * 2.5);
        b.hp = Math.max(0, b.hp - dmg);
        b.flash = 0.25;

        this._flashExplosionLight(b.x, b.z, 0x00f5ff, 5.5, 0.38);
        this._spawnShockwave3D(b.x, b.z, 8.5, 0x00f5ff);
        this._spawnBurst(b.x, 1.8, b.z, 0xffaa22, 18, 13);
        this._spawnMetallicDebris(b.x, 2.0, b.z, 8, 11);
        this.addShake(1.6);

        if (wasShielded) {
          this._addFloatingText(b.x, 4.2, b.z, `SHIELD BROKEN! 2.5X (-${dmg})`, '#ffcf33', 16);
        } else {
          this._addFloatingText(b.x, 4.2, b.z, `2.5X SMASH! -${dmg}`, '#00f5ff', 16);
        }
      } else {
        // Shielded bullets ALWAYS deal >= 30% damage (minimum 3 HP) -> Zero soft-lock!
        const finalDmg = b.shieldActive
          ? Math.max(3, Math.round(safeRaw * 0.3))
          : Math.round(safeRaw * 2.0);
        b.hp = Math.max(0, b.hp - finalDmg);
        if (b.shieldActive) {
          b.shieldFlash = 0.14;
          if (this.shieldHintCooldown <= 0) {
            this.shieldHintCooldown = 3.6;
            if (this.hudScrambleTimer <= 0) {
              this._showTopAlert('SHIELD ACTIVE! FLICK BUGS TO SHATTER!', 2000);
            }
          }
        } else {
          b.flash = 0.09;
        }
      }

      if (b.hp <= 0) this._killBoss();
    }

    _killBoss() {
      const b = this.boss;
      if (!b) return;
      const bx = b.x;
      const bz = b.z;
      const clearedLevel = this.currentLevel;

      if (b.view && b.view.mesh && this.dynamicGroup) {
        this._disposeObject3D(b.view.mesh);
      }

      this.boss = null;
      if (this.bossLight) this.bossLight.intensity = 0;

      for (const bp of this.bossProjectiles) {
        if (bp.mesh && this.dynamicGroup) this.dynamicGroup.remove(bp.mesh);
      }
      this.bossProjectiles = [];

      for (const ll of this.lensLeapers) {
        if (ll.mesh && this.dynamicGroup) this._disposeObject3D(ll.mesh);
      }
      this.lensLeapers = [];

      this.waveKilled = this.waveQuota;
      this.kills++;

      clearTimeout(this._bossAlertTid);
      this._setHudScrambled(false);
      if (this.hijack) {
        this.hijack.setBossAlert('');
        this.hijack.clearAllHijackers();
      }

      if (window.Sound) {
        window.Sound.stopBgm();
        window.Sound.playBossExplode();
      }
      this.addShake(2.0);
      this._flashExplosionLight(bx, bz, 0xff9922, 6.8, 0.55);
      this._spawnScorch3D(bx, bz, 2.2);
      this._spawnShockwave3D(bx, bz, 12.0, 0xffaa22);
      this._spawnShockwave3D(bx, bz, 9.0, this.levelConfig.hexPrimary);
      this._spawnShockwave3D(bx, bz, 6.5, 0xff4411);
      this._spawnBurst(bx, 1.9, bz, 0xffaa22, 22, 16);
      this._spawnMetallicDebris(bx, 2.0, bz, 14, 14);
      this._spawnSmokePuff(bx, 2.2, bz, 6);

      // Clear escort minions cleanly
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e) {
          this._spawnBurst(e.x, 1.0, e.z, 0xffaa22, 6, 9);
          this._spawnMetallicDebris(e.x, 1.0, e.z, 3, 8);
          if (e.view && e.view.mesh && this.dynamicGroup) this._disposeObject3D(e.view.mesh);
        }
      }
      this.enemies = [];

      const remainingHp = this.player ? this.player.hp : 0;
      const starsEarned = remainingHp >= 75 ? 3 : remainingHp >= 40 ? 2 : 1;
      const bossBonus = 1000 + clearedLevel * 300;
      this.score += bossBonus;

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this._writeStorageInt(STORAGE_KEY_SCORE, this.bestScore);
      }
      const prevStars = this.levelStars[String(clearedLevel)] || 0;
      if (starsEarned > prevStars) {
        this.levelStars[String(clearedLevel)] = starsEarned;
        this._writeStarsMap();
      }
      if (clearedLevel < MAX_LEVELS && this.unlockedLevel <= clearedLevel) {
        this.unlockedLevel = clearedLevel + 1;
        this._writeStorageInt(STORAGE_KEY_UNLOCKED, this.unlockedLevel);
        this.selectedLobbyLevel = this.unlockedLevel;
      }
      const globalWave = clearedLevel * WAVES_PER_LEVEL;
      if (globalWave > this.bestWave) {
        this.bestWave = globalWave;
        this._writeStorageInt(STORAGE_KEY_WAVE, this.bestWave);
      }
      this._syncLobbyStats();
      this._syncRoadmapUI();
      this._updateBossDomBar();

      this._addFloatingText(
        bx,
        2.8,
        bz,
        clearedLevel >= MAX_LEVELS ? 'ALL LEVELS CONQUERED!' : `LEVEL ${clearedLevel} CLEARED! +${bossBonus}`,
        '#ffcf33',
        18
      );

      this.pendingLevelClearData = {
        level: clearedLevel,
        stars: starsEarned,
        score: this.score,
        smashed: this.hijack ? this.hijack.totalSmashed : 0,
        bonus: bossBonus,
      };
      this.levelClearDelayTimer = 1.35;
      this._syncHud();
    }

    computeFlickArenaTarget(startScreenX, startScreenY, dirX, dirY, isDoubleTap) {
      const p = this.player || { x: 0, z: 0, angle: 0 };
      let targetX = p.x + Math.cos(p.angle) * 6.0;
      let targetZ = p.z + Math.sin(p.angle) * 6.0;

      if (!isDoubleTap && (dirX !== 0 || dirY !== 0)) {
        const projSX = Math.max(48, Math.min(this.viewW - 48, startScreenX + dirX * 260));
        const projSY = Math.max(85, Math.min(this.viewH - 48, startScreenY + dirY * 210));
        const hit3D = this._screenToGround3D(projSX, projSY);
        targetX = hit3D.x;
        targetZ = hit3D.z;

        if (this.boss && Math.hypot(this.boss.x - targetX, this.boss.z - targetZ) < 10.5) {
          targetX = this.boss.x;
          targetZ = this.boss.z;
        } else {
          let bestE = null;
          let bestD = 6.5;
          for (const e of this.enemies) {
            if (!e) continue;
            const d = Math.hypot(e.x - targetX, e.z - targetZ);
            if (d < bestD) { bestD = d; bestE = e; }
          }
          if (bestE) {
            targetX = bestE.x;
            targetZ = bestE.z;
          }
        }
      } else {
        if (this.boss) {
          targetX = this.boss.x;
          targetZ = this.boss.z;
        } else {
          let bestE = null;
          let bestD = 22.0;
          for (const e of this.enemies) {
            if (!e) continue;
            const d = Math.hypot(e.x - p.x, e.z - p.z);
            if (d < bestD) { bestD = d; bestE = e; }
          }
          if (bestE) {
            targetX = bestE.x;
            targetZ = bestE.z;
          }
        }
      }

      targetX = Math.max(-ARENA_HALF_W + 1.5, Math.min(ARENA_HALF_W - 1.5, targetX));
      targetZ = Math.max(ARENA_MIN_Z + 1.5, Math.min(ARENA_MAX_Z - 1.5, targetZ));

      const screenPt = this._worldToScreen(targetX, 0.5, targetZ);
      return {
        worldX: targetX,
        worldY: targetZ,
        screenX: screenPt.x,
        screenY: screenPt.y,
      };
    }

    triggerHijackGrenade(wx, wz, type) {
      if (window.Sound) window.Sound.playGrenadeExplode();
      this.addShake(1.45);
      this._flashExplosionLight(wx, wz, 0xffaa33, 5.2, 0.38);

      const blastRadius = 6.8;
      const blastDmg = 145 + (this.currentLevel - 1) * 14;

      this._spawnShockwave3D(wx, wz, blastRadius, 0x00f5ff);
      this._spawnShockwave3D(wx, wz, blastRadius * 0.72, 0xff8822);
      this._spawnScorch3D(wx, wz, 1.45);
      this._spawnBurst(wx, 0.7, wz, 0xffb833, 18, 13);
      this._spawnBurst(wx, 0.7, wz, 0x00f5ff, 12, 11);
      this._spawnMetallicDebris(wx, 0.8, wz, 7, 11);

      let hitCount = 0;

      if (this.boss) {
        const bd = Math.hypot(this.boss.x - wx, this.boss.z - wz);
        if (bd <= blastRadius + this.boss.radius + 1.6) {
          hitCount++;
          this.damageBoss(blastDmg, true);
        }
      }

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (!e) continue;
        const d = Math.hypot(e.x - wx, e.z - wz);
        if (d <= blastRadius + e.radius) {
          hitCount++;
          e.hp -= blastDmg;
          e.flash = 0.18;
          const ang = Math.atan2(e.z - wz, e.x - wx);
          e.x = Math.max(-ARENA_HALF_W + e.radius, Math.min(ARENA_HALF_W - e.radius, e.x + Math.cos(ang) * 1.3));
          e.z = Math.max(ARENA_MIN_Z + e.radius, Math.min(ARENA_MAX_Z - e.radius, e.z + Math.sin(ang) * 1.3));
          if (e.hp <= 0) this._killEnemy(i, true);
        }
      }

      this.combo = Math.min(12, this.combo + 1 + (hitCount >= 2 ? 1 : 0));
      this.comboTimer = 6.0;
      const bonus = 160 * this.combo;
      this.score += bonus;

      this.addGunCharge(55 + hitCount * 14);
      if (type === 'leech' && this.player) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 12);
      }

      this._addFloatingText(wx, 2.2, wz, `SMASH! +${bonus}`, '#00f5ff', 17);
      this._syncHud();
    }

    /* ==========================================================
       MAIN DELTA-TIME 3D LOOP (Locked 60 FPS Mobile Architecture)
       ========================================================== */
    _loop(now) {
      requestAnimationFrame((t) => this._loop(t));

      const rawDt = (now - this.lastTime) / 1000;
      const dt = Math.min(Math.max(0, rawDt), 0.05);
      this.lastTime = now;

      try {
        if (this.state === 'playing') {
          this.elapsed += dt;
          if (this.showFps && this.fpsBadge) {
            this.fpsFrames++;
            this.fpsAccum += rawDt;
            if (this.fpsAccum >= 0.4) {
              const fps = Math.round(this.fpsFrames / this.fpsAccum);
              this.fpsBadge.textContent = `${fps} FPS`;
              this.fpsFrames = 0;
              this.fpsAccum = 0;
            }
          }
          this._updatePlaying(dt);
          this._render3D();
        } else if (this.state === 'paused' || this.state === 'gameover' || this.state === 'levelclear') {
          this._render3D();
        }
      } catch (err) {
        console.error('HUD HIJACK 3D loop guard caught error:', err);
      }
    }

    _getMoveInput() {
      let mx = this.joyVec.x;
      let mz = this.joyVec.y;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) mz -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) mz += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
      const len = Math.hypot(mx, mz);
      if (len > 1) { mx /= len; mz /= len; }

      if (this.hijack && this.hijack.isJoystickJammed()) {
        mx = -mx * 0.62;
        mz = -mz * 0.62;
      }

      return { x: mx, z: mz };
    }

    /* ==========================================================
       BOSS AI: WAR-MECH MOTION, <50% SMOKE/SPARKS & 3D CAMERA HIJACK
       ========================================================== */
    _updateBoss(dt) {
      const b = this.boss;
      const p = this.player;
      if (!b || !p) return;

      const cfg = this.levelConfig;
      if (b.flash > 0) b.flash -= dt;
      if (b.shieldFlash > 0) b.shieldFlash -= dt;
      if (this.shieldHintCooldown > 0) this.shieldHintCooldown -= dt;

      if (!b.shieldActive) {
        b.shieldBreakTimer -= dt;
        if (b.shieldBreakTimer <= 0) {
          b.shieldActive = true;
          this._spawnShockwave3D(b.x, b.z, 5.2, cfg.hexPrimary);
          this._addFloatingText(b.x, 4.1, b.z, 'BOSS SHIELD RECHARGED!', cfg.primary, 13);
        }
      }

      const boundMinX = Math.max(-ARENA_HALF_W + b.radius + 1.8, this.cam.x - 11.5);
      const boundMaxX = Math.min(ARENA_HALF_W - b.radius - 1.8, this.cam.x + 11.5);
      const boundMinZ = Math.max(ARENA_MIN_Z + b.radius + 1.8, this.cam.z - 6.8);
      const boundMaxZ = Math.min(ARENA_MAX_Z - b.radius - 2.2, this.cam.z + 2.8);

      const safeMinX = boundMinX < boundMaxX ? boundMinX : -ARENA_HALF_W + 4.5;
      const safeMaxX = boundMinX < boundMaxX ? boundMaxX : ARENA_HALF_W - 4.5;
      const safeMinZ = boundMinZ < boundMaxZ ? boundMinZ : ARENA_MIN_Z + 4.2;
      const safeMaxZ = boundMinZ < boundMaxZ ? boundMaxZ : 2.0;

      b.x += b.patrolDir * b.speed * dt;
      if (b.x >= safeMaxX) { b.x = safeMaxX; b.patrolDir = -1; }
      else if (b.x <= safeMinX) { b.x = safeMinX; b.patrolDir = 1; }

      const desiredZ = Math.max(safeMinZ, Math.min(safeMaxZ, p.z - 5.2));
      b.z += (desiredZ - b.z) * Math.min(1, dt * 2.2);
      b.z = Math.max(safeMinZ, Math.min(safeMaxZ, b.z));
      b.angle = Math.atan2(p.z - b.z, p.x - b.x);

      const hpRatio = b.hp / b.maxHp;

      // Update Boss War-Mech 3D Visuals
      if (b.view) {
        const hoverY = Math.sin(this.elapsed * 3.2) * 0.22;
        b.view.mesh.position.set(b.x, 0, b.z);
        b.view.chassis.position.y = 1.9 + hoverY;
        b.view.chassis.rotation.y = -b.angle;
        b.view.hullMat.emissive.setHex(b.flash > 0 ? 0xffffff : hpRatio <= 0.5 ? 0x3b1208 : 0x10131f);
        b.view.hullMat.emissiveIntensity = b.flash > 0 ? 1.2 : hpRatio <= 0.5 ? 0.55 : 0.35;
        b.view.eyeMat.color.setHex(b.shieldActive ? cfg.hexSecondary : 0xffcf33);

        // Spin Exposed Power Core & Core Cage faster when damaged!
        const coreSpd = hpRatio <= 0.5 ? 5.2 : 2.6;
        if (b.view.powerCore) {
          b.view.powerCore.rotation.y = this.elapsed * coreSpd;
          b.view.powerCore.rotation.x = this.elapsed * (coreSpd * 0.65);
        }
        if (b.view.coreCage) {
          b.view.coreCage.rotation.z = -this.elapsed * coreSpd * 0.9;
          b.view.coreCage.rotation.x = Math.PI * 0.32;
        }

        b.view.shieldGroup.visible = !!b.shieldActive;
        if (b.shieldActive) {
          b.view.shieldGroup.position.y = 1.95 + hoverY;
          b.view.shieldRing1.rotation.z = this.elapsed * 1.4;
          b.view.shieldRing2.rotation.y = -this.elapsed * 1.8;
          b.view.shieldMat.color.setHex(b.shieldFlash > 0 ? 0xffffff : cfg.hexPrimary);
          b.view.shieldDomeMat.opacity = b.shieldFlash > 0 ? 0.34 : 0.13;
        }
      }

      // Below 50% HP: Emit fiery sparks & rising smoke puffs from damaged War-Mech vents!
      if (hpRatio <= 0.5) {
        this._bossDamageFxTimer -= dt;
        if (this._bossDamageFxTimer <= 0) {
          this._bossDamageFxTimer = 0.22;
          const offX = (Math.random() - 0.5) * 2.4;
          const offZ = (Math.random() - 0.5) * 2.4;
          this._spawnSmokePuff(b.x + offX, 2.5, b.z + offZ, 1);
          this._spawnBurst(b.x + offX * 0.7, 2.3, b.z + offZ * 0.7, 0xff9922, 3, 6.5);
        }
      }

      if (this.bossLight) {
        this.bossLight.position.set(b.x, 3.2, b.z);
        this.bossLight.color.setHex(b.shieldActive ? cfg.hexPrimary : 0xffaa22);
      }

      // Contact damage
      if (Math.hypot(p.x - b.x, p.z - b.z) < b.radius + p.radius) {
        this.damagePlayer(16 + Math.floor(this.currentLevel * 0.8), false);
      }

      // Boss Special Attack: HUD SCRAMBLE + 3D Camera Hijack (first at 4s, then every 9-10s!)
      if (this.hudScrambleTimer <= 0) {
        b.scrambleTimer -= dt;
        if (b.scrambleTimer <= 0) {
          this._setHudScrambled(true);
          b.scrambleTimer = 9.0 + Math.random() * 1.0;
        }
      }

      // Boss Plasma Volleys
      b.attackTimer -= dt;
      if (b.attackTimer <= 0) {
        b.volleyCount++;
        const isRingBurst = b.volleyCount % 3 === 0;
        const spdBoost = 1 + (this.currentLevel - 1) * 0.04;
        const projDmg = 10 + Math.floor(this.currentLevel * 0.7);
        if (isRingBurst) {
          const bolts = this.currentLevel >= 7 ? 10 : 8;
          for (let i = 0; i < bolts; i++) {
            const ang = (Math.PI * 2 * i) / bolts + this.elapsed;
            this._spawnBossProjectile3D(
              b.x + Math.cos(ang) * (b.radius + 0.4),
              b.z + Math.sin(ang) * (b.radius + 0.4),
              Math.cos(ang) * 11.2 * spdBoost,
              Math.sin(ang) * 11.2 * spdBoost,
              projDmg,
              cfg.hexSecondary
            );
          }
          b.attackTimer = Math.max(1.85, 2.5 - (this.currentLevel - 1) * 0.06);
        } else {
          const offsets = this.currentLevel >= 8 ? [-0.3, -0.15, 0, 0.15, 0.3] : [-0.24, 0, 0.24];
          offsets.forEach((offset) => {
            const ang = b.angle + offset;
            this._spawnBossProjectile3D(
              b.x + Math.cos(ang) * (b.radius + 0.5),
              b.z + Math.sin(ang) * (b.radius + 0.5),
              Math.cos(ang) * 14.0 * spdBoost,
              Math.sin(ang) * 14.0 * spdBoost,
              projDmg,
              cfg.hexPrimary
            );
          });
          b.attackTimer = Math.max(1.25, 2.15 - (this.currentLevel - 1) * 0.09);
        }
        if (window.Sound) window.Sound.playShoot(true);
      }

      // Guaranteed continuous Thief/Leech 3D Lens Leap spawns every 4-5s while Boss is alive!
      b.hijackOrderTimer -= dt;
      if (b.hijackOrderTimer <= 0) {
        this._spawnBossHijacker(b.x, b.z);
        b.hijackOrderTimer = 4.0 + Math.random() * 1.0;
      }

      // Escort drones
      const maxMinions = Math.min(6, 3 + Math.floor(this.currentLevel / 3));
      b.minionTimer -= dt;
      if (b.minionTimer <= 0 && this.enemies.length < maxMinions) {
        this._spawnArenaEnemy();
        b.minionTimer = Math.max(3.8, 6.2 - (this.currentLevel - 1) * 0.22);
      }
    }

    _spawnBossProjectile3D(x, z, vx, vz, damage, colorHex) {
      let mesh = null;
      if (this.hasThree) {
        mesh = new window.THREE.Mesh(this.geo.bossBolt, this._getBasicMat(colorHex));
        mesh.position.set(x, 1.35, z);
        this.dynamicGroup.add(mesh);
      }
      this.bossProjectiles.push({
        x, z, vx, vz, radius: 0.36, damage, colorHex, life: 3.4, mesh,
      });
    }

    _spawnBossHijacker(originX, originZ) {
      if (!this.hijack || !this.boss) return;
      const pool = ['thief', 'leech'];
      const candidates = pool.filter((t) => !this._isHijackerBusy(t));
      if (candidates.length === 0) return;

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      this._spawnLensLeaper3D(chosen, originX, originZ);
    }

    _updatePlaying(dt) {
      const p = this.player;
      if (!p) return;

      // Pulse rooftop aviation corner beacons
      for (const cb of this.cornerBeacons) {
        const blink = 0.45 + 0.55 * Math.sin(this.elapsed * 3.8 + cb.phase);
        const s = 0.85 + blink * 0.3;
        cb.mesh.scale.set(s, s, s);
      }

      if (this.levelClearDelayTimer > 0) {
        this.levelClearDelayTimer -= dt;
        this._updateEffectsAndCamera(dt);
        if (this.levelClearDelayTimer <= 0 && this.pendingLevelClearData) {
          const data = this.pendingLevelClearData;
          this.pendingLevelClearData = null;
          this._openLevelClearModal(data);
        }
        return;
      }

      if (this.hudScrambleTimer > 0) {
        this.hudScrambleTimer -= dt;
        if (this.hudScrambleTimer <= 0) {
          this._setHudScrambled(false);
        }
      }

      if (this.wavePauseTimer > 0) {
        this.wavePauseTimer -= dt;
        if (this.wavePauseTimer <= 0 && this.wave < WAVES_PER_LEVEL) {
          this._setupWave(this.wave + 1, true);
        }
      } else if (!this.boss && this.wave < WAVES_PER_LEVEL) {
        const regularEnemiesAlive = this.enemies.some((e) => e && !e.hijackType);
        if (this.waveSpawned >= this.waveQuota && !regularEnemiesAlive) {
          this.wavePauseTimer = 2.1;
          const waveBonus = (200 + this.currentLevel * 40) * this.wave;
          this.score += waveBonus;
          p.hp = Math.min(p.maxHp, p.hp + 18);
          if (window.Sound) window.Sound.playWaveClear();
          const nextSub =
            this.wave === WAVES_PER_LEVEL - 1
              ? `+${waveBonus} SCORE  |  BOSS APPROACHING!`
              : `+${waveBonus} SCORE  |  +18 HEALTH`;
          this._showWaveBanner(`WAVE ${this.wave} CLEAR!`, nextSub);
        }
      }

      if (this.combo > 1) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 1;
      }

      if (p.fireCooldown > 0) p.fireCooldown -= dt;
      if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
      if (p.invulnTimer > 0) p.invulnTimer -= dt;
      if (p.gunJamTimer > 0) p.gunJamTimer = Math.max(0, p.gunJamTimer - dt);
      if (p.overchargeTimer > 0) p.overchargeTimer = Math.max(0, p.overchargeTimer - dt);
      if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
      if (this.jamClickCooldown > 0) this.jamClickCooldown -= dt;

      // Exo-Suit Player Movement & Dash
      const move = this._getMoveInput();
      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.vx = p.dashDirX * 28.0;
        p.vz = p.dashDirZ * 28.0;
        this._spawnAfterimage3D(p.x, p.z, p.angle);
      } else {
        const targetVx = move.x * p.speed;
        const targetVz = move.z * p.speed;
        const accel = Math.min(1, dt * (this.hijack && this.hijack.isJoystickJammed() ? 7.5 : 16));
        p.vx += (targetVx - p.vx) * accel;
        p.vz += (targetVz - p.vz) * accel;
      }

      this._moveEntityWithCollisions(p, p.vx * dt, p.vz * dt);

      // Smart 3D Auto-Aim
      let nearest = null;
      let nearestDist = 20.5;
      for (const e of this.enemies) {
        if (!e) continue;
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        if (d < nearestDist) { nearestDist = d; nearest = e; }
      }
      if (this.boss) {
        const bd = Math.hypot(this.boss.x - p.x, this.boss.z - p.z);
        if (!nearest || bd < nearestDist + 5.5) nearest = this.boss;
      }

      if (nearest) {
        const desired = Math.atan2(nearest.z - p.z, nearest.x - p.x);
        let diff = desired - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.angle += diff * Math.min(1, dt * 18);
      } else if (Math.hypot(move.x, move.z) > 0.15) {
        const desired = Math.atan2(move.z, move.x);
        let diff = desired - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.angle += diff * Math.min(1, dt * 14);
      }

      // Sync Exo-Suit Operative 3D Rig + Articulated Leg Stride + Thruster Flare
      const speedMag = Math.hypot(p.vx, p.vz);
      if (this.playerGroup && this.playerBody) {
        this.playerGroup.position.set(p.x, 0, p.z);
        this.playerGroup.rotation.y = -p.angle;

        const cosA = Math.cos(p.angle);
        const sinA = Math.sin(p.angle);
        const fwdSpeed = (p.vx * cosA + p.vz * sinA) / p.speed;
        const sideSpeed = (-p.vx * sinA + p.vz * cosA) / p.speed;
        const tiltEase = Math.min(1, dt * 12);
        p.tiltZ += (-fwdSpeed * 0.22 - p.tiltZ) * tiltEase;
        p.tiltX += (sideSpeed * 0.22 - p.tiltX) * tiltEase;
        this.playerBody.rotation.z = p.tiltZ;
        this.playerBody.rotation.x = p.tiltX;

        if (speedMag > 0.7 && p.dashTimer <= 0) {
          p.walkPhase += dt * (9.5 + speedMag * 0.65);
          const swing = Math.sin(p.walkPhase) * 0.65;
          if (this.playerLeftLeg) this.playerLeftLeg.rotation.z = swing;
          if (this.playerRightLeg) this.playerRightLeg.rotation.z = -swing;
          this.playerBody.position.y = Math.abs(Math.sin(p.walkPhase)) * 0.11;
        } else {
          if (this.playerLeftLeg) this.playerLeftLeg.rotation.z *= Math.max(0, 1 - dt * 12);
          if (this.playerRightLeg) this.playerRightLeg.rotation.z *= Math.max(0, 1 - dt * 12);
          this.playerBody.position.y *= Math.max(0, 1 - dt * 12);
        }

        // Thruster backpack flame flare during Dash or movement
        const flameScale = p.dashTimer > 0 ? 2.4 : speedMag > 1.2 ? 0.9 + Math.sin(this.elapsed * 28) * 0.25 : 0.45;
        for (const fl of this.thrusterFlames) {
          fl.scale.set(1, flameScale, 1);
        }

        const invFlash = p.invulnTimer > 0 && Math.floor(this.elapsed * 20) % 2 === 0;
        this.playerArmorMat.emissive.setHex(invFlash ? 0x88ccff : p.gunJamTimer > 0 ? 0x550022 : 0x071526);
        this.playerTrimMat.color.setHex(p.gunJamTimer > 0 ? 0xff0055 : 0x00f5ff);
        this.rifleGlowMat.color.setHex(p.overchargeTimer > 0 ? 0x00f5ff : 0x88e8ff);

        if (this.muzzleFlashMesh) {
          this.muzzleFlashMesh.visible = p.muzzleFlash > 0;
          if (p.muzzleFlash > 0) {
            this.muzzleFlashMat.color.setHex(p.overchargeTimer > 0 ? 0x00f5ff : 0xffdf6b);
            const s = 0.85 + Math.random() * 0.55;
            this.muzzleFlashMesh.scale.set(s, s, s);
          }
        }
        if (this.overchargeRingMesh) {
          this.overchargeRingMesh.visible = p.overchargeTimer > 0;
          if (p.overchargeTimer > 0) this.overchargeRingMesh.rotation.z = this.elapsed * 5.0;
        }
        if (this.jamRingMesh) {
          this.jamRingMesh.visible = p.gunJamTimer > 0;
          if (p.gunJamTimer > 0) this.jamRingMesh.rotation.z = -this.elapsed * 4.0;
        }
      }

      // Dynamic Muzzle Flash PointLight illuminating nearby brushed steel deck!
      if (this.muzzleLight) {
        if (p.muzzleFlash > 0) {
          const lx = p.x + Math.cos(p.angle) * 1.45;
          const lz = p.z + Math.sin(p.angle) * 1.45;
          this.muzzleLight.position.set(lx, 1.35, lz);
          this.muzzleLight.color.setHex(p.overchargeTimer > 0 ? 0x00f5ff : 0xffcc66);
          this.muzzleLight.intensity = p.overchargeTimer > 0 ? 3.8 : 2.8;
        } else {
          this.muzzleLight.intensity = 0;
        }
      }

      // Firing
      const firing = this.fireTouchIds.size > 0 || this.mouseFiring;
      if (firing) {
        if (p.gunJamTimer > 0) {
          if (this.jamClickCooldown <= 0) {
            this.jamClickCooldown = 0.28;
            if (window.Sound) window.Sound.playGunJammedClick();
          }
        } else if (p.fireCooldown <= 0) {
          this._fireBullet();
        }
      }

      // Boss update OR Regular Wave 1-4 spawning
      if (this.boss) {
        this._updateBoss(dt);
      } else if (this.wavePauseTimer <= 0 && this.waveSpawned < this.waveQuota) {
        this.spawnTimer -= dt;
        const maxOnField = Math.min(22, 6 + this.wave * 2 + Math.floor(this.currentLevel * 0.8));
        if (this.spawnTimer <= 0 && this.enemies.length < maxOnField) {
          this._spawnArenaEnemy();
          this.waveSpawned++;
          this.spawnTimer = Math.max(0.32, 1.28 - (this.currentLevel - 1) * 0.06 - (this.wave - 1) * 0.08);
        }
      }

      if (this.wavePauseTimer <= 0 && !this.boss) {
        this.hijackSpawnTimer -= dt;
        if (this.hijackSpawnTimer <= 0) {
          this._spawnHijackerLeaper();
          this.hijackSpawnTimer = Math.max(3.2, this.levelConfig.hijackInterval - (this.wave - 1) * 0.35);
        }
      }

      // Update 3D Bullets
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        b.life -= dt;

        if (b.mesh) b.mesh.position.set(b.x, 1.05, b.z);

        if (
          b.life <= 0 ||
          b.x < -ARENA_HALF_W ||
          b.x > ARENA_HALF_W ||
          b.z < ARENA_MIN_Z ||
          b.z > ARENA_MAX_Z ||
          this._pointHitsPillar(b.x, b.z)
        ) {
          this._spawnBurst(b.x, 1.05, b.z, 0xffaa33, 4, 6.5);
          if (b.mesh && this.dynamicGroup) this.dynamicGroup.remove(b.mesh);
          this.bullets.splice(i, 1);
          continue;
        }

        if (this.boss) {
          const bossRef = this.boss;
          const wasShielded = !!bossRef.shieldActive;
          const bossHitR = wasShielded ? bossRef.radius + 0.75 : bossRef.radius;
          if (Math.hypot(bossRef.x - b.x, bossRef.z - b.z) <= bossHitR + b.radius) {
            this._spawnBurst(b.x, 1.3, b.z, wasShielded ? this.levelConfig.hexPrimary : 0xffaa22, 5, 8);
            if (window.Sound) window.Sound.playHit();
            if (b.mesh && this.dynamicGroup) this.dynamicGroup.remove(b.mesh);
            this.bullets.splice(i, 1);
            this.damageBoss(b.damage, false);
            continue;
          }
        }

        let hit = false;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (!e) continue;
          if (Math.hypot(e.x - b.x, e.z - b.z) <= e.radius + b.radius) {
            e.hp -= b.damage;
            e.flash = 0.1;
            this._spawnBurst(b.x, 1.05, b.z, 0xffbb44, 4, 7);
            if (window.Sound) window.Sound.playHit();
            if (e.hp <= 0) this._killEnemy(j, false);
            hit = true;
            break;
          }
        }
        if (hit) {
          if (b.mesh && this.dynamicGroup) this.dynamicGroup.remove(b.mesh);
          this.bullets.splice(i, 1);
        }
      }

      // Update Boss Projectiles
      for (let i = this.bossProjectiles.length - 1; i >= 0; i--) {
        const bp = this.bossProjectiles[i];
        bp.x += bp.vx * dt;
        bp.z += bp.vz * dt;
        bp.life -= dt;
        if (bp.mesh) bp.mesh.position.set(bp.x, 1.25, bp.z);

        if (
          bp.life <= 0 ||
          bp.x < -ARENA_HALF_W ||
          bp.x > ARENA_HALF_W ||
          bp.z < ARENA_MIN_Z ||
          bp.z > ARENA_MAX_Z ||
          this._pointHitsPillar(bp.x, bp.z)
        ) {
          this._spawnBurst(bp.x, 1.1, bp.z, bp.colorHex, 4, 5.5);
          if (bp.mesh && this.dynamicGroup) this.dynamicGroup.remove(bp.mesh);
          this.bossProjectiles.splice(i, 1);
          continue;
        }

        if (Math.hypot(p.x - bp.x, p.z - bp.z) <= p.radius + bp.radius) {
          this.damagePlayer(bp.damage, false);
          this._spawnBurst(bp.x, 1.1, bp.z, bp.colorHex, 6, 7);
          if (bp.mesh && this.dynamicGroup) this.dynamicGroup.remove(bp.mesh);
          this.bossProjectiles.splice(i, 1);
        }
      }

      // Update Armored 3D Combat Drones
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (!e) { this.enemies.splice(i, 1); continue; }
        if (e.flash > 0) e.flash -= dt;

        if (e.hijackType) {
          const distToP = Math.hypot(p.x - e.x, p.z - e.z);
          if (!e.chargingJump) {
            const ang = Math.atan2(p.z - e.z, p.x - e.x);
            this._moveEntityWithCollisions(e, Math.cos(ang) * e.speed * dt, Math.sin(ang) * e.speed * dt);
            e.angle = ang;
            const sc = this._worldToScreen(e.x, 1.0, e.z);
            const onScreen = sc.x > 60 && sc.x < this.viewW - 60 && sc.y > 90 && sc.y < this.viewH - 60;
            if (onScreen && distToP < 13.5) {
              e.chargingJump = true;
              e.jumpCharge = 0.85;
            }
          } else {
            e.jumpCharge -= dt;
            if (e.jumpCharge <= 0) {
              const type = e.hijackType;
              const ex = e.x;
              const ez = e.z;
              if (e.view && e.view.mesh && this.dynamicGroup) this._disposeObject3D(e.view.mesh);
              this.enemies.splice(i, 1);
              this._spawnLensLeaper3D(type, ex, ez);
              continue;
            }
          }

          if (e.view) {
            e.view.mesh.position.set(e.x, 0, e.z);
            e.view.body.position.y = e.chargingJump ? 1.05 + (1 - e.jumpCharge) * 0.8 : 1.0 + Math.sin(this.elapsed * 8 + e.x) * 0.14;
            e.view.body.rotation.y = -e.angle;
            if (e.view.spinPart) e.view.spinPart.rotation.z = this.elapsed * 6.5;
            e.view.armorMat.emissive.setHex(e.flash > 0 ? 0xffffff : 0x090b12);
            e.view.armorMat.emissiveIntensity = e.flash > 0 ? 1.6 : 0.35;
            if (e.view.telegraphRing) {
              const s = e.chargingJump ? 1.0 + (1 - e.jumpCharge) * 1.4 : 1.0;
              e.view.telegraphRing.scale.set(s, s, 1);
            }
          }
          continue;
        }

        let dx = p.x - e.x;
        let dz = p.z - e.z;
        const dist = Math.hypot(dx, dz) || 1;
        dx /= dist;
        dz /= dist;

        for (let k = 0; k < this.enemies.length; k++) {
          if (k === i) continue;
          const o = this.enemies[k];
          if (!o) continue;
          const sdx = e.x - o.x;
          const sdz = e.z - o.z;
          const sd = Math.hypot(sdx, sdz);
          const minSep = e.radius + o.radius + 0.35;
          if (sd > 0 && sd < minSep) {
            dx += (sdx / sd) * 0.65;
            dz += (sdz / sd) * 0.65;
          }
        }

        const nLen = Math.hypot(dx, dz) || 1;
        this._moveEntityWithCollisions(e, (dx / nLen) * e.speed * dt, (dz / nLen) * e.speed * dt);
        e.angle = Math.atan2(p.z - e.z, p.x - e.x);

        if (dist < e.radius + p.radius) {
          this.damagePlayer(e.damage, false);
          e.x = Math.max(-ARENA_HALF_W + e.radius, Math.min(ARENA_HALF_W - e.radius, e.x - (dx / nLen) * 0.9));
          e.z = Math.max(ARENA_MIN_Z + e.radius, Math.min(ARENA_MAX_Z - e.radius, e.z - (dz / nLen) * 0.9));
        }

        if (e.view) {
          e.view.mesh.position.set(e.x, 0, e.z);
          e.view.body.position.y = (e.isHeavy ? 0.85 : 1.05) + Math.sin(this.elapsed * 6.5 + e.x) * 0.13;
          e.view.body.rotation.y = -e.angle; // Target lens always faces player!
          if (e.view.spinPart) {
            e.view.spinPart.rotation.y = this.elapsed * (e.isHeavy ? 2.4 : 6.2);
          }
          // Crisp white armored hit-flash on impact
          e.view.armorMat.emissive.setHex(e.flash > 0 ? 0xffffff : 0x090b12);
          e.view.armorMat.emissiveIntensity = e.flash > 0 ? 1.8 : 0.35;
        }
      }

      this._updateLensLeapers3D(dt);
      this._updateHudSlams3D(dt);
      if (this.hijack) this.hijack.update(dt);

      this._updateEffectsAndCamera(dt);
      this._updateBossDomBar();
      this._syncHud();
    }

    _updateLensLeapers3D(dt) {
      if (!this.hasThree || !this.camera) return;
      const effectiveWaveForMimic = this.currentLevel >= 4 ? 4 : this.wave;

      for (let i = this.lensLeapers.length - 1; i >= 0; i--) {
        const ll = this.lensLeapers[i];
        ll.progress += dt / ll.duration;
        const t = Math.min(1, ll.progress);
        const ease = t * t;

        this._ndc.set(ll.ndcX, ll.ndcY);
        this.raycaster.setFromCamera(this._ndc, this.camera);
        const lensTarget = this._tmpVec.copy(this.raycaster.ray.origin).addScaledVector(this.raycaster.ray.direction, 3.2);

        ll.mesh.position.lerpVectors(ll.startPos, lensTarget, ease);
        ll.mesh.position.y += Math.sin(t * Math.PI) * 2.2;
        ll.mesh.rotation.x += dt * 11;
        ll.mesh.rotation.y += dt * 9;
        const s = 0.8 + ease * 1.15;
        ll.mesh.scale.set(s, s, s);

        if (t >= 1) {
          const impactScreen = this._worldToScreen(lensTarget.x, lensTarget.y, lensTarget.z);
          if (ll.mesh && this.dynamicGroup) this._disposeObject3D(ll.mesh);
          this.lensLeapers.splice(i, 1);

          this.addShake(1.15);
          if (this.hijack) {
            this.hijack.launchFromArena(ll.type, impactScreen.x, impactScreen.y, effectiveWaveForMimic);
          }
        }
      }
    }

    _updateHudSlams3D(dt) {
      for (let i = this.hudSlams.length - 1; i >= 0; i--) {
        const sl = this.hudSlams[i];
        sl.ring1.rotation.z += dt * 8;
        sl.ring2.rotation.x += dt * 7;

        if (!sl.impacted) {
          sl.y -= dt * 76;
          if (sl.y <= 0.65) {
            sl.y = 0.65;
            sl.impacted = true;
            this._onHudSlamImpact(sl.x, sl.z);
          }
          sl.mesh.position.y = sl.y;
        } else {
          sl.fade -= dt;
          const k = Math.max(0, sl.fade / 0.35);
          sl.mesh.scale.set(1 + (1 - k) * 2.4, k, 1 + (1 - k) * 2.4);
          sl.beamMat.opacity = 0.28 * k;
          if (sl.fade <= 0) {
            if (sl.mesh && this.dynamicGroup) this._disposeObject3D(sl.mesh);
            this.hudSlams.splice(i, 1);
          }
        }
      }
    }

    _onHudSlamImpact(wx, wz) {
      if (window.Sound) window.Sound.playHudSlam();
      this.addShake(1.7);
      this._flashExplosionLight(wx, wz, 0x00f5ff, 6.2, 0.45);

      const radius = 8.5;
      const slamDmg = 95 + (this.currentLevel - 1) * 12;

      this._spawnScorch3D(wx, wz, 1.75);
      this._spawnShockwave3D(wx, wz, radius, 0x00f5ff);
      this._spawnShockwave3D(wx, wz, radius * 0.65, 0xffaa33);
      this._spawnBurst(wx, 0.8, wz, 0x00f5ff, 18, 15);
      this._spawnMetallicDebris(wx, 0.9, wz, 8, 12);

      if (this.boss && Math.hypot(this.boss.x - wx, this.boss.z - wz) <= radius + this.boss.radius) {
        this.damageBoss(slamDmg, false);
      }

      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (!e) continue;
        const d = Math.hypot(e.x - wx, e.z - wz);
        if (d <= radius + e.radius) {
          e.hp -= slamDmg;
          e.flash = 0.2;
          const ang = Math.atan2(e.z - wz, e.x - wx);
          e.x = Math.max(-ARENA_HALF_W + e.radius, Math.min(ARENA_HALF_W - e.radius, e.x + Math.cos(ang) * 2.2));
          e.z = Math.max(ARENA_MIN_Z + e.radius, Math.min(ARENA_MAX_Z - e.radius, e.z + Math.sin(ang) * 2.2));
          if (e.hp <= 0) this._killEnemy(j, true);
        }
      }
    }

    _updateEffectsAndCamera(dt) {
      // Decay pre-allocated transient explosion PointLights
      for (const bl of this.blastLights) {
        if (bl.life > 0) {
          bl.life = Math.max(0, bl.life - dt);
          bl.light.intensity = bl.peakIntensity * (bl.life / bl.maxLife);
        }
      }

      // Update 3D Sparks, Bouncing Metallic Debris & Rising Smoke Puffs
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.z += pt.vz * dt;
        pt.life -= dt;

        if (pt.kind === 'smoke') {
          pt.vx *= Math.pow(0.4, dt);
          pt.vz *= Math.pow(0.4, dt);
          const grow = 1 + (1 - Math.max(0, pt.life / pt.maxLife)) * 1.7;
          if (pt.mesh) {
            pt.mesh.position.set(pt.x, pt.y, pt.z);
            pt.mesh.scale.set(grow, grow, grow);
          }
        } else {
          pt.vy -= (pt.kind === 'debris' ? 28 : 22) * dt;
          if (pt.y < 0.14) {
            pt.y = 0.14;
            pt.vy = Math.abs(pt.vy) * (pt.kind === 'debris' ? 0.48 : 0.32);
            pt.vx *= 0.78;
            pt.vz *= 0.78;
          }
          if (pt.kind === 'debris' && pt.mesh) {
            pt.mesh.rotation.x += pt.rx * dt;
            pt.mesh.rotation.y += pt.ry * dt;
          }
          if (pt.mesh) {
            pt.mesh.position.set(pt.x, pt.y, pt.z);
            const sc = pt.kind === 'debris'
              ? Math.min(1, (pt.life / pt.maxLife) * 2.2)
              : Math.max(0.05, pt.life / pt.maxLife);
            pt.mesh.scale.set(sc, sc, sc);
          }
        }

        if (pt.life <= 0) {
          if (pt.mesh && this.dynamicGroup) this.dynamicGroup.remove(pt.mesh);
          this.particles.splice(i, 1);
        }
      }

      // Fade out temporary scorch marks on steel deck
      for (let i = this.scorchMarks.length - 1; i >= 0; i--) {
        const sm = this.scorchMarks[i];
        sm.life -= dt;
        if (sm.life < 2.2 && sm.mat) {
          sm.mat.opacity = Math.max(0, (sm.life / 2.2) * 0.75);
        }
        if (sm.life <= 0) {
          if (sm.mesh && this.dynamicGroup) this._disposeObject3D(sm.mesh);
          this.scorchMarks.splice(i, 1);
        }
      }

      // 3D Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10) + 4.5 * dt;
        sw.alpha -= dt * 2.3;
        if (sw.mesh) {
          sw.mesh.scale.set(sw.r, sw.r, 1);
          sw.mat.opacity = Math.max(0, sw.alpha);
        }
        if (sw.alpha <= 0) {
          if (sw.mesh && this.dynamicGroup) this._disposeObject3D(sw.mesh);
          this.shockwaves.splice(i, 1);
        }
      }

      // 3D Dash Afterimages
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const af = this.afterimages[i];
        af.alpha -= dt * 3.4;
        if (af.mat) af.mat.opacity = Math.max(0, af.alpha * 0.55);
        if (af.alpha <= 0) {
          if (af.mesh && this.dynamicGroup) this._disposeObject3D(af.mesh);
          this.afterimages.splice(i, 1);
        }
      }

      // 45-deg Camera Follow + Weight Tilt + Boss 3D Camera Hijack
      if (this.hasThree && this.camera && this.player) {
        const p = this.player;
        const camEase = Math.min(1, dt * 6.5);
        const targetX = Math.max(-10.5, Math.min(10.5, p.x * 0.72));
        const targetZ = Math.max(-3.6, Math.min(5.2, p.z * 0.65 + 0.5));
        this.cam.x += (targetX - this.cam.x) * camEase;
        this.cam.z += (targetZ - this.cam.z) * camEase;

        let weightSum = 0;
        if (this.hijack && this.hijack.activeHijackers) {
          for (const h of this.hijack.activeHijackers) {
            if (!h || h.state !== 'attached') continue;
            const normX = (h.x / Math.max(1, this.viewW) - 0.5) * 2;
            weightSum += normX;
          }
        }
        const targetTilt = Math.max(-0.085, Math.min(0.085, -weightSum * 0.052));
        this.cam.weightTilt += (targetTilt - this.cam.weightTilt) * Math.min(1, dt * 6.0);

        const targetScramble = this.hudScrambleTimer > 0 ? 1 : 0;
        this.cam.scrambleBlend += (targetScramble - this.cam.scrambleBlend) * Math.min(1, dt * 4.6);

        const sb = this.cam.scrambleBlend;
        const orbitX = sb > 0.005 ? Math.sin(this.elapsed * 1.65) * 5.2 * sb : 0;
        const orbitZ = sb > 0.005 ? Math.cos(this.elapsed * 1.35) * 1.6 * sb : 0;
        const dutchRoll = sb > 0.005 ? Math.sin(this.elapsed * 2.15) * 0.135 * sb : 0;
        const zoomScale = 1 - 0.15 * sb;

        const desiredFov = 48 - 6.5 * sb;
        if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
          this.camera.fov = desiredFov;
          this.camera.updateProjectionMatrix();
        }

        const shakeX = (Math.random() - 0.5) * this.cam.shake * 0.75;
        const shakeY = (Math.random() - 0.5) * this.cam.shake * 0.6;

        const baseDist = 17.4 * zoomScale;
        this.camera.position.set(
          this.cam.x + orbitX + shakeX,
          baseDist + shakeY,
          this.cam.z + baseDist + orbitZ
        );
        this.camera.lookAt(this.cam.x, 0.2, this.cam.z);
        this.camera.rotation.z += this.cam.weightTilt + dutchRoll;
      }

      this.cam.shake = Math.max(0, this.cam.shake - dt * 4.2);

      // Update Projected DOM Floating Texts (Clamped safely below Boss HP Bar!)
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.wy += 2.2 * dt;
        ft.life -= dt;
        if (ft.life <= 0) {
          if (ft.el && ft.el.parentNode) ft.el.parentNode.removeChild(ft.el);
          this.floatingTexts.splice(i, 1);
          continue;
        }
        const sc = this._worldToScreen(ft.wx, ft.wy, ft.wz);
        const clampedX = Math.max(90, Math.min(this.viewW - 90, sc.x));
        const safeTopY = this.boss ? Math.max(122, this._bossBarBottom + 18) : 96;
        const clampedY = Math.max(safeTopY, Math.min(this.viewH - 42, sc.y));
        ft.el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        ft.el.style.opacity = String(Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.25)));
      }
    }

    _fireBullet() {
      const p = this.player;
      if (!p) return;
      const overcharged = p.overchargeTimer > 0;
      p.fireCooldown = overcharged ? 0.085 : 0.155;
      p.muzzleFlash = 0.055;

      const mx = p.x + Math.cos(p.angle) * 1.4;
      const mz = p.z + Math.sin(p.angle) * 1.4;

      const spawnOne = (ang, speed, radius, damage, colorHex) => {
        let mesh = null;
        if (this.hasThree) {
          mesh = new window.THREE.Mesh(this.geo.bullet, this._getBasicMat(colorHex));
          mesh.position.set(mx, 1.05, mz);
          mesh.rotation.y = -ang;
          if (overcharged) mesh.scale.set(1.25, 1.35, 1.35);
          this.dynamicGroup.add(mesh);
        }
        this.bullets.push({
          x: mx, z: mz,
          vx: Math.cos(ang) * speed,
          vz: Math.sin(ang) * speed,
          radius, damage, colorHex, life: 0.95, mesh,
        });
      };

      if (overcharged) {
        const dmg = 34 + Math.floor((this.currentLevel - 1) * 2.2);
        spawnOne(p.angle - 0.075, 39, 0.34, dmg, 0x00f5ff);
        spawnOne(p.angle + 0.075, 39, 0.34, dmg, 0x00f5ff);
      } else {
        const ang = p.angle + (Math.random() - 0.5) * 0.08;
        const dmg = 24 + Math.floor((this.currentLevel - 1) * 1.6);
        spawnOne(ang, 31, 0.25, dmg, 0xffcf33);
      }

      this._spawnBurst(mx, 1.05, mz, overcharged ? 0x00f5ff : 0xffd966, 2, 5.5);
      if (window.Sound) window.Sound.playShoot(overcharged);
      this.addShake(overcharged ? 0.14 : 0.07);
    }

    _spawnArenaEnemy() {
      const cfg = this.levelConfig;
      const pos = this._randomEdgeSpawn();
      const heavyChance = Math.min(0.42, 0.08 + this.wave * 0.04 + (this.currentLevel - 1) * 0.025);
      const isHeavy = Math.random() < heavyChance;
      const isFast = !isHeavy && (this.wave >= 2 || this.currentLevel >= 2) && Math.random() < Math.min(0.45, 0.24 + (this.currentLevel - 1) * 0.025);

      const baseHp = isHeavy ? 88 + this.wave * 12 : isFast ? 28 + this.wave * 4 : 40 + this.wave * 6;
      const scaledHp = Math.round(baseHp * cfg.enemyHpMult);
      const baseSpeed = isHeavy ? 3.2 + this.wave * 0.14 : isFast ? 6.8 + this.wave * 0.18 : 4.9 + this.wave * 0.16;
      const scaledSpeed = baseSpeed * cfg.enemySpeedMult;

      const kind = isHeavy ? 'heavy' : isFast ? 'fast' : 'drone';
      const colorHex = isHeavy ? 0xc366ff : isFast ? cfg.hexPrimary : 0xff2e63;
      const view = this.hasThree ? this._createEnemyMesh3D(kind, colorHex) : null;
      if (view) view.mesh.position.set(pos.x, 0, pos.z);

      this.enemies.push({
        x: pos.x, z: pos.z,
        radius: isHeavy ? 1.02 : isFast ? 0.56 : 0.68,
        hp: scaledHp, maxHp: scaledHp,
        speed: scaledSpeed,
        damage: (isHeavy ? 16 : 9) + Math.floor(this.currentLevel * 0.7),
        colorHex,
        scoreVal: (isHeavy ? 45 : isFast ? 30 : 20) + (this.currentLevel - 1) * 5,
        isHeavy, isFast,
        angle: 0, flash: 0,
        hijackType: null, chargingJump: false, jumpCharge: 0,
        view,
      });
    }

    _spawnHijackerLeaper() {
      if (!this.hijack) return;
      const pool = ['thief', 'leech'];
      if (this.currentLevel >= 2 || this.wave >= 2 || (this.wave === 1 && this.waveKilled >= 5)) pool.push('jammer');
      if (this.currentLevel >= 3 || this.wave >= 3) pool.push('mimic');

      const candidates = pool.filter((t) => !this._isHijackerBusy(t));
      if (candidates.length === 0) return;

      let chosen = candidates[Math.floor(Math.random() * candidates.length)];
      if (this.currentLevel === 1 && this.wave === 2 && candidates.includes('jammer') && Math.random() < 0.65) chosen = 'jammer';
      if (this.currentLevel === 1 && (this.wave === 3 || this.wave === 4) && candidates.includes('mimic') && Math.random() < 0.65) chosen = 'mimic';

      const col = HIJACK_COLORS[chosen] || HIJACK_COLORS.thief;
      const pos = this._randomEdgeSpawn();
      const leaperHp = Math.round(52 * this.levelConfig.enemyHpMult);
      const view = this.hasThree ? this._createEnemyMesh3D('hijacker', col.hex) : null;
      if (view) view.mesh.position.set(pos.x, 0, pos.z);

      this.enemies.push({
        x: pos.x, z: pos.z,
        radius: 0.72,
        hp: leaperHp, maxHp: leaperHp,
        speed: 6.6 * this.levelConfig.enemySpeedMult,
        damage: 8,
        colorHex: col.hex,
        scoreVal: 65 + (this.currentLevel - 1) * 10,
        isHeavy: false, isFast: false,
        angle: 0, flash: 0,
        hijackType: chosen, chargingJump: false, jumpCharge: 0,
        view,
      });
    }

    _randomEdgeSpawn() {
      const p = this.player || { x: 0, z: 0 };
      for (let tries = 0; tries < 10; tries++) {
        const side = Math.floor(Math.random() * 4);
        let x, z;
        if (side === 0) {
          x = -ARENA_HALF_W + 1.8 + Math.random() * (ARENA_W - 3.6);
          z = ARENA_MIN_Z + 1.5;
        } else if (side === 1) {
          x = ARENA_HALF_W - 1.5;
          z = ARENA_MIN_Z + 1.5 + Math.random() * (ARENA_D - 3.0);
        } else if (side === 2) {
          x = -ARENA_HALF_W + 1.8 + Math.random() * (ARENA_W - 3.6);
          z = ARENA_MAX_Z - 1.5;
        } else {
          x = -ARENA_HALF_W + 1.5;
          z = ARENA_MIN_Z + 1.5 + Math.random() * (ARENA_D - 3.0);
        }
        if (Math.hypot(x - p.x, z - p.z) > 10.5) return { x, z };
      }
      return { x: -ARENA_HALF_W + 2.2, z: ARENA_MIN_Z + 2.2 };
    }

    _killEnemy(index, fromGrenade) {
      const e = this.enemies[index];
      if (!e) return;
      const wasRegular = !e.hijackType;
      if (e.view && e.view.mesh && this.dynamicGroup) {
        this._disposeObject3D(e.view.mesh);
      }
      this.enemies.splice(index, 1);

      this.kills++;
      if (wasRegular && !this.boss) this.waveKilled++;

      this.score += e.scoreVal * this.combo;
      this.comboTimer = Math.max(this.comboTimer, 3.4);
      this.addGunCharge(e.isHeavy ? 14 : 7);

      // Battle destruction FX: temporary scorch mark + fiery sparks + bouncing 3D metallic debris + blast flash!
      this._spawnScorch3D(e.x, e.z, e.isHeavy ? 1.15 : 0.78);
      this._spawnBurst(e.x, 1.0, e.z, 0xffaa22, e.isHeavy ? 11 : 7, 10.5);
      this._spawnMetallicDebris(e.x, 1.0, e.z, e.isHeavy ? 6 : 4, 9.5);
      if (e.isHeavy) {
        this._flashExplosionLight(e.x, e.z, 0xff9933, 3.6, 0.28);
      }
      if (!fromGrenade && window.Sound) window.Sound.playEnemyDeath();
    }

    _moveEntityWithCollisions(ent, dx, dz) {
      ent.x = Math.max(-ARENA_HALF_W + ent.radius, Math.min(ARENA_HALF_W - ent.radius, ent.x + dx));
      for (const pil of PILLARS) {
        if (this._circleRectOverlap(ent.x, ent.z, ent.radius, pil)) {
          ent.x -= dx;
          break;
        }
      }

      ent.z = Math.max(ARENA_MIN_Z + ent.radius, Math.min(ARENA_MAX_Z - ent.radius, ent.z + dz));
      for (const pil of PILLARS) {
        if (this._circleRectOverlap(ent.x, ent.z, ent.radius, pil)) {
          ent.z -= dz;
          break;
        }
      }
    }

    _circleRectOverlap(cx, cz, cr, pil) {
      const closestX = Math.max(pil.minX, Math.min(cx, pil.maxX));
      const closestZ = Math.max(pil.minZ, Math.min(cz, pil.maxZ));
      const dx = cx - closestX;
      const dz = cz - closestZ;
      return dx * dx + dz * dz < cr * cr;
    }

    _pointHitsPillar(px, pz) {
      for (const pil of PILLARS) {
        if (px >= pil.minX && px <= pil.maxX && pz >= pil.minZ && pz <= pil.maxZ) return true;
      }
      return false;
    }

    _spawnBurst(x, y, z, colorHex, count, speed) {
      if (!this.hasThree) return;
      const THREE = window.THREE;
      const cap = Math.max(0, 92 - this.particles.length);
      const n = Math.min(count, cap);
      if (n <= 0) return;

      const mat = this._getBasicMat(colorHex);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.28 + Math.random() * 0.85);
        const mesh = new THREE.Mesh(this.geo.spark, mat);
        mesh.position.set(x, y, z);
        mesh.rotation.y = -ang;
        this.dynamicGroup.add(mesh);

        this.particles.push({
          kind: 'spark',
          x, y, z,
          vx: Math.cos(ang) * spd,
          vy: 2.5 + Math.random() * 6.5,
          vz: Math.sin(ang) * spd,
          life: 0.24 + Math.random() * 0.26,
          maxLife: 0.5,
          mesh,
        });
      }
    }

    _spawnMetallicDebris(x, y, z, count, speed) {
      if (!this.hasThree) return;
      const THREE = window.THREE;
      const cap = Math.max(0, 92 - this.particles.length);
      const n = Math.min(count, cap);
      if (n <= 0) return;

      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.35 + Math.random() * 0.75);
        const mesh = new THREE.Mesh(this.geo.debris, this.sharedMat.debrisMetal);
        mesh.position.set(x, y, z);
        this.dynamicGroup.add(mesh);

        this.particles.push({
          kind: 'debris',
          x, y, z,
          vx: Math.cos(ang) * spd,
          vy: 4.5 + Math.random() * 6.0,
          vz: Math.sin(ang) * spd,
          rx: (Math.random() - 0.5) * 14,
          ry: (Math.random() - 0.5) * 14,
          life: 0.75 + Math.random() * 0.45,
          maxLife: 1.2,
          mesh,
        });
      }
    }

    _spawnSmokePuff(x, y, z, count = 1) {
      if (!this.hasThree) return;
      const THREE = window.THREE;
      const cap = Math.max(0, 92 - this.particles.length);
      const n = Math.min(count, cap);
      if (n <= 0) return;

      for (let i = 0; i < n; i++) {
        const mesh = new THREE.Mesh(this.geo.smoke, this.sharedMat.smokeDark);
        mesh.position.set(x + (Math.random() - 0.5) * 0.8, y, z + (Math.random() - 0.5) * 0.8);
        this.dynamicGroup.add(mesh);

        this.particles.push({
          kind: 'smoke',
          x: mesh.position.x,
          y,
          z: mesh.position.z,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 2.2 + Math.random() * 1.4,
          vz: (Math.random() - 0.5) * 1.4,
          life: 0.65 + Math.random() * 0.35,
          maxLife: 1.0,
          mesh,
        });
      }
    }

    _spawnShockwave3D(wx, wz, maxR, colorHex) {
      if (!this.hasThree) return;
      const THREE = window.THREE;
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.geo.shockRing, mat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.position.set(wx, 0.14, wz);
      mesh.scale.set(0.6, 0.6, 1);
      this.dynamicGroup.add(mesh);
      this.shockwaves.push({ r: 0.6, maxR, alpha: 0.95, mesh, mat });
    }

    _spawnScorch3D(wx, wz, scale = 1.0) {
      if (!this.hasThree) return;
      const THREE = window.THREE;
      const mat = new THREE.MeshBasicMaterial({
        map: this.scorchTex,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.geo.scorch, mat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.rotation.z = Math.random() * Math.PI * 2;
      mesh.position.set(wx, 0.035, wz);
      mesh.scale.set(scale, scale, 1);
      this.dynamicGroup.add(mesh);
      this.scorchMarks.push({ mesh, mat, life: 7.5 });
      if (this.scorchMarks.length > 14) {
        const old = this.scorchMarks.shift();
        if (old && old.mesh && this.dynamicGroup) this._disposeObject3D(old.mesh);
      }
    }

    _spawnAfterimage3D(x, z, angle) {
      if (!this.hasThree) return;
      const THREE = window.THREE;
      const mat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.45, depthWrite: false });
      const mesh = new THREE.Mesh(this.geo.afterimage, mat);
      mesh.position.set(x, 0.85, z);
      mesh.rotation.y = -angle;
      this.dynamicGroup.add(mesh);
      this.afterimages.push({ alpha: 0.85, mesh, mat });
    }

    _addFloatingText(wx, wy, wz, text, color, size = 14) {
      if (!this.floatLayerEl) return;
      const el = document.createElement('div');
      el.textContent = text;
      el.style.cssText = [
        'position:absolute',
        'left:0',
        'top:0',
        `font-size:${size}px`,
        'font-weight:900',
        'font-style:italic',
        'letter-spacing:1px',
        'white-space:nowrap',
        `color:${color}`,
        `text-shadow:0 0 10px ${color},0 2px 6px rgba(0,0,0,0.9)`,
        'will-change:transform,opacity',
        'pointer-events:none',
      ].join(';');
      this.floatLayerEl.appendChild(el);
      this.floatingTexts.push({ wx, wy, wz, el, life: 1.05, maxLife: 1.05 });
    }

    _syncHud() {
      const p = this.player;
      if (!p) return;

      const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
      if (this.hpFill) this.hpFill.style.width = `${hpPct.toFixed(1)}%`;
      if (this.hpValue) this.hpValue.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

      if (p.overchargeTimer > 0) {
        const ocPct = (p.overchargeTimer / p.overchargeMax) * 100;
        if (this.chargeFill) this.chargeFill.style.width = `${ocPct.toFixed(1)}%`;
        if (this.chargePct) this.chargePct.classList.add('hidden');
        if (this.overchargeBadge) this.overchargeBadge.classList.remove('hidden');
        if (this.fireBtn) this.fireBtn.classList.add('overcharged');
      } else {
        if (this.chargeFill) this.chargeFill.style.width = `${p.gunCharge.toFixed(1)}%`;
        if (this.chargePct) {
          this.chargePct.textContent = `${Math.floor(p.gunCharge)}%`;
          this.chargePct.classList.remove('hidden');
        }
        if (this.overchargeBadge) this.overchargeBadge.classList.add('hidden');
        if (this.fireBtn) this.fireBtn.classList.remove('overcharged');
      }

      if (p.gunJamTimer > 0) {
        if (this.fireBtn) this.fireBtn.classList.add('gun-jammed');
        if (this.gunJamOverlay) this.gunJamOverlay.classList.remove('hidden');
        if (this.gunJamTimerEl) this.gunJamTimerEl.textContent = `${p.gunJamTimer.toFixed(1)}s`;
      } else {
        if (this.fireBtn) this.fireBtn.classList.remove('gun-jammed');
        if (this.gunJamOverlay) this.gunJamOverlay.classList.add('hidden');
      }

      const remaining = Math.max(0, this.waveQuota - this.waveKilled);
      if (this.scoreValue) this.scoreValue.textContent = String(this.score);
      if (this.waveValue) this.waveValue.textContent = String(this.wave);
      if (this.hudLevelValue) this.hudLevelValue.textContent = `LVL ${this.currentLevel}`;
      if (this.waveLeftValue) this.waveLeftValue.textContent = this.boss ? 'BOSS' : String(remaining);
      if (this.comboValue) this.comboValue.textContent = `x${this.combo}`;

      const cdRatio = p.dashCooldown / p.dashMaxCooldown;
      if (cdRatio > 0) {
        if (this.dashBtn) this.dashBtn.classList.add('cooldown');
        if (this.dashCooldownFill) this.dashCooldownFill.style.height = `${((1 - cdRatio) * 100).toFixed(0)}%`;
      } else {
        if (this.dashBtn) this.dashBtn.classList.remove('cooldown');
        if (this.dashCooldownFill) this.dashCooldownFill.style.height = '0%';
      }
    }

    _render3D() {
      if (!this.hasThree || !this.renderer || !this.scene || !this.camera) return;
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.Game = new ArenaGame();
  });
})();

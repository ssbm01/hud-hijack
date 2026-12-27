/* ==========================================================
   HUD HIJACK - 2.5D Cyber Arena Engine & Multi-Touch Core
   Level 1-10 Campaign Progression, Stepped Roadmap Sync,
   Per-Level Neon Circuit Themes & Scaling Boss Fights
   Delta-Time 60-120 FPS Loop (Version 5 - Pure ASCII)
   ========================================================== */

(function () {
  const WORLD_W = 1480;
  const WORLD_H = 920;
  const WALL_PAD = 46;
  const TOP_WALL = 85; // 85px below top of screen (directly under Score/Wave HUD bar)
  const MAX_LEVELS = 10;
  const WAVES_PER_LEVEL = 5;

  const STORAGE_KEY_SCORE = 'hud_hijack_best_score_v1';
  const STORAGE_KEY_WAVE = 'hud_hijack_best_wave_v1';
  const STORAGE_KEY_UNLOCKED = 'hud_hijack_unlocked_level_v1';
  const STORAGE_KEY_STARS = 'hud_hijack_level_stars_v1';

  const PILLARS = [
    { x: 380, y: 290, w: 92, h: 66, depth: 30 },
    { x: 1008, y: 290, w: 92, h: 66, depth: 30 },
    { x: 380, y: 590, w: 92, h: 66, depth: 30 },
    { x: 1008, y: 590, w: 92, h: 66, depth: 30 },
  ];

  // 10 Distinct Neon Arena Themes & Progressive Difficulty Profiles (Level 1 -> Level 10)
  const LEVEL_CONFIGS = [
    {
      level: 1,
      name: 'OUTPOST',
      primary: '#00f5ff',
      secondary: '#3b82f6',
      rgbPrimary: '0, 245, 255',
      rgbSecondary: '59, 130, 246',
      bgCenter: '#13163d',
      bgMid: '#0c0e2b',
      bgEdge: '#060718',
      pillarTopA: '#1d2763',
      pillarTopB: '#121842',
      baseQuota: 7,
      quotaStep: 2,
      enemyHpMult: 0.9,
      enemySpeedMult: 0.92,
      bossHp: 850,
      bossSpeed: 88,
      scrambleMin: 11.2,
      hijackInterval: 6.4,
    },
    {
      level: 2,
      name: 'GRIDLINE',
      primary: '#ff00aa',
      secondary: '#00f5ff',
      rgbPrimary: '255, 0, 170',
      rgbSecondary: '0, 245, 255',
      bgCenter: '#260f3d',
      bgMid: '#160a2b',
      bgEdge: '#0a0518',
      pillarTopA: '#3b1559',
      pillarTopB: '#1a0e3d',
      baseQuota: 8,
      quotaStep: 3,
      enemyHpMult: 1.0,
      enemySpeedMult: 0.98,
      bossHp: 1050,
      bossSpeed: 96,
      scrambleMin: 10.8,
      hijackInterval: 6.0,
    },
    {
      level: 3,
      name: 'RELAY',
      primary: '#a855f7',
      secondary: '#38bdf8',
      rgbPrimary: '168, 85, 247',
      rgbSecondary: '56, 189, 248',
      bgCenter: '#1f1047',
      bgMid: '#120a30',
      bgEdge: '#08051a',
      pillarTopA: '#311a6e',
      pillarTopB: '#171247',
      baseQuota: 9,
      quotaStep: 3,
      enemyHpMult: 1.12,
      enemySpeedMult: 1.04,
      bossHp: 1250,
      bossSpeed: 104,
      scrambleMin: 10.4,
      hijackInterval: 5.7,
    },
    {
      level: 4,
      name: 'NEXUS',
      primary: '#ffcf33',
      secondary: '#ff7a00',
      rgbPrimary: '255, 207, 51',
      rgbSecondary: '255, 122, 0',
      bgCenter: '#291c12',
      bgMid: '#18110c',
      bgEdge: '#0d0806',
      pillarTopA: '#452c15',
      pillarTopB: '#261714',
      baseQuota: 10,
      quotaStep: 3,
      enemyHpMult: 1.24,
      enemySpeedMult: 1.09,
      bossHp: 1450,
      bossSpeed: 112,
      scrambleMin: 10.0,
      hijackInterval: 5.4,
    },
    {
      level: 5,
      name: 'CITADEL',
      primary: '#ff1e56',
      secondary: '#ff6b00',
      rgbPrimary: '255, 30, 86',
      rgbSecondary: '255, 107, 0',
      bgCenter: '#2e0d22',
      bgMid: '#1a0816',
      bgEdge: '#0d040c',
      pillarTopA: '#4d132e',
      pillarTopB: '#260b1d',
      baseQuota: 11,
      quotaStep: 3,
      enemyHpMult: 1.36,
      enemySpeedMult: 1.14,
      bossHp: 1700,
      bossSpeed: 120,
      scrambleMin: 9.7,
      hijackInterval: 5.1,
    },
    {
      level: 6,
      name: 'VORTEX',
      primary: '#10ff88',
      secondary: '#00f5ff',
      rgbPrimary: '16, 255, 136',
      rgbSecondary: '0, 245, 255',
      bgCenter: '#0d2b26',
      bgMid: '#071a19',
      bgEdge: '#040e10',
      pillarTopA: '#13473d',
      pillarTopB: '#0c2633',
      baseQuota: 12,
      quotaStep: 4,
      enemyHpMult: 1.5,
      enemySpeedMult: 1.19,
      bossHp: 1950,
      bossSpeed: 128,
      scrambleMin: 9.4,
      hijackInterval: 4.8,
    },
    {
      level: 7,
      name: 'PHANTOM',
      primary: '#38bdf8',
      secondary: '#c084fc',
      rgbPrimary: '56, 189, 248',
      rgbSecondary: '192, 132, 252',
      bgCenter: '#10213d',
      bgMid: '#091429',
      bgEdge: '#050a18',
      pillarTopA: '#1a3661',
      pillarTopB: '#1d184a',
      baseQuota: 13,
      quotaStep: 4,
      enemyHpMult: 1.64,
      enemySpeedMult: 1.24,
      bossHp: 2200,
      bossSpeed: 136,
      scrambleMin: 9.1,
      hijackInterval: 4.5,
    },
    {
      level: 8,
      name: 'APEX',
      primary: '#ff7a00',
      secondary: '#ff00aa',
      rgbPrimary: '255, 122, 0',
      rgbSecondary: '255, 0, 170',
      bgCenter: '#2e1522',
      bgMid: '#1a0b17',
      bgEdge: '#0d050c',
      pillarTopA: '#4d2129',
      pillarTopB: '#2b0f2e',
      baseQuota: 14,
      quotaStep: 4,
      enemyHpMult: 1.78,
      enemySpeedMult: 1.29,
      bossHp: 2500,
      bossSpeed: 144,
      scrambleMin: 8.8,
      hijackInterval: 4.3,
    },
    {
      level: 9,
      name: 'ECLIPSE',
      primary: '#a3ff12',
      secondary: '#c026d3',
      rgbPrimary: '163, 255, 18',
      rgbSecondary: '192, 38, 211',
      bgCenter: '#1b2615',
      bgMid: '#12141c',
      bgEdge: '#080712',
      pillarTopA: '#2d3d1d',
      pillarTopB: '#2b1042',
      baseQuota: 15,
      quotaStep: 4,
      enemyHpMult: 1.94,
      enemySpeedMult: 1.34,
      bossHp: 2850,
      bossSpeed: 152,
      scrambleMin: 8.6,
      hijackInterval: 4.1,
    },
    {
      level: 10,
      name: 'OVERLORD',
      primary: '#ff0055',
      secondary: '#ffcf33',
      rgbPrimary: '255, 0, 85',
      rgbSecondary: '255, 207, 51',
      bgCenter: '#330a1c',
      bgMid: '#1c0612',
      bgEdge: '#0e030a',
      pillarTopA: '#54102b',
      pillarTopB: '#331d0c',
      baseQuota: 16,
      quotaStep: 5,
      enemyHpMult: 2.12,
      enemySpeedMult: 1.4,
      bossHp: 3250,
      bossSpeed: 162,
      scrambleMin: 8.4,
      hijackInterval: 3.9,
    },
  ];

  // Main circuit bus geometry (colors adapt to active level theme)
  const CIRCUIT_BUSES = [
    { x1: WALL_PAD + 20, y1: 478, x2: WORLD_W * 0.5 - 125, y2: 478, usePrimary: true, speed: 0.42, phase: 0.0 },
    { x1: WORLD_W - WALL_PAD - 20, y1: 478, x2: WORLD_W * 0.5 + 125, y2: 478, usePrimary: false, speed: 0.42, phase: 0.5 },
    { x1: WORLD_W * 0.5, y1: TOP_WALL + 20, x2: WORLD_W * 0.5, y2: 478 - 125, usePrimary: true, speed: 0.5, phase: 0.25 },
    { x1: WORLD_W * 0.5, y1: WORLD_H - WALL_PAD - 20, x2: WORLD_W * 0.5, y2: 478 + 125, usePrimary: false, speed: 0.5, phase: 0.75 },
    { x1: WALL_PAD + 24, y1: 323, x2: 380, y2: 323, usePrimary: true, speed: 0.55, phase: 0.15 },
    { x1: WORLD_W - WALL_PAD - 24, y1: 323, x2: 1100, y2: 323, usePrimary: false, speed: 0.55, phase: 0.65 },
    { x1: WALL_PAD + 24, y1: 623, x2: 380, y2: 623, usePrimary: false, speed: 0.55, phase: 0.35 },
    { x1: WORLD_W - WALL_PAD - 24, y1: 623, x2: 1100, y2: 623, usePrimary: true, speed: 0.55, phase: 0.85 },
  ];

  class ArenaGame {
    constructor() {
      // Take ownership of roadmap/level buttons so inline HTML fallback stays quiet
      window.__levelLogicBound = true;

      this.canvas = document.getElementById('arenaCanvas');
      this.ctx = this.canvas.getContext('2d', { alpha: false });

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
      this.topRightControls = document.getElementById('topRightControls');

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

      // Active Level & Theme
      this.currentLevel = this.unlockedLevel;
      this.levelConfig = this._getLevelConfig(this.currentLevel);

      // Viewport & Camera
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.cam = { x: WORLD_W * 0.5, y: WORLD_H * 0.5, shake: 0 };

      // Pre-rendered static neon circuit deck cache (rebuilt per level theme)
      this.floorCache = null;
      this._buildFloorCache(this.levelConfig);

      // Game State & Lightweight FPS Meter
      this.state = 'lobby'; // 'lobby' | 'playing' | 'paused' | 'gameover' | 'levelclear'
      this.lastTime = 0;
      this.elapsed = 0;
      this.showFps = false;
      this.fpsFrames = 0;
      this.fpsAccum = 0;

      // Entities
      this.player = null;
      this.bullets = [];
      this.bossProjectiles = [];
      this.enemies = [];
      this.boss = null;
      this.particles = [];
      this.shockwaves = [];
      this.scorchMarks = [];
      this.floatingTexts = [];
      this.afterimages = [];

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

      // Layer 2 Hijack Manager (All 4 Hijackers + Pro Mimic + Scramble)
      this.hijack = new window.HijackManager({
        onDrainHp: (amt) => this.damagePlayer(amt, true),
        onElectricShock: (jamSecs, dmg) => this.applyElectricShock(jamSecs, dmg),
        onGlassHit: () => this.addShake(11),
        onGrenadeImpact: (wx, wy, type) => this.triggerHijackGrenade(wx, wy, type),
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
       OFFSCREEN CACHE: PER-LEVEL NEON CIRCUIT DECK
       ========================================================== */
    _buildFloorCache(cfg) {
      const theme = cfg || this.levelConfig || LEVEL_CONFIGS[0];
      const off = document.createElement('canvas');
      off.width = WORLD_W;
      off.height = WORLD_H;
      const g = off.getContext('2d');

      const innerW = WORLD_W - WALL_PAD * 2;
      const innerH = WORLD_H - TOP_WALL - WALL_PAD;
      const cx = WORLD_W * 0.5;
      const cy = TOP_WALL + innerH * 0.5;

      g.fillStyle = theme.bgEdge;
      g.fillRect(0, 0, WORLD_W, WORLD_H);

      const baseGrad = g.createRadialGradient(cx, cy, 40, cx, cy, WORLD_W * 0.68);
      baseGrad.addColorStop(0, theme.bgCenter);
      baseGrad.addColorStop(0.45, theme.bgMid);
      baseGrad.addColorStop(0.84, theme.bgEdge);
      baseGrad.addColorStop(1, '#050412');
      g.fillStyle = baseGrad;
      g.fillRect(WALL_PAD, TOP_WALL, innerW, innerH);

      const cornerAuras = [
        { x: WALL_PAD + 80, y: TOP_WALL + 80, r: 340, col: `rgba(${theme.rgbPrimary}, 0.095)` },
        { x: WORLD_W - WALL_PAD - 80, y: TOP_WALL + 80, r: 340, col: `rgba(${theme.rgbSecondary}, 0.085)` },
        { x: WALL_PAD + 80, y: WORLD_H - WALL_PAD - 80, r: 340, col: `rgba(${theme.rgbSecondary}, 0.085)` },
        { x: WORLD_W - WALL_PAD - 80, y: WORLD_H - WALL_PAD - 80, r: 340, col: `rgba(${theme.rgbPrimary}, 0.095)` },
        { x: cx, y: cy, r: 290, col: `rgba(${theme.rgbPrimary}, 0.11)` },
      ];
      for (const a of cornerAuras) {
        const rg = g.createRadialGradient(a.x, a.y, 10, a.x, a.y, a.r);
        rg.addColorStop(0, a.col);
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = rg;
        g.fillRect(WALL_PAD, TOP_WALL, innerW, innerH);
      }

      const subTile = 32;
      g.strokeStyle = `rgba(${theme.rgbPrimary}, 0.032)`;
      g.lineWidth = 1;
      g.beginPath();
      for (let x = WALL_PAD; x <= WORLD_W - WALL_PAD; x += subTile) {
        g.moveTo(x, TOP_WALL);
        g.lineTo(x, WORLD_H - WALL_PAD);
      }
      for (let y = TOP_WALL; y <= WORLD_H - WALL_PAD; y += subTile) {
        g.moveTo(WALL_PAD, y);
        g.lineTo(WORLD_W - WALL_PAD, y);
      }
      g.stroke();

      const mainTile = 64;
      g.strokeStyle = `rgba(${theme.rgbPrimary}, 0.095)`;
      g.lineWidth = 1;
      g.beginPath();
      for (let x = WALL_PAD; x <= WORLD_W - WALL_PAD; x += mainTile) {
        g.moveTo(x, TOP_WALL);
        g.lineTo(x, WORLD_H - WALL_PAD);
      }
      for (let y = TOP_WALL; y <= WORLD_H - WALL_PAD; y += mainTile) {
        g.moveTo(WALL_PAD, y);
        g.lineTo(WORLD_W - WALL_PAD, y);
      }
      g.stroke();

      g.fillStyle = `rgba(${theme.rgbPrimary}, 0.24)`;
      for (let x = WALL_PAD + mainTile; x < WORLD_W - WALL_PAD; x += mainTile * 2) {
        for (let y = TOP_WALL + mainTile; y < WORLD_H - WALL_PAD; y += mainTile * 2) {
          g.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
      }

      const drawCircuitPath = (pts, strokeStyle, width, nodeColor) => {
        g.save();
        g.strokeStyle = strokeStyle;
        g.lineWidth = width;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          g.lineTo(pts[i][0], pts[i][1]);
        }
        g.stroke();

        const endpoints = [pts[0], pts[pts.length - 1]];
        for (const ep of endpoints) {
          g.fillStyle = theme.bgMid;
          g.beginPath();
          g.arc(ep[0], ep[1], 4.2, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = nodeColor;
          g.lineWidth = 1.6;
          g.stroke();
        }
        g.restore();
      };

      drawCircuitPath([[WALL_PAD + 14, cy], [cx - 126, cy]], `rgba(${theme.rgbPrimary}, 0.30)`, 2.4, theme.primary);
      drawCircuitPath([[WORLD_W - WALL_PAD - 14, cy], [cx + 126, cy]], `rgba(${theme.rgbSecondary}, 0.28)`, 2.4, theme.secondary);
      drawCircuitPath([[cx, TOP_WALL + 14], [cx, cy - 126]], `rgba(${theme.rgbPrimary}, 0.30)`, 2.4, theme.primary);
      drawCircuitPath([[cx, WORLD_H - WALL_PAD - 14], [cx, cy + 126]], `rgba(${theme.rgbSecondary}, 0.28)`, 2.4, theme.secondary);

      for (const offset of [-14, 14]) {
        drawCircuitPath([[WALL_PAD + 48, cy + offset], [cx - 165, cy + offset]], `rgba(${theme.rgbPrimary}, 0.13)`, 1.2, `rgba(${theme.rgbPrimary}, 0.48)`);
        drawCircuitPath([[WORLD_W - WALL_PAD - 48, cy + offset], [cx + 165, cy + offset]], `rgba(${theme.rgbSecondary}, 0.13)`, 1.2, `rgba(${theme.rgbSecondary}, 0.48)`);
      }

      const quadTraces = [
        [[WALL_PAD + 20, 323], [378, 323]],
        [[426, 288], [426, 176], [492, 122], [620, 122]],
        [[474, 323], [568, 323], [634, 389]],
        [[140, 160], [248, 160], [312, 224], [312, 290]],
        [[210, 428], [295, 428], [342, 381], [342, 346]],
      ];

      for (const rawPts of quadTraces) {
        drawCircuitPath(rawPts, `rgba(${theme.rgbPrimary}, 0.21)`, 1.7, `rgba(${theme.rgbPrimary}, 0.74)`);
        const tr = rawPts.map(([x, y]) => [WORLD_W - x, y]);
        drawCircuitPath(tr, `rgba(${theme.rgbSecondary}, 0.19)`, 1.7, `rgba(${theme.rgbSecondary}, 0.74)`);
        const bl = rawPts.map(([x, y]) => [x, (TOP_WALL + WORLD_H - WALL_PAD) - y]);
        drawCircuitPath(bl, `rgba(${theme.rgbSecondary}, 0.19)`, 1.7, `rgba(${theme.rgbSecondary}, 0.74)`);
        const br = rawPts.map(([x, y]) => [WORLD_W - x, (TOP_WALL + WORLD_H - WALL_PAD) - y]);
        drawCircuitPath(br, `rgba(${theme.rgbPrimary}, 0.21)`, 1.7, `rgba(${theme.rgbPrimary}, 0.74)`);
      }

      // Center Octagonal Reactor Deck Pad
      g.save();
      g.translate(cx, cy);
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i + Math.PI / 8;
        const rx = Math.cos(ang) * 140;
        const ry = Math.sin(ang) * 140;
        if (i === 0) g.moveTo(rx, ry);
        else g.lineTo(rx, ry);
      }
      g.closePath();
      g.fillStyle = 'rgba(14, 16, 44, 0.56)';
      g.fill();
      g.strokeStyle = `rgba(${theme.rgbPrimary}, 0.38)`;
      g.lineWidth = 2;
      g.stroke();

      g.beginPath();
      g.arc(0, 0, 96, 0, Math.PI * 2);
      g.fillStyle = 'rgba(10, 12, 34, 0.68)';
      g.fill();
      g.strokeStyle = `rgba(${theme.rgbSecondary}, 0.34)`;
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();

      // Pillar Floor Mounting Pads
      for (const pil of PILLARS) {
        const padGrad = g.createLinearGradient(pil.x - 14, pil.y - 14, pil.x + pil.w + 14, pil.y + pil.h + 14);
        padGrad.addColorStop(0, `rgba(${theme.rgbPrimary}, 0.28)`);
        padGrad.addColorStop(1, `rgba(${theme.rgbSecondary}, 0.28)`);
        g.strokeStyle = padGrad;
        g.lineWidth = 1.5;
        g.strokeRect(pil.x - 10, pil.y - 10, pil.w + 20, pil.h + 20);
      }

      // Extruded Top Wall & Perimeter Border
      const wallGrad = g.createLinearGradient(0, TOP_WALL - 18, 0, TOP_WALL);
      wallGrad.addColorStop(0, theme.pillarTopA);
      wallGrad.addColorStop(1, theme.bgMid);
      g.fillStyle = wallGrad;
      g.fillRect(WALL_PAD, TOP_WALL - 18, innerW, 18);

      const railGrad = g.createLinearGradient(WALL_PAD, 0, WORLD_W - WALL_PAD, 0);
      railGrad.addColorStop(0, theme.primary);
      railGrad.addColorStop(0.5, theme.secondary);
      railGrad.addColorStop(1, theme.primary);
      g.fillStyle = railGrad;
      g.fillRect(WALL_PAD, TOP_WALL - 18, innerW, 3);

      const borderGrad = g.createLinearGradient(WALL_PAD, TOP_WALL, WORLD_W - WALL_PAD, WORLD_H - WALL_PAD);
      borderGrad.addColorStop(0, theme.primary);
      borderGrad.addColorStop(0.5, theme.secondary);
      borderGrad.addColorStop(1, theme.primary);
      g.strokeStyle = borderGrad;
      g.lineWidth = 3;
      g.strokeRect(WALL_PAD, TOP_WALL, innerW, innerH);

      g.strokeStyle = `rgba(${theme.rgbPrimary}, 0.24)`;
      g.lineWidth = 1;
      g.strokeRect(WALL_PAD + 6, TOP_WALL + 6, innerW - 12, innerH - 12);

      this.floorCache = off;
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
          if (Number.isFinite(v) && v >= 1 && v <= 3) {
            clean[String(lvl)] = v;
          }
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
      if (this.bestScoreValue) this.bestScoreValue.textContent = String(this.bestScore);
      if (this.bestWaveValue) this.bestWaveValue.textContent = String(this.bestWave);
      if (this.lobbyCurrentLevel) {
        const cfg = this._getLevelConfig(this.unlockedLevel);
        this.lobbyCurrentLevel.textContent = `LEVEL ${this.unlockedLevel} - ${cfg.name}`;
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
        } else if (earned > 0 && lvl < this.unlockedLevel) {
          node.classList.add('state-completed');
          node.disabled = false;
        } else if (earned > 0 && lvl === MAX_LEVELS) {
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

      // Animate glowing staircase line up to highest unlocked level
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

      // Auto-scroll smoothly to bring the current unlocked level into view
      requestAnimationFrame(() => {
        if (!this.levelRoadmapScroll) return;
        const targetNode = this.levelNodeEls.find((el) => parseInt(el.dataset.level, 10) === this.unlockedLevel);
        if (targetNode) {
          const leftPos = targetNode.offsetLeft - this.levelRoadmapScroll.clientWidth * 0.45;
          this.levelRoadmapScroll.scrollTo({
            left: Math.max(0, leftPos),
            behavior: 'smooth',
          });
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
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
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

      // Lobby PLAY NOW directly launches the latest unlocked level!
      bindBtn('playBtn', () => {
        this._requestFullscreenAndLock();
        this.startLevel(this.unlockedLevel);
      });

      // Lobby SELECT LEVEL & Roadmap Close
      bindBtn('selectLevelBtn', () => this.openLevelMap());
      bindBtn('closeLevelMapBtn', () => this.closeLevelMap());

      // Level Roadmap Nodes (Tap any unlocked or completed level to play!)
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
          this.closeLevelMap();
          this._requestFullscreenAndLock();
          this.startLevel(lvl);
        });
      }

      // Level Clear Overlay Buttons
      bindBtn('nextLevelBtn', () => {
        const nextLvl = this.currentLevel < MAX_LEVELS ? this.currentLevel + 1 : MAX_LEVELS;
        this.startLevel(nextLvl);
      });
      bindBtn('levelClearMapBtn', () => {
        this.showLobby();
        this.openLevelMap();
      });
      bindBtn('levelClearLobbyBtn', () => this.showLobby());

      // Retry / Restart always replays the current active level from Wave 1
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
      if (this.rotateStatusMsg) {
        this.rotateStatusMsg.classList.add('hidden');
      }

      try {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen();
        }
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
       Adapts seamlessly when Boss triggers HUD SCRAMBLE!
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
            if (smashed) {
              rec.role = 'none';
            }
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
       HUD SCRAMBLE CONTROL (Null-Safe & Guaranteed Clean Restore)
       ========================================================== */
    _setHudScrambled(active) {
      if (!this.hijack) return;
      if (active) {
        this.hudScrambleTimer = 6.0;
        this._clearInputs();
        this.hijack.setScrambled(true);
        this.hijack.triggerGlitchBurst(7);
        this.addShake(14);
        if (window.Sound) window.Sound.playElectricShock();
        if (this.player) {
          this._addFloatingText(this.player.x, this.player.y - 44, 'HUD SCRAMBLE!', '#ff00aa', 18);
        }
      } else {
        const wasScrambled = this.hijack.isScrambled();
        this.hudScrambleTimer = 0;
        if (wasScrambled) {
          this._clearInputs();
        }
        this.hijack.setScrambled(false);
        if (wasScrambled && this.state === 'playing' && this.player) {
          this.hijack.triggerGlitchBurst(3);
          this._addFloatingText(this.player.x, this.player.y - 40, 'CONTROLS RESTORED', '#00f5ff', 14);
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
      this._buildFloorCache(this.levelConfig);

      this.player = {
        x: WORLD_W * 0.5,
        y: TOP_WALL + (WORLD_H - TOP_WALL - WALL_PAD) * 0.55,
        vx: 0,
        vy: 0,
        radius: 17,
        angle: 0,
        hp: 100,
        maxHp: 100,
        speed: 255,
        fireCooldown: 0,
        dashCooldown: 0,
        dashMaxCooldown: 2.0,
        dashTimer: 0,
        dashDirX: 1,
        dashDirY: 0,
        invulnTimer: 0,
        gunJamTimer: 0,
        gunCharge: 0,
        overchargeTimer: 0,
        overchargeMax: 5.5,
        muzzleFlash: 0,
      };

      this.bullets = [];
      this.bossProjectiles = [];
      this.enemies = [];
      this.boss = null;
      this.particles = [];
      this.shockwaves = [];
      this.scorchMarks = [];
      this.floatingTexts = [];
      this.afterimages = [];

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

      this.cam.x = this.player.x;
      this.cam.y = this.player.y;
      this.cam.shake = 0;

      if (this.hijack) this.hijack.reset();
      this._clearInputs();
      this._setupWave(1, false);
      this._syncHud();
    }

    _setupWave(waveNum, showAnnounce = true) {
      const cfg = this.levelConfig;
      this.wave = Math.max(1, Math.min(WAVES_PER_LEVEL, waveNum));
      this.boss = null;
      this.bossProjectiles = [];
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

      const spawnX = Math.max(WALL_PAD + 95, Math.min(WORLD_W - WALL_PAD - 95, this.cam.x));
      const spawnY = Math.max(TOP_WALL + 145, Math.min(WORLD_H - WALL_PAD - 140, this.cam.y - 70));

      this.boss = {
        name: tier === MAX_LEVELS ? 'OMEGA OVERLORD' : 'HUD OVERLORD',
        tier,
        x: spawnX,
        y: spawnY,
        radius: 46,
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
        scrambleTimer: cfg.scrambleMin,
        hijackOrderTimer: 2.5,
        minionTimer: Math.max(3.8, 6.2 - (tier - 1) * 0.22),
      };

      this.waveSpawned = 1;
      if (this.hijack) this.hijack.triggerGlitchBurst(8);
      this.addShake(16);
      if (window.Sound) {
        window.Sound.playGlassImpact();
        window.Sound.playElectricShock();
      }

      const subTitle =
        tier === MAX_LEVELS
          ? 'FINAL BOSS: OMEGA OVERLORD DETECTED'
          : `LVL ${tier} BOSS: HUD OVERLORD DETECTED`;

      this._showWaveBanner('WARNING', subTitle, 2700);
      if (this.hijack) this.hijack.setBossAlert(`WARNING: ${subTitle}`);
      clearTimeout(this._bossAlertTid);
      this._bossAlertTid = setTimeout(() => {
        if (this.hijack) this.hijack.setBossAlert('');
      }, 3200);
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
      const safeLvl = Math.max(1, Math.min(MAX_LEVELS, levelNum || this.unlockedLevel || 1));
      this._resetWorld(safeLvl);
      this.state = 'playing';
      if (this.lobbyScreen) this.lobbyScreen.classList.add('hidden');
      if (this.levelMapScreen) this.levelMapScreen.classList.add('hidden');
      if (this.levelClearScreen) this.levelClearScreen.classList.add('hidden');
      if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
      if (this.gameOverScreen) this.gameOverScreen.classList.add('hidden');
      if (this.hudLayer) this.hudLayer.classList.remove('hidden');

      const cfg = this.levelConfig;
      this._showWaveBanner(`LEVEL ${cfg.level}: ${cfg.name}`, 'WAVE 1 OF 5 - ELIMINATE THE SWARM');
      setTimeout(() => {
        this._refreshJoystickMetrics();
        if (this.hijack) this.hijack.updateAnchors();
      }, 50);
    }

    startGame() {
      this.startLevel(this.unlockedLevel);
    }

    setPaused(paused) {
      if (paused) {
        this.state = 'paused';
        this._clearInputs();
        if (this.hijack) this.hijack.setPaused(true);
        if (this.pauseScreen) this.pauseScreen.classList.remove('hidden');
      } else {
        this.state = 'playing';
        if (this.hijack) this.hijack.setPaused(false);
        if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
        this.lastTime = performance.now();
        this._refreshJoystickMetrics();
        if (this.hijack) this.hijack.updateAnchors();
      }
    }

    showLobby() {
      this._resetWorld(this.unlockedLevel);
      this._syncLobbyStats();
      this._syncRoadmapUI();
      this.state = 'lobby';
      if (this.hudLayer) this.hudLayer.classList.add('hidden');
      if (this.pauseScreen) this.pauseScreen.classList.add('hidden');
      if (this.gameOverScreen) this.gameOverScreen.classList.add('hidden');
      if (this.levelClearScreen) this.levelClearScreen.classList.add('hidden');
      if (this.levelMapScreen) this.levelMapScreen.classList.add('hidden');
      if (this.waveBanner) this.waveBanner.classList.add('hidden');
      if (this.lobbyScreen) this.lobbyScreen.classList.remove('hidden');
    }

    _openLevelClearModal(data) {
      this.state = 'levelclear';
      this._setHudScrambled(false);
      this._clearInputs();
      if (this.hijack) this.hijack.setPaused(true);
      if (this.waveBanner) this.waveBanner.classList.add('hidden');

      const clearedLvl = data.level;
      const stars = data.stars;
      const isFinalConquest = clearedLvl >= MAX_LEVELS;

      // Update Level Clear Title & Subtitle (Special Victory Message on Level 10!)
      if (this.levelClearTitle) {
        this.levelClearTitle.textContent = isFinalConquest ? 'ALL LEVELS CONQUERED!' : 'LEVEL CLEAR!';
      }
      if (this.levelClearSub) {
        if (isFinalConquest) {
          this.levelClearSub.textContent = 'ALL 10 SECTORS LIBERATED - ULTIMATE HUD MASTER!';
        } else {
          const nextCfg = this._getLevelConfig(clearedLvl + 1);
          this.levelClearSub.textContent = `LEVEL ${clearedLvl} CLEARED - LEVEL ${clearedLvl + 1} (${nextCfg.name}) UNLOCKED!`;
        }
      }

      // Render 1 to 3 Glowing Stars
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

      // Update NEXT LEVEL button label cleanly for Level 10 replay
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
      if (window.Sound) window.Sound.playGameOver();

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
       COMBAT, CHARGE, ELECTRIC SHOCK, BOSS SHIELD & FLICK-SMASH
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
        this._addFloatingText(p.x, p.y - 36, 'OVERCHARGE ACTIVE!', '#00f5ff', 15);
        this.shockwaves.push({ x: p.x, y: p.y, r: 12, maxR: 120, color: '#00f5ff', alpha: 0.9 });
      }
    }

    applyElectricShock(jamDuration, damage) {
      const p = this.player;
      if (!p || this.state !== 'playing') return;
      p.gunJamTimer = Math.max(p.gunJamTimer, jamDuration);
      this.addShake(15);
      this.damagePlayer(damage, true);
      this._addFloatingText(p.x, p.y - 34, 'SHOCKED! GUN JAMMED!', '#ff3366', 15);
      this._syncHud();
    }

    triggerDash() {
      const p = this.player;
      if (!p || p.dashCooldown > 0 || p.dashTimer > 0) return;

      const move = this._getMoveInput();
      if (Math.hypot(move.x, move.y) > 0.15) {
        const len = Math.hypot(move.x, move.y);
        p.dashDirX = move.x / len;
        p.dashDirY = move.y / len;
      } else {
        p.dashDirX = Math.cos(p.angle);
        p.dashDirY = Math.sin(p.angle);
      }

      p.dashTimer = 0.17;
      p.dashCooldown = p.dashMaxCooldown;
      p.invulnTimer = Math.max(p.invulnTimer, 0.25);

      if (window.Sound) window.Sound.playDash();
      this._spawnBurst(p.x, p.y, '#00f5ff', 14, 180);
      this.addShake(4);
    }

    addShake(amount) {
      this.cam.shake = Math.min(22, this.cam.shake + amount);
    }

    damagePlayer(amount, bypassInvuln = false) {
      if (this.state !== 'playing' || !this.player) return;
      // Ignore stray damage once Boss is defeated and celebration is playing
      if (this.levelClearDelayTimer > 0) return;

      const p = this.player;
      if (!bypassInvuln && p.invulnTimer > 0) return;

      p.hp = Math.max(0, p.hp - amount);
      if (!bypassInvuln) {
        p.invulnTimer = 0.45;
        if (window.Sound) window.Sound.playPlayerHurt();
        this.addShake(9);
      } else {
        this.addShake(4);
      }

      if (this.damageFlash) {
        this.damageFlash.classList.add('active');
        clearTimeout(this._flashTid);
        this._flashTid = setTimeout(() => {
          if (this.damageFlash) this.damageFlash.classList.remove('active');
        }, 110);
      }

      if (p.hp <= 0) {
        this.triggerGameOver();
      }
      this._syncHud();
    }

    /**
     * Null-safe Boss damage:
     * - Shielded bullets ALWAYS deal >= 30% damage (minimum 3 HP) -> Zero soft-lock!
     * - Flick & Smash shatters shield and deals 2.5x bonus damage!
     * - Unshielded bullets deal 2.0x bonus damage!
     */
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

        this.shockwaves.push({ x: b.x, y: b.y, r: b.radius, maxR: 220, color: '#00f5ff', alpha: 1 });
        this._spawnBurst(b.x, b.y, '#00f5ff', 28, 340);
        this._spawnBurst(b.x, b.y, '#ffcf33', 18, 260);
        this.addShake(18);

        if (wasShielded) {
          this._addFloatingText(b.x, b.y - b.radius - 18, `SHIELD BROKEN! 2.5X (-${dmg})`, '#ffcf33', 16);
        } else {
          this._addFloatingText(b.x, b.y - b.radius - 18, `2.5X SMASH! -${dmg}`, '#00f5ff', 16);
        }
      } else {
        const finalDmg = b.shieldActive
          ? Math.max(3, Math.round(safeRaw * 0.3))
          : Math.round(safeRaw * 2.0);
        b.hp = Math.max(0, b.hp - finalDmg);
        if (b.shieldActive) {
          b.shieldFlash = 0.14;
          if (this.shieldHintCooldown <= 0) {
            this.shieldHintCooldown = 3.2;
            this._addFloatingText(b.x, b.y - b.radius - 14, 'FLICK BUGS TO SHATTER SHIELD!', '#00f5ff', 12);
          }
        } else {
          b.flash = 0.09;
        }
      }

      if (b.hp <= 0) {
        this._killBoss();
      }
    }

    _killBoss() {
      const b = this.boss;
      if (!b) return;
      const bx = b.x;
      const by = b.y;
      const clearedLevel = this.currentLevel;

      // Clear boss reference safely BEFORE any FX or HUD sync
      this.boss = null;
      this.bossProjectiles = [];
      this.waveKilled = this.waveQuota;
      this.kills++;

      // Immediately stop HUD SCRAMBLE & clear all screen hijackers
      clearTimeout(this._bossAlertTid);
      this._setHudScrambled(false);
      if (this.hijack) {
        this.hijack.setBossAlert('');
        this.hijack.clearAllHijackers();
      }

      // Dramatic multi-ring Boss explosion
      if (window.Sound) {
        window.Sound.playGrenadeExplode();
        window.Sound.playWaveClear();
      }
      this.addShake(22);
      this.shockwaves.push({ x: bx, y: by, r: 20, maxR: 340, color: this.levelConfig.primary, alpha: 1 });
      this.shockwaves.push({ x: bx, y: by, r: 10, maxR: 260, color: this.levelConfig.secondary, alpha: 1 });
      this.shockwaves.push({ x: bx, y: by, r: 5, maxR: 190, color: '#ffcf33', alpha: 1 });
      this._spawnBurst(bx, by, this.levelConfig.primary, 46, 390);
      this._spawnBurst(bx, by, this.levelConfig.secondary, 40, 330);

      // Clear escort minions cleanly
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e) this._spawnBurst(e.x, e.y, e.color, 10, 200);
      }
      this.enemies = [];

      // Calculate 1 to 3 Star Rating based on remaining Player HP
      const remainingHp = this.player ? this.player.hp : 0;
      const starsEarned = remainingHp >= 75 ? 3 : remainingHp >= 40 ? 2 : 1;

      const bossBonus = 1000 + clearedLevel * 300;
      this.score += bossBonus;

      // Persist Score, Best Wave, Stars & Next Level Unlock in localStorage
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
      }
      const globalWave = clearedLevel * WAVES_PER_LEVEL;
      if (globalWave > this.bestWave) {
        this.bestWave = globalWave;
        this._writeStorageInt(STORAGE_KEY_WAVE, this.bestWave);
      }
      this._syncLobbyStats();
      this._syncRoadmapUI();

      this._addFloatingText(
        bx,
        by - 16,
        clearedLevel >= MAX_LEVELS ? 'ALL LEVELS CONQUERED!' : `LEVEL ${clearedLevel} CLEARED! +${bossBonus}`,
        '#ffcf33',
        18
      );

      // Short 1.35s explosion showcase before opening the LEVEL CLEAR overlay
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
      const p = this.player || { x: WORLD_W * 0.5, y: WORLD_H * 0.5, angle: 0 };
      let targetWorldX = p.x + Math.cos(p.angle) * 180;
      let targetWorldY = p.y + Math.sin(p.angle) * 180;

      if (!isDoubleTap && (dirX !== 0 || dirY !== 0)) {
        const projScreenX = Math.max(60, Math.min(this.viewW - 60, startScreenX + dirX * 260));
        const projScreenY = Math.max(TOP_WALL + 20, Math.min(this.viewH - 60, startScreenY + dirY * 220));
        targetWorldX = this.cam.x - this.viewW * 0.5 + projScreenX;
        targetWorldY = this.cam.y - this.viewH * 0.5 + projScreenY;

        if (this.boss && Math.hypot(this.boss.x - targetWorldX, this.boss.y - targetWorldY) < 320) {
          targetWorldX = this.boss.x;
          targetWorldY = this.boss.y;
        } else {
          let bestEnemy = null;
          let bestD = 190;
          for (const e of this.enemies) {
            const d = Math.hypot(e.x - targetWorldX, e.y - targetWorldY);
            if (d < bestD) {
              bestD = d;
              bestEnemy = e;
            }
          }
          if (bestEnemy) {
            targetWorldX = bestEnemy.x;
            targetWorldY = bestEnemy.y;
          }
        }
      } else {
        if (this.boss) {
          targetWorldX = this.boss.x;
          targetWorldY = this.boss.y;
        } else {
          let bestEnemy = null;
          let bestD = 540;
          for (const e of this.enemies) {
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d < bestD) {
              bestD = d;
              bestEnemy = e;
            }
          }
          if (bestEnemy) {
            targetWorldX = bestEnemy.x;
            targetWorldY = bestEnemy.y;
          }
        }
      }

      targetWorldX = Math.max(WALL_PAD + 30, Math.min(WORLD_W - WALL_PAD - 30, targetWorldX));
      targetWorldY = Math.max(TOP_WALL + 30, Math.min(WORLD_H - WALL_PAD - 30, targetWorldY));

      return {
        worldX: targetWorldX,
        worldY: targetWorldY,
        screenX: targetWorldX - (this.cam.x - this.viewW * 0.5),
        screenY: targetWorldY - (this.cam.y - this.viewH * 0.5),
      };
    }

    triggerHijackGrenade(wx, wy, type) {
      if (window.Sound) window.Sound.playGrenadeExplode();
      this.addShake(16);

      const blastRadius = 185;
      const blastDmg = 145 + (this.currentLevel - 1) * 14;

      this.shockwaves.push({ x: wx, y: wy, r: 16, maxR: blastRadius, color: '#00f5ff', alpha: 1 });
      this.shockwaves.push({ x: wx, y: wy, r: 8, maxR: blastRadius * 0.72, color: '#ff00aa', alpha: 0.95 });
      this.scorchMarks.push({ x: wx, y: wy, r: 54, alpha: 0.75 });
      if (this.scorchMarks.length > 14) this.scorchMarks.shift();

      this._spawnBurst(wx, wy, '#00f5ff', 28, 320);
      this._spawnBurst(wx, wy, '#ff00aa', 18, 240);

      let hitCount = 0;

      if (this.boss) {
        const bd = Math.hypot(this.boss.x - wx, this.boss.y - wy);
        if (bd <= blastRadius + this.boss.radius + 35) {
          hitCount++;
          this.damageBoss(blastDmg, true);
        }
      }

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (!e) continue;
        const d = Math.hypot(e.x - wx, e.y - wy);
        if (d <= blastRadius + e.radius) {
          hitCount++;
          e.hp -= blastDmg;
          e.flash = 0.18;
          const ang = Math.atan2(e.y - wy, e.x - wx);
          e.x = Math.max(WALL_PAD + e.radius, Math.min(WORLD_W - WALL_PAD - e.radius, e.x + Math.cos(ang) * 28));
          e.y = Math.max(TOP_WALL + e.radius, Math.min(WORLD_H - WALL_PAD - e.radius, e.y + Math.sin(ang) * 28));
          if (e.hp <= 0) {
            this._killEnemy(i, true);
          }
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

      this._addFloatingText(wx, wy - 20, `SMASH! +${bonus}`, '#00f5ff', 17);
      this._syncHud();
    }

    /* ==========================================================
       MAIN DELTA-TIME UPDATE LOOP (Crash-Resilient 60-120 FPS)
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
          this._render();
        } else if (this.state === 'paused' || this.state === 'gameover' || this.state === 'levelclear') {
          this._render();
        }
      } catch (err) {
        console.error('HUD HIJACK loop guard caught error:', err);
      }
    }

    _getMoveInput() {
      let mx = this.joyVec.x;
      let my = this.joyVec.y;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
      const len = Math.hypot(mx, my);
      if (len > 1) {
        mx /= len;
        my /= len;
      }

      if (this.hijack && this.hijack.isJoystickJammed()) {
        mx = -mx * 0.62;
        my = -my * 0.62;
      }

      return { x: mx, y: my };
    }

    /* ==========================================================
       BOSS AI: STRICT ARENA + VIEWPORT BOUNDARY CLAMP & 4-5s BUGS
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
          this.shockwaves.push({ x: b.x, y: b.y, r: 10, maxR: 110, color: cfg.primary, alpha: 0.8 });
          this._addFloatingText(b.x, b.y - b.radius - 16, 'BOSS SHIELD RECHARGED!', cfg.primary, 13);
        }
      }

      // Strict Boss Boundary Clamp: ALWAYS inside arena AND visible screen
      const marginSide = b.radius + 25;
      const arenaMinX = WALL_PAD + marginSide;
      const arenaMaxX = WORLD_W - WALL_PAD - marginSide;
      const arenaMinY = TOP_WALL + b.radius + 68;
      const arenaMaxY = WORLD_H - WALL_PAD - marginSide;

      const camLeft = this.cam.x - this.viewW * 0.5;
      const camRight = this.cam.x + this.viewW * 0.5;
      const camTop = this.cam.y - this.viewH * 0.5;
      const camBottom = this.cam.y + this.viewH * 0.5;

      const visMinX = Math.max(arenaMinX, camLeft + b.radius + 32);
      const visMaxX = Math.min(arenaMaxX, camRight - b.radius - 32);
      const visMinY = Math.max(arenaMinY, camTop + TOP_WALL + b.radius + 48);
      const visMaxY = Math.min(arenaMaxY, camBottom - b.radius - 28);

      const boundMinX = visMinX < visMaxX ? visMinX : arenaMinX;
      const boundMaxX = visMinX < visMaxX ? visMaxX : arenaMaxX;
      const boundMinY = visMinY < visMaxY ? visMinY : arenaMinY;
      const boundMaxY = visMinY < visMaxY ? visMaxY : arenaMaxY;

      b.x += b.patrolDir * b.speed * dt;
      if (b.x >= boundMaxX) {
        b.x = boundMaxX;
        b.patrolDir = -1;
      } else if (b.x <= boundMinX) {
        b.x = boundMinX;
        b.patrolDir = 1;
      }

      const desiredY = Math.max(boundMinY, Math.min(boundMaxY, Math.min(360, p.y - 135)));
      b.y += (desiredY - b.y) * Math.min(1, dt * 2.2);
      b.y = Math.max(boundMinY, Math.min(boundMaxY, b.y));
      b.angle = Math.atan2(p.y - b.y, p.x - b.x);

      const distP = Math.hypot(p.x - b.x, p.y - b.y);
      if (distP < b.radius + p.radius) {
        this.damagePlayer(16 + Math.floor(this.currentLevel * 0.8), false);
      }

      // Boss Special Attack: HUD SCRAMBLE every ~8.5-12s (6 seconds duration)
      if (this.hudScrambleTimer <= 0) {
        b.scrambleTimer -= dt;
        if (b.scrambleTimer <= 0) {
          this._setHudScrambled(true);
          b.scrambleTimer = cfg.scrambleMin + Math.random() * 1.8;
        }
      }

      // Boss plasma volleys (scales with level)
      b.attackTimer -= dt;
      if (b.attackTimer <= 0) {
        b.volleyCount++;
        const isRingBurst = b.volleyCount % 3 === 0;
        const projSpeedBoost = 1 + (this.currentLevel - 1) * 0.04;
        const projDmg = 10 + Math.floor(this.currentLevel * 0.7);
        if (isRingBurst) {
          const bolts = this.currentLevel >= 7 ? 10 : 8;
          for (let i = 0; i < bolts; i++) {
            const ang = (Math.PI * 2 * i) / bolts + this.elapsed;
            this.bossProjectiles.push({
              x: b.x + Math.cos(ang) * (b.radius + 6),
              y: b.y + Math.sin(ang) * (b.radius + 6),
              vx: Math.cos(ang) * 280 * projSpeedBoost,
              vy: Math.sin(ang) * 280 * projSpeedBoost,
              radius: 7,
              damage: projDmg,
              color: cfg.secondary,
              life: 3.4,
            });
          }
          b.attackTimer = Math.max(1.85, 2.5 - (this.currentLevel - 1) * 0.06);
        } else {
          const spreadOffsets = this.currentLevel >= 8 ? [-0.3, -0.15, 0, 0.15, 0.3] : [-0.24, 0, 0.24];
          spreadOffsets.forEach((offset) => {
            const ang = b.angle + offset;
            this.bossProjectiles.push({
              x: b.x + Math.cos(ang) * (b.radius + 8),
              y: b.y + Math.sin(ang) * (b.radius + 8),
              vx: Math.cos(ang) * 355 * projSpeedBoost,
              vy: Math.sin(ang) * 355 * projSpeedBoost,
              radius: 7.5,
              damage: projDmg,
              color: cfg.primary,
              life: 3.2,
            });
          });
          b.attackTimer = Math.max(1.25, 2.15 - (this.currentLevel - 1) * 0.09);
        }
        if (window.Sound) window.Sound.playShoot(true);
      }

      // Guaranteed continuous Thief/Leech hijacker spawns every 4-5 seconds while Boss is alive!
      b.hijackOrderTimer -= dt;
      if (b.hijackOrderTimer <= 0) {
        this._spawnBossHijacker(b.x, b.y);
        b.hijackOrderTimer = 4.0 + Math.random() * 1.0;
      }

      // Escort drones (scaled slightly by level)
      const maxMinions = Math.min(6, 3 + Math.floor(this.currentLevel / 3));
      b.minionTimer -= dt;
      if (b.minionTimer <= 0 && this.enemies.length < maxMinions) {
        this._spawnArenaEnemy();
        b.minionTimer = Math.max(3.8, 6.2 - (this.currentLevel - 1) * 0.22);
      }
    }

    _spawnBossHijacker(originX, originY) {
      if (!this.hijack || !this.boss) return;
      const pool = ['thief', 'leech'];
      const candidates = pool.filter((t) => !this.hijack.hasType(t));
      if (candidates.length === 0) return;

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      const sx = originX - (this.cam.x - this.viewW * 0.5);
      const sy = originY - (this.cam.y - this.viewH * 0.5);
      const effectiveWaveForMimic = this.currentLevel >= 4 ? 4 : this.wave;
      const launched = this.hijack.launchFromArena(chosen, sx, sy, effectiveWaveForMimic);
      if (launched) {
        this._spawnBurst(originX, originY, chosen === 'thief' ? '#ffcf33' : '#ff00aa', 14, 190);
      }
    }

    _updatePlaying(dt) {
      const p = this.player;
      if (!p) return;

      // Post-Boss celebration countdown -> opens LEVEL CLEAR overlay!
      if (this.levelClearDelayTimer > 0) {
        this.levelClearDelayTimer -= dt;
        this._updateEffectsOnly(dt);
        if (this.levelClearDelayTimer <= 0 && this.pendingLevelClearData) {
          const data = this.pendingLevelClearData;
          this.pendingLevelClearData = null;
          this._openLevelClearModal(data);
        }
        return;
      }

      // Active HUD Scramble countdown (6s -> restore cleanly)
      if (this.hudScrambleTimer > 0) {
        this.hudScrambleTimer -= dt;
        if (this.hudScrambleTimer <= 0) {
          this._setHudScrambled(false);
        }
      }

      // Wave breather / Wave 1 -> 5 progression within current Level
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
        if (this.comboTimer <= 0) {
          this.combo = 1;
        }
      }

      if (p.fireCooldown > 0) p.fireCooldown -= dt;
      if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
      if (p.invulnTimer > 0) p.invulnTimer -= dt;
      if (p.gunJamTimer > 0) p.gunJamTimer = Math.max(0, p.gunJamTimer - dt);
      if (p.overchargeTimer > 0) p.overchargeTimer = Math.max(0, p.overchargeTimer - dt);
      if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
      if (this.jamClickCooldown > 0) this.jamClickCooldown -= dt;

      const move = this._getMoveInput();
      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.vx = p.dashDirX * 760;
        p.vy = p.dashDirY * 760;
        this.afterimages.push({ x: p.x, y: p.y, angle: p.angle, alpha: 0.55 });
      } else {
        const targetVx = move.x * p.speed;
        const targetVy = move.y * p.speed;
        const accel = Math.min(1, dt * (this.hijack && this.hijack.isJoystickJammed() ? 7.5 : 16));
        p.vx += (targetVx - p.vx) * accel;
        p.vy += (targetVy - p.vy) * accel;
      }

      this._moveEntityWithCollisions(p, p.vx * dt, p.vy * dt);

      // Auto-aim toward nearest enemy OR Boss
      let nearest = null;
      let nearestDist = 520;
      for (const e of this.enemies) {
        if (!e) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = e;
        }
      }
      if (this.boss) {
        const bd = Math.hypot(this.boss.x - p.x, this.boss.y - p.y);
        if (!nearest || bd < nearestDist + 140) {
          nearest = this.boss;
        }
      }

      if (nearest) {
        const desired = Math.atan2(nearest.y - p.y, nearest.x - p.x);
        let diff = desired - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.angle += diff * Math.min(1, dt * 18);
      } else if (Math.hypot(move.x, move.y) > 0.15) {
        const desired = Math.atan2(move.y, move.x);
        let diff = desired - p.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.angle += diff * Math.min(1, dt * 14);
      }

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
          const baseCadence = Math.max(0.32, 1.28 - (this.currentLevel - 1) * 0.06 - (this.wave - 1) * 0.08);
          this.spawnTimer = baseCadence;
        }
      }

      // Regular hijacker leapers on Wave 1-4
      if (this.wavePauseTimer <= 0 && !this.boss) {
        this.hijackSpawnTimer -= dt;
        if (this.hijackSpawnTimer <= 0) {
          this._spawnHijackerLeaper();
          this.hijackSpawnTimer = Math.max(3.2, this.levelConfig.hijackInterval - (this.wave - 1) * 0.35);
        }
      }

      // Update Player Bullets (Null-Safe Boss collision)
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        if (
          b.life <= 0 ||
          b.x < WALL_PAD ||
          b.x > WORLD_W - WALL_PAD ||
          b.y < TOP_WALL ||
          b.y > WORLD_H - WALL_PAD ||
          this._pointHitsPillar(b.x, b.y)
        ) {
          this._spawnBurst(b.x, b.y, b.color, 5, 130);
          this.bullets.splice(i, 1);
          continue;
        }

        if (this.boss) {
          const bossRef = this.boss;
          const wasShielded = !!bossRef.shieldActive;
          const bossHitR = wasShielded ? bossRef.radius + 14 : bossRef.radius;
          if (Math.hypot(bossRef.x - b.x, bossRef.y - b.y) <= bossHitR + b.radius) {
            this._spawnBurst(b.x, b.y, wasShielded ? this.levelConfig.primary : '#ffcf33', 6, 170);
            if (window.Sound) window.Sound.playHit();
            this.bullets.splice(i, 1);
            this.damageBoss(b.damage, false);
            continue;
          }
        }

        let hit = false;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (!e) continue;
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d <= e.radius + b.radius) {
            e.hp -= b.damage;
            e.flash = 0.1;
            this._spawnBurst(b.x, b.y, b.color, 6, 150);
            if (window.Sound) window.Sound.playHit();

            if (e.hp <= 0) {
              this._killEnemy(j, false);
            }
            hit = true;
            break;
          }
        }
        if (hit) this.bullets.splice(i, 1);
      }

      // Update Boss Plasma Projectiles
      for (let i = this.bossProjectiles.length - 1; i >= 0; i--) {
        const bp = this.bossProjectiles[i];
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.life -= dt;

        if (
          bp.life <= 0 ||
          bp.x < WALL_PAD ||
          bp.x > WORLD_W - WALL_PAD ||
          bp.y < TOP_WALL ||
          bp.y > WORLD_H - WALL_PAD ||
          this._pointHitsPillar(bp.x, bp.y)
        ) {
          this._spawnBurst(bp.x, bp.y, bp.color, 5, 120);
          this.bossProjectiles.splice(i, 1);
          continue;
        }

        if (Math.hypot(p.x - bp.x, p.y - bp.y) <= p.radius + bp.radius) {
          this.damagePlayer(bp.damage, false);
          this._spawnBurst(bp.x, bp.y, bp.color, 8, 160);
          this.bossProjectiles.splice(i, 1);
        }
      }

      // Update Enemies
      const effectiveWaveForMimic = this.currentLevel >= 4 ? 4 : this.wave;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (!e) {
          this.enemies.splice(i, 1);
          continue;
        }
        if (e.flash > 0) e.flash -= dt;

        if (e.hijackType) {
          const distToP = Math.hypot(p.x - e.x, p.y - e.y);
          if (!e.chargingJump) {
            const ang = Math.atan2(p.y - e.y, p.x - e.x);
            this._moveEntityWithCollisions(e, Math.cos(ang) * e.speed * dt, Math.sin(ang) * e.speed * dt);
            const sx = e.x - (this.cam.x - this.viewW * 0.5);
            const sy = e.y - (this.cam.y - this.viewH * 0.5);
            const onScreen = sx > 60 && sx < this.viewW - 60 && sy > TOP_WALL + 20 && sy < this.viewH - 60;
            if (onScreen && distToP < 360) {
              e.chargingJump = true;
              e.jumpCharge = 0.95;
            }
          } else {
            e.jumpCharge -= dt;
            if (e.jumpCharge <= 0) {
              const sx = e.x - (this.cam.x - this.viewW * 0.5);
              const sy = e.y - (this.cam.y - this.viewH * 0.5);
              const launched = this.hijack
                ? this.hijack.launchFromArena(e.hijackType, sx, sy, effectiveWaveForMimic)
                : false;
              if (launched) {
                this._spawnBurst(e.x, e.y, e.color, 14, 170);
                this.enemies.splice(i, 1);
                continue;
              } else {
                e.hijackType = null;
                e.chargingJump = false;
              }
            }
          }
          continue;
        }

        let dx = p.x - e.x;
        let dy = p.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        dx /= dist;
        dy /= dist;

        for (let k = 0; k < this.enemies.length; k++) {
          if (k === i) continue;
          const o = this.enemies[k];
          if (!o) continue;
          const sdx = e.x - o.x;
          const sdy = e.y - o.y;
          const sd = Math.hypot(sdx, sdy);
          const minSep = e.radius + o.radius + 6;
          if (sd > 0 && sd < minSep) {
            dx += (sdx / sd) * 0.6;
            dy += (sdy / sd) * 0.6;
          }
        }

        const nLen = Math.hypot(dx, dy) || 1;
        this._moveEntityWithCollisions(e, (dx / nLen) * e.speed * dt, (dy / nLen) * e.speed * dt);
        e.angle = Math.atan2(p.y - e.y, p.x - e.x);

        if (dist < e.radius + p.radius) {
          this.damagePlayer(e.damage, false);
          e.x = Math.max(WALL_PAD + e.radius, Math.min(WORLD_W - WALL_PAD - e.radius, e.x - (dx / nLen) * 20));
          e.y = Math.max(TOP_WALL + e.radius, Math.min(WORLD_H - WALL_PAD - e.radius, e.y - (dy / nLen) * 20));
        }
      }

      this._updateEffectsOnly(dt);
      if (this.hijack) this.hijack.update(dt);

      // Smooth Camera Tracking + Guarantee player never slides behind Top 85px HUD
      const camEase = Math.min(1, dt * 7.5);
      const targetCamX = Math.max(this.viewW * 0.5, Math.min(WORLD_W - this.viewW * 0.5, p.x));
      const targetCamY = Math.max(this.viewH * 0.5, Math.min(WORLD_H - this.viewH * 0.5, p.y));
      this.cam.x += (WORLD_W > this.viewW ? targetCamX - this.cam.x : WORLD_W * 0.5 - this.cam.x) * camEase;
      this.cam.y += (WORLD_H > this.viewH ? targetCamY - this.cam.y : WORLD_H * 0.5 - this.cam.y) * camEase;

      if (WORLD_H > this.viewH) {
        const maxCamYForHud = p.y + this.viewH * 0.5 - (TOP_WALL + p.radius);
        if (this.cam.y > maxCamYForHud) {
          this.cam.y = Math.max(this.viewH * 0.5, maxCamYForHud);
        }
      }

      this.cam.shake = Math.max(0, this.cam.shake - dt * 34);
      this._syncHud();
    }

    _updateEffectsOnly(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.pow(0.08, dt);
        pt.vy *= Math.pow(0.08, dt);
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 11) + 90 * dt;
        sw.alpha -= dt * 2.4;
        if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const af = this.afterimages[i];
        af.alpha -= dt * 3.2;
        if (af.alpha <= 0) this.afterimages.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 36 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      this.cam.shake = Math.max(0, this.cam.shake - dt * 26);
    }

    _fireBullet() {
      const p = this.player;
      if (!p) return;
      const overcharged = p.overchargeTimer > 0;
      p.fireCooldown = overcharged ? 0.085 : 0.155;
      p.muzzleFlash = 0.055;

      const mx = p.x + Math.cos(p.angle) * 24;
      const my = p.y + Math.sin(p.angle) * 24;

      if (overcharged) {
        [-0.075, 0.075].forEach((offset) => {
          const ang = p.angle + offset;
          this.bullets.push({
            x: mx,
            y: my,
            vx: Math.cos(ang) * 1020,
            vy: Math.sin(ang) * 1020,
            radius: 5.5,
            damage: 34 + Math.floor((this.currentLevel - 1) * 2.2),
            color: '#00f5ff',
            life: 0.9,
          });
        });
      } else {
        const ang = p.angle + (Math.random() - 0.5) * 0.08;
        this.bullets.push({
          x: mx,
          y: my,
          vx: Math.cos(ang) * 800,
          vy: Math.sin(ang) * 800,
          radius: 4,
          damage: 24 + Math.floor((this.currentLevel - 1) * 1.6),
          color: '#ffcf33',
          life: 0.9,
        });
      }

      this._spawnBurst(mx, my, overcharged ? '#00f5ff' : '#ffd966', 3, 110);
      if (window.Sound) window.Sound.playShoot(overcharged);
      this.addShake(overcharged ? 1.8 : 1.0);
    }

    _spawnArenaEnemy() {
      const cfg = this.levelConfig;
      const pos = this._randomEdgeSpawn();
      const heavyChance = Math.min(0.42, 0.08 + this.wave * 0.04 + (this.currentLevel - 1) * 0.025);
      const isHeavy = Math.random() < heavyChance;
      const isFast = !isHeavy && (this.wave >= 2 || this.currentLevel >= 2) && Math.random() < Math.min(0.45, 0.24 + (this.currentLevel - 1) * 0.025);

      const baseHp = isHeavy ? 88 + this.wave * 12 : isFast ? 28 + this.wave * 4 : 40 + this.wave * 6;
      const scaledHp = Math.round(baseHp * cfg.enemyHpMult);
      const baseSpeed = isHeavy ? 78 + this.wave * 3 : isFast ? 166 + this.wave * 4 : 122 + this.wave * 4;
      const scaledSpeed = Math.round(baseSpeed * cfg.enemySpeedMult);

      this.enemies.push({
        x: pos.x,
        y: pos.y,
        radius: isHeavy ? 21 : isFast ? 12 : 14,
        hp: scaledHp,
        maxHp: scaledHp,
        speed: scaledSpeed,
        damage: (isHeavy ? 16 : 9) + Math.floor(this.currentLevel * 0.7),
        color: isHeavy ? '#c366ff' : isFast ? cfg.primary : '#ff2e63',
        scoreVal: (isHeavy ? 45 : isFast ? 30 : 20) + (this.currentLevel - 1) * 5,
        isHeavy,
        angle: 0,
        flash: 0,
        hijackType: null,
        chargingJump: false,
        jumpCharge: 0,
      });
    }

    _spawnHijackerLeaper() {
      if (!this.hijack) return;
      const pool = ['thief', 'leech'];

      // Level 1 teaches hijackers progressively; Level 2+ unlocks Jammer/Mimic faster!
      if (this.currentLevel >= 2 || this.wave >= 2 || (this.wave === 1 && this.waveKilled >= 5)) {
        pool.push('jammer');
      }
      if (this.currentLevel >= 3 || this.wave >= 3) {
        pool.push('mimic');
      }

      const candidates = pool.filter(
        (t) => !this.hijack.hasType(t) && !this.enemies.some((e) => e && e.hijackType === t)
      );
      if (candidates.length === 0) return;

      let chosen = candidates[Math.floor(Math.random() * candidates.length)];
      if (this.currentLevel === 1 && this.wave === 2 && candidates.includes('jammer') && Math.random() < 0.65) {
        chosen = 'jammer';
      }
      if (this.currentLevel === 1 && (this.wave === 3 || this.wave === 4) && candidates.includes('mimic') && Math.random() < 0.65) {
        chosen = 'mimic';
      }

      const colorMap = {
        thief: '#ffcf33',
        leech: '#ff00aa',
        jammer: '#c366ff',
        mimic: '#00f5ff',
      };

      const pos = this._randomEdgeSpawn();
      const leaperHp = Math.round(52 * this.levelConfig.enemyHpMult);
      this.enemies.push({
        x: pos.x,
        y: pos.y,
        radius: 16,
        hp: leaperHp,
        maxHp: leaperHp,
        speed: Math.round(168 * this.levelConfig.enemySpeedMult),
        damage: 8,
        color: colorMap[chosen],
        scoreVal: 65 + (this.currentLevel - 1) * 10,
        isHeavy: false,
        angle: 0,
        flash: 0,
        hijackType: chosen,
        chargingJump: false,
        jumpCharge: 0,
      });
    }

    _randomEdgeSpawn() {
      const p = this.player || { x: WORLD_W * 0.5, y: WORLD_H * 0.5 };
      for (let tries = 0; tries < 10; tries++) {
        const side = Math.floor(Math.random() * 4);
        let x, y;
        if (side === 0) {
          x = WALL_PAD + 30 + Math.random() * (WORLD_W - WALL_PAD * 2 - 60);
          y = TOP_WALL + 28;
        } else if (side === 1) {
          x = WORLD_W - WALL_PAD - 30;
          y = TOP_WALL + 30 + Math.random() * (WORLD_H - TOP_WALL - WALL_PAD - 60);
        } else if (side === 2) {
          x = WALL_PAD + 30 + Math.random() * (WORLD_W - WALL_PAD * 2 - 60);
          y = WORLD_H - WALL_PAD - 30;
        } else {
          x = WALL_PAD + 30;
          y = TOP_WALL + 30 + Math.random() * (WORLD_H - TOP_WALL - WALL_PAD - 60);
        }
        if (Math.hypot(x - p.x, y - p.y) > 280) return { x, y };
      }
      return { x: WALL_PAD + 50, y: TOP_WALL + 40 };
    }

    _killEnemy(index, fromGrenade) {
      const e = this.enemies[index];
      if (!e) return;
      const wasRegular = !e.hijackType;
      this.enemies.splice(index, 1);

      this.kills++;
      if (wasRegular && !this.boss) this.waveKilled++;

      this.score += e.scoreVal * this.combo;
      this.comboTimer = Math.max(this.comboTimer, 3.4);
      this.addGunCharge(e.isHeavy ? 14 : 7);

      this._spawnBurst(e.x, e.y, e.color, e.isHeavy ? 18 : 11, 220);
      if (!fromGrenade && window.Sound) window.Sound.playEnemyDeath();
    }

    _moveEntityWithCollisions(ent, dx, dy) {
      ent.x = Math.max(WALL_PAD + ent.radius, Math.min(WORLD_W - WALL_PAD - ent.radius, ent.x + dx));
      for (const pil of PILLARS) {
        if (this._circleRectOverlap(ent.x, ent.y, ent.radius, pil)) {
          ent.x -= dx;
          break;
        }
      }

      ent.y = Math.max(TOP_WALL + ent.radius, Math.min(WORLD_H - WALL_PAD - ent.radius, ent.y + dy));
      for (const pil of PILLARS) {
        if (this._circleRectOverlap(ent.x, ent.y, ent.radius, pil)) {
          ent.y -= dy;
          break;
        }
      }
    }

    _circleRectOverlap(cx, cy, cr, rect) {
      const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
      const dx = cx - closestX;
      const dy = cy - closestY;
      return dx * dx + dy * dy < cr * cr;
    }

    _pointHitsPillar(px, py) {
      for (const pil of PILLARS) {
        if (px >= pil.x && px <= pil.x + pil.w && py >= pil.y && py <= pil.y + pil.h) return true;
      }
      return false;
    }

    _spawnBurst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.3 + Math.random() * 0.85);
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2 + Math.random() * 3.2,
          color,
          life: 0.22 + Math.random() * 0.28,
          maxLife: 0.5,
        });
      }
    }

    _addFloatingText(x, y, text, color, size = 14) {
      this.floatingTexts.push({ x, y, text, color, size, life: 1.05, maxLife: 1.05 });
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

    /* ==========================================================
       PER-LEVEL NEON CIRCUIT DECK & BOSS RENDERING
       ========================================================== */
    _render() {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const theme = this.levelConfig || LEVEL_CONFIGS[0];

      ctx.fillStyle = theme.bgEdge;
      ctx.fillRect(0, 0, w, h);

      const shakeX = (Math.random() - 0.5) * this.cam.shake * 1.4;
      const shakeY = (Math.random() - 0.5) * this.cam.shake * 1.4;
      const ox = Math.floor(w * 0.5 - this.cam.x + shakeX);
      const oy = Math.floor(h * 0.5 - this.cam.y + shakeY);

      ctx.save();
      ctx.translate(ox, oy);

      this._drawArenaFloor(ctx, theme);

      for (const sm of this.scorchMarks) {
        const g = ctx.createRadialGradient(sm.x, sm.y, 4, sm.x, sm.y, sm.r);
        g.addColorStop(0, `rgba(4, 2, 16, ${sm.alpha})`);
        g.addColorStop(0.55, `rgba(${theme.rgbPrimary}, ${sm.alpha * 0.2})`);
        g.addColorStop(0.8, `rgba(${theme.rgbSecondary}, ${sm.alpha * 0.1})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.player) {
        this._drawLighting(ctx, this.player, theme);
      }

      for (const af of this.afterimages) {
        ctx.save();
        ctx.translate(af.x, af.y);
        ctx.rotate(af.angle);
        ctx.fillStyle = `rgba(${theme.rgbPrimary}, ${af.alpha * 0.55})`;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      this._drawPillars25D(ctx, theme);

      for (const e of this.enemies) {
        if (e) this._drawEnemy(ctx, e);
      }
      if (this.boss) {
        this._drawBoss(ctx, this.boss, theme);
      }

      if (this.player && this.state !== 'lobby') {
        this._drawPlayer(ctx, this.player);
      }

      for (const bp of this.bossProjectiles) {
        ctx.save();
        ctx.shadowColor = bp.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = bp.color;
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, bp.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, bp.radius * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const b of this.bullets) {
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.radius * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.024, b.y - b.vy * 0.024);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      const minTextX = this.cam.x - w * 0.5 + 110;
      const maxTextX = this.cam.x + w * 0.5 - 110;
      const minTextY = this.cam.y - h * 0.5 + TOP_WALL + 40;
      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = `900 ${ft.size}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 10;
        const drawX = minTextX < maxTextX ? Math.max(minTextX, Math.min(maxTextX, ft.x)) : ft.x;
        const drawY = Math.max(minTextY, ft.y);
        ctx.fillText(ft.text, drawX, drawY);
        ctx.restore();
      }

      ctx.restore();

      if (this.boss && this.state !== 'lobby') {
        this._drawBossHealthBarCanvas(ctx, this.boss, theme);
      }
    }

    _drawArenaFloor(ctx, theme) {
      if (this.floorCache) {
        ctx.drawImage(this.floorCache, 0, 0);
      }

      const cx = WORLD_W * 0.5;
      const cy = TOP_WALL + (WORLD_H - TOP_WALL - WALL_PAD) * 0.5;
      const t = this.elapsed;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.save();
      ctx.rotate(t * 0.35);
      ctx.strokeStyle = `rgba(${theme.rgbPrimary}, 0.36)`;
      ctx.lineWidth = 2;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, 122, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-t * 0.62);
      ctx.strokeStyle = `rgba(${theme.rgbSecondary}, 0.46)`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 74, Math.PI, Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();

      const pulse = 0.55 + Math.sin(t * 2.8) * 0.25;
      const coreG = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
      coreG.addColorStop(0, `rgba(${theme.rgbPrimary}, ${(0.28 * pulse).toFixed(3)})`);
      coreG.addColorStop(0.55, `rgba(${theme.rgbSecondary}, ${(0.15 * pulse).toFixed(3)})`);
      coreG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.lineCap = 'round';
      for (const bus of CIRCUIT_BUSES) {
        const u = (t * bus.speed + bus.phase) % 1;
        const tailU = Math.max(0, u - 0.14);
        const hx = bus.x1 + (bus.x2 - bus.x1) * u;
        const hy = bus.y1 + (bus.y2 - bus.y1) * u;
        const tx = bus.x1 + (bus.x2 - bus.x1) * tailU;
        const ty = bus.y1 + (bus.y2 - bus.y1) * tailU;

        ctx.strokeStyle = bus.usePrimary ? theme.primary : theme.secondary;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(hx, hy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawLighting(ctx, p, theme) {
      const aura = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, 260);
      aura.addColorStop(
        0,
        p.overchargeTimer > 0 ? 'rgba(0, 245, 255, 0.25)' : `rgba(${theme.rgbPrimary}, 0.13)`
      );
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 260, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const cone = ctx.createRadialGradient(0, 0, 10, 0, 0, 340);
      cone.addColorStop(0, 'rgba(200, 248, 255, 0.22)');
      cone.addColorStop(0.55, `rgba(${theme.rgbPrimary}, 0.08)`);
      cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 340, -0.44, 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawPillars25D(ctx, theme) {
      const glowPulse = 0.78 + Math.sin(this.elapsed * 3.4) * 0.22;

      for (const pil of PILLARS) {
        const topY = pil.y - pil.depth;

        const baseGlow = ctx.createRadialGradient(
          pil.x + pil.w * 0.5,
          pil.y + pil.h * 0.55,
          12,
          pil.x + pil.w * 0.5,
          pil.y + pil.h * 0.55,
          pil.w * 0.92
        );
        baseGlow.addColorStop(0, `rgba(${theme.rgbSecondary}, ${(0.18 * glowPulse).toFixed(3)})`);
        baseGlow.addColorStop(0.55, `rgba(${theme.rgbPrimary}, ${(0.12 * glowPulse).toFixed(3)})`);
        baseGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = baseGlow;
        ctx.fillRect(pil.x - 36, pil.y - 26, pil.w + 72, pil.h + 62);

        ctx.fillStyle = 'rgba(3, 2, 14, 0.72)';
        ctx.fillRect(pil.x + 9, pil.y + 11, pil.w, pil.h);

        const frontGrad = ctx.createLinearGradient(pil.x, pil.y, pil.x, pil.y + pil.h);
        frontGrad.addColorStop(0, theme.pillarTopA);
        frontGrad.addColorStop(0.55, theme.bgMid);
        frontGrad.addColorStop(1, theme.bgEdge);
        ctx.fillStyle = frontGrad;
        ctx.fillRect(pil.x, pil.y, pil.w, pil.h);

        ctx.fillStyle = `rgba(${theme.rgbPrimary}, 0.68)`;
        ctx.fillRect(pil.x, pil.y, 2, pil.h);
        ctx.fillStyle = `rgba(${theme.rgbSecondary}, 0.72)`;
        ctx.fillRect(pil.x + pil.w - 2, pil.y, 2, pil.h);

        const stripGrad = ctx.createLinearGradient(pil.x + 10, 0, pil.x + pil.w - 10, 0);
        stripGrad.addColorStop(0, theme.primary);
        stripGrad.addColorStop(1, theme.secondary);
        ctx.save();
        ctx.shadowColor = theme.secondary;
        ctx.shadowBlur = 10 * glowPulse;
        ctx.fillStyle = stripGrad;
        ctx.fillRect(pil.x + 12, pil.y + pil.h - 12, pil.w - 24, 4);
        ctx.restore();

        ctx.strokeStyle = `rgba(${theme.rgbPrimary}, 0.18)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pil.x + 22, pil.y + pil.h - 26);
        ctx.lineTo(pil.x + 22, pil.y + pil.h - 15);
        ctx.moveTo(pil.x + pil.w - 22, pil.y + pil.h - 26);
        ctx.lineTo(pil.x + pil.w - 22, pil.y + pil.h - 15);
        ctx.stroke();

        const roofGrad = ctx.createLinearGradient(pil.x, topY, pil.x + pil.w, topY + pil.h);
        roofGrad.addColorStop(0, theme.pillarTopA);
        roofGrad.addColorStop(0.55, theme.pillarTopB);
        roofGrad.addColorStop(1, theme.bgMid);
        ctx.fillStyle = roofGrad;
        ctx.fillRect(pil.x, topY, pil.w, pil.h);

        ctx.fillStyle = 'rgba(8, 10, 32, 0.65)';
        ctx.fillRect(pil.x + 11, topY + 10, pil.w - 22, pil.h - 20);

        const coreRim = ctx.createLinearGradient(pil.x + 11, topY + 10, pil.x + pil.w - 11, topY + pil.h - 10);
        coreRim.addColorStop(0, `rgba(${theme.rgbPrimary}, 0.48)`);
        coreRim.addColorStop(1, `rgba(${theme.rgbSecondary}, 0.48)`);
        ctx.strokeStyle = coreRim;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pil.x + 11, topY + 10, pil.w - 22, pil.h - 20);

        ctx.fillStyle = theme.primary;
        ctx.globalAlpha = 0.68 * glowPulse;
        ctx.fillRect(pil.x + pil.w * 0.5 - 6, topY + pil.h * 0.5 - 1.5, 12, 3);
        ctx.globalAlpha = 1;

        const rimGrad = ctx.createLinearGradient(pil.x, topY, pil.x + pil.w, topY + pil.h);
        rimGrad.addColorStop(0, theme.primary);
        rimGrad.addColorStop(1, theme.secondary);

        ctx.save();
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = theme.primary;
        ctx.shadowBlur = 12 * glowPulse;
        ctx.strokeRect(pil.x + 1, topY + 1, pil.w - 2, pil.h - 2);
        ctx.restore();

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pil.x, topY, 5, 2.5);
        ctx.fillRect(pil.x, topY, 2.5, 5);
        ctx.fillRect(pil.x + pil.w - 5, topY, 5, 2.5);
        ctx.fillRect(pil.x + pil.w - 2.5, topY, 2.5, 5);

        ctx.fillStyle = theme.secondary;
        ctx.fillRect(pil.x, topY + pil.h - 2.5, 5, 2.5);
        ctx.fillRect(pil.x + pil.w - 5, topY + pil.h - 2.5, 5, 2.5);
      }
    }

    _drawBoss(ctx, b, theme) {
      const hover = Math.sin(this.elapsed * 3.2) * 5;

      ctx.fillStyle = 'rgba(4, 2, 16, 0.72)';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + b.radius + 8, b.radius * 1.15, b.radius * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(b.x, b.y + hover);

      ctx.save();
      ctx.rotate(this.elapsed * 0.9);
      ctx.strokeStyle = b.shieldActive ? theme.primary : '#ffcf33';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(b.angle - Math.PI * 0.5);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i + Math.PI / 8;
        const rx = Math.cos(ang) * b.radius;
        const ry = Math.sin(ang) * b.radius;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      const bodyGrad = ctx.createRadialGradient(0, -10, 6, 0, 0, b.radius);
      bodyGrad.addColorStop(0, b.flash > 0 ? '#ffffff' : theme.pillarTopA);
      bodyGrad.addColorStop(0.6, b.flash > 0 ? '#ffe88a' : theme.bgMid);
      bodyGrad.addColorStop(1, '#09061a');
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = b.shieldActive ? theme.secondary : '#ffcf33';
      ctx.lineWidth = 3;
      ctx.shadowColor = b.shieldActive ? theme.secondary : '#ffcf33';
      ctx.shadowBlur = 16;
      ctx.stroke();

      ctx.fillStyle = '#121536';
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-26, b.radius - 10, 12, 22);
      ctx.strokeRect(-26, b.radius - 10, 12, 22);
      ctx.fillRect(14, b.radius - 10, 12, 22);
      ctx.strokeRect(14, b.radius - 10, 12, 22);

      ctx.fillStyle = b.shieldActive ? theme.secondary : '#ffcf33';
      ctx.shadowColor = b.shieldActive ? theme.secondary : '#ffcf33';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 4, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 7, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (b.shieldActive) {
        const shieldR = b.radius + 20;
        ctx.save();
        ctx.rotate(-this.elapsed * 0.55);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i;
          const sx = Math.cos(ang) * shieldR;
          const sy = Math.sin(ang) * shieldR;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = b.shieldFlash > 0 ? `rgba(${theme.rgbPrimary}, 0.35)` : `rgba(${theme.rgbPrimary}, 0.14)`;
        ctx.fill();
        ctx.strokeStyle = b.shieldFlash > 0 ? '#ffffff' : theme.primary;
        ctx.lineWidth = b.shieldFlash > 0 ? 3.5 : 2.4;
        ctx.shadowColor = theme.primary;
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    /**
     * Compact Glowing Neon Boss Health Bar positioned safely clear of GUN CHARGE panel
     */
    _drawBossHealthBarCanvas(ctx, b, theme) {
      if (!b) return;
      const w = this.viewW;

      let safeLeft = 24;
      if (this.hpBarContainer) {
        const hr = this.hpBarContainer.getBoundingClientRect();
        if (hr.right > 0) safeLeft = Math.ceil(hr.right + 18);
      }

      const safeRight = w - 22;
      const availW = Math.max(190, safeRight - safeLeft);
      const barW = Math.min(315, Math.max(195, availW - 24));
      const barH = 12;

      let targetCenterX = w * 0.5;
      if (this.centerHud) {
        const cr = this.centerHud.getBoundingClientRect();
        if (cr.width > 0) targetCenterX = cr.left + cr.width * 0.5;
      }
      const idealX = Math.floor(targetCenterX - barW * 0.5);
      const x = Math.max(safeLeft + 10, Math.min(safeRight - barW - 10, idealX));

      let y = 72;
      if (this.centerHud) {
        const cr = this.centerHud.getBoundingClientRect();
        if (cr.bottom > 0) {
          y = Math.max(70, Math.min(116, Math.floor(cr.bottom + 14)));
        }
      }

      const hpRatio = Math.max(0, b.hp / b.maxHp);
      const cut = 9;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(x - 8 + cut, y - 15);
      ctx.lineTo(x + barW + 8 - cut, y - 15);
      ctx.lineTo(x + barW + 8, y - 15 + cut);
      ctx.lineTo(x + barW + 8, y + barH + 6);
      ctx.lineTo(x + barW + 8 - cut, y + barH + 6 + cut * 0.45);
      ctx.lineTo(x - 8 + cut, y + barH + 6 + cut * 0.45);
      ctx.lineTo(x - 8, y + barH + 6);
      ctx.lineTo(x - 8, y - 15 + cut);
      ctx.closePath();

      ctx.fillStyle = 'rgba(14, 10, 38, 0.86)';
      ctx.fill();
      ctx.strokeStyle = b.shieldActive ? theme.primary : '#ffcf33';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = b.shieldActive ? theme.primary : '#ffcf33';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = 'italic 900 9.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`OVERLORD LVL ${b.tier}`, x, y - 4);

      ctx.textAlign = 'right';
      if (this.hudScrambleTimer > 0) {
        ctx.fillStyle = '#ff6bd0';
        ctx.fillText(`SCRAMBLE ${this.hudScrambleTimer.toFixed(1)}s`, x + barW, y - 4);
      } else if (b.shieldActive) {
        ctx.fillStyle = theme.primary;
        ctx.fillText('SHIELD ON - FLICK BUGS', x + barW, y - 4);
      } else {
        ctx.fillStyle = '#ffcf33';
        ctx.fillText(`BROKEN 2.5X (${b.shieldBreakTimer.toFixed(1)}s)`, x + barW, y - 4);
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(x, y, barW, barH);

      const hpGrad = ctx.createLinearGradient(x, y, x + barW, y);
      if (b.shieldActive) {
        hpGrad.addColorStop(0, theme.secondary);
        hpGrad.addColorStop(1, theme.primary);
      } else {
        hpGrad.addColorStop(0, '#ff0055');
        hpGrad.addColorStop(0.55, '#ff7a00');
        hpGrad.addColorStop(1, '#ffcf33');
      }
      ctx.fillStyle = hpGrad;
      ctx.shadowColor = b.shieldActive ? theme.secondary : '#ffcf33';
      ctx.shadowBlur = 8;
      ctx.fillRect(x, y, Math.max(0, barW * hpRatio), barH);
      ctx.shadowBlur = 0;

      if (b.shieldActive) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, barW, 2);
      }

      ctx.font = '900 9.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${Math.ceil(Math.max(0, b.hp))} / ${b.maxHp}`, x + barW * 0.5, y + 9.5);

      ctx.restore();
    }

    _drawPlayer(ctx, p) {
      ctx.fillStyle = 'rgba(4, 2, 14, 0.62)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 14, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.overchargeTimer > 0) {
        ctx.strokeStyle = '#00f5ff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 24 + Math.sin(this.elapsed * 18) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (p.gunJamTimer > 0) {
        ctx.strokeStyle = '#ff00aa';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.rotate(p.angle);

      ctx.fillStyle = p.invulnTimer > 0 && Math.floor(this.elapsed * 20) % 2 === 0 ? '#ffffff' : '#182b45';
      ctx.strokeStyle = p.gunJamTimer > 0 ? '#ff00aa' : '#00f5ff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f1726';
      ctx.strokeStyle = p.overchargeTimer > 0 ? '#00f5ff' : '#9ad8ff';
      ctx.lineWidth = 1.5;
      ctx.fillRect(6, -5, 22, 10);
      ctx.strokeRect(6, -5, 22, 10);

      ctx.fillStyle = '#00f5ff';
      ctx.fillRect(4, -7, 6, 14);

      if (p.muzzleFlash > 0) {
        ctx.fillStyle = p.overchargeTimer > 0 ? '#00f5ff' : '#ffdf6b';
        ctx.beginPath();
        ctx.arc(31, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawEnemy(ctx, e) {
      ctx.fillStyle = 'rgba(4, 2, 14, 0.56)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + e.radius * 0.72, e.radius * 1.05, e.radius * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      if (e.hijackType) {
        ctx.save();
        ctx.strokeStyle = e.color;
        ctx.lineWidth = e.chargingJump ? 3 : 1.5;
        ctx.setLineDash(e.chargingJump ? [] : [5, 5]);
        const ringR = e.chargingJump ? e.radius + 10 + (1 - e.jumpCharge) * 18 : e.radius + 8;
        ctx.beginPath();
        ctx.arc(e.x, e.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const hoverY = e.chargingJump ? -10 * (1 - e.jumpCharge) : Math.sin(this.elapsed * 7 + e.x) * 2.5;
      ctx.save();
      ctx.translate(e.x, e.y + hoverY);

      ctx.fillStyle = e.flash > 0 ? '#ffffff' : '#1b1128';
      ctx.strokeStyle = e.color;
      ctx.lineWidth = e.isHeavy ? 3 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
      ctx.beginPath();
      ctx.arc(Math.cos(e.angle) * 4, Math.sin(e.angle) * 4, e.isHeavy ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (e.hp < e.maxHp) {
        const bw = e.radius * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(-bw * 0.5, -e.radius - 10, bw, 4);
        ctx.fillStyle = e.color;
        ctx.fillRect(-bw * 0.5, -e.radius - 10, bw * Math.max(0, e.hp / e.maxHp), 4);
      }

      ctx.restore();
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.Game = new ArenaGame();
  });
})();

/* ==========================================================
   HUD HIJACK - Modern 3D Cyber Audio Engine & Dynamic BGM
   100% Offline Web Audio API + Haptics (Pure ASCII)
   Preserves all hijack.js & arena.js sound hooks
   ========================================================== */

(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;

      // Master bus & dynamics compressor (prevents harsh clipping)
      this.compressor = null;
      this.sfxGain = null;
      this.bgmGain = null;

      // Dynamic Cyber-Synthwave BGM Sequencer State
      this.bgmPlaying = false;
      this.bgmIntense = false;
      this.bgmShouldResume = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmNextTime = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(5, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.16, this.ctx.currentTime);
        this.compressor.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.setValueAtTime(0.88, this.ctx.currentTime);
        this.sfxGain.connect(this.compressor);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        this.bgmGain.connect(this.compressor);

        this._createNoiseBuffer();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    _createNoiseBuffer() {
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.2);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.bgmShouldResume = this.bgmPlaying;
        this._haltBgmImmediate();
      } else if (this.bgmShouldResume) {
        this.bgmShouldResume = false;
        this.startBgm(this.bgmIntense);
      }
      return this.muted;
    }

    vibrate(pattern) {
      if (this.muted) return;
      if (navigator.vibrate) {
        try {
          navigator.vibrate(pattern);
        } catch (_) {}
      }
    }

    _ready() {
      if (this.muted) return false;
      if (!this.ctx) this.init();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx.state === 'running';
    }

    _sfxDest() {
      return this.sfxGain || (this.ctx ? this.ctx.destination : null);
    }

    /* ==========================================================
       DYNAMIC PROCEDURAL CYBER-SYNTHWAVE BGM (Normal + Boss Mode)
       ========================================================== */
    startBgm(intense = false) {
      this.bgmIntense = !!intense;
      if (this.muted) {
        this.bgmShouldResume = true;
        return;
      }
      this.init();
      if (!this.ctx || !this.bgmGain) return;

      const t = this.ctx.currentTime;
      const targetVol = this.bgmIntense ? 0.27 : 0.21;
      this.bgmGain.gain.cancelScheduledValues(t);
      this.bgmGain.gain.setValueAtTime(Math.max(0.0001, this.bgmGain.gain.value), t);
      this.bgmGain.gain.linearRampToValueAtTime(targetVol, t + 0.35);

      if (this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.bgmStep = 0;
      this.bgmNextTime = t + 0.06;

      if (this.bgmTimer) clearInterval(this.bgmTimer);
      this.bgmTimer = setInterval(() => this._scheduleBgmSteps(), 45);
    }

    setBgmMode(intense) {
      const next = !!intense;
      this.bgmIntense = next;
      if (!this.bgmPlaying || this.muted || !this.ctx || !this.bgmGain) return;
      const t = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(t);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, t);
      this.bgmGain.gain.linearRampToValueAtTime(next ? 0.28 : 0.21, t + 0.35);
    }

    stopBgm() {
      this.bgmShouldResume = false;
      this._haltBgmImmediate();
    }

    _haltBgmImmediate() {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.ctx && this.bgmGain) {
        const t = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(t);
        this.bgmGain.gain.setValueAtTime(Math.max(0.0001, this.bgmGain.gain.value), t);
        this.bgmGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      }
    }

    _scheduleBgmSteps() {
      if (!this.bgmPlaying || this.muted || !this.ctx || this.ctx.state !== 'running') return;

      const bpm = this.bgmIntense ? 138 : 112;
      const stepDur = 60 / bpm / 4; // 16th note
      const lookahead = 0.14;

      if (this.bgmNextTime < this.ctx.currentTime - 0.15) {
        this.bgmNextTime = this.ctx.currentTime + 0.02;
      }

      while (this.bgmNextTime < this.ctx.currentTime + lookahead) {
        this._triggerBgmStep(this.bgmStep, this.bgmNextTime, stepDur);
        this.bgmNextTime += stepDur;
        this.bgmStep = (this.bgmStep + 1) % 32;
      }
    }

    _triggerBgmStep(step, t, stepDur) {
      const dest = this.bgmGain;
      if (!dest) return;

      // D minor dark synthwave bassline (D2=73.42, F2=87.31, C2=65.41, Bb1=58.27, A1=55.0)
      const normalBass = [
        73.42, 0, 73.42, 73.42,  73.42, 0, 87.31, 0,
        58.27, 0, 58.27, 58.27,  65.41, 0, 55.00, 0,
        73.42, 0, 73.42, 0,      87.31, 0, 98.00, 0,
        65.41, 0, 65.41, 65.41,  55.00, 0, 65.41, 0,
      ];
      const bossBass = [
        73.42, 73.42, 146.83, 73.42,  73.42, 87.31, 73.42, 65.41,
        58.27, 58.27, 116.54, 58.27,  65.41, 65.41, 130.81, 55.00,
        73.42, 73.42, 146.83, 73.42,  87.31, 87.31, 98.00, 87.31,
        58.27, 65.41, 73.42, 87.31,   55.00, 55.00, 110.0, 65.41,
      ];

      const bassFreq = this.bgmIntense ? bossBass[step] : normalBass[step];
      if (bassFreq > 0) {
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(bassFreq, t);
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(bassFreq * 0.5, t);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(this.bgmIntense ? 680 : 420, t);
        filter.frequency.exponentialRampToValueAtTime(this.bgmIntense ? 210 : 155, t + stepDur * 0.9);
        filter.Q.value = this.bgmIntense ? 3.2 : 2.0;

        g.gain.setValueAtTime(this.bgmIntense ? 0.24 : 0.2, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 0.92);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(g);
        g.connect(dest);

        osc.start(t);
        sub.start(t);
        osc.stop(t + stepDur * 0.96);
        sub.stop(t + stepDur * 0.96);
      }

      // Clean Cyber Kick Drum (4-on-the-floor in Boss mode, half-pulse in Normal mode)
      const isKick = this.bgmIntense ? step % 4 === 0 : step % 8 === 0 || step % 16 === 10;
      if (isKick) {
        const kick = this.ctx.createOscillator();
        const kg = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(this.bgmIntense ? 128 : 108, t);
        kick.frequency.exponentialRampToValueAtTime(34, t + 0.11);
        kg.gain.setValueAtTime(this.bgmIntense ? 0.34 : 0.24, t);
        kg.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        kick.connect(kg);
        kg.connect(dest);
        kick.start(t);
        kick.stop(t + 0.14);
      }

      // Soft Cyber Hi-Hat / Industrial Snare Pulse
      const isSnare = this.bgmIntense && step % 8 === 4;
      const isHat = this.bgmIntense ? step % 2 === 1 : step % 4 === 2;
      if ((isSnare || isHat) && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const flt = this.ctx.createBiquadFilter();
        flt.type = isSnare ? 'bandpass' : 'highpass';
        flt.frequency.setValueAtTime(isSnare ? 1750 : 6200, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(isSnare ? 0.15 : 0.045, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + (isSnare ? 0.11 : 0.04));
        src.connect(flt);
        flt.connect(ng);
        ng.connect(dest);
        src.start(t);
        src.stop(t + (isSnare ? 0.12 : 0.045));
      }

      // Atmospheric Cyber Synth Arp (Gentle in Normal, Urgent & Shimmering in Boss)
      const arpNotes = this.bgmIntense
        ? [293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 329.63]
        : [293.66, 0, 349.23, 0, 440.0, 0, 523.25, 0];
      const arpNote = arpNotes[step % arpNotes.length];
      if (arpNote > 0 && (this.bgmIntense || step % 2 === 0)) {
        const arp = this.ctx.createOscillator();
        const af = this.ctx.createBiquadFilter();
        const ag = this.ctx.createGain();
        arp.type = 'triangle';
        arp.frequency.setValueAtTime(arpNote, t);
        af.type = 'lowpass';
        af.frequency.setValueAtTime(this.bgmIntense ? 1600 : 1100, t);
        ag.gain.setValueAtTime(this.bgmIntense ? 0.075 : 0.055, t);
        ag.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.45);
        arp.connect(af);
        af.connect(ag);
        ag.connect(dest);
        arp.start(t);
        arp.stop(t + stepDur * 1.5);
      }
    }

    /* ==========================================================
       MODERN 3D CYBER SFX (Ear-Friendly Laser + Heavy Sub-Bass)
       ========================================================== */
    playUiClick() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(1080, t + 0.045);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.06);
    }

    /**
     * Smooth, ear-friendly Sci-Fi Laser Fire:
     * Reduced sharpness & volume + subtle pitch variation for rapid-fire comfort
     */
    playShoot(overcharged = false) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const pitchVar = 0.93 + Math.random() * 0.14; // Subtle pitch variation per shot

      // Warm sci-fi laser body (soft filtered triangle + subtle saw harmonic)
      const body = this.ctx.createOscillator();
      const bodyFilter = this.ctx.createBiquadFilter();
      const bodyGain = this.ctx.createGain();

      body.type = overcharged ? 'sawtooth' : 'triangle';
      const startFreq = (overcharged ? 580 : 440) * pitchVar;
      const endFreq = (overcharged ? 155 : 130) * pitchVar;
      body.frequency.setValueAtTime(startFreq, t);
      body.frequency.exponentialRampToValueAtTime(endFreq, t + 0.075);

      bodyFilter.type = 'lowpass';
      bodyFilter.frequency.setValueAtTime(overcharged ? 1950 : 1450, t);
      bodyFilter.frequency.exponentialRampToValueAtTime(380, t + 0.08);
      bodyFilter.Q.value = 1.4;

      bodyGain.gain.setValueAtTime(overcharged ? 0.085 : 0.068, t);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.082);

      body.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(this._sfxDest());
      body.start(t);
      body.stop(t + 0.088);

      // Soft low-mid sci-fi punch thump (makes rapid fire feel weighty without ear fatigue)
      const punch = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      punch.type = 'sine';
      punch.frequency.setValueAtTime((overcharged ? 210 : 175) * pitchVar, t);
      punch.frequency.exponentialRampToValueAtTime(62, t + 0.055);
      pg.gain.setValueAtTime(overcharged ? 0.085 : 0.065, t);
      pg.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      punch.connect(pg);
      pg.connect(this._sfxDest());
      punch.start(t);
      punch.stop(t + 0.065);
    }

    playGunJammedClick() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.038);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(900, t);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.048);
    }

    playDash() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(360, t);
        filter.frequency.exponentialRampToValueAtTime(1900, t + 0.14);
        filter.Q.value = 1.4;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this._sfxDest());
        src.start(t);
        src.stop(t + 0.17);
      }

      const osc = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(170, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      g2.gain.setValueAtTime(0.18, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(g2);
      g2.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.14);

      this.vibrate(18);
    }

    playHit() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680 + Math.random() * 160, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + 0.04);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1600, t);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.05);
    }

    playEnemyDeath() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.17);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(950, t);
      flt.frequency.exponentialRampToValueAtTime(180, t + 0.17);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.19);
    }

    playHijackJump() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(960, t + 0.24);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1800, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.27);
    }

    playGlassImpact() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2400, t);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

        src.connect(hp);
        hp.connect(gain);
        gain.connect(this._sfxDest());
        src.start(t);
        src.stop(t + 0.21);
      }

      [1850, 2680, 3420].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.014);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.14);
        g.gain.setValueAtTime(0.055, t + idx * 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(g);
        g.connect(this._sfxDest());
        osc.start(t + idx * 0.014);
        osc.stop(t + 0.16);
      });

      const thud = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(140, t);
      thud.frequency.exponentialRampToValueAtTime(34, t + 0.18);
      tg.gain.setValueAtTime(0.28, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      thud.connect(tg);
      tg.connect(this._sfxDest());
      thud.start(t);
      thud.stop(t + 0.2);

      this.vibrate([30, 25, 40]);
    }

    playThiefScratch() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1250, t);
      osc.frequency.linearRampToValueAtTime(780, t + 0.07);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1400, t);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.09);
    }

    playLeechBite() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(290, t);
      osc.frequency.exponentialRampToValueAtTime(82, t + 0.11);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(850, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.13);
      this.vibrate(18);
    }

    playJammerStatic() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(135, t);
      osc.frequency.linearRampToValueAtTime(85, t + 0.18);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(620, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.21);
      this.vibrate([22, 18, 22]);
    }

    playElectricShock() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      for (let i = 0; i < 8; i++) {
        osc.frequency.setValueAtTime(i % 2 === 0 ? 1180 : 240, t + i * 0.032);
      }
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1500, t);
      gain.gain.setValueAtTime(0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.29);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2800, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.18, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(this._sfxDest());
        src.start(t);
        src.stop(t + 0.25);
      }

      this.vibrate([50, 22, 60, 22, 40]);
    }

    playFlick() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(1420, t + 0.11);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.14);
      this.vibrate(24);
    }

    playOverchargeReady() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      [440, 587.33, 739.99, 1174.66].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const st = t + idx * 0.045;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.11, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.2);
        osc.connect(g);
        g.connect(this._sfxDest());
        osc.start(st);
        osc.stop(st + 0.21);
      });
    }

    playWaveClear() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const st = t + idx * 0.065;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.12, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.24);
        osc.connect(g);
        g.connect(this._sfxDest());
        osc.start(st);
        osc.stop(st + 0.25);
      });
    }

    playLevelClear() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      [293.66, 369.99, 440.0, 587.33, 739.99, 880.0].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx < 3 ? 'triangle' : 'sine';
        const st = t + idx * 0.07;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.12, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.36);
        osc.connect(g);
        g.connect(this._sfxDest());
        osc.start(st);
        osc.stop(st + 0.38);
      });
    }

    /**
     * Heavy Sub-Bass 3D Explosion for Flick & Smash Bug Grenades
     */
    playGrenadeExplode() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Deep Sub-Bass Drop (96Hz -> 24Hz)
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(96, t);
      sub.frequency.exponentialRampToValueAtTime(24, t + 0.48);
      sg.gain.setValueAtTime(0.46, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      sub.connect(sg);
      sg.connect(this._sfxDest());
      sub.start(t);
      sub.stop(t + 0.54);

      // Mid-bass chest punch
      const punch = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      punch.type = 'triangle';
      punch.frequency.setValueAtTime(185, t);
      punch.frequency.exponentialRampToValueAtTime(42, t + 0.2);
      pg.gain.setValueAtTime(0.24, t);
      pg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      punch.connect(pg);
      pg.connect(this._sfxDest());
      punch.start(t);
      punch.stop(t + 0.24);

      // Crisp filtered explosion crunch
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1850, t);
        lp.frequency.exponentialRampToValueAtTime(130, t + 0.42);

        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.28, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.44);

        src.connect(lp);
        lp.connect(ng);
        ng.connect(this._sfxDest());
        src.start(t);
        src.stop(t + 0.46);
      }

      // Cyber charge chime
      const chime = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(520, t + 0.04);
      chime.frequency.exponentialRampToValueAtTime(1240, t + 0.22);
      cg.gain.setValueAtTime(0.09, t + 0.04);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      chime.connect(cg);
      cg.connect(this._sfxDest());
      chime.start(t + 0.04);
      chime.stop(t + 0.26);

      this.vibrate([55, 18, 70]);
    }

    /**
     * Massive Orbital Sub-Bass Boom for OVERCHARGE 3D HUD SLAM
     */
    playHudSlam() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Colossal Sub-Bass Drop (118Hz -> 22Hz)
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(118, t);
      sub.frequency.exponentialRampToValueAtTime(22, t + 0.62);
      sg.gain.setValueAtTime(0.55, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
      sub.connect(sg);
      sg.connect(this._sfxDest());
      sub.start(t);
      sub.stop(t + 0.7);

      // Crisp metallic impact ring
      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = 'triangle';
      ring.frequency.setValueAtTime(880, t);
      ring.frequency.exponentialRampToValueAtTime(160, t + 0.34);
      rg.gain.setValueAtTime(0.16, t);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      ring.connect(rg);
      rg.connect(this._sfxDest());
      ring.start(t);
      ring.stop(t + 0.38);

      // Heavy shockwave noise blast
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2400, t);
        lp.frequency.exponentialRampToValueAtTime(110, t + 0.54);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.32, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(this._sfxDest());
        src.start(t);
        src.stop(t + 0.58);
      }

      this.vibrate([70, 20, 90]);
    }

    /**
     * Colossal Multi-Stage Sub-Bass Explosion for Boss Destruction
     */
    playBossExplode() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Primary earth-shaking sub drop (130Hz -> 20Hz)
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(130, t);
      sub.frequency.exponentialRampToValueAtTime(20, t + 0.85);
      sg.gain.setValueAtTime(0.58, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.92);
      sub.connect(sg);
      sg.connect(this._sfxDest());
      sub.start(t);
      sub.stop(t + 0.95);

      // Secondary delayed sub detonation
      const sub2 = this.ctx.createOscillator();
      const sg2 = this.ctx.createGain();
      sub2.type = 'triangle';
      sub2.frequency.setValueAtTime(110, t + 0.16);
      sub2.frequency.exponentialRampToValueAtTime(26, t + 0.72);
      sg2.gain.setValueAtTime(0.3, t + 0.16);
      sg2.gain.exponentialRampToValueAtTime(0.001, t + 0.76);
      sub2.connect(sg2);
      sg2.connect(this._sfxDest());
      sub2.start(t + 0.16);
      sub2.stop(t + 0.78);

      // Cyber core power-down roar
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2600, t);
        lp.frequency.exponentialRampToValueAtTime(95, t + 0.85);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.36, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.88);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(this._sfxDest());
        src.start(t);
        src.stop(t + 0.9);
      }

      this.vibrate([90, 30, 110, 30, 140]);
    }

    /**
     * Deep Cinematic Cyber Horn on Boss Spawn
     */
    playBossAppear() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      [73.42, 74.2, 146.83].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const flt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.linearRampToValueAtTime(freq * 0.92, t + 0.75);

        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(180, t);
        flt.frequency.exponentialRampToValueAtTime(950, t + 0.25);
        flt.frequency.exponentialRampToValueAtTime(220, t + 0.78);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(idx === 2 ? 0.1 : 0.15, t + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.82);

        osc.connect(flt);
        flt.connect(g);
        g.connect(this._sfxDest());
        osc.start(t);
        osc.stop(t + 0.85);
      });

      this.vibrate([45, 25, 85]);
    }

    /**
     * Dramatic 3D Camera Hijack / HUD Scramble Warp
     */
    playScramble() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.16);
      osc.frequency.exponentialRampToValueAtTime(640, t + 0.34);

      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1200, t);
      flt.Q.value = 2.4;

      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.38);

      this.vibrate([40, 20, 55]);
    }

    playPlayerHurt() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(54, t + 0.16);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(680, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(this._sfxDest());
      osc.start(t);
      osc.stop(t + 0.19);
      this.vibrate(35);
    }

    playGameOver() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      [349.23, 293.66, 220.0, 146.83].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const flt = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        const st = t + i * 0.12;
        osc.frequency.setValueAtTime(freq, st);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.76, st + 0.22);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(920, st);
        gain.gain.setValueAtTime(0.13, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.24);
        osc.connect(flt);
        flt.connect(gain);
        gain.connect(this._sfxDest());
        osc.start(st);
        osc.stop(st + 0.26);
      });
      this.vibrate([80, 40, 120]);
    }
  }

  window.Sound = new SoundEngine();
})();

import {V9_IDS} from "./roster_v9.js?v=combat-v10-final";
import {V9_VOICE_LINES} from "./v9_voice_lines.js?v=combat-v10-final";
// ============================================================================
// DOOMED COMBAT v0.7 — Heroic Orchestral SoundFont Loops + Arena Soundscape + Layered Hollywood Foley SFX
// Rock-solid Android WebView AudioContext unlock + Master Compressor/Limiter
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.noiseBuf = null;
    this.muted = false;
    this.unlocked = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bossMode = false;
    this.listenersInstalled = false;
    this.recentSfx = [];
    // v0.5 sampled audio
    this.samples = new Map();
    this.sampleStatus = {};
    this.loadPromise = null;
    this.sampleRequests = new Map();
    this.musicGain = null;
    this.sfxGain = null;
    this.musicSource = null;
    this.musicTrack = null;
    this.ambienceGain = null;
    this.ambienceSource = null;
    this.desiredMusic = "menu";
    this.musicPlays = [];
    this.combatPool = ["combat_theme_1", "combat_theme_2", "combat_theme_3", "combat_theme_4"];
    this.combatQueue = [];
    this.lastCombatTrack = null;
    this.samplePlays = [];
    this.backgrounded = false;
  }

  _record(name) {
    this.recentSfx.push({ name, t: performance.now() });
    if (this.recentSfx.length > 60) this.recentSfx.shift();
  }

  installUnlockListeners() {
    if (this.listenersInstalled || typeof window === "undefined") return;
    this.listenersInstalled = true;
    const handler = () => this.unlock();
    const opts = { capture: true, passive: true };
    window.addEventListener("touchstart", handler, opts);
    window.addEventListener("pointerdown", handler, opts);
    window.addEventListener("mousedown", handler, opts);
    window.addEventListener("click", handler, opts);
    window.addEventListener("keydown", handler, opts);
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.backgrounded = true;
        this._cancelDeviceVoice();
        this.ctx.suspend().catch(() => {});
      } else {
        this.backgrounded = false;
        this.ctx.resume().catch(() => {});
        this._syncMusic();
      }
    });
    window.addEventListener("pagehide", () => { if (this.ctx) this.ctx.suspend().catch(() => {}); });
    window.addEventListener("pageshow", () => { if (this.ctx) { this.ctx.resume().catch(() => {}); } });

    // The Android Capacitor wrapper explicitly permits media playback without a
    // gesture. Browsers still wait for the user gesture handlers above.
    // Defer until app.js has applied any explicit silent QA launch preference.
    const startNativeMenu = () => {
      const cap = window.Capacitor;
      const nativeAndroid = cap?.isNativePlatform?.() === true && cap?.getPlatform?.() === "android";
      if (!nativeAndroid || this.muted || document.hidden ||
          new URLSearchParams(location.search).get("silent") === "1") return;
      this.unlock();
      this._syncMusic();
    };
    queueMicrotask(startNativeMenu);
    document.addEventListener("visibilitychange", () => {
      // Covers a native WebView that was originally mounted while backgrounded.
      if (!this.ctx && !document.hidden) startNativeMenu();
    });
  }

  // ==================== v0.5 SAMPLED AUDIO ====================
  loadSamples() {
    if (this.loadPromise) return this.loadPromise;
    if (!this._ensureGraph()) return Promise.resolve();
    if (this.loadPromise) return this.loadPromise;
    const names = [
      "menu_theme", "combat_theme_1", "combat_theme_2", "combat_theme_3", "combat_theme_4", "boss_theme", "arena_ambience",
      "punch_whoosh", "punch_hit_light", "punch_hit_heavy", "heavy_boulder_hit", "sharp_martial_hit", "body_slam_thud", "block_heavy",
      "kick_whoosh", "kick_hit", "block", "special", "super_cutin",
      "jump", "land", "dash", "fight", "ko",
    ];
    const v3Names=[...["punch","kick","claw","web","flame","mech","prism","block","slam","blade","elastic","tracer","heal","rock","hammer","shock","guard","jet","sonic","lightning","axe","storm","hex","quantum"].flatMap(k=>[0,1,2].map(i=>"hit_"+k+"_"+i)),...["punch","kick","claw","web","flame","mech","prism","blade","elastic","tracer","heal","rock","hammer","shock","guard","jet","sonic","lightning","axe","storm","hex","quantum"].flatMap(k=>[0,1].map(i=>"whoosh_"+k+"_"+i)),...["ironwolf","prism_veil","pyronova","web_slinger","red_mercenary","apex_vector","cragtitan","vanguard_prime","skywarden","volt_king","hex_sovereign","micro_strike"].flatMap(k=>["intro","power1","power2","power3","power4","super"].map(i=>k+"_"+i))];
    names.push(...v3Names.map(n=>"v3/"+n));
    // Keep concurrent downloads bounded. This also avoids transient connection resets on
    // localhost and phones while model/portrait preloads are active.
    const loadOne=name=>this._loadSampleOnce(name);
    this.loadPromise = (async()=>{
      let next=0;
      const worker=async()=>{while(next<names.length){const name=names[next++];await loadOne(name);}};
      await Promise.all(Array.from({length:3},worker));this._syncMusic();
    })();
    return this.loadPromise;
  }

  _loadSampleOnce(name){
    if(this.samples.has(name))return Promise.resolve(true);
    if(this.sampleRequests.has(name))return this.sampleRequests.get(name);
    const p=(async()=>{
      for(let attempt=0;attempt<3;attempt++){
        try{
          const suffix=name.startsWith("v3/")?".wav":".ogg";
          const res=await fetch("assets/audio/"+name+suffix,attempt?{cache:"reload"}:{});
          if(!res.ok)throw new Error("HTTP "+res.status);
          const buf=await this.ctx.decodeAudioData(await res.arrayBuffer());
          this.samples.set(name,buf);
          this.sampleStatus[name]="ok";
          // Start the requested music as soon as its own sample decodes; do not
          // delay the opening theme until hundreds of combat SFX have loaded.
          const want=this.desiredMusic;
          const key=want&&(want.includes("_theme")?want:want+"_theme");
          if(name===key)this._syncMusic();
          else if(name==="arena_ambience")this._syncAmbience();
          return true;
        }catch(err){this.sampleStatus[name]="fallback:"+err.message;if(attempt<2)await new Promise(r=>setTimeout(r,70*(attempt+1)));}
      }return false;
    })().finally(()=>this.sampleRequests.delete(name));
    this.sampleRequests.set(name,p);return p;
  }
  async loadFighterVoices(ids){
    if(this.muted||!this._ensureGraph())return;
    const names=[...new Set(ids)].filter(id=>!V9_IDS.includes(id)).flatMap(id=>["intro","power1","power2","power3","power4","super"].map(event=>"v3/"+id+"_"+event));
    let i=0;const work=async()=>{while(i<names.length)await this._loadSampleOnce(names[i++]);};
    await Promise.all([work(),work()]);
  }
  _playSample(name, vol = 1.0, rate = 1.0) {
    const buf = this.samples.get(name);
    if (!buf || !this.ctx) return false;
    if (this.muted) return true;
    if (this.ctx.state === "suspended" && !this.backgrounded) this.ctx.resume().catch(() => {});
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.setValueAtTime(rate, this.ctx.currentTime);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      src.connect(g);
      g.connect(this.sfxGain || this.master);
      src.start(0);
      src.onended = () => { try { src.disconnect(); g.disconnect(); } catch {} };
      this.samplePlays.push(name);
      if (this.samplePlays.length > 80) this.samplePlays.shift();
      return true;
    } catch (_) {
      return false;
    }
  }

  _stopAmbience() {
    if (this.ambienceSource) {
      try { this.ambienceSource.stop(); } catch (_) {}
      try { this.ambienceSource.disconnect(); } catch (_) {}
      this.ambienceSource = null;
    }
  }

  _syncAmbience() {
    if (!this.ctx || !this.ambienceGain) return;
    const wantAmb = !!this.desiredMusic && this.desiredMusic !== "menu";
    if (!wantAmb) { this._stopAmbience(); return; }
    const buf = this.samples.get("arena_ambience");
    if (!buf || this.ambienceSource) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.ambienceGain);
    src.start(0);
    this.ambienceSource = src;
  }

  _stopMusicSource() {
    if (this.musicSource) {
      try { this.musicSource.stop(); } catch (_) {}
      try { this.musicSource.disconnect(); } catch (_) {}
      this.musicSource = null;
    }
    this.musicTrack = null;
    this._stopAmbience();
  }

  _syncMusic() {
    if (!this.ctx || !this.musicGain) return;
    const want = this.desiredMusic;
    if (!want) { this._stopMusicSource(); return; }
    const key = want.includes("_theme") ? want : (want + "_theme");
    const buf = this.samples.get(key);
    if (!buf) return; // still loading (or failed) — procedural fallback handles fight music
    if (this.musicTrack === want && this.musicSource) return;
    this._stopMusicSource();
    if (this.bgmTimer) { clearTimeout(this.bgmTimer); this.bgmTimer = null; }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.musicGain);
    src.start(0);
    this.musicSource = src;
    this.musicTrack = want;
    this.musicPlays.push(want);
    this._syncAmbience();
  }

  playMenuMusic() {
    this.desiredMusic = "menu";
    if (this.ctx) this._syncMusic();
  }

  getAudioDebug() {
    return {
      ctxState: this.ctx ? this.ctx.state : "none",
      unlocked: this.unlocked,
      muted: this.muted,
      musicTrack: this.musicTrack,
      desiredMusic: this.desiredMusic,
      musicPlaying: !!this.musicSource,
      ambiencePlaying: !!this.ambienceSource,
      sampleStatus: { ...this.sampleStatus },
      loadedCount: this.samples.size,
      musicPlays: this.musicPlays.slice(),
      samplePlays: this.samplePlays.slice(),
      masterGain: this.master ? this.master.gain.value : null,
    };
  }

  _ensureGraph() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(14, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(this.muted ? 0 : 1.35, this.ctx.currentTime);
      this.master.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.68, this.ctx.currentTime);
      this.musicGain.connect(this.master);
      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.setValueAtTime(0.24, this.ctx.currentTime);
      this.ambienceGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
      this.sfxGain.connect(this.master);
      this.loadSamples();

      // Pre-generate 1.5s white noise buffer for zero-alloc crisp combat transients
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    return true;
  }

  unlock() {
    if (!this._ensureGraph()) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      try {
        const silent = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch (_) {}
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if(this.muted)this._cancelDeviceVoice();
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(this.muted ? 0 : 1.35, this.ctx.currentTime);
    }
    return this.muted;
  }

  _ready() {
    if (this.muted) return false;
    if (!this._ensureGraph()) return false;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _nextCombatTrack() {
    if (this.combatQueue.length === 0) {
      this.combatQueue = [...this.combatPool].sort(() => Math.random() - 0.5);
      // Never repeat the exact same track back-to-back across reshuffles!
      if (this.lastCombatTrack && this.combatQueue[0] === this.lastCombatTrack && this.combatQueue.length > 1) {
        const tmp = this.combatQueue[0];
        this.combatQueue[0] = this.combatQueue[1];
        this.combatQueue[1] = tmp;
      }
    }
    const pick = this.combatQueue.shift();
    this.lastCombatTrack = pick;
    return pick;
  }

  startBgm(boss = false) {
    this.bossMode = boss;
    this.desiredMusic = boss ? "boss_theme" : this._nextCombatTrack();
    this.loadSamples();
    this._syncMusic();
    if (this.musicSource || this.samples.size === 0 && this.loadPromise) return;
    if (this.bgmTimer) return;
    this.bgmStep = 0;
    const tick = () => {
      if (!this.muted && this.ctx && this.ctx.state === "running") {
        this._playBgmStep(this.bgmStep++);
      }
      const interval = this.bossMode ? 150 : 188;
      this.bgmTimer = setTimeout(tick, interval);
    };
    this.bgmTimer = setTimeout(tick, 180);
  }

  setBossMode(boss) {
    this.bossMode = boss;
    if (this.desiredMusic && this.desiredMusic !== "menu") {
      this.desiredMusic = boss ? "boss_theme" : this._nextCombatTrack();
      this._syncMusic();
    }
  }

  stopBgm() {
    // Leaving a fight: return to the moody menu theme
    this.desiredMusic = "menu";
    this._stopMusicSource();
    this._syncMusic();
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _playBgmStep(step) {
    const t = this.ctx.currentTime;
    const scale = this.bossMode
      ? [55, 58.27, 65.41, 73.42, 82.41, 87.31, 98.0]
      : [55, 65.41, 73.42, 82.41, 98.0, 110.0];

    if (step % 2 === 0) {
      const idx = Math.floor(step / 8) % 4;
      const root = [scale[0], scale[0], scale[2], scale[1]][idx];
      this._tone(root, "sawtooth", 0.15, 0.055, t, 310);
    }
    if (step % 4 === 0 || (this.bossMode && step % 4 === 3)) {
      this._subThump(t, 125, 34, 0.13, this.bossMode ? 0.10 : 0.075);
    }
    const arpFreq = scale[(step * 3) % scale.length] * (this.bossMode ? 4 : 3);
    this._tone(arpFreq, "triangle", 0.11, 0.025, t, 1700);
    if (step % 4 === 2) {
      this._noiseBurst(t, 0.045, 0.028, "highpass", 3200, 1.0);
    }
  }

  _tone(freq, type, dur, vol, startTime, filterHz = 2600, endFreq = null) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), startTime);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + dur);
    }
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterHz, startTime);
    gain.gain.setValueAtTime(Math.max(0.0001, vol), startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.025);
    osc.onended = () => { try { osc.disconnect(); filter.disconnect(); gain.disconnect(); } catch {} };
  }

  _subThump(t, startHz, endHz, dur, vol) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(22, endHz), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.02);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.03);
    osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch {} };
  }

  _noiseBurst(t, dur, vol, filterType = "bandpass", freqStart = 1400, q = 1.2, freqEnd = null) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const offset = Math.random() * Math.max(0.05, 1.4 - dur);
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), t + dur);
    }
    filter.Q.setValueAtTime(q, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0001, vol), t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t, offset, dur + 0.02);
  }

  // ==================== KICK SOUNDS ====================
  playKickWhoosh(heavy = false) {
    if(this.playV3Whoosh("kick"))return;
    this._record(heavy ? "kick_whoosh_heavy" : "kick_whoosh");
    if (this.samples.has("kick_whoosh")) { this._record("sample_kick_whoosh"); if (!this.muted) this._ensureGraph(); if (this._playSample("kick_whoosh", 0.95, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Sweeping air whoosh
    this._noiseBurst(t, heavy ? 0.17 : 0.12, heavy ? 0.36 : 0.26, "bandpass", heavy ? 520 : 750, 1.8, heavy ? 1750 : 2100);
    // Low leg-whip resonance
    this._tone(heavy ? 185 : 230, "triangle", heavy ? 0.14 : 0.10, heavy ? 0.22 : 0.16, t, 900, 68);
  }

  playKickHit(heavy = false) {
    this._record(heavy ? "kick_hit_heavy" : "kick_hit");
    if (this.samples.has("kick_hit")) { this._record("sample_kick_hit"); if (!this.muted) this._ensureGraph(); if (this._playSample("kick_hit", 1.0, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Heavy meaty low-end body thud
    this._subThump(t, heavy ? 175 : 150, 32, heavy ? 0.22 : 0.16, heavy ? 0.65 : 0.48);
    // Mid-range boot slap
    this._noiseBurst(t, heavy ? 0.14 : 0.09, heavy ? 0.48 : 0.35, "bandpass", 1100, 0.9, 320);
    // Crisp leather/impact snap
    this._tone(heavy ? 260 : 320, "sawtooth", 0.07, heavy ? 0.28 : 0.20, t, 1400, 75);
  }

  playSweepWhoosh() {
    this._record("sweep_whoosh");
    if (this.samples.has("kick_whoosh")) { this._record("sample_kick_whoosh"); if (!this.muted) this._ensureGraph(); if (this._playSample("kick_whoosh", 1.0, 0.85)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._noiseBurst(t, 0.18, 0.34, "bandpass", 420, 1.6, 1300);
    this._subThump(t, 140, 48, 0.14, 0.22);
  }

  // ==================== PUNCH & UPPERCUT SOUNDS ====================
  playPunchWhoosh(heavy = false) {
    if(this.playV3Whoosh("punch"))return;
    this._record(heavy ? "punch_whoosh_heavy" : "punch_whoosh");
    if (this.samples.has("punch_whoosh")) { this._record("sample_punch_whoosh"); if (!this.muted) this._ensureGraph(); if (this._playSample("punch_whoosh", 0.95, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Snappy fist whip
    this._noiseBurst(t, heavy ? 0.13 : 0.085, heavy ? 0.32 : 0.24, "bandpass", heavy ? 1100 : 1500, 2.0, heavy ? 2800 : 3400);
    this._tone(heavy ? 260 : 360, "sine", 0.08, heavy ? 0.16 : 0.12, t, 1600, 95);
  }

  playPunchHit(heavy = false) {
    this._record(heavy ? "punch_hit_heavy" : "punch_hit");
    { const nm = heavy ? "punch_hit_heavy" : "punch_hit_light"; if (this.samples.has(nm)) { this._record("sample_" + nm); if (!this.muted) this._ensureGraph(); if (this._playSample(nm, 1.0)) return; } }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Deep sub-bass punch crack
    this._subThump(t, heavy ? 195 : 165, 38, heavy ? 0.18 : 0.12, heavy ? 0.60 : 0.44);
    // Crisp knuckle crack
    this._noiseBurst(t, heavy ? 0.11 : 0.07, heavy ? 0.50 : 0.36, "highpass", 850, 0.7);
    if (heavy) {
      // Heavy bone crunch overtone
      this._tone(420, "sawtooth", 0.085, 0.24, t + 0.01, 2200, 110);
    }
  }

  playUppercut() {
    this._record("uppercut");
    if (this.samples.has("punch_hit_heavy")) { this._record("sample_punch_hit_heavy"); if (!this.muted) this._ensureGraph(); if (this._playSample("punch_hit_heavy", 1.0, 0.94)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._noiseBurst(t, 0.20, 0.42, "bandpass", 600, 1.4, 3400);
    this._tone(160, "sawtooth", 0.18, 0.28, t, 2200, 620);
    this._subThump(t, 180, 44, 0.18, 0.38);
  }

  // ==================== CUT / SLASH SOUNDS (BLADES, KATANAS, CLAWS) ====================
  playCutWhoosh(heavy = false) {
    this._record(heavy ? "cut_whoosh_heavy" : "cut_whoosh");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // High-frequency air-slice hiss
    this._noiseBurst(t, heavy ? 0.16 : 0.11, heavy ? 0.42 : 0.32, "highpass", 2600, 1.2, 6800);
    // Sharp metallic blade ring (inharmonic pair)
    this._tone(heavy ? 1850 : 2250, "sawtooth", heavy ? 0.14 : 0.10, heavy ? 0.22 : 0.17, t, 6400, 980);
    this._tone(heavy ? 2780 : 3340, "triangle", heavy ? 0.12 : 0.08, 0.15, t, 7200, 1600);
  }

  playCutHit(heavy = false) {
    this._record(heavy ? "cut_hit_heavy" : "cut_hit");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Tearing slash impact
    this._noiseBurst(t, heavy ? 0.16 : 0.11, heavy ? 0.56 : 0.42, "bandpass", 3400, 0.9, 1100);
    // Metallic bite ring
    this._tone(heavy ? 2400 : 2900, "sawtooth", heavy ? 0.15 : 0.10, heavy ? 0.26 : 0.20, t, 7000, 820);
    this._tone(1320, "square", 0.08, 0.16, t, 4800, 480);
    // Punchy low-end meat beneath the cut
    this._subThump(t, 160, 38, 0.14, heavy ? 0.46 : 0.34);
  }

  // ==================== MOVEMENT & DEFENSE SOUNDS ====================
  playFootstep() {
    this._record("footstep");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._subThump(t, 92, 36, 0.055, 0.14);
    this._noiseBurst(t, 0.035, 0.07, "lowpass", 480, 0.7);
  }

  playJump(doubleJump = false) {
    this._record("jump");
    if (this.samples.has("jump")) { this._record("sample_jump"); if (!this.muted) this._ensureGraph(); if (this._playSample("jump", 0.85, doubleJump ? 1.15 : 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._tone(doubleJump ? 340 : 190, "sine", 0.13, 0.20, t, 1800, doubleJump ? 760 : 480);
    this._noiseBurst(t, 0.08, 0.15, "bandpass", 900, 1.4, 2200);
  }

  playLand(heavy = false) {
    this._record(heavy ? "land_heavy" : "land");
    if (this.samples.has("land")) { this._record("sample_land"); if (!this.muted) this._ensureGraph(); if (this._playSample("land", heavy ? 1.0 : 0.72, heavy ? 0.88 : 1.05)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._subThump(t, heavy ? 135 : 105, 30, heavy ? 0.18 : 0.10, heavy ? 0.46 : 0.24);
    this._noiseBurst(t, heavy ? 0.12 : 0.06, heavy ? 0.28 : 0.14, "lowpass", heavy ? 680 : 520, 0.8);
  }

  playDash() {
    this._record("dash");
    if (this.samples.has("dash")) { this._record("sample_dash"); if (!this.muted) this._ensureGraph(); if (this._playSample("dash", 0.88, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._noiseBurst(t, 0.13, 0.28, "bandpass", 1400, 1.6, 3600);
    this._tone(340, "sine", 0.11, 0.16, t, 2200, 150);
  }

  playSuperCutIn() {
    this._record("super_cutin");
    if (this.samples.has("super_cutin")) { this._record("sample_super_cutin"); if (!this.muted) this._ensureGraph(); if (this._playSample("super_cutin", 1.12, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._subThump(t, 120, 26, 0.45, 0.55);
    this._tone(220, "sawtooth", 0.35, 0.25, t, 2400, 660);
  }

  playBlockClang() {
    this._record("block_clang");
    if (this.samples.has("block")) { this._record("sample_block"); if (!this.muted) this._ensureGraph(); if (this._playSample("block", 1.0, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    // Metallic/energy guard clang + muffled thud
    this._tone(880, "square", 0.14, 0.28, t, 3800, 380);
    this._tone(1380, "triangle", 0.12, 0.22, t, 5200, 620);
    this._subThump(t, 140, 52, 0.09, 0.28);
    this._noiseBurst(t, 0.07, 0.22, "highpass", 1800, 1.0);
  }

  // ==================== SPECIAL POWERS & BOSS POWERS ====================
  playSpecial(style = "energy") {
    this._record("special_" + style);
    if (this.samples.has("special")) { if (!this.muted) this._ensureGraph(); this._playSample("special", 0.95); }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    if (style === "web") {
      this.playWebZip();
      return;
    }
    if (style === "katana" || style === "claw") {
      this.playCutWhoosh(true);
      setTimeout(() => this.playCutWhoosh(true), 85);
      return;
    }
    if (style === "lightning") {
      this._noiseBurst(t, 0.24, 0.55, "highpass", 1600, 0.8, 5200);
      this._tone(1200, "sawtooth", 0.22, 0.30, t, 5400, 160);
      this._subThump(t, 180, 32, 0.24, 0.50);
      return;
    }
    if (style === "fire") {
      this._noiseBurst(t, 0.32, 0.50, "bandpass", 480, 0.9, 1800);
      this._subThump(t, 140, 36, 0.26, 0.44);
      this._tone(260, "sawtooth", 0.24, 0.22, t, 1400, 110);
      return;
    }
    // Energy / cosmic / boss beam roar
    this._subThump(t, 170, 34, 0.28, 0.52);
    [220, 330, 520, 780].forEach((f, i) => {
      this._tone(f, "sawtooth", 0.30, 0.14, t + i * 0.03, 3600, f * 1.35);
    });
    this._noiseBurst(t, 0.24, 0.34, "bandpass", 1200, 1.1, 3200);
  }

  playWebZip() {
    this._record("web_zip");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._tone(480, "sine", 0.14, 0.28, t, 4200, 1780);
    this._noiseBurst(t, 0.12, 0.30, "highpass", 2200, 1.2, 5400);
  }

  // ==================== LEGACY COMPAT + ANNOUNCER/EVENT SFX ====================
  playAttack(heroId) {
    if (heroId === "red_mercenary" || heroId === "ironwolf" || heroId === "onyx_fang") {
      this.playCutWhoosh(false);
    } else {
      this.playPunchWhoosh(false);
    }
  }

  playHit(heavy = false, kind = "punch") {
    if (kind === "cut") this.playCutHit(heavy);
    else if (kind === "kick") this.playKickHit(heavy);
    else this.playPunchHit(heavy);
  }

  playUltimate() { this.playSpecial("energy"); }

  playBossTelegraph() {
    this._record("boss_telegraph");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._tone(680, "sawtooth", 0.16, 0.22, t, 2600, 920);
    this._tone(960, "sawtooth", 0.18, 0.22, t + 0.11, 2800, 1280);
    this._subThump(t, 140, 40, 0.22, 0.36);
  }

  playRoundGong() {
    this._record("round_gong");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._subThump(t, 118, 42, 0.85, 0.55);
    this._tone(221, "triangle", 0.80, 0.34, t, 1800, 112);
    this._tone(332, "sine", 0.70, 0.20, t, 2400, 168);
    this._noiseBurst(t, 0.22, 0.22, "bandpass", 900, 1.5, 420);
  }

  playFightHorn() {
    this._record("fight_horn");
    if (this.samples.has("fight")) { this._record("sample_fight"); if (!this.muted) this._ensureGraph(); if (this._playSample("fight", 1.0, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._subThump(t, 146, 48, 0.36, 0.48);
    [146.83, 220, 293.66, 440].forEach((freq, i) => {
      this._tone(freq, "sawtooth", 0.50, 0.16 / (1 + i * 0.35), t + i * 0.015, 2800);
    });
  }

  playKO() {
    this._record("ko");
    if (this.samples.has("ko")) { this._record("sample_ko"); if (!this.muted) this._ensureGraph(); if (this._playSample("ko", 1.0, 1.0)) return; }
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    this._subThump(t, 175, 24, 0.95, 0.72);
    this._tone(140, "sawtooth", 0.85, 0.38, t, 1200, 32);
    this._noiseBurst(t, 0.42, 0.48, "lowpass", 1200, 0.8, 220);
  }

  playComboChime(hits) {
    this._record("combo_chime");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const base = 360 + Math.min(hits, 10) * 60;
    this._tone(base, "triangle", 0.16, 0.24, t, 4200, base * 1.28);
  }

  playVictory() {
    this._record("victory");
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      this._tone(f, "triangle", 0.38, 0.22, t + i * 0.085, 4400);
    });
  }

  // ==================== 2.5D WEIGHTED COMBAT SFX ====================
  playHeavyBoulderHit() {
    if (this.samples.has("heavy_boulder_hit")) {
      this._record("sample_heavy_boulder_hit");
      if (!this.muted) this._ensureGraph();
      if (this._playSample("heavy_boulder_hit", 1.05, 0.96 + Math.random() * 0.08)) return;
    }
    this.playPunchHit(true);
  }
  playSharpMartialHit(heavy = false) {
    if (this.samples.has("sharp_martial_hit")) {
      this._record("sample_sharp_martial_hit");
      if (!this.muted) this._ensureGraph();
      if (this._playSample("sharp_martial_hit", heavy ? 1.05 : 0.90, heavy ? 0.92 : 1.08)) return;
    }
    this.playPunchHit(heavy);
  }
  playBodySlam() {
    if(this.playV3Impact("slam",true))return;
    if (this.samples.has("body_slam_thud")) {
      this._record("sample_body_slam_thud");
      if (!this.muted) this._ensureGraph();
      if (this._playSample("body_slam_thud", 1.05, 0.98)) return;
    }
    this.playLand(true);
  }
  playBlockHeavy() {
    if(this.playV3Impact("block",true))return;
    if (this.samples.has("block_heavy")) {
      this._record("sample_block_heavy");
      if (!this.muted) this._ensureGraph();
      if (this._playSample("block_heavy", 1.0, 1.0)) return;
    }
    this.playBlockClang();
  }
  playV3Impact(style="punch",heavy=false){
    const k=["punch","kick","claw","web","flame","mech","prism","block","slam","blade","elastic","tracer","heal","rock","hammer","shock","guard","jet","sonic","lightning","axe","storm","hex","quantum"].includes(style)?style:"punch";
    const name="v3/hit_"+k+"_"+Math.floor(Math.random()*3);this._record(name);
    if(this._playSample(name,heavy?1.08:.88,(heavy?.94:1.02)+Math.random()*.10))return true;
    if(this._ready()){const t=this.ctx.currentTime;this._subThump(t,heavy?170:112,33,.14,.48);this._noiseBurst(t,.07,.40,"highpass",1000,.7);return true;}return false;
  }
  playV3Whoosh(style="punch"){
    const k=["punch","kick","claw","web","flame","mech","prism","blade","elastic","tracer","heal","rock","hammer","shock","guard","jet","sonic","lightning","axe","storm","hex","quantum"].includes(style)?style:"punch";
    const n="v3/whoosh_"+k+"_"+Math.floor(Math.random()*2);this._record(n);return this._playSample(n,.65,.95+Math.random()*.12);
  }
  _cancelDeviceVoice(){
    try { if(this.deviceVoiceActive && typeof speechSynthesis!=="undefined")speechSynthesis.cancel(); } catch (_) {}
    this.deviceVoiceActive=false;
  }
  playV3Voice(id,event){
    const key=id+"_"+event,n="v3/"+key;
    if(this.muted||this.backgrounded||!this._ensureGraph())return false;
    const line=V9_VOICE_LINES[key];
    if(!line&&!this.samples.has(n))return false;
    const now=this.ctx.currentTime;
    if(event!=="intro"&&event!=="super"&&now-(this.lastVoiceAt||-99)<.70)return false;
    this.lastVoiceAt=now;this._record(n);
    if(!line)return this._playSample(n,.98,1);
    // Public tester build: original lines are spoken on the device, without redistributing preview TTS recordings.
    try {
      if(typeof speechSynthesis==="undefined"||typeof SpeechSynthesisUtterance==="undefined")return false;
      const u=new SpeechSynthesisUtterance(line);
      const voices=speechSynthesis.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang));
      if(voices.length)u.voice=voices[V9_IDS.indexOf(id)%voices.length];
      u.lang=u.voice?.lang||"en-US";u.rate=event==="intro"?.92:1.05;u.pitch=.85+(V9_IDS.indexOf(id)%5)*.09;u.volume=.95;
      this._cancelDeviceVoice();this.deviceVoiceActive=true;
      u.onend=u.onerror=()=>{this.deviceVoiceActive=false};speechSynthesis.speak(u);return true;
    }catch(_){return false;}
  }
  playAnnouncerFight() {
    if (this.samples.has("fight")) {
      this._record("sample_fight");
      if (!this.muted) this._ensureGraph();
      this._playSample("fight", 1.08, 1.0);
    }
  }
  playAnnouncerKO() {
    if (this.samples.has("ko")) {
      this._record("sample_ko");
      if (!this.muted) this._ensureGraph();
      this._playSample("ko", 1.12, 1.0);
    }
  }
}

export const sound = new SoundEngine();

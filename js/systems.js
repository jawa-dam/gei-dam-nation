var DAM = window.DAM || {};

// ============================================================
// SAVE SYSTEM
// ============================================================
DAM.SaveSystem = {
  SAVE_KEY: 'gei_dam_nation_save',

  getDefault: function() {
    return {
      version: 1,
      xp: 0,
      levels: {},
      achievements: [],
      discoveries: 0,
      educationalViews: 0,
      settings: { musicVolume: 0.5, sfxVolume: 0.7, muted: false },
      stats: { totalPlays: 0, totalStars: 0, totalTime: 0 },
    };
  },

  load: function() {
    try {
      var raw = localStorage.getItem(this.SAVE_KEY);
      if (!raw) return this.getDefault();
      var data = JSON.parse(raw);
      var def = this.getDefault();
      for (var k in def) {
        if (data[k] === undefined) data[k] = def[k];
      }
      return data;
    } catch (e) { return this.getDefault(); }
  },

  save: function(data) {
    try { localStorage.setItem(this.SAVE_KEY, JSON.stringify(data)); } catch (e) {}
  },

  getLevelKey: function(worldId, levelNum) {
    return 'w' + worldId + '_l' + levelNum;
  },

  getLevelData: function(worldId, levelNum) {
    var data = this.load();
    return data.levels[this.getLevelKey(worldId, levelNum)] || null;
  },

  saveLevelResult: function(worldId, levelNum, score, stars, time) {
    var data = this.load();
    var key = this.getLevelKey(worldId, levelNum);
    var prev = data.levels[key];
    var improved = false;
    if (!prev || stars > prev.stars || (stars === prev.stars && score > prev.score)) {
      if (prev) improved = true;
      data.levels[key] = { score: Math.max(score, prev ? prev.score : 0), stars: Math.max(stars, prev ? prev.stars : 0), time: Math.min(time, prev ? prev.time : 9999), completed: true };
    }
    data.stats.totalPlays++;
    data.stats.totalTime += time;
    this.save(data);
    return improved;
  },

  addXP: function(amount) {
    var data = this.load();
    data.xp += amount;
    this.save(data);
    return data.xp;
  },

  getXP: function() { return this.load().xp; },

  unlockAchievement: function(id) {
    var data = this.load();
    if (data.achievements.indexOf(id) === -1) {
      data.achievements.push(id);
      var achDef = DAM.ACHIEVEMENTS.find(function(a) { return a.id === id; });
      if (achDef) data.xp += achDef.xpReward;
      this.save(data);
      return achDef;
    }
    return null;
  },

  hasAchievement: function(id) {
    return this.load().achievements.indexOf(id) !== -1;
  },

  isWorldUnlocked: function(worldId) {
    var xp = this.getXP();
    var world = DAM.WORLD_DATA[worldId - 1];
    return world && xp >= world.unlockXP;
  },

  isLevelUnlocked: function(worldId, levelNum) {
    if (!this.isWorldUnlocked(worldId)) return false;
    if (levelNum === 1) return true;
    return !!this.getLevelData(worldId, levelNum - 1);
  },

  getWorldProgress: function(worldId) {
    var data = this.load();
    var completed = 0;
    var totalStars = 0;
    for (var i = 1; i <= 5; i++) {
      var ld = data.levels[this.getLevelKey(worldId, i)];
      if (ld && ld.completed) { completed++; totalStars += ld.stars; }
    }
    return { completed: completed, totalStars: totalStars, total: 5 };
  },

  getTotalStars: function() {
    var data = this.load();
    var total = 0;
    for (var key in data.levels) {
      if (data.levels[key].stars) total += data.levels[key].stars;
    }
    return total;
  },

  incrementDiscoveries: function() {
    var data = this.load();
    data.discoveries++;
    this.save(data);
    return data.discoveries;
  },

  incrementEducationalViews: function() {
    var data = this.load();
    data.educationalViews++;
    this.save(data);
    return data.educationalViews;
  },

  reset: function() {
    try { localStorage.removeItem(this.SAVE_KEY); } catch (e) {}
  }
};

// ============================================================
// AUDIO SYSTEM
// ============================================================
DAM.AudioSystem = {
  ctx: null,
  masterGain: null,
  musicGain: null,
  sfxGain: null,
  muted: false,
  initialized: false,

  init: function() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.3;
      this.musicGain.connect(this.masterGain);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.7;
      this.sfxGain.connect(this.masterGain);
      var settings = DAM.SaveSystem.load().settings;
      this.muted = settings.muted;
      if (this.muted) this.masterGain.gain.value = 0;
      this.initialized = true;
    } catch (e) {}
  },

  resume: function() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  toggleMute: function() {
    this.init();
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
    var data = DAM.SaveSystem.load();
    data.settings.muted = this.muted;
    DAM.SaveSystem.save(data);
    this._updateButton();
    return this.muted;
  },

  _updateButton: function() {
    var btn = document.getElementById('audio-toggle');
    var iconOn = document.getElementById('audio-icon-on');
    var iconOff = document.getElementById('audio-icon-off');
    if (btn && iconOn && iconOff) {
      if (this.muted) {
        btn.classList.add('muted');
        iconOn.style.display = 'none';
        iconOff.style.display = 'block';
      } else {
        btn.classList.remove('muted');
        iconOn.style.display = 'block';
        iconOff.style.display = 'none';
      }
    }
  },

  _noise: function(duration, type) {
    if (!this.ctx) return null;
    var sr = this.ctx.sampleRate;
    var len = sr * duration;
    var buf = this.ctx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  },

  playDrop: function() {
    this.init();
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  },

  playSplash: function() {
    this.init();
    if (!this.ctx) return;
    var buf = this._noise(0.3);
    if (!buf) return;
    var src = this.ctx.createBufferSource();
    src.buffer = buf;
    var filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.5;
    var gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start();
  },

  playSuccess: function() {
    this.init();
    if (!this.ctx) return;
    var notes = [523, 659, 784, 1047];
    var t = this.ctx.currentTime;
    for (var i = 0; i < notes.length; i++) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[i];
      gain.gain.setValueAtTime(0, t + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.25, t + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + i * 0.12);
      osc.stop(t + i * 0.12 + 0.35);
    }
  },

  playFail: function() {
    this.init();
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  },

  playClick: function() {
    this.init();
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 600;
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  },

  playGate: function() {
    this.init();
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(80, this.ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.4);
  },

  playWheel: function() {
    this.init();
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 220;
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  },

  playCollect: function() {
    this.init();
    if (!this.ctx) return;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  },

  playXP: function() {
    this.init();
    if (!this.ctx) return;
    var notes = [440, 554, 659];
    var t = this.ctx.currentTime;
    for (var i = 0; i < notes.length; i++) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[i];
      gain.gain.setValueAtTime(0.15, t + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + i * 0.08);
      osc.stop(t + i * 0.08 + 0.25);
    }
  },

  playWaterFlow: function(duration) {
    this.init();
    if (!this.ctx) return;
    var buf = this._noise(duration || 1);
    if (!buf) return;
    var src = this.ctx.createBufferSource();
    src.buffer = buf;
    var filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    var gain = this.ctx.createGain();
    gain.gain.value = 0.06;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.loop = true;
    src.start();
    return { stop: function() {
      gain.gain.setTargetAtTime(0, DAM.AudioSystem.ctx.currentTime, 0.1);
      setTimeout(function() { try { src.stop(); } catch(e) {} }, 500);
    }};
  },

  playLevelComplete: function() {
    this.init();
    if (!this.ctx) return;
    var notes = [523, 659, 784, 659, 784, 1047];
    var durations = [0.12, 0.12, 0.12, 0.12, 0.12, 0.4];
    var t = this.ctx.currentTime;
    var offset = 0;
    for (var i = 0; i < notes.length; i++) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      osc.type = i < 5 ? 'sine' : 'triangle';
      osc.frequency.value = notes[i];
      gain.gain.setValueAtTime(0.2, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + durations[i] + 0.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + offset);
      osc.stop(t + offset + durations[i] + 0.15);
      offset += durations[i];
    }
  }
};

// ============================================================
// PROGRESSION SYSTEM
// ============================================================
DAM.ProgressionSystem = {
  calcStars: function(scoreRatio) {
    if (scoreRatio >= DAM.STAR_THRESHOLDS.THREE) return 3;
    if (scoreRatio >= DAM.STAR_THRESHOLDS.TWO) return 2;
    if (scoreRatio >= DAM.STAR_THRESHOLDS.ONE) return 1;
    return 0;
  },

  calcXP: function(stars, worldId, levelNum, time) {
    var base = 50 + (worldId - 1) * 20 + (levelNum - 1) * 10;
    var starBonus = stars * 30;
    var timeBonus = Math.max(0, Math.floor((60 - time) * 2));
    return base + starBonus + timeBonus;
  },

  getRank: function(xp) {
    var rank = DAM.RANKS[0];
    for (var i = DAM.RANKS.length - 1; i >= 0; i--) {
      if (xp >= DAM.RANKS[i].minXP) { rank = DAM.RANKS[i]; break; }
    }
    return rank;
  },

  getNextRank: function(xp) {
    for (var i = 0; i < DAM.RANKS.length; i++) {
      if (xp < DAM.RANKS[i].minXP) return DAM.RANKS[i];
    }
    return null;
  },

  checkAchievements: function(worldId, levelNum, stars, time) {
    var earned = [];
    if (!DAM.SaveSystem.hasAchievement('first_drop')) {
      var a = DAM.SaveSystem.unlockAchievement('first_drop');
      if (a) earned.push(a);
    }
    if (stars === 3 && worldId === 1 && !DAM.SaveSystem.hasAchievement('stream_master')) {
      var a2 = DAM.SaveSystem.unlockAchievement('stream_master');
      if (a2) earned.push(a2);
    }
    if (time < 30 && !DAM.SaveSystem.hasAchievement('speed_demon')) {
      var a3 = DAM.SaveSystem.unlockAchievement('speed_demon');
      if (a3) earned.push(a3);
    }
    var wp = DAM.SaveSystem.getWorldProgress(2);
    if (wp.completed === 5 && !DAM.SaveSystem.hasAchievement('dam_builder')) {
      var a4 = DAM.SaveSystem.unlockAchievement('dam_builder');
      if (a4) earned.push(a4);
    }
    var totalStars = DAM.SaveSystem.getTotalStars();
    if (totalStars >= 45 && !DAM.SaveSystem.hasAchievement('perfectionist')) {
      var a5 = DAM.SaveSystem.unlockAchievement('perfectionist');
      if (a5) earned.push(a5);
    }
    var allComplete = true;
    for (var w = 1; w <= 6; w++) {
      if (DAM.SaveSystem.getWorldProgress(w).completed < 5) { allComplete = false; break; }
    }
    if (allComplete && !DAM.SaveSystem.hasAchievement('nation_builder')) {
      var a6 = DAM.SaveSystem.unlockAchievement('nation_builder');
      if (a6) earned.push(a6);
    }
    return earned;
  }
};

// ============================================================
// WATER HELPERS
// ============================================================
DAM.Water = {
  drawWaterSurface: function(graphics, x, y, width, height, time, color) {
    color = color !== undefined ? color : DAM.COLORS.WATER;
    graphics.fillStyle(color, 0.8);
    graphics.beginPath();
    graphics.moveTo(x, y + height);
    for (var i = 0; i <= width; i += 4) {
      var wave = Math.sin((i + time * 100) * 0.03) * 3 + Math.sin((i + time * 60) * 0.05) * 2;
      graphics.lineTo(x + i, y + wave);
    }
    graphics.lineTo(x + width, y + height);
    graphics.closePath();
    graphics.fillPath();
  },

  createDroplet: function(scene, x, y, color, size) {
    color = color !== undefined ? color : DAM.COLORS.WATER_LIGHT;
    size = size || 4;
    var g = scene.add.graphics();
    g.fillStyle(color, 0.9);
    g.fillCircle(0, 0, size);
    g.fillStyle(0xFFFFFF, 0.4);
    g.fillCircle(-size * 0.3, -size * 0.3, size * 0.3);
    g.setPosition(x, y);
    return g;
  },

  splashEffect: function(scene, x, y, count, color) {
    count = count || 8;
    color = color !== undefined ? color : DAM.COLORS.WATER_LIGHT;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 / count) * i + Math.random() * 0.3;
      var dist = 20 + Math.random() * 30;
      var size = 2 + Math.random() * 4;
      var drop = scene.add.graphics();
      drop.fillStyle(color, 0.8);
      drop.fillCircle(0, 0, size);
      drop.setPosition(x, y);
      scene.tweens.add({
        targets: drop,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 20,
        alpha: 0,
        scaleX: 0.3,
        scaleY: 0.3,
        duration: 400 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: function() { drop.destroy(); }
      });
    }
  },

  rippleEffect: function(scene, x, y, color) {
    color = color !== undefined ? color : DAM.COLORS.WATER_LIGHT;
    var circle = scene.add.graphics();
    circle.lineStyle(2, color, 0.6);
    circle.strokeCircle(0, 0, 5);
    circle.setPosition(x, y);
    scene.tweens.add({
      targets: circle,
      scaleX: 4, scaleY: 2, alpha: 0,
      duration: 600, ease: 'Quad.easeOut',
      onComplete: function() { circle.destroy(); }
    });
  },

  STREAM_COLORS: [0x2196F3, 0x4CAF50, 0xFF9800, 0xE91E63, 0x9C27B0],
  STREAM_COLORS_LIGHT: [0x64B5F6, 0x81C784, 0xFFB74D, 0xF48FB1, 0xCE93D8],
};

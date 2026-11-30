// ============================================================
// BOOT SCENE — Generate textures and initialize
// ============================================================
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.updateLoader(0, 'Initializing...');
  }

  create() {
    this.generateTextures();
    this.updateLoader(100, 'Ready!');
    var self = this;
    this.time.delayedCall(300, function() {
      var ls = document.getElementById('loading-screen');
      if (ls) ls.classList.add('fade-out');
      self.time.delayedCall(600, function() {
        if (ls) ls.style.display = 'none';
        self.scene.start('Title');
      });
    });
  }

  updateLoader(pct, text) {
    var fill = document.getElementById('loader-fill');
    var txt = document.getElementById('loader-text');
    if (fill) fill.style.width = pct + '%';
    if (txt) txt.textContent = text;
  }

  generateTextures() {
    var size = 64;
    // Droplet texture
    var g = this.add.graphics();
    g.fillStyle(DAM.COLORS.WATER_LIGHT, 1);
    g.fillCircle(size/2, size/2, size/2 - 2);
    g.fillStyle(0xFFFFFF, 0.4);
    g.fillCircle(size/2 - 6, size/2 - 6, 6);
    g.generateTexture('droplet', size, size);
    g.destroy();

    this.updateLoader(30, 'Creating water...');

    // Block texture
    g = this.add.graphics();
    g.fillStyle(DAM.COLORS.STONE, 1);
    g.fillRect(2, 2, size-4, size-4);
    g.lineStyle(2, DAM.COLORS.STONE_DARK, 1);
    g.strokeRect(2, 2, size-4, size-4);
    g.fillStyle(0xFFFFFF, 0.1);
    g.fillRect(4, 4, size/2 - 4, size/4);
    g.generateTexture('block', size, size);
    g.destroy();

    this.updateLoader(50, 'Building terrain...');

    // Particle dot
    g = this.add.graphics();
    g.fillStyle(0xFFFFFF, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('particle', 16, 16);
    g.destroy();

    // Star
    g = this.add.graphics();
    g.fillStyle(DAM.COLORS.STAR, 1);
    DAM.UI.drawStar(g, 16, 16, 14, 6);
    g.generateTexture('star', 32, 32);
    g.destroy();

    this.updateLoader(70, 'Setting up systems...');

    // Setup audio toggle
    var btn = document.getElementById('audio-toggle');
    if (btn) {
      btn.addEventListener('click', function() {
        DAM.AudioSystem.toggleMute();
      });
    }
    DAM.AudioSystem._updateButton();

    this.updateLoader(90, 'Almost ready...');
  }
}

// ============================================================
// TITLE SCENE
// ============================================================
class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    var w = this.scale.width;
    var h = this.scale.height;
    this.waterTime = 0;

    // Sky gradient background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.SKY_TOP, DAM.COLORS.SKY_TOP, DAM.COLORS.SKY_BOT, DAM.COLORS.SKY_BOT, 1);
    bg.fillRect(0, 0, w, h * 0.6);

    // Mountains
    this.drawMountains(bg, w, h);

    // Water area
    this.waterGfx = this.add.graphics();

    // Title
    var titleY = h * 0.18;
    this.add.text(w/2, titleY, 'DAM NATION', {
      fontFamily: DAM.FONTS.TITLE, fontSize: Math.min(w * 0.12, 72) + 'px',
      color: '#FFFFFF',
      stroke: '#1565C0', strokeThickness: 4,
    }).setOrigin(0.5).setShadow(0, 4, '#000000', 8, true, true);

    this.add.text(w/2, titleY + Math.min(w * 0.08, 48), 'THE SIX-DAY CHALLENGE', {
      fontFamily: DAM.FONTS.BODY, fontSize: Math.min(w * 0.035, 18) + 'px',
      color: '#90CAF9', fontStyle: 'bold', letterSpacing: 3,
    }).setOrigin(0.5);

    this.add.text(w/2, titleY - Math.min(w * 0.06, 36), 'GEI', {
      fontFamily: DAM.FONTS.TITLE, fontSize: Math.min(w * 0.05, 28) + 'px',
      color: '#FFC107', letterSpacing: 6,
    }).setOrigin(0.5);

    // Wilbert
    var wilbertGfx = this.add.graphics();
    DAM.UI.drawWilbert(wilbertGfx, w/2, h * 0.52, 60, 'happy');

    // Start button
    var startBtn = DAM.UI.createButton(this, w/2, h * 0.72, 220, 56, 'START ADVENTURE', {
      color: DAM.COLORS.ACCENT, fontSize: 22, font: DAM.FONTS.TITLE,
      border: 0xFFFFFF, radius: 28
    });
    startBtn.setScale(0);
    this.tweens.add({
      targets: startBtn, scaleX: 1, scaleY: 1, duration: 500,
      delay: 300, ease: 'Back.easeOut'
    });
    startBtn.on('pointerup', function() {
      DAM.AudioSystem.init();
      DAM.AudioSystem.resume();
      DAM.AudioSystem.playSuccess();
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, function() { this.scene.start('WorldSelect'); }, [], this);
    }, this);

    // Credits
    this.add.text(w/2, h * 0.86, 'Genesis Engineered Interpretations', {
      fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: '#546E7A'
    }).setOrigin(0.5);
    this.add.text(w/2, h * 0.9, 'YallToo.com', {
      fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#37474F'
    }).setOrigin(0.5);

    this.cameras.main.fadeIn(600, 0, 0, 0);
  }

  drawMountains(g, w, h) {
    var mtnY = h * 0.55;
    // Far mountains
    g.fillStyle(0x1a3a5c, 1);
    g.beginPath();
    g.moveTo(0, mtnY + 40);
    var points = [0, w*0.15, w*0.3, w*0.45, w*0.6, w*0.75, w*0.9, w];
    var heights = [30, -60, -30, -80, -20, -65, -40, 20];
    for (var i = 0; i < points.length; i++) {
      g.lineTo(points[i], mtnY + heights[i]);
    }
    g.lineTo(w, mtnY + 40);
    g.closePath();
    g.fillPath();

    // Near mountains
    g.fillStyle(0x0d2847, 1);
    g.beginPath();
    g.moveTo(0, mtnY + 40);
    var points2 = [0, w*0.2, w*0.35, w*0.5, w*0.65, w*0.8, w];
    var heights2 = [10, -30, 0, -45, -10, -25, 15];
    for (var j = 0; j < points2.length; j++) {
      g.lineTo(points2[j], mtnY + heights2[j]);
    }
    g.lineTo(w, mtnY + 40);
    g.closePath();
    g.fillPath();

    // Water base
    g.fillStyle(DAM.COLORS.WATER_DARK, 1);
    g.fillRect(0, mtnY + 30, w, h - mtnY - 30);
  }

  update(time, delta) {
    this.waterTime += delta / 1000;
    var w = this.scale.width;
    var h = this.scale.height;
    var waterY = h * 0.55 + 30;

    this.waterGfx.clear();
    this.waterGfx.fillStyle(DAM.COLORS.WATER, 0.5);
    this.waterGfx.beginPath();
    this.waterGfx.moveTo(0, h);
    for (var x = 0; x <= w; x += 3) {
      var y = waterY + Math.sin((x + this.waterTime * 80) * 0.02) * 4
            + Math.sin((x + this.waterTime * 40) * 0.04) * 2;
      this.waterGfx.lineTo(x, y);
    }
    this.waterGfx.lineTo(w, h);
    this.waterGfx.closePath();
    this.waterGfx.fillPath();
  }
}

// ============================================================
// WORLD SELECT SCENE
// ============================================================
class WorldSelectScene extends Phaser.Scene {
  constructor() { super('WorldSelect'); }

  create() {
    var w = this.scale.width;
    var h = this.scale.height;

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.BG_DARK, DAM.COLORS.BG_DARK, DAM.COLORS.BG_MID, DAM.COLORS.BG_MID, 1);
    bg.fillRect(0, 0, w, h);

    // Header
    var xp = DAM.SaveSystem.getXP();
    var rank = DAM.ProgressionSystem.getRank(xp);

    this.add.text(w/2, 20, 'SELECT YOUR WORLD', {
      fontFamily: DAM.FONTS.TITLE, fontSize: Math.min(w * 0.055, 28) + 'px',
      color: '#FFFFFF',
    }).setOrigin(0.5, 0);

    // XP and rank
    this.add.text(w/2, 52, rank.name + ' — ' + xp + ' XP', {
      fontFamily: DAM.FONTS.BODY, fontSize: '13px', color: '#FFC107', fontStyle: 'bold'
    }).setOrigin(0.5, 0);

    // World cards
    var cardW = Math.min(w - 32, 380);
    var cardH = 72;
    var startY = 82;
    var gap = 8;

    for (var i = 0; i < DAM.WORLD_DATA.length; i++) {
      var world = DAM.WORLD_DATA[i];
      var unlocked = DAM.SaveSystem.isWorldUnlocked(world.id);
      var progress = DAM.SaveSystem.getWorldProgress(world.id);
      var cy = startY + i * (cardH + gap);

      this.createWorldCard(w/2, cy, cardW, cardH, world, unlocked, progress);
    }

    // Achievements button
    var achBtn = DAM.UI.createButton(this, w/2, h - 32, 160, 36, 'ACHIEVEMENTS', {
      color: 0x37474F, fontSize: 13, border: DAM.COLORS.UI_BORDER
    });
    achBtn.on('pointerup', function() { this.showAchievements(); }, this);

    this.cameras.main.fadeIn(400, 0, 0, 0);
  }

  createWorldCard(cx, cy, cardW, cardH, world, unlocked, progress) {
    var container = this.add.container(cx, cy);

    var bg = this.add.graphics();
    if (unlocked) {
      bg.fillStyle(world.color, 0.2);
      bg.fillRoundedRect(-cardW/2, 0, cardW, cardH, 12);
      bg.lineStyle(2, world.color, 0.6);
      bg.strokeRoundedRect(-cardW/2, 0, cardW, cardH, 12);
    } else {
      bg.fillStyle(0x263238, 0.5);
      bg.fillRoundedRect(-cardW/2, 0, cardW, cardH, 12);
      bg.lineStyle(1, 0x455A64, 0.4);
      bg.strokeRoundedRect(-cardW/2, 0, cardW, cardH, 12);
    }
    container.add(bg);

    // World number
    var numBg = this.add.graphics();
    numBg.fillStyle(unlocked ? world.color : 0x455A64, 1);
    numBg.fillCircle(-cardW/2 + 32, cardH/2, 20);
    container.add(numBg);

    container.add(this.add.text(-cardW/2 + 32, cardH/2, String(world.id), {
      fontFamily: DAM.FONTS.TITLE, fontSize: '20px', color: '#FFFFFF'
    }).setOrigin(0.5));

    // World name and subtitle
    var nameColor = unlocked ? '#FFFFFF' : '#78909C';
    container.add(this.add.text(-cardW/2 + 60, 12, world.name, {
      fontFamily: DAM.FONTS.TITLE, fontSize: '16px', color: nameColor
    }));
    container.add(this.add.text(-cardW/2 + 60, 32, world.subtitle, {
      fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: unlocked ? '#90CAF9' : '#546E7A'
    }));

    // Progress
    if (unlocked) {
      container.add(this.add.text(-cardW/2 + 60, 50, progress.completed + '/' + progress.total + ' levels', {
        fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#78909C'
      }));

      container.add(this.add.text(cardW/2 - 16, cardH/2, progress.totalStars + '/' + (progress.total * 3), {
        fontFamily: DAM.FONTS.BODY, fontSize: '14px', color: '#FFC107', fontStyle: 'bold'
      }).setOrigin(1, 0.5));
    } else {
      container.add(this.add.text(cardW/2 - 20, cardH/2, '🔒', {
        fontSize: '20px'
      }).setOrigin(1, 0.5));
      container.add(this.add.text(-cardW/2 + 60, 50, 'Requires ' + world.unlockXP + ' XP', {
        fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#546E7A'
      }));
    }

    if (unlocked) {
      container.setSize(cardW, cardH);
      container.setInteractive({ useHandCursor: true });
      var self = this;
      container.on('pointerover', function() {
        self.tweens.add({ targets: container, scaleX: 1.02, scaleY: 1.02, duration: 100 });
      });
      container.on('pointerout', function() {
        self.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 100 });
      });
      container.on('pointerup', function() {
        DAM.AudioSystem.playClick();
        self.showLevelSelect(world);
      });
    }
  }

  showLevelSelect(world) {
    var w = this.scale.width;
    var h = this.scale.height;

    var container = this.add.container(0, 0).setDepth(150);
    var overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(0, 0, w, h);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    container.add(overlay);

    var panelW = Math.min(w - 24, 400);
    var panelH = 380;
    var px = (w - panelW) / 2;
    var py = (h - panelH) / 2;

    var panel = this.add.graphics();
    panel.fillStyle(DAM.COLORS.UI_PANEL, 0.97);
    panel.fillRoundedRect(px, py, panelW, panelH, 16);
    panel.lineStyle(2, world.color, 0.6);
    panel.strokeRoundedRect(px, py, panelW, panelH, 16);
    container.add(panel);

    container.add(this.add.text(px + panelW/2, py + 16, world.name, {
      fontFamily: DAM.FONTS.TITLE, fontSize: '22px', color: '#FFFFFF'
    }).setOrigin(0.5, 0));
    container.add(this.add.text(px + panelW/2, py + 42, world.subtitle, {
      fontFamily: DAM.FONTS.BODY, fontSize: '13px', color: '#90CAF9'
    }).setOrigin(0.5, 0));

    var configs = DAM.LEVEL_CONFIGS['world' + world.id];
    var btnW = (panelW - 48) / 3;
    var btnH = 80;

    for (var i = 0; i < configs.length; i++) {
      var cfg = configs[i];
      var col = i % 3;
      var row = Math.floor(i / 3);
      var bx = px + 16 + col * (btnW + 8) + btnW/2;
      var by = py + 72 + row * (btnH + 8);

      var unlocked = DAM.SaveSystem.isLevelUnlocked(world.id, cfg.level);
      var levelData = DAM.SaveSystem.getLevelData(world.id, cfg.level);

      this.createLevelButton(container, bx, by, btnW, btnH, cfg, world, unlocked, levelData);
    }

    // Info button
    var infoBtn = DAM.UI.createButton(this, px + panelW/2 - 70, py + panelH - 36, 120, 32, 'DISCOVER', {
      color: DAM.COLORS.GOLD, fontSize: 12, textColor: '#5D4037'
    });
    infoBtn.on('pointerup', function() {
      DAM.Dialog.showEducational(this, world.genesis);
    }.bind(this));
    container.add(infoBtn);

    // Close button
    var closeBtn = DAM.UI.createButton(this, px + panelW/2 + 70, py + panelH - 36, 100, 32, 'CLOSE', {
      color: 0x37474F, fontSize: 12
    });
    closeBtn.on('pointerup', function() { container.destroy(); });
    container.add(closeBtn);
  }

  createLevelButton(container, x, y, w, h, config, world, unlocked, levelData) {
    var btn = this.add.container(x, y);
    var bg = this.add.graphics();
    if (unlocked) {
      bg.fillStyle(world.color, levelData ? 0.4 : 0.2);
      bg.fillRoundedRect(-w/2, 0, w, h, 10);
      bg.lineStyle(1, world.color, 0.5);
      bg.strokeRoundedRect(-w/2, 0, w, h, 10);
    } else {
      bg.fillStyle(0x263238, 0.3);
      bg.fillRoundedRect(-w/2, 0, w, h, 10);
    }
    btn.add(bg);

    btn.add(this.add.text(0, 14, String(config.level), {
      fontFamily: DAM.FONTS.TITLE, fontSize: '24px',
      color: unlocked ? '#FFFFFF' : '#455A64'
    }).setOrigin(0.5, 0));

    btn.add(this.add.text(0, 42, config.title, {
      fontFamily: DAM.FONTS.BODY, fontSize: '9px',
      color: unlocked ? '#90CAF9' : '#455A64'
    }).setOrigin(0.5, 0));

    if (levelData) {
      var stars = DAM.UI.createStars(this, 0, 60, 3, 7, levelData.stars);
      btn.add(stars);
    }

    if (!unlocked) {
      btn.add(this.add.text(0, 56, '🔒', { fontSize: '14px' }).setOrigin(0.5, 0));
    }

    container.add(btn);

    if (unlocked) {
      btn.setSize(w, h);
      btn.setInteractive({ useHandCursor: true });
      var self = this;
      btn.on('pointerup', function() {
        DAM.AudioSystem.playClick();
        self.cameras.main.fadeOut(300, 0, 0, 0);
        self.time.delayedCall(300, function() {
          self.scene.start('World' + world.id, { worldId: world.id, level: config.level });
        });
      });
    }
  }

  showAchievements() {
    var w = this.scale.width;
    var h = this.scale.height;
    var container = this.add.container(0, 0).setDepth(150);

    var overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(0, 0, w, h);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    container.add(overlay);

    var panelW = Math.min(w - 24, 440);
    var panelH = Math.min(h - 40, 500);
    var px = (w - panelW) / 2;
    var py = (h - panelH) / 2;

    var panel = this.add.graphics();
    panel.fillStyle(DAM.COLORS.UI_PANEL, 0.97);
    panel.fillRoundedRect(px, py, panelW, panelH, 16);
    panel.lineStyle(2, DAM.COLORS.GOLD, 0.4);
    panel.strokeRoundedRect(px, py, panelW, panelH, 16);
    container.add(panel);

    container.add(this.add.text(px + panelW/2, py + 16, 'ACHIEVEMENTS', {
      fontFamily: DAM.FONTS.TITLE, fontSize: '22px', color: '#FFC107'
    }).setOrigin(0.5, 0));

    var yOff = py + 50;
    for (var i = 0; i < DAM.ACHIEVEMENTS.length; i++) {
      if (yOff > py + panelH - 50) break;
      var ach = DAM.ACHIEVEMENTS[i];
      var earned = DAM.SaveSystem.hasAchievement(ach.id);

      var row = this.add.graphics();
      row.fillStyle(earned ? 0x1B5E20 : 0x263238, 0.3);
      row.fillRoundedRect(px + 12, yOff, panelW - 24, 34, 6);
      container.add(row);

      container.add(this.add.text(px + 20, yOff + 5, earned ? '✓' : '○', {
        fontFamily: DAM.FONTS.BODY, fontSize: '16px',
        color: earned ? '#4CAF50' : '#455A64', fontStyle: 'bold'
      }));

      container.add(this.add.text(px + 44, yOff + 4, ach.name, {
        fontFamily: DAM.FONTS.BODY, fontSize: '13px',
        color: earned ? '#FFFFFF' : '#78909C', fontStyle: 'bold'
      }));

      container.add(this.add.text(px + 44, yOff + 19, ach.desc, {
        fontFamily: DAM.FONTS.BODY, fontSize: '10px',
        color: earned ? '#A5D6A7' : '#546E7A'
      }));

      container.add(this.add.text(px + panelW - 20, yOff + 10, '+' + ach.xpReward + ' XP', {
        fontFamily: DAM.FONTS.BODY, fontSize: '10px',
        color: earned ? '#FFC107' : '#455A64'
      }).setOrigin(1, 0));

      yOff += 38;
    }

    var closeBtn = DAM.UI.createButton(this, px + panelW/2, py + panelH - 28, 100, 32, 'CLOSE', {
      color: 0x37474F, fontSize: 13
    });
    closeBtn.on('pointerup', function() { container.destroy(); });
    container.add(closeBtn);
  }
}

// ============================================================
// LEVEL COMPLETE SCENE
// ============================================================
class LevelCompleteScene extends Phaser.Scene {
  constructor() { super('LevelComplete'); }

  create(data) {
    var w = this.scale.width;
    var h = this.scale.height;

    this.resultData = data;
    var worldId = data.worldId;
    var level = data.level;
    var score = data.score;
    var maxScore = data.maxScore || 1000;
    var time = data.time || 0;

    var scoreRatio = Math.min(score / maxScore, 1);
    var stars = DAM.ProgressionSystem.calcStars(scoreRatio);
    var xpEarned = DAM.ProgressionSystem.calcXP(stars, worldId, level, time);

    var improved = DAM.SaveSystem.saveLevelResult(worldId, level, score, stars, time);
    var totalXP = DAM.SaveSystem.addXP(xpEarned);
    var achievements = DAM.ProgressionSystem.checkAchievements(worldId, level, stars, time);

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.BG_DARK, DAM.COLORS.BG_DARK, DAM.COLORS.BG_MID, DAM.COLORS.BG_MID, 1);
    bg.fillRect(0, 0, w, h);

    var world = DAM.WORLD_DATA[worldId - 1];

    // Title
    var titleText = stars >= 2 ? 'EXCELLENT!' : stars >= 1 ? 'WELL DONE!' : 'KEEP TRYING!';
    this.add.text(w/2, h * 0.08, titleText, {
      fontFamily: DAM.FONTS.TITLE, fontSize: Math.min(w * 0.09, 42) + 'px',
      color: stars >= 2 ? '#FFC107' : '#FFFFFF',
    }).setOrigin(0.5);

    this.add.text(w/2, h * 0.16, world.name + ' — Level ' + level, {
      fontFamily: DAM.FONTS.BODY, fontSize: '14px', color: '#90CAF9'
    }).setOrigin(0.5);

    // Stars
    var starContainer = DAM.UI.createStars(this, w/2, h * 0.26, 3, 28, stars);
    DAM.UI.animateStars(this, starContainer, stars, 200);

    // Score
    this.add.text(w/2, h * 0.38, 'SCORE: ' + score, {
      fontFamily: DAM.FONTS.BODY, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
    }).setOrigin(0.5);

    // XP earned
    var xpText = this.add.text(w/2, h * 0.45, '+' + xpEarned + ' XP', {
      fontFamily: DAM.FONTS.TITLE, fontSize: '28px', color: '#FFD700'
    }).setOrigin(0.5).setScale(0);
    this.tweens.add({
      targets: xpText, scaleX: 1, scaleY: 1, duration: 400,
      delay: 800, ease: 'Back.easeOut',
      onStart: function() { DAM.AudioSystem.playXP(); }
    });

    // Rank
    var rank = DAM.ProgressionSystem.getRank(totalXP);
    this.add.text(w/2, h * 0.52, rank.name + ' — ' + totalXP + ' XP total', {
      fontFamily: DAM.FONTS.BODY, fontSize: '13px', color: '#90CAF9'
    }).setOrigin(0.5);

    if (improved) {
      this.add.text(w/2, h * 0.56, 'NEW PERSONAL BEST!', {
        fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: '#4CAF50', fontStyle: 'bold'
      }).setOrigin(0.5);
    }

    // Achievement popup
    if (achievements.length > 0) {
      var achY = h * 0.61;
      for (var a = 0; a < achievements.length; a++) {
        var ach = achievements[a];
        var achContainer = this.add.container(w/2, achY + a * 36);
        var achBg = this.add.graphics();
        achBg.fillStyle(0x1B5E20, 0.6);
        achBg.fillRoundedRect(-120, -14, 240, 28, 8);
        achContainer.add(achBg);
        var achText = this.add.text(0, 0, '★ ' + ach.name + ' +' + ach.xpReward + 'XP', {
          fontFamily: DAM.FONTS.BODY, fontSize: '13px', color: '#FFC107', fontStyle: 'bold'
        }).setOrigin(0.5);
        achContainer.add(achText);
        achContainer.setScale(0);
        this.tweens.add({
          targets: achContainer, scaleX: 1, scaleY: 1, duration: 400,
          delay: 1200 + a * 300, ease: 'Back.easeOut'
        });
      }
    }

    // Buttons
    var btnY = h * 0.78;
    var configs = DAM.LEVEL_CONFIGS['world' + worldId];
    var hasNext = level < configs.length && DAM.SaveSystem.isLevelUnlocked(worldId, level + 1);

    if (hasNext) {
      var nextBtn = DAM.UI.createButton(this, w/2, btnY, 200, 48, 'NEXT LEVEL', {
        color: DAM.COLORS.SUCCESS, fontSize: 18, font: DAM.FONTS.TITLE, radius: 24
      });
      nextBtn.on('pointerup', function() {
        DAM.AudioSystem.playClick();
        this.cameras.main.fadeOut(300);
        this.time.delayedCall(300, function() {
          this.scene.start('World' + worldId, { worldId: worldId, level: level + 1 });
        }, [], this);
      }, this);
    }

    var retryBtn = DAM.UI.createButton(this, w/2 - (hasNext ? 80 : 0), btnY + (hasNext ? 50 : 0), 140, 40, 'RETRY', {
      color: DAM.COLORS.WATER, fontSize: 15
    });
    retryBtn.on('pointerup', function() {
      DAM.AudioSystem.playClick();
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(300, function() {
        this.scene.start('World' + worldId, { worldId: worldId, level: level });
      }, [], this);
    }, this);

    var backBtn = DAM.UI.createButton(this, w/2 + (hasNext ? 80 : 110), btnY + (hasNext ? 50 : 0), 140, 40, 'WORLDS', {
      color: 0x37474F, fontSize: 15
    });
    backBtn.on('pointerup', function() {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(300, function() { this.scene.start('WorldSelect'); }, [], this);
    }, this);

    // Discovery button
    var discBtn = DAM.UI.createButton(this, w/2, h * 0.92, 160, 32, 'DAY ' + world.genesis.day + ' DISCOVERY', {
      color: 0x1B5E20, fontSize: 11, border: 0x4CAF50
    });
    discBtn.on('pointerup', function() {
      DAM.Dialog.showEducational(this, world.genesis);
    }, this);

    // Play completion sound
    this.time.delayedCall(300, function() {
      DAM.AudioSystem.playLevelComplete();
    });

    this.cameras.main.fadeIn(400, 0, 0, 0);
  }
}

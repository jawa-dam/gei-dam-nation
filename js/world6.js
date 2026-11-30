// WORLD 6 — Dam Nation: Manage the complete hydraulic system to support life
class World6Scene extends Phaser.Scene {
  constructor() { super('World6'); }

  init(data) {
    this.worldId = 6;
    this.levelNum = data.level || 1;
    this.config = DAM.LEVEL_CONFIGS.world6[this.levelNum - 1];
  }

  create() {
    var w = this.scale.width;
    var h = this.scale.height;
    this.gameW = w;
    this.gameH = h;

    this.score = 0;
    this.timeLeft = this.config.timeLimit;
    this.gameOver = false;
    this.introShown = false;
    this.balanceTime = 0;
    this.balanceTarget = 15;

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.BG_DARK, DAM.COLORS.BG_DARK, 0x1B2838, 0x1B2838, 1);
    bg.fillRect(0, 0, w, h);

    // Setup zones
    this.zones = [];
    this.reservoir = { level: 70, maxLevel: 100, drainRate: 0 };
    var zoneNames = ['Farm', 'Town', 'Forest', 'Lake', 'Power', 'Village'];
    var zoneColors = [0x4CAF50, 0xFF9800, 0x2E7D32, 0x2196F3, 0x9C27B0, 0xE91E63];
    var zoneIcons = ['plant', 'house', 'tree', 'wave', 'bolt', 'people'];
    var numZones = this.config.zones;

    var zoneW = Math.min((w - 32) / Math.min(numZones, 3), 120);
    var zoneH = 100;
    var rows = Math.ceil(numZones / 3);
    var zonesPerRow = Math.min(numZones, 3);
    var startY = 100;

    for (var i = 0; i < numZones; i++) {
      var row = Math.floor(i / 3);
      var col = i % 3;
      var zonesInRow = Math.min(numZones - row * 3, 3);
      var rowStartX = (w - zonesInRow * (zoneW + 8)) / 2;
      var zx = rowStartX + col * (zoneW + 8) + zoneW / 2;
      var zy = startY + row * (zoneH + 50);

      var zone = {
        x: zx, y: zy,
        width: zoneW, height: zoneH,
        name: zoneNames[i],
        color: zoneColors[i],
        waterLevel: 50,
        targetMin: 35,
        targetMax: 75,
        flowRate: 0,
        drainRate: 0.8 + Math.random() * 0.5 * this.config.complexity,
        satisfied: false,
        gfx: this.add.graphics(),
        nameText: null,
        levelText: null,
      };

      // Zone name
      zone.nameText = this.add.text(zx, zy - 12, zone.name, {
        fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: '#FFFFFF', fontStyle: 'bold'
      }).setOrigin(0.5);

      // Zone level text
      zone.levelText = this.add.text(zx, zy + zoneH + 2, '50%', {
        fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#90CAF9'
      }).setOrigin(0.5, 0);

      // Flow control — tap to increase flow from reservoir
      var zoneZone = this.add.zone(zx, zy + zoneH / 2, zoneW, zoneH)
        .setInteractive({ useHandCursor: true });
      var self = this;
      (function(z) {
        zoneZone.on('pointerdown', function() {
          if (self.gameOver || !self.introShown) return;
          z.flowRate = 8;
          DAM.AudioSystem.playDrop();
        });
        zoneZone.on('pointerup', function() { z.flowRate = 0; });
        zoneZone.on('pointerout', function() { z.flowRate = 0; });
      })(zone);

      this.zones.push(zone);
    }

    // Reservoir display
    this.reservoirGfx = this.add.graphics();
    var resY = h - 80;
    this.reservoirY = resY;

    this.reservoirLabel = this.add.text(w / 2, resY - 14, 'RESERVOIR', {
      fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#90CAF9', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.reservoirText = this.add.text(w / 2, resY + 32, '70%', {
      fontFamily: DAM.FONTS.BODY, fontSize: '14px', color: '#64B5F6', fontStyle: 'bold'
    }).setOrigin(0.5);

    // Balance indicator
    this.balanceGfx = this.add.graphics();
    this.balanceText = this.add.text(w / 2, 62, 'Balance: 0/' + this.balanceTarget + 's', {
      fontFamily: DAM.FONTS.BODY, fontSize: '13px', color: '#FFC107', fontStyle: 'bold'
    }).setOrigin(0.5);

    // Events
    this.eventTimer = 0;
    this.eventInterval = 10 / this.config.complexity;
    this.activeEvent = null;
    this.eventText = this.add.text(w / 2, h - 110, '', {
      fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: '#FF9800', fontStyle: 'bold'
    }).setOrigin(0.5);

    // HUD
    var self2 = this;
    this.hud = DAM.HUD.create(this, {
      timer: true,
      levelTitle: 'W6-L' + this.levelNum,
      goalLabel: 'Balance',
      onBack: function() {
        self2.gameOver = true;
        self2.scene.start('WorldSelect');
      },
      onHint: function() {
        DAM.Dialog.show(self2, 'Tap and hold on a zone to send water from the reservoir! Keep all zones in the green range!');
      }
    });

    // Intro
    this.time.delayedCall(300, function() {
      DAM.Dialog.show(self2, DAM.WILBERT_LINES.worldIntro[6], {
        onClose: function() { self2.introShown = true; }
      });
    });

    this.cameras.main.fadeIn(400);
  }

  drawZones() {
    for (var i = 0; i < this.zones.length; i++) {
      var z = this.zones[i];
      z.gfx.clear();

      var zx = z.x - z.width / 2;
      var zy = z.y;

      // Container
      z.gfx.fillStyle(0x1B2838, 0.8);
      z.gfx.fillRoundedRect(zx, zy, z.width, z.height, 8);

      // Water fill
      var fillPct = z.waterLevel / 100;
      var fillH = z.height * fillPct;
      var inRange = z.waterLevel >= z.targetMin && z.waterLevel <= z.targetMax;
      var fillColor = inRange ? z.color : (z.waterLevel < z.targetMin ? 0xF44336 : 0xFF9800);

      z.gfx.fillStyle(fillColor, 0.5);
      z.gfx.fillRect(zx + 2, zy + z.height - fillH, z.width - 4, fillH);

      // Target range indicators
      var minY = zy + z.height - z.height * (z.targetMin / 100);
      var maxY = zy + z.height - z.height * (z.targetMax / 100);
      z.gfx.fillStyle(DAM.COLORS.SUCCESS, 0.15);
      z.gfx.fillRect(zx + 2, maxY, z.width - 4, minY - maxY);

      z.gfx.lineStyle(1, DAM.COLORS.SUCCESS, 0.5);
      z.gfx.lineBetween(zx, minY, zx + z.width, minY);
      z.gfx.lineBetween(zx, maxY, zx + z.width, maxY);

      // Border
      z.gfx.lineStyle(2, inRange ? DAM.COLORS.SUCCESS : DAM.COLORS.DANGER, 0.7);
      z.gfx.strokeRoundedRect(zx, zy, z.width, z.height, 8);

      // Status dot
      z.gfx.fillStyle(inRange ? DAM.COLORS.SUCCESS : DAM.COLORS.DANGER, 1);
      z.gfx.fillCircle(zx + z.width - 10, zy + 10, 5);

      z.levelText.setText(Math.floor(z.waterLevel) + '%');
      z.levelText.setColor(inRange ? '#4CAF50' : '#F44336');
    }
  }

  drawReservoir() {
    this.reservoirGfx.clear();
    var w = this.gameW;
    var barW = w - 80;
    var barH = 24;
    var barX = 40;
    var barY = this.reservoirY;

    this.reservoirGfx.fillStyle(0x263238, 0.7);
    this.reservoirGfx.fillRoundedRect(barX, barY, barW, barH, 6);

    var fillPct = this.reservoir.level / this.reservoir.maxLevel;
    var fillColor = fillPct > 0.3 ? DAM.COLORS.WATER : DAM.COLORS.DANGER;
    this.reservoirGfx.fillStyle(fillColor, 0.8);
    this.reservoirGfx.fillRoundedRect(barX + 2, barY + 2, (barW - 4) * fillPct, barH - 4, 4);

    this.reservoirGfx.lineStyle(1, DAM.COLORS.UI_BORDER, 0.5);
    this.reservoirGfx.strokeRoundedRect(barX, barY, barW, barH, 6);

    this.reservoirText.setText(Math.floor(this.reservoir.level) + '%');
  }

  update(time, delta) {
    if (this.gameOver || !this.introShown) return;
    var dt = delta / 1000;

    this.timeLeft -= dt;
    this.hud.updateTimer(this.timeLeft);
    if (this.timeLeft <= 0) { this.endLevel(); return; }

    // Natural drain of zones
    var allInRange = true;
    for (var i = 0; i < this.zones.length; i++) {
      var z = this.zones[i];

      // Drain naturally
      z.waterLevel -= z.drainRate * dt;

      // Fill from reservoir if tapped
      if (z.flowRate > 0 && this.reservoir.level > 0) {
        var transfer = z.flowRate * dt;
        transfer = Math.min(transfer, this.reservoir.level);
        z.waterLevel += transfer;
        this.reservoir.level -= transfer * 0.5;
      }

      z.waterLevel = Phaser.Math.Clamp(z.waterLevel, 0, 100);

      if (z.waterLevel < z.targetMin || z.waterLevel > z.targetMax) {
        allInRange = false;
      }
    }

    // Reservoir refills slowly
    this.reservoir.level += 1.5 * dt;
    this.reservoir.level = Math.min(this.reservoir.level, this.reservoir.maxLevel);

    // Events
    this.eventTimer += dt;
    if (this.eventTimer >= this.eventInterval && !this.activeEvent) {
      this.eventTimer = 0;
      this.triggerEvent();
    }
    this.processEvent(dt);

    // Balance tracking
    if (allInRange) {
      this.balanceTime += dt;
      this.score += Math.floor(dt * 20);
    } else {
      this.balanceTime = Math.max(0, this.balanceTime - dt * 0.5);
    }

    this.hud.updateScore(this.score);
    this.hud.updateGoal('Balance', Math.floor(this.balanceTime) + '/' + this.balanceTarget + 's');
    this.balanceText.setText('Balance: ' + Math.floor(this.balanceTime) + '/' + this.balanceTarget + 's');
    this.balanceText.setColor(allInRange ? '#4CAF50' : '#F44336');

    this.drawZones();
    this.drawReservoir();
    this.drawBalance();

    // Win condition
    if (this.balanceTime >= this.balanceTarget) {
      this.score += Math.floor(this.timeLeft * 15);
      this.endLevel();
    }
  }

  drawBalance() {
    this.balanceGfx.clear();
    var w = this.gameW;
    var barW = w * 0.5;
    var barX = (w - barW) / 2;
    var barY = 76;

    this.balanceGfx.fillStyle(0x263238, 0.5);
    this.balanceGfx.fillRoundedRect(barX, barY, barW, 8, 4);

    var pct = Math.min(this.balanceTime / this.balanceTarget, 1);
    this.balanceGfx.fillStyle(pct >= 1 ? DAM.COLORS.GOLD : DAM.COLORS.SUCCESS, 0.8);
    this.balanceGfx.fillRoundedRect(barX, barY, barW * pct, 8, 4);
  }

  triggerEvent() {
    if (this.zones.length === 0) return;
    var events = [
      { type: 'drought', desc: 'DROUGHT! A zone is drying fast!', effect: function(z) { z.drainRate *= 2.5; } },
      { type: 'rain', desc: 'RAIN! Reservoir filling up!', effect: function(z, r) { r.level = Math.min(r.level + 25, 100); } },
      { type: 'flood', desc: 'FLOOD WARNING! Water surging!', effect: function(z) { z.waterLevel = Math.min(z.waterLevel + 30, 100); } },
      { type: 'demand', desc: 'HIGH DEMAND! Zone needs more water!', effect: function(z) { z.targetMin += 10; } },
    ];

    var event = events[Math.floor(Math.random() * events.length)];
    var targetZone = this.zones[Math.floor(Math.random() * this.zones.length)];

    event.effect(targetZone, this.reservoir);
    this.activeEvent = { type: event.type, timer: 3, zone: targetZone };
    this.eventText.setText(event.desc);

    // Flash effect
    this.cameras.main.flash(200, 255, 152, 0, true);
  }

  processEvent(dt) {
    if (!this.activeEvent) return;
    this.activeEvent.timer -= dt;
    if (this.activeEvent.timer <= 0) {
      this.activeEvent = null;
      this.eventText.setText('');
    }
  }

  endLevel() {
    this.gameOver = true;
    var self = this;
    DAM.AudioSystem.playSuccess();
    this.time.delayedCall(500, function() {
      self.scene.start('LevelComplete', {
        worldId: self.worldId,
        level: self.levelNum,
        score: self.score,
        maxScore: self.balanceTarget * 20 + self.config.timeLimit * 15,
        time: self.config.timeLimit - self.timeLeft,
      });
    });
  }
}

// WORLD 4 — The Gates: Control water flow with precise timing
class World4Scene extends Phaser.Scene {
  constructor() { super('World4'); }

  init(data) {
    this.worldId = 4;
    this.levelNum = data.level || 1;
    this.config = DAM.LEVEL_CONFIGS.world4[this.levelNum - 1];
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

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.BG_DARK, DAM.COLORS.BG_DARK, 0x1a237e, 0x1a237e, 1);
    bg.fillRect(0, 0, w, h);

    // Setup gates and targets
    this.gates = [];
    this.targets = [];
    this.waterFlows = [];

    var numGates = this.config.gates;
    var numTargets = this.config.targets;
    var gateAreaTop = 100;
    var gateAreaBottom = h - 100;
    var gateSpacing = (gateAreaBottom - gateAreaTop) / (numGates + 1);

    // River channel
    this.riverGfx = this.add.graphics();
    var channelX = 60;
    var channelW = w - 120;

    // Create gates
    for (var i = 0; i < numGates; i++) {
      var gy = gateAreaTop + (i + 1) * gateSpacing;
      var gate = {
        x: channelX + (i + 1) * (channelW / (numGates + 1)),
        y: gy,
        open: false,
        waterThrough: 0,
        maxWater: 100,
        flowRate: 1.5 * this.config.speed,
        gfx: this.add.graphics(),
        label: this.add.text(0, 0, '', { fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: '#FFFFFF' }).setOrigin(0.5),
      };
      this.gates.push(gate);

      // Gate tap zone
      var zone = this.add.zone(gate.x, gate.y, 60, 60).setInteractive({ useHandCursor: true });
      var self = this;
      (function(g, idx) {
        zone.on('pointerdown', function() {
          if (self.gameOver || !self.introShown) return;
          g.open = !g.open;
          DAM.AudioSystem.playGate();
          self.drawGates();
        });
      })(gate, i);
    }

    // Create targets (containers to fill)
    var targetY = h - 70;
    var targetSpacing = channelW / (numTargets + 1);
    for (var t = 0; t < numTargets; t++) {
      var tx = channelX + (t + 1) * targetSpacing;
      var target = {
        x: tx,
        y: targetY,
        currentLevel: 0,
        targetLevel: 60 + Math.random() * 40,
        tolerance: 15,
        width: 44,
        height: 50,
        filled: false,
        gfx: this.add.graphics(),
        labelGfx: this.add.text(tx, targetY - 30, '', { fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#FFD700' }).setOrigin(0.5),
      };
      this.targets.push(target);
    }

    // Water particles layer
    this.particleGfx = this.add.graphics();

    this.drawRiver();
    this.drawGates();
    this.drawTargets();

    // HUD
    var self2 = this;
    this.hud = DAM.HUD.create(this, {
      timer: true,
      levelTitle: 'W4-L' + this.levelNum,
      goalLabel: 'Filled',
      onBack: function() {
        self2.gameOver = true;
        self2.scene.start('WorldSelect');
      },
      onHint: function() {
        DAM.Dialog.show(self2, 'Tap gates to open and close them! Fill each container to its target level — look for the gold line!');
      }
    });

    // Intro
    this.time.delayedCall(300, function() {
      DAM.Dialog.show(self2, DAM.WILBERT_LINES.worldIntro[4], {
        onClose: function() { self2.introShown = true; }
      });
    });

    this.cameras.main.fadeIn(400);
  }

  drawRiver() {
    this.riverGfx.clear();
    var w = this.gameW;
    var h = this.gameH;

    // Main channel
    this.riverGfx.fillStyle(DAM.COLORS.WATER_DARK, 0.4);
    this.riverGfx.fillRect(40, 80, w - 80, h - 160);
    this.riverGfx.lineStyle(2, DAM.COLORS.WATER, 0.3);
    this.riverGfx.strokeRect(40, 80, w - 80, h - 160);

    // Flow lines
    this.riverGfx.lineStyle(1, DAM.COLORS.WATER_LIGHT, 0.15);
    for (var i = 0; i < 8; i++) {
      var y = 100 + i * ((h - 200) / 8);
      this.riverGfx.lineBetween(50, y, w - 50, y);
    }
  }

  drawGates() {
    for (var i = 0; i < this.gates.length; i++) {
      var gate = this.gates[i];
      gate.gfx.clear();

      // Gate structure
      gate.gfx.fillStyle(0x37474F, 1);
      gate.gfx.fillRect(gate.x - 25, gate.y - 20, 50, 40);

      if (gate.open) {
        // Open gate
        gate.gfx.fillStyle(DAM.COLORS.WATER, 0.6);
        gate.gfx.fillRect(gate.x - 15, gate.y - 10, 30, 20);
        gate.gfx.fillStyle(DAM.COLORS.SUCCESS, 1);
        gate.gfx.fillCircle(gate.x, gate.y - 24, 6);
        gate.label.setText('OPEN').setColor('#4CAF50');
      } else {
        // Closed gate
        gate.gfx.fillStyle(DAM.COLORS.STONE_DARK, 1);
        gate.gfx.fillRect(gate.x - 15, gate.y - 10, 30, 20);
        gate.gfx.lineStyle(2, DAM.COLORS.STONE, 0.8);
        gate.gfx.lineBetween(gate.x - 15, gate.y, gate.x + 15, gate.y);
        gate.gfx.fillStyle(DAM.COLORS.DANGER, 1);
        gate.gfx.fillCircle(gate.x, gate.y - 24, 6);
        gate.label.setText('SHUT').setColor('#F44336');
      }

      gate.label.setPosition(gate.x, gate.y + 28);

      // Gate frame
      gate.gfx.lineStyle(2, DAM.COLORS.STONE, 0.8);
      gate.gfx.strokeRect(gate.x - 25, gate.y - 20, 50, 40);
    }
  }

  drawTargets() {
    for (var i = 0; i < this.targets.length; i++) {
      var target = this.targets[i];
      target.gfx.clear();

      var tx = target.x - target.width / 2;
      var ty = target.y;

      // Container
      target.gfx.fillStyle(0x263238, 0.8);
      target.gfx.fillRoundedRect(tx, ty, target.width, target.height, { tl: 0, tr: 0, bl: 8, br: 8 });

      // Water fill
      var fillPct = Math.min(target.currentLevel / 100, 1);
      var fillH = target.height * fillPct;
      var withinTarget = Math.abs(target.currentLevel - target.targetLevel) <= target.tolerance;
      var overFilled = target.currentLevel > target.targetLevel + target.tolerance;

      var fillColor = overFilled ? DAM.COLORS.DANGER : (withinTarget ? DAM.COLORS.SUCCESS : DAM.COLORS.WATER);
      target.gfx.fillStyle(fillColor, 0.7);
      target.gfx.fillRect(tx + 2, ty + target.height - fillH, target.width - 4, fillH);

      // Target line
      var targetLineY = ty + target.height - (target.height * target.targetLevel / 100);
      target.gfx.lineStyle(2, DAM.COLORS.GOLD, 0.9);
      target.gfx.lineBetween(tx - 4, targetLineY, tx + target.width + 4, targetLineY);

      // Border
      target.gfx.lineStyle(2, withinTarget ? DAM.COLORS.SUCCESS : DAM.COLORS.UI_BORDER, 0.8);
      target.gfx.strokeRoundedRect(tx, ty, target.width, target.height, { tl: 0, tr: 0, bl: 8, br: 8 });

      // Percentage label
      target.labelGfx.setText(Math.floor(target.currentLevel) + '%');
      target.labelGfx.setColor(withinTarget ? '#4CAF50' : '#FFD700');

      if (withinTarget && !target.filled) {
        target.filled = true;
        this.score += 200;
        DAM.AudioSystem.playSuccess();
        DAM.Water.splashEffect(this, target.x, target.y, 8, DAM.COLORS.SUCCESS);
      }
    }
  }

  update(time, delta) {
    if (this.gameOver || !this.introShown) return;
    var dt = delta / 1000;

    this.timeLeft -= dt;
    this.hud.updateTimer(this.timeLeft);
    if (this.timeLeft <= 0) { this.endLevel(); return; }

    // Water flow through open gates
    this.particleGfx.clear();
    for (var i = 0; i < this.gates.length; i++) {
      var gate = this.gates[i];
      if (gate.open) {
        gate.waterThrough += gate.flowRate * dt;

        // Fill nearest target
        var nearestTarget = null;
        var nearestDist = Infinity;
        for (var t = 0; t < this.targets.length; t++) {
          var dist = Math.abs(this.targets[t].x - gate.x);
          if (dist < nearestDist) {
            nearestDist = dist;
            nearestTarget = this.targets[t];
          }
        }

        if (nearestTarget && nearestTarget.currentLevel < 100) {
          nearestTarget.currentLevel += gate.flowRate * dt * 2;
          nearestTarget.currentLevel = Math.min(nearestTarget.currentLevel, 100);

          // Water particles flowing to target
          this.particleGfx.fillStyle(DAM.COLORS.WATER_LIGHT, 0.6);
          var px = gate.x + (Math.random() - 0.5) * 20;
          var py = gate.y + 20 + Math.random() * (nearestTarget.y - gate.y - 40);
          this.particleGfx.fillCircle(px, py, 2 + Math.random() * 3);
        }
      }
    }

    this.drawTargets();

    // Check if all targets filled correctly
    var allFilled = true;
    var filledCount = 0;
    for (var j = 0; j < this.targets.length; j++) {
      if (this.targets[j].filled) filledCount++;
      else allFilled = false;
    }
    this.hud.updateGoal('Filled', filledCount + '/' + this.targets.length);
    this.hud.updateScore(this.score);

    if (allFilled) {
      this.score += Math.floor(this.timeLeft * 15);
      this.endLevel();
    }
  }

  endLevel() {
    this.gameOver = true;
    var self = this;
    this.time.delayedCall(500, function() {
      self.scene.start('LevelComplete', {
        worldId: self.worldId,
        level: self.levelNum,
        score: self.score,
        maxScore: self.targets.length * 200 + self.config.timeLimit * 15,
        time: self.config.timeLimit - self.timeLeft,
      });
    });
  }
}

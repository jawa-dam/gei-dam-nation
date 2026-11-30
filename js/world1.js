// WORLD 1 — Water Separation: Sort colored drops into matching basins
class World1Scene extends Phaser.Scene {
  constructor() { super('World1'); }

  init(data) {
    this.worldId = 1;
    this.levelNum = data.level || 1;
    this.config = DAM.LEVEL_CONFIGS.world1[this.levelNum - 1];
  }

  create() {
    var w = this.scale.width;
    var h = this.scale.height;
    this.gameW = w;
    this.gameH = h;

    this.score = 0;
    this.maxScore = 0;
    this.timeLeft = this.config.timeLimit;
    this.gameOver = false;
    this.drops = [];
    this.spawnTimer = 0;
    this.spawnInterval = 1.2 / this.config.speed;
    this.totalDrops = 0;
    this.correctDrops = 0;
    this.introShown = false;

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.SKY_TOP, DAM.COLORS.SKY_TOP, DAM.COLORS.BG_MID, DAM.COLORS.BG_MID, 1);
    bg.fillRect(0, 0, w, h);

    // Basin area
    this.basins = [];
    var numBasins = this.config.basins;
    var basinW = (w - 32) / numBasins;
    var basinH = 60;
    var basinY = h - basinH - 8;

    for (var i = 0; i < numBasins; i++) {
      var bx = 16 + i * basinW;
      var color = DAM.Water.STREAM_COLORS[i];
      var lightColor = DAM.Water.STREAM_COLORS_LIGHT[i];

      var basin = this.add.graphics();
      basin.fillStyle(color, 0.3);
      basin.fillRoundedRect(bx, basinY, basinW - 4, basinH, { tl: 0, tr: 0, bl: 12, br: 12 });
      basin.lineStyle(2, color, 0.7);
      basin.strokeRoundedRect(bx, basinY, basinW - 4, basinH, { tl: 0, tr: 0, bl: 12, br: 12 });

      // Basin label dot
      var dot = this.add.graphics();
      dot.fillStyle(lightColor, 1);
      dot.fillCircle(bx + (basinW - 4) / 2, basinY + basinH / 2, 10);

      this.basins.push({ x: bx, y: basinY, w: basinW - 4, h: basinH, color: color, index: i });
    }

    // Water surface effect at basin level
    this.waterSurface = this.add.graphics();

    // HUD
    var self = this;
    this.hud = DAM.HUD.create(this, {
      timer: true,
      levelTitle: 'W1-L' + this.levelNum,
      goalLabel: 'Sorted',
      onBack: function() {
        self.gameOver = true;
        self.scene.start('WorldSelect');
      },
      onHint: function() {
        var hints = DAM.WILBERT_LINES.hint;
        DAM.Dialog.show(self, hints[Math.floor(Math.random() * hints.length)]);
      }
    });

    // Wilbert intro
    this.time.delayedCall(300, function() {
      DAM.Dialog.show(self, DAM.WILBERT_LINES.worldIntro[1], {
        onClose: function() { self.introShown = true; }
      });
    });

    // Water flow ambient
    this.waterSound = DAM.AudioSystem.playWaterFlow(2);

    this.cameras.main.fadeIn(400);
  }

  update(time, delta) {
    if (this.gameOver || !this.introShown) return;
    var dt = delta / 1000;
    var w = this.gameW;
    var h = this.gameH;

    // Timer
    this.timeLeft -= dt;
    this.hud.updateTimer(this.timeLeft);
    if (this.timeLeft <= 0) { this.endLevel(); return; }

    // Spawn drops
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnDrop();
    }

    // Update drops
    var fallSpeed = 80 * this.config.speed + 20;
    for (var i = this.drops.length - 1; i >= 0; i--) {
      var drop = this.drops[i];
      if (drop.caught) continue;

      if (!drop.dragging) {
        drop.container.y += fallSpeed * dt;
      }

      // Check if reached basin level
      if (drop.container.y >= h - 68 - 20 && !drop.scored) {
        drop.scored = true;
        this.checkDrop(drop);
      }

      // Remove if off screen
      if (drop.container.y > h + 20) {
        drop.container.destroy();
        this.drops.splice(i, 1);
      }
    }

    // Water surface animation
    this.waterSurface.clear();
    var basinY = h - 68;
    DAM.Water.drawWaterSurface(this.waterSurface, 0, basinY - 4, w, 12, time / 1000, DAM.COLORS.WATER);
  }

  spawnDrop() {
    var w = this.gameW;
    var numColors = this.config.basins;
    var colorIdx = Math.floor(Math.random() * numColors);
    var color = DAM.Water.STREAM_COLORS[colorIdx];
    var lightColor = DAM.Water.STREAM_COLORS_LIGHT[colorIdx];

    var x = 30 + Math.random() * (w - 60);
    var container = this.add.container(x, -20);

    var gfx = this.add.graphics();
    gfx.fillStyle(color, 0.9);
    gfx.fillCircle(0, 0, 18);
    gfx.fillStyle(lightColor, 0.6);
    gfx.fillCircle(0, -2, 14);
    gfx.fillStyle(0xFFFFFF, 0.4);
    gfx.fillCircle(-5, -6, 5);
    container.add(gfx);

    container.setSize(44, 44);
    container.setInteractive({ draggable: true, useHandCursor: true });

    var drop = {
      container: container,
      colorIdx: colorIdx,
      color: color,
      dragging: false,
      caught: false,
      scored: false,
    };

    var self = this;
    container.on('dragstart', function() {
      drop.dragging = true;
      container.setScale(1.2);
    });
    container.on('drag', function(pointer, dragX) {
      container.x = Phaser.Math.Clamp(dragX, 20, w - 20);
    });
    container.on('dragend', function() {
      drop.dragging = false;
      container.setScale(1);
    });

    this.drops.push(drop);
    this.totalDrops++;
    this.maxScore += 100;
  }

  checkDrop(drop) {
    var dropX = drop.container.x;
    var matched = false;

    for (var i = 0; i < this.basins.length; i++) {
      var basin = this.basins[i];
      if (dropX >= basin.x && dropX <= basin.x + basin.w) {
        if (i === drop.colorIdx) {
          // Correct!
          this.score += 100;
          this.correctDrops++;
          matched = true;
          DAM.AudioSystem.playCollect();
          DAM.Water.splashEffect(this, drop.container.x, drop.container.y, 6, drop.color);

          // Flash basin
          var flash = this.add.graphics();
          flash.fillStyle(drop.color, 0.4);
          flash.fillRoundedRect(basin.x, basin.y, basin.w, basin.h, 12);
          this.tweens.add({ targets: flash, alpha: 0, duration: 300, onComplete: function() { flash.destroy(); } });
        } else {
          // Wrong basin
          DAM.AudioSystem.playDrop();
        }
        break;
      }
    }

    drop.caught = true;
    this.tweens.add({
      targets: drop.container, alpha: 0, scaleX: 0.3, scaleY: 0.3,
      duration: 200, onComplete: function() { drop.container.destroy(); }
    });

    this.hud.updateScore(this.score);
    this.hud.updateGoal('Sorted', this.correctDrops + '/' + this.totalDrops);
  }

  endLevel() {
    this.gameOver = true;
    if (this.waterSound) this.waterSound.stop();

    var self = this;
    this.time.delayedCall(500, function() {
      self.scene.start('LevelComplete', {
        worldId: self.worldId,
        level: self.levelNum,
        score: self.score,
        maxScore: Math.max(self.maxScore, 1),
        time: self.config.timeLimit - self.timeLeft,
      });
    });
  }
}

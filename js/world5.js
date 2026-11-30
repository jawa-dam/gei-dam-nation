// WORLD 5 — The Waterwheel: Position wheels in flowing water to generate power
class World5Scene extends Phaser.Scene {
  constructor() { super('World5'); }

  init(data) {
    this.worldId = 5;
    this.levelNum = data.level || 1;
    this.config = DAM.LEVEL_CONFIGS.world5[this.levelNum - 1];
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
    this.totalPower = 0;
    this.powerTarget = this.config.powerTarget;

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(0x1a0a2e, 0x1a0a2e, 0x2d1b4e, 0x2d1b4e, 1);
    bg.fillRect(0, 0, w, h);

    // Water sources (flowing streams)
    this.sources = [];
    var numSources = this.config.sources;
    for (var s = 0; s < numSources; s++) {
      var sourceY = 110 + s * ((h - 200) / Math.max(numSources - 1, 1));
      this.sources.push({
        x: 0,
        y: sourceY,
        width: w,
        height: 40 + Math.random() * 20,
        speed: 60 + Math.random() * 40,
        particles: [],
      });
    }

    // Water wheels (draggable)
    this.wheels = [];
    var numWheels = this.config.wheels;
    var wheelSize = 32;
    var wheelStartX = w / 2;
    var wheelStartY = h - 60;

    for (var i = 0; i < numWheels; i++) {
      var wx = wheelStartX - (numWheels - 1) * 40 / 2 + i * 40;
      var container = this.add.container(wx, wheelStartY);

      var wheelGfx = this.add.graphics();
      this.drawWheel(wheelGfx, 0, 0, wheelSize, 0);
      container.add(wheelGfx);

      var label = this.add.text(0, wheelSize + 8, '0', {
        fontFamily: DAM.FONTS.BODY, fontSize: '11px', color: '#CE93D8', fontStyle: 'bold'
      }).setOrigin(0.5);
      container.add(label);

      container.setSize(wheelSize * 2 + 10, wheelSize * 2 + 10);
      container.setInteractive({ draggable: true, useHandCursor: true });

      var wheel = {
        container: container,
        gfx: wheelGfx,
        label: label,
        size: wheelSize,
        spinning: false,
        spinSpeed: 0,
        angle: 0,
        power: 0,
        inStream: false,
      };

      var self = this;
      container.on('drag', function(pointer, dragX, dragY) {
        this.x = Phaser.Math.Clamp(dragX, 40, w - 40);
        this.y = Phaser.Math.Clamp(dragY, 90, h - 30);
      });

      this.wheels.push(wheel);
    }

    // Graphics layers
    this.streamGfx = this.add.graphics();
    this.particleGfx = this.add.graphics();

    // Power meter
    this.powerGfx = this.add.graphics();
    this.powerText = this.add.text(w / 2, 76, '0 / ' + this.powerTarget, {
      fontFamily: DAM.FONTS.BODY, fontSize: '14px', color: '#CE93D8', fontStyle: 'bold'
    }).setOrigin(0.5);

    // HUD
    var self2 = this;
    this.hud = DAM.HUD.create(this, {
      timer: true,
      levelTitle: 'W5-L' + this.levelNum,
      goalLabel: 'Power',
      onBack: function() {
        self2.gameOver = true;
        self2.scene.start('WorldSelect');
      },
      onHint: function() {
        DAM.Dialog.show(self2, 'Drag the waterwheels into the flowing streams! Stronger flow = more power!');
      }
    });

    // Disclaimer for World 5
    this.time.delayedCall(300, function() {
      var introText = DAM.WILBERT_LINES.worldIntro[5] + '\n\n' +
        (DAM.WORLD_DATA[4].disclaimer || '');
      DAM.Dialog.show(self2, introText, {
        onClose: function() { self2.introShown = true; },
        tall: true
      });
    });

    this.cameras.main.fadeIn(400);
  }

  drawWheel(gfx, x, y, size, angle) {
    gfx.clear();
    var spokes = 8;

    // Outer ring
    gfx.lineStyle(4, 0x9C27B0, 0.9);
    gfx.strokeCircle(x, y, size);

    // Hub
    gfx.fillStyle(0x7B1FA2, 1);
    gfx.fillCircle(x, y, 8);

    // Spokes
    gfx.lineStyle(3, 0xCE93D8, 0.8);
    for (var i = 0; i < spokes; i++) {
      var a = angle + (Math.PI * 2 / spokes) * i;
      gfx.lineBetween(
        x + Math.cos(a) * 8, y + Math.sin(a) * 8,
        x + Math.cos(a) * size, y + Math.sin(a) * size
      );
    }

    // Paddle ends
    gfx.fillStyle(0xAB47BC, 1);
    for (var j = 0; j < spokes; j++) {
      var a2 = angle + (Math.PI * 2 / spokes) * j;
      gfx.fillCircle(x + Math.cos(a2) * size, y + Math.sin(a2) * size, 5);
    }
  }

  drawPowerMeter() {
    this.powerGfx.clear();
    var w = this.gameW;
    var barW = w - 80;
    var barH = 12;
    var barX = 40;
    var barY = 60;

    // Background
    this.powerGfx.fillStyle(0x263238, 0.6);
    this.powerGfx.fillRoundedRect(barX, barY, barW, barH, 6);

    // Fill
    var pct = Math.min(this.totalPower / this.powerTarget, 1);
    var fillColor = pct >= 1 ? DAM.COLORS.SUCCESS : 0x9C27B0;
    this.powerGfx.fillStyle(fillColor, 0.9);
    this.powerGfx.fillRoundedRect(barX, barY, barW * pct, barH, 6);

    // Border
    this.powerGfx.lineStyle(1, 0xCE93D8, 0.5);
    this.powerGfx.strokeRoundedRect(barX, barY, barW, barH, 6);

    // Target marker
    this.powerText.setText(Math.floor(this.totalPower) + ' / ' + this.powerTarget);
  }

  update(time, delta) {
    if (this.gameOver || !this.introShown) return;
    var dt = delta / 1000;
    var t = time / 1000;

    this.timeLeft -= dt;
    this.hud.updateTimer(this.timeLeft);
    if (this.timeLeft <= 0) { this.endLevel(); return; }

    // Draw streams
    this.streamGfx.clear();
    this.particleGfx.clear();

    for (var s = 0; s < this.sources.length; s++) {
      var source = this.sources[s];
      var sy = source.y;
      var sh = source.height;

      // Animated stream
      this.streamGfx.fillStyle(DAM.COLORS.WATER, 0.3);
      this.streamGfx.beginPath();
      this.streamGfx.moveTo(0, sy);
      for (var x = 0; x <= this.gameW; x += 4) {
        var wave = Math.sin((x - t * source.speed) * 0.03) * 5;
        this.streamGfx.lineTo(x, sy + wave);
      }
      this.streamGfx.lineTo(this.gameW, sy + sh);
      for (var x2 = this.gameW; x2 >= 0; x2 -= 4) {
        var wave2 = Math.sin((x2 - t * source.speed) * 0.04) * 4;
        this.streamGfx.lineTo(x2, sy + sh + wave2);
      }
      this.streamGfx.closePath();
      this.streamGfx.fillPath();

      // Stream particles
      this.particleGfx.fillStyle(DAM.COLORS.WATER_LIGHT, 0.4);
      for (var p = 0; p < 5; p++) {
        var px = ((t * source.speed * 2 + p * 100) % this.gameW);
        var py = sy + sh / 2 + Math.sin(px * 0.05) * (sh / 3);
        this.particleGfx.fillCircle(px, py, 2 + Math.random() * 2);
      }
    }

    // Check wheels in streams and calculate power
    var framePower = 0;
    for (var w = 0; w < this.wheels.length; w++) {
      var wheel = this.wheels[w];
      var wx = wheel.container.x;
      var wy = wheel.container.y;
      var inStream = false;
      var streamStrength = 0;

      for (var s2 = 0; s2 < this.sources.length; s2++) {
        var src = this.sources[s2];
        if (wy > src.y - wheel.size && wy < src.y + src.height + wheel.size) {
          inStream = true;
          streamStrength = Math.max(streamStrength, src.speed / 100);
        }
      }

      wheel.inStream = inStream;
      if (inStream) {
        wheel.spinSpeed = Phaser.Math.Linear(wheel.spinSpeed, streamStrength * 5, 0.1);
        wheel.power = streamStrength * 30;
        framePower += wheel.power * dt;

        // Splash particles around wheel
        if (Math.random() < 0.3) {
          DAM.Water.rippleEffect(this, wx + (Math.random()-0.5)*40, wy + (Math.random()-0.5)*20, 0xCE93D8);
        }
      } else {
        wheel.spinSpeed = Phaser.Math.Linear(wheel.spinSpeed, 0, 0.05);
        wheel.power = 0;
      }

      wheel.angle += wheel.spinSpeed * dt;
      this.drawWheel(wheel.gfx, 0, 0, wheel.size, wheel.angle);
      wheel.label.setText(Math.floor(wheel.power));
    }

    this.totalPower += framePower;
    this.score = Math.floor(this.totalPower);
    this.hud.updateScore(this.score);
    this.hud.updateGoal('Power', Math.floor(this.totalPower) + '/' + this.powerTarget);
    this.drawPowerMeter();

    // Win check
    if (this.totalPower >= this.powerTarget) {
      this.score += Math.floor(this.timeLeft * 10);
      this.endLevel();
    }
  }

  endLevel() {
    this.gameOver = true;
    DAM.AudioSystem.playWheel();
    var self = this;
    this.time.delayedCall(500, function() {
      self.scene.start('LevelComplete', {
        worldId: self.worldId,
        level: self.levelNum,
        score: self.score,
        maxScore: self.powerTarget + self.config.timeLimit * 10,
        time: self.config.timeLimit - self.timeLeft,
      });
    });
  }
}

// WORLD 3 — The Reservoir: Drain water to reveal dry land
class World3Scene extends Phaser.Scene {
  constructor() { super('World3'); }

  init(data) {
    this.worldId = 3;
    this.levelNum = data.level || 1;
    this.config = DAM.LEVEL_CONFIGS.world3[this.levelNum - 1];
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
    this.landRevealed = 0;
    this.treasuresFound = 0;

    // Grid setup
    this.cols = this.config.gridW;
    this.rows = this.config.gridH;
    this.cellSize = Math.min((w - 24) / this.cols, (h - 140) / this.rows);
    this.gridX = (w - this.cols * this.cellSize) / 2;
    this.gridY = 90;

    // Reservoir indicator
    this.reservoirLevel = 0;
    this.maxReservoir = this.config.waterCells;

    // Build grid
    this.grid = [];
    this.treasureGrid = [];
    for (var r = 0; r < this.rows; r++) {
      this.grid[r] = [];
      this.treasureGrid[r] = [];
      for (var c = 0; c < this.cols; c++) {
        this.grid[r][c] = 0; // 0=land, 1=water, 2=reservoir-edge
        this.treasureGrid[r][c] = 0; // 0=none, 1=treasure
      }
    }

    // Place water cells
    this.placeWater();
    // Place treasures
    this.placeTreasures();

    // Graphics layers
    this.bgGfx = this.add.graphics();
    this.gridGfx = this.add.graphics();
    this.waterGfx = this.add.graphics();
    this.treasureGfx = this.add.graphics();

    // Background
    this.bgGfx.fillGradientStyle(DAM.COLORS.BG_DARK, DAM.COLORS.BG_DARK, DAM.COLORS.EARTH_DARK, DAM.COLORS.EARTH_DARK, 1);
    this.bgGfx.fillRect(0, 0, w, h);

    // Reservoir bar
    this.reservoirGfx = this.add.graphics();
    this.drawReservoir();

    this.drawGrid();

    // Input: tap to drain water cells
    var self = this;
    this.input.on('pointerdown', function(pointer) {
      if (self.gameOver || !self.introShown) return;
      self.handleTap(pointer.x, pointer.y);
    });

    // Drag for fast draining
    this.input.on('pointermove', function(pointer) {
      if (self.gameOver || !self.introShown || !pointer.isDown) return;
      self.handleTap(pointer.x, pointer.y);
    });

    // HUD
    this.hud = DAM.HUD.create(this, {
      timer: true,
      levelTitle: 'W3-L' + this.levelNum,
      goalLabel: 'Land',
      onBack: function() {
        self.gameOver = true;
        self.scene.start('WorldSelect');
      },
      onHint: function() {
        DAM.Dialog.show(self, 'Tap water tiles next to land to drain them! Look for hidden treasures under the water!');
      }
    });

    // Intro
    this.time.delayedCall(300, function() {
      DAM.Dialog.show(self, DAM.WILBERT_LINES.worldIntro[3], {
        onClose: function() { self.introShown = true; }
      });
    });

    this.cameras.main.fadeIn(400);
  }

  placeWater() {
    // Start from center and flood-fill outward
    var centerR = Math.floor(this.rows / 2);
    var centerC = Math.floor(this.cols / 2);
    var placed = 0;
    var target = this.config.waterCells;
    var queue = [{ r: centerR, c: centerC }];
    var visited = {};

    while (placed < target && queue.length > 0) {
      var idx = Math.floor(Math.random() * queue.length);
      var cell = queue.splice(idx, 1)[0];
      var key = cell.r + ',' + cell.c;
      if (visited[key]) continue;
      visited[key] = true;

      if (cell.r < 0 || cell.r >= this.rows || cell.c < 0 || cell.c >= this.cols) continue;

      this.grid[cell.r][cell.c] = 1;
      placed++;

      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      for (var d = 0; d < dirs.length; d++) {
        var nr = cell.r + dirs[d][0];
        var nc = cell.c + dirs[d][1];
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && !visited[nr + ',' + nc]) {
          queue.push({ r: nr, c: nc });
        }
      }
    }

    this.totalWater = placed;
    this.waterRemaining = placed;
  }

  placeTreasures() {
    var placed = 0;
    var target = this.config.treasures;
    var attempts = 0;
    while (placed < target && attempts < 200) {
      attempts++;
      var r = Math.floor(Math.random() * this.rows);
      var c = Math.floor(Math.random() * this.cols);
      if (this.grid[r][c] === 1 && this.treasureGrid[r][c] === 0) {
        this.treasureGrid[r][c] = 1;
        placed++;
      }
    }
    this.totalTreasures = placed;
  }

  handleTap(px, py) {
    var col = Math.floor((px - this.gridX) / this.cellSize);
    var row = Math.floor((py - this.gridY) / this.cellSize);

    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return;
    if (this.grid[row][col] !== 1) return;

    // Can only drain if adjacent to land (non-water)
    var adjLand = false;
    var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
    for (var d = 0; d < dirs.length; d++) {
      var nr = row + dirs[d][0];
      var nc = col + dirs[d][1];
      if (nr < 0 || nr >= this.rows || nc < 0 || nc >= this.cols || this.grid[nr][nc] === 0) {
        adjLand = true;
        break;
      }
    }

    if (!adjLand) return;

    // Drain this cell
    this.grid[row][col] = 0;
    this.waterRemaining--;
    this.landRevealed++;
    this.reservoirLevel++;
    this.score += 15;

    DAM.AudioSystem.playDrop();

    var cellX = this.gridX + col * this.cellSize + this.cellSize / 2;
    var cellY = this.gridY + row * this.cellSize + this.cellSize / 2;
    DAM.Water.rippleEffect(this, cellX, cellY);

    // Check for treasure
    if (this.treasureGrid[row][col] === 1) {
      this.treasureGrid[row][col] = 2; // found
      this.treasuresFound++;
      this.score += 100;
      DAM.AudioSystem.playCollect();
      DAM.Water.splashEffect(this, cellX, cellY, 10, DAM.COLORS.GOLD);

      var discCount = DAM.SaveSystem.incrementDiscoveries();
      if (discCount >= 5 && !DAM.SaveSystem.hasAchievement('explorer')) {
        DAM.SaveSystem.unlockAchievement('explorer');
      }

      // Floating +100
      var floatText = this.add.text(cellX, cellY, '+100', {
        fontFamily: DAM.FONTS.TITLE, fontSize: '18px', color: '#FFD700'
      }).setOrigin(0.5);
      this.tweens.add({
        targets: floatText, y: cellY - 40, alpha: 0, duration: 800,
        onComplete: function() { floatText.destroy(); }
      });
    }

    this.hud.updateScore(this.score);
    this.hud.updateGoal('Land', this.landRevealed + '/' + this.totalWater);
    this.drawGrid();
    this.drawReservoir();

    // Check win
    if (this.waterRemaining <= 0) {
      this.score += Math.floor(this.timeLeft * 10);
      this.score += this.treasuresFound * 50;
      this.endLevel();
    }
  }

  drawGrid() {
    this.gridGfx.clear();
    this.treasureGfx.clear();

    for (var r = 0; r < this.rows; r++) {
      for (var c = 0; c < this.cols; c++) {
        var cx = this.gridX + c * this.cellSize;
        var cy = this.gridY + r * this.cellSize;
        var cs = this.cellSize;

        if (this.grid[r][c] === 1) {
          // Water cell
          var depth = 0.6 + Math.sin((r + c) * 0.5 + this.time.now / 1000) * 0.1;
          this.gridGfx.fillStyle(DAM.COLORS.WATER, depth);
          this.gridGfx.fillRect(cx, cy, cs, cs);
          this.gridGfx.fillStyle(DAM.COLORS.WATER_LIGHT, 0.2);
          var waveOff = Math.sin((c + this.time.now / 800) * 0.5) * 2;
          this.gridGfx.fillRect(cx, cy + waveOff, cs, cs / 3);
        } else {
          // Land cell
          this.gridGfx.fillStyle(DAM.COLORS.EARTH, 0.7);
          this.gridGfx.fillRect(cx, cy, cs, cs);
          this.gridGfx.fillStyle(DAM.COLORS.GRASS, 0.3);
          this.gridGfx.fillRect(cx, cy, cs, cs / 4);

          // Show found treasures
          if (this.treasureGrid[r][c] === 2) {
            this.treasureGfx.fillStyle(DAM.COLORS.GOLD, 1);
            this.treasureGfx.fillCircle(cx + cs/2, cy + cs/2, cs * 0.25);
            this.treasureGfx.fillStyle(0xFFFFFF, 0.4);
            this.treasureGfx.fillCircle(cx + cs/2 - 2, cy + cs/2 - 2, cs * 0.1);
          }
        }

        // Grid lines
        this.gridGfx.lineStyle(1, 0x000000, 0.15);
        this.gridGfx.strokeRect(cx, cy, cs, cs);
      }
    }
  }

  drawReservoir() {
    this.reservoirGfx.clear();
    var w = this.gameW;
    var barX = w - 36;
    var barY = 90;
    var barW = 20;
    var barH = this.rows * this.cellSize;

    // Background
    this.reservoirGfx.fillStyle(0x263238, 0.6);
    this.reservoirGfx.fillRoundedRect(barX, barY, barW, barH, 4);
    this.reservoirGfx.lineStyle(1, DAM.COLORS.UI_BORDER, 0.5);
    this.reservoirGfx.strokeRoundedRect(barX, barY, barW, barH, 4);

    // Fill
    var fillPct = this.reservoirLevel / this.maxReservoir;
    var fillH = barH * fillPct;
    this.reservoirGfx.fillStyle(DAM.COLORS.WATER, 0.8);
    this.reservoirGfx.fillRect(barX + 2, barY + barH - fillH, barW - 4, fillH);
  }

  update(time, delta) {
    if (this.gameOver || !this.introShown) return;
    var dt = delta / 1000;

    this.timeLeft -= dt;
    this.hud.updateTimer(this.timeLeft);
    if (this.timeLeft <= 0) { this.endLevel(); return; }

    // Redraw for water animation
    if (Math.floor(time / 200) !== this._lastDrawFrame) {
      this._lastDrawFrame = Math.floor(time / 200);
      this.drawGrid();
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
        maxScore: self.totalWater * 15 + self.totalTreasures * 150 + self.config.timeLimit * 10,
        time: self.config.timeLimit - self.timeLeft,
      });
    });
  }
}

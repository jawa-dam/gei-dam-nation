// WORLD 2 — The Great Barrier: Build a dam by stacking blocks
class World2Scene extends Phaser.Scene {
  constructor() { super('World2'); }

  init(data) {
    this.worldId = 2;
    this.levelNum = data.level || 1;
    this.config = DAM.LEVEL_CONFIGS.world2[this.levelNum - 1];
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

    // Dam grid
    this.gridCols = this.config.width;
    this.gridRows = this.config.height;
    this.cellSize = Math.min((w - 80) / this.gridCols, (h - 160) / this.gridRows);
    this.gridX = (w - this.gridCols * this.cellSize) / 2;
    this.gridY = h - 24 - this.gridRows * this.cellSize;
    this.grid = [];
    for (var r = 0; r < this.gridRows; r++) {
      this.grid[r] = [];
      for (var c = 0; c < this.gridCols; c++) {
        this.grid[r][c] = 0; // 0=empty, 1=block, 2=cracked
      }
    }

    this.blocksPlaced = 0;
    this.targetBlocks = Math.floor(this.gridCols * this.gridRows * 0.6);
    this.waterLevel = 0;
    this.waterRiseRate = this.config.pressure * 0.3;
    this.cracks = [];
    this.crackTimer = 0;
    this.crackInterval = 8 / this.config.pressure;

    // Current block position
    this.currentCol = Math.floor(this.gridCols / 2);
    this.currentPiece = null;

    // Background
    var bg = this.add.graphics();
    bg.fillGradientStyle(DAM.COLORS.BG_DARK, DAM.COLORS.BG_DARK, DAM.COLORS.EARTH_DARK, DAM.COLORS.EARTH_DARK, 1);
    bg.fillRect(0, 0, w, h);

    // Dam grid border
    this.gridGfx = this.add.graphics();
    this.blockGfx = this.add.graphics();
    this.waterGfx = this.add.graphics();
    this.crackGfx = this.add.graphics();
    this.pieceGfx = this.add.graphics();

    // Draw grid
    this.drawGrid();

    // HUD
    var self = this;
    this.hud = DAM.HUD.create(this, {
      timer: true,
      levelTitle: 'W2-L' + this.levelNum,
      goalLabel: 'Built',
      onBack: function() {
        self.gameOver = true;
        self.scene.start('WorldSelect');
      },
      onHint: function() {
        DAM.Dialog.show(self, 'Tap LEFT or RIGHT to move the block, then TAP DOWN or wait for it to drop!');
      }
    });

    // Controls
    this.input.on('pointerdown', function(pointer) {
      if (self.gameOver || !self.introShown) return;
      var midX = w / 2;
      if (pointer.y > h * 0.7) {
        // Drop immediately
        self.dropPiece();
      } else if (pointer.x < midX) {
        self.movePiece(-1);
      } else {
        self.movePiece(1);
      }
    });

    // Keyboard
    this.input.keyboard.on('keydown-LEFT', function() { self.movePiece(-1); });
    this.input.keyboard.on('keydown-RIGHT', function() { self.movePiece(1); });
    this.input.keyboard.on('keydown-DOWN', function() { self.dropPiece(); });
    this.input.keyboard.on('keydown-SPACE', function() { self.dropPiece(); });

    // Spawn first piece
    this.spawnPiece();

    // Intro
    this.time.delayedCall(300, function() {
      DAM.Dialog.show(self, DAM.WILBERT_LINES.worldIntro[2], {
        onClose: function() { self.introShown = true; }
      });
    });

    this.cameras.main.fadeIn(400);
  }

  drawGrid() {
    this.gridGfx.clear();
    this.gridGfx.lineStyle(1, DAM.COLORS.UI_BORDER, 0.3);
    for (var r = 0; r <= this.gridRows; r++) {
      this.gridGfx.lineBetween(this.gridX, this.gridY + r * this.cellSize,
        this.gridX + this.gridCols * this.cellSize, this.gridY + r * this.cellSize);
    }
    for (var c = 0; c <= this.gridCols; c++) {
      this.gridGfx.lineBetween(this.gridX + c * this.cellSize, this.gridY,
        this.gridX + c * this.cellSize, this.gridY + this.gridRows * this.cellSize);
    }
    // Foundation
    this.gridGfx.fillStyle(DAM.COLORS.EARTH_DARK, 1);
    this.gridGfx.fillRect(this.gridX, this.gridY + this.gridRows * this.cellSize,
      this.gridCols * this.cellSize, 24);
  }

  drawBlocks() {
    this.blockGfx.clear();
    for (var r = 0; r < this.gridRows; r++) {
      for (var c = 0; c < this.gridCols; c++) {
        if (this.grid[r][c] >= 1) {
          var bx = this.gridX + c * this.cellSize;
          var by = this.gridY + r * this.cellSize;
          var isCracked = this.grid[r][c] === 2;

          this.blockGfx.fillStyle(isCracked ? 0x795548 : DAM.COLORS.STONE, 1);
          this.blockGfx.fillRect(bx + 1, by + 1, this.cellSize - 2, this.cellSize - 2);
          this.blockGfx.lineStyle(1, isCracked ? 0x4E342E : DAM.COLORS.STONE_DARK, 1);
          this.blockGfx.strokeRect(bx + 1, by + 1, this.cellSize - 2, this.cellSize - 2);

          // Highlight
          this.blockGfx.fillStyle(0xFFFFFF, 0.1);
          this.blockGfx.fillRect(bx + 2, by + 2, this.cellSize - 4, (this.cellSize - 2) / 3);

          if (isCracked) {
            this.blockGfx.lineStyle(2, 0xF44336, 0.8);
            this.blockGfx.lineBetween(bx + 4, by + 4, bx + this.cellSize - 4, by + this.cellSize - 4);
            this.blockGfx.lineBetween(bx + this.cellSize - 4, by + 4, bx + 4, by + this.cellSize - 4);
          }
        }
      }
    }
  }

  spawnPiece() {
    var pieces = this.config.pieces;
    var w = 1 + Math.floor(Math.random() * Math.min(pieces, 3));
    this.currentPiece = { cols: w, row: 0 };
    this.currentCol = Math.floor((this.gridCols - w) / 2);
    this.pieceDropTimer = 0;
    this.drawCurrentPiece();
  }

  drawCurrentPiece() {
    this.pieceGfx.clear();
    if (!this.currentPiece) return;
    this.pieceGfx.fillStyle(DAM.COLORS.WATER_LIGHT, 0.5);
    for (var c = 0; c < this.currentPiece.cols; c++) {
      var px = this.gridX + (this.currentCol + c) * this.cellSize;
      var py = this.gridY + this.currentPiece.row * this.cellSize;
      this.pieceGfx.fillRect(px + 1, py + 1, this.cellSize - 2, this.cellSize - 2);
    }
    // Ghost at landing position
    var landRow = this.findLandingRow();
    if (landRow !== this.currentPiece.row) {
      this.pieceGfx.fillStyle(DAM.COLORS.STONE, 0.2);
      for (var c2 = 0; c2 < this.currentPiece.cols; c2++) {
        var gx = this.gridX + (this.currentCol + c2) * this.cellSize;
        var gy = this.gridY + landRow * this.cellSize;
        this.pieceGfx.fillRect(gx + 1, gy + 1, this.cellSize - 2, this.cellSize - 2);
      }
    }
  }

  movePiece(dir) {
    if (!this.currentPiece || this.gameOver) return;
    var newCol = this.currentCol + dir;
    if (newCol >= 0 && newCol + this.currentPiece.cols <= this.gridCols) {
      this.currentCol = newCol;
      DAM.AudioSystem.playClick();
      this.drawCurrentPiece();
    }
  }

  findLandingRow() {
    for (var r = this.gridRows - 1; r >= 0; r--) {
      var canPlace = true;
      for (var c = 0; c < this.currentPiece.cols; c++) {
        if (r + 1 < this.gridRows && this.grid[r + 1] && this.grid[r + 1][this.currentCol + c] === 0 &&
            (r + 1 >= this.gridRows - 1 || this.grid[r + 2] === undefined || this.grid[r + 2][this.currentCol + c] !== 0)) {
          // empty below but has support
        }
        if (this.grid[r][this.currentCol + c] !== 0) { canPlace = false; break; }
      }
      if (canPlace) {
        // Check if supported (bottom row or block below)
        if (r === this.gridRows - 1) return r;
        var supported = false;
        for (var c2 = 0; c2 < this.currentPiece.cols; c2++) {
          if (r + 1 < this.gridRows && this.grid[r + 1][this.currentCol + c2] !== 0) {
            supported = true; break;
          }
          if (r + 1 >= this.gridRows) { supported = true; break; }
        }
        if (supported) return r;
      }
    }
    // Fall to bottom-most empty row
    for (var r2 = this.gridRows - 1; r2 >= 0; r2--) {
      var empty = true;
      for (var c3 = 0; c3 < this.currentPiece.cols; c3++) {
        if (this.grid[r2][this.currentCol + c3] !== 0) { empty = false; break; }
      }
      if (empty) return r2;
    }
    return 0;
  }

  dropPiece() {
    if (!this.currentPiece || this.gameOver) return;
    var landRow = this.findLandingRow();

    for (var c = 0; c < this.currentPiece.cols; c++) {
      if (landRow >= 0 && landRow < this.gridRows) {
        this.grid[landRow][this.currentCol + c] = 1;
        this.blocksPlaced++;
        this.score += 10;
      }
    }

    DAM.AudioSystem.playSplash();
    this.drawBlocks();
    this.hud.updateScore(this.score);

    var pct = Math.floor((this.blocksPlaced / this.targetBlocks) * 100);
    this.hud.updateGoal('Built', Math.min(pct, 100) + '%');

    if (this.blocksPlaced >= this.targetBlocks) {
      this.score += Math.floor(this.timeLeft * 10);
      this.endLevel();
      return;
    }

    this.spawnPiece();
  }

  update(time, delta) {
    if (this.gameOver || !this.introShown) return;
    var dt = delta / 1000;

    this.timeLeft -= dt;
    this.hud.updateTimer(this.timeLeft);
    if (this.timeLeft <= 0) { this.endLevel(); return; }

    // Auto-drop piece
    if (this.currentPiece) {
      this.pieceDropTimer += dt;
      if (this.pieceDropTimer >= 2.0 / this.config.speed) {
        this.dropPiece();
      }
    }

    // Water rising
    this.waterLevel += this.waterRiseRate * dt;
    this.drawWater();

    // Cracks
    this.crackTimer += dt;
    if (this.crackTimer >= this.crackInterval && this.config.pressure > 0.5) {
      this.crackTimer = 0;
      this.addCrack();
    }

    // Check crack taps
    this.checkCrackTaps();
  }

  drawWater() {
    this.waterGfx.clear();
    var waterH = Math.min(this.waterLevel * this.cellSize, this.gridRows * this.cellSize);
    var waterY = this.gridY + this.gridRows * this.cellSize - waterH;

    // Water on left side of dam
    this.waterGfx.fillStyle(DAM.COLORS.WATER_DARK, 0.6);
    this.waterGfx.fillRect(0, waterY, this.gridX - 4, waterH + 24);

    // Water surface wave
    this.waterGfx.fillStyle(DAM.COLORS.WATER, 0.4);
    var t = this.time.now / 1000;
    this.waterGfx.beginPath();
    this.waterGfx.moveTo(0, waterY + 10);
    for (var x = 0; x < this.gridX; x += 3) {
      var wave = Math.sin((x + t * 60) * 0.04) * 3;
      this.waterGfx.lineTo(x, waterY + wave);
    }
    this.waterGfx.lineTo(this.gridX - 4, waterY + 10);
    this.waterGfx.closePath();
    this.waterGfx.fillPath();
  }

  addCrack() {
    // Find a placed block to crack
    var candidates = [];
    for (var r = 0; r < this.gridRows; r++) {
      for (var c = 0; c < this.gridCols; c++) {
        if (this.grid[r][c] === 1) candidates.push({ r: r, c: c });
      }
    }
    if (candidates.length === 0) return;

    var pick = candidates[Math.floor(Math.random() * candidates.length)];
    this.grid[pick.r][pick.c] = 2;

    // Make cracked blocks tappable
    var bx = this.gridX + pick.c * this.cellSize;
    var by = this.gridY + pick.r * this.cellSize;
    var zone = this.add.zone(bx + this.cellSize / 2, by + this.cellSize / 2, this.cellSize, this.cellSize)
      .setInteractive({ useHandCursor: true });
    var self = this;
    zone.on('pointerdown', function() {
      if (self.grid[pick.r][pick.c] === 2) {
        self.grid[pick.r][pick.c] = 1;
        self.score += 20;
        DAM.AudioSystem.playClick();
        DAM.Water.rippleEffect(self, bx + self.cellSize/2, by + self.cellSize/2, DAM.COLORS.GOLD);
        self.drawBlocks();
        self.hud.updateScore(self.score);
        zone.destroy();
      }
    });

    this.drawBlocks();
  }

  checkCrackTaps() {}

  endLevel() {
    this.gameOver = true;
    var self = this;
    this.time.delayedCall(500, function() {
      self.scene.start('LevelComplete', {
        worldId: self.worldId,
        level: self.levelNum,
        score: self.score,
        maxScore: self.targetBlocks * 10 + self.config.timeLimit * 10,
        time: self.config.timeLimit - self.timeLeft,
      });
    });
  }
}

var DAM = window.DAM || {};

// ============================================================
// BUTTON HELPER
// ============================================================
DAM.UI = {
  createButton: function(scene, x, y, width, height, text, opts) {
    opts = opts || {};
    var color = opts.color || DAM.COLORS.WATER;
    var textColor = opts.textColor || '#FFFFFF';
    var fontSize = opts.fontSize || 20;
    var container = scene.add.container(x, y);

    var bg = scene.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width/2, -height/2, width, height, opts.radius || 12);
    if (opts.border) {
      bg.lineStyle(2, opts.border, 1);
      bg.strokeRoundedRect(-width/2, -height/2, width, height, opts.radius || 12);
    }
    container.add(bg);

    var label = scene.add.text(0, 0, text, {
      fontFamily: opts.font || DAM.FONTS.BODY,
      fontSize: fontSize + 'px',
      fontStyle: 'bold',
      color: textColor,
      align: 'center'
    }).setOrigin(0.5);
    container.add(label);

    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', function() {
      scene.tweens.add({ targets: container, scaleX: 1.05, scaleY: 1.05, duration: 100 });
    });
    container.on('pointerout', function() {
      scene.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 100 });
    });
    container.on('pointerdown', function() {
      scene.tweens.add({ targets: container, scaleX: 0.95, scaleY: 0.95, duration: 50 });
      DAM.AudioSystem.playClick();
    });
    container.on('pointerup', function() {
      scene.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 50 });
    });

    container._bg = bg;
    container._label = label;
    return container;
  },

  createStars: function(scene, x, y, count, size, earned) {
    var container = scene.add.container(x, y);
    var gap = size * 2.2;
    var startX = -(count - 1) * gap / 2;
    for (var i = 0; i < count; i++) {
      var star = scene.add.graphics();
      var color = i < earned ? DAM.COLORS.STAR : DAM.COLORS.STAR_EMPTY;
      star.fillStyle(color, 1);
      DAM.UI.drawStar(star, startX + i * gap, 0, size, size * 0.4);
      container.add(star);
    }
    return container;
  },

  drawStar: function(graphics, cx, cy, outerR, innerR) {
    var points = [];
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? outerR : innerR;
      var angle = (Math.PI / 2 * -1) + (Math.PI / 5) * i;
      points.push(cx + Math.cos(angle) * r);
      points.push(cy + Math.sin(angle) * r);
    }
    graphics.beginPath();
    graphics.moveTo(points[0], points[1]);
    for (var j = 2; j < points.length; j += 2) {
      graphics.lineTo(points[j], points[j+1]);
    }
    graphics.closePath();
    graphics.fillPath();
  },

  animateStars: function(scene, container, count, delay) {
    delay = delay || 0;
    for (var i = 0; i < container.length; i++) {
      var child = container.list[i];
      if (i < count) {
        child.setScale(0);
        scene.tweens.add({
          targets: child,
          scaleX: 1, scaleY: 1,
          duration: 300,
          delay: delay + i * 200,
          ease: 'Back.easeOut'
        });
      }
    }
  },

  drawWilbert: function(graphics, x, y, size, expression) {
    size = size || 50;
    expression = expression || 'happy';
    var s = size / 50;

    // Body
    graphics.fillStyle(0x8B4513, 1);
    graphics.fillEllipse(x, y, 40 * s, 50 * s);

    // Belly
    graphics.fillStyle(0xD2B48C, 1);
    graphics.fillEllipse(x, y + 5 * s, 28 * s, 35 * s);

    // Tail
    graphics.fillStyle(0x5D4037, 1);
    graphics.fillEllipse(x, y + 32 * s, 24 * s, 8 * s);

    // Eyes
    graphics.fillStyle(0xFFFFFF, 1);
    graphics.fillCircle(x - 8 * s, y - 12 * s, 7 * s);
    graphics.fillCircle(x + 8 * s, y - 12 * s, 7 * s);
    graphics.fillStyle(0x1a1a1a, 1);
    var eyeOffX = expression === 'surprised' ? 0 : 1 * s;
    var eyeSize = expression === 'surprised' ? 4.5 : 3.5;
    graphics.fillCircle(x - 8 * s + eyeOffX, y - 12 * s, eyeSize * s);
    graphics.fillCircle(x + 8 * s + eyeOffX, y - 12 * s, eyeSize * s);

    if (expression === 'happy' || expression === 'celebrate') {
      graphics.fillStyle(0xFFFFFF, 1);
      graphics.fillCircle(x - 8 * s + eyeOffX - 1 * s, y - 13 * s, 1.5 * s);
      graphics.fillCircle(x + 8 * s + eyeOffX - 1 * s, y - 13 * s, 1.5 * s);
    }

    // Teeth
    graphics.fillStyle(0xFFFFFF, 1);
    graphics.fillRect(x - 4 * s, y - 2 * s, 3.5 * s, 6 * s);
    graphics.fillRect(x + 0.5 * s, y - 2 * s, 3.5 * s, 6 * s);

    // Mouth
    if (expression === 'happy' || expression === 'celebrate') {
      graphics.lineStyle(2 * s, 0x5D4037, 1);
      graphics.beginPath();
      graphics.arc(x, y - 2 * s, 8 * s, 0.1, Math.PI - 0.1, false);
      graphics.strokePath();
    } else if (expression === 'sad') {
      graphics.lineStyle(2 * s, 0x5D4037, 1);
      graphics.beginPath();
      graphics.arc(x, y + 6 * s, 6 * s, Math.PI + 0.3, -0.3, false);
      graphics.strokePath();
    }

    // Hard hat
    graphics.fillStyle(0xFFC107, 1);
    graphics.fillEllipse(x, y - 24 * s, 30 * s, 10 * s);
    graphics.fillStyle(0xFFA000, 1);
    graphics.fillRoundedRect(x - 12 * s, y - 32 * s, 24 * s, 12 * s, 4 * s);

    // Nose
    graphics.fillStyle(0x5D4037, 1);
    graphics.fillCircle(x, y - 5 * s, 4 * s);
  }
};

// ============================================================
// HUD
// ============================================================
DAM.HUD = {
  create: function(scene, opts) {
    opts = opts || {};
    var w = scene.scale.width;
    var container = scene.add.container(0, 0).setDepth(100);
    var hud = {
      container: container,
      elements: {}
    };

    // Top bar background
    var topBar = scene.add.graphics();
    topBar.fillStyle(0x000000, 0.4);
    topBar.fillRect(0, 0, w, 52);
    container.add(topBar);

    // Score
    var scoreLabel = scene.add.text(16, 8, 'SCORE', {
      fontFamily: DAM.FONTS.BODY, fontSize: '10px', color: '#90CAF9', fontStyle: 'bold'
    });
    container.add(scoreLabel);
    var scoreText = scene.add.text(16, 22, '0', {
      fontFamily: DAM.FONTS.BODY, fontSize: '20px', color: '#FFFFFF', fontStyle: 'bold'
    });
    container.add(scoreText);
    hud.elements.score = scoreText;

    // Timer
    if (opts.timer !== false) {
      var timerLabel = scene.add.text(w / 2, 8, 'TIME', {
        fontFamily: DAM.FONTS.BODY, fontSize: '10px', color: '#90CAF9', fontStyle: 'bold'
      }).setOrigin(0.5, 0);
      container.add(timerLabel);
      var timerText = scene.add.text(w / 2, 22, '60', {
        fontFamily: DAM.FONTS.BODY, fontSize: '20px', color: '#FFFFFF', fontStyle: 'bold'
      }).setOrigin(0.5, 0);
      container.add(timerText);
      hud.elements.timer = timerText;
    }

    // Level info
    var levelText = scene.add.text(w - 16, 8, opts.levelTitle || '', {
      fontFamily: DAM.FONTS.BODY, fontSize: '10px', color: '#90CAF9', fontStyle: 'bold'
    }).setOrigin(1, 0);
    container.add(levelText);

    // Progress / Goal
    if (opts.goalLabel) {
      var goalText = scene.add.text(w - 16, 22, opts.goalLabel + ': 0%', {
        fontFamily: DAM.FONTS.BODY, fontSize: '16px', color: '#FFD700', fontStyle: 'bold'
      }).setOrigin(1, 0);
      container.add(goalText);
      hud.elements.goal = goalText;
    }

    // Back button
    var backBtn = DAM.UI.createButton(scene, 44, 72, 60, 32, 'BACK', {
      color: 0x37474F, fontSize: 12, radius: 8
    });
    backBtn.on('pointerup', function() {
      if (opts.onBack) opts.onBack();
    });
    container.add(backBtn);

    // Wilbert hint button
    var hintBtn = scene.add.container(w - 36, 72);
    var hintBg = scene.add.graphics();
    hintBg.fillStyle(0xFFC107, 1);
    hintBg.fillCircle(0, 0, 18);
    hintBtn.add(hintBg);
    var hintText = scene.add.text(0, -1, '?', {
      fontFamily: DAM.FONTS.TITLE, fontSize: '20px', color: '#5D4037'
    }).setOrigin(0.5);
    hintBtn.add(hintText);
    hintBtn.setSize(36, 36);
    hintBtn.setInteractive({ useHandCursor: true });
    hintBtn.on('pointerup', function() {
      DAM.AudioSystem.playClick();
      if (opts.onHint) opts.onHint();
    });
    container.add(hintBtn);

    hud.updateScore = function(val) {
      scoreText.setText(String(val));
    };
    hud.updateTimer = function(val) {
      if (hud.elements.timer) {
        hud.elements.timer.setText(String(Math.ceil(val)));
        if (val <= 10) hud.elements.timer.setColor('#F44336');
        else if (val <= 20) hud.elements.timer.setColor('#FF9800');
        else hud.elements.timer.setColor('#FFFFFF');
      }
    };
    hud.updateGoal = function(label, val) {
      if (hud.elements.goal) hud.elements.goal.setText(label + ': ' + val);
    };

    return hud;
  }
};

// ============================================================
// DIALOG SYSTEM
// ============================================================
DAM.Dialog = {
  show: function(scene, text, opts) {
    opts = opts || {};
    var w = scene.scale.width;
    var h = scene.scale.height;

    var container = scene.add.container(0, 0).setDepth(200);

    // Dim overlay
    var overlay = scene.add.graphics();
    overlay.fillStyle(0x000000, 0.4);
    overlay.fillRect(0, 0, w, h);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    container.add(overlay);

    // Dialog box
    var boxW = Math.min(w - 32, 500);
    var boxH = opts.tall ? 280 : 180;
    var boxX = (w - boxW) / 2;
    var boxY = h - boxH - 20;

    var box = scene.add.graphics();
    box.fillStyle(DAM.COLORS.UI_PANEL, 0.95);
    box.fillRoundedRect(boxX, boxY, boxW, boxH, 16);
    box.lineStyle(2, DAM.COLORS.UI_BORDER, 1);
    box.strokeRoundedRect(boxX, boxY, boxW, boxH, 16);
    container.add(box);

    // Wilbert
    var wilbert = scene.add.graphics();
    var expression = opts.expression || 'happy';
    DAM.UI.drawWilbert(wilbert, boxX + 44, boxY - 15, 36, expression);
    container.add(wilbert);

    // Name tag
    var nameTag = scene.add.text(boxX + 80, boxY - 24, 'Wilbert', {
      fontFamily: DAM.FONTS.TITLE, fontSize: '14px', color: '#FFC107'
    });
    container.add(nameTag);

    // Text content
    var maxWidth = boxW - 32;
    var textObj = scene.add.text(boxX + 16, boxY + 16, '', {
      fontFamily: DAM.FONTS.BODY, fontSize: opts.fontSize || '16px',
      color: '#E0E0E0', wordWrap: { width: maxWidth }, lineSpacing: 4
    });
    container.add(textObj);

    // Typing effect
    var fullText = text;
    var charIndex = 0;
    var typingTimer = scene.time.addEvent({
      delay: 20,
      callback: function() {
        charIndex++;
        textObj.setText(fullText.substring(0, charIndex));
        if (charIndex >= fullText.length) typingTimer.remove();
      },
      loop: true
    });

    // Tap to skip/close
    var tapText = scene.add.text(boxX + boxW - 16, boxY + boxH - 16, 'Tap to continue', {
      fontFamily: DAM.FONTS.BODY, fontSize: '12px', color: '#90CAF9', fontStyle: 'italic'
    }).setOrigin(1, 1);
    container.add(tapText);
    scene.tweens.add({ targets: tapText, alpha: 0.4, duration: 800, yoyo: true, repeat: -1 });

    overlay.on('pointerup', function() {
      if (charIndex < fullText.length) {
        charIndex = fullText.length;
        textObj.setText(fullText);
        typingTimer.remove();
      } else {
        container.destroy();
        if (opts.onClose) opts.onClose();
      }
    });

    container.bringToTop = function() { container.setDepth(200); };
    return container;
  },

  showEducational: function(scene, worldData, onClose) {
    var w = scene.scale.width;
    var h = scene.scale.height;
    var container = scene.add.container(0, 0).setDepth(200);

    var overlay = scene.add.graphics();
    overlay.fillStyle(0x000000, 0.6);
    overlay.fillRect(0, 0, w, h);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    container.add(overlay);

    var panelW = Math.min(w - 24, 540);
    var panelH = Math.min(h - 60, 500);
    var px = (w - panelW) / 2;
    var py = (h - panelH) / 2;

    var panel = scene.add.graphics();
    panel.fillStyle(DAM.COLORS.UI_PANEL, 0.97);
    panel.fillRoundedRect(px, py, panelW, panelH, 16);
    panel.lineStyle(2, DAM.COLORS.UI_BORDER, 1);
    panel.strokeRoundedRect(px, py, panelW, panelH, 16);
    container.add(panel);

    var yOff = py + 16;
    var maxW = panelW - 32;

    var title = scene.add.text(px + panelW / 2, yOff, 'Day ' + worldData.day + ' — Discovery', {
      fontFamily: DAM.FONTS.TITLE, fontSize: '20px', color: '#FFC107'
    }).setOrigin(0.5, 0);
    container.add(title);
    yOff += 36;

    var sections = [
      { label: 'SCRIPTURE (KJV)', text: '"' + worldData.kjv + '"\n— ' + worldData.reference, color: '#E0E0E0' },
      { label: 'GEI INTERPRETATION', text: worldData.geiInterpretation, color: '#64B5F6' },
      { label: 'ENGINEERING', text: worldData.engineering, color: '#81C784' },
      { label: 'RESEARCH QUESTION', text: worldData.researchQuestion, color: '#FFB74D' },
    ];

    for (var i = 0; i < sections.length; i++) {
      if (yOff > py + panelH - 50) break;
      var sec = sections[i];
      var lbl = scene.add.text(px + 16, yOff, sec.label, {
        fontFamily: DAM.FONTS.BODY, fontSize: '10px', color: '#90CAF9', fontStyle: 'bold', letterSpacing: 1
      });
      container.add(lbl);
      yOff += 16;
      var bodyText = scene.add.text(px + 16, yOff, sec.text, {
        fontFamily: DAM.FONTS.BODY, fontSize: '13px', color: sec.color,
        wordWrap: { width: maxW }, lineSpacing: 2
      });
      container.add(bodyText);
      yOff += bodyText.height + 12;
    }

    // Close button
    var closeBtn = DAM.UI.createButton(scene, px + panelW / 2, py + panelH - 28, 120, 36, 'CLOSE', {
      color: DAM.COLORS.WATER, fontSize: 14
    });
    closeBtn.on('pointerup', function() {
      container.destroy();
      DAM.SaveSystem.incrementEducationalViews();
      if (onClose) onClose();
    });
    container.add(closeBtn);

    return container;
  }
};

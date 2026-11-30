var DAM = window.DAM || {};

(function() {
  function resizeGame() {
    if (DAM.game) {
      DAM.game.scale.resize(window.innerWidth, window.innerHeight);
    }
  }

  var config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0a1628',
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [
      BootScene,
      TitleScene,
      WorldSelectScene,
      typeof World1Scene !== 'undefined' ? World1Scene : null,
      typeof World2Scene !== 'undefined' ? World2Scene : null,
      typeof World3Scene !== 'undefined' ? World3Scene : null,
      typeof World4Scene !== 'undefined' ? World4Scene : null,
      typeof World5Scene !== 'undefined' ? World5Scene : null,
      typeof World6Scene !== 'undefined' ? World6Scene : null,
      LevelCompleteScene,
    ].filter(Boolean),
    input: {
      activePointers: 2,
    },
    render: {
      pixelArt: false,
      antialias: true,
    }
  };

  DAM.game = new Phaser.Game(config);
  window.addEventListener('resize', resizeGame);

  document.addEventListener('pointerdown', function initAudio() {
    DAM.AudioSystem.init();
    DAM.AudioSystem.resume();
    document.removeEventListener('pointerdown', initAudio);
  }, { once: true });
})();

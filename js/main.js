/* ============================================================
   PHASER CONFIG & MAIN
============================================================ */
function makeConfig(){
  return {
    type: Phaser.AUTO,
    width:  window.innerWidth,
    height: window.innerHeight,
    backgroundColor: C.bg,
    parent: 'game',
    scene:  [BootScene, MenuScene, GameScene, LeaderboardScene],
    input:  { mouse: { preventDefaultWheel: false } },
    render: { antialias: true, pixelArt: false },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  };
}

const game = new Phaser.Game(makeConfig());

// Responsive resize
window.addEventListener('resize', ()=>{
  game.scale.resize(window.innerWidth, window.innerHeight);
});

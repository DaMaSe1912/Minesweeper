/* ============================================================
   SCENE: LEADERBOARD (full screen, accessible from Menu)
============================================================ */
class LeaderboardScene extends Phaser.Scene {
  constructor(){ 
    super('Leaderboard'); 
  }
  
  create(){
    // future expansion
    this.scene.start('Menu');
  }
}

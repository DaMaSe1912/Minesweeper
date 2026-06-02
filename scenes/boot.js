/* ============================================================
   SCENE: BOOT — generate textures
============================================================ */
class BootScene extends Phaser.Scene {
  constructor(){ 
    super('Boot'); 
  }
  
  create(){
    // We generate all cell textures programmatically
    this.scene.start('Menu');
  }
}

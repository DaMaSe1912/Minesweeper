/* ============================================================
   SCENE: MENU
============================================================ */
class MenuScene extends Phaser.Scene {
  constructor(){ 
    super('Menu'); 
  }

  create(){
    const W=this.scale.width, H=this.scale.height;
    this.cameras.main.setBackgroundColor(C.bg);

    // Grid background
    const g = this.add.graphics();
    g.lineStyle(0.5, C.border, 0.3);
    for(let x=0;x<W;x+=40) g.lineBetween(x,0,x,H);
    for(let y=0;y<H;y+=40) g.lineBetween(0,y,W,y);

    // Title
    this.add.text(W/2, H*0.28, 'MINEFIELD', {
      fontFamily:'monospace', fontSize:'48px', fontStyle:'bold',
      color:'#00e5ff', letterSpacing: 12,
    }).setOrigin(0.5).setAlpha(0);

    this.add.text(W/2, H*0.38, 'MINESWEEPER', {
      fontFamily:'monospace', fontSize:'13px',
      color:'#5a5a7a', letterSpacing: 6,
    }).setOrigin(0.5).setAlpha(0);

    // Animated accent line
    const line = this.add.graphics();
    line.lineStyle(1.5, C.accent, 0.6);
    line.lineBetween(W/2-120, H*0.44, W/2+120, H*0.44);

    // Difficulty buttons
    const diffs = ['easy','medium','hard'];
    const labels = { 
      easy:'EASY\n9×9 · 10 mines', 
      medium:'MEDIUM\n16×16 · 40 mines', 
      hard:'HARD\n30×16 · 99 mines' 
    };

    diffs.forEach((d, i) => {
      const bx = W/2 + (i-1)*160;
      const by = H*0.56;
      this.createDiffBtn(bx, by, d, labels[d], () => {
        this.scene.start('Game', { diff: d });
      });
    });

    // Subtitle
    this.add.text(W/2, H*0.76, 'LEFT CLICK: Reveal   ·   RIGHT CLICK: Flag   ·   DOUBLE CLICK #: Chord', {
      fontFamily:'monospace', fontSize:'11px', color:'#3a3a5a', letterSpacing:2,
    }).setOrigin(0.5);

    // Leaderboard preview
    this.drawLeaderboard(W/2, H*0.86);

    // Animate in
    this.tweens.add({
      targets: this.children.list.filter(c=>c.type==='Text'),
      alpha: 1, y: '+=0', ease:'Power2',
      duration:600, delay: this.tweens.stagger(80)
    });
  }

  createDiffBtn(x, y, diff, label, cb){
    const W2=130, H2=76;
    const box = this.add.graphics();
    const txt = this.add.text(x, y, label, {
      fontFamily:'monospace', fontSize:'12px', color:'#e8e8f0',
      align:'center', lineSpacing:6,
    }).setOrigin(0.5);

    const drawBox = (hover) => {
      box.clear();
      const col = diff==='easy'?C.success: diff==='medium'?C.accent: C.danger;
      box.lineStyle(hover?1.5:1, col, hover?1:0.5);
      box.strokeRoundedRect(x-W2/2, y-H2/2, W2, H2, 6);
      if(hover){
        box.fillStyle(col, 0.08);
        box.fillRoundedRect(x-W2/2, y-H2/2, W2, H2, 6);
      }
    };
    drawBox(false);

    const zone = this.add.zone(x, y, W2, H2).setInteractive({ cursor:'pointer' });
    zone.on('pointerover',  ()=>{ drawBox(true);  txt.setColor('#ffffff'); });
    zone.on('pointerout',   ()=>{ drawBox(false); txt.setColor('#e8e8f0'); });
    zone.on('pointerdown',  ()=>{ SFX.init(); SFX.first(); cb(); });
  }

  drawLeaderboard(cx, cy){
    const diffs = ['easy','medium','hard'];
    const cols  = ['#00ff88','#00e5ff','#ff3b5c'];
    diffs.forEach((d,i)=>{
      const x = cx + (i-1)*180;
      this.add.text(x, cy-14, d.toUpperCase(), {
        fontFamily:'monospace', fontSize:'9px', color:cols[i], letterSpacing:3,
      }).setOrigin(0.5);
      const best = LB.best(d);
      this.add.text(x, cy+6, best!==null?fmt(best):'--:--', {
        fontFamily:'monospace', fontSize:'16px', fontStyle:'bold',
        color: best!==null?'#ffaa00':'#3a3a5a',
      }).setOrigin(0.5);
    });
    this.add.text(cx, cy-30, '— BEST TIMES —', {
      fontFamily:'monospace', fontSize:'9px', color:'#3a3a5a', letterSpacing:4,
    }).setOrigin(0.5);
  }
}

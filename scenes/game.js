/* ============================================================
   SCENE: GAME
============================================================ */
class GameScene extends Phaser.Scene {
  constructor(){ 
    super('Game'); 
  }

  init(data){
    this.diff     = data.diff || 'medium';
    this.cfg      = DIFF[this.diff];
    this.timerSec = 0;
    this.running  = false;
    this.over     = false;
    this.firstClk = true;
    this.revealed = 0;
    this.flags    = 0;
    this._lastClk = null;
  }

  /* ---- BOARD INIT ---- */
  initGrid(){
    this.grid = [];
    for(let r=0;r<this.cfg.rows;r++){
      this.grid[r]=[];
      for(let c=0;c<this.cfg.cols;c++)
        this.grid[r][c]={ mine:false, revealed:false, flagged:false, count:0 };
    }
  }

  placeMines(sr, sc){
    const {rows,cols,mines} = this.cfg;
    const cells=[];
    for(let r=0;r<rows;r++)
      for(let c=0;c<cols;c++)
        if(Math.abs(r-sr)>1||Math.abs(c-sc)>1) cells.push([r,c]);

    for(let i=cells.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [cells[i],cells[j]]=[cells[j],cells[i]];
    }
    for(let i=0;i<mines;i++) this.grid[cells[i][0]][cells[i][1]].mine=true;

    for(let r=0;r<rows;r++)
      for(let c=0;c<cols;c++){
        if(this.grid[r][c].mine) continue;
        let n=0;
        this.neighbors(r,c).forEach(([nr,nc])=>{ if(this.grid[nr][nc].mine) n++; });
        this.grid[r][c].count=n;
      }
  }

  neighbors(r,c){
    const res=[], {rows,cols}=this.cfg;
    for(let dr=-1;dr<=1;dr++)
      for(let dc=-1;dc<=1;dc++){
        if(!dr&&!dc) continue;
        const nr=r+dr, nc=c+dc;
        if(nr>=0&&nr<rows&&nc>=0&&nc<cols) res.push([nr,nc]);
      }
    return res;
  }

  /* ---- LAYOUT ---- */
  ox(){ return Math.max(16, Math.floor((this.scale.width - this.cfg.cols*CELL)/2)); }
  oy(){ return HUD_H + Math.max(8, Math.floor((this.scale.height - HUD_H - 32 - this.cfg.rows*CELL)/2)); }

  create(){
    this.cameras.main.setBackgroundColor(C.bg);
    this.initGrid();
    this.buildHUD();
    this.buildBoard();
    this.setupInput();

    // Timer event
    this.timerEv = this.time.addEvent({
      delay:1000, loop:true,
      callback:()=>{
        if(!this.running||this.over) return;
        this.timerSec++;
        this.txtTimer.setText(fmt(this.timerSec));
      }
    });
  }

  /* ---- HUD ---- */
  buildHUD(){
    const W = this.scale.width;
    const g = this.add.graphics();

    // HUD background
    g.fillStyle(C.surface, 1);
    g.fillRect(0, 0, W, HUD_H);
    g.lineStyle(1, C.border);
    g.lineBetween(0, HUD_H, W, HUD_H);

    // Grid bg
    g.lineStyle(0.4, C.border, 0.25);
    for(let x=0;x<W;x+=40) g.lineBetween(x,HUD_H,x,this.scale.height);
    for(let y=HUD_H;y<this.scale.height;y+=40) g.lineBetween(0,y,W,y);

    // Title
    this.add.text(24, HUD_H/2, 'MINEFIELD', {
      fontFamily:'monospace', fontSize:'14px', fontStyle:'bold',
      color:'#00e5ff', letterSpacing:6,
    }).setOrigin(0, 0.5);

    // Mine counter
    this.add.text(W/2-100, HUD_H/2-10, 'MINES', {
      fontFamily:'monospace', fontSize:'8px', color:'#5a5a7a', letterSpacing:3,
    }).setOrigin(0.5, 0);
    this.txtMines = this.add.text(W/2-100, HUD_H/2+2, this.cfg.mines.toString(), {
      fontFamily:'monospace', fontSize:'22px', fontStyle:'bold', color:'#ff3b5c',
    }).setOrigin(0.5, 0);

    // Timer
    this.add.text(W/2, HUD_H/2-10, 'TIME', {
      fontFamily:'monospace', fontSize:'8px', color:'#5a5a7a', letterSpacing:3,
    }).setOrigin(0.5, 0);
    this.txtTimer = this.add.text(W/2, HUD_H/2+2, '0:00', {
      fontFamily:'monospace', fontSize:'22px', fontStyle:'bold', color:'#00e5ff',
    }).setOrigin(0.5, 0);

    // Best
    const best = LB.best(this.diff);
    this.add.text(W/2+100, HUD_H/2-10, 'BEST', {
      fontFamily:'monospace', fontSize:'8px', color:'#5a5a7a', letterSpacing:3,
    }).setOrigin(0.5, 0);
    this.txtBest = this.add.text(W/2+100, HUD_H/2+2, fmt(best), {
      fontFamily:'monospace', fontSize:'22px', fontStyle:'bold', color:'#ffaa00',
    }).setOrigin(0.5, 0);

    // Diff + nav buttons (right side)
    const bx = W - 24;
    this.makeHudBtn(bx-220, HUD_H/2, 'MENU',   ()=>this.scene.start('Menu'));
    this.makeHudBtn(bx-140, HUD_H/2, 'NEW',     ()=>this.scene.restart({ diff:this.diff }));

    const diffCols = { easy:C.success, medium:C.accent, hard:C.danger };
    const diffG = this.add.graphics();
    const dc = diffCols[this.diff];
    diffG.lineStyle(1, dc, 0.8);
    diffG.strokeRoundedRect(bx-72, HUD_H/2-12, 72, 24, 4);
    diffG.fillStyle(dc, 0.1);
    diffG.fillRoundedRect(bx-72, HUD_H/2-12, 72, 24, 4);
    this.add.text(bx-36, HUD_H/2, DIFF[this.diff].label, {
      fontFamily:'monospace', fontSize:'10px', fontStyle:'bold',
      color: '#'+dc.toString(16).padStart(6,'0'), letterSpacing:2,
    }).setOrigin(0.5);
  }

  makeHudBtn(x, y, label, cb){
    const g = this.add.graphics();
    const draw = (h)=>{
      g.clear();
      g.lineStyle(1, h?C.accent:C.border, h?0.9:0.5);
      g.strokeRoundedRect(x-28, y-12, 56, 24, 4);
      if(h){ g.fillStyle(C.accent,0.08); g.fillRoundedRect(x-28,y-12,56,24,4); }
    };
    draw(false);
    const t = this.add.text(x, y, label, {
      fontFamily:'monospace', fontSize:'10px', color:'#5a5a7a', letterSpacing:2,
    }).setOrigin(0.5);
    const z = this.add.zone(x,y,56,24).setInteractive({cursor:'pointer'});
    z.on('pointerover', ()=>{ draw(true); t.setColor('#00e5ff'); });
    z.on('pointerout',  ()=>{ draw(false); t.setColor('#5a5a7a'); });
    z.on('pointerdown', ()=>{ SFX.init(); cb(); });
  }

  /* ---- BOARD ---- */
  buildBoard(){
    if(this.boardGfx) this.boardGfx.destroy();
    this.boardGfx = this.add.graphics();
    if(this.cellTexts){ this.cellTexts.forEach(t=>t.destroy()); }
    this.cellTexts = [];
    this.redrawAll();
  }

  redrawAll(){
    this.boardGfx.clear();
    this.cellTexts.forEach(t=>t.destroy());
    this.cellTexts=[];
    const ox=this.ox(), oy=this.oy();
    for(let r=0;r<this.cfg.rows;r++)
      for(let c=0;c<this.cfg.cols;c++)
        this.drawCell(r,c,ox,oy);
  }

  drawCell(r, c, ox, oy){
    const g   = this.boardGfx;
    const cel = this.grid[r][c];
    const x   = ox + c*CELL;
    const y   = oy + r*CELL;
    const S   = CELL, gap=1, R=3;

    if(cel.revealed){
      // revealed bg
      g.fillStyle(cel.mine ? 0x2a0a10 : C.revealed);
      g.fillRoundedRect(x+gap, y+gap, S-gap*2, S-gap*2, R);

      if(cel.mine){
        this.drawMine(g, x+S/2, y+S/2, S);
      } else if(cel.count>0){
        const hex = '#'+C.nums[cel.count].toString(16).padStart(6,'0');
        const t = this.add.text(x+S/2, y+S/2, cel.count.toString(), {
          fontFamily:'monospace', fontSize:'13px', fontStyle:'bold', color:hex,
        }).setOrigin(0.5).setDepth(3);
        t._r=r; t._c=c;
        this.cellTexts.push(t);
      }
    } else if(cel.flagged){
      g.fillStyle(C.hidden);
      g.fillRoundedRect(x+gap, y+gap, S-gap*2, S-gap*2, R);
      this.drawFlag(g, x+S/2, y+S/2, S);
    } else {
      // hidden
      g.fillStyle(C.hidden);
      g.fillRoundedRect(x+gap, y+gap, S-gap*2, S-gap*2, R);
      // subtle top-left highlight
      g.lineStyle(0.6, 0x3a3a5e, 0.35);
      g.strokeRoundedRect(x+gap+1, y+gap+1, S-gap*2-2, S-gap*2-2, R);
    }
  }

  drawMine(g, cx, cy, S){
    // glow
    g.fillStyle(C.mine, 0.18);
    g.fillCircle(cx, cy, S*0.42);
    // core
    g.fillStyle(C.mine);
    g.fillCircle(cx, cy, S*0.24);
    // spikes
    for(let i=0;i<8;i++){
      const a=(i/8)*Math.PI*2;
      const r1=S*0.14, r2=S*0.36;
      g.fillStyle(C.mine);
      g.fillTriangle(
        cx+Math.cos(a+0.25)*r1, cy+Math.sin(a+0.25)*r1,
        cx+Math.cos(a-0.25)*r1, cy+Math.sin(a-0.25)*r1,
        cx+Math.cos(a)*r2,       cy+Math.sin(a)*r2
      );
    }
    // shine
    g.fillStyle(0xffffff, 0.3);
    g.fillCircle(cx-S*0.07, cy-S*0.07, S*0.06);
  }

  drawFlag(g, cx, cy, S){
    // pole
    g.fillStyle(C.flag);
    g.fillRect(cx-1, cy-S*0.22, 2, S*0.44);
    // flag triangle
    g.fillStyle(C.flag);
    g.fillTriangle(cx-1, cy-S*0.22, cx-1, cy+S*0.05, cx+S*0.28, cy-S*0.1);
    // base
    g.fillStyle(C.flag, 0.6);
    g.fillRect(cx-S*0.14, cy+S*0.22, S*0.28, 2);
  }

  /* ---- INPUT ---- */
  setupInput(){
    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', ptr=>{
      if(this.over) return;
      SFX.init();
      const {r,c} = this.ptrCell(ptr);
      if(r<0) return;

      if(ptr.rightButtonDown()){
        this.doFlag(r,c);
      } else {
        // chord on double-click
        const now=Date.now();
        if(this._lastClk && this._lastClk.r===r && this._lastClk.c===c && now-this._lastClk.t<320){
          this.doChord(r,c);
          this._lastClk=null;
          return;
        }
        this._lastClk={r,c,t:now};
        this.doReveal(r,c);
      }
    });
  }

  ptrCell(ptr){
    const ox=this.ox(), oy=this.oy();
    const c=Math.floor((ptr.x-ox)/CELL);
    const r=Math.floor((ptr.y-oy)/CELL);
    if(r<0||r>=this.cfg.rows||c<0||c>=this.cfg.cols) return{r:-1,c:-1};
    return{r,c};
  }

  doReveal(r,c){
    const cel=this.grid[r][c];
    if(cel.flagged||cel.revealed) return;

    if(this.firstClk){
      this.firstClk=false;
      this.placeMines(r,c);
      this.running=true;
      SFX.first();
    } else SFX.reveal();

    if(cel.mine){ cel.revealed=true; this.gameLose(r,c); return; }
    this.flood(r,c);
    this.checkWin();
  }

  doFlag(r,c){
    const cel=this.grid[r][c];
    if(cel.revealed) return;
    cel.flagged=!cel.flagged;
    this.flags += cel.flagged?1:-1;
    cel.flagged?SFX.flag():SFX.unflag();
    this.redrawAll();
    this.txtMines.setText((this.cfg.mines-this.flags).toString());
  }

  doChord(r,c){
    const cel=this.grid[r][c];
    if(!cel.revealed||cel.count===0) return;
    const nb=this.neighbors(r,c);
    const fc=nb.filter(([nr,nc])=>this.grid[nr][nc].flagged).length;
    if(fc!==cel.count) return;
    SFX.chord();
    let boom=null;
    nb.forEach(([nr,nc])=>{
      const n=this.grid[nr][nc];
      if(!n.flagged&&!n.revealed){
        if(n.mine){ boom=[nr,nc]; n.revealed=true; }
        else this.flood(nr,nc);
      }
    });
    if(boom){ this.gameLose(boom[0],boom[1]); return; }
    this.checkWin();
  }

  flood(r,c){
    const q=[[r,c]], seen=new Set();
    while(q.length){
      const [cr,cc]=q.shift();
      const k=cr*1000+cc;
      if(seen.has(k)) continue;
      seen.add(k);
      const cel=this.grid[cr][cc];
      if(cel.revealed||cel.flagged||cel.mine) continue;
      cel.revealed=true;
      this.revealed++;
      if(cel.count===0) this.neighbors(cr,cc).forEach(nb=>q.push(nb));
    }
    this.redrawAll();
  }

  checkWin(){
    const safe=this.cfg.rows*this.cfg.cols - this.cfg.mines;
    if(this.revealed>=safe) this.gameWin();
  }

  /* ---- GAME OVER ---- */
  gameLose(mr,mc){
    this.over=true; this.running=false;
    SFX.lose();
    this.explodeVfx(mr,mc);

    // cascade reveal mines
    let delay=0;
    for(let r=0;r<this.cfg.rows;r++)
      for(let c=0;c<this.cfg.cols;c++)
        if(this.grid[r][c].mine&&!this.grid[r][c].flagged){
          const rr=r,cc=c;
          this.time.delayedCall(delay,()=>{ this.grid[rr][cc].revealed=true; this.redrawAll(); });
          delay+=35;
        }

    this.time.delayedCall(delay+500, ()=>this.showLoseOverlay());
  }

  explodeVfx(r,c){
    const ox=this.ox(), oy=this.oy();
    const cx=ox+c*CELL+CELL/2, cy=oy+r*CELL+CELL/2;

    // Phaser particles (emitter)
    const parts=[];
    for(let i=0;i<32;i++){
      const ang=Math.random()*Math.PI*2;
      const spd=60+Math.random()*140;
      const g=this.add.graphics().setDepth(10);
      const col=[C.danger,C.warn,C.flag,0xffffff][Math.floor(Math.random()*4)];
      g.fillStyle(col);
      const sz=3+Math.random()*5;
      g.fillRect(-sz/2,-sz/2,sz,sz);
      g.setPosition(cx,cy);
      this.tweens.add({
        targets:g, x:cx+Math.cos(ang)*spd, y:cy+Math.sin(ang)*spd,
        alpha:0, duration:600+Math.random()*400, ease:'Power2',
        onComplete:()=>g.destroy()
      });
    }

    // screen flash
    const flash=this.add.rectangle(0,0,this.scale.width*2,this.scale.height*2,C.danger,0.25).setDepth(9);
    this.tweens.add({ targets:flash, alpha:0, duration:400, onComplete:()=>flash.destroy() });

    // camera shake
    this.cameras.main.shake(350, 0.012);
  }

  showLoseOverlay(){
    this.buildOverlay(false, this.timerSec, this.revealed);
  }

  gameWin(){
    this.over=true; this.running=false;
    SFX.win();

    // sparkle
    for(let i=0;i<16;i++){
      this.time.delayedCall(i*60, ()=>{
        const x=Math.random()*this.scale.width;
        const y=HUD_H+Math.random()*(this.scale.height-HUD_H);
        const g=this.add.graphics().setDepth(8);
        g.fillStyle(C.success, 0.9);
        g.fillCircle(0,0,3+Math.random()*3);
        g.setPosition(x,y);
        this.tweens.add({targets:g,y:y-40,alpha:0,duration:700,onComplete:()=>g.destroy()});
      });
    }

    const isRecord = LB.add(this.diff, this.timerSec);
    this.time.delayedCall(800, ()=>this.buildOverlay(true, this.timerSec, 0, isRecord));
  }

  /* ---- OVERLAY (Win / Lose) ---- */
  buildOverlay(win, time, revealed=0, isRecord=false){
    const W=this.scale.width, H=this.scale.height;
    const ow=400, oh=win?260:260;
    const ox2=(W-ow)/2, oy2=(H-oh)/2;

    // dim background
    const dim=this.add.rectangle(W/2,H/2,W,H,0x000000,0.75).setDepth(20).setInteractive();

    // box
    const boxG=this.add.graphics().setDepth(21);
    boxG.fillStyle(C.surface2,1);
    boxG.fillRoundedRect(ox2,oy2,ow,oh,10);
    boxG.lineStyle(1.5, win?C.success:C.danger, 0.9);
    boxG.strokeRoundedRect(ox2,oy2,ow,oh,10);

    // icon + title
    const icon = win?'🏆':'💥';
    const title= win?'CLEARED!':'BLOWN UP';
    const tcol = win?'#00ff88':'#ff3b5c';

    this.add.text(W/2, oy2+38, icon,{fontSize:'36px'}).setOrigin(0.5).setDepth(22);
    this.add.text(W/2, oy2+82, title,{
      fontFamily:'monospace',fontSize:'22px',fontStyle:'bold',color:tcol,letterSpacing:6,
    }).setOrigin(0.5).setDepth(22);

    if(isRecord){
      this.add.text(W/2, oy2+108,'★ NEW RECORD',{
        fontFamily:'monospace',fontSize:'10px',fontStyle:'bold',
        color:'#ffaa00',letterSpacing:4,
      }).setOrigin(0.5).setDepth(22);
    }

    // Stats row
    const sy = oy2 + (isRecord?130:118);
    const stats = win
      ? [['TIME', fmt(time)], ['BEST', fmt(LB.best(this.diff))]]
      : [['TIME', fmt(time)], ['FOUND', revealed.toString()]];

    stats.forEach(([lbl,val],i)=>{
      const sx = W/2 + (i-0.5)*120;
      this.add.text(sx, sy, lbl,{fontFamily:'monospace',fontSize:'9px',color:'#5a5a7a',letterSpacing:3}).setOrigin(0.5).setDepth(22);
      this.add.text(sx, sy+18, val,{fontFamily:'monospace',fontSize:'20px',fontStyle:'bold',color:'#e8e8f0'}).setOrigin(0.5).setDepth(22);
    });

    // Buttons
    const by = oy2+oh-44;
    this.overlayBtn(W/2-70, by, 'RETRY',    true,  ()=>{ this.scene.restart({diff:this.diff}); });
    this.overlayBtn(W/2+70, by, 'MENU',     false, ()=>{ this.scene.start('Menu'); });

    // Fade in
    const all=[dim,boxG,...this.children.list.filter(c=>c.depth>=21&&c.depth<=25)];
    all.forEach(c=>{if(c&&c.setAlpha){c.setAlpha(0);this.tweens.add({targets:c,alpha:1,duration:300});}});
  }

  overlayBtn(x, y, label, primary, cb){
    const w=120,h=36;
    const bg=this.add.graphics().setDepth(23);
    const col=primary?C.accent:C.border;

    const draw=(hov)=>{
      bg.clear();
      if(primary){
        bg.fillStyle(hov?0x33eeff:C.accent,1);
        bg.fillRoundedRect(x-w/2,y-h/2,w,h,5);
      } else {
        bg.lineStyle(1, hov?C.text:C.border);
        bg.strokeRoundedRect(x-w/2,y-h/2,w,h,5);
        if(hov){ bg.fillStyle(C.border,0.3); bg.fillRoundedRect(x-w/2,y-h/2,w,h,5); }
      }
    };
    draw(false);

    const t=this.add.text(x,y,label,{
      fontFamily:'monospace',fontSize:'11px',fontStyle:'bold',
      color: primary?'#0a0a0f':'#5a5a7a', letterSpacing:3,
    }).setOrigin(0.5).setDepth(24);

    const z=this.add.zone(x,y,w,h).setInteractive({cursor:'pointer'}).setDepth(25);
    z.on('pointerover', ()=>{ draw(true); if(!primary)t.setColor('#e8e8f0'); });
    z.on('pointerout',  ()=>{ draw(false); if(!primary)t.setColor('#5a5a7a'); });
    z.on('pointerdown', ()=>cb());
  }
}

/* ============================================================
   AUDIO
============================================================ */
const SFX = (()=>{
  let ctx=null;
  const init=()=>{ 
    if(!ctx) ctx=new(window.AudioContext||window.webkitAudioContext)(); 
  };
  
  const osc=(f,t,d,v=0.1,dl=0)=>{
    if(!ctx)return;
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type=t; o.frequency.value=f;
    const T=ctx.currentTime+dl;
    g.gain.setValueAtTime(0,T);
    g.gain.linearRampToValueAtTime(v,T+0.005);
    g.gain.exponentialRampToValueAtTime(0.001,T+d);
    o.start(T); o.stop(T+d);
  };
  
  const noise=(d,v=0.12)=>{
    if(!ctx)return;
    const b=ctx.createBuffer(1,ctx.sampleRate*d,ctx.sampleRate);
    const bd=b.getChannelData(0); 
    for(let i=0;i<bd.length;i++) bd[i]=Math.random()*2-1;
    const s=ctx.createBufferSource(), g=ctx.createGain();
    s.buffer=b; s.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(v,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+d);
    s.start();
  };
  
  return {
    init,
    reveal(){ osc(400+Math.random()*120,'sine',0.07,0.06); },
    flag()  { osc(900,'square',0.05,0.07); osc(1200,'square',0.05,0.05,0.04); },
    unflag(){ osc(550,'square',0.06,0.06); },
    chord() { [0,1,2].forEach(i=>osc(440+i*180,'sine',0.1,0.04,i*0.03)); },
    win()   { [0,4,7,12].forEach((s,i)=>osc(440*Math.pow(2,s/12),'sine',0.4,0.12,i*0.13)); },
    lose()  { noise(0.3,0.2); osc(100,'sawtooth',0.5,0.15,0.05); },
    first() { osc(700,'sine',0.12,0.1); },
  };
})();

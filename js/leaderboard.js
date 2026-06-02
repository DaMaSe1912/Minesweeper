/* ============================================================
   LEADERBOARD
============================================================ */
const LB = {
  _k: 'mf_lb_v3',
  get()  { 
    try { 
      return JSON.parse(localStorage.getItem(this._k))||{easy:[],medium:[],hard:[]}; 
    } catch{
      return{easy:[],medium:[],hard:[]};
    } 
  },
  save(d){ 
    localStorage.setItem(this._k, JSON.stringify(d)); 
  },
  add(diff, t) {
    const d = this.get();
    d[diff] = d[diff]||[];
    d[diff].push(t); 
    d[diff].sort((a,b)=>a-b); 
    d[diff]=d[diff].slice(0,5);
    this.save(d);
    return d[diff][0]===t && d[diff].filter(x=>x===t).length===1;
  },
  best(diff){ 
    return this.get()[diff]?.[0]??null; 
  },
  top(diff) { 
    return this.get()[diff]||[]; 
  },
};

function fmt(s){ 
  if(s===null)return'--:--'; 
  return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`; 
}

// Flag rule + cause logic. Shared by the page and the tests.
const Engine=(()=>{
  const band=p=>p<=3?0:p<=10?1:p<=20?2:p<=50?3:p<=100?4:5;
  const BAND=['top 3','top 10','top 20','top 50','top 100','not in top 100'];
  const P=r=>r?r.p:101;
  const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
  const RULE={window:7,confirm:2,drop:10,settle:14};
  function cause(before,now){
    if(!now)return before&&before.t==='a'?'aio_gone':'left';
    if(before.t==='a'&&now.t!=='a')return'aio_lost';
    if(before.u!==now.u&&before.u!==''&&now.u!=='')return'switch';
    return'slip';
  }
  // A flag opens after 2 readings in a row that are 10+ places worse than the median of the 7 before them AND in a lower band.
  // It closes when the keyword is back near its usual rank (recovered), or after 14 readings at the new level (settled).
  function flagsFor(k){
    const out=[];let f=null;const n=k.r.length;
    for(let i=RULE.window+1;i<n;i++){
      const p=P(k.r[i]);
      if(f){
        if(band(p)<=band(f.base)||p-f.base<RULE.drop){f.state='recovered';f.end=i;out.push(f);f=null}
        else if(i-f.since>=RULE.settle){f.state='settled';f.end=i;out.push(f);f=null}
        continue;
      }
      const base=med(k.r.slice(i-RULE.window-1,i-1).map(P));
      const w=Math.min(p,P(k.r[i-1]));
      if(w-base>=RULE.drop&&band(w)>band(base)){
        let s=i-1;while(s>i-RULE.window&&P(k.r[s-1])-base>=RULE.drop&&band(P(k.r[s-1]))>band(base))s--;
        // "before" is the last normal reading, not just the previous one, so a slide over several days is traced to its start
        let b=s-1;for(let j=s-1;j>=Math.max(0,s-10);j--)if(k.r[j]&&P(k.r[j])<=base+2){b=j;break}
        f={kw:k.kw,base,since:s,opened:i,beforeAt:b,before:k.r[b]||null,state:'open',end:null};
      }
    }
    if(f)out.push(f);
    for(const x of out){const j=x.end==null?n-1:x.end-1;x.now=k.r[j];x.cause=x.before?cause(x.before,x.now):(x.now?'slip':'left')}
    return out;
  }
  return{band,BAND,P,med,RULE,flagsFor,cause};
})();
if(typeof module!=='undefined')module.exports=Engine;

// Everything in the sheet, kept as it is. Shared by the page and the tests.
const Model=(()=>{
  const E=typeof Engine!=='undefined'?Engine:require('./engine.js'),MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
  let SITE='https://www.example.com'; // Replaced by the address that comes with the data
  const host=()=>SITE.replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,'');
  const dash=x=>`${x.slice(0,4)}-${x.slice(4,6)}-${x.slice(6)}`,num=v=>/^\d+$/.test((v||'').trim())?+v:null;
  const header=e=>{const s='*.'+host()+'/*',c=s+'_'+e;return['Keyword',c,c+'_visibility',c+'_type',c+'_landing',s+'_difference',s+'_visibility_difference','Tags','Intents','CPC','Search Volume','Keyword Difficulty']};
  function load(s){
    if(s.site)SITE=s.site.replace(/\/+$/,'');
    const days=s.days.map((label,i)=>({id:'tab'+i,label,iso:s.iso[i],exp:dash(s.exp[i]),H:header(s.exp[i]),rows:[],src:'sheet'})),cols=s.cols.map(c=>c.split('\n'));
    s.kws.forEach((kw,q)=>{const c=cols.map(l=>l[q].split('\t')),prev=Array(11).fill('');days.forEach((d,i)=>{c.forEach((l,j)=>{if(l[i]!=='')prev[j]=l[i]});if(prev[0]!=='~')d.rows.push([kw,...prev.map(v=>v==='_'?'':v.replace('^',SITE))])})});
    if(s.order)days.forEach((d,i)=>{const m=new Map(d.rows.map(r=>[r[0],r]));d.rows=s.order[i].map(q=>m.get(s.kws[q]))});
    return{days,main:s.main};
  }
  const col=(H,re)=>H.findIndex(h=>re.test(h));
  // days: every file ever added. Two files for one date are both kept: the newest row wins, and older rows fill any gaps.
  function build(files,main){
    const byIso=new Map();const group=new Map();for(const f of files)if(!f.unread){byIso.set(f.iso,f);group.set(f.iso,[...(group.get(f.iso)||[]),f])}
    const days=[...byIso.values()].sort((a,b)=>a.iso<b.iso?-1:1),H=main[0],prim=new Map(main.slice(1).filter(r=>r[1]).map(r=>[r[1].toLowerCase(),r]));
    const maps=days.map(d=>{const m=new Map();for(const f of group.get(d.iso)){const p=f.rankCol??1,t=f.typeCol??3,l=f.linkCol??4;for(const r of f.rows)m.set(r[0].trim().toLowerCase(),{p:num(r[p]),t:(r[t]||'').toLowerCase(),u:(r[l]||'').replace(SITE,''),row:r,imp:f.src==='import'})}return m});
    const names=new Map();for(const r of prim.values())names.set(r[1].toLowerCase(),r[1]);for(const m of maps)for(const[k,x]of m)if(!names.has(k))names.set(k,x.row[0]);
    const svc=days.map(d=>col(d.H,/^search volume$/i)),T={'ai overview':'a','site links':'s'},at=days.map(d=>{const f=group.get(d.iso).find(x=>x.src==='sheet');return f?H.indexOf(f.label):-1});
    const kws=[...names].map(([id,kw])=>{const P=prim.get(id),k={id,kw,prim:!!P,cohort:P?P[0]:'Not in a cohort',kv:P?+P[2]||0:0,r:[],m:[]};
      days.forEach((d,i)=>{const x=maps[i].get(id),sv=P&&at[i]>=0&&!(x&&x.imp)?P[at[i]]:undefined,s=num(sv),p=s??(x?x.p:null);
        k.m.push(!x&&s==null);k.r.push(p==null?null:{p,t:x?T[x.t]||'o':'o',u:x?x.u:'',...(x&&s!=null&&x.p!==s?{alt:x.p}:{})})});
      if(!k.kv)for(let i=days.length-1;i>=0&&!k.kv;i--){const x=maps[i].get(id);if(x&&svc[i]>=0)k.kv=+x.row[svc[i]]||0}
      return k});
    days.forEach((d,i)=>{d.n=maps[i].size;let same=i>0,seen=0;if(i)for(const[k,x]of maps[i]){const y=maps[i-1].get(k);if(y){seen++;if(x.p!==y.p||x.u!==y.u){same=false;break}}}
      d.copy=same&&seen>20;d.notes=[];if(d.copy)d.notes.push('Same numbers as '+days[i-1].label);if(d.exp!==d.iso)d.notes.push('Holds the Semrush export of '+d.exp);const full=Math.max(...maps.map(x=>x.size));if(d.n<full*.5)d.notes.push(`Only ${d.n} rows`);else if(d.n<full)d.notes.push(`${full-d.n} fewer keywords than now`)});
    return{days,dates:days.map(d=>d.iso),kws:kws.sort((a,b)=>b.prim-a.prim)};
  }
  // The reading a week earlier. If that date has no tab, the closest earlier one within 3 days.
  function weekBefore(D,i){const t=Date.parse(D.dates[i])-7*864e5;for(let j=i-1;j>=0;j--){const x=Date.parse(D.dates[j]);if(x<=t)return t-x<=3*864e5?j:-1}return-1}
  // Copied tabs and days without data are shown but not used to open or close flags.
  function flags(D,k){const ix=[];for(let i=0;i<D.dates.length;i++)if(!k.m[i]&&!D.days[i].copy)ix.push(i);
    return E.flagsFor({kw:k.kw,r:ix.map(i=>k.r[i])}).map(f=>({...f,k,prior:ix.slice(f.opened-8,f.opened-1),since:ix[f.since],opened:ix[f.opened],beforeAt:ix[f.beforeAt],end:f.end==null?null:ix[f.end]}))}
  return{load,build,weekBefore,flags,num,host,MON,get SITE(){return SITE}};
})();
if(typeof module!=='undefined')module.exports=Model;

/* Search Pulse. In the demo everything runs in this page and nothing leaves the browser. Hosted, it reads and writes your Google Sheet. */
const E=Engine,P=E.P;
let LOADED=Model.load(SHEET);
let FILES=[...LOADED.days],D=Model.build(FILES,LOADED.main),FLAGS=[];
const S={range:30,all:false,p:'7',end:null,mo:0,cf:null,ct:null,by:null,why:null,whyBy:'cause',day:null,band:0,moreUp:false,moreDn:false,dsort:'sheet',file:null,fq:'',ftab:'open',ov:'moved',fcause:'all',q:'',cohort:'all',rtype:'all',view:'chart'};
const $=(s,r=document)=>r.querySelector(s);

/* ---------- helpers ---------- */
function h(tag,a,...kids){const [t,...c]=tag.split('.');const e=document.createElement(t||'div');if(c.length)e.className=c.join(' ');
  if(a&&(typeof a!=='object'||a.nodeType||Array.isArray(a))){kids.unshift(a);a=null}
  for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v)}
  for(const k of kids.flat(3))if(k!=null&&k!==false)e.append(k.nodeType?k:String(k));return e}
function sv(tag,a,...kids){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in a||{}){if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else if(a[k]!=null)e.setAttribute(k,a[k])}for(const k of kids.flat(2))if(k!=null)e.append(k.nodeType?k:String(k));return e}
const IC={clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2',cal:'M8 2v4M16 2v4M3 4h18v18H3zM3 10h18',bell:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0',grid:'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',flag:'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7',search:'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3',layers:'M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5',upload:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',out:'M7 17 17 7M7 7h10v10',right:'M5 12h14M12 5l7 7-7 7',chev:'m9 18 6-6-6-6',moon:'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z',panel:'M3 3h18v18H3zM9 3v18',check:'M20 6 9 17l-5-5',x:'M18 6 6 18M6 6l12 12',help:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',swap:'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',down:'m22 17-8.5-8.5-5 5L2 7M16 17h6v-6',up:'m22 7-8.5 8.5-5-5L2 17M16 7h6v6',bot:'M12 8V4H8M4 8h16v12H4zM2 14h2M20 14h2M15 13v2M9 13v2',hand:'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',bolt:'M13 2 3 14h9l-1 8 10-12h-9z',bug:'M8 6a4 4 0 0 1 8 0M6 10a6 6 0 0 1 12 0v4a6 6 0 0 1-12 0zM12 20v-9M2 13h4M18 13h4M3 21l3.5-3M21 21l-3.5-3M3 6l3.5 2.5M21 6l-3.5 2.5',branch:'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9',file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6'};
const ic=(n,z=16,c)=>sv('svg',{width:z,height:z,viewBox:'0 0 24 24',fill:'none',stroke:c||'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},sv('path',{d:IC[n]}));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dt=iso=>+iso.slice(8)+' '+MON[+iso.slice(5,7)-1];
const at=i=>dt(D.dates[i]);
const last=()=>D.dates.length-1;
const url=u=>!u?'No link recorded':u==='/'?'/ (homepage)':u;
const href=u=>/^http/.test(u)?u:Model.SITE+u;
const nf=n=>n.toLocaleString('en-US');
const isA=r=>!!r&&r.t==='a';
const rtxt=r=>r?String(r.p):'Not ranked';
const usable=k=>{const o=[];for(let i=0;i<D.dates.length;i++)if(!k.m[i]&&!D.days[i].copy)o.push(i);return o};
let WK=null;const wk=i=>{if(!WK||WK.d!==D)WK={d:D,m:D.dates.map((_,j)=>Model.weekBefore(D,j))};return WK.m[i]??-1};
const plural=(n,w,p)=>n+' '+(n===1?w:p||w+'s');
const slug=k=>encodeURIComponent(k);
const CAN=!HOST||FIRST.canUpload;let ROUTE='#/overview';const route=()=>HOST?ROUTE:location.hash,goTo=(r,push=true)=>{ROUTE=r;render();if(push)google.script.history.push(null,null,r.slice(1))},go=x=>{if(HOST)goTo('#/'+x);else location.hash='#/'+x};

function recompute(){FLAGS=D.kws.flatMap(k=>Model.flags(D,k))}
const inScope=f=>S.all||f.k.prim;
const openFlags=()=>FLAGS.filter(f=>f.state==='open'&&inScope(f));
const in10=r=>P(r)<=10;
const top10=(i,ks)=>ks.filter(k=>in10(k.r[i])).length;
// Dropped far enough to flag, but only in the latest reading. It flags if the next reading agrees.
const watching=()=>{const b=last(),busy=new Set(FLAGS.filter(f=>f.state==='open').map(f=>f.kw));return pool().map(k=>{const ix=usable(k);return{k,ok:ix.at(-1)===b&&ix.length>7,base:E.med(ix.slice(-8,-1).map(i=>P(k.r[i])))}}).filter(({k,base,ok})=>ok&&!busy.has(k.kw)&&P(k.r[b])-base>=E.RULE.drop&&E.band(P(k.r[b]))>E.band(base)).sort((x,y)=>y.k.kv-x.k.kv)};
const pool=()=>S.all?D.kws:D.kws.filter(k=>k.prim);

/* ---------- tooltip ---------- */
const tip=h('div.tip',{role:'status'});document.body.append(tip);
function showTip(ev,nodes){tip.replaceChildren(...nodes.flat().filter(Boolean));tip.style.display='block';const r=tip.getBoundingClientRect();let x=ev.clientX+14,y=ev.clientY+14;if(x+r.width>innerWidth-8)x=ev.clientX-r.width-14;if(y+r.height>innerHeight-8)y=innerHeight-r.height-8;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px'}
const hideTip=()=>{tip.style.display='none'};
const tr_=(c,v,l)=>h('div',h('span',{style:`width:10px;height:3px;border-radius:2px;background:${c};flex:none`}),h('b',v),h('span.t',l));

/* ---------- charts ---------- */
function plot(height,draw){const el=h('div',{style:`height:${height}px;width:100%`});let w=0;new ResizeObserver(()=>{const n=Math.round(el.clientWidth);if(n&&n!==w){w=n;el.replaceChildren(draw(n,height))}}).observe(el);return el}
const span=()=>{const b=last();return[Math.max(0,b-S.range+1),b]};

function rankChart(k,f){return plot(280,(w,H)=>{const a=Math.max(0,last()-S.range+1),b=last(),L=34,R=10,T=12,B=24,gap=26,n=b-a||1;
  const vals=k.r.slice(a,b+1).filter(Boolean).map(r=>r.p);const top=Math.max(10,...vals,f?Math.min(100,f.base):0),mx=top<=10?10:top<=20?20:top<=50?50:Math.max(100,top);
  const H0=H-B-gap,x=i=>L+(w-L-R)*(i-a)/n,y=p=>p>mx?H0+gap*.65:T+(H0-T)*(p-1)/(mx-1),g=sv('svg',{width:w,height:H,role:'img','aria-label':`Rank history for ${k.kw}`});
  if(f){const s=Math.max(a,f.since),e=f.end==null?b:f.end;if(e>=a)g.append(sv('rect',{x:x(s),width:Math.max(4,x(e)-x(s)),y:T-6,height:H-B-T+6,fill:'var(--bad-bg)',rx:4}))}
  for(const t of [1,10,20,50,100].filter(t=>t<=mx&&(mx<=20||t!==20||mx<=50)))g.append(sv('line',{x1:L,x2:w-R,y1:y(t),y2:y(t),stroke:'var(--grid)'}),sv('text',{x:L-8,y:y(t)+4,'text-anchor':'end','font-size':11,fill:'var(--dim)'},t));
  g.append(sv('text',{x:L-8,y:y(999)+4,'text-anchor':'end','font-size':11,fill:'var(--dim)'},'100+'),sv('line',{x1:L,x2:w-R,y1:H0+6,y2:H0+6,stroke:'var(--line)','stroke-dasharray':'2 4'}));
  if(f&&f.base<=mx)g.append(sv('line',{x1:L,x2:w-R,y1:y(f.base),y2:y(f.base),stroke:'var(--dim)','stroke-dasharray':'5 4'}),sv('text',{x:L+6,y:y(f.base)+(y(f.base)<T+18?14:-6),'font-size':11,fill:'var(--dim)'},'Usual rank '+(f.base>100?'100+':f.base)));
  let d='';for(let i=a;i<=b;i++)if(!k.m[i])d+=(d?'L':'M')+x(i).toFixed(1)+' '+y(P(k.r[i])).toFixed(1);
  g.append(sv('path',{d,fill:'none',stroke:'var(--dim)','stroke-width':1.5,'stroke-linejoin':'round',opacity:.7}));
  for(let i=a;i<=b;i++){if(k.m[i])continue;const r=k.r[i],pr=k.r[i-1],sw=r&&pr&&i>a&&linkMoved(pr,r);if(sw)g.append(sv('circle',{cx:x(i),cy:y(r.p),r:7.5,fill:'none',stroke:'var(--warn)','stroke-width':1.5}));
    g.append(sv('circle',{cx:x(i),cy:y(P(r)),r:4,fill:!r?'var(--card)':isA(r)?'var(--green)':'var(--blue)',stroke:r?'var(--card)':'var(--dim)','stroke-width':1.5}))}
  const step=Math.ceil((n+1)/(w/70));for(let i=b;i>=a;i-=step)g.append(sv('text',{x:Math.max(L+10,Math.min(x(i),w-20)),y:H-6,'text-anchor':'middle','font-size':11,fill:'var(--dim)'},at(i)));
  const cross=sv('line',{y1:T,y2:H-B,stroke:'var(--input)',visibility:'hidden'});g.append(cross);
  g.append(sv('rect',{x:L-6,y:0,width:w-L,height:H-B,fill:'transparent',onpointermove(ev){const bx=g.getBoundingClientRect();const i=Math.max(a,Math.min(b,Math.round(a+(ev.clientX-bx.left-L)/(w-L-R)*n))),r=k.r[i];cross.setAttribute('x1',x(i));cross.setAttribute('x2',x(i));cross.setAttribute('visibility','visible');
    showTip(ev,cellTip(k,i))},onpointerleave(){cross.setAttribute('visibility','hidden');hideTip()}}));
  return g})}
function spark(k,n=30,w=96,H=24){if(k.m.every(x=>x))return h('span.mut','–');const b=last(),a=Math.max(0,b-n+1),vals=[...Array(b-a+1).keys()].map(j=>a+j).filter(i=>!k.m[i]).map(i=>Math.min(101,P(k.r[i]))),lo=Math.min(...vals),hi=Math.max(...vals),rg=Math.max(8,hi-lo),x=i=>3+(w-6)*i/Math.max(1,vals.length-1),y=v=>3+(H-6)*(v-lo)/rg;
  const r=k.r[b];return sv('svg',{width:w,height:H,'aria-hidden':'true'},sv('path',{d:vals.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(''),fill:'none',stroke:'var(--dim)','stroke-width':1.5,'stroke-linejoin':'round'}),sv('circle',{cx:x(vals.length-1),cy:y(vals.at(-1)),r:3,fill:!r?'var(--dim)':isA(r)?'var(--green)':'var(--blue)'}))}

/* ---------- shared pieces ---------- */
const CAUSE={aio_lost:['Lost AI Overview citation','eye','bad'],aio_gone:['Lost AI Overview, then unranked','eye','bad'],switch:['Google switched pages','swap','warn'],left:['Left the top 100','x','bad'],slip:['Same page, lower rank','down','info']};
const causeBadge=f=>h(`span.badge.${CAUSE[f.cause][2]}`,ic(CAUSE[f.cause][1],12),CAUSE[f.cause][0]);
const rank=r=>h('span.rk',r&&h('span.sq',{style:`background:var(${isA(r)?'--green':'--blue'})`,title:isA(r)?'AI Overview citation':'Organic'}),r?h('span',r.p):h('span.mut','Not ranked'));
const linkMoved=(p,r)=>!!p&&!!r&&p.u!==''&&r.u!==''&&p.u!==r.u;
// What a rank on one day means: the link it was for, and the same day a week earlier
function cellTip(k,i){const r=k.r[i],w=wk(i),q=w<0?null:k.r[w],d=D.days[i],line=(c,r)=>tr_(c,r.p,isA(r)?'AI Overview citation':r.t==='s'?'Site links':'Organic');
  return[h('div',h('span',{style:'font-weight:600'},at(i)),h('span.t',k.kw)),k.m[i]?h('div.t','No data in the sheet for this day'):r?line(isA(r)?'var(--green)':'var(--blue)',r):h('div.t','Not ranked'),r&&h('div.lk',url(r.u)),r&&r.alt!==undefined&&h('div.t',`The ${at(i)} tab says ${r.alt??'not ranked'}. This is the summary tab’s number.`),
    w<0?null:h('div.wk',h('span.t',`Week before, ${at(w)}`),h('b',{style:'text-align:left'},k.m[w]?'No data':rtxt(q))),q&&r&&linkMoved(q,r)&&h('div.lk.t',url(q.u)),...d.notes.filter(n=>/Same|Holds/.test(n)).map(n=>h('div.t',n.replace(/(\d{4}-\d\d-\d\d)/,x=>dt(x))))]}
const tipOn=(e,fn)=>{e.addEventListener('pointermove',ev=>showTip(ev,fn()));e.addEventListener('pointerleave',hideTip);e.addEventListener('focus',()=>{const r=e.getBoundingClientRect();showTip({clientX:r.left,clientY:r.bottom-8},fn())});e.addEventListener('blur',hideTip);return e};
// A rank that shows its link on hover and opens it on click
function rk(k,i){const r=k.r[i];if(k.m[i])return h('span.mut','No data');const o=h('span.rk',r&&h('span.sq',{style:`background:var(${isA(r)?'--green':'--blue'})`}),r?String(r.p):h('span.mut','Not ranked'));return tipOn(r&&r.u?h('a.hv',{href:href(r.u),target:'_blank',rel:'noopener',onclick:e=>e.stopPropagation()},o):h('span.hv',o),()=>cellTip(k,i))}
// The usual rank, with the seven readings behind it on hover
const usual=(k,base,prior)=>tipOn(h('span.hv',base>100?'100+':String(base)),()=>[h('div',h('span',{style:'font-weight:600'},'Middle of these 7 readings')),...prior.map(i=>h('div',h('span.t',{style:'width:46px;flex:none'},at(i)),h('b',k.r[i]?k.r[i].p:'–'),h('span.t',k.r[i]?url(k.r[i].u):'Not ranked')))]);
function delta(from,to){const d=P(from)-P(to);if(!d)return h('span.delta','No change');if(!from)return h('span.delta.up','New');if(!to)return h('span.delta.dn','Dropped out');return h('span.delta.'+(d>0?'up':'dn'),(d>0?'↑ ':'↓ ')+Math.abs(d))}
const seg=(opts,cur,fn,label)=>h('div.seg',{role:'group','aria-label':label},opts.map(([v,l])=>h('button'+(v===cur?'.on':''),{'aria-pressed':String(v===cur),onclick:()=>fn(v)},l)));
const poolSeg=()=>h('select.field',{'aria-label':'Keywords',title:'Primary keywords are the ones on your main tab. All keywords includes every row in the daily tabs.',onchange:e=>{S.all=e.target.value==='all';S.cohort='all';render()}},[['prim','Primary keywords ('+D.kws.filter(k=>k.prim).length+')'],['all','All keywords ('+D.kws.length+')']].map(([v,l])=>h('option',{value:v,selected:S.all===(v==='all')},l)));
const head=(t,s,...r)=>h('div.row',{style:'justify-content:space-between;align-items:flex-end;gap:12px'},h('div',h('h1',t),s&&h('p.sub',s)),h('div.row',r));
const typeLegend=()=>h('div.lg',h('span',h('span.sq',{style:'background:var(--blue)'}),'Organic'),h('span',h('span.sq',{style:'background:var(--green)'}),'AI Overview citation'),h('span',h('span',{style:'width:10px;height:10px;border-radius:50%;border:1.5px solid var(--warn)'}),'Ranking page changed'));

/* ---------- the period: one control drives every number on the page ---------- */
const PRE=[['2','Last 2 days'],['7','7 days'],['30','30 days'],['60','60 days'],['90','90 days'],['pm','Last month'],['all','All time'],['custom','Custom']];
// The latest day that has nearly every keyword, so a partial file can't distort the totals
const lastFull=ks=>{for(let i=last();i>0;i--)if(ks.filter(k=>k.m[i]).length<=ks.length*.02)return i;return last()};
const onOrBefore=t=>{let j=0;for(let i=0;i<D.dates.length;i++)if(Date.parse(D.dates[i])<=t)j=i;return j};
function period(top=last()){const ix=x=>x&&D.dates.includes(x)?D.dates.indexOf(x):null;
  if(S.p==='all')return[0,top];
  if(S.p==='custom'){let b=ix(S.ct)??top,a=ix(S.cf)??Math.max(0,wk(b));if(a>b)[a,b]=[b,a];return[a,b]}
  if(S.p==='pm'){const m=D.dates.map(x=>x.slice(0,7)),u=[...new Set(m)],c=u[Math.max(0,u.indexOf(m[top])-1-S.mo)];return[m.indexOf(c),m.lastIndexOf(c)]}
  const b=ix(S.end)??top,n=+S.p;return[n===2?Math.max(0,b-1):Math.min(Math.max(0,b-1),onOrBefore(Date.parse(D.dates[b])-n*864e5)),b]}
function periodBar(top=last()){const [a,b]=period(top),n=+S.p,set=x=>{Object.assign(S,x);render()},latest=S.p==='pm'?S.mo===0:b>=top,
    back=()=>S.p==='pm'?set({mo:S.mo+1}):set({end:D.dates[a]}),fwd=()=>{if(S.p==='pm')return set({mo:S.mo-1});const j=n===2?b+1:D.dates.findIndex(x=>Date.parse(x)>=Date.parse(D.dates[b])+n*864e5);set({end:j<0||j>=top?null:D.dates[j]})},
    pick=(v,k,l)=>h('select.field',{'aria-label':l,onchange:e=>set({cf:D.dates[a],ct:D.dates[b],[k]:e.target.value})},D.dates.map((x,i)=>h('option',{value:x,selected:i===v},D.days[i].label)).reverse());
  return h('div.row',seg(PRE,S.p,v=>set(v==='custom'?{cf:D.dates[a],ct:D.dates[b],p:v}:{p:v,end:null,mo:0}),'Period'),
    S.p==='custom'?h('span.row',pick(a,'cf','First day'),h('span.mut','to'),pick(b,'ct','Last day')):h('span.pill',!['all'].includes(S.p)&&h('button',{'aria-label':'Earlier',disabled:a===0,onclick:back},'‹'),h('b',`${at(a)} → ${at(b)}`),S.p!=='all'&&h('button',{'aria-label':'Later',disabled:latest,onclick:fwd},'›')))}
// The columns to show: every day, or one day a week counting back from the last day, so each column is the week before the next
const days=(a,b)=>[...Array(b-a+1).keys()].map(j=>a+j);
function weeks(a,b){const o=[];for(let i=b;i>=a;){o.unshift(i);const w=wk(i),n=w>=0?w:onOrBefore(Date.parse(D.dates[i])-7*864e5);if(n>=i)break;i=n}return o}

/* ---------- who came into and dropped out of the top 10, step by step, with the keywords behind any step ---------- */
const chip=(k,i,ref)=>tipOn(h('button.kc',{onclick:()=>openPanel(k)},h('b',{style:isA(k.r[i])?'color:var(--good)':''},k.r[i]?k.r[i].p:'–'),h('span',k.kw),ref!=null&&h('em',k.r[ref]?'was '+k.r[ref].p:'was unranked')),()=>cellTip(k,i));
const byRank=i=>(x,y)=>P(x.r[i])-P(y.r[i])||y.kv-x.kv;
const chipGroup=(t,c,l,i,ref)=>l.length?h('div.kg',h('p',h('span.dot',{style:`background:var(${c})`}),h('b',t),h('span.mut',l.length)),h('div.kcs',[...l].sort(byRank(i)).map(k=>chip(k,i,ref)))):null;
// Both graphs show at least 14 days, so a short period still has context
const wide=(a,b)=>Math.min(a,Math.max(0,b-13));
const byWeek=(a,b)=>S.by?S.by==='week':b-a>31;
const steps=(a,b)=>byWeek(a,b)?weeks(Math.min(a,onOrBefore(Date.parse(D.dates[b])-49*864e5)),b):days(wide(a,b),b);
function topPane(ks,a,b){const ix=steps(a,b),wkly=byWeek(a,b),prevOf=j=>j?ix[j-1]:wkly?wk(ix[0]):ix[0]-1;
  const V=ix.map((i,j)=>{const p=prevOf(j),g={i,p,in:[],out:[],stay:[],add:[],gone:[]};for(const k of ks){const now=in10(k.r[i]),was=p>=0&&in10(k.r[p]);if(now)(p<0||k.m[p]?g.add:was?g.stay:g.in).push(k);else if(was)(k.m[i]?g.gone:g.out).push(k)}g.t=g.in.length+g.stay.length+g.add.length;return g}),n=V.length,sel=V.find(v=>D.dates[v.i]===S.day)||V.at(-1);
  const el=plot(264,(w,H)=>{const L=6,R=6,T=22,B=58,bw=(w-L-R)/n,U=Math.max(1,...V.map(v=>v.in.length)),O=Math.max(1,...V.map(v=>v.out.length)),u=(H-T-B-18)/(U+O),zero=T+U*u,x=j=>L+bw*(j+.5),c=Math.min(26,Math.max(4,bw*.62)),g=sv('svg',{width:w,height:H,role:'img','aria-label':V.map(v=>`${at(v.i)}: ${v.in.length} came in, ${v.out.length} dropped out, ${v.t} in the top 10`).join('. ')});
    const step=Math.ceil(40/bw),num=bw>=18;
    V.forEach((v,j)=>{const on=v===sel,inP=v.i>=a,o=inP?1:.4,I=v.in.length,X=v.out.length;
      if(on)g.append(sv('rect',{x:x(j)-bw/2+1,y:2,width:bw-2,height:H-4,rx:8,fill:'var(--muted)'}));
      if(I)g.append(sv('rect',{x:x(j)-c/2,y:zero-1-I*u,width:c,height:I*u,rx:3,fill:'var(--blue)',opacity:o}));
      if(X)g.append(sv('rect',{x:x(j)-c/2,y:zero+1,width:c,height:X*u,rx:3,fill:'var(--red)',opacity:o}));
      const tx=(y,t,a_)=>g.append(sv('text',{x:x(j),y,'text-anchor':'middle','font-size':12,fill:inP?'var(--fg)':'var(--dim)',...a_},t));
      if(num||on){if(I)tx(zero-6-I*u,I);if(X)tx(zero+14+X*u,X);tx(H-29,v.t,{'font-weight':600,'font-size':13})}
      if((n-1-j)%step===0)tx(H-10,at(v.i),{'font-size':11,fill:on?'var(--fg)':'var(--dim)',...(j===n-1&&n>1&&bw<44?{x:w-2,'text-anchor':'end'}:j===0&&bw<44?{x:2,'text-anchor':'start'}:{})})});
    g.append(sv('line',{x1:L,x2:w-R,y1:zero,y2:zero,stroke:'var(--input)'}),sv('line',{x1:L,x2:w-R,y1:H-B+10,y2:H-B+10,stroke:'var(--grid)'}));
    const near=e=>V[Math.max(0,Math.min(n-1,Math.floor((e.clientX-g.getBoundingClientRect().left-L)/bw)))];
    g.append(sv('rect',{x:0,y:0,width:w,height:H,fill:'transparent',style:'cursor:pointer',onclick:e=>{S.day=D.dates[near(e).i];render()},onpointermove:e=>{const v=near(e);showTip(e,[h('div',h('span',{style:'font-weight:600'},at(v.i)),h('span.t',`${v.t} in the top 10`)),tr_('var(--blue)',v.in.length,'came in'),tr_('var(--red)',v.out.length,'dropped out'),v.add.length&&h('div.t',`${v.add.length} more with no data ${v.p<0?'before':'on '+at(v.p)}`),v.gone.length&&h('div.t',`${v.gone.length} with no data on this day`),h('div.t','Click to list the keywords')])},onpointerleave:hideTip}));return g});
  const ref=sel.p>=0?sel.p:null,on=at(sel.i);
  return h('div.duo',h('div',el,h('div.lg',{style:'margin-top:8px'},h('span',h('span.sq',{style:'background:var(--blue)'}),'Came in'),h('span',h('span.sq',{style:'background:var(--red)'}),'Dropped out'),h('span',h('b',{style:'color:var(--fg);font-weight:600'},V.at(-1).t),'Total in the top 10'))),
    h('div.side2',h('div.row',{style:'justify-content:space-between;margin-bottom:8px'},h('b',`${sel.t} in the top 10 on ${on}`),sel!==V.at(-1)&&h('button.lk2',{style:'font-size:13px',onclick:()=>{S.day=null;render()}},'Back to '+at(b))),
      h('div.kl',{tabindex:0},chipGroup(ref==null?'':'Came in since '+at(ref),'--blue',sel.in,sel.i,ref),chipGroup(ref==null?'':'Dropped out since '+at(ref),'--red',sel.out,sel.i,ref),chipGroup('Stayed in the top 10','--dim',sel.stay,sel.i),chipGroup(ref==null?'In the top 10':'In the top 10, no data on '+at(ref),'--dim',sel.add,sel.i))))}
/* ---------- every rank group, then and now, with its keywords ---------- */
const BANDS=[['1–3',1,3,1],['4–10',4,10,1],['11–20',11,20,0],['21–50',21,50,0],['51–100',51,100,0],['Below 100',101,1e9,-1]];
function bandPane(ks,a,b){const inB=(k,i,j)=>{const p=k.r[i]?k.r[i].p:999;return p>=BANDS[j][1]&&p<=BANDS[j][2]},R=BANDS.map(([l,,,g],j)=>({l,g,j,n:ks.filter(k=>inB(k,b,j)).length,w:ks.filter(k=>inB(k,a,j)).length})),mx=Math.max(1,...R.flatMap(r=>[r.n,r.w])),sel=S.band,now=ks.filter(k=>inB(k,b,sel));
  return h('div.duo',h('div.bb',h('div.bbh',h('span','Rank'),h('span',''),h('span','Change')),R.map(r=>{const d=r.n-r.w,s=d*r.g;return h('button.bbr'+(r.j===sel?'.on':''),{'aria-pressed':String(r.j===sel),onclick:()=>{S.band=r.j;render()}},h('span',r.l),h('span.bbt',h('span',h('i',{style:`width:${r.n/mx*82}%`}),h('b',r.n)),h('span',h('u',{style:`width:${r.w/mx*82}%`}),h('small',r.w))),h('span',{style:`color:var(${s>0?'--good':s<0?'--bad':'--dim'})`},d?(d>0?'+':'−')+Math.abs(d):'0'))}),h('div.lg',{style:'margin-top:8px'},h('span',h('span.sq',{style:'background:var(--blue)'}),at(b)),h('span',h('span.sq',{style:'background:var(--faint)'}),at(a)))),
    h('div.side2',h('div',{style:'margin-bottom:8px'},h('b',`${now.length} ranked ${BANDS[sel][0].toLowerCase()} on ${at(b)}`)),h('div.kl',{tabindex:0},now.length?[chipGroup('Moved up into this group','--good',now.filter(k=>!inB(k,a,sel)&&P(k.r[a])>P(k.r[b])),b,a),chipGroup('Moved down into this group','--bad',now.filter(k=>!inB(k,a,sel)&&P(k.r[a])<P(k.r[b])),b,a),chipGroup('Already here','--blue',now.filter(k=>inB(k,a,sel)),b)]:h('p.mut','No keywords in this group'))))}

/* ---------- gains and drops ---------- */
const rise=(k,a,b)=>Math.min(101,P(k.r[a]))-Math.min(101,P(k.r[b]));
// "Ranking well": in the top 10 that day, and in the top 10 on a typical day of the 7 readings up to it
const ranksWell=(k,a)=>{const v=[];for(let i=a;i>=0&&v.length<7;i--)if(!k.m[i])v.push(P(k.r[i]));return in10(k.r[a])&&E.med(v)<=10};
function movers(ks,a,b,up){return ks.filter(k=>!k.m[a]&&!k.m[b]&&(up||ranksWell(k,a))).map(k=>({k,d:rise(k,a,b)*(up?1:-1),best:P(k.r[up?b:a])})).filter(x=>x.d>=3).sort((x,y)=>up?E.band(x.best)-E.band(y.best)||y.d-x.d:y.d-x.d)}
function moverCard(ks,a,b,up){const l=movers(ks,a,b,up),key=up?'moreUp':'moreDn',open=S[key];return h('div.card',h('div.hd',{style:'padding-bottom:8px'},h('span.tile',{style:`background:var(--${up?'good':'bad'}-bg);color:var(--${up?'good':'bad'})`},h('span',{style:up?'transform:scaleY(-1)':''},ic('down'))),h('div',h('h2',up?'Biggest gains':'Biggest drops'),h('p',up?`${plural(l.length,'keyword')} rose 3 or more places`:`${plural(l.length,'keyword')} that ranked in the top 10 fell 3 or more places`))),
  l.length?h('div'+(open?'.mvs':''),h('table.mv',h('thead',h('tr',h('th','Keyword'),h('th.num',at(a)),h('th.num',at(b)),h('th.num',''))),h('tbody',(open?l:l.slice(0,5)).map(({k})=>{const tr=h('tr.go',{onclick:()=>openPanel(k,tr)},h('td',h('button.kwb',h('span.kw',k.kw))),h('td.num',rk(k,a)),h('td.num',h('b',rk(k,b))),h('td.num',delta(k.r[a],k.r[b])));return tr})))):h('div.empty',up?'No gains in this period':'No top 10 keyword dropped in this period'),
  l.length>5?h('div.ft',h('button.btn',{style:'width:100%','aria-expanded':String(!!open),onclick:()=>{S[key]=!open;render()}},open?'Show top 5':`View ${l.length-5} more`)):null)}

/* ---------- overview ---------- */
const listed=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
const WHY={aio:['Lost the AI Overview citation','--red'],left:['No longer ranked','--red'],switch:['Google switched to another page','--warn'],slip:['Same page, lower rank','--dim'],cited:['Now cited in the AI Overview','--green'],back:['Newly ranked','--green'],switchUp:['Another page ranks higher','--green'],climb:['Same page, higher rank','--green']};
function reason(a,b,up){if(up)return isA(b)&&!isA(a)?'cited':!a?'back':linkMoved(a,b)?'switchUp':'climb';return isA(a)&&!isA(b)?'aio':!b?'left':linkMoved(a,b)?'switch':'slip'}
// The keywords behind "came in" or "dropped out", grouped by what changed or by the page
function whyBlock(l,a,b,up){const key=k=>S.whyBy==='page'?(up?k.r[b]:k.r[a])?.u||'':reason(k.r[a],k.r[b],up),m=new Map();for(const k of l)m.set(key(k),[...(m.get(key(k))||[]),k]);const g=[...m].sort((x,y)=>y[1].length-x[1].length);
  return h('div.whyb',h('div.row',{style:'justify-content:space-between;margin-bottom:12px'},h('b',up?`Why ${l.length} came in`:`Why ${l.length} dropped out`),seg([['cause','By cause'],['page','By page']],S.whyBy,v=>{S.whyBy=v;render()},'Group by')),h('div.kl',{tabindex:0},g.map(([v,ks])=>chipGroup(S.whyBy==='page'?url(v):WHY[v][0],S.whyBy==='page'?'--blue':WHY[v][1],ks,b,a))))}
function insight(ks,a,b,both,low){const left=both.filter(k=>in10(k.r[a])&&!in10(k.r[b])),came=both.filter(k=>!in10(k.r[a])&&in10(k.r[b])),why={};left.forEach(k=>{const r=reason(k.r[a],k.r[b],false);why[r]=(why[r]||0)+1});
  const SAY={slip:n=>`${n} slipped on the same page`,aio:n=>`${n} lost ${n===1?'its':'their'} AI Overview citation`,switch:n=>`${n} switched to another page`,left:n=>`${n} no longer ${n===1?'ranks':'rank'}`},causes=Object.entries(why).sort((x,y)=>y[1]-x[1]).map(([r,n])=>SAY[r](n));
  const good=[],bad=[],up3=both.filter(k=>rise(k,a,b)>=3),dn3=both.filter(k=>rise(k,a,b)<=-3);
  if(came.length){const t=[...came].sort((x,y)=>rise(y,a,b)-rise(x,a,b)).slice(0,2);good.push([`${plural(came.length,'keyword')} came into the top 10`,'Led by '+listed(t.map(k=>`${k.kw} (${k.r[a]?k.r[a].p:'unranked'} → ${k.r[b].p})`))])}
  if(left.length)bad.push([`${plural(left.length,'keyword')} dropped out of the top 10`,listed(causes)]);
  if(up3.length)good.push([`${plural(up3.length,'keyword')} rose 3 or more places`]);if(dn3.length)bad.push([`${plural(dn3.length,'keyword')} fell 3 or more places`]);if(low)bad.push([low]);
  const see=(dir,l)=>l.length?h('button.lk2',{style:'font-size:13px;margin-top:10px','aria-expanded':String(S.why===dir),onclick:()=>{S.why=S.why===dir?null:dir;render()}},S.why===dir?'Hide':l.length===1?'See it and why':`See all ${l.length} and why`):null;
  const col=(t,c,i,l,e,x)=>h('div.gb',h('h3',h('span.tile',{style:`background:var(--${c}-bg);color:var(--${c});width:24px;height:24px;border-radius:7px`},h('span',{style:i?'transform:scaleY(-1)':''},ic('down',14))),t),l.length?h('ul',l.map(([m,s])=>h('li',h('b',m),s&&h('small',s)))):h('p.mut',e),x),open=S.why==='up'?came:S.why==='down'?left:[];
  return{left,came,el:[h('div.gbs',col('What went up','good',1,good,'Nothing improved in this period.',see('up',came)),col('What went down','bad',0,bad,'Nothing got worse in this period.',see('down',left))),open.length?whyBlock(open,a,b,S.why==='up'):null]}}
const partNote=(ks,top)=>top<last()?h('div.note',`${at(last())} has only ${ks.filter(k=>!k.m[last()]).length} of ${ks.length} keywords, so this page uses ${at(top)}, the last complete day.`):null;
function Overview(){const ks=pool(),top=lastFull(ks),[a,b]=period(top),both=ks.filter(k=>!k.m[a]&&!k.m[b]),fair=both.length>=ks.length*.98,fl=openFlags();
  const full=D.dates.map((_,i)=>i).filter(i=>i<=b&&!D.days[i].copy&&ks.filter(k=>k.m[i]).length<=ks.length*.02),now=top10(b,ks),li=full.filter(i=>i<b&&top10(i,ks)<=now).at(-1),low=top10(b,both)<top10(a,both)&&fair&&full.at(-1)===b&&full.length>14&&(li===undefined?`The top 10 total (${now}) is the lowest so far`:b-li>14?`The top 10 total (${now}) is the lowest since ${at(li)}`:'');
  const n=(f,i,l)=>l.filter(k=>f(k.r[i])).length,stat=(l,c,f,bad)=>{const x=n(f,b,ks),p=n(f,a,both),q=n(f,b,both),e=q-p;return h('div.st4',h('span.l',c&&h('span.sq',{style:`background:${c}`}),l),h('div.v',x),h('p',h('span',{style:`color:var(${!e?'--dim':(e>0)!==!!bad?'--good':'--bad'});font-weight:500`},e?(e>0?'↑ ':'↓ ')+Math.abs(e):'No change'),h('span.mut',fair?` from ${p}`:` (${p} to ${q} of ${both.length})`)))};
  const I=insight(ks,a,b,both,low),verb=(c,l)=>`${c} ${c===1?'keyword':'keywords'} came into the top 10, ${l} dropped out`,w=byWeek(a,b);
  return[head('Overview','How our keywords rank on Google',poolSeg()),h('div.row',periodBar(top),bySeg(a,b)),partNote(ks,top),
  h('div.card',h('div.sum',h('div',h('p.mut',`${at(b)} compared with ${at(a)}${fair?'':`, for the ${both.length} keywords in the sheet on both days`}`),h('h2',I.came.length||I.left.length?verb(I.came.length,I.left.length):'No keyword entered or left the top 10'))),I.el,
    h('div.stats',stat('In the top 10',null,in10),stat('AI Overviews','var(--green)',isA),stat('Outside top 100',null,r=>P(r)>100,true),h('a.st4',{href:'#/flags'},h('span.l',ic('flag',14),'Flagged now'),h('div.v',fl.length),h('p',h('span.lk2','Review flags'))))),
  h('div.grid.g2m',moverCard(ks,a,b,true),moverCard(ks,a,b,false)),
  h('div.card',h('div.hd',{style:'flex-wrap:wrap'},h('div',h('h2',S.view==='all'?'Where every keyword ranks':'Joined and left the top 10'),h('p',S.view==='all'?'Click a group to list its keywords':`Each ${w?'week':'day'} against the one before. Click a ${w?'week':'day'} to list its keywords.`)),h('span.sp'),seg([['chart','Top 10'],['all','All ranks']],S.view,v=>{S.view=v;render()},'Graph')),h('div.bd',S.view==='all'?bandPane(both,a,b):topPane(ks,a,b))),
  heatCard(ks,fl,a,b)]}
const bySeg=(a,b)=>seg([['day','Daily'],['week','Weekly']],byWeek(a,b)?'week':'day',v=>{S.by=v;render()},'Columns');
const toEnd=w=>(requestAnimationFrame(()=>{w.scrollLeft=w.scrollWidth}),w);
/* ---------- heat grid: ten keywords, darker is better ---------- */
function heatCard(ks,fl,a,b){const ix=steps(a,b),body=h('tbody'),has=ks.filter(k=>!k.m[a]&&!k.m[b]),size=(x,y)=>Math.abs(rise(y,a,b))-Math.abs(rise(x,a,b));
  const all=({moved:()=>has.filter(k=>in10(k.r[a])!==in10(k.r[b])).sort(size),top:()=>ks.filter(k=>ix.some(i=>k.r[i])).sort((x,y)=>y.kv-x.kv),gain:()=>movers(ks,a,b,true).map(x=>x.k),drop:()=>movers(ks,a,b,false).map(x=>x.k),flag:()=>[...new Set(fl.map(f=>f.k))].sort((x,y)=>y.kv-x.kv)})[S.ov](),list=all.slice(0,10);let t=null;
  if(list.length){const{mk,headRow}=gridParts(ix,body,a,b);body.append(...list.map(mk));t=toEnd(h('div.tw.gridw.hm',h('table',h('thead',headRow),body)))}
  return h('div.card',h('div.hd',{style:'padding-bottom:12px;flex-wrap:wrap'},h('div',h('h2','Rank heat grid'),h('p','Stronger blue is better. Hover for the link and the week before. Click a keyword to see why it moved.')),h('span.sp'),h('div.row',h('select.field',{'aria-label':'Keywords shown',onchange:e=>{S.ov=e.target.value;render()}},[['moved','Joined or left the top 10'],['gain','Biggest gains'],['drop','Biggest drops'],['top','Most searched'],['flag','Flagged']].map(([v,l])=>h('option',{value:v,selected:S.ov===v},l))))),
    t||h('div.empty','No keywords to show'),h('div.ft',gridLegend(true),h('button.btn',{style:'margin-top:10px',onclick:()=>{S.rtype=S.ov==='flag'?'flag':S.ov==='moved'?'moved':'all';S.dsort={gain:'gain',drop:'drop',top:'vol'}[S.ov]||'sheet';S.q='';S.cohort='all';go('keywords')}},S.ov==='moved'||S.ov==='flag'?`See all ${all.length}`:`See all ${ks.length} keywords`,ic('right',14))))}

/* ---------- flags ---------- */
function Flags(){const isW=S.ftab==='watching',tabs={open:openFlags(),closed:FLAGS.filter(f=>f.state!=='open'&&inScope(f))},w=watching(),b=last();
  let list=isW?w.map(({k,base})=>({k,kw:k.kw,base,since:b,cause:null})):tabs[S.ftab];const cs=Object.keys(CAUSE).filter(c=>list.some(f=>f.cause===c));if(S.fcause!=='all'&&!cs.includes(S.fcause))S.fcause='all';
  list=list.filter(f=>S.fcause==='all'||f.cause===S.fcause).sort((x,y)=>y.since-x.since||y.k.kv-x.k.kv);const closed=S.ftab==='closed',body=h('tbody');
  if(list.length)lazyRows(body,list,f=>{const tr=h('tr.go',{onclick:()=>openPanel(f.k,tr,isW?null:f)},h('td',h('button.kwb',h('span',{style:'min-width:0'},h('span.kw',f.kw),h('span.mut.s2',f.k.kv?nf(f.k.kv)+' searches':'No search volume')))),h('td.num',isW?(f.base>100?'100+':f.base):usual(f.k,f.base,f.prior)),h('td.num',rk(f.k,closed?f.opened:b)),h('td',isW?h('span.mut','One day only so far'):causeBadge(f)),h('td',{style:'white-space:nowrap'},at(f.since)),h('td',{style:'white-space:nowrap'},closed?h('span.badge'+(f.state==='recovered'?'.good':''),(f.state==='recovered'?'Recovered ':'Stayed lower, ')+at(f.end)):spark(f.k)));return tr});
  return[head('Flags','Keywords 10 or more places below their usual rank, two days in a row',poolSeg()),
  h('div.row',seg([['open','Open '+tabs.open.length],['watching','New drops '+w.length],['closed','Closed '+tabs.closed.length]],S.ftab,v=>{S.ftab=v;S.fcause='all';render()},'State'),!isW&&h('select.field',{'aria-label':'Cause',onchange:e=>{S.fcause=e.target.value;render()}},h('option',{value:'all'},'Any cause'),cs.map(c=>h('option',{value:c,selected:S.fcause===c},CAUSE[c][0]))),isW&&h('span.mut',{style:'font-size:13px'},'These become flags if the next day confirms the drop.')),
  h('div.card',list.length?h('div.tw',h('table',{style:'min-width:720px'},h('thead',h('tr',h('th','Keyword'),h('th.num','Usual'),h('th.num',closed?'Dropped to':'Now'),h('th','Likely cause'),h('th','Since'),h('th',closed?'Outcome':'Trend'))),body)):h('div.empty','Nothing here'))]}

/* ---------- keyword + flag trace ---------- */
function events(k,from,f){const out=[],ix=usable(k);for(let j=1;j<ix.length;j++){const i=ix[j];if(i<from)continue;const p=k.r[ix[j-1]],r=k.r[i];let t=null,c='var(--dim)',s=[];
    if(p&&!r){t='Left the results';c='var(--bad)';s.push('Was '+p.p+' with '+url(p.u))}
    else if(!p&&r){t='Back in the results at '+r.p;c='var(--good)';s.push(url(r.u))}
    else if(p&&r){const sw=linkMoved(p,r);if(isA(p)&&!isA(r)){t='Lost the AI Overview citation';c='var(--bad)'}else if(!isA(p)&&isA(r)){t='Cited in the AI Overview';c='var(--green)'}else if(sw){t='Google switched pages';c='var(--warn)'}else if(Math.abs(p.p-r.p)>=10){t=r.p>p.p?'Dropped on the same page':'Climbed on the same page';c=r.p>p.p?'var(--bad)':'var(--good)'}
      if(t){s.push(`Rank ${rtxt(p)} → ${rtxt(r)}`);if(sw)s.push('Page: '+url(p.u)+' → '+url(r.u))}}
    if(t)out.push({i,t,c,s});if(f&&i===f.opened)out.push({i,t:'Flag opened',c:'var(--fg)',s:['Second reading in a row well below the usual rank']})}
  return out.reverse()}
// Each day with its link and the week before, so nothing sits behind a summary number
function dayTable(k,groups){const row=i=>{const r=k.r[i],w=wk(i),pr=k.r[i-1];return h('tr',h('td',{style:'white-space:nowrap'},at(i)),h('td.num',rk(k,i)),h('td.num',w<0?h('span.mut','–'):rk(k,w)),h('td',r&&r.u?h('div.url',{style:'max-width:440px',title:url(r.u)},h('a',{href:href(r.u),target:'_blank',rel:'noopener'},url(r.u))):h('span.mut',k.m[i]?'No data in the sheet':r?'No link recorded':'–'),r&&linkMoved(pr,r)&&h('span.badge.warn',{style:'margin-top:3px'},'Link changed')))};
  return h('div.tw',h('table',h('thead',h('tr',h('th','Day'),h('th.num','Rank'),h('th.num','Week before'),h('th','Link it ranked with'))),groups.map(([t,ix])=>h('tbody',t&&h('tr.gh',h('td',{colspan:4},t)),ix.map(row)))))}
function explain(f){const b=f.before,n=f.now,u=b?url(b.u):'',bd=at(f.beforeAt);
  // Where the rank stood right before the page or result type changed, so an earlier slide isn't blamed on the change
  let pre='';if(b)for(let i=f.beforeAt+1;i<=last();i++){if(f.k.m[i])continue;const r=f.k.r[i],p=f.k.r[i-1];if(!r||r.u!==b.u||r.t!==b.t){if(p&&p.p-b.p>=5)pre=` It had already slipped to ${p.p} before that, so this may not be the whole cause.`;break}}
  const x={aio_lost:()=>({why:`On ${bd}, rank ${b.p} was a citation in Google’s AI Overview, using ${u}. Google no longer cites us, so the export now shows our normal result at ${n.p}.`+(n.u!==b.u?` That result is a different page: ${url(n.u)}.`:''),next:'Compare the cited page with the sources the AI Overview uses now, then refresh its opening answer.',sure:'Clear in the data'}),
    aio_gone:()=>({why:`On ${bd}, rank ${b.p} was a citation in Google’s AI Overview, using ${u}. We’re no longer cited, and none of our pages is in the top 100.`,next:'Check that the page is still indexed, then compare it with the sources cited now.',sure:'Clear in the data'}),
    switch:()=>({why:`On ${bd}, ${u} ranked ${b.p}. Google now ranks ${url(n.u)} instead, at ${n.p}. Two of our pages are competing for this term.`+pre,next:'Choose the page that should rank. Link to it from the other page, or merge the two.',sure:'Likely'}),
    left:()=>({why:(b?`${u} ranked ${b.p} on ${bd}. `:'')+'No page of ours is in the top 100 now. The export doesn’t say why.',next:'Check that the page is live and indexed, and whether it was changed around that date.',sure:'Cause unknown'}),
    slip:()=>({why:`${u||'The same page'} still ranks, but fell from ${b?b.p:f.base} on ${bd} to ${n?n.p:'outside the top 100'}. The page and the result type are the same, so the export can’t explain it.`,next:'Check whether the page was edited, and which competitors moved above it.',sure:'Cause unknown'})};
  return x[f.cause]()}
function related(f){const e=f.end??last();return FLAGS.filter(g=>g!==f&&inScope(g)&&Math.abs(g.since-f.since)<=2).map(g=>{const same=f.before&&g.before&&f.before.u&&f.before.u===g.before.u;return{g,why:same?'Same page dropped':g.k.cohort===f.k.cohort?'Same cohort':null,s:same?0:1}}).filter(x=>x.why).sort((x,y)=>x.s-y.s||y.g.k.kv-x.g.k.kv).slice(0,6)}
/* ---------- all keywords: the sheet's main tab, with links on hover ---------- */
function download(name,rows){const q=v=>/[",\n]/.test(v=String(v??''))?'"'+v.replace(/"/g,'""')+'"':v,a=h('a',{href:URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'})),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
// Adds rows as they scroll into view, so 556 keywords by 71 days stays quick
function lazyRows(body,list,make,n=60){let i=0;const end=h('tr',h('td',{style:'height:1px;padding:0;border:0'})),io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))more()},{rootMargin:'800px'});
  const more=()=>{end.remove();body.append(...list.slice(i,i+n).map(make));i+=n;if(i<list.length){body.append(end);io.unobserve(end);io.observe(end)}else io.disconnect()};more()}
function Keywords(){const ks=pool(),top=lastFull(ks),[a,b]=period(top),ix=byWeek(a,b)?steps(a,b):days(a,b),body=h('tbody'),count=h('span.mut',{style:'font-size:13px'}),flagged=new Set(openFlags().map(f=>f.kw));let list=[];
  const ch=k=>k.m[a]||k.m[b]?0:rise(k,a,b),both=k=>!k.m[a]&&!k.m[b],{mk,headRow}=gridParts(ix,body,a,b),SHOW={all:()=>true,flag:k=>flagged.has(k.kw),top:k=>in10(k.r[b]),moved:k=>both(k)&&in10(k.r[a])!==in10(k.r[b]),aio:k=>isA(k.r[b]),none:k=>!k.m[b]&&!k.r[b]};
  const draw=()=>{list=ks.filter(k=>(!S.q||k.id.includes(S.q.toLowerCase().trim()))&&(S.cohort==='all'||k.cohort===S.cohort)&&SHOW[S.rtype](k));const o={vol:(x,y)=>y.kv-x.kv,gain:(x,y)=>ch(y)-ch(x),drop:(x,y)=>ch(x)-ch(y),rank:(x,y)=>P(x.r[b])-P(y.r[b])}[S.dsort];if(o)list.sort(o);
    count.textContent=plural(list.length,'keyword');body.replaceChildren();if(list.length)lazyRows(body,list,mk);else body.append(h('tr',h('td',{colspan:ix.length+1},h('div.empty','No keywords match'))))};
  const sel=(k,o,l)=>h('select.field',{'aria-label':l,onchange:e=>{S[k]=e.target.value;draw()}},o.map(([v,t])=>h('option',{value:v,selected:S[k]===v},t)));
  draw();
  return[head('All keywords','Your sheet, day by day. Hover over a rank for its link. Click a keyword to see why it moved.',poolSeg()),
    h('div.row',periodBar(top),bySeg(a,b)),
    h('div.card',h('div.row',{style:'padding:12px 16px;border-bottom:1px solid var(--line)'},h('input.field',{type:'search',placeholder:'Search keywords','aria-label':'Search keywords',value:S.q,oninput:e=>{S.q=e.target.value;draw()},style:'width:200px'}),sel('rtype',[['all','Every keyword'],['top','In the top 10'],['moved','Joined or left the top 10'],['aio','AI Overview citations'],['none','Not ranked'],['flag','Flagged']],'Show'),sel('cohort',[['all','All cohorts'],...[...new Set(ks.map(k=>k.cohort))].map(c=>[c,c])],'Cohort'),sel('dsort',[['sheet','Sheet order'],['gain','Biggest gain'],['drop','Biggest drop'],['vol','Most searched'],['rank','Best rank']],'Sort'),h('span.sp'),count,h('button.btn',{onclick:()=>download('keywords.csv',[['Cohort','Keyword','KV',...ix.map(i=>D.days[i].label),...ix.map(i=>D.days[i].label+' link')],...list.map(k=>[k.cohort,k.kw,k.kv||'',...ix.map(i=>k.m[i]?'':k.r[i]?k.r[i].p:'-'),...ix.map(i=>k.r[i]&&k.r[i].u?href(k.r[i].u):'')])])},'Download CSV')),toEnd(h('div.tw.sheet.gridw',h('table',h('thead',headRow),body))),
      h('div.ft',gridLegend()))]}

/* ---------- daily sheets: every file, every row, every column ---------- */
function Sheets(){const f=FILES.find(x=>x.id===S.file)||[...FILES].reverse().find(x=>D.days.includes(x))||FILES.at(-1),shown=D.days.includes(f),body=h('tbody'),count=h('span.mut',{style:'font-size:13px'}),total=FILES.reduce((s,x)=>s+x.rows.length,0);
  const draw=()=>{const q=S.fq.toLowerCase().trim(),l=q?f.rows.filter(r=>r.some(c=>String(c).toLowerCase().includes(q))):f.rows;count.textContent=`${plural(l.length,'row')}, ${plural(f.H.length,'column')}`;body.replaceChildren();if(l.length)lazyRows(body,l,r=>h('tr',f.H.map((_,j)=>{const v=r[j]??'';return h('td'+(j===0?'.st.kw':/^-?[\d.]+$/.test(v)?'.num':''),/^https?:/.test(v)?h('div.url',{title:v},h('a',{href:v,target:'_blank',rel:'noopener'},v)):v===''?h('span.mut','–'):v)})));else body.append(h('tr',h('td',{colspan:f.H.length},h('div.empty','No rows match'))))};draw();
  const opts=[...FILES].sort((x,y)=>(x.iso||'9')<(y.iso||'9')?1:-1),notes=f.unread?[f.unread]:[...(f.notes||[]),...(shown?[]:['Kept. A newer file for this date is shown where they differ.'])];
  return[head('Daily sheets',`Every tab and file exactly as added: ${nf(FILES.length)} in all, ${nf(total)} rows`,h('a.btn',{href:'#/import'},CAN?'Back to Import':'Back to all days')),
    h('div.card',h('div.row',{style:'padding:12px 16px;border-bottom:1px solid var(--line)'},h('select.field',{'aria-label':'File',onchange:e=>{S.file=e.target.value;render()}},opts.map(x=>h('option',{value:x.id,selected:x===f},x.label+(x.src==='import'?' (imported)':'')))),h('input.field',{type:'search',placeholder:'Search this file','aria-label':'Search this file',value:S.fq,oninput:e=>{S.fq=e.target.value;draw()},style:'width:220px'}),notes.map(n=>h('span.badge.warn',n.replace(/(\d{4}-\d\d-\d\d)/,x=>dt(x)))),h('span.sp'),count,h('button.btn',{onclick:()=>download(f.label.replace(/\W+/g,'-').toLowerCase()+'.csv',[f.H,...f.rows])},'Download CSV')),
      h('div.tw.sheet',h('table',{style:'white-space:nowrap'},h('thead',h('tr',f.H.map((c,j)=>h('th'+(j===0?'.st':''),c||'(no name)')))),body)))]}

/* ---------- import: keeps every file, never blocks ---------- */
function parseCSV(t){const R=[];let r=[],c='',q=false;t=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const head=t.slice(0,3000).split('\n').find(l=>/^"?keyword"?\s*[,;\t]/i.test(l))||'';const sep=head.includes('\t')?'\t':(head.split(';').length>head.split(',').length?';':',');
  for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===sep){r.push(c);c=''}else if(x==='\n'){r.push(c);R.push(r);r=[];c=''}else c+=x}if(c||r.length){r.push(c);R.push(r)}return R}
// One file can hold several dates. Each date becomes its own day, and every row and column stays.
function readExport(text,name,key){const R=parseCSV(text),hi=R.findIndex(r=>/^keyword$/i.test((r[0]||'').trim())),base={src:'import',name,key},raw=u=>[{...base,id:key+':raw',label:name,iso:null,unread:u,H:R[0]||['(empty)'],rows:R.slice(1)}];
  if(hi<0)return raw(/\.xls/i.test(name)||/^PK/.test(text)?'This is an Excel file. Choose CSV when you export from Semrush.':'There’s no “Keyword” column, so this isn’t the Position Tracking rankings export.');
  const H=R[hi].map(s=>s.trim()),cols=H.map((c,i)=>({c,i,m:/_(\d{8})$/.exec(c)})).filter(x=>x.m),own=cols.filter(x=>x.c.toLowerCase().includes(Model.host().toLowerCase())),use=own.length?own:cols,rows=R.slice(hi+1).filter(r=>r.some(c=>c!==''));
  if(!use.length)return raw('This is a different Semrush report. Export the rankings overview from Position Tracking instead.');
  return use.map(x=>{const d=x.m[1],iso=`${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6)}`;return{...base,id:key+':'+d,label:+d.slice(6)+' '+Model.MON[+d.slice(4,6)-1],iso,exp:iso,H,rows,skip:hi,filter:R.slice(0,hi).map(r=>r.join(',')).find(l=>/filter:/i.test(l))||'',rankCol:x.i,typeCol:H.indexOf(x.c+'_type'),linkCol:H.indexOf(x.c+'_landing')}})}
function notesFor(d){if(d.unread)return[d.unread];const n=[],have=D.dates.indexOf(d.iso),names=new Set(d.rows.map(r=>r[0].trim().toLowerCase())),miss=D.kws.filter(k=>!names.has(k.id)),fresh=[...names].filter(x=>!D.kws.some(k=>k.id===x)),pos=new Map(d.rows.map(r=>[r[0].trim().toLowerCase(),Model.num(r[d.rankCol])])),fd=/_(\d{4})(\d\d)(\d\d)(?: ?\(\d+\))?\.\w+$/.exec(d.name||'');
  if(fd&&`${fd[1]}-${fd[2]}-${fd[3]}`!==d.iso)n.push(`The file name says ${dt(`${fd[1]}-${fd[2]}-${fd[3]}`)}, but the ranks inside are for ${dt(d.iso)}.`);
  if(d.filter)n.push('This file was exported with a Semrush filter on, so it only has part of your keywords. Clear the filter in Semrush and export again for the full list.');
  const i=have>=0?have:D.days.length-1,shared=D.kws.filter(k=>pos.has(k.id)&&!k.m[i]),diff=shared.filter(k=>(pos.get(k.id)??null)!==(k.r[i]?.p??null)).length;
  if(have>=0)n.push(diff?`${dt(d.iso)} is already here. ${plural(diff,'rank')} differ, and this file’s will be shown. The earlier one is kept.`:`${dt(d.iso)} is already here and every rank matches, so adding it changes nothing.`);else{if(d.iso<D.dates.at(-1))n.push(`${dt(d.iso)} is missing from your sheet. It goes in its place in the history.`);if(shared.length>20&&!diff)n.push(`Every rank matches ${at(i)}. It may be the same export.`)}
  if(miss.length&&!d.filter)n.push(`${plural(miss.length,'keyword')} not in this file. They show “No data” for this day, not a drop.`);if(fresh.length)n.push(`${plural(fresh.length,'new keyword')} will be added: ${fresh.slice(0,3).join(', ')}${fresh.length>3?'…':''}`);
  if(d.typeCol<0)n.push('No result type column, so AI Overview citations can’t be told apart for this day.');if(d.linkCol<0)n.push('No landing page column, so there are no links for this day.');return n}
// Imported files are stored in this browser only
const DB={open:()=>new Promise((y,n)=>{const r=indexedDB.open('search-pulse-demo',1);r.onupgradeneeded=()=>r.result.createObjectStore('files',{keyPath:'key'});r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)}),async run(mode,fn){if(HOST)return null;try{const d=await DB.open();return await new Promise((y,n)=>{const t=d.transaction('files',mode),r=fn(t.objectStore('files'));t.oncomplete=()=>y(r.result);t.onerror=()=>n(t.error)})}catch(e){return null}}};
const rebuild=()=>{D=Model.build(FILES,LOADED.main);recompute()};
let IMP=null,DONE=null;
function preview(days){const E2=Model.build([...FILES,...days],LOADED.main),n=E2.dates.length-1,iso=days.filter(d=>!d.unread).map(d=>d.iso).sort().at(-1);if(!iso||E2.dates[n]!==iso)return null;const ks=E2.kws.filter(k=>S.all||k.prim),f=ks.flatMap(k=>Model.flags(E2,k)),w=Model.weekBefore(E2,n);return{part:ks.filter(k=>k.m[n]).length>ks.length*.02,o:f.filter(x=>x.opened===n).length,c:f.filter(x=>x.end===n).length,t:top10(n,ks),w:w<0?null:top10(w,ks),wd:w<0?'':dt(E2.dates[w])}}
async function addFiles(list){const days=list.flatMap(x=>x.days);FILES.push(...days);rebuild();for(const x of list)await DB.run('readwrite',s=>s.put({key:x.key,name:x.name,text:x.text,sample:x.sample}))}
async function removeFile(key){FILES=FILES.filter(f=>f.src!=='import'||key&&f.key!==key);await DB.run('readwrite',s=>key?s.delete(key):s.clear());DONE=IMP=null;S.file=S.end=S.day=S.why=null;rebuild();render()}
/* ---------- what the import would write to the Google Sheet (preview only, nothing is sent) ---------- */
const FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const tabName=iso=>+iso.slice(8)+' '+FULL[+iso.slice(5,7)-1];
const colName=n=>{let s='';while(n>0){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s};
const PRIMARY=()=>D.kws.filter(k=>k.prim);
function sheetPlan(list){const have=D.dates.slice(),done=[];return list.filter(d=>!d.unread).sort((x,y)=>x.iso<y.iso?-1:1).map(d=>{const dup=have.includes(d.iso),all=[...new Set([...have,d.iso])].sort(),pos=all.indexOf(d.iso),end=pos===all.length-1;if(!dup)have.push(d.iso);have.sort();
  let tab=tabName(d.iso);if(dup)tab+=` (${D.days.length&&FILES.filter(f=>f.iso===d.iso).length+1+done.filter(x=>x===d.iso).length})`;done.push(d.iso);const col=colName(4+pos),prim=PRIMARY(),pm=new Map(d.rows.map(r=>[r[0].trim().toLowerCase(),r[d.rankCol]])),miss=prim.filter(k=>!pm.has(k.id)).length,rc=colName(d.rankCol+1);
  return{d,dup,tab,col,end,pm,miss,rows:prim.length,f:r=>`=VLOOKUP(B${r},'${tab}'!A:${rc},${d.rankCol+1},0)`,prev:all[pos-1],skip:d.skip||0}})}
function sheetCard(P_){if(!P_||!P_.length)return null;const x=P_.at(-1),step=(n,t,s)=>h('div.chk',h('span.num1',n),h('div',t,s&&h('small',s)));
  return h('details.gsd',h('summary','What this would add to your Google Sheet'),h('div',{style:'padding-top:12px'},h('p.mut',{style:'font-size:13px;margin-bottom:12px'},'This demo isn’t connected to a sheet, so nothing was written.'+(P_.length>1?` Showing ${x.tab}.`:'')),
      step(1,`A new tab named “${x.tab}”`,x.dup?'That day already has a tab, so the old one stays and this gets its own.':null),
      step(2,x.skip?`The ${x.skip} rows above the “Keyword” header removed`:'No rows to remove above the “Keyword” header',`${nf(x.d.rows.length)} keyword rows and all ${x.d.H.length} columns stay`),
      step(3,x.dup?`Column ${x.col} of “Primary Keyword Tracking” pointed to the new tab`:`Column ${x.col} ${x.end?'added':'inserted'} in “Primary Keyword Tracking”`,h('code',x.f(2))),
      x.miss?step(4,`${plural(x.miss,'primary keyword')} would show #N/A`,'They aren’t in this file'):null))}

/* ---------- hosted: each file added here is written to the Google Sheet by its own script ---------- */
const Sheet={send:csv=>new Promise((y,n)=>google.script.run.withSuccessHandler(y).withFailureHandler(e=>n(new Error(String(e.message).replace(/^(\w*Error: )+/,'')))).addDay(csv))};
async function sendAll(jobs){for(const j of jobs){if(j.state==='ok')continue;j.state='wait';render();try{j.r=await Sheet.send(j.text);j.state='ok';if(HOST&&j.r.changed){ADDS++;FILES.push(...j.days);rebuild()}}catch(e){j.state='err';j.msg=e.message}}if(HOST&&DONE){const bad=jobs.filter(j=>j.state==='err').length;DONE.ok=!bad;DONE.t=bad?`${plural(bad,'day')} not added`:jobs.every(j=>!j.r.changed)?'Nothing to add':DONE.t1;DONE.s=bad?'The sheet didn’t take everything. See why below.':jobs.every(j=>!j.r.changed)?'The sheet already has these ranks.':DONE.s1}render();if(HOST&&jobs.some(j=>j.r&&j.r.changed))refresh(true)}
function linkCard(jobs){const url=jobs.map(j=>j.r&&j.r.url).find(Boolean),bad=jobs.some(j=>j.state==='err');return h('div.gsd',{role:'status'},h('b',{style:'font-weight:600'},'Google Sheet'),jobs.map(j=>h('div.chk',ic(j.state==='ok'?'check':j.state==='err'?'help':'clock',16,j.state==='ok'?'var(--good)':j.state==='err'?'var(--warn)':'var(--dim)'),h('div',j.state==='wait'?`Adding ${j.label}…`:j.state==='err'?`${j.label} wasn’t added`:j.r.changed?`Tab “${j.r.tab}” and column ${j.r.col} added`:`${j.label} was already there, so nothing changed`,
    h('small',j.state==='wait'?'This can take up to a minute':j.state==='err'?j.msg:j.r.changed?`${j.r.removed} rows above the header removed, ${j.r.keywords} keywords kept, ${j.r.filled} primary keywords filled in${j.r.missing?`, ${j.r.missing} show #N/A because they aren’t in the file`:''}`:`Tab “${j.r.tab}”, column ${j.r.col}`)))),
    url||bad?h('div.row',{style:'margin-top:12px'},url&&h('a.btn',{href:url,target:'_blank',rel:'noopener'},'Open the sheet'),bad&&h('button.btn',{onclick:()=>sendAll(jobs)},'Try again')):null)}

function Import(){const take=list=>{IMP=list.map((x,i)=>{const key='f'+Date.now()+'-'+i,days=readExport(x.text,x.name,key);return{...x,key,days}});DONE=null;render()},read=async fs=>{const l=[];for(const f of fs)l.push({name:f.name,text:await f.text()});if(l.length)take(l)},file=h('input',{type:'file',accept:'.csv,.tsv,.txt,text/csv',multiple:true,hidden:true,'aria-label':'Semrush CSV',onchange:e=>read(e.target.files)});
  const drop=h('div.drop',{ondragover:e=>{e.preventDefault();drop.classList.add('over')},ondragleave:()=>drop.classList.remove('over'),ondrop:e=>{e.preventDefault();drop.classList.remove('over');read(e.dataTransfer.files)}},h('span.tile',{style:'background:var(--muted)'},ic('upload')),h('b',{style:'font-weight:600'},'Drop your Semrush CSV here'),h('p.mut','The Position Tracking rankings export, exactly as it downloads. One day or several.'),h('button.btn.pri',{onclick:()=>file.click()},'Choose files'),file);
  let res=null;
  if(DONE)res=h('div.card',h('div.hd',DONE.ok===false?h('span.tile',{style:'background:var(--muted);color:var(--warn)'},ic('help')):DONE.ok===null?h('span.tile',{style:'background:var(--muted)'},ic('clock')):h('span.tile',{style:'background:var(--good-bg);color:var(--good)'},ic('check')),h('div',h('h2',DONE.t),h('p',DONE.s))),DONE.bare?null:h('div.bd',h('a.btn.pri',{href:'#/overview'},'See the overview',ic('right',14)),DONE.jobs?linkCard(DONE.jobs):sheetCard(DONE.plan)));
  else if(IMP){const days=IMP.flatMap(x=>x.days),ok=days.filter(d=>!d.unread);res=h('div.card',h('div.hd',h('div',h('h2',ok.length?'Check, then add':'This file can’t be used'),h('p',ok.length?`${plural(ok.length,'day')}, ${nf(ok.reduce((s,d)=>s+d.rows.length,0))} keyword rows`:'Nothing was added'))),
    h('div.bd',days.map(d=>{const n=notesFor(d);return h('div.chk',ic(d.unread?'help':'check',16,d.unread||d.filter?'var(--warn)':'var(--good)'),h('div',d.unread?d.name:`${d.label}: ${plural(d.rows.length,'keyword')}`,n.length?n.map(t=>h('small',t)):h('small','Complete')))})),
    h('div.ft',h('div.row',ok.length?h('button.btn.pri',{onclick:async()=>{const l=IMP.map(x=>({...x,days:x.days.filter(d=>!d.unread)})).filter(x=>x.days.length),p=preview(ok),plan=sheetPlan(ok);IMP=null;if(!HOST)await addFiles(l);S.end=S.day=S.why=null;if(S.p==='custom')S.p='7';const jobs=HOST?l.map(x=>({text:x.text,days:x.days,label:x.days.map(d=>d.label).join(', '),iso:x.days[0].iso,state:'wait'})).sort((a,b)=>a.iso<b.iso?-1:1):null;DONE={jobs,plan,t:ok.length===1?ok[0].label+' added':plural(ok.length,'day')+' added',s:p?(p.part?'':`${p.t} keywords in the top 10${p.w==null?'':`, against ${p.w} on ${p.wd}`}. `)+`${plural(p.o,'new flag')}, ${p.c} closed.`:'Added to the history.'};if(HOST)Object.assign(DONE,{t1:DONE.t,s1:DONE.s,t:'Adding to the Google Sheet',s:'Search Pulse updates once the sheet has it.',ok:null});render();if(jobs)sendAll(jobs)}},ok.length===1?'Add this day':'Add these days'):null,h('button.btn',{onclick:()=>{IMP=null;render()}},ok.length?'Cancel':'Try another file'))))}
  const rows=[...FILES].reverse().sort((x,y)=>x.iso<y.iso?1:x.iso>y.iso?-1:0);
  const list=h('div.card',h('div.hd',{style:'padding-bottom:8px'},h('div',h('h2','Days already here'),h('p',HOST?BUSY?`Checking the Google Sheet for changes. This takes about 30 seconds.`:`Matches the Google Sheet as of ${READ.toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.`:'Every tab from your sheet and every file you add, with all rows and columns')),HOST&&h('button.btn',{style:'margin-left:auto',disabled:BUSY,onclick:()=>refresh()},BUSY?'Checking…':'Refresh')),h('div.tw',{style:'max-height:420px;overflow:auto'},h('table',h('thead',h('tr',h('th','Day'),h('th','From'),h('th.num','Rows'),h('th','Note'),h('th',''))),h('tbody',rows.map(d=>h('tr',h('td',{style:'white-space:nowrap'},d.label),h('td',{style:'white-space:nowrap'},d.src==='import'&&!HOST?h('span.badge.info','Your import'):h('span.mut','Google Sheet')),h('td.num',d.rows.length),h('td.mut',{style:'font-size:13px;min-width:180px'},(d.notes||[]).filter(n=>!/fewer/.test(n)).map(n=>n.replace(/(\d{4}-\d\d-\d\d)/,x=>dt(x))).join('. ')),h('td',h('div.row',{style:'justify-content:flex-end;flex-wrap:nowrap;gap:12px'},h('button.lk2',{onclick:()=>{S.file=d.id;go('sheets')}},'View rows'),d.src==='import'&&!HOST&&h('button.lk2',{onclick:()=>removeFile(d.key)},'Remove')))))))));
  if(!CAN)return[head('All days','Every day in the Google Sheet. You can look but not add files: send new exports to the owner of Search Pulse.'),res,list];
  return[head('Import',HOST?`Add the daily Semrush export. Every page here and the Google Sheet update together.`:'Add the daily Semrush export. Every page updates straight away.'),drop,res,list
]}

/* ---------- side panel: the visual explanation of one keyword, next to the grid ---------- */
let PANEL=null;
function closePanel(){if(PANEL){PANEL.remove();PANEL=null;document.querySelectorAll('tr.sel').forEach(x=>x.classList.remove('sel'))}}
function openPanel(k,tr,fl){closePanel();if(tr)tr.classList.add('sel');const b=last(),f=fl||FLAGS.find(x=>x.k===k&&x.state==='open'),open=f&&f.state==='open',ex=open&&f.before&&explain(f),w=wk(b),rel=f?related(f):[],wt=watching().find(x=>x.k===k),ev=events(k,f?Math.max(1,Math.min(f.beforeAt,f.since)-3):Math.max(1,b-29),f).filter(x=>!f||f.end==null||x.i<=f.end+1).slice(0,6);let shown=7;
  const daysEl=h('div',{style:'margin:0 -16px'}),drawDays=()=>daysEl.replaceChildren(dayTable(k,[[`Last ${Math.min(shown,b+1)} days`,[...Array(Math.min(shown,b+1)).keys()].map(j=>b-j)]]),shown<=b?h('div',{style:'padding:10px 16px 0'},h('button.btn',{onclick:()=>{shown=b+1;drawDays()}},`Show all ${b+1} days`)):'');drawDays();
  PANEL=h('aside.panel',{'aria-label':'Explanation for '+k.kw},h('div.hd',{style:'align-items:center'},h('div',{style:'min-width:0'},h('h2',k.kw),h('p',`${k.cohort}${k.kv?` · ${nf(k.kv)} searches a month`:''}`)),h('span.sp'),h('button.btn.ghost.ic',{'aria-label':'Close',onclick:closePanel},ic('x'))),
    h('div.bd',{style:'display:grid;gap:18px'},
      h('div.trio',[[at(b),rk(k,b)],[w<0?'Week before':at(w),w<0?'–':rk(k,w)],[f?'Usual rank':'Change',f?usual(k,f.base,f.prior):w<0||k.m[b]||k.m[w]?'–':delta(k.r[w],k.r[b])]].map(([l,v])=>h('div',h('small',l),h('b',v)))),
      ex?h('div.why',h('div.row',causeBadge(f),h('span.mut',{style:'font-size:12px'},'Flagged since '+at(f.since))),h('p',ex.why),h('p',h('b','Next: '),ex.next)):f&&!open?h('div.why',h('div.row',causeBadge(f)),h('p',`Dropped from its usual ${f.base>100?'100+':f.base} on ${at(f.since)}. ${f.state==='recovered'?'It was back near that rank on':'It stayed lower, so the flag closed on'} ${at(f.end)}.`)):h('p.mut',k.m[b]?'No data in the latest file.':wt?`New drop. It usually ranks ${wt.base>100?'100+':wt.base}. If the next day confirms it, a flag opens.`:'No open flag. The rank is near its usual level.'),
      h('div',rankChart(k,f),h('div',{style:'margin-top:8px'},typeLegend())),
      ev.length?h('div',h('h3',{style:'margin-bottom:10px'},'What happened'),h('ol.tl',ev.map(x=>h('li',h('time',at(x.i)),h('span.dot',{style:`background:${x.c}`}),h('div',h('b',x.t),x.s.map(s=>h('small',s))))))):null,
      rel.length?h('div',h('h3','Dropped around the same time'),rel.slice(0,4).map(({g,why})=>h('button.todo',{style:'padding:8px 0',onclick:()=>openPanel(g.k)},h('span',h('b',g.kw),h('small',why)),h('span',{style:'margin-left:auto;white-space:nowrap'},`${g.base>100?'100+':g.base} → ${g.now?g.now.p:'unranked'}`)))):null,
      daysEl));
  document.body.append(PANEL)}
addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});

/* ---------- the grid, shared by Daily ranks and Overview ---------- */
const heat=r=>!r||r.p>100?'h0':r.p<=3?'h5':r.p<=10?'h4':r.p<=20?'h3':r.p<=50?'h2':'h1';
function gridParts(ix,body,a,b){
  const cell=(k,i)=>{const r=k.r[i],w=wk(i),q=w<0?null:k.r[w],nd=k.m[i],no=w<0||nd||k.m[w],d=no?0:Math.min(101,P(q))-Math.min(101,P(r)),lc=r&&linkMoved(k.r[i-1],r);
    return h('td.dc'+(nd?'':'.'+heat(r)),{'data-i':i},h(r&&r.u?'a':'span',r&&r.u?{href:href(r.u),target:'_blank',rel:'noopener'}:{tabindex:0},h('span.n'+(lc?'.lc':''),isA(r)&&h('span.sq',{style:'background:var(--green)'}),nd?h('span.mut','·'):r?r.p:h('span.mut','–')),h('small'+(d>=3?'.u':d<=-3?'.d':''),no||(!q&&!r)?' ':q?'was '+q.p:'new')))};
  const flags=new Map(openFlags().map(f=>[f.k,f]));
  const mk=k=>{const f=flags.get(k),tr=h('tr',h('td.st',h('button.kwb',{onclick:()=>openPanel(k,tr),title:'See what happened'},h('span',{style:'min-width:0;flex:1'},h('span.kw',k.kw),h('span.mut.s2',f?h('span',{style:'color:var(--bad)'},'Flagged: '+CAUSE[f.cause][0]):k.kv?nf(k.kv)+' searches':'No search volume')),k.m[a]||k.m[b]||(!k.r[a]&&!k.r[b])?h('span.mut','–'):delta(k.r[a],k.r[b]))),ix.map(i=>cell(k,i)));tr._k=k;return tr};
  const hit=e=>{const td=e.target.closest('td[data-i]');if(!td)return hideTip();const k=td.parentNode._k,i=+td.dataset.i;if(e.type==='focusin'){const r=td.getBoundingClientRect();showTip({clientX:r.left,clientY:r.bottom-8},cellTip(k,i))}else showTip(e,cellTip(k,i))};
  body.addEventListener('pointermove',hit);body.addEventListener('focusin',hit);body.addEventListener('pointerleave',hideTip);body.addEventListener('focusout',hideTip);
  const dow=i=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(D.dates[i]+'T00:00:00Z').getUTCDay()];
  const headRow=h('tr',h('th.st',h('div.row',{style:'justify-content:space-between;flex-wrap:nowrap'},h('span','Keyword'),h('span',`${at(a)} → ${at(b)}`))),ix.map(i=>h('th.dh',tipOn(h('span'+(D.days[i].notes.length?'.noted':''),{tabindex:D.days[i].notes.length?0:null},dow(i),h('b',at(i))),()=>[h('div',h('span',{style:'font-weight:600'},D.days[i].label)),...(D.days[i].notes.length?D.days[i].notes:['Complete']).map(x=>h('div.t',x.replace(/(\d{4}-\d\d-\d\d)/,y=>dt(y))))]))));
  return{mk,headRow}}
const gridLegend=compact=>h('div.lg',[['h5','1–3'],['h4','4–10'],['h3','11–20'],['h2','21–50'],['h0','Lower or not ranked']].map(([c,l])=>h('span',h('span.sw.'+c),l)),h('span',h('span.sq',{style:'background:var(--green)'}),'AI Overview citation'),!compact&&h('span',h('span',{style:'color:var(--good)'},'was 18'),'Rank the week before: green if better now, red if worse'),h('span',h('span',{style:'border-bottom:2px solid var(--warn);color:var(--fg)'},'12'),'Link changed'),h('span','· No data'));

/* ---------- shell ---------- */
const TITLES={overview:'Overview',keywords:'All keywords',flags:'Flags',import:CAN?'Import':'All days',sheets:'Daily sheets'};
function render(){hideTip();closePanel();const v0=route().replace(/^#\//,'').split('/')[0],v=TITLES[v0]?v0:'overview',y0=scrollY,same=render.was===v;render.was=v;
  const view={overview:Overview,keywords:Keywords,flags:Flags,import:Import,sheets:Sheets}[v](),on=v==='sheets'?'import':v,nav=(id,i,l,n)=>h('a.nav'+(on===id?'.on':''),{href:'#/'+id,'aria-current':on===id?'page':null},ic(i),l,n!=null&&h('i',n)),shut=$('.app')?.classList.contains('shut');
  const logo=sv('svg',{viewBox:'0 0 24 24',height:22,width:22,fill:'none',stroke:'currentColor','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},sv('path',{d:'M2 12h4l3-8 5 16 3-8h5'}));
  const crumb=h('div.crumb',h('a',{href:'#/overview'},'Search Pulse'),h('em','/'),v==='sheets'?[h('a',{href:'#/import'},TITLES.import),h('em','/')]:null,h('b',TITLES[v]));
  const mine=new Set(FILES.filter(f=>f.src==='import').map(f=>f.key)).size,main=h('main',!HOST&&mine&&v!=='import'?h('div.note',{style:'background:var(--info-bg);color:var(--info)'},`Includes ${plural(mine,'file')} you imported. Saved in this browser only.`,h('a',{href:'#/import',style:'margin-left:auto;text-decoration:underline'},'Manage')):null,view);
  $('#root').replaceChildren(h('div.app'+(shut?'.shut':''),h('aside.side',h('a.brand',{href:'#/overview'},logo,h('div',h('b','Search Pulse'),h('span',Model.host()))),h('nav',{'aria-label':'Main'},nav('overview','grid','Overview'),nav('keywords','search','All keywords'),nav('flags','flag','Flags',openFlags().length),nav('import',CAN?'upload':'layers',CAN?'Import':'All days'))),
    h('div.inset',h('header.top',h('button.btn.ghost.ic',{'aria-label':'Toggle sidebar',onclick:()=>$('.app').classList.toggle('shut')},ic('panel')),crumb,h('span.sp'),!HOST&&h('span.badge.info','Demo data'),h('span.stat',h('span.dot',{style:'background:var(--green)'}),'Last reading '+at(last())),CAN&&v!=='import'&&h('a.btn',{href:'#/import'},ic('upload',14),'Import CSV'),h('button.btn.ghost.ic',{'aria-label':'Change theme',onclick:()=>document.documentElement.classList.toggle('light')},ic('moon'))),main)));
  document.title=TITLES[v]+' · Search Pulse';scrollTo(0,same?y0:0)}
// Hosted: read the sheet again and update the page only if something changed. A reading that overlaps an upload is thrown away and repeated.
let READ=HOST?FIRST.at:null,TEXT=HOST?FIRST.text:'',BUSY=false,ADDS=0;
async function refresh(quiet){if(BUSY)return;BUSY=true;const onImport=()=>/import/.test(route())&&!IMP;if(onImport())render();let x,n;try{do{n=ADDS;x=await readSheet(true)}while(n!==ADDS);READ=x.at;if(x.text!==TEXT){TEXT=x.text;LOADED=Model.load(JSON.parse(x.text));FILES=[...LOADED.days];rebuild();BUSY=false;if(!IMP)render();return}}catch(e){if(quiet!==true)alertBar(e.message)}BUSY=false;if(onImport())render()}
const alertBar=t=>{DONE={ok:false,t:'Couldn’t refresh',s:t,bare:true}};
if(HOST){document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#/"]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();goTo(a.getAttribute('href'))}});google.script.history.setChangeHandler(e=>goTo('#'+(e.location.hash||'/overview'),false));google.script.url.getLocation(l=>{if(l.hash)goTo('#'+l.hash,false)})}
else addEventListener('hashchange',render);recompute();render();if(HOST&&FIRST.saved)refresh(true);
// Files added earlier in this browser
DB.run('readonly',s=>s.getAll()).then(l=>{const d=(l||[]).flatMap(x=>readExport(x.text,x.name,x.key)).filter(x=>!x.unread);if(d.length){FILES.push(...d);rebuild();render()}});

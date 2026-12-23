// Makes the demo data: an invented company, invented ranks. Nothing here comes from a real site. Run: node sample/make.js
const fs=require('fs'),SITE='https://www.example.com',FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
let seed=20260;const R=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296},int=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
const COHORTS={'task management':['task management software','task management app','best task management software','top task management tools','task management for teams','free task management app'],
 'project planning':['project planning software','project planning tools','best project planning software','top project planning tools','project planning for agencies','project planning template'],
 'kanban board':['kanban board','online kanban board','best kanban board','top kanban tools','kanban board for teams','free kanban board'],
 'gantt chart':['gantt chart software','online gantt chart','best gantt chart software','top gantt chart tools','gantt chart maker','free gantt chart'],
 'time tracking':['time tracking software','time tracking app','best time tracking software','top time tracking tools','time tracking for freelancers','time tracking for agencies'],
 'team calendar':['team calendar','shared team calendar','best team calendar app','top team calendar tools','team calendar for remote teams'],
 'resource planning':['resource planning software','resource planning tools','best resource planning software','top resource planning tools','capacity planning software'],
 'workflow automation':['workflow automation software','workflow automation tools','best workflow automation software','top workflow automation tools','approval workflow software']};
const EXTRA=['what is a kanban board','how to make a gantt chart','sprint planning checklist','project status report','meeting agenda template','work breakdown structure','raci chart','daily standup questions','project kickoff agenda','critical path method','okr examples','team charter template','risk register template','scope creep','agile vs waterfall','story points explained','burndown chart','project charter example','stakeholder map','retrospective ideas'];
const slug=s=>s.replace(/\W+/g,'-'),days=[];for(let t=Date.UTC(2026,10,1);t<=Date.UTC(2026,11,16);t+=864e5)days.push(new Date(t).toISOString().slice(0,10));
const kws=[];for(const[c,l]of Object.entries(COHORTS))l.forEach(k=>kws.push({c,k,vol:pick([40,90,170,320,590,1300,2400])}));EXTRA.forEach(k=>kws.push({c:null,k,vol:pick([20,70,140,390,880])}));
// Each keyword wanders around its own level. Some lose or win an AI Overview citation, switch page, fall or climb on a set day.
kws.forEach((x,n)=>{const own=x.c?`/product/${slug(x.c)}`:`/blog/${slug(x.k)}`,alt=`/blog/${slug(x.k)}-guide`;let level=pick([2,4,6,7,9,12,16,24,38,60]),type='organic',url=own,story=['aioLost','aioWon','switch','fall','climb','steady','steady','steady','gone'][n%9],when=days.length-pick([3,4,5,8,12,20]);
  if(story==='aioLost'){type='ai overview';level=1}if(story==='climb')level=pick([14,19,26]);if(story==='fall'||story==='switch'||story==='gone')level=int(3,8);
  x.s=days.concat('2026-12-17').map((_,i)=>{if(i===when){if(story==='aioLost'){type='organic';level=int(9,28)}if(story==='aioWon'){type='ai overview';level=1}if(story==='switch'){url=alt;level+=int(12,20)}if(story==='fall')level+=int(11,25);if(story==='climb')level=int(3,8);if(story==='gone')level=null}
    if(level==null)return{p:'-',t:'',u:''};const p=type==='ai overview'?1:Math.max(2,Math.min(99,Math.round(level+(R()<.35?int(-2,2):0))));return{p:String(p),t:type,u:url}})});
const sorted=[...kws].sort((a,b)=>a.k<b.k?-1:1),label=d=>+d.slice(8)+' '+FULL[+d.slice(5,7)-1],exp=d=>d.replace(/-/g,'');
const vis=p=>p==='-'?'0.00000':(1/+p/8).toFixed(5),row=(x,i)=>{const s=x.s[i],b=i?x.s[i-1]:s,n=v=>v.p==='-'?100:+v.p;return[s.p,vis(s.p),s.t,s.u?SITE+s.u:'',String(n(b)-n(s)),(vis(s.p)-vis(b.p)).toFixed(5),'','c','n/a',String(x.vol),String(20+x.k.length)]};
const enc=c=>sorted.map(x=>{let prev=null;return days.map((_,i)=>{const t=row(x,i)[c].replace(SITE,'^')||'_',v=t===prev?'':t;prev=t;return v}).join('\t')}).join('\n');
fs.writeFileSync(__dirname+'/sheet.json',JSON.stringify({site:SITE,days:days.map(label),iso:days,exp:days.map(exp),n:days.map(()=>sorted.length),kws:sorted.map(x=>x.k),cols:Array.from({length:11},(_,c)=>enc(c)),
  main:[['Cohort','Keyword','KV',...days.map(label)],...kws.filter(x=>x.c).map(x=>[x.c,x.k,String(x.vol),...x.s.slice(0,days.length).map(s=>s.p)])],order:days.map(()=>sorted.map((_,i)=>i))}));
// The day after the history ends, in the shape Semrush exports it, to try Import with
const e='20261217',c='*.example.com/*_'+e;fs.writeFileSync(__dirname+`/sample_rankings_overview_${e}.csv`,['------------------------------','ID: 0_0','Report type: position_tracking_rankings_overview','Period: 20261216 - 20261217','------------------------------','',['Keyword',c,c+'_visibility',c+'_type',c+'_landing','*.example.com/*_difference','*.example.com/*_visibility_difference','Tags','Intents','CPC','Search Volume','Keyword Difficulty'].join(','),...sorted.map(x=>[x.k,...row(x,days.length)].join(','))].join('\n')+'\n');
fs.writeFileSync(__dirname+'/keywords.csv',['Cohort,Keyword,KV',...kws.filter(x=>x.c).map(x=>`${x.c},${x.k},${x.vol}`)].join('\n')+'\n');
console.log(days.length+' days,',kws.length+' keywords');

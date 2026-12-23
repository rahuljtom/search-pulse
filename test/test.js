// Runs sheet-script/Code.gs against a stand-in spreadsheet made from the demo data. No Google account needed. Run: node test/test.js
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),path=require('path'),assert=require('assert');
const ROOT=path.join(__dirname,'..'),Model=require('../src/model.js'),DATA=JSON.parse(fs.readFileSync(ROOT+'/sample/sheet.json','utf8')),L=Model.load(DATA),CSV=fs.readFileSync(ROOT+'/sample/sample_rankings_overview_20261217.csv','utf8');
const parse=t=>t.split('\n').filter((l,i,a)=>i<a.length-1||l).map(l=>{const o=[];let c='',q=0;for(const x of l){if(x==='"')q^=1;else if(x===','&&!q){o.push(c);c=''}else c+=x}o.push(c);return o});
let WHO='me@x',B;const store={};
const ctx={Session:{getActiveUser:()=>({getEmail:()=>WHO}),getEffectiveUser:()=>({getEmail:()=>'me@x'})},HtmlService:{},
  PropertiesService:{getDocumentProperties:()=>({getProperties:()=>({...store}),getProperty:k=>store[k]??null,setProperty:(k,v)=>{store[k]=v},deleteProperty:k=>{delete store[k]},setProperties:(o,all)=>{if(all)for(const k in store)delete store[k];for(const k in o)assert(typeof o[k]==='string'&&o[k].length<=9000);Object.assign(store,o)}})},
  LockService:{getDocumentLock:()=>({tryLock:()=>true,releaseLock(){}})},
  Utilities:{newBlob:t=>t,gzip:t=>({getBytes:()=>zlib.gzipSync(t)}),base64Encode:b=>b.toString('base64'),parseDate:t=>{const[y,m,d]=t.split('-').map(Number);return new D(y,m-1,d)},parseCsv:parse,formatDate:(d,z,f)=>f==='d'?String(d.getDate()):f==='M'?String(d.getMonth()+1):String(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate())}};
vm.createContext(ctx);const D=vm.runInContext('Date',ctx),label=d=>d.getDate()+' '+Model.MON[d.getMonth()];
ctx.SpreadsheetApp={getActiveSpreadsheet:()=>B.ss,flush(){},CopyPasteType:{}};
vm.runInContext(fs.readFileSync(ROOT+'/sheet-script/Code.gs','utf8')+';this.addDay=addDay;this.getData=getData',ctx);
function book(days,main){const log=[],sheets=[];
  const mk=(name,g)=>({name,g,getName:()=>name,getLastColumn:()=>Math.max(...g.map(r=>{let n=r.length;while(n&&(r[n-1]===''||r[n-1]==null))n--;return n})),getLastRow:()=>g.length,getMaxColumns:()=>80,getDataRange(){return this.getRange(1,1,g.length,g[0]?g[0].length:1)},insertColumnBefore(c){g.forEach(r=>r.splice(c-1,0,''));log.push('insert column '+c)},insertColumnAfter(){},
    getRange(r,c,h=1,w=1){const each=fn=>{for(let i=0;i<h;i++)for(let j=0;j<w;j++){g[r-1+i]=g[r-1+i]||[];fn(i,j)}},val=v=>{const m=/^=VLOOKUP\(B(\d+),'(.+?)'!A:[A-Z]+,(\d+),0\)$/.exec(v);if(!m)return v;const s=sheets.find(s=>s.name===m[2]),k=String(g[m[1]-1][1]).toLowerCase(),x=s&&s.g.find(q=>String(q[0]).toLowerCase()===k);return x?x[m[3]-1]:'#N/A'};
      return{getValues:()=>[...Array(h)].map((_,i)=>[...Array(w)].map((_,j)=>val(g[r-1+i]?.[c-1+j]??''))),getDisplayValues(){return this.getValues().map(x=>x.map(String))},setValues(v){assert.equal(v.length,h);v.forEach(x=>assert.equal(x.length,w));each((i,j)=>g[r-1+i][c-1+j]=v[i][j])},setFormulas(v){this.setValues(v)},setValue(v){g[r-1][c-1]=v},setBackground(){},copyTo(){}}}});
  if(main)sheets.push(mk('Primary Keyword Tracking',main));sheets.push(...[...days].reverse().map(d=>mk(d.label,[d.H,...d.rows.map(r=>r.slice())])));
  return{log,sheets,ss:{getUrl:()=>'url',getSpreadsheetTimeZone:()=>'x',getSheets:()=>sheets,getSheetByName:n=>sheets.find(s=>s.name===n)||null,insertSheet(n,p){assert(!sheets.some(s=>s.name===n));const s=mk(n,[]);sheets.splice(p,0,s);log.push('tab '+n);return s}}}}
const full=()=>book(L.days,L.main.map((r,i)=>i?r.slice():r.map((v,j)=>j>2?new D(DATA.iso[j-3]+'T00:00:00'):v))),read=()=>Model.load(JSON.parse(zlib.gunzipSync(Buffer.from(ctx.getData(true).data,'base64')))),ok=t=>console.log('ok  '+t);

B=full();let r=ctx.addDay(CSV);assert.equal(r.tab,'17 December');assert.equal(r.missing,0);assert.equal(r.removed,6);assert.equal(B.sheets[1].name,'17 December');ok('a new day gets its own tab and column');
B.log.length=0;assert.equal(ctx.addDay(CSV).changed,false);assert.equal(B.log.length,0);ok('adding the same file twice changes nothing');
B=full();ctx.addDay(CSV.replaceAll('20261217','20270101'));assert.equal(read().days.at(-1).iso,'2027-01-01');ok('1 January lands in the next year');
B=full();assert.throws(()=>ctx.addDay('Filter: tag\n'+CSV),/filter/i);assert.throws(()=>ctx.addDay('a,b\n1,2\n'),/not the Position Tracking/);assert.equal(B.log.length,0);ok('filtered and unrelated files are refused before anything is written');
B=full();const rival=CSV.split('\n').map((l,i)=>i<6||!l?l:l+(i===6?',*.rival.test/*_20261217':',3')).join('\n');assert.equal(ctx.addDay(rival).missing,0);ok('a competitor column in the export is ignored');
B=full();for(const k in store)delete store[k];const got=read();got.days.forEach((d,i)=>assert.deepEqual(JSON.parse(JSON.stringify(d.rows)),L.days[i].rows,d.label));assert.deepEqual(got.main.map(r=>r.map(String)),L.main);ok('the page reads back exactly what is in the sheet');
assert.equal(ctx.getData().saved,true);ctx.addDay(CSV);assert(!store.parts);ok('the saved reading is dropped after an upload');
for(const who of['colleague@x','']){B=full();WHO=who;assert.throws(()=>ctx.addDay(CSV),/Only the owner/);assert.equal(B.log.length,0);assert.equal(ctx.getData().canUpload,false)}WHO='me@x';ok('only the owner can upload');
B=book([],[['Cohort','Keyword','KV'],...L.main.slice(1).map(r=>r.slice(0,3))]);assert.equal(read().days.length,0);r=ctx.addDay(CSV);assert.equal(r.col,'D');assert.equal(r.missing,0);const one=read();assert.equal(one.days.length,1);assert.equal(Model.build(one.days,one.main).dates.length,1);ok('a new sheet with only keywords can take its first day');
B=book([],[['Cohort','Keyword','KV']]);assert.throws(()=>ctx.addDay(CSV),/Add your keywords/);B=book([],null);assert.throws(()=>ctx.getData(true),/There is no/);assert.throws(()=>ctx.addDay(CSV),/There is no/);ok('a missing tab or empty keyword list says so');
console.log('all checks passed');

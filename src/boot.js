// Hosted version: the data comes from the sheet when the page opens. None of it is stored in this file or in the browser.
const plain=e=>new Error(String(e.message).replace(/^(\w*Error: )+/,''));
async function readSheet(fresh){const x=await new Promise((y,n)=>google.script.run.withSuccessHandler(y).withFailureHandler(e=>n(plain(e))).getData(!!fresh));
  return{saved:x.saved,canUpload:x.canUpload===true,at:new Date(x.at),text:await new Response(new Blob([Uint8Array.from(atob(x.data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}}
function say(title,text,label,act){const r=document.getElementById('root'),d=document.createElement('div');d.className='boot';d.setAttribute('role','status');
  for(const[tag,x]of[['h1',title],['p',text]]){const e=document.createElement(tag);e.textContent=x;d.append(e)}
  if(label){const e=document.createElement('button');e.className='btn';e.textContent=label;e.onclick=act;d.append(e)}r.replaceChildren(d)}
// A new sheet has no daily tabs yet, so the first export is added from here
function firstDay(note){say('Add your first day',note||'Choose a Semrush Position Tracking rankings export (CSV).','Choose a file',()=>{const f=document.createElement('input');f.type='file';f.accept='.csv,text/csv';f.onchange=async()=>{if(!f.files[0])return;const text=await f.files[0].text();say('Adding it to your sheet…','This can take up to a minute.');
  google.script.run.withSuccessHandler(boot).withFailureHandler(e=>firstDay(plain(e).message)).addDay(text)};f.click()})}
async function boot(){say('Reading the sheet…','This usually takes a few seconds, or about 30 if a day was just added.');
  try{let x=await readSheet(),d=JSON.parse(x.text);if(!d.days.length&&x.saved){x=await readSheet(true);d=JSON.parse(x.text)}
    if(!d.days.length)return x.canUpload?firstDay():say('No rankings yet','The owner of this page hasn’t added a day of rankings.');start(d,x)}
  catch(e){console.error(e);say('Couldn’t read the sheet',e.message,'Try again',boot)}}
boot();

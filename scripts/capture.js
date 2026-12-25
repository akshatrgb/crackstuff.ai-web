// Re-records the demo video. Needs the app on :54173 and: npm i --no-save playwright sharp ffmpeg-static
const {chromium}=require('playwright');const fs=require('fs');const O=require('path').join(__dirname,'cap');require('fs').mkdirSync(O,{recursive:true});
const U='http://localhost:54173';
const RESUME='Jordan Lee. Backend engineer, 5 years. Led migration of a payments service to an event-driven design at Northwind, cutting p99 latency from 900ms to 210ms. Skills: Python, Go, PostgreSQL, Kafka.';
const scenes={};
const box=async l=>{const b=await l.first().boundingBox();return b&&[b.x,b.y,b.width,b.height].map(Math.round)};
(async()=>{const b=await chromium.launch();
const stub=()=>{const cbs=[];window.__say=e=>cbs.forEach(c=>c(e));const off=()=>()=>{};
 window.kestrel={isDesktop:true,platform:'darwin',startSpeech:async()=>({native:true}),stopSpeech:async()=>{},onSpeech:c=>{cbs.push(c);return()=>{cbs.splice(cbs.indexOf(c),1)}},onSystemAudioData:off,onSystemAudioError:off,onShortcut:off,onClickThrough:off,startSystemAudio:async()=>{},stopSystemAudio:async()=>{},captureScreen:async()=>'',hide(){},setCompact(){},setExpanded(){},fitHeight(){},audioLog(){},openAudioLog:async()=>'',testSpeech:async()=>true,resizeHeight(){},quit(){}}};
async function setup(p,mode){await p.goto(U+'/session/new');await p.waitForLoadState('networkidle');
 if(mode) await p.getByRole('radio',{name:mode}).click();
 const ta=p.locator('textarea').first(); if(await ta.count()&&await ta.isVisible()) await ta.fill(RESUME);
 await p.getByPlaceholder('Stripe').fill('Acme Cloud');await p.getByPlaceholder('Senior Backend Engineer').fill('Senior Backend Engineer');}
const clean='nextjs-portal{display:none!important}';
const newPage=async(o,desk)=>{const c=await b.newContext(o);await c.addInitScript(css=>{addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=css;document.head.append(s)})},clean+(desk?'html.desktop{background:radial-gradient(120% 90% at 20% 10%,#2b2450,#0e2a2a 55%,#08080b)!important}':''));
 await c.addInitScript(()=>localStorage.setItem('crackstuff-theme','dark'));if(desk)await c.addInitScript(stub);return c.newPage()};
// web: setup + dashboard
let p=await newPage({viewport:{width:1280,height:800},deviceScaleFactor:2});
await p.goto(U+'/session/new');await p.waitForLoadState('networkidle');await p.waitForTimeout(600);
await p.screenshot({path:O+'/new_empty.png'});
await setup(p);await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);await p.screenshot({path:O+'/new_filled.png'});
scenes.setup={modes:await box(p.getByRole('radiogroup')),resume:await box(p.locator('section').filter({hasText:'Your resume'})),job:await box(p.locator('section').filter({hasText:'The job'})),start:await box(p.getByRole('button',{name:'Start session'}))};
// desktop overlay live
for(const [key,mode,q] of [['live',null,'Tell me about a time you improved the performance of a system.'],['code','Coding','In Python, how would you reverse a linked list?']]){
 const d=await newPage({viewport:{width:960,height:600},deviceScaleFactor:2},true);
 await setup(d,mode&&new RegExp('^'+mode.replace('+','\\+')));await d.getByRole('button',{name:'Start session'}).click();await d.waitForURL(/session\/(?!new)/);await d.waitForTimeout(2500);
 const frames=[];let n=0,go=true;const t0=Date.now();
 const rec=(async()=>{while(go){const f=`${key}_${n++}.png`;const t=(Date.now()-t0)/1000;await d.screenshot({path:O+'/'+f});frames.push({t,f});await d.waitForTimeout(40)}})();
 await d.waitForTimeout(800);await d.evaluate(()=>__say({type:'speech-start',speaker:'interviewer'}));
 const w=q.split(' ');for(let i=1;i<=w.length;i++){await d.evaluate(t=>__say({type:'partial',speaker:'interviewer',text:t}),w.slice(0,i).join(' '));await d.waitForTimeout(230)}
 await d.evaluate(t=>{__say({type:'speech-end',speaker:'interviewer'});setTimeout(()=>__say({type:'final',speaker:'interviewer',text:t}),150)},q);
 await d.waitForTimeout(8000);go=false;await rec;
 scenes[key]={frames,q,panels:await d.locator('.ov-panel').evaluateAll(a=>a.map(e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(Math.round)}))};
 await d.context().close();}
for(const [co,role] of [['Northwind','Platform Engineer'],['Acme Cloud','Senior Backend Engineer']]){await setup(p);await p.getByPlaceholder('Stripe').fill(co);await p.getByPlaceholder('Senior Backend Engineer').fill(role);await p.getByRole('button',{name:'Start session'}).click();await p.waitForURL(/session\/(?!new)/);await p.waitForTimeout(1500)}
await p.goto(U+'/dashboard');await p.waitForTimeout(800);await p.screenshot({path:O+'/dash.png'});
// phone
const m=await newPage({viewport:{width:390,height:844},deviceScaleFactor:2});await m.goto(U+'/');await m.waitForTimeout(600);await m.screenshot({path:O+'/m.png'});
fs.writeFileSync(O+'/scenes.json',JSON.stringify(scenes));await b.close();
for(const k of ['live','code'])console.log(k,scenes[k].frames.length,JSON.stringify(scenes[k].panels));console.log(JSON.stringify(scenes.setup))})();

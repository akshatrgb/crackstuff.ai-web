// Re-records the demo video. Needs the app on :54173 and: npm i --no-save playwright sharp ffmpeg-static
const sharp=require('sharp'),fs=require('fs'),{spawn}=require('child_process'),ff=require('ffmpeg-static');
const path=require('path'),S=path.join(__dirname,'cap/'),OUT=path.join(__dirname,'../public/');
const W=1600,H=1000,FPS=30,sc=JSON.parse(fs.readFileSync(S+'scenes.json'));
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function cam(keys,t){let a=keys[0];for(const b of keys){if(b[0]>t){const k=ease(Math.max(0,Math.min(1,(t-a[0])/((b[0]-a[0])||1))));return[1,2,3].map(i=>a[i]+(b[i]-a[i])*k)}a=b}return a.slice(1)}
const live=key=>t=>{let f=sc[key].frames[0].f;for(const x of sc[key].frames){if(x.t<=t)f=x.f;else break}return f};
const end=k=>Math.min(10.5,sc[k].frames.at(-1).t+1.2);
// keys: [time, centerX, centerY, width] in CSS px of the captured page
const segs=[
 {id:'setup',label:'Set up',dur:9,src:t=>t<3.2?'new_empty.png':'new_filled.png',
  keys:[[0,640,400,1280],[1,640,400,1280],[2.2,640,230,940],[3.2,640,300,940],[4.8,640,316,940],[5.8,640,540,960],[7,640,540,960],[8.2,800,640,720],[9,800,640,720]],
  caps:[[0,'Pick the kind of call'],[3.2,'Drop in your resume'],[5.6,'Add the company and role']]},
 {id:'listen',label:'Live answers',dur:end('live'),src:live('live'),note:'Interviewer audio is scripted for this demo. The answer is real model output.',
  keys:[[0,480,300,960],[.8,480,300,960],[2,620,200,640],[3.9,620,200,640],[5.2,370,270,720],[8,370,270,720],[9.2,480,300,960],[12,480,300,960]],
  caps:[[0,'The overlay floats over your meeting'],[1.2,'The question is captioned as it is asked'],[4.4,'An answer built from your resume streams in']]},
 {id:'code',label:'Coding',dur:end('code'),src:live('code'),note:'Interviewer audio is scripted for this demo. The answer is real model output.',
  keys:[[0,480,300,960],[1.6,620,200,640],[3.4,620,200,640],[4.8,370,260,720],[6.8,370,260,720],[8.2,370,390,720],[12,370,390,720]],
  caps:[[0,'Coding mode'],[4.2,'Approach first, then the code']]},
 {id:'history',label:'History',dur:5,src:()=>'dash.png',keys:[[0,640,400,1280],[.8,640,400,1280],[2.2,640,200,940],[5,640,200,940]],caps:[[0,'Every session is saved in your browser']]},
];
const x=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const overlay=(cap,note)=>Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient></defs><rect y="${H-190}" width="${W}" height="190" fill="url(#g)"/><text x="${W/2}" y="${H-58}" text-anchor="middle" font-family="Helvetica Neue,Arial" font-size="40" font-weight="700" fill="#fff">${x(cap)}</text>${note?`<text x="${W/2}" y="${H-22}" text-anchor="middle" font-family="Helvetica Neue,Arial" font-size="19" fill="#c9c9d1">${x(note)}</text>`:''}</svg>`);
const cache=new Map(),meta=async f=>{if(!cache.has(f))cache.set(f,await sharp(S+f).metadata());return cache.get(f)};
async function frame(seg,t){const f=seg.src(t),m=await meta(f);let[cx,cy,w]=cam(seg.keys,t);const k=2;w*=k;cx*=k;cy*=k;let h=w*H/W;
 w=Math.min(w,m.width);h=Math.min(h,m.height);const l=Math.round(Math.max(0,Math.min(m.width-w,cx-w/2))),tp=Math.round(Math.max(0,Math.min(m.height-h,cy-h/2)));
 const cap=seg.caps.filter(c=>c[0]<=t).at(-1)[1];
 const base=await sharp(S+f).extract({left:l,top:tp,width:Math.round(w),height:Math.round(h)}).resize(W,H,{fit:'fill'}).removeAlpha().raw().toBuffer();
 return sharp(base,{raw:{width:W,height:H,channels:3}}).composite([{input:overlay(cap,seg.note)}]).removeAlpha().raw().toBuffer()}
(async()=>{const enc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',`${W}x${H}`,'-r',''+FPS,'-i','-','-c:v','libx264','-preset','slow','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',OUT+'demo.mp4'],{stdio:['pipe','inherit','inherit']});
 const put=b=>new Promise(r=>enc.stdin.write(b)?r():enc.stdin.once('drain',r));
 let n=0,prev=null;const chapters=[];
 for(const s of segs){chapters.push({id:s.id,label:s.label,start:+(n/FPS).toFixed(2)});const N=Math.round(s.dur*FPS);
  for(let i=0;i<N;i++){let b=await frame(s,i/FPS);const F=12;if(prev&&i<F){const a=(i+1)/(F+1),o=Buffer.allocUnsafe(b.length);for(let j=0;j<b.length;j++)o[j]=prev[j]+(b[j]-prev[j])*a;await put(o)}else await put(b);n++;if(i===N-1)prev=b}}
 enc.stdin.end();await new Promise((r,j)=>enc.on('close',c=>c?j(c):r()));
 await sharp(await frame(segs[1],9.5),{raw:{width:W,height:H,channels:3}}).jpeg({quality:82}).toFile(OUT+'demo-poster.jpg');
 fs.writeFileSync(OUT+'../src/lib/chapters.json',JSON.stringify(chapters,null,1));
 for(const [a,b] of [['live',OUT+'shots/answer.webp'],['code',OUT+'shots/code.webp']])await sharp(S+sc[a].frames.at(-1).f).webp({quality:86}).toFile(b);
 await sharp(S+'new_filled.png').webp({quality:86}).toFile(OUT+'shots/setup.webp');
 console.log((n/FPS).toFixed(1)+'s',JSON.stringify(chapters))})();

// 막혔을 때 제자리걸음하는지 6분을 빠르게 돌려 잰다 (docs/verify.md#walk-in-place-check). 한 번에 1.5초를 넘으면 실패.
// 시험용 초원을 켜고: node scripts/check-walk.cjs 360 12345 "http://localhost:4310/|PC|1440|900|6" "http://localhost:4310/|폰|390|844|5"
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const [,,sec,seed,...jobs]=process.argv,port=9300+Math.floor(Math.random()*600),dir=fs.mkdtempSync(path.join(os.tmpdir(),'chr-'));
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:'ignore'});
const kill=()=>{ch.kill()};process.on('exit',kill);for(const s of ['SIGINT','SIGTERM','SIGHUP'])process.on(s,()=>process.exit(1));setTimeout(()=>{console.log('시간 초과');process.exit(1)},110000);
const sleep=t=>new Promise(r=>setTimeout(r,t));
const pre=`(()=>{let q=[],id=0;const real=performance.now.bind(performance),base=Date.now(),RD=Date;const S=window.__sim={t:0,on:false};
 let a=${seed};Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 performance.now=()=>S.t;const ten=new RD();ten.setHours(10,0,0,0);const D0=ten.getTime();
 window.Date=class extends RD{constructor(...x){x.length?super(...x):super(D0+S.t)}static now(){return D0+S.t}};
 window.requestAnimationFrame=f=>{q.push(f);return ++id};window.cancelAnimationFrame=()=>{};
 const F=window.fetch.bind(window);window.fetch=(u,o)=>String(u).startsWith('/api/gifts')&&!(o&&o.method==='POST')?Promise.resolve(new Response(JSON.stringify({gifts:[['gon','house'],['jam','bowl'],['ral','scratch'],['ses','mouse'],['jam','bowl'],['ral','house']].map(([o,kind],i)=>({id:'00000000-0000-4000-8000-00000000000'+i,owner:'resident-'+o,kind,variant:0,age:60}))}))):F(u,o);
 S.step=ms=>{S.t+=ms;const r=q;q=[];for(const f of r)f(S.t)};
 S.idle=setInterval(()=>{if(!S.on)S.step(33)},33)})()`;
const run=(n)=>`(async()=>{const S=__sim,D={st:{},walk:0,tread:0,max:0,wait:0,ov:0,ovs:[],still:{}};S.on=true;__dbg.renderer.render=()=>{};
 const C=__dbg.cats,home=c=>c.owner.startsWith('resident');const w=new Map(C.map(c=>[c,{run:0,quiet:0,maxq:0}]));
 for(let f=0;f<${sec}*30;f++){const was=C.map(c=>[c.x,c.z,c.step,c.state]);S.step(1000/30);
  C.forEach((c,i)=>{const [x,z,s,st]=was[i],m=w.get(c),dx=Math.hypot(c.x-x,c.z-z),ds=c.step-s,dt=1/30;const k=(home(c)?'':'새:')+c.state;D.st[k]=(D.st[k]||0)+dt;
   m.quiet=dx<1e-4?m.quiet+dt:0;if(m.quiet>m.maxq){m.maxq=m.quiet;m.why=c.state+'/'+c.pose+(c.onCush!=null?'/방석':'')+(c.act?'/'+c.act.g.k:'')}
   if(c.state==='walk'&&st==='walk'){D.walk+=dt;if(ds>1e-5&&dx<ds*.35){D.tread+=dt;m.run+=dt;D.max=Math.max(D.max,m.run)}else{if(m.run>.4)(D.long=D.long||[]).push([+(f/30).toFixed(1),+m.run.toFixed(1),...m.info]);m.run=0}if(m.run>0&&m.run<.05)m.info=[c.index,c.x.toFixed(2)+','+c.z.toFixed(2),'→'+c.tx.toFixed(2)+','+c.tz.toFixed(2),'via '+(c.via||[]).map(v=>v.toFixed(2)),'tight '+!!c.tight,c.goal?.k||'',C.filter(o=>o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<1.7).map(o=>o.index+o.state+(o.goal?'*':'')+(o.transition?.length?'~':'')+(o.onCush!=null?'(방석)':'')+Math.hypot(o.x-c.x,o.z-c.z).toFixed(2)).join(' ')];if(ds<1e-6&&dx<1e-6)D.wait+=dt;
    if(c.onCush==null)for(const o of C)if(o!==c&&o.onCush==null&&!c.goal&&!o.goal&&o.state!=='act'){const d=Math.hypot(o.x-c.x,o.z-c.z);if(d<.85){D.ov+=dt;if(D.ovs.length<14&&!(m.lastOv>f-30))D.ovs.push([+Math.hypot(c.tx-o.x,c.tz-o.z).toFixed(2),!!c.via,(c.turns||[]).length,+(f/30).toFixed(1),+d.toFixed(2),c.index,o.index,o.state,!!c.tight]);m.lastOv=f}}}else m.run=0});
  if(f%30===0)await new Promise(r=>setTimeout(r,0))}
 D.quiet=C.filter(home).map(c=>Math.round(w.get(c).maxq)+' '+w.get(c).why);return D})()`;
let bad=false;
(async()=>{let t;for(let i=0;i<60&&!t;i++){await sleep(250);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait[m.id]?.(m.result||m)};
 const send=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails).slice(0,500));return r.result.value};
 await send('Page.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:pre});
 for(const j of jobs){const [url,name,w,h,n]=j.split('|');
  await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});
  for(let i=0;i<60;i++){await sleep(250);if(await ev('!!window.__dbg&&__dbg.cats.length>=4').catch(()=>0))break}
  await sleep(1200);
  await ev(`(async()=>{for(const [i,l] of ${JSON.stringify(['new-gray','new-white','new-black','new-cream','new-tabby','new-siamese'])}.slice(0,${n}).entries())await __dbg.addGuest({id:'t'+i,name:l,age:1,look:'coats/'+l})})()`);
  const t0=Date.now(),d=await ev(run()),f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(0)).join(' · ');
  if(d.max>1.5)bad=true;console.log(`${d.max>1.5?'실패':'통과'} ${name}\t걷기 ${d.walk.toFixed(0)}s\t제자리 ${d.tread.toFixed(1)}s (${(100*d.tread/d.walk).toFixed(1)}%) 최장 ${d.max.toFixed(1)}s\t기다림 ${d.wait.toFixed(1)}s\t겹침<.85 ${d.ov.toFixed(1)}s ${JSON.stringify(d.ovs)}\n\t${f(d.st)} | 네 아이가 가장 오래 멈춘 초 ${d.quiet} [${((Date.now()-t0)/1000).toFixed(0)}s]`)}
 process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)});

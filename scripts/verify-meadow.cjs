// Build a separate, reproducible WebGL test page. No switches are exposed to visitors.
// node scripts/verify-meadow.cjs /tmp/meadow-check.html
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process')
const out=path.resolve(process.argv[2])
// 새로 넣거나 바꾼 그림이 해상도 기준에 못 미치면 여기서 멈춘다.
execFileSync(process.execPath,['scripts/art-ledger.cjs','--gate'],{stdio:'inherit'})
execFileSync(process.execPath,['scripts/preview.cjs',out])
const test=fs.readFileSync('tests/meadow-browser.js','utf8')
const source=fs.readFileSync(out,'utf8')
 .replace('const GKEY=',"const storage=new Map();const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};\nconst GKEY=")
 .replace("const RND=Math.random;", "let randomSeed=0,forcedCup=0;const RND=()=>((randomSeed++%2)?.98:.02);")
 // Placement retries consume a variable number of draws. Exercise both
 // cups independently of which candidate position was reachable.
 .replace('Math.floor(RND()*variants)',"k==='bowl'?forcedCup:Math.floor(RND()*variants)")
 .replace('function nowHour(){','let hour=12; function nowHour(){return hour;} function deviceHour(){')
 .replace('const dt=Math.min(.05,clock.getDelta())*(window.__ts||1);','const dt=1/30;')
 .replace('renderer.render(scene,camera);requestAnimationFrame(tick)','if(playback.renderFrame)renderer.render(scene,camera);')
 .replace('requestAnimationFrame(tick);\nwindow.__dbg={cats,CUSH};',()=>test)
 .replace('<script type="module">',`<pre id="report" style="position:fixed;left:0;top:0;z-index:100;background:white;color:#222;margin:0;padding:8px;font-size:14px;white-space:pre-wrap">검증 준비 중</pre>
<script>
const report=document.querySelector('#report')
const fail=e=>report.textContent+=' FAIL '+e
addEventListener('error',e=>fail(e.message))
addEventListener('unhandledrejection',e=>fail(e.reason))
const error=console.error;console.error=(...args)=>{fail(args.join(' ').slice(0,250));error(...args)}
</script>
<script type="module">`)
if(source.includes('requestAnimationFrame(tick)'))throw Error('테스트용 재생 루프를 확인하세요.')
execFileSync(process.execPath,['--input-type=module','--check'],{input:source.match(/<script type="module">([^]*?)<\/script>/)[1]})
fs.writeFileSync(out,source)
console.log('Open in Chrome',out)

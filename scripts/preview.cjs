// node scripts/preview.cjs <output.html> — same modules and images as the web app, without analytics.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
const cat=file=>fs.readFileSync(file,'utf8')
const dir='public/meadow/'
const url=(f,t)=>'data:image/'+t+';base64,'+fs.readFileSync(f).toString('base64')
const files=fs.readdirSync(dir,{recursive:true}).filter(k=>k!=='pair.webp'&&/\.(webp|svg)$/.test(k))
const assets=Object.fromEntries(files.map(name=>[name,url(dir+name,name.endsWith('.svg')?'svg+xml':'webp')]))
const inline=name=>cat(dir+name+'.js').replace(/^(?:import|export \{).*$/gm,'').replace(/^export /gm,'')
const art=inline('art').replace("const root = '/meadow/';","").replaceAll("loader.loadAsync(root + key + '.webp')","loader.loadAsync(assets[key+'.webp'])")
const dialog=name=>inline(name).replaceAll(/'\/meadow\/' \+ (src|look) \+ '\.webp'/g,"assets[$1+'.webp']")
const api=cat('public/nyangdongsan.html').match(/import (\{[^}]+\}) from "\/meadow\/art.js";/)[1]
const gonModules=['gon-walk','gon-pet','gon-scratch'].map(name=>{
  const source=inline(name).replace("'/meadow/gon-scratch-'+file+'.webp'","assets['gon-scratch-'+file+'.webp']");
  const api=cat(dir+'art.js').split('\n').find(line=>line.endsWith("from './"+name+".js';")).match(/\{[^}]+\}/)[0];
  return 'const '+api+'=(()=>{\n'+source+'\nreturn '+api+'})();\n';
}).join('');
const embed='const assets='+JSON.stringify(assets)+';\nconst '+api+'=(()=>{\n'+inline('frames')+'\nconst {seatPoses,seatedMotion,seatedRig}=(()=>{\n'+inline('seat-poses')+'\n'+inline('seated')+'\nreturn {seatPoses,seatedMotion,seatedRig}})();\nconst {drawChuru,drawScratch,drawLaps,drawNut,drawHunt}=(()=>{\n'+inline('gift-acts')+'\nreturn {drawChuru,drawScratch,drawLaps,drawNut,drawHunt}})();\n'+gonModules+art+'\nreturn '+api+'})();\n'+'const {petTotal,refreshPets,bindPetting}=(()=>{\n'+inline('petting').replace("location.protocol === 'file:'",'true')+'\nreturn {petTotal,refreshPets,bindPetting}})();\n'+dialog('park')+'\nconst {originalAppearance,readCoat,drawPortrait}=(()=>{\n'+dialog('portrait')+'\nreturn {originalAppearance,readCoat,drawPortrait}})();\n'+'\n'+inline('breeds')+'\n'+dialog('arrival')+'\nconst bindWelcome=(()=>{\n'+inline('welcome')+'\nreturn bindWelcome})();\nconst {privateGuests,saveGuest,watchGuests,previewOnly,claimLocalLock}=(()=>{\n'+inline('guests').replace("location.protocol === 'file:'","true")+'\nreturn {privateGuests,saveGuest,watchGuests,previewOnly,claimLocalLock}})();\n'
const html=cat('public/nyangdongsan.html').replace('냥동산 · 고양이별 근황','냥동산 · 디자인 미리보기')
.replace('/favicon.ico?v=pat-1',url('app/favicon.ico','x-icon'))
.replace('/meadow/paw.webp',assets['paw.webp'])
.replace(/<link rel="stylesheet" href="\/meadow\/(\w+).css">/g,(_,name)=>'<style>'+cat(dir+name+'.css')+'</style>')
.replace(/<!-- 건수 집계[^]*?(?=<script type="importmap">)/,'<script>function count(){}</script>\n')
.replace('nyang-gifts-v2','nyang-design-preview-gifts-v2')
.replace(/^import .*from "\/meadow\/guest-motion.js";$/m,()=>inline('guest-poses')+'\nconst {createGuestMotion}=(()=>{\n'+inline('guest-motion')+'\nreturn {createGuestMotion}})();')
.replace(/^import .*from "\/meadow\/shared-gifts.js";$/m,()=> 'const {alive,bindSharedGifts}=(()=>{\n'+inline('shared-gifts')+'\nreturn {alive,bindSharedGifts}})();')
.replace(/^import .*from "\/meadow\/art.js";$/m,()=>embed)
.replace(/^import .*from "\/meadow\/paths.js";$/m,()=>inline('paths'))
.replace(/^import .*from "\/meadow\/tags.js";$/m,()=> 'const {faceBox,placeTags}=(()=>{\n'+inline('tags')+'\nreturn {faceBox,placeTags}})();')
.replace(/^import .*from "\/meadow\/(?:park|petting|arrival|welcome|guests|portrait).js";$/gm,'')
.replace("scenery.load('/meadow/'+url)","scenery.load(assets[url])")
.replace("scenery.load('/meadow/field.webp',","scenery.load(assets['field.webp'],")
.replace('<script type="module">','<script>setTimeout(()=>{const e=document.getElementById("load");if(e && e.textContent.includes("아이들이"))e.textContent="인터넷 연결과 브라우저의 WebGL 지원을 확인해 주세요."},18000)</script>\n<script type="module">')
assert(!html.includes('/meadow/')&&!html.includes('/_vercel')&&!html.includes('nyang-gifts-v2'))
const js=html.match(/<script type="module">([^]*?)<\/script>/)[1]
execFileSync(process.execPath,['--input-type=module','--check'],{input:js})
for(const file of files)assert.equal(Buffer.compare(fs.readFileSync(dir+file),Buffer.from(assets[file].split(',')[1],'base64')),0)
const out=path.resolve(process.argv[2])
fs.writeFileSync(out,html)
assert.equal(cat(out),html)
console.log('Verified JS syntax, path, asset count, bytes',fs.realpathSync(out),files.length,fs.statSync(out).size)

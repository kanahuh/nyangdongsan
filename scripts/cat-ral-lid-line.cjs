// 초원의 랄 눈: 감는 도중 눈 위에 둥근 선이 남던 것을 고친다(12-28 가나 님). cat-meadow.cjs가 public/meadow/ral/*.js의 글을 넘기면 고친 글을 돌려준다. 자는 화면·기지개·뒷모습처럼 다른 눈 코드를 쓰는 파일은 그대로 돌려준다
const fs=require('fs'),path=require('path'),{drawEye}=require('./cat-ral-lid.cjs');
module.exports=t=>{const a=t.indexOf('function drawEye('),z=t.indexOf('\nfunction check(',a);if(a<0||z<a||!t.slice(a,z).includes('far=1-ss(.72,.97,b)')||!t.slice(a,z).includes('fur=ss(0,.45,b)')||t.slice(a,z)===drawEye.toString())return t;return t.slice(0,a)+drawEye.toString()+t.slice(z)};
if(require.main===module){const d=process.argv[2];let n=0;for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.js'))){const p=path.join(d,f),t=fs.readFileSync(p,'utf8'),u=module.exports(t);if(u!==t){fs.writeFileSync(p,u);n++;console.log('고침',f)}}console.log(n,'개')}

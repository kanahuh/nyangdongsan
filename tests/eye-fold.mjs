// 새 아이의 눈꺼풀: 확정 묶음마다 눈 자리가 있고, 바꾼 셰이더가 선언 순서와 자리를 지키는지 본다
import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),eyes=JSON.parse(fs.readFileSync(new URL('../scripts/cat-eye-fold.json',import.meta.url))),{patch}=require('../scripts/cat-meadow-fold.cjs');
const code=fs.readFileSync(new URL('../scripts/cat-meadow-fold-lid.js',import.meta.url),'utf8'),{foldLid}=await import('data:text/javascript,'+encodeURIComponent(code));
const frag=`uniform float b,eye;
vec4 lid(vec4 k,vec4 z,vec4 E,vec3 L,vec3 T,vec2 S){
  vec2 o=e/vec2(2.1,1.8);float skin=smoothstep(0.,.5,b)*(1.-smoothstep(.4,1.,dot(o,o)))*1.;}
void main(){if(b>0.){k=lid(k,z,vec4(1.,2.,3.,4.),vec3(1.,2.,3.),vec3(1.,2.,3.),vec2(1.,2.));k=lid(k,z,vec4(5.,2.,3.,4.),vec3(1.,2.,3.),vec3(1.,2.,3.),vec2(1.,2.));}}`;
test('확정 24종 모두 눈을 쟀다',()=>{assert.equal(Object.keys(eyes).length,24);for(const [cat,kinds] of Object.entries(eyes)){for(const k of ['turn','loaf','seat','diag'])assert.ok(kinds[k],cat+' '+k);for(const [k,sets] of Object.entries(kinds)){assert.equal(sets.length,k==='turn'?2:1);for(const set of sets){assert.equal(set.length,2);for(const e of set)assert.ok(e&&e.length>=11&&e.every(Number.isFinite),cat+' '+k)}}}});
test('앉은 얼굴이 내려간 아이는 감은 그림도 그만큼 내린다',()=>assert.equal(eyes['scottish-fold'].turn[0][0][12],112));
test('셰이더: slip을 쓰기 전에 선언하고 원래 눈꺼풀 호출은 남지 않는다',()=>{const f=foldLid(frag,eyes['scottish-fold'].turn);assert.ok(f.indexOf('vec2 slip;')>0&&f.indexOf('vec2 slip;')<f.indexOf('slip-'));assert.ok(!f.includes('k=lid(k,z,'));assert.ok(f.includes('if(eye>1.5)'));for(const [o,c] of ['{}','()'])assert.equal(f.split(o).length,f.split(c).length)});
test('재지 못한 눈은 원래대로 그린다',()=>assert.equal((foldLid(frag,[[null,eyes.bengal.loaf[0][1]]]).match(/k=lid\(k,z,/g)||[]).length,1));
test('눈 자리가 없는 묶음과 다른 파일은 그대로다',()=>{assert.equal(patch('meadow/rig/none.js','x'),'x');assert.equal(patch('meadow/cats.js','x'),'x')});

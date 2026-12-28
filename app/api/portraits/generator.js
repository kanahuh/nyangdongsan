import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, realpath, stat, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, relative, isAbsolute } from 'node:path';
import sharp from 'sharp';
import { instruction, version, styleGuide } from './prompt.js';

// CLI is an adapter to this Mac's signed-in, built-in image tool. No developer key.
export async function run(directory,files,signal,prompt=instruction){
  const output=join(directory,'answer.json');
  const args=['exec','--ephemeral','--skip-git-repo-check','--ignore-user-config','--no-subagents',
    '--sandbox','read-only','--disable','shell_tool','--disable','unified_exec','--color','never',
    '--output-last-message',output,...files.flatMap(file=>['--image',file]),'-'];
  const env={HOME:homedir(),PATH:process.env.PATH,LANG:'en_US.UTF-8',TMPDIR:tmpdir()};
  if(process.env.CODEX_HOME)env.CODEX_HOME=process.env.CODEX_HOME;
  await new Promise((resolve,reject)=>{
    const child=spawn('codex',args,{cwd:directory,env,signal,stdio:['pipe','ignore','pipe']});
    // Do not log model messages, user images or prompts.
    let failure='provider';
    child.stderr.on('data',data=>{
      if(/not logged in|authentication|log in to/i.test(data))failure='auth';
      if(/invalid value|unexpected argument|unknown feature/i.test(data))failure='arguments';
      if(/operation not permitted|permission denied/i.test(data))failure='permission';
    });
    child.stdin.on('error',()=>{});
    child.on('error',reject);
    child.once('close',code=>code===0?resolve():reject(new Error(failure)));
    child.stdin.end(prompt);
  });
  const answer=(await readFile(output,'utf8')).trim().replace(/^```(?:json)?\s*|\s*```$/g,'');
  let parsed;
  try{parsed=JSON.parse(answer);}catch{throw new Error('format');}
  return parsed;
}

// The full-height check is a minimum filter. Ear-to-chin height is verified
// separately against the illustration. Never stretch an undersized result.
export async function encodePortrait(input){
  const png=sharp(input,{limitInputPixels:12000000});
  const m=await png.metadata();
  if(m.format!=='png'||!m.hasAlpha||m.height<1080||m.width<200)throw new Error('picture');
  const alpha=await png.clone().extractChannel(3).raw().toBuffer();
  let clear=0,solid=0;
  for(const a of alpha){if(a<=10)clear++;else if(a>=180)solid++;}
  if(Math.min(clear,solid)<alpha.length*.03)throw new Error('alpha');
  const first=alpha.findIndex(a=>a>=128),last=alpha.findLastIndex(a=>a>=128);
  const visibleHeight=Math.floor(last/m.width)-Math.floor(first/m.width)+1;
  if(visibleHeight<1080)throw new Error('picture');
  const {data,info}=await png.trim({threshold:14}).png().toBuffer({resolveWithObject:true});
  if(info.height<1080)throw new Error('picture');
  return {picture:data,dimensions:{original:[m.width,m.height],visibleHeight,saved:[info.width,info.height]}};
}

export async function generate(photos,signal){
  const dir=await mkdtemp(join(tmpdir(),'nyang-input-'));
  const start=Date.now();
  try {
    const files=[styleGuide,...photos.map((_,i)=>'reference-'+(i+1)+'.webp')].map(name=>join(dir,name));
    const chart=join(process.cwd(),'app','api','portraits',styleGuide);
    // The first image sets the painting style. The remaining images identify this cat.
    await writeFile(files[0],await readFile(chart));
    for(const [i,data] of photos.entries())await writeFile(files[i+1],data,{mode:0o600});
    signal.throwIfAborted();
    const answer=await run(dir,files,signal);
    signal.throwIfAborted();
    const root=await realpath(join(process.env.CODEX_HOME||join(homedir(),'.codex'),'generated_images'));
    const path=await realpath(answer.path);
    const name=relative(root,path);
    if(isAbsolute(name)||name.startsWith('..')||!name.endsWith('.png'))throw new Error('output');
    const file=await stat(path);
    if(file.mtimeMs<start-1000 || file.size>24*1024*1024)throw new Error('output');
    const features={};
    for(const key of ['face','ears','eyes','nose','forehead','coat','body','paws','tail']){
      const v=answer.features?.[key];
      features[key]=typeof v==='string'?v.slice(0,240):'추정';
    }
    const {picture,dimensions}=await encodePortrait(path);
    return {picture,details:{version,reference:styleGuide,inputs:files.map(f=>relative(dir,f)),features,dimensions,ms:Date.now()-start}};
  } finally {
    await rm(dir,{recursive:true,force:true});
  }
}


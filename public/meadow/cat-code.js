// 확정된 동작 화면(output/네아이-*.html)의 그리기 코드를 초원의 그래픽 장치에서 그대로 돌린다.
// 화면마다 캔버스를 새로 만들지 않는다. 화면이 부르는 WebGL·2D 명령을 받아 초원의 장치에 있는 그림 한 장에 그리고,
// 초원은 그 그림을 아이의 판에 입힌다. 관절·박자·눈 계산은 확정 화면의 것이고 여기서는 바꾸지 않는다.
import * as THREE from 'three';
const VS='attribute vec2 p;uniform vec4 at,uv;uniform vec2 dx,dy;varying vec2 v,o;void main(){o=p*2.-1.;v=uv.xy+p*uv.zw;gl_Position=vec4(at.xy+dx*p.x+dy*p.y,0.,1.);}';
const FS='precision highp float;varying vec2 v,o;uniform sampler2D a;uniform float k;uniform vec4 ink;uniform vec2 mid;void main(){float d=length(o);gl_FragColor=ink.a>0.?vec4(ink.rgb,1.)*ink.a*(d<.45?mix(1.,mid.x,d/.45):mix(mid.x,0.,min(1.,(d-.45)/.55)))*k:texture2D(a,v)*k;}';
const noop=()=>{},dummy=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='getAttribute'?()=>'false':k==='offsetWidth'||k==='clientWidth'?1000:dummy(),set:()=>true,apply:()=>dummy()});

// 받은 파일(압축된 그대로)은 남겨 둔다. 여러 자세가 같은 몸 그림을 쓰고, 치웠던 자세도 다시 받지 않는다
const kept=new Map();
function fetched(url){
  if(!kept.has(url)){const task=fetch(url,{priority:'high',signal:AbortSignal.timeout(20000)}).then(r=>{if(!r.ok)throw Error(url);return r.blob()});kept.set(url,task);task.catch(()=>kept.delete(url))}
  return kept.get(url);
}

// 열기 전에 파일부터 받아 둔다
export const early=url=>import(url).then(({default:pack})=>Promise.all(Object.values(pack.files).map(f=>fetched(url.slice(0,url.lastIndexOf('/')+1)+f.url)))).catch(()=>{});

export function makeStage(renderer){
  const g=renderer.getContext(),info=new WeakMap();let active=null,quad=null;
  const program=(v,f)=>{const p=g.createProgram();for(const [k,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);return p};
  const plain=()=>{for(const k of [g.DEPTH_TEST,g.CULL_FACE,g.SCISSOR_TEST,g.STENCIL_TEST])g.disable(k);g.colorMask(true,true,true,true);g.blendEquation(g.FUNC_ADD)};
  const upload=(t,src,box=[0,0,1,1])=>{g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(src instanceof ImageBitmap));g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);info.set(t,{box,w:src.width,h:src.height})};
  const smooth=()=>{for(const [k,v] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v)};
  // 그림 조각 하나를 지금 그리는 판에 얹는다. at: 왼쪽 위, dx·dy: 오른쪽과 아래로 가는 길이(모두 -1~1 좌표)
  function stamp(tex,at,dx,dy,uv,k,ink,mid=.62){
    quad??=(()=>{const p=program(VS,FS),b=g.createBuffer(),vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);return {p,vao,u:Object.fromEntries(['at','uv','dx','dy','a','k','ink','mid'].map(n=>[n,g.getUniformLocation(p,n)]))}})();
    g.bindVertexArray(quad.vao);g.useProgram(quad.p);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);const u=quad.u;
    g.uniform1i(u.a,0);g.uniform4f(u.at,...at,0,0);g.uniform2f(u.dx,...dx);g.uniform2f(u.dy,...dy);g.uniform4f(u.uv,...uv);g.uniform1f(u.k,k);g.uniform4f(u.ink,...ink??[0,0,0,0]);g.uniform2f(u.mid,mid,0);g.drawArrays(g.TRIANGLE_STRIP,0,4);
  }
  class Sheet{   // 확정 화면의 캔버스 자리
    constructor(own,Q,share){this.own=own;this.Q=Q;this.share=share;this.width=300;this.height=150}
    get W(){return this.share?this.share().W:Math.round(this.width*this.Q)}get H(){return this.share?this.share().H:Math.round(this.height*this.Q)}
    get room(){if(this.share)return this.share().room;if(this.made)return this.made;const t=g.createTexture(),f=g.createFramebuffer();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,this.W,this.H,0,g.RGBA,g.UNSIGNED_BYTE,null);smooth();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);
      if(!this.tied){this.tied=true;this.own.push(()=>this.drop())}this.own.bytes+=this.W*this.H*4;info.set(t,{box:[0,0,1,1],w:this.W,h:this.H,up:true});return this.made={t,f}}
    // 판을 비운다. 다음에 그릴 때 room이 새로 만든다
    drop(){if(!this.made)return;const {t,f}=this.made;this.made=null;g.deleteTexture(t);g.deleteFramebuffer(f);info.delete(t);this.own.bytes-=this.W*this.H*4}
    getContext(kind){return this.ctx??=kind==='2d'?(this.mute?dummy():pen(this)):webgl(this,this.own)}
  }
  function pen(sheet){
    let m=[1,0,0,1,0,0],stack=[],ink=null;const side=sheet.flip?-1:1;
    const on=()=>{const r=sheet.room;active=null;g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.viewport(0,0,sheet.W,sheet.H);plain();g.enable(g.BLEND);g.blendFunc(g.ONE,c.globalCompositeOperation==='lighter'?g.ONE:g.ONE_MINUS_SRC_ALPHA)};
    const size=()=>sheet.share?sheet.share():sheet,put=(x,y,w,h,tex,uv,i)=>{on();const s=size(),X=2/s.width,Y=-2/s.height;stamp(tex,[side*((m[0]*x+m[2]*y+m[4])*X-1),(m[1]*x+m[3]*y+m[5])*Y+1],[side*m[0]*w*X,m[1]*w*Y],[side*m[2]*h*X,m[3]*h*Y],uv,c.globalAlpha,i?.ink,i?.mid)};
    const mul=(a,b,cc,d,e,f)=>{m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*cc+m[2]*d,m[1]*cc+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]]};
    const c={globalAlpha:1,globalCompositeOperation:'source-over',canvas:sheet,
      setTransform(...a){m=a},save(){stack.push([m,c.globalAlpha,c.globalCompositeOperation])},restore(){if(stack.length)[m,c.globalAlpha,c.globalCompositeOperation]=stack.pop()},
      translate(x,y){mul(1,0,0,1,x,y)},scale(x,y){mul(x,0,0,y,0,0)},rotate(a){mul(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0)},
      clearRect(){if(sheet.share)return;on();g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)},
      drawImage(o,...a){if(!o||o.skip)return;if(o.getContext&&!o.room)throw Error('그림이 아님');
        const W=o.naturalWidth||o.width,H=o.naturalHeight||o.height,[sx,sy,sw,sh,x,y,w,h]=a.length>4?a:[0,0,W,H,a[0],a[1],a[2]??W,a[3]??H];let t=o.room?.t;
        if(!t){if(!o.tex){o.tex=g.createTexture();active=null;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,o.tex);upload(o.tex,o.raw,o.box);smooth();sheet.own.push(()=>g.deleteTexture(o.tex));sheet.own.bytes+=o.raw.width*o.raw.height*4}t=o.tex}
        const {box:b,up}=info.get(t),u=[(sx/W-b[0])/b[2],(sy/H-b[1])/b[3],sw/W/b[2],sh/H/b[3]];if(up){u[1]=1-u[1];u[3]=-u[3]}put(x,y,w,h,t,u)},
      createRadialGradient(){const s=[];return {s,addColorStop:(a,v)=>s.push([a,v])}},
      set fillStyle(v){const p=v?.s?.map(q=>q[1].match(/[\d.]+(?:e-?\d+)?/g).map(Number));ink=p&&{ink:[p[0][0]/255,p[0][1]/255,p[0][2]/255,p[0][3]],mid:p[0][3]?p[1][3]/p[0][3]:0}},
      beginPath:noop,arc:noop,fill(){if(ink&&ink.ink[3]>0)put(-1,-1,2,2,null,[0,0,1,1],ink)},
      moveTo:noop,lineTo:noop,quadraticCurveTo:noop,stroke:noop,ellipse:noop,clip:noop,fillRect:noop};
    return c;
  }
  function webgl(sheet,own){
    const vao=g.createVertexArray(),units=[null,null],names=new Map(),state={p:null,unit:0,blend:false,bf:[g.ONE,g.ZERO],array:null,clear:[0,0,0,0],fb:null},me={};own.push(()=>g.deleteVertexArray(vao));
    const enter=()=>{if(active===me)return;active=me;g.bindFramebuffer(g.FRAMEBUFFER,state.fb??sheet.room.f);g.viewport(0,0,sheet.W,sheet.H);plain();g.bindVertexArray(vao);g.useProgram(state.p);g.bindBuffer(g.ARRAY_BUFFER,state.array);g[state.blend?'enable':'disable'](g.BLEND);g.blendFunc(...state.bf);
      units.forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});g.activeTexture(g.TEXTURE0+state.unit)};
    for(const k in g){const v=g[k];me[k]=typeof v==='function'?(...a)=>{enter();return v.apply(g,a)}:v}
    const boxes=()=>{for(const [n,l] of state.p.boxes){const b=info.get(units[state.p.units?.[n]??0])?.box;if(b)g.uniform4f(l,...b)}};
    const once=(fn)=>{const seen=new Map();return (p,n)=>{let m=seen.get(p);if(!m)seen.set(p,m=new Map());if(!m.has(n))m.set(n,fn(p,n));return m.get(n)}};
    const kept=(make,drop)=>(...a)=>{enter();const o=g[make](...a);own.push(()=>g[drop](o));return o};
    Object.assign(me,{canvas:sheet,createBuffer:kept('createBuffer','deleteBuffer'),createProgram:kept('createProgram','deleteProgram'),createTexture:kept('createTexture','deleteTexture'),
      getUniformLocation:once((p,n)=>{const l=g.getUniformLocation(p,n);if(l)names.set(l,n);return l}),getAttribLocation:once((p,n)=>g.getAttribLocation(p,n)),
      useProgram(p){enter();state.p=p;g.useProgram(p)},enable(k){enter();if(k===g.BLEND)state.blend=true;g.enable(k)},blendFunc(...a){enter();state.bf=a;g.blendFunc(...a)},
      // 화면 안에서 따로 겹치는 판. 크기는 줄여 그리는 판과 같다
      createFramebuffer:kept('createFramebuffer','deleteFramebuffer'),bindFramebuffer(k,f){enter();state.fb=f;g.bindFramebuffer(k,f??sheet.room.f)},
      viewport(){enter();g.viewport(0,0,sheet.W,sheet.H)},pixelStorei:noop,clear(k){enter();g.clearColor(...state.clear);g.clear(k)},clearColor(...a){state.clear=a},
      bindBuffer(k,b){enter();if(k===g.ARRAY_BUFFER)state.array=b;g.bindBuffer(k,b)},
      activeTexture(u){enter();state.unit=u-g.TEXTURE0;g.activeTexture(u)},bindTexture(k,t){enter();units[state.unit]=t;g.bindTexture(k,t)},
      uniform1i(l,v){enter();g.uniform1i(l,v);const n=names.get(l);if(n)(state.p.units??={})[n]=v},
      // 그림은 털이 있는 곳만 잘라 두었다. 잘라 낸 자리를 셈해 원래 좌표로 읽는다
      shaderSource(s,t){enter();const used=new Set();t=t.replace(/texture2D\((\w+),/g,(_,n)=>{used.add(n);return 'read_'+n+'('});
        if(used.size){const at=t.search(/\bvec2 lip\(|void main\(/);t=t.slice(0,at)+[...used].map(n=>`uniform vec4 box_${n};vec4 read_${n}(vec2 p){return texture2D(${n},(p-box_${n}.xy)/box_${n}.zw);}\n`).join('')+t.slice(at)}g.shaderSource(s,t)},
      linkProgram(p){enter();g.linkProgram(p);p.boxes=[];for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;if(n.startsWith('box_'))p.boxes.push([n.slice(4),g.getUniformLocation(p,n)])}},
      drawElements(...a){enter();boxes();g.drawElements(...a)},drawArrays(...a){enter();boxes();g.drawArrays(...a)},
      texImage2D(...a){enter();const o=a[5],t=units[state.unit];if(a.length>6){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,sheet.W,sheet.H,0,g.RGBA,g.UNSIGNED_BYTE,null);info.set(t,{box:[0,0,1,1],w:sheet.W,h:sheet.H});own.bytes+=sheet.W*sheet.H*4;return}upload(t,o.raw??o,o.box);const i=info.get(t);own.bytes+=i.w*i.h*4;i.full=[o.naturalWidth||o.width,o.naturalHeight||o.height]},
      // 눈 조각: 원래 크기로 받아 몸 그림의 그 자리에 맞춰 얹는다
      texSubImage2D(...a){enter();const [,,x,y,w,h,,,data]=a,t=units[state.unit],i=info.get(t);
        if(!i.f){i.f=g.createFramebuffer();const f=i.f;own.push(()=>g.deleteFramebuffer(f));g.bindFramebuffer(g.FRAMEBUFFER,i.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0)}
        const e=(own.eye??=(()=>{const q=g.createTexture();own.push(()=>g.deleteTexture(q));return q})());g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,e);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,data);smooth();
        const b=i.box,[W,H]=i.full,X=v=>(v/W-b[0])/b[2]*2-1,Y=v=>(v/H-b[1])/b[3]*2-1;g.bindFramebuffer(g.FRAMEBUFFER,i.f);g.viewport(0,0,i.w,i.h);g.disable(g.BLEND);
        stamp(e,[X(x),Y(y)],[X(x+w)-X(x),0],[0,Y(y+h)-Y(y)],[0,0,1,1],1);active=null;enter()}});
    return me;
  }
  // 확정 화면 하나를 연다. 그림이 다 오면 shot({t:초})으로 그 순간을 그린다
  async function open(url){
    const pack=(await import(url)).default,base=url.slice(0,url.lastIndexOf('/')+1),own=[],files={};own.bytes=0;
    await Promise.all(Object.entries(pack.files).map(async([k,f])=>{const b=await fetched(base+f.url);
      files[k]=f.bin?new Uint8Array(await b.arrayBuffer()):{...f,raw:await createImageBitmap(b,{premultiplyAlpha:f.eye?'none':'premultiply',colorSpaceConversion:'none'})}}));
    const Q=pack.scale,els={},win={};
    const ready=new Promise((ok,no)=>{
      const doc={getElementById:id=>els[id]??=id==='gl'||id==='view'?new Sheet(own,Q):id==='top'&&pack.top?Object.assign(new Sheet(own,Q,()=>els.gl),{flip:pack.mirror==='top'}):id==='top'||id==='cup'?Object.assign(new Sheet(own,Q),{mute:true}):dummy(),
        createElement:k=>k==='layer'?new Sheet(own,Q):k==='mute'?Object.assign(new Sheet(own,Q),{mute:true}):document.createElement(k),querySelector:dummy,documentElement:dummy(),body:dummy(),set title(v){if(v==='ready')ok()}};
      class Picture{set src(k){const f=files[k];if(!f)return no(Error('그림 없음 '+k));Object.assign(this,f);[this.naturalWidth,this.naturalHeight]=[this.width,this.height]=f.size;queueMicrotask(()=>this.onload?.())}decode(){return Promise.resolve()}}
      try{const p=pack.run({document:doc,window:win,location:{hash:''},Image:Picture,requestAnimationFrame:noop,bytes:k=>files[k].slice()});p?.catch?.(no)}catch(e){no(e)}
    });
    await ready;active=null;const out=(els.view??els.gl);
    const map=new THREE.Texture();map.generateMipmaps=false;let t=null;
    const tie=()=>{const now=out.room.t;if(now===t)return;t=now;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);Object.assign(renderer.properties.get(map),{__webglTexture:t,__webglInit:true})};
    tie();done();
    return {map,scale:Q,mirrored:pack.mirror==='all',width:out.width,height:out.height,get bytes(){return own.bytes},probe:win.probe,
      rest(){if(out.made){out.drop();done()}},
      shot(s){active=null;tie();active=null;win.shot(s);g.bindVertexArray(null);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D);done()},
      read(u,v){const p=new Uint8Array(4);g.bindFramebuffer(g.FRAMEBUFFER,out.room.f);g.readPixels(Math.min(out.W-1,Math.floor(u*out.W)),Math.min(out.H-1,Math.floor(v*out.H)),1,1,g.RGBA,g.UNSIGNED_BYTE,p);done();return p[3]},
      close(){for(const f of own.splice(0))f();done()}};
  }
  // 초원의 그리기가 장치 상태를 처음부터 다시 잡게 한다
  function done(){active=null;g.bindVertexArray(null);g.bindFramebuffer(g.FRAMEBUFFER,null);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.BROWSER_DEFAULT_WEBGL);renderer.resetState()}
  return {open};
}

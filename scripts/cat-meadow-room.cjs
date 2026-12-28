// 휴대폰 그림 메모리 줄이기(12-28, t7h). 그림 파일과 그리는 크기는 바꾸지 않는다
// 네 아이의 동작은 방향마다 ‘그리는 판’을 따로 갖는데, 화면에 보이는 것은 아이마다 하나다. 안 보이는 판은 비웠다가 다시 보일 때 새로 만든다. 판은 매번 처음부터 다시 그려서 화소가 같다
// cat-meadow.cjs의 patch와 같은 꼴: patch(file,text). ready·first 뒤에 얹는다
const edits={
'meadow/cat-code.js':[
 ["      this.own.push(()=>{g.deleteTexture(t);g.deleteFramebuffer(f)});this.own.bytes+=this.W*this.H*4;",
  "      if(!this.tied){this.tied=true;this.own.push(()=>this.drop())}this.own.bytes+=this.W*this.H*4;"],
 ["    getContext(kind){return this.ctx??=","    // 판을 비운다. 다음에 그릴 때 room이 새로 만든다\n    drop(){if(!this.made)return;const {t,f}=this.made;this.made=null;g.deleteTexture(t);g.deleteFramebuffer(f);info.delete(t);this.own.bytes-=this.W*this.H*4}\n    getContext(kind){return this.ctx??="],
 ["    const {t}=out.room;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);\n    const map=new THREE.Texture();map.generateMipmaps=false;Object.assign(renderer.properties.get(map),{__webglTexture:t,__webglInit:true});done();",
  "    const map=new THREE.Texture();map.generateMipmaps=false;let t=null;\n    const tie=()=>{const now=out.room.t;if(now===t)return;t=now;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);Object.assign(renderer.properties.get(map),{__webglTexture:t,__webglInit:true})};\n    tie();done();"],
 ["height:out.height,bytes:own.bytes,","height:out.height,get bytes(){return own.bytes},"],
 ["      shot(s){active=null;win.shot(s);","      rest(){if(out.made){out.drop();done()}},\n      shot(s){active=null;tie();active=null;win.shot(s);"]],
'meadow/gon-code.js':[
 ["matches?120:240;","matches?80:160;"],
 ["  function sweep(time){\n","  function sweep(time){\n    for(const [key,p] of open)if(p.ready&&key!==drawnKey&&time-(p.seen??-1)>.5)p.ready.rest();   // 방금까지 보이던 판은 잠깐 두어, 두 자세를 오갈 때 다시 만들지 않는다\n"],
 ["{m.shot(s);drawnAt=time;drawnKey=key}","{m.shot(s);drawnAt=time;drawnKey=key}p.seen=time;"]]};
exports.patch=(file,text)=>{for(const [a,b] of edits[file]||[]){if(text.split(a).length!==2)throw Error('메모리 줄이기를 넣을 자리가 다름 '+file+': '+a.slice(0,60));text=text.replace(a,()=>b)}return text};

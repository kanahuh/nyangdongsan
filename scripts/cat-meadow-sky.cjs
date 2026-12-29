// 하늘을 높이 올려다볼 때 원화 맨 윗줄이 세로로 늘어나던 것(운영 a868e8c와 같은 고침, 12-29)
const edits=[
 [
  "      vec3 hills=patchColor(hill);\n",
  "      hill.y=1.-abs(1.-hill.y);   // 원화 꼭대기를 넘으면 접어 읽는다\n      vec3 hills=patchColor(hill);\n"
 ],
 [
  "      if(p.y>1.){\n        // 무지개보다 높은 하늘의 붓결만 옮긴다.\n        vec2 sky=vec2(p.x,p.y-.177);\n        float seam=abs(p.x-.5)-.45,turns=max(0.,floor(seam/.4));\n        sky.x+=(p.x<.5 ? .4 : -.4)*turns;\n        vec3 blue=patchColor(sky);\n        if(seam>0.){\n          sky.x+=p.x<.5 ? .4 : -.4;\n          blue=mix(blue,patchColor(sky),smoothstep(0.,.05,seam-turns*.4));\n        }\n        // 가져온 부분과 맨 위의 평균 색 차이(RGB 6, 6, 4)를 이음새에서만 맞춘다.\n        blue-=vec3(6.,6.,4.)/255.*(1.-smoothstep(1.,1.16,p.y));\n        float out_=max(-p.x,p.x-1.);\n        if(out_>0.) original=mix(original,sideStrip(vec2(p.x,1.),out_),smoothstep(0.,.016,out_));\n        return mix(original,blue,smoothstep(1.,1.011,p.y));\n      }\n",
  "      if(p.y>1.){\n        float under=max(.9,2.-p.y);\n        original=patchColor(vec2(p.x,under));\n        // 무지개보다 높은 하늘의 붓결만 옮긴다.\n        // 가져올 띠(높이 .17)보다 높이 올려다보면 띠를 위아래로 접어 이어 붙인다. 맨 윗줄이 세로로 늘어나지 않는다.\n        float height=.17-abs(mod(p.y-1.,.34)-.17);\n        vec2 sky=vec2(p.x,.823+height);\n        float seam=abs(p.x-.5)-.45,turns=max(0.,floor(seam/.4));\n        sky.x+=(p.x<.5 ? .4 : -.4)*turns;\n        vec3 blue=patchColor(sky);\n        if(seam>0.){\n          sky.x+=p.x<.5 ? .4 : -.4;\n          blue=mix(blue,patchColor(sky),smoothstep(0.,.05,seam-turns*.4));\n        }\n        // 가져온 부분과 맨 위의 평균 색 차이(RGB 6, 6, 4)를 이음새에서만 맞춘다.\n        blue-=vec3(6.,6.,4.)/255.*(1.-smoothstep(0.,.16,height));\n        float out_=max(-p.x,p.x-1.);\n        if(out_>0.) original=mix(original,sideStrip(vec2(p.x,under),out_),smoothstep(0.,.016,out_));\n        return mix(original,blue,smoothstep(1.,1.011,p.y));\n      }\n"
 ]
];
exports.patch=(file,text)=>{if(file!=='nyangdongsan.html')return text;for(const [a,b] of edits){if(text.split(a).length!==2)throw Error('하늘을 고칠 곳이 '+(text.split(a).length-1)+'곳: '+a.slice(0,60));text=text.replace(a,()=>b)}return text};

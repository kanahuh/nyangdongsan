# 랄 기지개(28)의 다 뻗은 얼굴: python3 scripts/cat-ral-stretch-face.py <임시/st.json> <눈.json>  (cat-ral-stretch.cjs가 부른다)
# 확정 서기 얼굴에서 턱을 들고 웃는 새 얼굴로 넘길 자료를 만든다. 같은 부위끼리 짝지어 함께 옮기므로 코와 무늬가 두 겹이 되지 않는다
import cv2,json,sys,numpy as np
from scipy.interpolate import RBFInterpolator
st,eyes=sys.argv[1:3];SRC='output/네아이-랄-오른쪽기지개5-바탕.png';AT=(0,0)   # AT: 새 그림의 왼쪽 위가 놓이는 화면 자리(배율 1)
D=json.load(open(st));W,H=D['W'],D['H'];MID=np.array(D['mid'],float);hd=np.array(D['head'][-1],float);t=np.radians(D['turn'][-1]);c,s=np.cos(t),np.sin(t);Q=np.array([[c,-s],[s,c]])
to=lambda p:(np.asarray(p,float)-MID)@Q.T+MID+hd;back=lambda p:(np.asarray(p,float)-MID-hd)@Q+MID
# 서기 얼굴의 자리 → 새 얼굴의 자리(서기 얼굴 좌표)
LM=[((768,113),(763,110)),((1062,117),(1070,119)),((888,218),(890,214)),((950,218),(960,210)),((765,300),(760,292)),((1085,290),(1098,275)),((927,365),(911,309)),((1061,361),(1057,307)),((1036,433),(1022,354)),((1037,464),(1024,385)),((995,475),(980,395)),((1058,474),(1057,395)),((980,515),(985,519)),((1115,390),(1124,370)),((1085,480),(1100,455)),((825,330),(820,283)),((830,362),(815,317)),((805,390),(790,350)),((820,420),(815,370)),((890,475),(875,410)),((965,250),(955,225)),((945,290),(943,262)),((995,375),(980,320)),((935,305),(925,270)),((1045,300),(1038,258)),((945,447),(935,372)),((740,465),(740,462)),((722,350),(719,340)),((1170,440),(1150,398)),((830,505),(835,500))]+[((x,y),)*2 for x,y in((600,0),(900,0),(1260,0),(600,700),(900,700),(1260,700),(600,350),(1260,350))]
LM+=[((x+u*rx,y+v*ry),(X+u*rx,Y+v*ry)) for (x,y),(X,Y),rx,ry in((*LM[6],32,29),(*LM[7],23,28)) for u,v in((1,0),(-1,0),(0,1),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7))]   # 눈은 한 덩어리로 옮겨 커지거나 늘어나지 않는다
LM+=[((1036+u,433+v),(1022+u,354+v)) for u,v in((-22,-8),(0,-13),(20,-11),(14,8),(-10,9),(2,18))]   # 코도 한 덩어리로 옮긴다
T=np.array([[1.0421,-.0488,381.3119],[.0488,1.0421,436.0886]]);_q=np.radians(-5);_R=np.array([[np.cos(_q),-np.sin(_q)],[np.sin(_q),np.cos(_q)]])
def conv(p):p=(np.asarray(p,float)-MID)@_R.T+MID+(262,690);return back((p-(400,430))@T[:,:2].T+T[:,2])   # 앞서 짚은 새 얼굴의 자리를 확정 ⑤로 옮긴다
FIX=8;LM=[(a,b if FIX<=0 or k>=len(LM) else tuple(conv(b)) if a!=b else b) for k,(a,b) in enumerate(LM)]
a,b=(np.array([l[k] for l in LM],float) for k in(0,1));fw=RBFInterpolator(a,b-a,kernel='thin_plate_spline',smoothing=20);bw=RBFInterpolator(b,a-b,kernel='thin_plate_spline',smoothing=20)
f=cv2.imdecode(np.fromfile(SRC,np.uint8),-1).astype(np.float32);f[...,:3]*=f[...,3:]/255;new=np.zeros((H,W,4),np.float32);h=min(f.shape[0],H-AT[1]);w=min(f.shape[1],W-AT[0]);new[AT[1]:AT[1]+h,AT[0]:AT[0]+w]=f[:h,:w]
# 새 그림에서 얼굴만 쓴다. 가까운 앞다리에 가려진 뺨 아래는 서기 얼굴에서 채운다(앞다리가 다시 덮는 자리)
POLY=json.load(open(st+'-poly.json'))
m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(np.array(POLY)*16).astype(np.int32)],255,cv2.LINE_AA,4);m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),2)[...,None]
_e=np.array([p for p in POLY if 1040<p[0]<1370 and p[1]>1040],float);_e=_e[np.argsort(_e[:,0])];_yy,_xx=np.mgrid[:H,:W].astype(np.float32)
_ln=np.interp(_xx[0],_e[:,0],_e[:,1])-8;_ln=cv2.GaussianBlur(_ln[None].astype(np.float32),(0,0),5)[0]   # 앞팔에 가려진 턱 밑: 경계 8px 안쪽부터 턱 털을 접어 둥글게 잇는다
from scipy.interpolate import PchipInterpolator
_c0=PchipInterpolator([1060,1100,1140,1180,1215,1250,1285,1312,1337,1352],[1174,1202,1224,1240,1249,1252,1247,1236,1222,1208])(np.clip(_xx[0],1060,1352)).astype(np.float32)
_fd=np.maximum(_yy-_ln,0);_mir=cv2.remap(new,_xx,np.where(_fd>0,_ln-_fd,_yy).astype(np.float32),cv2.INTER_LINEAR);_lo=cv2.GaussianBlur(new[...,:3],(0,0),9);_at=cv2.GaussianBlur(cv2.remap(cv2.GaussianBlur(new[...,:3],(0,0),3),_xx,np.broadcast_to(_ln[None]-1,(H,W)).astype(np.float32),cv2.INTER_LINEAR),(0,0),sigmaX=9,sigmaY=.1)   # 색은 경계의 그늘진 턱 색을 잇고, 접은 털에서는 결만 가져온다(수염과 밝은 띠가 딸려 오지 않게)
_mir[...,:3]=np.clip(_at*np.clip((_mir[...,:3].mean(-1)/np.maximum(_lo.mean(-1)*0+cv2.GaussianBlur(_mir[...,:3].mean(-1),(0,0),7),1)),.9,1.09)[...,None]*(1-np.clip(_fd/40,0,1)*.12)[...,None],0,255);_mir[...,3]=255
_rg=np.clip((_xx-1108)/30,0,1)*np.clip((1350-_xx)/12,0,1);_k=(np.clip((_yy-_ln+3)/4,0,1)*_rg)[...,None];new=new*(1-_k)+_mir*_k
_edge=np.clip((_c0-_yy)/2.5+.5,0,1);_edge=cv2.GaussianBlur(_edge.astype(np.float32),(0,0),1.2);m=m*(1-_k)+np.minimum(1,_edge)[...,None]*_k
# 앞팔이 덮기 전에 보이는 턱 밑: 닿은 그늘을 걷고, 흰 털이 아래로 갈수록 조금씩 어두워지게 한다. 다 뻗을 때는 원화의 그늘로 돌아간다
_top=_ln[None]-46;_lf=cv2.GaussianBlur(new[...,:3],(0,0),3.2);_cx=np.maximum(_xx,1165).astype(np.float32);_ref=cv2.GaussianBlur(cv2.remap(cv2.GaussianBlur(new[...,:3],(0,0),9),_cx,np.interp(_cx[0],_xx[0],_top[0])[None].repeat(H,0).astype(np.float32),cv2.INTER_LINEAR),(0,0),sigmaX=18,sigmaY=.1)
_pr=1-.24*np.clip((_yy-_top)/np.maximum(_c0-_top,30),0,1)**1.6;_d0=np.clip(new[...,:3]/np.maximum(_lf,1),.93,1.08).astype(np.float32);_sh=lambda dx,dy:cv2.remap(_d0,_xx+dx,_yy+dy,cv2.INTER_LINEAR);_q=np.clip((_xx-1195)/40,0,1)[...,None];_tx=_sh(62,-62)*(1-_q)+_sh(-28,-62)*_q;_q=np.clip((_yy-_ln[None]+16)/12,0,1)[...,None];_dt=_d0*(1-_q)+_tx*_q;_sw=np.clip((_xx-1080)/45,0,1)*np.clip((1352-_xx)/14,0,1)*np.clip((_yy-_top)/22,0,1);_sw=(_sw*_sw*(3-2*_sw))[...,None]
soft=new.copy();soft[...,:3]=new[...,:3]*(1-_sw)+np.clip(_ref*_pr[...,None]*_dt,0,255)*_sw;soft=np.clip(soft*m,0,255)
old=cv2.imread(st+'-head.png',-1).astype(np.float32);old[...,:3]*=old[...,3:]/255
g=np.stack(np.meshgrid(np.arange(0,W+8,8),np.arange(0,H+8,8)),-1).reshape(-1,2).astype(float);q=back(g);q=(q+bw(q)).reshape(H//8+(2 if H%8 else 1),-1,2).astype(np.float32)
Y,X=np.mgrid[:H,:W].astype(np.float32);q=cv2.remap(q,X/8,Y/8,cv2.INTER_LINEAR);low=cv2.remap(old,q[...,0],q[...,1],cv2.INTER_LANCZOS4)
q=back(np.stack([X,Y],-1).reshape(-1,2)).reshape(H,W,2);z=np.clip((q[...,1]-(372+.2*(q[...,0]-740)))/16,0,1)*(q[...,0]<960);fur=old[318:420,732:786];fur=np.pad(fur-cv2.GaussianBlur(fur,(0,0),6),((0,H-102),(0,W-54),(0,0)),mode='symmetric');thin=cv2.GaussianBlur(cv2.morphologyEx(low,cv2.MORPH_OPEN,np.ones((15,15),np.uint8)),(0,0),7);thin[...,:3]+=.6*fur[...,:3]*(thin[...,3:]/255);low=low*(1-z[...,None])+thin*z[...,None]   # 앞다리 뒤에 남는 수염 토막은 지운다
low*=np.clip((892-q[...,0])/14,0,1)[...,None];dn=np.roll(low,12,0);low=low+dn*(1-low[...,3:]/255);face=np.clip(new*m,0,255)   # 볼 아래는 가까운 앞다리의 윗선에서 끝난다
# 눈: 뜬 눈은 서기 원화 그대로 새 자리로 옮기고, 감은 눈은 새 그림 그대로 쓴다. 감은 선의 자리는 그림에서 잰다
E=json.load(open(eyes));face[...,3]=np.clip(face[...,3],0,255);lid=face.copy();bare=face.copy();out=[]
for e,(p,n),(x0,x1,y0,y1) in zip(E,((LM[6]),(LM[7])),((1122,1206,1060,1094),(1284,1349,1062,1092))):
    d=np.array(n,float)-p;top,bot=(to(np.array(e[k],float)+d) for k in('top','bottom'));lum=new[...,:3]@np.float32([.11,.59,.3]);xs=np.arange(x0,x1+1,4)+AT[0];ys=[]
    for x in xs:
        v=lum[y0+AT[1]:y1+AT[1],x-1:x+2].mean(1);v=np.clip(np.percentile(v,40)-v,0,None)**2;ys.append((v*np.arange(len(v))).sum()/max(v.sum(),1e-6)+y0+AT[1])
    co=np.polyfit(xs-xs.mean(),ys,4,w=np.r_[.4,np.ones(len(xs)-2),.4]);line=np.stack([xs,np.polyval(co,xs-xs.mean())],1)
    ring=np.concatenate([top,bot[::-1]]).astype(np.float32);k=np.zeros((H,W),np.uint8);cv2.fillPoly(k,[np.round(ring*16).astype(np.int32)],255,cv2.LINE_AA,4);k=cv2.GaussianBlur(cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))).astype(np.float32)/255,(0,0),1.8)[...,None]
    A=np.float32(np.c_[Q,to(d)]);mv=cv2.warpAffine(old,A,(W,H),flags=cv2.INTER_LANCZOS4);face=mv*k+face*(1-k)
    # 뜬 눈 옆으로 새 그림의 감은 선 끝이 점처럼 남지 않게 둘레 털로 메운다
    j=np.zeros((H,W),np.uint8);cv2.polylines(j,[np.round(np.r_[[line[0]*2-line[2]],line,[line[-1]*2-line[-3]]]*16).astype(np.int32)],False,255,17,cv2.LINE_AA,4);j=(j>0).astype(np.uint8);x0,y0,x1,y1=[int(v) for v in(*(line.min(0)-60),*(line.max(0)+60))]
    u=np.clip(bare[y0:y1,x0:x1,:3],0,255).astype(np.uint8);u=cv2.inpaint(u,j[y0:y1,x0:x1],4,cv2.INPAINT_TELEA).astype(np.float32);o=cv2.GaussianBlur(j[y0:y1,x0:x1].astype(np.float32),(0,0),1.2)[...,None]*(bare[y0:y1,x0:x1,3:]>250);bare[y0:y1,x0:x1,:3]=u*o+bare[y0:y1,x0:x1,:3]*(1-o)
    k=k[y0:y1,x0:x1];face[y0:y1,x0:x1]=mv[y0:y1,x0:x1]*k+bare[y0:y1,x0:x1]*(1-k)
    P=np.concatenate([ring,line]);bx=[int(P[:,0].min())-16,int(P[:,1].min())-16,int(P[:,0].max())+17,int(P[:,1].max())+17]
    out.append({'box':bx,'top':np.round(top,2).tolist(),'bottom':np.round(bot,2).tolist(),'line':np.round(line,2).tolist(),'rim':e['rim']});print('감은 선',[tuple(np.round(v).astype(int)) for v in line[[0,len(line)//2,-1]]])
def save(n,v):
    v=np.clip(v,0,255);r=v.copy();r[...,:3]/=np.maximum(v[...,3:],1)/255;cv2.imwrite(f'{st}-{n}.png',np.clip(r+.5,0,255).astype(np.uint8))
save('open',face);save('soft',soft);save('shut',lid);save('bare',bare)
gx,gy=np.arange(684,1213,12.),np.arange(84,565,12.);p=np.stack(np.meshgrid(gx,gy),-1).reshape(-1,2);n=p+fw(p)
json.dump({'nx':len(gx),'ny':len(gy),'p':p.tolist(),'n':np.round(n,2).tolist(),'uv':np.round(to(n),2).tolist(),'eyes':out},open(st+'-face.json','w'));z=(n.reshape(len(gy),len(gx),2));print('접힌 칸',int((np.diff(z[...,1],axis=0)<=2).sum()+(np.diff(z[...,0],axis=1)<=2).sum()))

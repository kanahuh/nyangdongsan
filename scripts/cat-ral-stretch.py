# -*- coding: utf-8 -*-
# 랄 기지개(28) 오른쪽의 변형 자료: python3 scripts/cat-ral-stretch.py 출력.json 미리보기.png (opencv, numpy, scipy 필요)
# 확정 서기 → ② 앞발 → ③ 어깨 → ⑤ 쭉 뻗기 네 원화에서 같은 부위를 짝짓고 몸을 한 장으로 이은 채 옮긴다. 머리와 두 뒷다리는 몸과 겹치는 부위라 확정 서기의 그림을 모양 그대로 따로 놓는다(뒤에서부터: 먼 뒷다리, 몸, 먼 뒷발, 가까운 뒷다리, 머리)
import cv2,numpy as np,sys,json,base64
from scipy.interpolate import RBFInterpolator,PchipInterpolator
from scipy.spatial import cKDTree
from concurrent.futures import ThreadPoolExecutor
O='output/네아이-랄-오른쪽';SRC=[O+n+'.png' for n in('45원화','기지개2-원화','기지개3-원화','기지개5-원화')];W,H=1800,1380;G=24;STEP=12;BASE5='output/네아이-랄-오른쪽기지개5-바탕.png'
# ⑤는 얼굴이 어깨에 묻히게 머리를 낮추고 5° 기울인다(12-23 가나 님: 곤지처럼)
HEAD=[(0,0),(70,110),(76,330),(249.1,758.2)];TURN=[0,0,0,-2.32];MID=(930,330);SINK=[0,0,15,50];CURL=[0,2,6,14]
# 뒷발 바닥만 고정하고 엉덩이·허벅지·꼬리 밑동·두 뒷다리는 앞으로 기울며 함께 내려온다(docs/04_prd.md #stretch-hind). SINK는 원화에 이미 그려진 만큼, HIP은 화면에서 내려오는 만큼
HIP=[0,0,26,200];REACH=[0,45,55,75]
# 앞발을 내미는 순간부터 몸 전체가 앞으로 따라간다(12-24 가나 님, 곤지 좌표표 #stretch-track). LEAN은 엉덩이, FORE는 어깨·앞다리, FHEAD는 머리와 목이 더 나가는 만큼. OUT은 화면에서 머리가 갈 자리
LEAN=[0,128,132,120];FORE=[0,170,180,190];FHEAD=[0,205,195,0];FDROP=json.loads(__import__('os').environ.get('FDROP','[0,190,145,0]'));OUT=[(x+f,y+d) for (x,y),f,d in zip(HEAD,FHEAD,FDROP)]
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
img=[]
for f in SRC:
    a=cv2.imdecode(np.fromfile(f,np.uint8),-1).astype(np.float32);a[...,:3]*=a[...,3:]/255;z=np.zeros((H,W,4),np.float32);z[:min(H,a.shape[0]),:min(W,a.shape[1])]=a[:H,:W];img.append(z)
old5=img[3];img[3]=(lambda a:np.dstack([a[...,:3]*(a[...,3:]/255),a[...,3]]).astype(np.float32))(cv2.imread(BASE5,-1))
SW=int(__import__('os').environ.get('SW',8))   # ③→⑤의 열두 단계 가운데 그림을 한 번에 넘기는 자리
def rel(x,y,h,deg):   # 화면 자리 → 서기 원화의 머리 자리
    a=np.radians(deg);X=x-h[0]-MID[0];Y=y-h[1]-MID[1];return MID[0]+X*np.cos(a)+Y*np.sin(a),MID[1]-X*np.sin(a)+Y*np.cos(a)
def put(p,h,deg):   # 서기 원화의 머리 자리 → 화면 자리
    a=np.radians(deg);X=p[0]-MID[0];Y=p[1]-MID[1];return h[0]+MID[0]+X*np.cos(a)-Y*np.sin(a),h[1]+MID[1]+X*np.sin(a)+Y*np.cos(a)
# ⑤ 목·어깨·위팔은 얼굴이 묻힌 새 그림. 반환본을 한 번만 뽑아 확정 ⑤의 몸과 앞발에 잇는다
nw=cv2.imdecode(np.fromfile('output/랄-다시그리기/원본/오른쪽기지개5-묻힌어깨2.png',np.uint8),-1).astype(np.float32);nw[...,3]=np.clip((nw[...,3]-28)*255/222,0,255);nw[...,:3]*=nw[...,3:]/255
y0,x0=np.mgrid[0:H,0:W].astype(np.float32);u=np.clip((x0-460)/640,0,1);NEW=np.clip(cv2.remap(nw,(x0-80-2-4.5*u)*nw.shape[1]/1430,(y0-330-2-2.5*u)*nw.shape[0]/1050,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_CONSTANT),0,255)
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
wn=(np.where(y0<1150,sm(600,660,x0),np.maximum(sm(600,660,x0),sm(562,584,x0)*sm(1150,1175,y0)))*np.where(y0<1190,1-sm(1270,1300,x0),1-sm(1278,1300,x0))*np.maximum(sm(700,820,y0),sm(725,745,x0)*(y0>700)))[...,None];wn=np.clip(np.where(((y0<1190)&(x0>1290))[...,None]&(old5[...,3:]>0)&(y0<1150)[...,None],1,wn),0,1);
# 어깨 윗선에 그려진 수염 토막 다섯 개는 그 선만 메운다. 수염은 머리 층에만 있다
h=np.zeros((H,W),np.uint8)
for q in([(904,1153),(922,1144)],[(913,1157),(932,1148)],[(924,1164),(941,1153)],[(936,1164),(948,1158)],[(946,1167),(956,1162)]):cv2.line(h,*q,1,5)
NEW[...,:3]=cv2.inpaint(NEW[...,:3].astype(np.uint8),h,4,cv2.INPAINT_TELEA)
# 턱 끝에 뿔처럼 남은 털은 앞다리 털로 덮는다
nub=(1-sm(.7,1,np.hypot((x0-1120)/34,(y0-1172)/26)))[...,None];NEW=NEW*(1-nub)+np.roll(NEW,(-14,-75),(0,1))*nub;wh=(sm(1108,1122,x0)*(1-sm(1230,1250,x0))*sm(1125,1135,y0)*(1-sm(1205,1220,y0)))[...,None];NEW=NEW*(1-wh)+np.roll(NEW,(-17,-85),(0,1))*wh;old5=old5*(1-wn)+NEW*wn
# ③의 몸에 그려진 수염 토막은 지운다. 수염은 머리 층에만 있다
g=img[2][...,:3].mean(-1).astype(np.uint8);h=((cv2.morphologyEx(g,cv2.MORPH_TOPHAT,np.ones((11,11),np.uint8))>28)&(cv2.medianBlur(g,31)<105)&(x0>760)&(x0<930)&(y0>780)&(y0<910)).astype(np.uint8);h=cv2.GaussianBlur(cv2.dilate(h,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1)[...,None];img[2]=img[2]*(1-h)+cv2.medianBlur(np.clip(img[2],0,255).astype(np.uint8),23).astype(np.float32)*h
# 뺨 앞으로 올라오는 어깨의 윤곽
SH=[(972,1106),(994,1134),(1012,1156),(1044,1169),(1075,1184),(1100,1195),(1125,1207),(1162,1220),(1200,1231),(1237,1242),(1262,1248),(1300,1257),(1350,1267),(1400,1276)]
from scipy.interpolate import splprep,splev
from scipy.ndimage import gaussian_filter1d,median_filter
full=[a.copy() for a in img];GM=[]
for z in full:
    q=cv2.GaussianBlur((z[...,:3]+np.array([90,190,120])*(1-z[...,3:]/255)).astype(np.float32),(0,0),1.6);GM.append(sum(np.hypot(cv2.Sobel(q[...,c],cv2.CV_32F,1,0),cv2.Sobel(q[...,c],cv2.CV_32F,0,1)) for c in range(3)))
def arc(q,n):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];u=np.linspace(0,d[-1],n);return np.c_[np.interp(u,d,q[:,0]),np.interp(u,d,q[:,1])]
# 대강 짚은 선을 부드러운 곡선으로 잇고, 좌우 10px 안에서 가장 뚜렷한 밝기 경계에 붙인다
def snap(j,q,reach=10):
    q=np.array(q,float);tck,_=splprep(q.T,s=len(q)*4,k=min(3,len(q)-1));c=arc(np.array(splev(np.linspace(0,1,400),tck)).T,120);g=np.gradient(c,axis=0);g/=np.hypot(*g.T)[:,None];n=np.c_[-g[:,1],g[:,0]];h=np.arange(-reach,reach+.1,.5)
    p=c[:,None]+n[:,None]*h[None,:,None];v=cv2.remap(GM[j],p[...,0].astype(np.float32),p[...,1].astype(np.float32),cv2.INTER_LINEAR)*(1-np.abs(h)/(reach*1.6));o=gaussian_filter1d(median_filter(h[v.argmax(1)],15,mode='nearest'),5,mode='nearest');return c+n*o[:,None]
UP=[snap(0,[(805,880),(790,940),(780,1000),(776,1110),(787,1240)]),snap(1,[(908,910),(940,1000),(985,1120),(1060,1241)]),snap(2,[(806,800),(838,838),(872,868),(912,905),(945,950),(985,1035),(1055,1165),(1125,1246)]),snap(3,SH,6)]
Y,X0=np.mgrid[0:H,0:W].astype(np.float32)
# 층 나누기 ① 먼 뒷발과 먼 뒷다리(서기 그림)
st=full[0];lum=st[...,:3].mean(-1);m=((lum>105)&(st[...,3]>60)&(X0>396)&(X0<592)&(Y>1176)&(Y<1290)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));nn,lb,sz,_=cv2.connectedComponentsWithStats(m);m=(lb==1+sz[1:,4].argmax()).astype(np.uint8);PAW=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.5)[...,None]
LEG=((X0>=np.where(Y<950,366,361))&(X0<np.where(Y<1130,566,594))&(Y>890)).astype(np.float32)[...,None]
# 먼 뒷다리의 윗부분: 배가 움푹 올라가면 드러나므로 같은 다리의 털을 위로 이어 둔다
yy0=np.arange(H,dtype=np.float32);tri=np.abs((960-yy0)%180-90);my=np.where(yy0<960,1050-tri,yy0);ext=cv2.remap(st,X0,np.repeat(my[:,None],W,1).astype(np.float32),cv2.INTER_LINEAR)*((X0>=366)&(X0<566)&(Y>780))[...,None];ln=Y-np.interp(X0[0],[350,380,550,594],[904,908,942,946]);kp=np.maximum(sm(4,14,ln),sm(500,515,X0)*sm(-8,-2,ln))[...,None];zone=(ln>14)&(ln<26)&(X0>400)&(X0<490);ext[...,:3]*=st[zone][:,:3].mean(0)/ext[zone][:,:3].mean(0)
layer={'leg':(st*kp+ext*(1-kp))*np.where(Y<960,((X0>=366)&(X0<566))*1.,1.)[...,None]*((X0>=361)&(X0<np.where(Y<1130,566,594))&(Y>780)).astype(np.float32)[...,None],'_':st*LEG*(sm(894,906,Y)*sm(-24,-14,Y-np.interp(X0[0],[350,380,550,594],[904,908,942,946])))[...,None],'paw':st*PAW}
BELLY=[[(350,904),(380,908),(550,942),(594,946)],[(350,898),(372,905),(420,925),(500,960),(545,981),(594,1004)],[(350,935),(372,958),(420,991),(460,1008),(500,1022),(530,1030),(594,1046)]]
for i,b in enumerate(BELLY):
    y=np.interp(X0[0],*zip(*b));e=((X0>=361)&(X0<np.where(Y<1130,572,590)))*sm(-3,7,Y-y);img[i]*=(1-e)[...,None]
# ⑤ 먼 뒷발을 걷어 낸 자리의 배는 바로 위 털로 잇는다

# 층 나누기 ② 머리. 몸 그림에는 목과 턱 밑으로 들어가는 띠만 남긴다
C=[(712,430),(722,430),(738,470),(790,498),(850,512),(900,520),(960,522),(1010,512),(1034,499),(1052,494),(1072,512),(1300,520)];# 층 나누기 ④ 가슴털(③의 그림): 머리를 따라 내려가며 어깨 뒤로 숨는다
# 흰 털은 흐려지지 않고, 내려오는 턱과 올라오는 가까운 어깨 뒤로 가려진다
fill=lambda q,g:(lambda m:cv2.GaussianBlur(cv2.fillPoly(m,[np.array(q,np.int32)],255),(0,0),g).astype(np.float32)[...,None]/255)(np.zeros((H,W),np.uint8))
b3=full[2];wl=cv2.GaussianBlur(b3[...,:3].mean(-1),(0,0),1.2);core=((wl>100)&(Y>800)&(fill([(900,790),(1125,790),(1125,1030),(900,1030)],1)[...,0]>.5)).astype(np.uint8);core=cv2.morphologyEx(core,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));nn,lb,sz,_=cv2.connectedComponentsWithStats(core);core=(lb==1+sz[1:,4].argmax()).astype(np.float32)
layer['bib']=b3*np.clip(cv2.GaussianBlur(core,(0,0),2)*1.3,0,1)[...,None]
# 흰 털 뒤의 목: ⑤ 먼 앞다리의 짙은 털 결에 ③ 가슴 옆(먼 앞다리 위)의 짙은 털 색을 입힌다. 투명도는 ③의 몸 윤곽 그대로라 밖으로 나가지 않는다
tw=lambda v,lo,n:lo+np.abs((v-lo)%(2*n)-n);DARK=cv2.remap(old5,tw(X0,1150,130).astype(np.float32),tw(Y,1187,62).astype(np.float32),cv2.INTER_LINEAR)
DARK[...,:3]*=b3[1000:1060,1060:1130,:3].reshape(-1,3).mean(0)/cv2.GaussianBlur(DARK[...,:3],(0,0),40);DARK[...,3]=255;DARK=np.clip(DARK,0,255)
wd=np.maximum(cv2.GaussianBlur(cv2.dilate(core,np.ones((15,15),np.uint8)),(0,0),3),fill([(850,760),(1140,760),(1140,850),(930,856),(880,830)],4)[...,0])[...,None]
# 층 나누기 ③ 가까운 뒷다리: 무릎 아래. 엉덩이가 낮아지는 만큼 함께 눌린다
sag=lambda s:(lambda y:y+s*(1-sm(690,1130,y)))
def sunk(a,s):
    y=np.arange(H,dtype=np.float32);v=y.copy()
    for _ in range(20):v=y-s*(1-sm(690,1130,v))
    return cv2.remap(a.astype(np.float32),X0,np.repeat(v[:,None],W,1).astype(np.float32),cv2.INTER_LINEAR)
near=1-sm(-2,1,X0-np.interp(Y[:,0],[905,918,935,950,1000,1300],[374,369,365,362,360,345])[:,None]);
hipw=lambda y:1-sm(690,1130,y);hipn=lambda y:1-sm(860,1160,y);leanw=lambda y:1-sm(780,1200,y)
def hind(a,z):   # 뒷다리 층: 발은 그대로, 위로 갈수록 엉덩이를 따라 내려오고 기운다
    s,l=[float(KP(range(4),q)(z)) for q in(HIP,LEAN)];y=np.arange(H,dtype=np.float32);v=y.copy()
    for _ in range(20):v=y-s*hipn(v)
    return cv2.remap(a.astype(np.float32),(X0-(l*leanw(v))[:,None]).astype(np.float32),np.repeat(v[:,None],W,1).astype(np.float32),cv2.INTER_LINEAR)
layer['hleg']=st*(near*sm(878,898,Y))[...,None]

for i in range(3):   # 다리 뒤로 들어가는 배도 조금 이어 둔다
    lm=cv2.dilate(sunk(near*(st[...,3]>8)*sm(928,942,Y),SINK[i]),np.ones((17,17)));lm=cv2.GaussianBlur(lm,(0,0),2)[...,None];img[i]=img[i]*(1-lm)+np.roll(img[i],((-9,-20,-33)[i],-48),(0,1))*(X0>300)[...,None]*lm;img[i]*=(1-(X0<374)*sm(-2,5,Y-np.maximum(930,np.interp(X0[0],[300,374],[850,908] if i<2 else [900,960]))))[...,None]
layer.pop('_')
# 배: 사타구니는 높이를 지키고 가슴까지 움푹한 곡선으로 흘러내린다. 흰 배털은 확정 ②의 것을 곡선을 따라 잇는다(12-24 가나 님, 곤지와 대조)
def curve(p,n=700):
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];q=PchipInterpolator(d/d[-1],p)(np.linspace(0,1,n));d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];q=np.c_[np.interp(np.linspace(0,1,n),d/d[-1],q[:,0]),np.interp(np.linspace(0,1,n),d/d[-1],q[:,1])];t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None];return q,np.c_[t[:,1],-t[:,0]]
CV={1:[(372,905),(440,936),(500,964),(550,982),(600,998),(650,1013),(715,1025)],2:[(374,906),(410,943),(455,986),(510,1019),(580,1045),(660,1066),(745,1087)],3:[(462,1050),(490,1085),(522,1110),(560,1140),(600,1165),(650,1192),(700,1216),(750,1238),(800,1255),(850,1272),(900,1288),(960,1304)]}
CV={i:curve(p) for i,p in CV.items()}
for i in(2,):
    q,nn=CV[i];px=np.array([X0.ravel(),Y.ravel()]).T.astype(float);ok=(px[:,0]>330)&(px[:,0]<840)&(px[:,1]>780)&(px[:,1]<1330);dd,ix=cKDTree(q).query(px[ok]);n=((px[ok]-q[ix])*nn[ix]).sum(1);s=ix/(len(q)-1)
    N1=np.full(H*W,99.,np.float32);S1=np.zeros(H*W,np.float32);N1[ok]=n;S1[ok]=s;N1=N1.reshape(H,W);S1=S1.reshape(H,W)
    edge=np.interp(Y[:,0],[880,930,950,980,1011,1060,1200],[386,383,375,353,290,262,250])[:,None] if i==3 else np.interp(Y[:,0],[880,910,950,1000],[380,374,364,361])[:,None]   # 가까운 허벅지의 앞선
    right=sm(-2,2,X0-edge);lx=float(q[-1,0]);below=(X0<lx)*(Y>np.interp(X0[0],q[:,0],q[:,1])-80)*(1-sm(-1.5,1.5,N1));below=np.maximum(below,(i==3)*(X0<=331)*(Y>1000));img[i]=img[i]*(1-below*right)[...,None]
    p1,n1=CV[1];j=S1*(len(p1)-1);u=np.arange(len(p1));f=lambda a:np.interp(j.ravel(),u,a).reshape(H,W);sn=N1+6;mx=f(p1[:,0])+f(n1[:,0])*sn;my=f(p1[:,1])+f(n1[:,1])*sn
    band=cv2.remap(full[1],mx.astype(np.float32),np.minimum(my,2000).astype(np.float32),cv2.INTER_LANCZOS4);bw=right*(N1>-5)*(N1<90)*(1-sm(.6,1,N1/(26+52*sm(0,.16,S1))))*(1-sm(.86,.99,S1))*sm(-5,-3,N1);bw=(bw*np.clip(img[i][...,3]/255,0,1))[...,None];img[i]=img[i]*(1-bw)+np.clip(band,0,255)*bw
chin=np.interp(X0[0],*zip(*C))
# 머리 층은 원화의 턱 윤곽 그대로 떼어 낸다. 턱을 안쪽으로 자르면 뒤의 팔이 비쳐 털이 삐져나온 것처럼 보인다(12-24 가나 님)
CH=C[:6]+[(962,525),(990,525),(1012,522),(1034,518),(1052,516),(1072,520),(1300,520)];jaw=np.interp(X0[0],*zip(*CH))
# 턱 아래로 뻗은 수염 끝은 몸이 아니라 머리를 따라간다: 몸 그림에서 지우고 따로 한 장으로 둔다
_g=np.clip(st[...,:3].mean(-1),0,255).astype(np.uint8);_z=(Y>jaw-12)&(X0>690)&(X0<905)&(Y<640)
_w=((cv2.morphologyEx(_g,cv2.MORPH_TOPHAT,np.ones((11,11),np.uint8))>20)&(cv2.medianBlur(_g,25)<112)&_z).astype(np.uint8)*cv2.erode((st[...,3]>250).astype(np.uint8),np.ones((25,25),np.uint8));_b=((cv2.GaussianBlur(st[...,:3].mean(-1),(0,0),5)>125)&(Y>jaw-30)&(Y<640)&(X0>780)&(X0<1060)).astype(np.uint8);_n,_lb,_st,_=cv2.connectedComponentsWithStats(_b);_b=(_lb==1+_st[1:,4].argmax()).astype(np.uint8);_w=_w*(1-cv2.dilate(_b,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))));_n,_lb,_st,_=cv2.connectedComponentsWithStats(_w,connectivity=8)
_w=np.isin(_lb,[i for i in range(1,_n) if max(_st[i,2],_st[i,3])>=16]).astype(np.uint8);print('몸에 남은 수염 끝 화소',int(_w.sum()))
_bg=cv2.medianBlur(_g,25).astype(np.float32);_al=np.clip((st[...,:3].mean(-1)-_bg-4)/np.maximum(215-_bg,1),0,1)*cv2.GaussianBlur(cv2.dilate(_w,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),.8);layer['tip']=np.dstack([np.full((H,W),v,np.float32)*_al for v in(212,220,226)]+[255*_al]).astype(np.float32)
_m=cv2.dilate(_w,np.ones((7,7),np.uint8));_i=cv2.inpaint(np.clip(img[0][...,:3],0,255).astype(np.uint8),_m,5,cv2.INPAINT_TELEA).astype(np.float32);_m=cv2.GaussianBlur(_m.astype(np.float32),(0,0),1)[...,None]*(img[0][...,3:]>250);img[0][...,:3]=img[0][...,:3]*(1-_m)+_i*_m
_g=np.clip(full[1][...,:3].mean(-1),0,255).astype(np.uint8);_j=np.interp(X0[0]-70,*zip(*CH))+110;_b=((cv2.GaussianBlur(full[1][...,:3].mean(-1),(0,0),5)>125)&(Y>_j-30)&(Y<750)&(X0>850)&(X0<1130)).astype(np.uint8);_n,_lb,_st,_=cv2.connectedComponentsWithStats(_b);_b=(_lb==1+_st[1:,4].argmax()).astype(np.uint8)
_w=((cv2.morphologyEx(_g,cv2.MORPH_TOPHAT,np.ones((11,11),np.uint8))>14)&(cv2.medianBlur(_g,25)<112)&(Y>_j-12)&(X0>740)&(X0<985)&(Y<750)).astype(np.uint8)*cv2.erode((full[1][...,3]>250).astype(np.uint8),np.ones((25,25),np.uint8))*(1-cv2.dilate(_b,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))));_n,_lb,_st,_=cv2.connectedComponentsWithStats(_w,connectivity=8);_w=np.isin(_lb,[i for i in range(1,_n) if max(_st[i,2],_st[i,3])>=14]).astype(np.uint8);print('둘째 그림의 수염 끝',int(_w.sum()))
_m=cv2.dilate(_w,np.ones((7,7),np.uint8));_i=cv2.inpaint(np.clip(img[1][...,:3],0,255).astype(np.uint8),_m,5,cv2.INPAINT_TELEA).astype(np.float32);_m=cv2.GaussianBlur(_m.astype(np.float32),(0,0),1)[...,None]*(img[1][...,3:]>250);img[1][...,:3]=img[1][...,:3]*(1-_m)+_i*_m
layer['head']=st*(((X0>=712)&(Y<430))|(X0>=722))[...,None]*(1-sm(-14,-2,Y-jaw))[...,None]


# ⑤는 전신 한 장이다. 얼굴 자리는 어깨 털로 메워 두고(얼굴은 따로 움직이는 한 장), 볼 앞으로 오는 가까운 팔을 한 번 더 앞에 놓는다
FACE5=[(951,966),(950,985),(954,1010),(959,1040),(965,1075),(972,1106)]+[tuple(p) for p in UP[3] if 975<p[0]<1287]+[(1287,1247),(1312,1238),(1337,1226),(1356,1210),(1369,1194),(1400,1197),(1480,1206),(1480,840),(938,840),(945,958)]
json.dump([[float(a),float(b)] for a,b in FACE5],open(sys.argv[1]+'-poly.json','w'))
b5=img[3];m=fill(FACE5,.8);big=cv2.dilate(m,np.ones((7,7),np.uint8))[...,None]*sm(-3,1,np.interp(X0[0],UP[3][:,0],UP[3][:,1])-Y+2)[...,None];big=np.maximum(big,m)
hid=np.array([(930,952),(952,968),(1000,1012),(1080,1072),(1200,1132),(1300,1166),(1369,1195),(1390,1201),(1500,1230)],float);al=sm(-1.5,1.5,Y-np.interp(X0[0],hid[:,0],hid[:,1]))[...,None]*(X0<1390)[...,None]
_g=DARK[...,:3].mean(-1);_h=cv2.dilate((_g<.72*cv2.GaussianBlur(_g,(0,0),25)).astype(np.uint8),np.ones((9,9),np.uint8));DARK[...,:3]=cv2.inpaint(DARK[...,:3].astype(np.uint8),_h,5,cv2.INPAINT_TELEA)   # 털 자료의 검은 점
kn=1-np.where(X0>1130,cv2.dilate(m,np.ones((111,111),np.uint8)),cv2.dilate(m,np.ones((15,15),np.uint8)));kn=(kn*(b5[...,3]>250)*(np.abs(b5[...,2]-b5[...,0])<40)*(b5[...,:3].mean(-1)<95)).astype(np.float32);num=np.zeros((H,W,3),np.float32);den=np.zeros((H,W,1),np.float32)
for s,w in((12,1),(40,.02),(110,.0005)):num+=w*cv2.GaussianBlur(b5[...,:3]*kn[...,None],(0,0),s);den+=w*cv2.GaussianBlur(kn,(0,0),s)[...,None]
_nf=np.zeros((H,W,3),np.float32);_df=np.zeros((H,W,1),np.float32)
for s,w in((45,1),(110,.02)):_nf+=w*cv2.GaussianBlur(b5[...,:3]*kn[...,None],(0,0),s);_df+=w*cv2.GaussianBlur(kn,(0,0),s)[...,None]
_q=sm(1110,1190,X0)[...,None];num=(num/np.maximum(den,1e-6))*(1-_q)+(_nf/np.maximum(_df,1e-6))*_q;den=np.ones_like(den)   # 먼 팔 쪽은 넓게 고른 색으로 메운다(얼룩 방지)
fur=np.clip(DARK[...,:3]/np.maximum(cv2.GaussianBlur(DARK[...,:3],(0,0),25),1),.75,1.3)*num/np.maximum(den,1e-6);fur=np.dstack([np.clip(fur*(.74+.17*sm(1120,1300,X0))[...,None],0,255),np.full((H,W),255,np.float32)])*al
_far=sm(1150,1230,X0)*sm(-2,8,np.interp(X0[0],UP[3][:,0],UP[3][:,1])-Y);_wide=np.clip(cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(91,91))),(0,0),16)*1.15,0,1)*_far   # 먼 팔에서는 넓고 부드럽게 잇는다
_body=b5*(1-big)+fur*big;_raw=np.dstack([fur[...,:3]/np.maximum(fur[...,3:]/255,1e-3)]);_wide=_wide*cv2.GaussianBlur(cv2.erode((fur[...,3]>250).astype(np.float32),np.ones((25,25))),(0,0),8);img[3]=_body.copy();img[3][...,:3]=_body[...,:3]*(1-_wide[...,None])+np.clip(_raw,0,255)*(_body[...,3:]/255)*_wide[...,None]
# 턱 아래 그늘: 몸에서 떼어 얼굴을 따라다니게 한다. 확정 그림에서 보이는 먼 팔은 잰 값, 가까운 팔에 가린 곳은 같은 세기로 잇는다
_l=lambda a:cv2.GaussianBlur(a[...,:3].mean(-1),(0,0),5);_m=m.reshape(H,W);_see=((_m<.02)&(b5[...,3]>250)&(_far>.9)).astype(np.float32);_r=np.clip(1-_l(b5)/np.maximum(_l(img[3]),1),0,.6)
_n=lambda s:cv2.GaussianBlur(_r*_see,(0,0),s)/np.maximum(cv2.GaussianBlur(_see,(0,0),s),1e-4)
_d=cv2.distanceTransform((_m<.5).astype(np.uint8),cv2.DIST_L2,5);_g=.42*np.exp(-(_d/38)**2);_k=np.clip(cv2.GaussianBlur(_see,(0,0),4)*1.6,0,1)
_sh=(_g*(1-_k)+np.maximum(_r,0)*_k)*sm(1040,1110,Y)*sm(960,1010,X0);_sh=cv2.GaussianBlur(_sh.astype(np.float32),(0,0),2.5)
_t=np.radians(TURN[3]);_c,_s=np.cos(_t),np.sin(_t);_o=put((0,0),HEAD[3],TURN[3]);_z=cv2.warpAffine(_sh,np.float32([[_c,-_s,_o[0]],[_s,_c,_o[1]]]),(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
layer['shade']=np.dstack([np.zeros((H,W,3),np.float32),_z*255]);print('그늘 세기 최대',round(float(_z.max()),2))
ul=Y-np.interp(X0[0],UP[3][:,0],UP[3][:,1]);wk=((cv2.morphologyEx(b5[...,:3].mean(-1).astype(np.uint8),cv2.MORPH_TOPHAT,np.ones((9,9),np.uint8))>22)&(ul>-6)&(ul<26)&(X0>1000)&(X0<1140)).astype(np.uint8);b5=np.dstack([cv2.inpaint(b5[...,:3].astype(np.uint8),cv2.dilate(wk,np.ones((3,3),np.uint8)),4,cv2.INPAINT_TELEA).astype(np.float32),b5[...,3]])   # 팔 위에 걸친 수염 끝
layer['front']=b5*fill([*[tuple(p) for p in UP[3]],(1400,1330),(1200,1310),(1050,1260),(960,1180),(955,1108)],.8)*sm(955,975,X0)[...,None]
MEET=[428,427,322]
# ⑤의 턱 밑 흰 조각은 짙은 털로 바꾼다. 흰 털은 따로 움직이는 한 장뿐이다


for i,(p,q) in enumerate(HEAD[:3]):
    x,y=rel(X0,Y,(p,q),TURN[i]);c=np.interp(x,*zip(*C));inside=(x>=712)&(y<np.where(x>1062,c-8,c-34))&~((x<752)&(y>MEET[i]))
    img[i]*=(1-inside.astype(np.float32))[...,None]
NK=np.array([(792,700),(800,600),(960,600),(1090,740),(1100,835),(1000,860),(900,850),(800,810)])
NK2=np.array([(792,700),(800,735),(960,735),(1090,800),(1100,835),(1000,860),(900,850),(800,810)])
for i,o in((1,NK2+(-6,-195)),(2,NK2)):img[i]=img[i]+DARK*np.float32([.9,.9,.9,1])*fill(o,2)*(1-img[i][...,3:]/255)   # 볼 뒤의 목은 짙은 털로 받친다
_y=np.interp(X0[0],[690,712,735,770,820,900],[424,427,431,442,462,486]);_k=sm(700,712,X0)*(X0<900)   # ①의 목덜미: 머리를 떼어 낸 자리의 자투리를 깎고 빈 곳은 짙은 털로 받친다
img[0]=img[0]*(1-_k*(1-sm(-1.5,1.5,Y-_y)))[...,None];_q=DARK*np.float32([.9,.9,.9,1])*(_k*sm(-1.5,1.5,Y-_y)*(Y<600))[...,None];img[0]=img[0]+_q*(1-img[0][...,3:]/255)
a=img[2]*(1-wd)+DARK*wd*img[2][...,3:]/255;bk=((X0>784)&(X0<870)&(Y>560)&(Y<760)).astype(np.float32);bk=cv2.GaussianBlur(bk,(0,0),2)[...,None]*(1-a[...,3:]/255);top=lambda x:int(np.argmax(img[2][450:,x,3]>128));a=a+np.roll(a,(top(782)-top(722),60),(0,1))*bk;print('귀 뒤 등선 이음',top(722)+450,top(782)+450)   # 귀 뒤의 등도 이어 둔다
q=sunk(layer['hleg'],15);a=q+a*(1-q[...,3:]/255)
img.append(a);layer['neck']=a*fill([(700,770),(1070,770),(1095,870),(1160,900),(1085,960),(1010,1030),(960,1010),(700,950)],4)
# 가까운 앞다리의 윗선: 흰 털보다 앞에 있다
for n,s,q in(('armA',a,UP[2][UP[2][:,1]<1072]),):
    q=np.array(q,float);k=fill([*q,*(q+[-130,60])[::-1]],1.5);layer[n]=s*k
d=img[2];bk=bk*(1-d[...,3:]/255);img[2]=d+np.roll(d,(top(782)-top(722),60),(0,1))*bk   # ③→⑤에서 쓰는 ③: 가슴털은 따로 움직인다
# 목덜미: 귀를 떼어 낸 자리에 등선 위로 솟은 조각을 깎는다. 머리가 앞으로 나가면 드러난다
for i,q in((1,[(770,531),(805,541),(870,566)]),(2,[(790,645),(830,674),(880,712)]),(4,[(790,645),(830,674),(880,712)])):img[i]*=(1-(X0>q[0][0])*(X0<q[-1][0])*(1-sm(-1.5,1.5,Y-np.interp(X0[0],*zip(*q)))))[...,None]
for i in(2,4):   # 귀 뒤로 이은 등의 밝은 가장자리와 메운 털의 경계를 짙은 털로 부드럽게 잇는다
    _w=fill([(786,560),(1000,560),(1000,772),(935,800),(890,812),(850,812),(788,806)],9);_d=DARK*np.float32([.97,.97,.97,1]);img[i]=img[i]*(1-_w)+_d*_w*img[i][...,3:]/255
# 앞다리·가슴·옆구리: 서기, 2, 3, 5번 원화의 좌표. None은 그 자세에서 가려진 자리
P={
'patA_low':[(475,640),(500,670),(510,735),(495,845)],'patA_right':[(575,490),(615,575),(670,665),(660,830)],'dot':[(385,565),(390,562),(430,600),(445,685)],
'patB_left':[(580,620),(625,695),(630,790),(583,955)],'patB_top':[(630,550),(690,635),(725,740),(705,916)],'patB_low':[(655,640),(715,745),(700,850),(669,1000)],
'bandC':[(710,675),(780,785),(745,900),(706,1020)],'bandC2':[(795,700),(865,815),None,None],
'legD_top':[(605,780),(660,865),(800,960),(744,1064)],'legD_mid':[(655,935),(760,950),(880,1000),(846,1136)],'legD_low':[(650,985),(795,1010),(840,1050),(800,1165)],
'stripe':[(440,790),(455,805),(410,850),None],'stripe2':[(385,690),(395,700),(370,700),(370,730)],
'v_tip':[(950,700),(1020,800),(990,1010),None],'v_left':[(865,540),(935,650),(935,855),None],'w_left':[(830,715),(890,835),None,None],'w_right':[(970,730),(1040,845),None,None],
'crotch':[(780,1000),(940,1000),(998,1072),(1100,1245)],
'n_front0':[(805,880),(908,910),(958,985),(1000,1192)],'n_front1':[(776,1110),(985,1120),(1055,1165),(1145,1256)],'n_ankleF':[(787,1240),(1060,1241),(1125,1246),(1180,1258)],
'n_tip':[(832,1290),(1124,1300),(1194,1298),(1271,1305)],'n_sole':[(740,1336),(1050,1342),(1110,1345),(1185,1358)],'n_c1':[(748,1300),(1052,1300),(1130,1300),(1205,1320)],'n_c2':[(792,1300),(1095,1300),(1168,1300),(1243,1315)],
'n_heel':[(675,1310),(975,1318),(1045,1325),(1105,1345)],'n_ankleB':[(657,1255),(955,1280),(1025,1300),(1092,1335)],'n_back1':[(620,1090),(820,1130),(880,1195),(864,1297)],'armpit':[(582,945),(715,1025),(745,1082),(764,1268)],
'f_sh':[(1055,640),(1127,760),(1105,890),(1163,1167)],'f_front0':[(1035,800),(1130,900),(1150,1000),(1215,1178)],'f_front1':[(960,980),(1165,1030),(1240,1130),(1300,1195)],'f_ankleF':[(933,1228),(1255,1226),(1325,1223),(1390,1213)],
'f_tip':[(982,1285),(1296,1285),(1382,1285),(1482,1270)],'f_sole':[(900,1324),(1215,1328),(1310,1320),(1395,1311)],'f_c1':[(908,1300),(1236,1300),(1325,1295),(1430,1290)],'f_c2':[(953,1300),(1273,1300),(1360,1290),(1462,1280)],
'f_ankleB':[(822,1262),(1148,1265),(1235,1278),(1325,1280)],'f_back1':[(790,1120),(1030,1120),(1110,1180),None],
'hf_front':[(548,942),(537,975),(520,1030),(592,1244)],'hf_back':[(376,908),(372,905),(372,957),(335,1141)],'bl1':[(440,920),(440,933),(440,1000),(430,1203)],'bl3':[(566,943),(630,1004),(625,1056),(615,1238)],'bl2':[(500,932),(500,958),(480,1015),(515,1224)],
}
for j,(a,b) in enumerate([((806,800),(824,1084)),((838,838),(865,1116)),((872,868),(910,1144)),((912,905),(950,1166))]):P[f's{j}']=[None,None,a,b]
for k,s in(('hf_back',.01),('bl1',.2),('bl2',.38),('hf_front',.49),('bl3',.76),('armpit',1)):
    for i in(2,3):P[k][i]=tuple(CV[i][0][round(s*699)])
EDGE='crotch n_front1 n_ankleF n_tip n_sole n_heel n_ankleB n_back1 armpit f_sh f_front0 f_front1 f_ankleF f_tip f_sole f_ankleB'.split()
P5=dict(patA_low=(630,928),patA_right=(765,920),dot=(572,825),patB_left=(715,1030),patB_top=(840,1005),patB_low=(800,1068),bandC=(870,1098),legD_top=(905,1130),legD_mid=(985,1155),legD_low=(1005,1200),stripe=(498,895),stripe2=(485,830),crotch=None,
n_front0=(1160,1220),n_front1=(1300,1257),n_ankleF=(1400,1276),n_tip=(1524,1330),n_sole=(1430,1370),n_c1=(1457,1330),n_c2=(1494,1330),n_heel=(1355,1362),n_ankleB=(1338,1354),n_back1=(1150,1338),armpit=(960,1304),
f_sh=(1200,1132),f_front0=(1300,1166),f_front1=(1450,1208),f_ankleF=(1562,1229),f_tip=(1661,1280),f_sole=(1570,1316),f_c1=(1612,1290),f_c2=(1643,1290),f_ankleB=(1520,1307),s0=(994,1134),s1=(1044,1169),s2=(1100,1195),s3=(1162,1220))
for k,p in P5.items():
    if len(P[k])>3:P[k][3]=p
    else:P[k].append(p)
cont=[np.vstack(cv2.findContours((a[...,3]>128).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0])[:,0].astype(float) for a in img]
for k in EDGE:
    for i,p in enumerate(P[k]):
        if p is None:continue
        d=np.hypot(*(cont[i]-p).T);m=d.argmin()
        if d[m]<18:P[k][i]=tuple(cont[i][m])
        else:print('윤곽에서 멀다',k,i,round(float(d[m]),1))
# 팔의 네 선: 실제 윤곽을 따라 같은 길이로 나눈다
def trace(i,a,b,mid):
    best=None
    for c in cv2.findContours((img[i][...,3]>128).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]:
        c=c[:,0].astype(float)
        if len(c)<200:continue
        u,v=[np.hypot(*(c-p).T) for p in(a,b)];j,k=int(u.argmin()),int(v.argmin())
        if u[j]>25 or v[k]>25:continue
        for q in(np.roll(c,-j,0)[:(k-j)%len(c)+1],np.roll(c[::-1],-(len(c)-1-j),0)[:(j-k)%len(c)+1]):
            if len(q)<20:continue
            e=max(np.hypot(*(q-m).T).min() for m in mid) if mid else 0
            if best is None or e+len(q)*.001<best[0]:best=(e+len(q)*.001,q)
    assert best and best[0]<45,(i,a,b,best and best[0]);return gaussian_filter1d(best[1],6,axis=0,mode='nearest')
LN={'n_L':(10,[trace(i,P['armpit'][i],P['n_ankleB'][i],[P['n_back1'][i]]) for i in range(4)]),
'f_O':(9,[trace(i,P['f_sh'][i],P['f_ankleF'][i],[P['f_front0'][i],P['f_front1'][i]]) for i in range(4)]),
'f_I':(8,[trace(i,P['crotch'][i],P['f_ankleB'][i],[P['f_back1'][i]]) for i in range(3)]+[None])}
for k,(n,q) in LN.items():
    print(k,'길이',[None if c is None else round(float(np.hypot(*np.diff(c,axis=0).T).sum())) for c in q]);q=[None if c is None else arc(c,n) for c in q]
    for j in range(1 if k=='f_I' else 0,n-1):P[f'{k}{j}']=[None if c is None else tuple(c[j]) for c in q]
q=UP[2];fr=float(np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))][np.hypot(*(q-(958,985)).T).argmin()]/np.hypot(*np.diff(q,axis=0).T).sum());print('위 선 길이',[round(float(np.hypot(*np.diff(c,axis=0).T).sum())) for c in UP],'가슴에서 드러나는 자리',round(fr,2))
def cut(i):
    c=UP[i];d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];return float(d[np.hypot(*(c-P['crotch'][i]).T).argmin()]/d[-1])
CR=[cut(i) for i in range(3)];print('갈림목 자리',np.round(CR,2))
on=lambda c,u:tuple(arc(c,1001)[int(round(1000*u))])
for j,u in enumerate(np.linspace(0,1,15)[:-1]):   # u는 ③의 자리
    k=lambda i:(u-fr)/(CR[2]-fr)*CR[i] if u<CR[2] else CR[i]+(u-CR[2])/(1-CR[2])*(1-CR[i])
    P[f'n_U{j}']=[on(UP[i],k(i)) if u>=fr else None for i in(0,1)]+[on(c,u) for c in UP[2:]]
P['n_crotch']=[tuple(P['crotch'][i]) for i in range(3)]+[on(UP[3],CR[2])]
SKIP={'crotch','n_front0','n_front1','n_back1','f_sh','f_front0','f_front1','f_back1','s0','s1','s2','s3'}   # 선으로 바꾼 성긴 점
# 등선: 꼬리 앞에서 귀 뒤까지 윤곽을 같은 비율로 나눈다
A0=[(347,388),(347,394),(345,406),(470,592)];N0=[(724,428),(788,537),(797,652),(948,964)]
for i in range(4):
    a=img[i][...,3];xs=np.arange(A0[i][0],N0[i][0]+1);lo=(100,100,100,320)[i];ys=np.array([lo+np.argmax(a[lo+(200 if x<480 else 0):,x]>128)+(200 if x<480 else 0) for x in xs],float);ys=cv2.GaussianBlur(ys[None].astype(np.float32),(0,0),3)[0];d=np.r_[0,np.cumsum(np.hypot(np.diff(xs),np.diff(ys)))];d/=d[-1]
    for j,u in enumerate((0,.17,.34,.5,.67,.84,1)):P.setdefault(f'back{j}',[None]*4)[i]=(np.interp(u,d,xs),np.interp(u,d,ys))
KEY=set(P);soft={k:2. for k in P}
for j,(x,y) in enumerate([(745,470),(840,280),(870,205),(900,225),(960,222),(1010,210),(1045,140),(1070,115),(1090,140),(1085,230),(1100,300),(860,350),(900,410),(960,330),(1040,330),(1110,350),(930,460),(1030,440),(1105,420),(1070,480),(840,440),(850,505),(930,512),(1010,505),(1180,410),(1180,480)]):
    P[f'h{j}']=[put((x,y),HEAD[i],TURN[i]) if i<3 or (x,y) in((1010,505),(1070,480),(1105,420),(1110,350)) else None for i in range(4)];soft[f'h{j}']=0
sink=lambda y,s:s*(1-ss(690,1130,y))
HINDPT=[((175,575),(312,745)),((215,670),(350,825)),((280,740),(415,875)),((240,935),(345,1020)),((310,530),(455,690)),((118,700),(244,815)),((135,600),(262,735)),((140,850),(254,905)),((172,990),(258,1025)),
((165,1050),(215,1080)),((172,1150),(172,1165)),((173,1210),(172,1225)),((335,1020),(400,1080)),((300,1100),(318,1120)),((298,1205),(300,1212)),((334,1265),(338,1262)),((250,1298),(250,1304)),((180,1265),(182,1265)),((255,1265),(262,1262)),((297,1265),(300,1262)),
((377,1100),(382,1130)),((405,1200),(406,1218)),((513,1100),(514,1125)),((540,1185),(528,1193)),((577,1240),(582,1245)),((500,1273),(500,1281)),((500,1240),(514,1245)),((540,1240),(553,1245)),((415,1240),(418,1240))];hold=[]
for j,((x,y),e) in enumerate(HINDPT):
    v=float(y)
    for _ in range(20):v=y-15*float(1-ss(690,1130,v))
    P[f'r{j}']=[(x,v+sink(v,s)) for s in SINK[:3]]+[e];soft[f'r{j}']=0
for j,p in enumerate(hold):P[f'p{j}']=[p]*4;soft[f'p{j}']=.5
# 꼬리: 두 가장자리. 뻗을수록 끝이 느슨하게 휜다
tail=[(195,470),(330,392),(140,370),(290,320),(108,270),(250,240),(125,180),(262,180),(170,105),(305,140),(240,58),(355,122),(330,36),(400,120),(410,38),(425,118),(455,80)]
def bend(p,deg):
    # 밑동(262,430)에서 위로 갈수록 조금씩 더 돌린다
    o=np.array([262.,430.]);u=[0,1,2,2.7,3.5,4.4,5.2,6]
    q=np.array(p,float);k=np.clip(np.hypot(*(q-o))/430,0,1);a=np.radians(-deg)*k**1.5;v=q-o;return tuple(o+[v[0]*np.cos(a)-v[1]*np.sin(a),v[0]*np.sin(a)+v[1]*np.cos(a)])
TAIL5=[(325,665),(462,588),(262,565),(412,520),(222,465),(365,440),(212,380),(352,378),(235,300),(375,310),(290,238),(408,285),(370,202),(455,270),(440,187),(478,262),(486,225)]
for j,(x,y) in enumerate(tail):P[f't{j}']=[(x,y+s) for s in SINK[:3]]+[TAIL5[j]];soft[f't{j}']=0
N=list(P)
goal={k:[None if p is None else (np.array(bend((p[0],p[1]-SINK[i]),CURL[i]))+[0,SINK[i]] if k[0]=='t' and i<3 else np.array(p,float)) for i,p in enumerate(P[k])] for k in N}
# 화면에서 가야 할 자리 = 원화의 자리 + 뒷몸이 딸려 오는 만큼(+ 끝에서 팔이 더 나가는 만큼)
def extra(k,i,p):
    x,y=p
    if i==3:return 0,0   # ⑤는 화면에서 갈 자리에 그려져 있다
    if k[0]=='h' and k[1:].isdigit():return FHEAD[i],FDROP[i]
    if k[:2] in('n_','f_') or k in('crotch','armpit') or (k[0]=='s' and k[1:].isdigit()):return FORE[i]+REACH[i]*float(sm(780,1090,x) if i==3 else sm(900,1240,y)),0
    v=y
    for _ in range(20):v=y-SINK[i]*hipw(v)
    w=1. if k[0] in'tr' and k[1:].isdigit() else float(1-sm(380,790,x));d=np.array([LEAN[i]*leanw(v)*w+FORE[i]*(1-w),(HIP[i]*hipn(v)-SINK[i]*hipw(v))*w])
    return tuple(d)
for k in N:goal[k]=[None if g is None else g+extra(k,i,P[k][i]) for i,g in enumerate(goal[k])]
# 앞발은 네 자세에서 같은 간격으로 한 덩어리로 옮긴다
for ks in(('n_c1','n_c2','n_tip','n_sole'),('f_c1','f_c2','f_tip','f_sole')):
    q=np.array([goal[k] for k in ks]);c=q.mean(0);o=(q-c[None]).mean(1);print('앞발 모양 맞춤 px',ks[0][0],[round(float(np.hypot(*(q[:,i]-c[i]-o).T).max()),1) for i in range(4)])
    for k,v in zip(ks,o):goal[k]=[c[i]+v for i in range(4)]
_k=[k for k in N if k[0]!='t' and k not in SKIP and all(g is not None for g in goal[k])];KN=np.r_[0,np.cumsum([np.mean([np.hypot(*(goal[k][i+1]-goal[k][i])) for k in _k]) for i in range(3)])];KN/=KN[-1];print('매듭',KN.round(3))
class KP:   # 자세 번호 z를 온몸이 움직인 거리로 바꿔 잇는 단조 곡선
    def __init__(s,z,v):z=list(z);s.f=PchipInterpolator(KN[z],np.array(v,float))
    def __call__(s,z):return s.f(np.interp(z,range(4),KN))
path={}
for k in N:
    z=[i for i in range(4) if goal[k][i] is not None];path[k]=KP(z,[goal[k][i] for i in z])
# 가까운 팔의 굵기: 팔꿈치 쪽 아랫선에서 윗선까지 가장 가까운 거리. 어느 순간에도 갑자기 굵어지지 않아야 한다(12-24 가나 님)
def thick(z):
    q=np.array([path[k](z) for k in('n_front0','n_front1','n_ankleF')]+([] if z<2 else [path['s3'](z)]));q=q[np.argsort(q[:,0]+q[:,1]*(z<1.5))];o=[]
    for k in('n_back1','n_ankleB'):
        p=path[k](z);d=[]
        for a,b in zip(q,q[1:]):v=b-a;d.append(np.hypot(*(a+v*np.clip((p-a)@v/(v@v),0,1)-p)))
        o.append(round(float(min(d))))
    return o
TAU=json.load(open('output/랄-다시그리기/오른쪽기지개-4-곤지빠르기.json'))
def at(s):return float(np.interp(np.interp(s*100,range(len(TAU)),TAU),KN,range(4)))
nose=rel(1106,1110,HEAD[3],TURN[3]);H3=lambda q,z:KP(range(4),q)(z)
for s,h,th,nx,ny in((.72,1,1,0,1.4),(.9,.96,.92,.25,1.),(1.7,.91,.77,.4,.6)):
    z=at(s);n=put(nose,H3(OUT,z),float(H3(TURN,z)));p=(path['n_tip'](z)+path['n_heel'](z))/2;g=lambda y:1-float(H3(HIP,z))*hipn(y)/(1290-y)
    print(f'{s}초 엉덩이 {g(400):.2f}(곤지 {h}) 허벅지 {g(920):.2f}({th}) 코→앞발 가로 {(p[0]-n[0])/402:.2f}({nx}) 세로 {(p[1]-n[1])/402:.2f}({ny})')
# 곤지 좌표표(#stretch-track)와 대조: 서기에서 앞으로 나간 거리 ÷ 등 높이(뒷발 바닥~엉덩이 위)
GT={'엉덩이':[.143,.143,.151],'허벅지':[.057,.045,.029],'목':[.305,.330,.326],'코':[.334,.362,.358],'가까운 앞발':[.501,.648,.745]}
def fw(z):
    n0=put(nose,HEAD[0],0);n=put(nose,H3(OUT,z),float(H3(TURN,z)));p=lambda k:float(path[k](z)[0]-path[k](0)[0]);return [float(H3(LEAN,z)),float(H3(LEAN,z))*float(leanw(1037)),p('h20'),n[0]-n0[0],p('n_sole')]
for q,s in enumerate((.72,.9,1.7)):print(f'{s}초 앞으로(랄/곤지) z={at(s):.2f}','  '.join(f'{k} {v/902:.2f}/{GT[k][q]:.2f}' for k,v in zip(GT,fw(at(s)))))
print('팔 굵기(팔꿈치, 손목)',[thick(z) for z in np.linspace(0,3,13)])
edge=[(x,y) for x in(-300,760,2020) for y in(-300,690,1680) if (x,y)!=(760,690)]
gx=np.append(np.arange(0,W,G),W);gy=np.append(np.arange(0,H,G),H);grid=np.array([(x,y) for y in gy for x in gx],float)
def field(i,k,w):
    n=[q for q in N if q not in SKIP and not(i+w>0 and q[0]=='h' and q[1:].isdigit()) and P[q][i] is not None and P[q][i+1] is not None];t=np.array([path[q](i+k) for q in n]+edge,float);s=np.array([P[q][i+w] for q in n]+edge,float)
    return RBFInterpolator(t,s,kernel='thin_plate_spline',smoothing=np.array([soft[q] for q in n]+[0]*len(edge)))(grid)
cv2.setNumThreads(1);X=ThreadPoolExecutor(6)
J=[(i,s,w) for i in range(3) for s in range(STEP+1) for w in(0,1)];R=list(X.map(lambda j:field(j[0],j[1]/STEP,j[2]),J));out=np.array(R).reshape(3,STEP+1,2,-1,2)
xx,yy=np.meshgrid(np.interp(np.arange(W),gx,range(len(gx))),np.interp(np.arange(H),gy,range(len(gy))));xx,yy=xx.astype(np.float32),yy.astype(np.float32)
def warp(im,f):
    m=cv2.remap(f.reshape(len(gy),len(gx),2).astype(np.float32),xx,yy,cv2.INTER_LINEAR);return cv2.remap(im,m[...,0],m[...,1],cv2.INTER_LINEAR)
def flow(a,b):
    q=lambda z:cv2.cvtColor(cv2.resize(np.clip(z[...,:3]+np.array([120,200,90])*(1-z[...,3:]/255),0,255).astype(np.uint8),(W//2,H//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(1);d.setVariationalRefinementAlpha(40);return np.clip(cv2.GaussianBlur(d.calc(q(a),q(b),None),(0,0),9)*2,-60,60)
at=lambda f,p,sx,sy:cv2.remap(f.astype(np.float32),sx.astype(np.float32).reshape(-1,1),sy.astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,2)
samp=lambda f,p:at(f,p,p[:,0]/2,p[:,1]/2)
def grow(f,d):
    p=grid+d;return at(f.reshape(len(gy),len(gx),2),p,np.interp(p[:,0],gx,range(len(gx))),np.interp(p[:,1],gy,range(len(gy))))
WIN=[(.12,.5),(0,1),(.2,.7)]   # ②→③은 가슴 띠와 팔 무늬가 천천히 넘어가게 구간 전체를 쓴다
poly=np.array([(712,90),(1130,90),(1130,470),(1070,522),(960,528),(850,515),(712,450)],np.float32)
LIM=float(__import__('os').environ.get('LIM',36))
def swapfit():   # ③→⑤: 그림이 바뀌는 순간 ⑤를 화면 전체의 ③ 모습에 맞추고, 다 뻗을 때까지 서서히 푼다
    z=2+SW/STEP;c=out[2,SW,1].copy();d=np.zeros_like(grid);A=before(SW,False);h=KP(range(4),OUT)(z);tn=float(KP(range(4),TURN)(z))
    pl=np.array([put(p,h,tn) for p in poly],np.float32);w=np.clip(np.array([-cv2.pointPolygonTest(pl.reshape(-1,1,2),(float(x),float(y)),True) for x,y in grid])/40,0,1)
    for q in('n_c1','n_c2','n_tip','n_sole','f_c1','f_c2','f_tip','f_ankleB'):w=w*ss(50,110,np.hypot(*(grid-path[q](z)).T))
    for j in range(1,7):w=w*ss(30,80,np.hypot(*(grid-path[f'f_I{j}'](2.)-(path['n_c1'](z)-path['n_c1'](2.))).T))
    nk=np.array([path['s1'](z),path['f_front0'](z),path['f_front0'](z)+[60,-120],path['h20'](z)],np.float32);w=w*np.clip(np.array([-cv2.pointPolygonTest(nk.reshape(-1,1,2),(float(x),float(y)),True) for x,y in grid])/60,0,1)   # 턱 밑의 흰 털은 ⑤에 없다
    _in=np.minimum(A[...,3],warp(img[3],c)[...,3])>128;_in=cv2.distanceTransform(_in.astype(np.uint8),cv2.DIST_L2,5);_x=np.clip(grid[:,0],0,W-1).astype(int);_y=np.clip(grid[:,1],0,H-1).astype(int);w=w*ss(25,100,_in[_y,_x])   # 윤곽은 그대로 두고 안쪽 무늬만 자리를 맞춘다
    w=cv2.GaussianBlur(w.reshape(len(gy),len(gx)).astype(np.float32),(0,0),1).reshape(-1,1)
    for _ in range(4):d=np.clip(d+samp(flow(A,warp(img[3],grow(c,d))),grid),-LIM,LIM)*w
    d=cv2.GaussianBlur(d.reshape(len(gy),len(gx),2).astype(np.float32),(0,0),1).reshape(-1,2)*w;print('바뀌는 순간 맞춤 px 가운데·95%',np.percentile(np.hypot(*d.T)[w[:,0]>.5],[50,95]).round(1))
    for nm,e in(('맞춤 없음',d*0),('맞춤',d)):
        B=warp(img[3],grow(c,e));a1,b1=A[...,3]>128,B[...,3]>128;print(nm,'윤곽 겹침',round(float((a1&b1).sum()/(a1|b1).sum()),4),'색 차이',round(float(np.abs(A-B)[...,:3][a1&b1].mean()),2));cv2.imwrite(sys.argv[2][:-4]+('-B1.png' if nm=='맞춤' else '-B0.png'),np.clip(B[...,:3]+np.array([138,201,169])*(1-B[...,3:]/255),0,255).astype(np.uint8))
    cv2.imwrite(sys.argv[2][:-4]+'-A.png',np.clip(A[...,:3]+np.array([138,201,169])*(1-A[...,3:]/255),0,255).astype(np.uint8))
    if 'TEST' in __import__('os').environ:sys.exit()
    for s in range(STEP):out[2,s,1]=grow(out[2,s,1],d*(1-float(ss(SW,STEP,s))))
def calm(z):   # 머리·꼬리·엉덩이는 이미 똑같은 그림이라 다시 맞추지 않는다
    h=KP(range(4),OUT)(z);c=poly+h.astype(np.float32);d=np.array([-cv2.pointPolygonTest(c.reshape(-1,1,2),(float(x),float(y)),True) for x,y in grid]);w=np.clip(d/40,0,1)*ss(330,400,grid[:,0])
    for q in('n_c1','n_c2','n_tip','n_sole','f_c1','f_c2','f_tip','hf_back','hf_front','bl1','bl2','bl3','armpit'):w=w*ss(50,110,np.hypot(*(grid-path[q](z)).T))
    if 1<z<2:w=w*ss(90,170,np.hypot(*(grid-(path['v_tip'](z)+path['crotch'](z))/2).T))   # ②에만 있는 가슴 아래 흰 털은 억지로 맞추면 줄이 생긴다
    return w[:,None]
def fit(j):
    i,s=j;k=s/STEP;b=ss(*WIN[i],k)
    if not 0<b<1:return
    a,c=out[i,s].copy();d=np.zeros_like(grid);A=warp(img[4 if i==2 else i],a);m=calm(i+k)
    for _ in range(3):d=(d+samp(flow(A,warp(img[i+1],grow(c,d))),grid))*m
    d=cv2.GaussianBlur(d.reshape(len(gy),len(gx),2).astype(np.float32),(0,0),.7).reshape(-1,2)*m;out[i,s]=[grow(a,-b*d),grow(c,(1-b)*d)]
list(X.map(fit,[(i,s) for i in range(2) for s in range(1,STEP)]))
BIB=.33   # 흰 털은 가슴을 따라 머리의 3분의 1만큼만 내려간다
over=lambda q,f:q+f*(1-q[...,3:]/255)
def before(s,head=True):   # 바뀌기 전: ③의 몸과 서기 뒷다리
    z=2+s/STEP;h=KP(range(4),OUT)(z);f=over(over(warp(img[4],out[2,s,0]),warp(layer['neck'],out[2,s,0])),hind(layer['leg'],z));f=over(cv2.warpAffine(layer['bib'],np.float32([[1,0,h[0]-76],[0,1,BIB*(h[1]-330-FDROP[2])]]),(W,H)),f);arm=warp(layer['armA'],out[2,s,0]);f=over(layer['paw'],over(arm,f))
    return over(arm,over(facing(z),f)) if head else f
def facing(z):
    h=KP(range(4),OUT)(z);turn=float(KP(range(4),TURN)(z));o=put((0,0),h,turn);c,n=np.cos(np.radians(turn)),np.sin(np.radians(turn));return cv2.warpAffine(layer['head'],np.float32([[c,-n,o[0]],[n,c,o[1]]]),(W,H))
swapfit()
def stack(i,s,b):
    if i==2:return before(s) if s<SW else over(warp(layer['front'],out[2,s,1]),over(facing(2+s/STEP),warp(img[3],out[2,s,1])))
    z=i+s/STEP;f=over(warp(img[i],out[i,s,0]) if b<.5 else warp(img[i+1],out[i,s,1]),hind(layer['leg'],z));return over(facing(z),over(hind(layer['hleg'],z),over(layer['paw'],f)))
rows=[]
for i in range(3 if len(sys.argv)<4 else 0):   # 확대 확인만 할 때는 전체 미리보기를 건너뛴다
    r=[]
    for f in X.map(lambda s:stack(i,s,ss(*WIN[i],s/STEP)),range(0,13,2)):
        f=f[...,:3]+np.array([138,201,169])*(1-f[...,3:]/255);r.append(cv2.resize(f,(600,517),interpolation=cv2.INTER_AREA))
    rows+=[np.hstack(r[:4]),np.hstack(r[4:]+[r[-1]*0])]
if rows:cv2.imwrite(sys.argv[2],np.vstack(rows).astype(np.uint8))
z=np.linspace(0,3,3*STEP+1)
json.dump({'sw':SW/STEP,'kn':KN.round(5).tolist(),'tau':TAU,'bib':BIB,'hy':330+FDROP[2],'W':W,'H':H,'nx':len(gx),'ny':len(gy),'gx':gx.tolist(),'gy':gy.tolist(),'win':WIN,'step':STEP,'src':SRC,'sink':np.round(KP(range(4),HIP)(z),3).tolist(),'lean':np.round(KP(range(4),LEAN)(z),3).tolist(),'mid':MID,'turn':np.round(KP(range(4),TURN)(z),4).tolist(),'head':np.round(KP(range(4),OUT)(z),3).tolist(),'uv':base64.b64encode(np.round(out*8).astype('<i2').tobytes()).decode()},open(sys.argv[1],'w'))
for n,a in [*enumerate(img),*layer.items()]:
    a=a.copy();a[...,:3]=np.where(a[...,3:]>0,a[...,:3]*255/np.maximum(a[...,3:],1e-6),b5[...,:3] if n=='front' else 0);cv2.imwrite(sys.argv[1]+f'-{n}.png',np.clip(np.round(a),0,255).astype(np.uint8))
if len(sys.argv)>3:   # 확대 확인: 구간:단계,…
    def big(j):
        i,s=map(int,j.split(':'));f=stack(i,s,ss(*WIN[i],s/STEP));cv2.imwrite(sys.argv[2][:-4]+f'-{i}-{s}.png',(f[...,:3]+np.array([138,201,169])*(1-f[...,3:]/255)).astype(np.uint8))
    list(X.map(big,sys.argv[3].split(',')))
f=stack(2,STEP,1);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1e-6),0);cv2.imwrite(sys.argv[1]+'-pose5.png',np.clip(np.round(f),0,255).astype(np.uint8))
for i in range(3):
    f=stack(min(i,2),0 if i<3 else STEP,0 if i<3 else 1);b=full[i];d=np.abs(f-b).max(-1);y,x=np.mgrid[0:H,0:W];d[(x<480)&(y<520)]=0;cv2.imwrite(sys.argv[2][:-4]+f'-d{i}.png',np.hstack([np.clip(f[...,:3]+np.array([138,201,169])*(1-f[...,3:]/255),0,255),np.repeat(np.clip(d*4,0,255)[...,None],3,2)]).astype(np.uint8));print('자세',i,'원화와 8 넘게 다른 화소',int((d>8).sum()),'가장 많이 다른 곳',np.unravel_index(d.argmax(),d.shape)[::-1],round(float(d.max())))

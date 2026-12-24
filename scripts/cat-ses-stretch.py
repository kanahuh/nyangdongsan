# -*- coding: utf-8 -*-
# 쎄쎄 기지개(28) 오른쪽의 변형 자료: PYTHONPATH=… python3 scripts/cat-ses-stretch.py 꼬리.png 출력.json 미리보기.png (opencv, numpy, scipy 필요)
# 확정 서기 → 확정 가슴 낮춘 원화 → 확정 다 뻗은 원화에서 같은 부위를 짝짓고 전신을 한 장으로 이은 채 옮긴다. 뒷발 바닥은 고정하고, 나가는 거리는 곤지 표(docs/04_prd.md #stretch-track)를 따른다
import cv2,numpy as np,sys,json,base64
from scipy.interpolate import RBFInterpolator,CubicSpline
from concurrent.futures import ThreadPoolExecutor
O='output/네아이-쎄쎄-';K=.93;W,H=1764,1360;OX,OY=174,310;SH=OX-90;U=793.;STEP=12;G=28   # 캔버스 = (서기px-(172,430))*.93+(174,310). 아래 좌표는 (90,310)에서 읽어 SH만큼 옮긴다, U는 뒷발~등 높이
rd=lambda f:cv2.imdecode(np.fromfile(f,np.uint8),-1).astype(np.float32)
def place(a,k,x,y):
    a=a.copy();a[...,:3]*=a[...,3:]/255
    if k!=1:a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    return np.clip(cv2.warpAffine(a,np.float32([[1,0,x],[0,1,y]]),(W,H),flags=cv2.INTER_CUBIC),0,255)
img=[place(rd(O+'오른쪽45원화.png'),K,-172*K+OX,-430*K+OY),place(rd(O+'오른쪽45낮춤-원화.png'),K,-112*K+OX,-342*K+OY),place(rd(O+'기지개-오른쪽-원화.png'),1,OX,OY)]
tl=place(rd(sys.argv[1]),1,0,0);img[2]=tl+img[2]*(1-tl[...,3:]/255)   # 다 뻗은 원화에는 꼬리가 없어 확정 서기의 꼬리를 잇는다
# 부위: 서기, 낮춘 원화, 다 뻗은 원화 (캔버스 px)
P={
'h_earN':[(668,134),0,(868,790)],'h_earNout':[(612,270),0,(827,890)],'h_notch':[(785,265),0,(1003,898)],'h_earFin':[(835,262),0,(1043,890)],'h_earF':[(940,153),0,(1145,768)],'h_earFout':[(940,310),0,(1168,915)],
'h_eyeNo':[(788,392),0,(1027,1028)],'h_eyeN':[(826,393),0,(1072,1010)],'h_eyeNi':[(866,420),0,(1118,1022)],'h_eyeF':[(947,390),0,(1199,1000)],'h_nose':[(929,445),0,(1172,1033)],'h_mouth':[(930,478),0,(1178,1065)],'h_mouthL':[(875,487),0,(1122,1079)],'h_mouthR':[(955,482),0,(1203,1071)],
'h_chin':[(880,541),0,(1140,1169)],'h_chinR':[(955,512),0,(1212,1118)],'h_cheekR':[(982,420),0,(1238,1042)],'h_cheekL':[(690,440),0,(935,1050)],'h_jawL':[(735,505),0,(985,1115)],
'neck':[(628,498),(612,648),(826,884)],'back1':[(255,497),(255,500),(345,572)],'back2':[(325,484),(325,502),(462,551)],'back3':[(420,481),(420,545),(610,604)],'back4':[(520,490),(520,608),(742,765)],
'rumpup':[(162,592),(162,592),(247,707)],'rump':[(127,720),(127,720),(227,810)],'th_b':[(150,860),(150,860),(208,900)],'th_b2':[(167,940),(167,940),(168,985)],'hock_b':[(131,1070),(131,1070),(129,1075)],
'groin':[(368,868),(355,888),(395,945)],'th_f':[(300,980),(300,980),(305,1020)],'th_f2':[(240,1060),(240,1060),(243,1075)],'th_c':[(235,740),(235,740),(320,790)],'th_c2':[(230,880),(230,880),(255,930)],
'fn_ankle':[(228,1130)]*2+[(230,1135)],'fn_heel':[(148,1180)]*2+[(149,1180)],'fn_sole':[(205,1273)]*2+[(208,1275)],'fn_R':[(282,1240)]*2+[(286,1244)],
'hf_top':[(478,897),(462,932),(462,985)],'hf_f':[(400,1045),(400,1045),(396,1050)],'hf_b':[(291,1050),(291,1050),(292,1055)],'ff_b':[(325,1175)]*2+[(325,1175)],'ff_f':[(402,1150)]*2+[(402,1150)],'ff_sole':[(395,1241)]*2+[(397,1243)],'ff_R':[(460,1212)]*2+[(467,1214)],
'belly':[(500,898),(530,965),(620,1122)],'bellyarm':[(568,905),(625,995),(800,1205)],'bw1':[(410,838),(400,865),(480,965)],'bw2':[(550,872),(585,950),(735,1130)],
'side1':[(350,660),(350,680),(465,740)],'side2':[(480,680),(480,755),(620,870)],'side3':[(600,680),(595,810),(745,990)],'sh_top':[(650,560),(660,740),(870,1050)],
'sh_f':[(772,690),(752,860),(965,1105)],'sh_c':[(660,720),(655,870),(835,1090)],'an_f':[(725,925),(792,975),(1060,1150)],'an_b':[(575,980),(675,1035),(900,1235)],
'an_f2':[(698,1060),(885,1085),(1150,1180)],'an_b2':[(587,1080),(770,1125),(1030,1268)],'an_c':[(645,1060),(830,1100),(1085,1220)],'pn_f':[(705,1212),(945,1190),(1240,1205)],'pn_b':[(607,1215),(868,1222),(1165,1287)],'pn_sole':[(680,1300),(960,1280),(1280,1298)],'pn_tip':[(753,1265),(1042,1243),(1367,1255)],
'af_t':[(918,690),(880,820),(1222,1104)],'af_f':[(868,930),(985,1000),(1330,1138)],'af_b':[(745,1050),(900,1085),(1230,1195)],'pf_f':[(860,1190),(1110,1165),(1420,1163)],'pf_b':[(770,1200),(1050,1205),(1370,1240)],'pf_sole':[(840,1277),(1130,1255),(1470,1260)],'pf_tip':[(912,1245),(1217,1215),(1560,1218)],
}
N=list(P);I={k:i for i,k in enumerate(N)};A=[np.array([(p[0][0],p[0][1]+249.2) if q==1 and p[1]==0 else p[q] for p in P.values()],float)+[SH,0] for q in range(3)]
# 윤곽에 놓인 점은 그림의 실제 털 가장자리에 맞추고, 팔 아래쪽은 가운데 점을 더한다
def snap(q,p,lim=20):
    c=np.vstack(cv2.findContours((img[q][...,3]>128).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0])[:,0].astype(float);d=np.hypot(*(c-p).T);m=d.argmin();return c[m] if d[m]<lim else p
for n in ('back2','back3','back4','rump','th_b','th_b2','hock_b','belly','bellyarm','an_b','an_b2','pn_b','pn_sole','pn_tip','pf_f','pf_tip','pf_sole'):
    for q in range(3):A[q][I[n]]=snap(q,A[q][I[n]])
for a,b,n in (('bellyarm','an_b','eb0'),('an_b','an_b2','eb1'),('an_b2','pn_b','eb2'),('af_f','pf_f','ef1')):
    for q in range(3):A[q]=np.vstack([A[q],snap(q,(A[q][I[a]]+A[q][I[b]])/2,30)])
    I[n]=len(N);N.append(n)
# 0.72초의 자세: 낮춘 원화의 온몸이 곤지 표만큼 앞으로 나간다. 값은 (앞으로, 아래로)를 U로 나눈 것
GO={'rumpup':(.1,.04),'rump':(.125,.03),'th_b':(.09,.0),'th_b2':(.035,0),'hock_b':(0,0),'back1':(.115,.035),'back2':(.165,.03),'back3':(.2,.02),'back4':(.235,.01),'neck':(.27,0),'groin':(.075,0),'th_f':(.05,-.02),'th_f2':(.012,0),'th_c':(.115,.02),'th_c2':(.065,0),'hf_top':(.075,0),'hf_f':(.008,0),
'belly':(.16,0),'bellyarm':(.225,0),'bw1':(.11,0),'bw2':(.2,0),'side1':(.15,.02),'side2':(.19,.01),'side3':(.225,0),'sh_top':(.265,0),'sh_f':(.26,0),'sh_c':(.25,0),'an_f':(.245,0),'an_b':(.24,0),'af_t':(.265,0),'af_f':(.25,0)}
def go(k):
    if k[:2]=='h_':return (.28,0)
    if k in GO:return GO[k]
    return (.235,0) if k[:2] in('an','pn','af','pf','eb','ef') else (0,0)
tgt=[A[0].copy(),A[1]+np.array([go(k) for k in N])*U,A[2].copy()]
ROOT=np.array([(305-172)*K+OX,(682-430)*K+OY]);R2=np.array([(351-172)*K+OX,(880-430)*K+OY])   # 꼬리 밑동(cat-ses-stretch-guide.cjs의 PT)
rot=lambda q,a,c,d:(np.asarray(q)-c)@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+d
T0=np.array([[(102,512),(218,455)],[(62,440),(178,390)],[(32,350),(158,325)],[(33,260),(160,265)],[(68,170),(182,215)],[(125,95),(215,170)],[(205,55),(250,160)],[(280,46),(300,160)],[(338,75),(330,150)]],float)+[SH,0]
TS=[T0,T0,rot(T0,np.radians(-30),ROOT,R2)];ROOTS=[ROOT,ROOT+np.array([.075,.05])*U,R2];ANG=[0,-13,-30]
def tail(z):   # 꼬리는 모양 그대로 밑동에서 기울고, 중간부터 끝이 조금 늦게 따라온다
    i=min(1,int(z));k=z-i;r=ROOTS[i]+(ROOTS[i+1]-ROOTS[i])*k;a=ANG[i]+(ANG[i+1]-ANG[i])*k;return rot(T0,np.radians(a),ROOT,r).reshape(-1,2)
gx=np.append(np.arange(0,W,G),W);gy=np.append(np.arange(0,H,G),H);grid=np.array([(x,y) for y in gy for x in gx],float)
edge=np.array([(x,y) for x in(-300,840,1980) for y in(-300,680,1660) if (x,y)!=(840,680)],float)
def pose(z):
    i=min(1,int(z));k=z-i;b=tgt[i]+(tgt[i+1]-tgt[i])*k
    if i==0:
        for n in N:
            if n[:2] in('pn','pf'):b[I[n]]+=(0,-16*np.sin(np.pi*k))
    return b
HD=[i for i,n in enumerate(N) if n[:2]=='h_'];BD=[i for i in range(len(N)) if i not in HD]
def field(z,j,part='all'):   # part: all 전신, body 머리를 뺀 몸과 꼬리, head 머리만
    p=pose(z);q=A[j];far=[edge] if part!='head' else []
    if part=='head':return RBFInterpolator(p[HD],q[HD],kernel='thin_plate_spline',smoothing=2)(grid)
    ix=BD if part=='body' else range(len(N));return RBFInterpolator(np.vstack([p[ix],tail(z)]+far),np.vstack([q[ix],TS[j].reshape(-1,2)]+far),kernel='thin_plate_spline',smoothing=2)(grid)
# 쌍: 0 서기→낮춤 전신, 1 낮춤→다 뻗음 몸, 2 낮춤→다 뻗음 머리
KIND=['all','body','head'];job=[(i,s,w) for i in range(3) for s in range(STEP+1) for w in(0,1)]
with ThreadPoolExecutor(6) as ex:R=list(ex.map(lambda q:field(min(q[0],1)+q[1]/STEP,min(q[0],1)+q[2],KIND[q[0]]),job))
out=[[[None,None] for _ in range(STEP+1)] for _ in range(3)]
for q,r in zip(job,R):out[q[0]][q[1]][q[2]]=r
XX,YY=np.meshgrid(np.interp(np.arange(W),gx,np.arange(len(gx))),np.interp(np.arange(H),gy,np.arange(len(gy))));XX=XX.astype(np.float32);YY=YY.astype(np.float32)
def warp(im,f):m=cv2.remap(f.reshape(len(gy),len(gx),2).astype(np.float32),XX,YY,cv2.INTER_LINEAR);return cv2.remap(im,m[...,0],m[...,1],cv2.INTER_LINEAR)
def area(P,g,raw=False):   # 다각형 자리. g는 가장자리 번짐
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round((np.array(P,float)+[0 if raw else SH,0])*16).astype(np.int32)],255,cv2.LINE_AA,4);return cv2.GaussianBlur(m,(0,0),g).astype(np.float32)[...,None]/255
over=lambda a,b:a+b*(1-a[...,3:]/255)
# 머리 자리: 낮춘 원화의 볼과 목은 털이 이어져 넓게, 턱은 좁게 번진다
ML=[(560,350),(1060,350),(1060,800),(960,775),(905,787),(872,790),(845,788),(815,782),(785,774),(755,765),(725,756),(690,745),(655,730),(630,700),(616,665),(611,640),(560,560)]
soft=np.clip((W-0-np.arange(W)*1.)/1,0,1)[None,:,None];x0=np.arange(W)[None,:,None]-SH;mix=np.clip((x0-700)/90,0,1);mL=area(ML,7)*(1-mix)+area(ML,1.3)*mix
lo,fu=img[1],img[2];hard=(area(ML,1)[...,0]>.02).astype(np.uint8)
neck=area([(600,646),(660,674),(760,722),(880,794),(872,800),(700,790),(600,700)],1.5)[...,0]   # 머리 뒤에 가려진 목덜미의 자리
_,lab=cv2.distanceTransformWithLabels(cv2.dilate(hard,np.ones((9,9),np.uint8)),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);big=cv2.dilate(hard,np.ones((9,9),np.uint8))>0;okp=(lo[...,3]>250)&~big;_,lab=cv2.distanceTransformWithLabels((~okp).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(okp);px=np.zeros((lab.max()+1,2),np.float32);px[lab[ys,xs]]=np.c_[xs,ys]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);b=px[lab];r=2*b-np.dstack([xx,yy]);mir=cv2.remap(lo,r[...,0],r[...,1],cv2.INTER_LINEAR);bad=mir[...,3]<250;near=lo[b[...,1].astype(int),b[...,0].astype(int)];mir[bad]=near[bad];mir=mir*neck[...,None]
loB=mir*mL+lo*(1-mL)*1.;loH=lo*mL;loB=np.where(mL>0,np.clip(loB,0,255),lo)
# 다 뻗은 원화: 볼 앞의 가까운 팔(front)과 머리를 나눈다
AR=[(700,900),(845,1030),(865,1057),(885,1072),(905,1083),(930,1095),(955,1107),(985,1119),(1010,1131),(1050,1147),(1100,1165),(1125,1172)]
MF=[(790,740),(1290,740),(1290,1085),(1222,1098),(1205,1127),(1180,1150),(1150,1165),(1125,1172)]+AR[:0:-1]+[(842,1000),(828,930)]
mF=area(MF,1.2);front=fu*area(AR+[(1150,1178),(1180,1188),(1220,1196),(1270,1202),(1270,1250),(900,1190),(760,1100)],1.2)
fuH=fu*mF+warp(loH,out[2][STEP][0])*(1-mF)*area(AR+[(1240,1090),(1240,1250),(800,1250)],1.2)
# 팔에 가려진 턱 아래는 둥글게 채운다(다 뻗은 순간에는 팔 뒤에 있다)
yes=(mF[...,0]>.98)&(fu[...,3]>250);_,lb=cv2.distanceTransformWithLabels((~yes).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(yes);q=np.zeros(lb.max()+1,int);q[lb[ys,xs]]=ys*W+xs
chin=area([(900,1060),(925,1100),(960,1124),(1000,1145),(1040,1161),(1080,1171),(1122,1173),(1122,1120),(1000,1080)],1.2);fuH=over(fuH,cv2.GaussianBlur(fu.reshape(-1,4)[q[lb]],(0,0),2)*chin)
un=warp(loB,out[1][STEP][0])*area([(815,884),(850,925),(900,985),(1000,1040),(1230,1090),(1300,1300),(800,1300)],2)   # 머리에 가려진 자리: 낮춘 원화의 가슴, 그래도 빈 곳은 가까운 털
yes=((un[...,3]>250)|((fu[...,3]>250)&(mF[...,0]<.02))).astype(np.uint8);_,lb=cv2.distanceTransformWithLabels(1-yes,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(yes);q=np.zeros(lb.max()+1,int);q[lb[ys,xs]]=ys*W+xs;src=np.where(un[...,3:]>250,un,fu).reshape(-1,4)[q[lb]]
src=cv2.GaussianBlur(src,(0,0),3);un=over(un,src*area([(990,1080),(1215,1100),(1215,1200),(1100,1200),(990,1130)],3));fuB=fu*(1-mF)+un*mF
# 고개를 다 넣기 전에는 턱과 팔이 떨어져 있다. 원화에서 머리와 팔이 닿는 그늘·수염 토막을 뺀 깨끗한 머리와 팔을 쓰고, 닿을 때 원화(headz, frontz, bodyz)로 돌아온다
headz,frontz,bodyz=fuH,front,fu
ARM=[(890,985),(915,1015),(932,1041),(950,1063),(980,1085),(1000,1098),(1020,1106),(1040,1117),(1065,1130),(1095,1142),(1120,1151),(1160,1165),(1200,1176),(1240,1186),(1270,1194),(1300,1200),(1330,1206)]   # 그늘 아래 깨끗한 팔 털이 시작하는 선
below=area(ARM+[(1330,1260),(900,1260),(800,1100)],.6,raw=True)[...,0]>.5
_,lb=cv2.distanceTransformWithLabels((~below).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(below);px=np.zeros((lb.max()+1,2),np.float32);px[lb[ys,xs]]=np.c_[xs,ys];q2=2*px[lb]-np.dstack([xx,yy]);fur2=cv2.remap(fu,q2[...,0],q2[...,1],cv2.INTER_LINEAR)
band=area(ARM[1:-1]+[(1300,1190),(1262,1181),(1230,1170),(1200,1163),(1160,1150),(1120,1135),(1095,1124),(1065,1110),(1040,1099),(1020,1090),(1000,1081),(980,1069),(950,1047),(932,1022),(918,1000)],.9,raw=True)
clean=lambda z:z*(1-band*frontz[...,3:]/255)+fur2*band*frontz[...,3:]/255
front=clean(frontz)
# 턱 뒤의 가슴: 먼 앞다리 가장자리의 색에서 흰 가슴 털로 부드럽게 이어 준다
hole=area([(1040,1060),(1120,1040),(1220,1062),(1290,1084),(1306,1100),(1302,1115),(1292,1132),(1277,1149),(1255,1163),(1225,1173),(1200,1168),(1160,1157),(1120,1143),(1095,1133),(1065,1119),(1040,1107)],1.6,raw=True)*np.clip((np.arange(W)[None,:,None]-1050)/75,0,1)
arm=(area([(1314,1100),(1309,1118),(1300,1137),(1285,1155),(1263,1170),(1238,1181),(1330,1200),(1450,1200),(1450,1105)],.6,raw=True)[...,0]>.5)&(fu[...,3]>250)
dist,lb=cv2.distanceTransformWithLabels((~arm).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(arm);q=np.zeros(lb.max()+1,int);q[lb[ys,xs]]=ys*W+xs;_o=np.zeros(lb.max()+1,int);_o[lb[ys,xs]]=np.arange(1,len(xs)+1);lb0=_o[lb]
soft2=cv2.GaussianBlur(np.where(arm[...,None],fu,0),(0,0),9)/np.maximum(cv2.GaussianBlur(arm.astype(np.float32),(0,0),9),1e-3)[...,None];near2=cv2.GaussianBlur(soft2.reshape(-1,4)[q[lb]],(0,0),6)
tex=lo[860:916,869:925]   # 낮춘 원화의 흰 가슴 털 한 조각
tex=tex-cv2.GaussianBlur(tex,(0,0),6);tex=np.tile(np.vstack([np.hstack([tex,tex[:,::-1]]),np.hstack([tex[::-1],tex[::-1,::-1]])]),(W//112+1,W//112+1,1))[:H,:W];tex=cv2.remap(tex.astype(np.float32),((xx+9*np.sin(yy/17+xx/41)+.35*yy)%(W-2)).astype(np.float32),((yy+8*np.sin(xx/23-yy/37)+.2*xx)%(H-2)).astype(np.float32),cv2.INTER_LINEAR)   # 같은 털 무늬가 되풀이돼 보이지 않게 흩는다
# 먼 앞다리는 줄무늬째 어깨 쪽으로 이어지고, 흰 가슴은 두 앞다리 사이에 V자로만 보인다
ind=cv2.distanceTransform((hole[...,0]<.5).astype(np.uint8),cv2.DIST_L2,5)
_x=np.arange(W);_al=np.maximum(fuB[...,3],hole[...,0]*255);_t=np.array([(np.nonzero(_al[900:,i]>200)[0][:1]+901).sum() if (_al[900:,i]>200).any() else H for i in range(W)],float);_t=cv2.GaussianBlur(_t.astype(np.float32)[None],(0,0),3)[0]   # 먼 앞다리의 윗선
_b=np.interp(_x,*np.array(sorted(ARM)+[(ARM[-1][0]+50,ARM[-1][1]+7),(ARM[-1][0]+100,ARM[-1][1]+16)],float).T)   # 가까운 앞다리의 윗선
def slide(D):   # 그늘이 없는 아래쪽 털을 다리 방향으로 D만큼 밀어 올린다. 위아래 자리는 다리 굵기에 맞춘다
    v=(yy-_t[None])/np.maximum(_b-_t,20)[None];x2=np.clip(xx+D,0,W-1);T=np.interp(x2[0],_x,_t);B=np.interp(x2[0],_x,_b);return cv2.remap(fu,x2.astype(np.float32),(T+np.clip(np.where(v>.82,1.64-v,np.abs(v-.04)+.04),.04,.82)*(B-T)).astype(np.float32),cv2.INTER_CUBIC)
_z=arm&(ind>14)&(ind<44);_g=lambda z:cv2.GaussianBlur(z,(0,0),3)[_z][:,:3];_f=_g(fu)
_D=min(range(76,150,2),key=lambda D:np.abs((lambda z:z-z.mean(0))(_g(slide(D)))-(_f-_f.mean(0))).mean());print('다리 털 이동',_D)   # 줄무늬가 이어지는 자리
limb=slide(_D);limb=np.clip(limb+np.r_[(_f.mean(0)-_g(limb).mean(0))*.5,0],0,255).astype(np.float32)
INNER=[(1222,1192),(1216,1162),(1202,1112),(1186,1062),(1180,1030)]   # 먼 앞다리의 안쪽 선
side=area(INNER+[(1700,1030),(1700,1190)],6,raw=True)
_s=(side[...,0]<.5).astype(np.uint8);din=cv2.distanceTransform(_s,cv2.DIST_L2,5);dar=cv2.distanceTransform(1-below.astype(np.uint8),cv2.DIST_L2,5)
white=np.array([208,215,231,255],np.float32)*(1-.2*np.exp(-din/16)-.12*np.exp(-dar/12))[...,None]+tex*[.7,.7,.7,0]
dout=cv2.distanceTransform(1-_s,cv2.DIST_L2,5);limb=limb*(1-.1*np.exp(-dout/10))[...,None]
chest=limb*side+white*(1-side);chest=np.clip(chest,0,255);chest[...,3]=255
fuB=fuB*np.where((xx>1225)&(xx<1420)&(yy<_t[None]-4),0,1)[...,None].astype(np.float32);_r=((xx>1185)&~below&(fuB[...,3]>0)&(xx<1420)).astype(np.float32);_w=np.where(_r>0,1-np.clip((ind-8)/30,0,1)**2*(3-2*np.clip((ind-8)/30,0,1)),0).astype(np.float32)[...,None];_w=_w*_r[...,None];fuB=clean(np.concatenate([fuB[...,:3]*(1-_w)+limb[...,:3]*fuB[...,3:]/255*_w,fuB[...,3:]],2));_a=fuB[...,3:];fuB=chest*hole+fuB*(1-hole)
if '--층만' in sys.argv:cv2.imwrite(sys.argv[-1],np.clip(over(front,fuB),0,255).astype(np.uint8));sys.exit()
jaw=area([(870,700),(1480,700),(1480,1084),(1312,1084),(1306,1096),(1298,1108),(1289,1120),(1277,1134),(1260,1146),(1240,1155),(1218,1162),(1196,1164),(1170,1159),(1140,1151),(1110,1141),(1090,1132),(1065,1119),(1040,1107),(1020,1096),(1000,1085),(975,1070),(950,1053),(930,1028),(870,960)],1.4,raw=True);fuH=headz*jaw
lay=[(img[0],lo),(loB,fuB),(loH,fuH)]
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
WIN=[(.35,.62),(.46,.6),(.3,.55)]
# 두 그림이 겹치는 동안 무늬와 윤곽이 어긋나지 않게 남은 차이를 서로 나눠 다가간다
def flow(a,b):
    q=lambda z:cv2.cvtColor(cv2.resize(np.clip(z[...,:3]+np.array([120,200,90])*(1-z[...,3:]/255),0,255).astype(np.uint8),(W//2,H//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(1);d.setVariationalRefinementAlpha(40);return np.clip(cv2.GaussianBlur(d.calc(q(a),q(b),None),(0,0),9)*2,-60,60)
samp=lambda f,p:cv2.remap(f,(p[:,0]/2).astype(np.float32).reshape(-1,1),(p[:,1]/2).astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,2)
def grow(f,d):
    m=f.reshape(len(gy),len(gx),2).astype(np.float32);p=grid+d;return cv2.remap(m,np.interp(p[:,0],gx,np.arange(len(gx))).astype(np.float32).reshape(-1,1),np.interp(p[:,1],gy,np.arange(len(gy))).astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR).reshape(-1,2)
def fit(q):
    i,s=q;k=s/STEP;b=ss(*WIN[i],k)
    if s in(0,STEP):return
    a,c=out[i][s];d=np.zeros_like(grid);X=warp(lay[i][0],a)
    for _ in range(3):d=d+samp(flow(X,warp(lay[i][1],grow(c,d))),grid)
    d=cv2.GaussianBlur(d.reshape(len(gy),len(gx),2).astype(np.float32),(0,0),.7).reshape(-1,2).astype(float)
    hold=np.clip((1275-grid[:,1])/60,0,1)[:,None]**.5 if i==0 else 1;d=d*hold;out[i][s]=[grow(a,-b*d),grow(c,(1-b)*d)]
cv2.setNumThreads(1)
if '--거칠게' not in sys.argv:
    with ThreadPoolExecutor(6) as ex:list(ex.map(fit,[(i,s) for i in range(3) for s in range(1,STEP)]))
def part(i,k,only=None):
    s=min(STEP-1,int(k*STEP));m=k*STEP-s;b=ss(*WIN[i],k);f=np.zeros((H,W,4),np.float32);uv=lambda w:out[i][s][w]*(1-m)+out[i][s+1][w]*m
    if only is not None:return warp(only,uv(1))*b
    for w,a in((0,1-b),(1,b)):
        if a:f=f+a*warp(lay[i][w],uv(w))
    return f
def shot(z):
    if z<=1:return part(0,z)
    k=z-1;return over(part(1,k,front),over(part(2,k),part(1,k)))
if __name__=='__main__':
    zs=[0,.2,.35,.45,.55,.7,.85,1,1.2,1.35,1.45,1.55,1.7,1.85,2,2];r=[]
    for z in zs:f=shot(z);r.append(cv2.resize(f[...,:3]+np.array([214,233,223])*(1-f[...,3:]/255),(630,510),interpolation=cv2.INTER_AREA))
    cv2.imwrite(sys.argv[3],np.vstack([np.hstack(r[i:i+4]) for i in range(0,16,4)]).astype(np.uint8))
    from scipy.interpolate import PchipInterpolator
    ez=lambda x:x**3*(x*(x*6-15)+10);tm=PchipInterpolator([0,.45,.6,.72,.8,.9,1.,1.15,1.4,1.7,1.8],[0,0,.27,1,1.25,1.52,1.76,1.93,1.985,2,2]);TM=[float(tm(x)) if x<=1.8 else float(2*(1-ez((x-1.8)/.6))) for x in np.arange(0,2.4001,.02)]
    TR={k:[[round(float(v),3) for v in (pose(TM[round(x*50)])[I[n]]-A[0][I[n]])/U] for x in(.6,.72,.8,.9,1.14,1.7)] for k,n in(('엉덩이 뒤','rump'),('허벅지 앞','th_f'),('등 가운데','back3'),('목','neck'),('코','h_nose'),('가까운 앞발','pn_sole'),('뒷발 바닥','fn_sole'))}
    for k,v in TR.items():print(k,v)
    json.dump({'W':W,'H':H,'gx':gx.tolist(),'gy':gy.tolist(),'nx':len(gx),'ny':len(gy),'win':WIN,'step':STEP,'track':TR,'z':[round(v,4) for v in TM],'uv':base64.b64encode(np.round(np.clip(np.array(out),-3000,4000)*8).astype('<i2').tobytes()).decode()},open(sys.argv[2],'w'))
    # 서기와 낮춘 원화의 감은 눈: 확정한 웃는 눈을 머리 부위 좌표로 옮긴다
    f=RBFInterpolator(A[1][HD],A[2][HD],kernel='thin_plate_spline',smoothing=2)(grid);smile=warp(fu,f)
    # 먼 눈은 뜬 눈의 두 눈꼬리에 맞춰 따로 놓는다(코에 닿지 않게)
    far=cv2.remap(fu,((xx-1012)/.8+1257).astype(np.float32),((yy-651)/.9+1012).astype(np.float32),cv2.INTER_CUBIC);smile=np.where(xx[...,None]>990,far,smile)
    for n,z in(('st',img[0]),('lo',lo),('lob',loB),('fub',fuB),('loh',loH),('fuh',fuH),('fr',front),('fuz',headz),('frz',frontz),('fbz',bodyz),('smile',smile)):
        if n in('st','lo','lob','fub'):   # 윤곽까지의 거리: 바뀌는 순간 비쳐 보이지 않고 윤곽이 이어서 옮겨 가게 한다
            m=(z[...,3]>128).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5);cv2.imwrite(sys.argv[2]+f'-{n}-d.png',cv2.resize(np.clip(128+d*2,0,255),(W//2,H//2),interpolation=cv2.INTER_AREA).astype(np.uint8))
        z=np.clip(z,0,255).copy();z[...,:3]=np.where(z[...,3:]>0,z[...,:3]*255/np.maximum(z[...,3:],1e-6),0);cv2.imwrite(sys.argv[2]+f'-{n}.png',np.clip(np.round(z),0,255).astype(np.uint8))

# -*- coding: utf-8 -*-
# 쎄쎄 기지개(28) 왼쪽의 변형 자료: PYTHONPATH=… python3 scripts/cat-ses-stretch-left.py 출력.json 미리보기.png (opencv, numpy, scipy 필요)
# 왼쪽 확정 원화 세 장을 가로로 뒤집어 오른쪽을 보는 좌표에서 계산하고, 화면(cat-ses-stretch-left.cjs)에서 다시 뒤집는다. 왼쪽 원화의 무늬를 그대로 쓴다. 자리 가림은 오른쪽(cat-ses-stretch.py)의 다각형을 부위 점으로 옮겨 쓴다
# 확정 서기 → 확정 가슴 낮춘 원화 → 확정 다 뻗은 원화에서 같은 부위를 짝짓고 전신을 한 장으로 이은 채 옮긴다. 뒷발 바닥은 고정하고, 나가는 거리는 곤지 표(docs/04_prd.md #stretch-track)를 따른다
import cv2,numpy as np,sys,json,base64
from scipy.interpolate import RBFInterpolator,CubicSpline
from concurrent.futures import ThreadPoolExecutor
O='output/네아이-쎄쎄-';W,H=1764,1360;OX,OY=174,310;SH=OX-90;U=793.;STEP=12;G=28   # U는 뒷발~등 높이
MM=[[0.903, -17.8075, -54.313], [0.903, 36.3725, 21.539], [0.9592, 171.9716, 343.6484]]   # 원화마다 [배율, 가로, 세로]: 가까운 뒷발을 같은 자리에 둔다
rd=lambda f:cv2.flip(cv2.imdecode(np.fromfile(f,np.uint8),-1),1).astype(np.float32)
def place(a,M):
    a=a.copy();a[...,:3]*=a[...,3:]/255;return np.clip(cv2.warpAffine(a,np.float32(M),(W,H),flags=cv2.INTER_CUBIC),0,255)
raw=[rd(O+f) for f in('왼쪽45원화.png','왼쪽45낮춤-원화.png','기지개-왼쪽-원화.png')];img=[place(a,[[k,0,x],[0,k,y]]) for a,(k,x,y) in zip(raw,MM)]
# 부위: 서기, 낮춘 원화, 다 뻗은 원화 (캔버스 px). R은 오른쪽 확정 화면의 같은 부위
P={'h_earN':[[724,123],[724,391],[922,782]],'h_earNout':[[657,260],[663,523],[876,882]],'h_notch':[[829,248],[829,518],[1045,893]],'h_earFin':[[876,246],[876,517],[1080,886]],'h_earF':[[977,148],[978,416],[1189,764]],'h_earFout':[[978,298],[978,568],[1213,913]],'h_eyeNo':[[826,378],[827,649],[1062,1023]],'h_eyeN':[[865,379],[865,650],[1109,1006]],'h_eyeNi':[[903,408],[903,679],[1156,1018]],'h_eyeF':[[982,378],[982,649],[1243,997]],'h_nose':[[964,435],[964,706],[1213,1030]],'h_mouth':[[965,469],[965,739],[1220,1062]],'h_mouthL':[[908,477],[910,748],[1163,1076]],'h_mouthR':[[990,473],[990,743],[1248,1068]],'h_chin':[[914,531],[919,801],[1207,1165]],'h_chinR':[[991,503],[991,773],[1265,1116]],'h_cheekR':[[1017,410],[1017,680],[1291,1039]],'h_cheekL':[[720,421],[724,692],[978,1047]],'h_jawL':[[759,492],[756,766],[1046,1117]],'neck':[[646,476],[655,642],[876,876]],'back1':[[292,470],[317,459],[405,576]],'back2':[[341,447],[399,454],[506,553]],'back3':[[422,439],[503,505],[658,603]],'back4':[[517,451],[584,573],[789,751]],'rumpup':[[205,565],[205,564],[307,712]],'rump':[[161,710],[161,710],[288,815]],'th_b':[[185,864],[185,864],[277,907]],'th_b2':[[215,947],[215,947],[239,985]],'hock_b':[[200,1067],[200,1067],[198,1074]],'groin':[[420,867],[411,896],[482,971]],'th_f':[[380,977],[378,979],[398,1031]],'th_f2':[[322,1058],[322,1058],[323,1076]],'th_c':[[250,733],[250,733],[374,801]],'th_c2':[[270,888],[270,888],[330,937]],'fn_ankle':[[309,1125],[309,1125],[307,1133]],'fn_heel':[[223,1175],[223,1175],[223,1171]],'fn_sole':[[283,1272],[283,1272],[292,1275]],'fn_R':[[370,1237],[370,1237],[371,1244]],'hf_top':[[547,896],[529,948],[530,1004]],'hf_f':[[501,1034],[500,1035],[478,1054]],'hf_b':[[387,1041],[386,1041],[377,1061]],'ff_b':[[421,1169],[421,1169],[405,1171]],'ff_f':[[500,1141],[500,1142],[482,1148]],'ff_sole':[[489,1236],[489,1236],[482,1242]],'ff_R':[[555,1206],[556,1209],[552,1214]],'belly':[[567,896],[603,977],[680,1123]],'bellyarm':[[635,896],[689,992],[882,1206]],'bw1':[[457,831],[460,876],[543,981]],'bw2':[[612,862],[646,948],[806,1129]],'side1':[[391,636],[391,653],[507,730]],'side2':[[512,650],[533,720],[664,840]],'side3':[[619,665],[637,793],[787,961]],'sh_top':[[671,540],[687,747],[922,1050]],'sh_f':[[785,664],[771,852],[1021,1106]],'sh_c':[[678,698],[694,850],[897,1088]],'an_f':[[789,904],[841,962],[1130,1149]],'an_b':[[647,968],[753,1044],[985,1229]],'an_f2':[[774,1042],[959,1097],[1220,1176]],'an_b2':[[665,1064],[858,1148],[1111,1260]],'an_c':[[722,1044],[913,1123],[1163,1214]],'pn_f':[[778,1201],[1008,1192],[1311,1204]],'pn_b':[[687,1202],[933,1229],[1246,1282]],'pn_sole':[[746,1296],[1016,1284],[1359,1297]],'pn_tip':[[819,1260],[1110,1244],[1438,1256]],'af_t':[[969,673],[923,829],[1274,1102]],'af_f':[[930,894],[1048,1000],[1391,1137]],'af_b':[[813,1021],[971,1092],[1298,1193]],'pf_f':[[921,1179],[1185,1155],[1482,1161]],'pf_b':[[833,1183],[1119,1200],[1440,1241]],'pf_sole':[[902,1271],[1205,1258],[1528,1259]],'pf_tip':[[973,1239],[1299,1216],[1610,1219]]}
R={'h_earN':[[752,134],[752,383],[952,790]],'h_earNout':[[696,270],[696,519],[911,890]],'h_notch':[[869,265],[869,514],[1087,898]],'h_earFin':[[919,262],[919,511],[1127,890]],'h_earF':[[1024,153],[1024,402],[1229,768]],'h_earFout':[[1024,310],[1024,559],[1252,915]],'h_eyeNo':[[872,392],[872,641],[1111,1028]],'h_eyeN':[[910,393],[910,642],[1156,1010]],'h_eyeNi':[[950,420],[950,669],[1202,1022]],'h_eyeF':[[1031,390],[1031,639],[1283,1000]],'h_nose':[[1013,445],[1013,694],[1256,1033]],'h_mouth':[[1014,478],[1014,727],[1262,1065]],'h_mouthL':[[959,487],[959,736],[1206,1079]],'h_mouthR':[[1039,482],[1039,731],[1287,1071]],'h_chin':[[964,541],[964,790],[1224,1169]],'h_chinR':[[1039,512],[1039,761],[1296,1118]],'h_cheekR':[[1066,420],[1066,669],[1322,1042]],'h_cheekL':[[774,440],[774,689],[1019,1050]],'h_jawL':[[819,505],[819,754],[1069,1115]],'neck':[[712,498],[696,648],[910,884]],'back1':[[339,497],[339,500],[429,572]],'back2':[[409,484],[409,502],[546,551]],'back3':[[504,481],[504,545],[694,604]],'back4':[[604,490],[604,608],[826,765]],'rumpup':[[246,592],[246,592],[331,707]],'rump':[[211,720],[211,720],[311,810]],'th_b':[[234,860],[234,860],[292,900]],'th_b2':[[251,940],[251,940],[252,985]],'hock_b':[[215,1070],[215,1070],[213,1075]],'groin':[[452,868],[439,888],[479,945]],'th_f':[[384,980],[384,980],[389,1020]],'th_f2':[[324,1060],[324,1060],[327,1075]],'th_c':[[319,740],[319,740],[404,790]],'th_c2':[[314,880],[314,880],[339,930]],'fn_ankle':[[312,1130],[312,1130],[314,1135]],'fn_heel':[[232,1180],[232,1180],[233,1180]],'fn_sole':[[289,1273],[289,1273],[292,1275]],'fn_R':[[366,1240],[366,1240],[370,1244]],'hf_top':[[562,897],[546,932],[546,985]],'hf_f':[[484,1045],[484,1045],[480,1050]],'hf_b':[[375,1050],[375,1050],[376,1055]],'ff_b':[[409,1175],[409,1175],[409,1175]],'ff_f':[[486,1150],[486,1150],[486,1150]],'ff_sole':[[479,1241],[479,1241],[481,1243]],'ff_R':[[544,1212],[544,1212],[551,1214]],'belly':[[584,898],[614,965],[704,1122]],'bellyarm':[[652,905],[709,995],[884,1205]],'bw1':[[494,838],[484,865],[564,965]],'bw2':[[634,872],[669,950],[819,1130]],'side1':[[434,660],[434,680],[549,740]],'side2':[[564,680],[564,755],[704,870]],'side3':[[684,680],[679,810],[829,990]],'sh_top':[[734,560],[744,740],[954,1050]],'sh_f':[[856,690],[836,860],[1049,1105]],'sh_c':[[744,720],[739,870],[919,1090]],'an_f':[[809,925],[876,975],[1144,1150]],'an_b':[[659,980],[759,1035],[984,1235]],'an_f2':[[782,1060],[969,1085],[1234,1180]],'an_b2':[[671,1080],[854,1125],[1114,1268]],'an_c':[[729,1060],[914,1100],[1169,1220]],'pn_f':[[789,1212],[1029,1190],[1324,1205]],'pn_b':[[691,1215],[952,1222],[1249,1287]],'pn_sole':[[764,1300],[1044,1280],[1364,1298]],'pn_tip':[[837,1265],[1126,1243],[1451,1255]],'af_t':[[1002,690],[964,820],[1306,1104]],'af_f':[[952,930],[1069,1000],[1414,1138]],'af_b':[[829,1050],[984,1085],[1314,1195]],'pf_f':[[944,1190],[1194,1165],[1504,1163]],'pf_b':[[854,1200],[1134,1205],[1454,1240]],'pf_sole':[[924,1277],[1214,1255],[1554,1260]],'pf_tip':[[996,1245],[1301,1215],[1644,1218]]}
N=list(P);I={k:i for i,k in enumerate(N)};A=[np.array([p[q] for p in P.values()],float) for q in range(3)];AR0=[np.array([p[q] for p in R.values()],float) for q in range(3)]
MV=[RBFInterpolator(AR0[q],A[q],kernel='thin_plate_spline',smoothing=8,degree=1) for q in range(3)]   # 오른쪽 좌표 → 왼쪽 좌표
mv=lambda q,p:MV[q](np.array(p,float).reshape(-1,2))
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
TAILMASK=[(0,-10),(450,-10),(450,208),(300,320),(290,432),(273,473),(193,561),(120,560),(0,505)];TAILSHIFT=np.array([-51.,0.]);TAILROOT=(297.7-51,544.4)   # 꼬리는 오른쪽 확정 서기의 자리에서 옮긴 만큼
ROOT=np.array(TAILROOT,float);R2=mv(2,(340.5,728.5))[0]+[30,8]   # 꼬리 밑동
rot=lambda q,a,c,d:(np.asarray(q)-c)@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+d
T0=np.array([[(102,512),(218,455)],[(62,440),(178,390)],[(32,350),(158,325)],[(33,260),(160,265)],[(68,170),(182,215)],[(125,95),(215,170)],[(205,55),(250,160)],[(280,46),(300,160)],[(338,75),(330,150)]],float)+[SH,0]+TAILSHIFT
TS=[T0,T0,rot(T0,np.radians(-30),ROOT,R2)];ROOTS=[ROOT,ROOT+np.array([.075,.05])*U,R2];ANG=[0,-13,-30]
# 다 뻗은 원화에는 꼬리가 없어 확정 서기의 꼬리를 엉덩이 뒤로 끼워 잇는다
_k,_x,_y=MM[0];_m=np.zeros(raw[0].shape[:2],np.uint8);cv2.fillPoly(_m,[np.round((np.array(TAILMASK,float)-[_x,_y])/_k*16).astype(np.int32)],255,cv2.LINE_AA,4);_m=cv2.GaussianBlur(_m,(0,0),3).astype(np.float32)[...,None]/255
_a=np.radians(-30);_c,_s=np.cos(_a)*_k,np.sin(_a)*_k;_r=(ROOT-[_x,_y])/_k;_t=raw[0]*np.concatenate([np.ones_like(_m)]*3+[_m],2);tl=place(_t,[[_c,-_s,R2[0]-_c*_r[0]+_s*_r[1]],[_s,_c,R2[1]-_s*_r[0]-_c*_r[1]]]);img[2]=img[2]+tl*(1-img[2][...,3:]/255)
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
def area(P,g,q=2,raw=False):   # 다각형 자리(오른쪽 좌표를 왼쪽으로 옮긴다). g는 가장자리 번짐, q는 그림 번호, raw는 이미 왼쪽 좌표
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round((np.array(P,float) if raw else mv(q,np.array(P,float)+[SH,0]))*16).astype(np.int32)],255,cv2.LINE_AA,4);return cv2.GaussianBlur(m,(0,0),g).astype(np.float32)[...,None]/255
over=lambda a,b:a+b*(1-a[...,3:]/255)
# 머리 자리: 낮춘 원화의 볼과 목은 털이 이어져 넓게, 턱은 좁게 번진다
ML=[(560,350),(1060,350),(1060,800),(960,775),(905,787),(872,790),(845,788),(815,782),(785,774),(755,765),(725,756),(690,745),(655,730),(630,700),(616,665),(611,640),(560,560)]
soft=np.clip((W-0-np.arange(W)*1.)/1,0,1)[None,:,None];x0=np.arange(W)[None,:,None];mix=np.clip((x0-mv(1,(784,740))[0,0])/90,0,1);mix=np.maximum(mix,np.clip((650-np.arange(H)[:,None,None])/25,0,1));mL=area(ML,7,1)*(1-mix)+area(ML,1.3,1)*mix
lo,fu=img[1],img[2];hard=(area(ML,1,1)[...,0]>.02).astype(np.uint8)
neck=area([(600,646),(660,674),(760,722),(880,794),(872,800),(700,790),(600,700)],1.5,1)[...,0];neck=np.maximum(neck,area([(636,612),(646,613),(705,668),(705,710),(636,665)],1.2,raw=True)[...,0])   # 머리 뒤에 가려진 목덜미의 자리
_,lab=cv2.distanceTransformWithLabels(cv2.dilate(hard,np.ones((9,9),np.uint8)),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);big=cv2.dilate(hard,np.ones((9,9),np.uint8))>0;okp=(lo[...,3]>250)&~big;_,lab=cv2.distanceTransformWithLabels((~okp).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(okp);px=np.zeros((lab.max()+1,2),np.float32);px[lab[ys,xs]]=np.c_[xs,ys]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);b=px[lab];r=2*b-np.dstack([xx,yy]);mir=cv2.remap(lo,r[...,0],r[...,1],cv2.INTER_LINEAR);bad=mir[...,3]<250;near=lo[b[...,1].astype(int),b[...,0].astype(int)];mir[bad]=near[bad];mir=mir*neck[...,None]
loB=mir*mL+lo*(1-mL)*1.;loH=lo*mL;loB=np.where(mL>0,np.clip(loB,0,255),lo)
# 다 뻗은 원화: 볼 앞의 가까운 팔(front)과 머리를 나눈다
AR=[(700,900),(845,1030),(865,1057),(885,1072),(905,1083),(930,1095),(955,1107),(985,1119),(1010,1131),(1050,1147),(1100,1165),(1125,1172)]
MF=[(790,740),(1290,740),(1290,1085),(1222,1098),(1205,1127),(1180,1150),(1150,1165),(1125,1172)]+AR[:0:-1]+[(842,1000),(828,930)]
MFL=mv(2,np.array(MF,float)+[SH,0]);MFL=np.vstack([[(872,700)],MFL[1:-1],[(890,1000),(884,931),(878,869),(872,840)]])   # 귀 바깥선에 바짝 붙여 등 털이 딸려 오지 않게 한다
mF=area(MFL,1.2,raw=True);front=fu*area(AR+[(1150,1178),(1180,1188),(1220,1196),(1270,1202),(1270,1250),(900,1190),(760,1100)],1.2)
fuH=fu*mF+warp(loH,out[2][STEP][0])*(1-mF)*area(AR+[(1240,1090),(1240,1250),(800,1250)],1.2)
# 팔에 가려진 턱 아래는 둥글게 채운다(다 뻗은 순간에는 팔 뒤에 있다)
yes=(mF[...,0]>.98)&(fu[...,3]>250);_,lb=cv2.distanceTransformWithLabels((~yes).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(yes);q=np.zeros(lb.max()+1,int);q[lb[ys,xs]]=ys*W+xs
chin=area([(900,1060),(925,1100),(960,1124),(1000,1145),(1040,1161),(1080,1171),(1122,1173),(1122,1120),(1000,1080)],1.2);fuH=over(fuH,cv2.GaussianBlur(fu.reshape(-1,4)[q[lb]],(0,0),2)*chin)
un=warp(loB,out[1][STEP][0])*area([(815,884),(850,925),(900,985),(1000,1040),(1230,1090),(1300,1300),(800,1300)],2)   # 머리에 가려진 자리: 낮춘 원화의 가슴, 그래도 빈 곳은 가까운 털
yes=((un[...,3]>250)|((fu[...,3]>250)&(mF[...,0]<.02))).astype(np.uint8);_,lb=cv2.distanceTransformWithLabels(1-yes,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(yes);q=np.zeros(lb.max()+1,int);q[lb[ys,xs]]=ys*W+xs;src=np.where(un[...,3:]>250,un,fu).reshape(-1,4)[q[lb]]
src=cv2.GaussianBlur(src,(0,0),3);un=over(un,src*area([(990,1080),(1215,1100),(1215,1200),(1100,1200),(990,1130)],3));un=over(un,src*area([(850,838),(859,840),(905,925),(905,975),(856,900)],1.2,raw=True));fuB=fu*(1-mF)+un*mF
# 고개를 다 넣기 전에는 턱과 팔이 떨어져 있다. 원화에서 머리와 팔이 닿는 그늘·수염 토막을 뺀 깨끗한 머리와 팔을 쓰고, 닿을 때 원화(headz, frontz, bodyz)로 돌아온다
headz,frontz,bodyz=fuH,front,fu
ARM=[(872,1000),(886,1022),(905,1052),(919,1071),(937,1085),(960,1099),(990,1111),(1020,1123),(1050,1134),(1090,1148),(1120,1156),(1160,1166),(1200,1176),(1232,1184),(1270,1192),(1300,1201)]   # 그늘 아래 깨끗한 팔 털이 시작하는 선
below=area(ARM+[(1300,1250),(900,1250),(800,1100)],.6,raw=True)[...,0]>.5
_,lb=cv2.distanceTransformWithLabels((~below).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(below);px=np.zeros((lb.max()+1,2),np.float32);px[lb[ys,xs]]=np.c_[xs,ys];q2=2*px[lb]-np.dstack([xx,yy]);fur2=cv2.remap(fu,q2[...,0],q2[...,1],cv2.INTER_LINEAR)
band=area(ARM[1:-1]+[(1268,1180),(1230,1172),(1200,1164),(1160,1153),(1120,1141),(1090,1131),(1050,1117),(1020,1106),(990,1094),(960,1080),(937,1068),(919,1052),(905,1033),(890,1008)],.9,raw=True)
clean=lambda z:z*(1-band*frontz[...,3:]/255)+fur2*band*frontz[...,3:]/255
front=clean(frontz)
# 턱 뒤의 가슴: 먼 앞다리 가장자리의 색에서 흰 가슴 털로 부드럽게 이어 준다
hole=area([(1010,1066),(1100,1040),(1200,1062),(1258,1082),(1274,1098),(1268,1115),(1258,1132),(1243,1149),(1222,1163),(1200,1172),(1160,1160),(1120,1150),(1090,1141),(1050,1128),(1020,1116),(1000,1100)],1.6,raw=True)*np.clip((np.arange(W)[None,:,None]-1015)/75,0,1)
arm=(area([(1282,1096),(1277,1117),(1267,1135),(1252,1153),(1231,1168),(1212,1178),(1300,1200),(1420,1200),(1420,1100)],.6,raw=True)[...,0]>.5)&(fu[...,3]>250)
dist,lb=cv2.distanceTransformWithLabels((~arm).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(arm);q=np.zeros(lb.max()+1,int);q[lb[ys,xs]]=ys*W+xs;_o=np.zeros(lb.max()+1,int);_o[lb[ys,xs]]=np.arange(1,len(xs)+1);lb0=_o[lb]
soft2=cv2.GaussianBlur(np.where(arm[...,None],fu,0),(0,0),9)/np.maximum(cv2.GaussianBlur(arm.astype(np.float32),(0,0),9),1e-3)[...,None];near2=cv2.GaussianBlur(soft2.reshape(-1,4)[q[lb]],(0,0),6)
tex=lo[834:890,808:864]   # 낮춘 원화의 흰 가슴 털 한 조각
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
INNER=[(1192,1190),(1186,1160),(1170,1110),(1152,1060),(1146,1030)]   # 먼 앞다리의 안쪽 선
side=area(INNER+[(1700,1030),(1700,1190)],6,raw=True)
_s=(side[...,0]<.5).astype(np.uint8);din=cv2.distanceTransform(_s,cv2.DIST_L2,5);dar=cv2.distanceTransform(1-below.astype(np.uint8),cv2.DIST_L2,5)
white=np.array([208,215,231,255],np.float32)*(1-.2*np.exp(-din/16)-.12*np.exp(-dar/12))[...,None]+tex*[.7,.7,.7,0]
dout=cv2.distanceTransform(1-_s,cv2.DIST_L2,5);limb=limb*(1-.1*np.exp(-dout/10))[...,None]
chest=limb*side+white*(1-side);chest=np.clip(chest,0,255);chest[...,3]=255
fuB=fuB*np.where((xx>1225)&(xx<1420)&(yy<_t[None]-4),0,1)[...,None].astype(np.float32);_r=((xx>1185)&~below&(fuB[...,3]>0)&(xx<1420)).astype(np.float32);_w=np.where(_r>0,1-np.clip((ind-8)/30,0,1)**2*(3-2*np.clip((ind-8)/30,0,1)),0).astype(np.float32)[...,None];_w=_w*_r[...,None];fuB=clean(np.concatenate([fuB[...,:3]*(1-_w)+limb[...,:3]*fuB[...,3:]/255*_w,fuB[...,3:]],2));_a=fuB[...,3:];fuB=chest*hole+fuB*(1-hole)
if '--층만' in sys.argv:cv2.imwrite(sys.argv[-1],np.clip(over(front,fuB),0,255).astype(np.uint8));sys.exit()
jaw=area([(840,700),(1420,700),(1420,1088),(1276,1088),(1271,1097),(1262,1110),(1251,1122),(1238,1133),(1222,1143),(1204,1151),(1186,1156),(1168,1157),(1146,1153),(1110,1143),(1070,1129),(1030,1114),(1000,1101),(970,1087),(940,1069),(920,1052),(904,1030),(840,960)],1.4,raw=True);fuH=headz*jaw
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
    a,c=out[i][s];d=np.zeros_like(grid);X=warp(see[i][0],a)
    for _ in range(3):d=d+samp(flow(X,warp(see[i][1],grow(c,d))),grid)
    d=cv2.GaussianBlur(d.reshape(len(gy),len(gx),2).astype(np.float32),(0,0),.7).reshape(-1,2).astype(float)
    hold=np.clip((1275-grid[:,1])/60,0,1)[:,None]**.5 if i==0 else 1;d=d*hold;out[i][s]=[grow(a,-b*d),grow(c,(1-b)*d)]
# 서기와 낮춘 원화의 감은 눈: 확정한 웃는 눈을 머리 부위 좌표로 옮긴다
f=RBFInterpolator(A[1][HD],A[2][HD],kernel='thin_plate_spline',smoothing=2)(grid);smile=warp(fu,f)
# 먼 눈은 뜬 눈의 두 눈꼬리에 맞춰 따로 놓는다(코에 닿지 않게)
e1=mv(1,(1012,651))[0];e2=mv(2,(1257,1012))[0];far=cv2.remap(fu,((xx-e1[0])/.8+e2[0]).astype(np.float32),((yy-e1[1])/.9+e2[1]).astype(np.float32),cv2.INTER_CUBIC);smile=np.where(xx[...,None]>e1[0]-22,far,smile);print('먼 눈 자리',e1.round(1),e2.round(1))
# 고개를 넣을 때 두 머리의 감은 눈 선이 어긋나지 않게, 짝을 맞출 때는 낮춘 원화의 눈도 감은 눈으로 본다
_e=np.zeros((H,W),np.float32)
for _c,_r in((A[1][I['h_eyeN']],(52,40)),(A[1][I['h_eyeF']],(30,38))):cv2.ellipse(_e,(int(_c[0]),int(_c[1])),_r,0,0,360,1,-1)
_e=cv2.GaussianBlur(_e,(0,0),5)[...,None]*(smile[...,3:]>250);see=[(x,y) for x,y in lay];see[2]=(loH*(1-_e)+smile*_e,fuH)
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
    cv2.imwrite(sys.argv[2],np.vstack([np.hstack(r[i:i+4]) for i in range(0,16,4)]).astype(np.uint8))
    from scipy.interpolate import PchipInterpolator
    ez=lambda x:x**3*(x*(x*6-15)+10);tm=PchipInterpolator([0,.45,.6,.72,.8,.9,1.,1.15,1.4,1.7,1.8],[0,0,.27,1,1.25,1.52,1.76,1.93,1.985,2,2]);TM=[float(tm(x)) if x<=1.8 else float(2*(1-ez((x-1.8)/.6))) for x in np.arange(0,2.4001,.02)]
    TR={k:[[round(float(v),3) for v in (pose(TM[round(x*50)])[I[n]]-A[0][I[n]])/U] for x in(.6,.72,.8,.9,1.14,1.7)] for k,n in(('엉덩이 뒤','rump'),('허벅지 앞','th_f'),('등 가운데','back3'),('목','neck'),('코','h_nose'),('가까운 앞발','pn_sole'),('뒷발 바닥','fn_sole'))}
    for k,v in TR.items():print(k,v)
    json.dump({'W':W,'H':H,'gx':gx.tolist(),'gy':gy.tolist(),'nx':len(gx),'ny':len(gy),'win':WIN,'step':STEP,'track':TR,'z':[round(v,4) for v in TM],'uv':base64.b64encode(np.round(np.clip(np.array(out),-3000,4000)*8).astype('<i2').tobytes()).decode()},open(sys.argv[1],'w'))
    for n,z in(('st',img[0]),('lo',lo),('lob',loB),('fub',fuB),('loh',loH),('fuh',fuH),('fr',front),('fuz',headz),('frz',frontz),('fbz',bodyz),('smile',smile)):
        if n in('st','lo','lob','fub'):   # 윤곽까지의 거리: 바뀌는 순간 비쳐 보이지 않고 윤곽이 이어서 옮겨 가게 한다
            m=(z[...,3]>128).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5);cv2.imwrite(sys.argv[1]+f'-{n}-d.png',cv2.resize(np.clip(128+d*2,0,255),(W//2,H//2),interpolation=cv2.INTER_AREA).astype(np.uint8))
        z=np.clip(z,0,255).copy();z[...,:3]=np.where(z[...,3:]>0,z[...,:3]*255/np.maximum(z[...,3:],1e-6),0);cv2.imwrite(sys.argv[1]+f'-{n}.png',np.clip(np.round(z),0,255).astype(np.uint8))

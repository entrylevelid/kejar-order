# GLB hasil Blender -> satu berkas biner kecil (posisi 16 bit, normal 8 bit) + tekstur WebP
import json,struct,glob,os,numpy as np
from PIL import Image
M='aset/mentah/'; O='aset/jadi/'; os.makedirs(O,exist_ok=True)
[os.remove(f) for f in glob.glob(O+'*')]
T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
urut='pemain angkot pickup_truck city_bus luxury_mpv warung shophouse kampung_house cluster_house closed_kiosk bakso_cart_aluminium kelapa mangga pisang tiang koin kerucut galian pesanan esteh emak anjing ayam tenda'.split()
buf=bytearray(); meta={}; tt=0
def simpan(a):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(a.tobytes()); return o
for n in urut:
    b=open(M+n+'.glb','rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); d=b[28+L:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; k=N[a['type']]; t=T[a['componentType']]
        return np.frombuffer(d,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    meta[n]=[]
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        P=[];Q=[];U=[];I=[];c=0
        for p in j['meshes'][nd['mesh']]['primitives']:
            q=acc(p['attributes']['POSITION']); P.append(q);Q.append(acc(p['attributes']['NORMAL']));U.append(acc(p['attributes']['TEXCOORD_0']));I.append(acc(p['indices']).ravel().astype(np.uint32)+c);c+=len(q)
        P=np.concatenate(P);Q=np.concatenate(Q);U=np.concatenate(U);I=np.concatenate(I)
        lo=P.min(0);hi=P.max(0);sk=float(np.abs(np.concatenate([lo,hi])).max())
        um=float(max(1,np.abs(U).max()))
        meta[n].append(dict(n=nd['name'].split('.')[0],p=simpan(np.round(P/sk*32767).astype(np.int16)),q=simpan(np.round(Q*127).astype(np.int8)),u=simpan(np.round(U/um*32767).astype(np.int16)),i=simpan(I.astype(np.uint16 if c<65536 else np.uint32)),v=c,t=len(I),sk=sk,um=um,w=c>=65536,lo=lo.round(3).tolist(),hi=hi.round(3).tolist(),o=[round(x,4) for x in nd.get('translation',[0,0,0])]))
        tt+=len(I)//3; print(n,nd['name'],'v',c,'tri',len(I)//3,lo.round(2),hi.round(2))
open(O+'paket.bin','wb').write(buf); json.dump(meta,open(O+'paket.json','w'),separators=(',',':'))
kecil={'kampung_house':1024,'shophouse':1024,'bakso_cart_aluminium':512,'closed_kiosk':512,'cluster_house':1024,'emak':768,'anjing':512,'ayam':256}
for n in urut:
    if os.path.exists(M+n+'.png'):
        im=Image.open(M+n+'.png').convert('RGB'); u=kecil.get(n,im.width); im.resize((u,u),Image.LANCZOS).save(O+n+'.webp',quality=84 if n=='pemain' else 78,method=6)
    if n in('pemain','angkot','pickup_truck','city_bus','luxury_mpv','emak'): Image.open(M+n+'_r.png').convert('RGB').resize((512,512),Image.LANCZOS).save(O+n+'_r.webp',quality=70,method=6)
for n in('mangga','pisang'):
    im=Image.open(M+n+'_daun.png').convert('RGBA'); im.resize((256,256 if n=='mangga' else 512),Image.LANCZOS).save(O+n+'_daun.webp',quality=80,method=6)
# --- aspal, lubang, trotoar, tanah (dibuat sendiri)
rng=np.random.default_rng(7)
def derau(h,w,s,ulang=True):
    a=rng.random((h//s,w//s)); im=Image.fromarray((np.tile(a,(3,3))*255).astype(np.uint8)).resize((w*3,h*3),Image.BICUBIC); return np.asarray(im)[h:2*h,w:2*w]/255
W,H=512,1024   # jalan 10,8 m x 21,6 m
k=.29+.05*(derau(H,W,128)-.5)+.05*(derau(H,W,32)-.5)+.075*(rng.random((H,W))-.5); a=np.stack([k,k,k*1.045],-1)
px=W/10.8; X=(np.arange(W)+.5)/px-5.4; Y=(np.arange(H)+.5)/px
for x0 in(-3.2,0,3.2):   # jejak ban
    for d in(-.75,.75): a*=1-.07*np.exp(-((X-x0-d)/.28)**2)[None,:,None]
aus=(derau(H,W,16)*.5+derau(H,W,4)*.5)
def cat(mask,w,t=.82): 
    m=(mask*np.clip((aus-.18)*5,.35,1)*t)[...,None]; a[:]=a*(1-m)+np.array(w)*m
putih=(.93,.92,.88)
for x0 in(-1.6,1.6): cat(((np.abs(X-x0)<.075)[None,:]&((Y%7.2)<3.4)[:,None]).astype(float),putih)
for x0 in(-5.05,5.05): cat(((np.abs(X-x0)<.07)[None,:]&np.ones((H,1),bool)).astype(float),(.96,.76,.2) if x0>0 else putih)
yy,xx=np.mgrid[0:H,0:W]
def tambal(cx,cy,w,h): 
    m=((np.abs(xx/px-cx)<w/2)&(np.abs(yy/px-cy)<h/2)); a[m]*=.8
tambal(3.1,5,1.6,2.6); tambal(7.9,15,1.3,3.2)
Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(O+'jalan.webp',quality=82,method=6)
# lubang: cekungan berair, tepi tak beraturan
S=256; y,x=np.mgrid[0:S,0:S]/(S/2)-1; th=np.arctan2(y,x); r=np.hypot(x*1.0,y*1.0)
tepi=.72+.07*np.sin(3*th+1)+.05*np.sin(5*th+2.2)+.035*np.sin(9*th)+.02*np.sin(17*th+.5)
q=r/tepi; dalam=np.clip(1-q,0,1); n=derau(S,S,8)*.5+derau(S,S,2)*.5
kedalam=np.clip(dalam*3.2,0,1); gy,gx=np.gradient(kedalam+n*.10); terang=np.clip(.5+(gx*.6+gy)*9,0,1)
w=np.array([.36,.31,.26])*(.35+.75*terang)[...,None]*(1-.45*kedalam)[...,None]
air=np.clip((dalam-.36)*14,0,1)[...,None]; w=w*(1-air)+np.array([.34,.43,.5])*(.75+.35*(1-(y+1)/2))[...,None]*air
al=np.clip((1.12-q)*9,0,1)*np.where(q>1,.75,1); w=np.where((q>1)[...,None],np.array([.17,.17,.18])*(.7+.6*n)[...,None],w)
Image.fromarray((np.clip(np.dstack([w,al]),0,1)*255).astype(np.uint8)).save(O+'lubang.webp',quality=88,method=6)
# trotoar: paving + kanstin hitam putih (u: 0 = tepi jalan)
W=256;H=512; g=np.ones((H,W,3))*np.array([.66,.61,.56]); g*=(.9+.2*derau(H,W,32))[...,None]*(.94+.12*rng.random((H,W)))[...,None]
for i in range(0,H,32):
    g[i:i+2]*=.72
    for c in range((i//32%2)*16,W,32): g[i:i+32,c:c+2]*=.76
ks=30; g[:H//2,:ks]=np.array([.94,.93,.9]); g[H//2:,:ks]=np.array([.12,.11,.13]); g[:,:ks]*=(.85+.2*derau(H,W,16)[:,:ks])[...,None]; g[:,ks:ks+3]*=.55
Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).save(O+'trotoar.webp',quality=82,method=6)
# tanah berumput
W=H=512; t=derau(H,W,64)*.5+derau(H,W,16)*.35+derau(H,W,4)*.15; m=np.clip((t-.47)*7,0,1)[...,None]
g=np.array([.36,.5,.2])*m+np.array([.56,.43,.29])*(1-m); g*=(.78+.44*(derau(H,W,8)*.5+rng.random((H,W))*.5))[...,None]
Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).save(O+'tanah.webp',quality=76,method=6)
print('tri total',tt,'bin',len(buf)//1024,'KB','semua',sum(os.path.getsize(f) for f in glob.glob(O+'*'))//1024,'KB')

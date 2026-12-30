# benda kejadian kacau: anjing (badan, kaki, ekor), ayam, tenda hajatan. Tanpa mata dan mulut.
import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from masak import *
import random
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/sementara/'; ob=[]
pilih=[x for x in sys.argv[sys.argv.index('--')+1:]]
def mat(n,h,r=.75):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=prin(m); p.inputs['Base Color'].default_value=srgb(h); p.inputs['Roughness'].default_value=r; return m
def daging(bola,res=.035):
    """gumpalan bola (x,y,z,r) menyatu jadi satu badan"""
    mb=bpy.data.metaballs.new('mb'); mb.resolution=res; mb.threshold=.35; o=bpy.data.objects.new('mb',mb); bpy.context.scene.collection.objects.link(o)
    for x,y,z,r in bola: e=mb.elements.new(); e.co=(x,y,z); e.radius=r*1.55
    bpy.context.view_layer.update(); aktif(o); bpy.ops.object.convert(target='MESH'); return bpy.context.object
def garis(a,b,ra,rb,n=6): return [tuple(a[i]+(b[i]-a[i])*t/(n-1) for i in range(3))+(ra+(rb-ra)*t/(n-1),) for t in range(n)]
def warna(o,f,ms):
    o.data.materials.clear()
    for m in ms: o.data.materials.append(m)
    for p in o.data.polygons: p.material_index=f(p.center)
def kotak(l,s,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=rot); x=bpy.context.object; x.scale=s; x.data.materials.append(m); ob.append(x); return x
def kerucut(l,r0,r1,t,m,rot=(0,0,0),v=10):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r0,radius2=r1,depth=t,location=l,rotation=rot); x=bpy.context.object; x.data.materials.append(m); ob.append(x); return x
def uv(o):
    terapkan(o)
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
def asal(o,p):
    bpy.context.scene.cursor.location=p; aktif(o); bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
if 'anjing' in pilih:      # depan = -Y seperti model lain, lalu diputar
    bersih(); ob=[]; ck=mat('coklat','#b9783f',.9); pt=mat('krem','#f1e3c8',.9); hi=mat('hidung','#1b1512',.4); mr=mat('kalung','#d8262c',.5)
    b=daging(garis((0,.30,.50),(0,-.30,.54),.135,.165)+garis((0,-.34,.60),(0,-.47,.78),.11,.10,4)+[(0,-.52,.84,.125),(0,-.50,.88,.10)]+garis((0,-.58,.81),(0,-.71,.79),.07,.052,4)+[(0,.31,.47,.14),(-.07,.30,.43,.10),(.07,.30,.43,.10),(-.07,-.28,.45,.095),(.07,-.28,.45,.095)])
    ringan(b,1500); warna(b,lambda c:1 if (c.z<.44 or c.y<-.63 or (c.y<-.36 and c.z<.68)) else 0,[ck,pt]); ob=[b]
    for s in(-1,1): kerucut((s*.075,-.475,.985),.055,.008,.15,ck,(.12,s*.22,0),8)
    kerucut((0,-.765,.805),.028,.012,.03,hi,(math.pi/2,0,0),10)
    bpy.ops.mesh.primitive_torus_add(major_radius=.115,minor_radius=.02,major_segments=18,minor_segments=6,location=(0,-.40,.68),rotation=(-.75,0,0)); x=bpy.context.object; x.data.materials.append(mr); ob.append(x)
    for x in ob: uv(x)
    bd=gabung(ob,'badan')
    k=daging(garis((0,0,.42),(0,.03,.22),.062,.042,5)+garis((0,.03,.22),(0,0,.05),.040,.036,5)+[(0,-.035,.035,.042)],.03); ringan(k,220); warna(k,lambda c:1 if c.z<.16 else 0,[ck,pt]); uv(k); k.name='kaki'; asal(k,(0,0,.42))
    e=daging(garis((0,.0,.0),(0,.14,.16),.045,.04,5)+garis((0,.14,.16),(0,.05,.30),.04,.028,5),.03); ringan(e,200); warna(e,lambda c:1 if c.z>.24 else 0,[ck,pt]); uv(e); e.name='ekor'
    al=[bd,k,e]; e.location=(0,.42,.60); bpy.context.view_layer.update(); bake(al,'anjing',1024,ao=.6,margin=8)
    bd.matrix_world=Matrix.Rotation(math.pi,4,'Z')@bd.matrix_world; terapkan(bd)
    for o in(k,e): o.location=(0,0,0); o.rotation_euler=(0,0,math.pi); aktif(o); bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    ekspor(al,'anjing')
    lampu(); e.location=(0,-.42,.60); ks=[(x,y) for x in(-.09,.09) for y in(-.29,.29)]; k.location=(*ks[0],.42)
    for q in ks[1:]: c=k.copy(); c.location=(*q,.42); bpy.context.scene.collection.objects.link(c)
    kamera((1.3,-1.6,1.1),(0,0,.5)); potret(S+'k_anjing.png',500,400,10)
if 'ayam' in pilih:
    bersih(); ob=[]; pt=mat('putih','#f6f0e4',.9); ck=mat('coklat','#a5501f',.9); mr=mat('merah','#d8262c',.6); kn=mat('kuning','#f0a81c',.6); hj=mat('ekor','#1d4a3c',.5)
    b=daging(garis((0,.10,.30),(0,-.10,.29),.125,.12,4)+garis((0,-.14,.36),(0,-.19,.52),.075,.055,4)+[(0,-.195,.55,.062)]+garis((0,.18,.36),(0,.27,.47),.07,.05,3),.028); ringan(b,520); warna(b,lambda c:1 if (c.y>.02 or c.z<.27) else 0,[pt,ck]); ob=[b]
    for i,z in enumerate((.60,.625,.60)): kerucut((0,-.225+i*.035,z),.022,.008,.055,mr,v=6)
    kerucut((0,-.275,.545),.02,.002,.07,kn,(math.pi/2,0,0),6); kerucut((0,-.245,.505),.018,.01,.05,mr,v=6)
    for i in range(5): kerucut((.03*(i-2),.30+.012*(i%2),.52),.026,.006,.24,hj,(-.75+.1*(i%2),.16*(i-2),0),6)
    for s in(-1,1): kerucut((s*.05,0,.10),.012,.012,.2,kn,v=6); kotak((s*.05,-.03,.008),(.05,.11,.016),kn)
    for x in ob: uv(x)
    o=gabung(ob,'ayam'); bake([o],'ayam',512,ao=.55,margin=8); putar([o]); terapkan(o); ekspor([o],'ayam'); lampu(); kamera((.9,-1.0,.8),(0,0,.32)); potret(S+'k_ayam.png',500,400,10)
if 'tenda' in pilih:       # 6,4 m x 9 m, menutup dua lajur; sisi yang dilihat pemain = -Y (tidak diputar, sama seperti papan galian)
    bersih(); ob=[]; bs=mat('besi','#cfd3d8',.4); pk=mat('pink','#e85a9b',.8); pt=mat('putih','#fbf6ea',.85); em=mat('emas','#e6b23a',.5); kr=mat('kursi','#2c9c66',.5); jn=mat('janur','#e9dc5a',.7); jh=mat('janur2','#8fbf3a',.7); tx=mat('teks','#8f1d52',.8); ka=mat('karpet','#b32135',.95); mj=mat('meja','#fbf6ea',.8)
    W,L,H=3.05,4.4,2.55
    for y in(-L,0,L):
        for x in(-W,W): kerucut((x,y,H/2),.045,.045,H,bs,v=8)
        kotak((0,y,H),(2*W,.05,.05),bs)
    # atap pelana, kain belang
    n=10
    for i in range(n):
        y0=-L-.25+(2*L+.5)*i/n; d=(2*L+.5)/n
        for s in(-1,1):
            ln=math.hypot(W+.2,.85); kotak((s*(W+.2)/2,y0+d/2,H+.44),(ln,d,.035),pk if i%2 else pt,(0,s*math.atan2(.85,W+.2),0))
    # rumbai tepi depan, belakang, samping
    def rumbai(a,b,n):
        for i in range(n):
            t=(i+.5)/n; p=Vector(a).lerp(Vector(b),t); arah=(Vector(b)-Vector(a)).normalized(); kerucut(p-Vector((0,0,.13)),.004,(Vector(b)-Vector(a)).length/n*.56,.30,em if i%2 else pk,(0,0,math.atan2(arah.y,arah.x)),4)
    rumbai((-W-.15,-L-.25,H+.02),(W+.15,-L-.25,H+.02),13); rumbai((-W-.15,L+.25,H+.02),(W+.15,L+.25,H+.02),13)
    for s in(-1,1): rumbai((s*(W+.15),-L-.2,H+.02),(s*(W+.15),L+.2,H+.02),17)
    # spanduk
    kotak((0,-L-.32,1.92),(4.5,.05,.92),pt); kotak((0,-L-.31,1.92),(4.66,.04,1.06),tx)
    for t,z,sz in(('ADA HAJATAN',1.98,.52),('MOHON MAAF JALAN DITUTUP',1.62,.24)):
        bpy.ops.object.text_add(rotation=(math.pi/2,0,0)); x=bpy.context.object; x.data.body=t; x.data.size=sz; x.data.extrude=.004; x.data.offset=.008 if sz>.3 else .004; x.data.align_x='CENTER'; x.location=(0,-L-.352,z); aktif(x); x.data.resolution_u=2; bpy.ops.object.convert(target='MESH'); x.data.materials.clear(); x.data.materials.append(tx); ob.append(x)
    kotak((0,0,.012),(2*W-.5,2*L-.6,.02),ka)
    # kursi plastik
    def kursi(x,y):
        kotak((x,y,.42),(.40,.40,.04),kr); kotak((x,y+.19,.66),(.40,.04,.46),kr)
        for a in(-.17,.17):
            for b in(-.17,.17): kotak((x+a,y+b,.2),(.035,.035,.42),kr)
    for r in range(4):
        for c in(-2.1,-1.45,1.45,2.1): kursi(c,-3.0+r*1.35)
    # meja prasmanan
    kotak((0,3.3,.42),(3.6,.8,.84),mj); kotak((0,2.89,.62),(3.62,.02,.22),pk)
    for i in range(4): kerucut((-1.3+i*.87,3.3,.94),.24,.2,.2,bs,v=14)
    # janur kuning melengkung di depan
    for s in(-1,1):
        P=[Vector((s*2.75-s*.75*(t/11)**2.2,-L-.75,2.9*math.sin(min(1,t/8.5)*1.57)-(.55*max(0,(t-8)/3)**2))) for t in range(12)]
        for a,b in zip(P,P[1:]):
            q=(b-a).to_track_quat('Z','Y').to_euler(); kerucut((a+b)/2,.03,.026,(b-a).length*1.1,jh,tuple(q),6)
        for i,p in enumerate(P[3:]):
            for z in(-1,1): kerucut(p+Vector((z*.12,0,-.2)),.045,.004,.46,jn,(math.pi,z*-.5,0),4)
    for x in ob: uv(x)
    o=gabung(ob,'tenda'); print('tri',sum(len(p.vertices)-2 for p in o.data.polygons)); bake([o],'tenda',1536,ao=.75,halus=30); ekspor([o],'tenda')
    print('BOX',[round(v,2) for v in o.bound_box[0]],[round(v,2) for v in o.bound_box[6]]); lampu(); kamera((4,-13,5),(0,-1,1.4),40); potret(S+'k_tenda.png',700,500,12)

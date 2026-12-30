import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from masak import *
import colorsys
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/sementara/'
bersih(); r=impor('ojol_rider'); m=impor('underbone_motorcycle'); b=impor('delivery_bag')
EMAK='emak' in sys.argv   # emak-emak naik motor: tanpa helm ojol dan tas, pakai kerudung, bawa gas melon
PINK='#7d3fb0' if EMAK else '#f0308a'
# jaket hijau -> pink
im=bpy.data.images['body_main']; w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)
R,G,B=a[...,0],a[...,1],a[...,2]; hijau=np.clip((G-np.maximum(R,B))*6,0,1)[...,None]; L=(G/ .56)
p=np.array([.50,.20,.68] if EMAK else [.94,.19,.54]); terang=np.clip((G-.72)/.25,0,1)[...,None]
baru=np.clip(L[...,None]*p,0,1)*(1-terang)+np.array([1,.78,.9])*terang
a[...,:3]=a[...,:3]*(1-hijau)+baru*hijau; 
if EMAK:   # daster bunga
    rg=np.random.default_rng(5); yy,xx=np.mgrid[0:h,0:w]; R0=w/105
    for _ in range(900):
        cx,cy=rg.integers(0,w),rg.integers(0,h); y0,y1,x0,x1=max(0,int(cy-R0*2)),min(h,int(cy+R0*2)),max(0,int(cx-R0*2)),min(w,int(cx+R0*2)); q=np.hypot(xx[y0:y1,x0:x1]-cx,yy[y0:y1,x0:x1]-cy); t=np.arctan2(yy[y0:y1,x0:x1]-cy,xx[y0:y1,x0:x1]-cx)
        mk=((q<R0*(1.05+.4*np.cos(5*t)))[...,None])*hijau[y0:y1,x0:x1]; c=np.array([1,.84,.25]) if rg.random()<.4 else np.array([1,.93,.96]); a[y0:y1,x0:x1,:3]=a[y0:y1,x0:x1,:3]*(1-mk)+c*mk
im.pixels.foreach_set(a.ravel()); im.update()
warnai({'paint':'#d8262c' if EMAK else PINK,'fabric_colored':PINK,'head_main':'#2b2733','strands':'#17141c'})   # wajah tertutup masker kain
for o in m:
    if o.type=='MESH':
        for i,x in enumerate(o.data.materials):
            if x.name.startswith('paint') and not x.name.startswith('paint2'):
                y=x.copy(); y.name='cat_motor'; prin(y).inputs['Base Color'].default_value=srgb('#2f9fd6' if EMAK else '#f3efe6'); o.data.materials[i]=y
for x in bpy.data.materials:
    if x.name.startswith('glass_clear'): prin(x).inputs['Alpha'].default_value=1; prin(x).inputs['Base Color'].default_value=(.015,.012,.02,1); prin(x).inputs['Roughness'].default_value=.1
pudarkan_kaca()
arm=next(o for o in r if o.type=='ARMATURE'); act=bpy.data.actions['sit']
for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
arm.animation_data.action=act; arm.animation_data.action_slot=act.slots[0]; f=int(act.frame_range[0])+5; bpy.context.scene.frame_set(f)
arm.location=(-.032,.07,-.05); bpy.context.view_layer.update()
# bekukan pose, lalu IK tangan ke setang dan badan sedikit condong
sim={p.name:p.matrix_basis.copy() for p in arm.pose.bones}; arm.animation_data_clear()
for p in arm.pose.bones: p.matrix_basis=sim[p.name]
def putar_tulang(n,sumbu,der):
    p=arm.pose.bones[n]; c=arm.matrix_world@p.head; M=Matrix.Translation(c)@Matrix.Rotation(math.radians(der),4,sumbu)@Matrix.Translation(-c)
    p.matrix=arm.matrix_world.inverted()@M@arm.matrix_world@p.matrix; bpy.context.view_layer.update()
putar_tulang('spine_01','X',7); putar_tulang('neck_01','X',-6)
for s,x in (('l',.315),('r',-.315)):
    e=bpy.data.objects.new('t'+s,None); bpy.context.scene.collection.objects.link(e); e.location=(x,-.285,1.075)
    k=arm.pose.bones['lowerarm_'+s].constraints.new('IK'); k.target=e; k.chain_count=2
bpy.context.view_layer.update()
for s in 'lr':
    # telapak menghadap ke bawah-depan, jari menggenggam
    for j in ('index','middle','ring','pinky'):
        for n in ('01','02','03'):
            q=arm.pose.bones.get(f'{j}_{n}_{s}')
            if q: putar_tulang(q.name,'X',52 if n!='03' else 35)
for o in [o for o in r if o.type=='MESH']:
    aktif(o)
    if o.data.shape_keys: o.shape_key_clear()
    for mo in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=mo.name)
    terapkan(o)
print([o.name for o in r])
kepala=arm.matrix_world@arm.pose.bones['head'].head; leher=arm.matrix_world@arm.pose.bones['neck_01'].head; print('KEPALA',kepala,leher)
orang=[o for o in r if o.type=='MESH']
tas=[o for o in b if o.type=='MESH']
if EMAK:
    for o in [o for o in orang if 'helmet' in o.name]+tas: bpy.data.objects.remove(o)
    orang=[o for o in bpy.data.objects if o.type=='MESH' and o.name.split('.')[0]=='Body']; tas=[]
for o in tas: terapkan(o); o.rotation_euler=(0,0,math.pi); o.location=(0,.66,.835); terapkan(o)
mot=[o for o in m if o.type=='MESH']
if EMAK:
    def bahan(n,h,r=.7):
        x=bpy.data.materials.new(n); x.use_nodes=True; prin(x).inputs['Base Color'].default_value=srgb(h); prin(x).inputs['Roughness'].default_value=r; return x
    def bola(l,s,m,rot=(0,0,0),seg=24):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=1,location=l,rotation=rot); x=bpy.context.object; x.scale=s; x.data.materials.append(m); tas.append(x); return x
    def tabung(l,r0,r1,t,m,rot=(0,0,0),v=20):
        bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r0,radius2=r1,depth=t,location=l,rotation=rot); x=bpy.context.object; x.data.materials.append(m); tas.append(x); return x
    K=kepala; kd=bahan('kerudung','#f2b8cf',.85); kl=bahan('kulit','#b98262')
    bola(K+Vector((0,.012,.085)),(.122,.142,.152),kd); bola(K+Vector((0,-.052,.075)),(.083,.092,.105),kl)
    # kain kerudung jatuh ke bahu dan punggung
    bpy.ops.mesh.primitive_cone_add(vertices=30,radius1=.255,radius2=.10,depth=.33,location=K+Vector((0,.035,-.125))); x=bpy.context.object; x.scale=(1.04,.98,1); x.data.materials.append(kd); tas.append(x)
    bpy.context.view_layer.update()
    for v in x.data.vertices:
        if v.co.z<0: v.co.z-=.05*math.cos(math.atan2(v.co.y,v.co.x)*2+math.pi); v.co*=1+.05*math.sin(9*math.atan2(v.co.y,v.co.x)); 
    # gas melon di jok belakang, diikat, plus belanjaan dan daun bawang
    hj=bahan('melon','#5fb52e',.45); hj2=bahan('melon2','#3f8a1c',.5); G=Vector((0,.60,.95))
    bola(G,(.19,.19,.17),hj); tabung(G+Vector((0,0,-.15)),.13,.13,.06,hj2); tabung(G+Vector((0,0,.2)),.035,.035,.08,bahan('katup','#c9a24a',.3))
    bpy.ops.mesh.primitive_torus_add(major_radius=.105,minor_radius=.014,major_segments=20,minor_segments=6,location=G+Vector((0,0,.235))); x=bpy.context.object; x.data.materials.append(hj2); tas.append(x)
    for q in (0,1.57,3.14,4.71): tabung(G+Vector((math.cos(q)*.105,math.sin(q)*.105,.19)),.012,.012,.1,hj2,v=8)
    kr=bahan('kresek','#e8322b',.35)
    for sx in(-1,1): bola(Vector((sx*.30,.42,.66)),(.10,.17,.19),kr,seg=16)
    db=bahan('daunbawang','#2f9a3c'); pt=bahan('putih','#f2f5e6')
    for i in range(7): tabung(Vector((.30+.012*(i%3),.36+.03*i,.92)),.011,.007,.38,db if i%3 else pt,rot=(.35-.12*i,.12,0),v=6)
for o in mot: terapkan(o)
# buang wajah di dalam helm? tetap, sudah tertutup kaca gelap
T={'Body':4600,'helmet_visor_worn':700,'ojol_helmet_worn':5500,'delivery_bag':1100,'bodywork':3600,'engine':2600,'steering':1500,'wheel_front':1700,'wheel_rear':1700}
for o in orang+tas+mot: ringan(o,int(T.get(o.name.split('.')[0],2000)*(.62 if EMAK else 1)))
if len(sys.argv)>1 and 'cek' in sys.argv:
    lampu(); kamera((-2.2,2.6,1.9),(0,.1,.85)); potret(S+('e1' if EMAK else 'p1')+'.png'); kamera((1.7,-1.6,1.3),(0,-.1,.95)); potret(S+('e2' if EMAK else 'p2')+'.png'); sys.exit()
if EMAK:
    for o in tas:
        terapkan(o)
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    o=gabung(mot+orang+tas,'emak'); bake([o],'emak',1024,ao=.7); putar([o]); terapkan(o); ekspor([o],'emak'); lampu(); kamera((1.6,-2.9,1.9),(0,-.1,.85)); potret(S+'e3.png'); sys.exit()
badan=gabung([o for o in mot if 'wheel' not in o.name]+orang+tas,'badan')
rd=bpy.data.objects['wheel_front']; rb=bpy.data.objects['wheel_rear']
allo=[badan,rd,rb]
bake(allo,'pemain',1024,ao=.7)
putar(allo)
for o in allo: terapkan(o)
for o in (rd,rb): aktif(o); bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS'); print(o.name,[round(x,3) for x in o.location])
ekspor(allo,'pemain')
lampu(); kamera((2.2,-2.6,1.9),(0,-.1,.85)); potret(S+'p3.png')

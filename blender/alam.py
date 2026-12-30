import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from masak import *
import random, bmesh
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/sementara/'; random.seed(4)
def foto(o,n):
    lampu(); d=o.dimensions; c=Vector([(o.bound_box[0][i]+o.bound_box[6][i])/2 for i in range(3)]); R=max(d)*1.3
    kamera(c+Vector((R*.7,-R*.95,R*.4)),c,42); potret(S+'a_'+n+'.png',500,400,8)
def mat(n,h,r=.6):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=prin(m); p.inputs['Base Color'].default_value=srgb(h); p.inputs['Roughness'].default_value=r; return m
def jadi(o,n,uk=256,ao=.7,halus=40):
    terapkan(o)
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bake([o],n,uk,ao=ao,halus=halus); ekspor([o],n); foto(o,n)
def pisah_kartu(o,sisa,besar):
    """buang sebagian daun (pulau mesh), sisanya diperbesar"""
    bm=bmesh.new(); bm.from_mesh(o.data); lihat=set(); buang=[]
    bm.verts.ensure_lookup_table()
    for v in bm.verts:
        if v.index in lihat: continue
        t=[v]; pul=[]; lihat.add(v.index)
        while t:
            q=t.pop(); pul.append(q)
            for e in q.link_edges:
                w=e.other_vert(q)
                if w.index not in lihat: lihat.add(w.index); t.append(w)
        if random.random()>sisa: buang+=pul
        else:
            c=sum((x.co for x in pul),Vector())/len(pul)
            for x in pul: x.co=c+(x.co-c)*besar
    bmesh.ops.delete(bm,geom=buang,context='VERTS'); bm.to_mesh(o.data); bm.free(); print('   daun',len(o.data.polygons))
# --- kelapa: tanpa alpha, bisa di-bake
bersih(); o=gabung([x for x in impor('coconut_palm') if x.type=='MESH'],'kelapa'); terapkan(o); ringan(o,4800); bake([o],'kelapa',512,ao=.5); ekspor([o],'kelapa'); foto(o,'kelapa')
# --- mangga & pisang: daun beralpha tetap memakai tekstur daunnya
for n,h,sisa,besar,tex in (('mango_tree','mangga',.36,1.6,'leaf_round'),('banana_plant','pisang',1,1,'leaf_banana')):
    bersih(); o=gabung([x for x in impor(n) if x.type=='MESH'],h); terapkan(o)
    im=bpy.data.images[tex]; im.filepath_raw=OUT+h+'_daun.png'; im.file_format='PNG'; im.save()
    aktif(o); bpy.ops.mesh.separate(type='MATERIAL'); ob=[x for x in bpy.context.scene.objects if x.type=='MESH']
    daun=next(x for x in ob if x.data.materials[0].name.startswith(tex)); bt=gabung([x for x in ob if x!=daun],'batang'); daun.name='daun'; 
    print(h,'daun',len(daun.data.polygons),'batang',len(bt.data.polygons))
    if sisa<1: pisah_kartu(daun,sisa,besar)
    else: ringan(daun,3200)
    ringan(bt,2600 if h=='mangga' else 900); ekspor([daun,bt],h); foto(daun,h)
# --- tiang listrik
bersih(); b=[x for x in impor('utility_pole') if x.type=='MESH']
for x in list(b):
    if x.name.split('.')[0] in('power_line','telecom_cables'): b.remove(x); bpy.data.objects.remove(x)
for x in b: terapkan(x); ringan(x,{'cable_coils':1500,'boxes':900,'hardware':900}.get(x.name.split('.')[0],500))
o=gabung(b,'tiang'); bake([o],'tiang',512,ao=.6); ekspor([o],'tiang'); foto(o,'tiang')
# --- koin rupiah
bersih(); bpy.ops.mesh.primitive_cylinder_add(vertices=28,radius=.34,depth=.07,rotation=(math.pi/2,0,0)); a=bpy.context.object; a.data.materials.append(mat('emas','#ffb51f',.3))
bpy.ops.mesh.primitive_torus_add(major_radius=.32,minor_radius=.045,major_segments=28,minor_segments=6,rotation=(math.pi/2,0,0)); c=bpy.context.object; c.data.materials.append(mat('emas2','#ffd45e',.3)); ob=[a,c]
for s in (1,-1):
    bpy.ops.object.text_add(); t=bpy.context.object; t.data.body='Rp'; t.data.size=.36; t.data.extrude=.012; t.data.align_x='CENTER'; t.data.align_y='CENTER'; t.data.resolution_u=2
    t.rotation_euler=(math.pi/2,0,0 if s>0 else math.pi); t.location=(0,-.045*s,0); aktif(t); bpy.ops.object.convert(target='MESH'); t.data.materials.clear(); t.data.materials.append(mat('tua','#9a5200',.5)); ob.append(t)
for x in ob: terapkan(x)
jadi(gabung(ob,'koin'),'koin',256,.5)
# --- kerucut jalan
bersih(); ob=[]
def cincin(z0,z1,r0,r1,m):
    bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=r0,radius2=r1,depth=z1-z0,location=(0,0,(z0+z1)/2)); x=bpy.context.object; x.data.materials.append(m); ob.append(x)
or_=mat('or','#ff5a14'); pu=mat('pu','#f7f7f2')
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.025)); x=bpy.context.object; x.scale=(.42,.42,.05); x.data.materials.append(or_); ob.append(x)
r=lambda z:.16-.13*(z-.05)/.7
for i,(p,q) in enumerate(((.05,.25),(.25,.38),(.38,.5),(.5,.62),(.62,.75))): cincin(p,q,r(p),r(q),pu if i in(1,3) else or_)
for x in ob: terapkan(x)
jadi(gabung(ob,'kerucut'),'kerucut',256,.6)
# --- papan galian
bersih(); ob=[]; kuning=mat('ku','#ffc31a'); hit=mat('hi','#17151a'); kayu=mat('ka','#8b6a48')
def kotak(l,s,m,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=(0,rot,0)); x=bpy.context.object; x.scale=s; x.data.materials.append(m); ob.append(x); return x
for sx in(-.8,.8):
    kotak((sx,.0,.55),(.07,.07,1.1),kayu); kotak((sx,.0,.04),(.09,.7,.08),kayu)
kotak((0,-.05,.86),(1.9,.05,.46),kuning); kotak((0,-.05,.4),(1.9,.05,.2),pu if False else mat('pu2','#f7f7f2'))
for i in range(5): kotak((-.76+i*.38,-.079,.4),(.16,.012,.2),mat('me%d'%i,'#d8261c'))
for i,(t,sz) in enumerate((('HATI-HATI',.21),('ADA GALIAN',.21))):
    bpy.ops.object.text_add(rotation=(math.pi/2,0,0)); x=bpy.context.object; x.data.body=t; x.data.size=sz; x.data.extrude=.004; x.data.offset=.004; x.data.align_x='CENTER'; x.location=(0,-.082,.9-i*.2); aktif(x); x.data.resolution_u=2; bpy.ops.object.convert(target='MESH'); x.data.materials.clear(); x.data.materials.append(hit); ob.append(x)
for x in ob: terapkan(x)
jadi(gabung(ob,'galian'),'galian',512,.6)
# --- bungkusan pesanan (kotak nasi + kantong)
bersih(); ob=[]; k=mat('kraft','#d9a566',.8); pk=mat('pk','#f0308a')
kotak((0,0,.2),(.62,.62,.4),k); kotak((0,0,.43),(.66,.66,.08),mat('k2','#c98f4d',.8)); kotak((0,0,.24),(.64,.14,.47),pk); kotak((0,0,.24),(.14,.64,.47),pk); kotak((0,0,.485),(.68,.14,.012),pk); kotak((0,0,.485),(.14,.68,.012),pk)
for s in(-1,1):
    bpy.ops.mesh.primitive_torus_add(major_radius=.1,minor_radius=.03,major_segments=14,minor_segments=6,location=(.1*s,0,.55),rotation=(math.pi/2,s*.5,0)); x=bpy.context.object; x.data.materials.append(pk); ob.append(x)
for x in ob: terapkan(x)
jadi(gabung(ob,'pesanan'),'pesanan',256,.6)

# --- es teh
bersih(); ob=[]; teh=mat('teh','#c4581a',.2); es=mat('es','#f6e3cf',.2)
def silinder(z0,z1,r0,r1,m,rot=(0,0,0),loc=None):
    bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=r0,radius2=r1,depth=z1-z0,location=loc or (0,0,(z0+z1)/2),rotation=rot); x=bpy.context.object; x.data.materials.append(m); ob.append(x)
silinder(0,.62,.19,.26,teh); silinder(.62,.74,.262,.275,es); silinder(.74,.78,.29,.29,pk if False else mat('ttp','#f7f7f2')); silinder(.7,1.12,.028,.028,mat('sdt','#f0308a'),rot=(0,.22,0),loc=(.05,0,.93)); silinder(.2,.45,.222,.248,mat('lbl','#ffc31a'))
for x in ob: terapkan(x)
jadi(gabung(ob,'esteh'),'esteh',256,.4)

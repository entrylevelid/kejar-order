# kendaraan, bangunan, pohon, dan benda buatan sendiri
import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from masak import *
import random
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/sementara/'
pilih=[x for x in sys.argv[sys.argv.index('--')+1:]]
KEND={'angkot':6500,'pickup_truck':6500,'city_bus':7000,'luxury_mpv':8500}
RUMAH={'warung':3092,'shophouse':4192,'kampung_house':2014,'cluster_house':407,'closed_kiosk':1904,'bakso_cart_aluminium':5000}
def potong_kaca_dalam(b):
    for o in list(b):
        if o.type=='MESH' and o.name.split('.')[0] in('cabin','interior'):
            bpy.data.objects.remove(o); 
for n in pilih:
    bersih(); print('=====',n)
    if n in KEND:
        b=impor(n)
        for o in list(b):
            if o.type=='MESH' and o.name.split('.')[0]=='cabin': b.remove(o); bpy.data.objects.remove(o)
        pudarkan_kaca(); ms=[o for o in b if o.type=='MESH']
        for o in ms:
            terapkan(o)
            if 'wheel' in o.name: ringan(o,330)
            elif n=='luxury_mpv': ringan(o,8500)
            else: buang_bahan(o,('bus_inner','arch_dark')); ratakan(o,4 if n=='angkot' else 5)
        if n!='luxury_mpv':
            rd=[o for o in ms if 'wheel' in o.name]; bd=[o for o in ms if 'wheel' not in o.name]
            xs=min(min(abs(v.co.x) for v in o.data.vertices) for o in rd); V=[v.co for o in bd for v in o.data.vertices]
            y0=min(v.y for v in V)+.25; y1=max(v.y for v in V)-.25
            bpy.ops.mesh.primitive_cube_add(size=1); k=bpy.context.object; k.name='gelap'; k.scale=(xs*2-.02,y1-y0,.45); k.location=(0,(y0+y1)/2,.55); terapkan(k)
            mm=bpy.data.materials.new('gelap'); mm.use_nodes=True; prin(mm).inputs['Base Color'].default_value=(.008,.008,.01,1); k.data.materials.append(mm); 
            for l in list(k.data.uv_layers): l.name=bd[0].data.uv_layers[0].name
            ms.append(k)
        o=gabung(ms,n); bake([o],n,1024,ao=.7); putar([o]); terapkan(o)
    elif n in RUMAH:
        b=[o for o in impor(n) if o.type=='MESH']; pudarkan_kaca()
        if n=='shophouse': warnai({'wall_b':'#efe9dc','sign_board':'#1f6b4f'})
        for o in b: terapkan(o)
        o=gabung(b,n); ringan(o,RUMAH[n]); bake([o],n,1024,ao=.8,halus=30)   # depan tetap -Y (menghadap jalan diatur di game)
    print('   BOX',[round(v,2) for v in o.bound_box[0]],[round(v,2) for v in o.bound_box[6]])
    ekspor([o],n)
    lampu(); d=o.dimensions; c=Vector([(o.bound_box[0][i]+o.bound_box[6][i])/2 for i in range(3)]); R=max(d)*1.25
    y=1 if n in RUMAH else -1
    kamera(c+Vector((R*.75,-R*y*.95,R*.45)),c,42); potret(S+'m_'+n+'.png',500,400,8)

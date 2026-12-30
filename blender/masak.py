# Ringankan model: gabung, kurangi segitiga, bake warna + bayangan sudut ke satu tekstur per model
import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from umum import *
import numpy as np
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/aset/mentah/'; os.makedirs(OUT,exist_ok=True)
def srgb(h): 
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]+[1]
def warnai(peta):
    for m in bpy.data.materials:
        p=prin(m)
        if p:
            k=m.name.split('.')[0]
            if k in peta: 
                b=p.inputs['Base Color']
                for l in list(b.links): m.node_tree.links.remove(l)
                b.default_value=srgb(peta[k])
def pudarkan_kaca():
    for m in bpy.data.materials:
        p=prin(m)
        if not p: continue
        a=p.inputs['Alpha']
        if not a.is_linked and a.default_value<.95:
            a.default_value=1
            if 'lamp' not in m.name: p.inputs['Base Color'].default_value=(.02,.035,.05,1); p.inputs['Roughness'].default_value=.12
def ringan(o,target,uv=True):
    aktif(o); me=o.data
    n=sum(len(p.vertices)-2 for p in me.polygons)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.00005); bpy.ops.object.mode_set(mode='OBJECT')
    if n>target:
        d=o.modifiers.new('d','DECIMATE'); d.ratio=target/n; d.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
    print('   tri',o.name,n,'->',sum(len(p.vertices)-2 for p in me.polygons))
def buang_bahan(o,nama):
    aktif(o); me=o.data; idx=[i for i,m in enumerate(me.materials) if m and m.name.split('.')[0] in nama]
    if not idx: return
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for p in me.polygons: p.select=p.material_index in idx
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='FACE'); bpy.ops.object.mode_set(mode='OBJECT')
def ratakan(o,der):
    aktif(o); me=o.data; n=sum(len(p.vertices)-2 for p in me.polygons)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.00005); bpy.ops.object.mode_set(mode='OBJECT')
    d=o.modifiers.new('d','DECIMATE'); d.decimate_type='DISSOLVE'; d.angle_limit=math.radians(der); d.delimit={'MATERIAL'}; bpy.ops.object.modifier_apply(modifier='d')
    t=o.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    print('   rata',o.name,n,'->',len(o.data.polygons))
def bake(obs,nama,ukuran,ao=.75,samples=24,margin=4,halus=40):
    """semua objek berbagi satu atlas"""
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=False
    if not sc.world: sc.world=bpy.data.worlds.new('w')
    sc.world.light_settings.distance=1.2
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True); u=o.data.uv_layers.new(name='atlas'); o.data.uv_layers.active=u
    kotak=bpy.data.images.new('kotak',8,8)
    for m in {m for o in obs for m in o.data.materials if m}:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=kotak; t.select=True; m.node_tree.nodes.active=t   # rasio 1:1 saat unwrap
    bpy.context.view_layer.objects.active=obs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0015,area_weight=.3,correct_aspect=True); 
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0015,rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    mats={m for o in obs for m in o.data.materials if m}
    # UV asli dipakai tekstur lama; atlas hanya untuk hasil
    asli={o.name:[l.name for l in o.data.uv_layers if l.name!='atlas'] for o in obs}
    nama_uv=next((v[0] for v in asli.values() if v),None)
    hasil={}
    for m in mats:
        nt=m.node_tree; p=prin(m)
        if p:
            mt=p.inputs['Metallic']
            for l in list(mt.links): nt.links.remove(l)
            mt.default_value=0
        if nama_uv:
            uvn=nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map=nama_uv
            for x in nt.nodes:
                if x.type=='TEX_IMAGE' and not x.inputs['Vector'].is_linked: nt.links.new(uvn.outputs[0],x.inputs['Vector'])
                if x.type=='MAPPING' and not x.inputs['Vector'].is_linked: nt.links.new(uvn.outputs[0],x.inputs['Vector'])
                if x.type=='UVMAP' and x!=uvn and x.uv_map=='' : x.uv_map=nama_uv
    def satu(jenis):
        im=bpy.data.images.new(nama+jenis,ukuran,ukuran,alpha=True,float_buffer=False); im.generated_color=(0,0,0,0)
        if jenis!='DIFFUSE': im.colorspace_settings.name='Non-Color'
        for m in mats:
            nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; t.select=True; nt.nodes.active=t
        kw=dict(type=jenis,margin=margin,use_clear=True)
        if jenis=='DIFFUSE': kw['pass_filter']={'COLOR'}
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active=obs[0]
        bpy.ops.object.bake(**kw)
        a=np.empty(ukuran*ukuran*4,np.float32); im.pixels.foreach_get(a); return a.reshape(ukuran,ukuran,4)
    d=satu('DIFFUSE'); r=satu('ROUGHNESS'); k=satu('AO')
    f=1-ao*(1-np.clip(k[...,:1],0,1)); d[...,:3]*=f; d[...,3]=1
    im=bpy.data.images.new(nama+'_jadi',ukuran,ukuran); im.pixels.foreach_set(d.ravel()); im.filepath_raw=OUT+nama+'.png'; im.file_format='PNG'; im.save()
    g=np.ones_like(d); g[...,0]=0; g[...,1]=np.clip(r[...,0],.12,1); g[...,2]=0
    ir=bpy.data.images.new(nama+'_r',ukuran,ukuran); ir.colorspace_settings.name='Non-Color'; ir.pixels.foreach_set(g.ravel()); ir.filepath_raw=OUT+nama+'_r.png'; ir.file_format='PNG'; ir.save()
    mm=bpy.data.materials.new(nama); mm.use_nodes=True; t=mm.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; mm.node_tree.links.new(t.outputs[0],prin(mm).inputs['Base Color'])
    for o in obs:
        o.data.materials.clear(); o.data.materials.append(mm)
        for nm in [l.name for l in o.data.uv_layers if l.name!='atlas']: o.data.uv_layers.remove(o.data.uv_layers[nm])
        aktif(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(halus))
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def putar(obs):
    """depan model jadi +Y (= -Z di three)"""
    for o in obs: o.matrix_world=Matrix.Rotation(math.pi,4,'Z')@o.matrix_world
    bpy.context.view_layer.update()
def terapkan(o): 
    if o.data.users>1: o.data=o.data.copy()
    aktif(o); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def ekspor(obs,nama):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT+nama+'.glb',use_selection=True,export_format='GLB',export_yup=True,export_materials='NONE',export_animations=False,export_apply=False,export_normals=True,export_texcoords=True)
    print('   ekspor',nama,os.path.getsize(OUT+nama+'.glb')//1024,'KB')

import os
import bpy,sys,glob,os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/aset-asli/'
for n in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=D+n+'.glb')
    print('=====',n)
    from mathutils import Vector
    lo=Vector((9e9,)*3);hi=-lo
    for o in bpy.data.objects:
        if o.type=='MESH':
            c=[o.matrix_world@Vector(v) for v in o.bound_box]
            a=Vector((min(v[i] for v in c) for i in range(3)));b=Vector((max(v[i] for v in c) for i in range(3)))
            for i in range(3): lo[i]=min(lo[i],a[i]);hi[i]=max(hi[i],b[i])
            print('  ',o.name,'poly',len(o.data.polygons),[round(x,2) for x in a],[round(x,2) for x in b],'uv',len(o.data.uv_layers),'col',len(o.data.color_attributes))
    print('  BOX',[round(x,2) for x in lo],[round(x,2) for x in hi])
    for m in bpy.data.materials:
        if not m.node_tree: continue
        p=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED']
        if p:
            p=p[0];b=p.inputs['Base Color'];im=''
            if b.is_linked:
                q=[x for x in m.node_tree.nodes if x.type=='TEX_IMAGE'];im=','.join(x.image.name+str(tuple(x.image.size)) for x in q if x.image)
            print('   mat',m.name,[round(x,2) for x in b.default_value][:3],'alpha',round(p.inputs['Alpha'].default_value,2),p.inputs['Alpha'].is_linked,'tr',round(p.inputs['Transmission Weight'].default_value,2),im)

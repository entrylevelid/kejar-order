import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from umum import *
from collections import Counter
for n in ('city_bus','luxury_mpv','angkot'):
    bersih(); b=impor(n)
    for m in bpy.data.materials:
        p=prin(m)
        if p and (p.inputs['Alpha'].default_value<1 or p.inputs['Alpha'].is_linked): print(n,'ALPHA',m.name,p.inputs['Alpha'].default_value,p.inputs['Alpha'].is_linked)
    for o in b:
        if o.type!='MESH': continue
        c=Counter(); ar=Counter(); z={}
        for p in o.data.polygons:
            k=o.data.materials[p.material_index].name; c[k]+=1; ar[k]+=p.area
        print(n,o.name,[(k,c[k],round(ar[k],1)) for k in c])
    if n!='luxury_mpv':
        o=bpy.data.objects['bodywork']; aktif(o)
        for ang in (2,6,12):
            q=o.copy(); q.data=o.data.copy(); bpy.context.scene.collection.objects.link(q); aktif(q)
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.00005); bpy.ops.object.mode_set(mode='OBJECT')
            d=q.modifiers.new('d','DECIMATE'); d.decimate_type='DISSOLVE'; d.angle_limit=math.radians(ang); d.delimit={'MATERIAL'}; bpy.ops.object.modifier_apply(modifier='d')
            print(n,'dissolve',ang,sum(len(p.vertices)-2 for p in q.data.polygons))

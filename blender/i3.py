import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from umum import *
from collections import Counter
bersih(); b=impor('shophouse'); o=b[0]; ar=Counter()
for p in o.data.polygons: ar[o.data.materials[p.material_index].name]+=p.area
for m in bpy.data.materials:
    p=prin(m)
    if p: print(m.name,round(ar[m.name],1),[round(x,2) for x in p.inputs['Base Color'].default_value][:3],p.inputs['Base Color'].is_linked,[ (n.type, getattr(n,'image',None) and n.image.name) for n in m.node_tree.nodes if n.type in('TEX_IMAGE','MIX','MIX_RGB')])

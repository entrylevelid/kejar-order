import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from umum import *
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/sementara/'
bersih(); r=impor('ojol_rider'); m=impor('underbone_motorcycle')
arm=next(o for o in r if o.type=='ARMATURE')
print('ACT',[a.name for a in bpy.data.actions], 'ARMROT',arm.rotation_euler,arm.scale, [t.name for t in arm.animation_data.nla_tracks] if arm.animation_data else None)
act=next(a for a in bpy.data.actions if a.name.startswith('sit'))
for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
arm.animation_data.action=act
if hasattr(act,'slots') and act.slots: arm.animation_data.action_slot=act.slots[0]
bpy.context.scene.frame_set(int(act.frame_range[0])+5); bpy.context.view_layer.update()
for b in ('pelvis','head','hand_l','hand_r','foot_l','foot_r','calf_l','thigh_l','upperarm_l'):
    p=arm.pose.bones[b]; print(b,[round(x,3) for x in arm.matrix_world@p.head],[round(x,3) for x in arm.matrix_world@p.tail])
st=bpy.data.objects['steering']; 
v=[st.matrix_world@x.co for x in st.data.vertices]
g=[x for x in v if abs(x.x)>.27 and x.z<1.12]; print('grip',[ (round(min(q[i] for q in g),3),round(max(q[i] for q in g),3)) for i in range(3)])
bw=bpy.data.objects['bodywork']; s=[i for i,x in enumerate(bw.data.materials) if x.name.startswith('seat')]
v=[bw.matrix_world@bw.data.vertices[k].co for p in bw.data.polygons if p.material_index in s for k in p.vertices]; print('seat',[ (round(min(q[i] for q in v),3),round(max(q[i] for q in v),3)) for i in range(3)])
en=bpy.data.objects['engine']; v=[en.matrix_world@x.co for x in en.data.vertices if abs(x.co.x)>.17]; print('peg',[ (round(min(q[i] for q in v),3),round(max(q[i] for q in v),3)) for i in range(3)])
lampu(); kamera((2.4,-1.6,1.5),(0,0,.75)); potret(S+'pose0.png')
for n in ('body_main','head_main'):
    im=bpy.data.images[n]; im.filepath_raw=S+n+'.png'; im.file_format='PNG'; im.save()

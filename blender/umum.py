import os
import bpy,math,os
from mathutils import Vector,Matrix
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/aset-asli/'
def bersih(): bpy.ops.wm.read_factory_settings(use_empty=True)
def impor(n):
    ada=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=A+n+'.glb'); b=[o for o in bpy.data.objects if o not in ada]
    for o in list(b):
        if o.name.startswith('Icosphere'): b.remove(o); bpy.data.objects.remove(o)
    return b
def prin(m):
    return next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) if m and m.node_tree else None
def aktif(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def gabung(obs,nama):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    if len(obs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=nama; return o
def kamera(loc,ke,lens=50):
    c=bpy.data.cameras.new('k'); c.lens=lens; k=bpy.data.objects.new('k',c); bpy.context.scene.collection.objects.link(k)
    k.location=loc; k.rotation_euler=(Vector(ke)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=k; return k
def lampu():
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.lights.new('s','SUN'); l.energy=3; l.angle=.05; o=bpy.data.objects.new('s',l); o.rotation_euler=(.7,.3,.5); bpy.context.scene.collection.objects.link(o)
def potret(f,w=700,h=600,s=12):
    c=bpy.context.scene; c.render.engine='CYCLES'; c.cycles.samples=s; c.cycles.use_denoising=True; c.render.resolution_x=w; c.render.resolution_y=h; c.render.filepath=f; c.view_settings.view_transform='Standard'; bpy.ops.render.render(write_still=True)

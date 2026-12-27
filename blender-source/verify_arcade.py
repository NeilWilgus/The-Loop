import bpy,os
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.path.join('Blender','The Loop - Cabinet Photos.blend')))
s=bpy.context.scene
assert all(o.active_material.name=='Umber lit' for o in bpy.data.collections['Bench'].objects)
assert len(bpy.data.collections['Bench'].objects)==7
assert all('#474749 furniture' in o.data.materials for o in bpy.data.collections['Locker row'].objects)
assert len([o for o in bpy.data.collections['Arcade'].objects if not o.parent])==7
assert not [i.name for i in bpy.data.images if i.filepath and not i.packed_file]
def sample(frame):
 s.frame_set(frame)
 return [s.objects['Rotating spot '+str(i+1)].rotation_euler.z for i in range(6)]+[next(n for n in o.active_material.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value for o in bpy.data.collections['Bulbs'].objects]
a=sample(1);b=sample(18)
print('Moving lights',sum(abs(x-y)>1e-6 for x,y in zip(a,b)),len(a),flush=True)
assert all(x!=y for x,y in zip(a,b))
s.camera=s.objects['Arcade'];s.camera.location=(5.83,-21.45,1.72)
s.camera.rotation_euler=(Vector((2.21,-17.9,1.04))-s.camera.location).to_track_quat('-Z','Y').to_euler()
s.camera.data.lens=19
s.cycles.samples=5;s.cycles.max_bounces=4;s.render.resolution_percentage=70;s.cycles.use_denoising=True
s.render.filepath=os.path.abspath("images/Cabinet photos.png")
bpy.ops.render.render(write_still=True)


s.camera.location=(21,-20.2,1.51)
s.camera.rotation_euler=(Vector((24.25,-20.16,1.03))-s.camera.location).to_track_quat('-Z','Y').to_euler()
s.camera.data.lens=29
s.render.filepath=os.path.abspath("images/Locker side arcade.png")
bpy.ops.render.render(write_still=True)

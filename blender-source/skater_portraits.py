import bpy as b,sys
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
out=root/'Unreal'/'Content'/'Skaters'
out.mkdir(exist_ok=True)
poses=[('Mike',3,1),('Billy',16,-.5),('Scott',10,-1),('Neil',3,-.6),
       ('Styan',6,.8),('Michelle',4,-.8),('Rhonda',12,.7),('Stephanie',7,-.6)]
for name,f,angle in poses:
 if '--' in sys.argv and name not in sys.argv[sys.argv.index('--')+1:]:continue
 b.ops.wm.open_mainfile(filepath=str(root/'Blender'/('The Loop - '+name+'.blend')))
 s=b.context.scene;s.frame_set(f)
 rig=b.data.objects[name+' | Skate rig']
 center=rig.matrix_world@rig.pose.bones['Head'].head
 center.z+=.054
 cam=s.camera;cam.location=center+Vector((angle,-5,.3))
 cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.ortho_scale=.94
 s.render.resolution_x=s.render.resolution_y=480
 s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';s.cycles.samples=8
 for o in s.objects:
  if o.type=='MESH' and not o.parent:o.hide_render=True
 s.render.filepath=str(out/(name+'.png'))
 b.ops.render.render(write_still=True)

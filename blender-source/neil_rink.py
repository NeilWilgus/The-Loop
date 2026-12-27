import bpy as b, traceback
from mathutils import Vector
from math import pi,sin,cos,atan2
from pathlib import Path
base=Path(__file__).resolve().parent
root=base.parent
log=(base/'neil_rink.log').open('w')
def status(*args):print(*args,file=log,flush=True)
def main():
 b.ops.wm.open_mainfile(filepath=str(root/'Blender'/'The Loop - Textured GTE.blend'))
 sc=b.context.scene
 with b.data.libraries.load(str(root/'Blender'/'The Loop - Neil.blend'),link=False) as (src,dst):
  dst.collections=['Neil | 1988']
 col=dst.collections[0];sc.collection.children.link(col)
 rig=next(o for o in col.objects if o.type=='ARMATURE')
 def obj(name,data=None):
  o=b.data.objects.new(name,data);col.objects.link(o);return o
 path=obj('Neil | 30 second circuit')
 rig.parent=path
 # Two straights and two circular turns, constant rolling speed.
 R=6.5;L=(16*2*pi*.036*20-2*pi*R)/2
 def lap(d):
  if d<L:return -R,L/2-d,0
  d-=L
  if d<pi*R:return -R*cos(d/R),-L/2-R*sin(d/R),d/R
  d-=pi*R
  if d<L:return R,-L/2+d,pi
  d-=L
  return R*cos(d/R),L/2+R*sin(d/R),pi+d/R
 for i in range(1441):
  x,y,a=lap(i%720*(2*pi*R+2*L)/720)
  path.location=(10.125+x,-47.5+y,-.2032);path.rotation_euler.z=a+2*pi*(i//720)
  path.keyframe_insert('location',frame=i+1);path.keyframe_insert('rotation_euler',frame=i+1)
 cam=obj('Neil | Follow',b.data.cameras.new('Rink tracking'));cam.parent=path
 cam.location=(1.18,-3.15,1.01);cam.rotation_euler=(Vector((0,-.08,.77))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=43
 sc.camera=cam
 for name,loc,color,energy in [('Face',(.8,-1.4,2.45),(1,.83,.72),24),('Rim',(-1,.6,2.2),(.43,.3,1),32)]:
  light=b.data.lights.new(name,'AREA');light.energy=energy;light.color=color;light.size=1.65
  o=obj('Neil | '+name,light);o.parent=path;o.location=loc;o.rotation_euler=(Vector((0,0,.93))-o.location).to_track_quat('-Z','Y').to_euler()
 for area in b.context.screen.areas:
  if area.type=='VIEW_3D':
   space=area.spaces.active;space.overlay.show_overlays=False;space.shading.type='SOLID';space.shading.color_type='MATERIAL';space.region_3d.view_perspective='CAMERA';space.region_3d.view_camera_zoom=8
 sc.sync_mode='FRAME_DROP';sc.frame_set(3)
 sc.render.filepath='//../images/Neil at The Loop.png'
 b.ops.wm.save_as_mainfile(filepath=str(root/'Blender'/'The Loop - Neil on the Rink.blend'))
 status('saved',sc.frame_end,sc.render.fps)
 b.ops.wm.open_mainfile(filepath=str(root/'Blender'/'The Loop - Neil on the Rink.blend'))
 sc=b.context.scene
 rig=b.data.objects['Neil | Skate rig']
 for f in list(range(1,38))+[181,361,541,721,1441]:
  sc.frame_set(f)
  z=min((rig.matrix_world@p.head).z for p in rig.pose.bones if p.name.startswith('Axle'))-.036
  if abs(z+.2032)>.0001:status('floor error',f,z)
  if f in (1,37,721,1441):status(f,rig.matrix_world.translation[:],rig.pose.bones['Shin.L'].tail[:])
 sc.frame_set(3)
 prefs=b.context.preferences.addons['cycles'].preferences
 try:
  prefs.compute_device_type='OPTIX';prefs.get_devices()
  for d in prefs.devices:d.use=d.type=='OPTIX'
  if any(d.use for d in prefs.devices):sc.cycles.device='GPU'
 except Exception:pass
 status('render',sc.cycles.device)
 sc.render.resolution_x=960;sc.render.resolution_y=720;sc.render.resolution_percentage=100;sc.cycles.samples=12;sc.render.image_settings.file_format='PNG'
 sc.render.filepath=str(root/'images'/'Neil at The Loop.png')
 b.ops.render.render(write_still=True)
 status('done')
try:main()
except Exception:
 traceback.print_exc(file=log);log.flush();raise

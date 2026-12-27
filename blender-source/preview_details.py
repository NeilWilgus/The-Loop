import bpy,os,sys
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.path.join('Blender','The Loop - East Arcade Build.blend')))
s=bpy.context.scene
s.cycles.samples=4;s.cycles.max_bounces=4;s.render.resolution_percentage=55;s.cycles.use_denoising=True
for name in sys.argv[sys.argv.index('--')+1:]:
 if name in ('Ice blue pair','Steel blue pair','Tricolor pair'):
  s.cycles.samples=6;s.render.resolution_percentage=60
 s.frame_set(39 if name=='Doors opening' else 1)
 if name=='Rental inspection':
  # Preview only. Borrow the speed-skate camera and display position.
  s.camera=s.objects['Ice blue pair']
  s.camera.data.lens=35
  s.camera.rotation_euler=(s.objects['Ice blue strap R'].location.__class__((22.01,-8.48,1.113))-s.camera.location).to_track_quat('-Z','Y').to_euler()
  for side in (' L',' R'):
   base=s.objects['Ice blue strap'+side]
   base.hide_render=True
   boot=s.objects['Rental high top'].copy();s.collection.objects.link(boot)
   boot.matrix_world=base.matrix_world.copy()
 else:s.camera=s.objects['Exit doors' if name=='Doors opening' else name]
 s.render.filepath=os.path.abspath('images/'+name+' fitting.png')
 bpy.ops.render.render(write_still=True)

import bpy,os
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.path.join('Blender','The Loop.blend')))
sc=bpy.context.scene
print('unpacked:',[i.name for i in bpy.data.images if i.filepath and not i.packed_file],flush=True)
print(sc.objects['Epoxy'].dimensions[:], sc.objects['Locker ramp'].dimensions[:],flush=True)
sc.render.resolution_percentage=50;sc.cycles.samples=5;sc.cycles.max_bounces=4;sc.cycles.use_denoising=True
sc.render.filepath=os.path.abspath('images/Blender rink.png')
bpy.ops.render.render(write_still=True)

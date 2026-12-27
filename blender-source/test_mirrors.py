import bpy,os
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.path.join('Blender','The Loop.blend')))
exec(open('blender-source/mirror_lights.py',encoding='utf-8-sig').read())
sc.render.resolution_percentage=50;sc.cycles.samples=8;sc.cycles.max_bounces=4
sc.render.filepath=os.path.abspath('images/Mirror lights.png')
bpy.ops.render.render(write_still=True)

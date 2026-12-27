import bpy
from pathlib import Path
base=Path.cwd()
bpy.ops.wm.open_mainfile(filepath=str(base/'Blender'/'The Loop - East Arcade.blend'))
path=base/'blender-source'/'booth_update.py'
exec(compile(path.read_text(encoding='utf-8-sig'),str(path),'exec'),{'__file__':str(path)})
s=bpy.context.scene;s.camera=bpy.data.objects['Booths'];s.cycles.samples=5;s.render.resolution_percentage=60
s.render.filepath=str(base/'images'/'Booth preview.png')
bpy.ops.render.render(write_still=True)

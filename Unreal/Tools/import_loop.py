import unreal as u
from pathlib import Path
import json,traceback
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
src=root/'SourceArt'
d=json.loads((src/'scene.json').read_text())
lib=u.EditorAssetLibrary
tools=u.AssetToolsHelpers.get_asset_tools()
editor=u.get_editor_subsystem(u.LevelEditorSubsystem)
path='/Game/Maps/TheLoop'
def log(msg):
 u.log('LOOP '+str(msg))
 with (root/'Tools'/'progress.txt').open('a') as f:f.write(str(msg)+'\n')
def get(p):return lib.load_asset(p) if lib.does_asset_exist(p) else None
def imports():
 for sub,files in [('Meshes',[k+'.fbx' for k in d['meshes']]),('Textures',d['images'])]:
  folder='/Game/Loop/'+sub
  tasks=[]
  for f in files:
   if lib.does_asset_exist(folder+'/'+Path(f).stem):continue
   t=u.AssetImportTask()
   t.filename=str(src/f);t.destination_path=folder;t.automated=True;t.save=True
   if sub=='Meshes':
    ui=u.FbxImportUI()
    ui.set_editor_property('automated_import_should_detect_type',False)
    ui.mesh_type_to_import=u.FBXImportType.FBXIT_STATIC_MESH
    ui.import_materials=False;ui.import_textures=False;ui.import_as_skeletal=False
    sm=ui.static_mesh_import_data
    sm.set_editor_property('combine_meshes',True)
    sm.set_editor_property('auto_generate_collision',False)
    sm.set_editor_property('generate_lightmap_u_vs',False)
    sm.set_editor_property('normal_import_method',u.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS)
    t.options=ui;t.factory=u.FbxFactory()
   tasks.append(t)
  log(('importing',sub,len(tasks)))
  if tasks:tools.import_asset_tasks(tasks)
  for t in tasks:log((Path(t.filename).stem,list(t.imported_object_paths)[:2]))
  log((sub,len(lib.list_assets(folder))))
 for k in ['SM_Faceted_mirror_1','SM_Walls','SM_Floor_Epoxy']:
  mesh=get('/Game/Loop/Meshes/'+k)
  if mesh:log((k,str(mesh.get_bounds()),[str(m.material_slot_name) for m in mesh.static_materials][:9]))
try:
 log('start')
 if not lib.does_asset_exist(path):
  assert editor.new_level(path)
  editor.save_current_level()
 log('map ready')
 imports()
 log('assets done')
 if (root/'Tools'/'assemble.py').exists():exec((root/'Tools'/'assemble.py').read_text('utf-8-sig'))
except Exception:
 log(traceback.format_exc())
 raise


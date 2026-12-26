import unreal as u
from pathlib import Path
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
f=(root/'Tools'/'api.txt').open('w')
def log(*v):print(*v,file=f,flush=True)
log([n for n in dir(u) if 'Widget' in n and ('Library' in n or 'Tree' in n or 'Blueprint' in n)])
for n in ['WidgetBlueprint','WidgetTree','UserWidget','WidgetBlueprintLibrary','WidgetLayoutLibrary','EditorUtilityWidgetBlueprint','Canvas','CanvasPanel','WidgetComponent','PlayerController','AudioComponent','AudioMixerBlueprintLibrary','AudioCapture','LevelEditorSubsystem','UnrealEditorSubsystem','PostProcessVolume','SystemLibrary']:
 obj=getattr(u,n,None)
 if not obj:continue
 log(n,[i for i in dir(obj) if any(x in i for x in ('widget','viewport','panel','canvas','screen','library','root','sound','audio','music','pan','playback','blendable','frequency','spectral','fft','draw_','mouse','input_mode','game_world','game_view','slate','filter'))])
log([i for i in dir(u) if 'outer' in i or 'object' in i.lower() and i[0].islower()])
log([i for i in dir(u) if 'Widget' in i and i.endswith('Factory')])
m=u.load_asset('/Game/Loop/Meshes/SM_Bulbs')
log([str(v.material_slot_name) for v in m.static_materials][:45])
log([i for i in dir(u) if 'Input' in i and 'Library' in i])
log(u.GameplayStatics.spawn_sound_at_location.__doc__)

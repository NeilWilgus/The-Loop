import unreal as u
from pathlib import Path
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
f=(root/'Tools'/'uiapi.txt').open('w')
def log(*v):print(*v,file=f,flush=True)
for obj in [u.WidgetBlueprintEditorSubsystem,u.WidgetLibrary,u.UserWidgetFunctionLibrary,u.WidgetBlueprintFactory,u.WidgetTree]:
 log(obj.__name__,[n for n in dir(obj) if not n.startswith('_') and n not in dir(u.Object)])
for n in ['create_widget','add_widget','create_widget_blueprint','create_root_widget','create_widget_in_blueprint','create_widget_in_tree']:
 fn=getattr(u.WidgetBlueprintEditorSubsystem,n,None)
 if fn:log(fn.__doc__[:850])
log(u.WidgetLibrary.create.__doc__)
log([n for n in dir(u) if 'UMG' in n][:35])
log([n for n in dir(u.TextBlock) if n.startswith('set_')])
log([n for n in dir(u) if 'AudioMixer' in n])

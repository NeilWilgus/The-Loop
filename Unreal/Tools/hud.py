import unreal as u
from pathlib import Path
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
f=(root/'Tools'/'hudlog.txt').open('w')
def log(*args):print(*args,file=f,flush=True)
for obj in [u.WidgetBlueprintEditorSubsystem.create_and_add_widget,u.UserWidget.add_to_viewport,u.WidgetLibrary.set_input_mode_game_and_ui_ex,u.new_object,u.AudioComponent.set_low_pass_filter_enabled]:
 log(obj.__doc__.split('\n')[0])
for n in ['TextBlock','Button','Border','CanvasPanelSlot','AudioComponent','AudioMixerLibrary','UserWidget','AudioMixerBlueprintLibrary','AudioMixerBlueprintLibrary','SoundAttenuation']:
 log(n,[k for k in dir(getattr(u,n,None)) if k.startswith(('set_','get_font','on_click','start_analy','get_magnitude','get_phase','get_cached','get_num')) and k not in dir(u.Widget)])
log([k for k in dir(u) if 'Mixer' in k or 'Spectral' in k])
ed=u.get_editor_subsystem(u.WidgetBlueprintEditorSubsystem)
bp=ed.create_widget_blueprint('/Game/Loop/UI','WBP_LoopPlayer',u.UserWidget)
log(bp)
rootinfo=ed.create_and_add_widget(bp,u.CanvasPanel,'LoopCanvas')
log(rootinfo)
ed.toggle_widget_as_variable(bp,rootinfo.widget,True)
log(ed.compile_widget_blueprint(bp))
log(u.EditorAssetLibrary.save_loaded_asset(bp,False))

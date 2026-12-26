import unreal
editor = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
path = '/Game/Maps/TheLoop'
if unreal.EditorAssetLibrary.does_asset_exist(path):
    assert editor.load_level(path)
else:
    assert editor.new_level(path)
    assert editor.save_current_level()
unreal.log('LOOP_MAP_OK ' + unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world().get_path_name())

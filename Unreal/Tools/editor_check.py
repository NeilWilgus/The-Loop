import unreal as u
from loop_music import log
age=0
phase=0
def editor_check(dt):
 global age,phase
 age+=min(dt,.2)
 if age<4:return
 age=0
 phase+=1
 ed=u.get_editor_subsystem(u.LevelEditorSubsystem)
 w=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
 log(('PIE test',phase,w.get_path_name() if w else None))
 if phase in (1,3):ed.editor_request_begin_play()
 elif phase in (2,4):ed.editor_request_end_play()
 else:
  u.unregister_slate_post_tick_callback(test_handle)
  u.SystemLibrary.quit_editor()
test_handle=u.register_slate_post_tick_callback(editor_check)

"""Drive native UMG transitions for Tools/check_shared.cjs in a private room."""
import unreal as u

def exercise(p,log):
 ui=p.panel
 if p.elapsed>125:raise TimeoutError('Shared game check timed out')
 if ui.game_error:raise RuntimeError(ui.game_error)
 if p.phase in (0,2):
  if p.elapsed<1 or ui.game:return
  assert callable(ui.pc.set_mouse_location) and callable(u.WidgetLayoutLibrary.get_mouse_position_on_viewport)
  assert ui.mode=='home' and not p.paused and u.GameplayStatics.get_enable_world_rendering(p.world)
  ui.buttons['Free Roam' if p.phase==0 else 'Automatic Mode']()
  p.phase+=1
 elif p.phase in (1,3):
  if not ui.game or not ui.game.ready:return
  if str(ui.game.browser.get_title_text())!='Loop check passed':return
  assert p.paused and not u.GameplayStatics.get_enable_world_rendering(p.world)
  ui.buttons['Back to Unreal menu']()
  p.phase+=1
 elif p.phase==4 and not ui.game:
  assert ui.mode=='home' and not p.paused and u.GameplayStatics.get_enable_world_rendering(p.world)
  log('SHARED COMPLETE')
  u.SystemLibrary.quit_game(p.world,p.pc,u.QuitPreference.QUIT,False)
  p.phase=5

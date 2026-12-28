import unreal as u
def exercise(p,log):
 if p.elapsed<3+p.phase*.65:return
 i=p.phase;p.phase+=1
 ui=p.panel
 log(('title',i,ui.mode,p.active,p.camera.get_camera_location(),bool(p.show.emblem)))
 if i in (0,4,6,10):u.SystemLibrary.execute_console_command(p.world,'Shot ShowUI')
 if i==0:
  assert p.active and ui.mode=='home' and p.pc.is_move_input_ignored()
  p.initial=p.sound
 if i in (1,3,5,6,7,9):ui.buttons[{1:'About',3:'Back',5:'Settings',6:'Back',7:'Choose Character',9:'Neil'}[i]]()
 if i==10:ui.buttons['Unreal tour']()
 if i==11:
  assert p.sound==p.initial and not p.pc.is_move_input_ignored() and p.walk.skater['name']=='Neil'
  assert not p.show.intro and not p.opening
  u.SystemLibrary.execute_console_command(p.world,'Shot ShowUI')
 if i==12:
  log('TITLE COMPLETE')
  u.SystemLibrary.quit_game(p.world,p.pc,u.QuitPreference.QUIT,False)

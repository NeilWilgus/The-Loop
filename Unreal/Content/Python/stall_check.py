"""Offscreen walkthrough check for each stall, using the normal key handling path."""
import unreal as u
from loop_music import log

def exercise(p,down):
 if p.elapsed<getattr(p,'due',.5):return
 assert len(p.stalls)==5
 i,step=divmod(p.phase,6)
 if i==5:
  log('STALL CHECK COMPLETE')
  p.stall_check=False
  u.SystemLibrary.quit_game(p.world,p.pc,u.QuitPreference.QUIT,False)
  return
 door=p.stalls[i]
 if step in (0,3):
  inside=step==3
  p.panel.change('')
  pos=u.Vector(94 if inside else 314,(door.y-.425)*100,148)
  u.GameplayStatics.get_player_pawn(p.world,0).set_actor_location(pos,False,True)
  p.pc.set_control_rotation(u.Rotator(0,-12,0 if inside else 180))
  p.due=p.elapsed+.3
 elif step in (1,4):
  log(('stall',i,step,p.hint))
  assert p.focus==door.toggle
  p.before=[a.angle for a in p.stalls]
  p.expected=-90 if door.open else -177
  down.add('E')
  p.due=p.elapsed+.8
 else:
  assert abs(door.actor.get_actor_rotation().yaw-p.expected)<.01
  assert all(a.angle==p.before[j] for j,a in enumerate(p.stalls) if i!=j)
  if i==0:u.SystemLibrary.execute_console_command(p.world,'Shot ShowUI')
  p.due=p.elapsed+.15
 p.phase+=1

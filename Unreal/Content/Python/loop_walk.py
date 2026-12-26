"""Keep Unreal's walking view at a constant eye height over the Loop floor."""
import math
import unreal as u
from loop_skaters import tuning

EYE_CM = 69 * 2.54

class Walk:
 def __init__(self,pawn,plan):
  self.pawn=pawn
  self.rink=next(s for s in plan['shapes'] if s['kind']=='Rink')
  self.scene=plan['scene']
  self.movement=pawn.get_movement_component()
  self.offset=pawn.get_actor_eyes_view_point()[0].z-pawn.get_actor_location().z
  self.movement.set_plane_constraint_normal(u.Vector(0,0,1))
  self.movement.set_plane_constraint_enabled(True)
  self.skater=None
  self.profile=None
  pos=pawn.get_actor_location()
  self.move_to(pos.x,pos.y)

 def floor(self,x,y):
  # Work in plan metres. Only the floor, ramp and stage affect eye level.
  L,N,R,S,r=(self.rink[k] for k in ('x','y','u','v','r'))
  depth=self.scene['step']
  ramp=self.scene.get('ramp')
  if ramp and R<=x<=R+ramp['run']:
   lip=min(ramp.get('cornerRadius',0),ramp['run'])
   half=ramp['width']/2
   center=max(N+r+half+lip,min(S-r-half-lip,ramp['centerZ']))
   if x<R+lip:
    half+=lip-math.sqrt(max(0,lip**2-(R+lip-x)**2))
   if abs(y-center)<=half:return -depth*(1-(x-R)/ramp['run'])
  dx=max(L+r-x,0,x-R+r)
  dy=max(N+r-y,0,y-S+r)
  if dx*dx+dy*dy<r*r:return -depth
  if 0<=x<=L+r and S-r<=y<=70:return self.scene.get('stage',{}).get('height',1.2192)
  return 0.

 def height(self,x,y):
  return EYE_CM+100*self.floor(x/100,y/100)-self.offset

 def tune(self,x,y):
  on_rink=self.floor(x/100,y/100)<=-self.scene['step']+.00001
  profile=tuning(self.skater if on_rink else None)
  if profile!=self.profile:
   for key,value in zip(('max_speed','acceleration','deceleration','turning_boost'),profile):
    self.movement.set_editor_property(key,value)
   self.profile=profile

 def move_to(self,x,y):
  self.tune(x,y)
  self.movement.stop_movement_immediately()
  target=u.Vector(x,y,self.height(x,y))
  self.movement.set_plane_constraint_origin(target)
  self.pawn.set_actor_location(target,False,True)

 def update(self):
  pos=self.pawn.get_actor_location()
  self.tune(pos.x,pos.y)
  target=self.height(pos.x,pos.y)
  if abs(pos.z-target)>.001:
   pos.z=target
   self.movement.set_plane_constraint_origin(pos)
   self.pawn.set_actor_location(pos,False,True)

"""Hinged partitions. Pose and interaction bounds come from the placed actors."""
from math import radians, sin, cos
import unreal as u

class StallDoor:
 def __init__(self,actor):
  self.actor=actor
  hinge=actor.get_actor_location()
  self.x,self.y=hinge.x*.01,hinge.y*.01
  self.angle=actor.get_actor_rotation().yaw
  self.open=self.angle < -150
  self.duration=0

 def toggle(self):
  self.open=not self.open
  self.start=self.angle
  self.end=-177 if self.open else -90
  self.duration=max(.12,.64*abs(self.end-self.start)/87)
  self.elapsed=0

 def tick(self,dt):
  if not self.duration:return
  self.elapsed+=dt
  f=min(1,self.elapsed/self.duration)
  self.angle=self.start+(self.end-self.start)*f*f*(3-2*f)
  self.actor.set_actor_rotation(u.Rotator(0,0,self.angle),True)
  if f==1:self.duration=0

 def hit(self,x,y,z,v):
  # Local distances in metres, relative to the top-down hinge position.
  dx,dy=x-self.x,y-self.y
  if abs(dx)>2 or abs(dy)>2.7:return False
  if dx<0 and not -1.1<dy<.25:return False
  # Keep the opening targetable even when the leaf is seen edge-on.
  if abs(v.x)>.001:
   t=-dx/v.x
   across=dy+t*v.y
   if 0<=t<=2 and -.91<across<.06 and .18<z+t*v.z<2.06:return True
   if dx>0 and not (t>=0 and -.91<across<.06):return False
  elif dx>0:return False
  # Also allow looking sideways at the moving panel from inside the stall.
  a=radians(self.angle)
  c,s=cos(a),sin(a)
  normal=v.y*c-v.x*s
  if abs(normal)<.001:return False
  t=(dx*s-dy*c)/normal
  along=(dx+t*v.x)*c+(dy+t*v.y)*s
  return 0<t<=2 and -.04<along<.89 and .18<z+t*v.z<2.06

def find_doors(world):
 doors=[]
 for a in u.GameplayStatics.get_all_actors_of_class(world,u.StaticMeshActor):
  mesh=a.static_mesh_component.get_editor_property('static_mesh')
  if mesh and mesh.get_name()=='SM_StallDoor':doors.append(StallDoor(a))
 return sorted(doors,key=lambda d:d.y)

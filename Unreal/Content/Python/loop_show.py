"""Six-band radial meters, rotating mirror fields and alternating gel sweeps."""
from math import sin,cos,pi,exp,ceil,radians,degrees
import json, unreal as u
def clamp(x):return max(0.,min(1.,x))
def rgb(hexcode):return [(int(hexcode[i:i+2],16)/255)**2.2 for i in (1,3,5)]
class Show:
 def __init__(self,p,root,log):
  self.deck=None;self.eq=[];self.title=None;self.p=p;self.log=log;self.t=0.;self.fade=0.;self.last=-1;self.acc=0.;self.reset()
  self.lamps=[];self.volumes=[];self.bulbs=[];self.mirrors=[];self.sparkle=[];self.fx=[]
  actors=lambda cls:u.GameplayStatics.get_all_actors_of_class(p.world,cls)
  self.gels=[rgb(c) for c in p.plan['scene']['gels']]
  src=json.loads((root/'SourceArt'/'scene.json').read_text('utf8'))
  house={(round(x*100),round(-y*100),round((z-.09)*100)) for l in src['lights'] if l['name'].startswith('House') for x,y,z in [l['xyz']]}
  for a in actors(u.PointLight):
   v=a.get_actor_location();c=a.light_component
   if (round(v.x),round(v.y),round(v.z)) in house:self.lamps.append((c,c.get_editor_property('intensity')))
  for a in actors(u.PostProcessVolume):
   st=a.get_editor_property('settings')
   self.volumes.append((a,st,st.get_editor_property('auto_exposure_bias')))
  self.spots=[];self.intro=[];self.emblem=None
  origins=p.plan['scene']['spotlights']
  for a in actors(u.SpotLight):
   v=a.get_actor_location();c=a.light_component
   i=min(range(len(origins)),key=lambda j:abs(origins[j][0]*100-v.x)+abs(origins[j][2]*100-v.y))
   self.spots.append((a,c,c.get_editor_property('intensity'),i))
  shader=u.load_asset('/Game/Loop/UI/M_RinkReflections')
  for a in actors(u.StaticMeshActor):
   comp=a.static_mesh_component
   mesh=comp.get_editor_property('static_mesh')
   if not mesh:continue
   name=mesh.get_name()
   if p.opening and name=='SM_Disco':
    for i,slot in enumerate(mesh.static_materials):
     if src['materials'].get(str(slot.material_slot_name),{}).get('mask'):
      self.emblem=comp.create_dynamic_material_instance(i)
      self.normal_glow=self.emblem.get_scalar_parameter_value('Glow')
   if name.startswith('SM_Upright_'):
    for i,slot in enumerate(mesh.static_materials):
     n=str(slot.material_slot_name)
     if n.startswith('M_Cab_Ink') or n=='M_Cab_CoinLight':
      mid=comp.create_dynamic_material_instance(i)
      self.sparkle.append((mid,mid.get_scalar_parameter_value('Glow')))
   if name=='SM_DJPlayer':
    for i,slot in enumerate(mesh.static_materials):
     n=str(slot.material_slot_name)
     if n=='Idle':self.deck=comp.create_dynamic_material_instance(i)
     if n.startswith('Level_'):
      band,step=map(int,n.split('_')[1:])
      self.eq.append((comp.create_dynamic_material_instance(i),band,step))
     if n in ('Sleeves','Controls','Idle'):
      mid=self.deck if n=='Idle' else comp.create_dynamic_material_instance(i)
      self.sparkle.append((mid,mid.get_scalar_parameter_value('Glow')*.79))
   if name=='SM_Bulbs':
    for i,slot in enumerate(mesh.static_materials):
     j=int(str(slot.material_slot_name).split('_')[-1])-68
     self.bulbs.append((comp.create_dynamic_material_instance(i),(j//11)%6,j%11))
   if name.startswith('SM_Faceted_mirror'):
    comp.set_mobility(u.ComponentMobility.MOVABLE)
    self.mirrors.append((a,1012.5,[3650.,5775.,4712.5][int(name[-1])-1]))
    for i in range(comp.get_num_materials()):
     mid=comp.create_dynamic_material_instance(i)
     self.sparkle.append((mid,mid.get_scalar_parameter_value('Glow')))
   if name in ('SM_Ceiling','SM_Floor_Epoxy','SM_Walls'):
    for i,slot in enumerate(mesh.static_materials):
     info=src['materials'][str(slot.material_slot_name)]
     if info['name'] not in ('#fffcf7 ice','Ceiling lit','Camel lit','Umber lit'):continue
     mid=comp.create_dynamic_material_instance(i,shader)
     if info['tex']:
      mid.set_texture_parameter_value('Art',u.load_asset('/Game/Loop/Textures/'+info['tex'].split('.')[0]))
      mid.set_scalar_parameter_value('UseArt',1.)
     mid.set_scalar_parameter_value('Rough',info['rough'])
     self.fx.append(mid)
  log(('lighting',len(self.bulbs),len(self.spots),len(self.mirrors),len(self.fx),len(self.lamps)))
  if p.opening:
   for j,(a,c,base,i) in enumerate(self.spots[:3]):
    self.intro.append((a,c,a.get_actor_location(),c.get_editor_property('inner_cone_angle'),c.get_editor_property('outer_cone_angle')))
    a.set_actor_location(u.Vector(160,4400+(-1,1,0)[j]*155,(307,290,58)[j]),False,True)
    c.set_outer_cone_angle(24 if j<2 else 16)
    c.set_inner_cone_angle(7)
 def end_intro(self):
  for a,c,loc,inner,outer in self.intro:
   a.set_actor_location(loc,False,True)
   c.set_outer_cone_angle(outer);c.set_inner_cone_angle(inner)
  self.intro=[]
  if self.emblem:self.emblem.set_scalar_parameter_value('Glow',self.normal_glow)
 def reset(self):
  # Calibrate each band to the recording's loudest 5%, leaving headroom for peaks.
  self.floor=[-23.,-26.,-29.,-32.,-35.,-38.]
  if self.p.meter:
   for i in range(6):
    band=sorted(self.p.meter[i::6])
    self.floor[i]=max(self.floor[i]-16,min(self.floor[i],3-band[len(band)//20]*.5))
  self.ref=self.floor.copy()
  self.level=[0.]*6;self.peak=[0.]*6;self.hold=[0.]*6
 def tick(self,dt):
  self.acc+=dt
  if self.acc<1/60:return
  dt=self.acc;self.acc=0;self.t+=dt;t=self.t;p=self.p
  self.fade=clamp(self.fade+(1 if p.active else -1)*dt/1.8)
  mix=self.fade**2*(3.-2.*self.fade)
  dim=1-(1-mix)*(.35 if p.dim else 1)
  if self.last!=dim:
   self.last=dim
   for a,st,base in self.volumes:
    st.set_editor_property('auto_exposure_bias',base-3.85*dim)
    a.set_editor_property('settings',st)
   for c,base in self.lamps:c.set_intensity(base*(1.-.94*dim))
   for m,base in self.sparkle:m.set_scalar_parameter_value('Glow',base*(1+10*dim))
   for m in self.fx:m.set_scalar_parameter_value('Night',dim)
  angle=t*.106
  for m in self.fx:m.set_scalar_parameter_value('SpinAngle',angle)
  for a,x,y in self.mirrors:
   a.set_actor_location_and_rotation(u.Vector(x-x*cos(angle)+y*sin(angle),y-x*sin(angle)-y*cos(angle),0),u.Rotator(0,0,degrees(angle)),False,True)
  if p.active and p.meter:
   k=min(int(p.cursor*30)*6,len(p.meter)-6)
   for i in range(6):
    db=-p.meter[k+i]*.5
    self.ref[i]=max(self.floor[i],db,self.ref[i]-dt*2.4)
    target=clamp(1+(db-self.ref[i])/27)
    self.level[i]+=(target-self.level[i])*(1-exp(-dt/(.022 if target>self.level[i] else .125)))
    if self.level[i]>=self.peak[i]:self.peak[i]=self.level[i];self.hold[i]=.14
    else:
     self.hold[i]-=dt
     if self.hold[i]<0:self.peak[i]=max(self.level[i],self.peak[i]-1.5*dt)
  if self.deck and p.track and self.title!=p.track:
   self.title=p.track
   self.deck.set_texture_parameter_value('Art',u.load_asset('/Game/Loop/Textures/DJ_Track'+str(p.tracks.index(p.track))))
  for m,band,step in self.eq:
   v=band*5/12;left=int(v);f=v-left
   amp=(1-f)*self.level[left]+f*self.level[min(5,left+1)] if p.active else 0
   m.set_scalar_parameter_value('Glow',.01+clamp(amp*5-step)*(3+12*dim))
  for m,i,k in self.bulbs:
   if not p.bars:power=0
   elif p.active:
    tip=self.peak[i]*11>.5 and k==ceil(self.peak[i]*11)-1
    power=.018+1.14*clamp(self.level[i]*11-k)+(.78 if tip else 0)
   else:power=.075+.925*(.5+.5*cos(t*5.1-k*1.257-i*pi/3))**3
   m.set_scalar_parameter_value('Glow',power*(3.2+20*dim))
  if p.opening and self.emblem:
   self.emblem.set_scalar_parameter_value('Glow',1.5+mix*(12+5*self.level[0]))
  for j,(a,c,base,i) in enumerate(self.spots):
   if j<len(self.intro):
    target=u.Vector(10,4400+110*sin(t*(.75+.19*j)+j*2.1),204+45*cos(t*1.2+j))
    a.set_actor_rotation(u.MathLibrary.find_look_at_rotation(a.get_actor_location(),target),True)
    c.set_light_color(u.LinearColor(*[(.1,.48,1),(1,.04,.35),(.56,.28,1)][j],1))
    c.set_intensity((460+520*self.level[j])*(.08+.92*mix) if p.spot_on else 0)
    continue
   phase=i*2.4;pan=phase+t*(-1 if i%2 else 1)*(.44+.027*i)
   tilt=.85+.095*sin(.47*t+phase)
   a.set_actor_rotation(u.Rotator(0,degrees(tilt)-90,-90-degrees(pan)),True)
   step=t/3.8+i;j=int(step)%len(self.gels)
   f=clamp((step%1-.82)/.18);f=f*f*(3-2*f)
   color=[x+f*(y-x) for x,y in zip(self.gels[j],self.gels[(j+1)%len(self.gels)])]
   c.set_light_color(u.LinearColor(*color,1))
   c.set_intensity(base*(1+4*dim) if p.spot_on else 0)

"""Music transport, DJ shelf picking and preview lifecycle."""
import unreal as u
import json,random,traceback,math,re
from pathlib import Path
from loop_panel import Panel
from loop_skaters import ROSTER,NUMBERS,display_name
root=Path(__file__).resolve().parents[2]
check='-LoopCheck' in u.SystemLibrary.get_command_line()
def log(text):
 with (root/'Saved'/'LoopMusic.log').open('a',encoding='utf8') as f:f.write(str(text)+'\n')
def key(name):
 k=u.Key();k.import_text(name);return k
def clamp(x):return max(0.,min(1.,x))
class RinkMusic:
 def __init__(self):
  self.pc=None;self.sound=None;self.held=set();self.paused=False
  self.elapsed=0.;self.phase=0;self.queue=[];self.track=None;self.active=False
  self.past=[];self.future=[];self.requests=[];self.volume=.35
  self.bars=True;self.spot_on=True;self.dim=False;self.hint='';self.focus=None
  self.cursor=0.;self.meter=b'';self.sources=[]
  self.tracks=json.loads((root/'Content'/'LoopPlaylist.json').read_text('utf8'))
  self.tracks.sort(key=lambda t:t['title'].lower())
  self.plan=json.loads((root.parent/'JSON'/'The Loop - Cafeteria.json').read_text('utf-8-sig'))
  self.keys={n:key(n) for n in ('M','N','R','B','P','L','W','A','S','D','E','O','LeftMouseButton','LeftBracket','RightBracket','Comma','Tab','Four','Six','Seven','Eight','Nine','Up','Down','Left','Right')}
  self.room_check='-RoomCheck' in u.SystemLibrary.get_command_line()
  self.walk_check='-WalkCheck' in u.SystemLibrary.get_command_line()
  self.arcade_check='-ArcadeCheck' in u.SystemLibrary.get_command_line()
  self.keys['Zero']=key('Zero')
  self.keys['Five']=key('Five')
  self.phone_check='-PhoneCheck' in u.SystemLibrary.get_command_line()
  self.stall_check='-StallCheck' in u.SystemLibrary.get_command_line()
  self.skater_check='-SkaterCheck' in u.SystemLibrary.get_command_line()
  self.title_check='-TitleCheck' in u.SystemLibrary.get_command_line()
  self.shared_check='-SharedCheck' in u.SystemLibrary.get_command_line()
  self.opening=not (check or self.room_check or self.walk_check or self.stall_check or self.arcade_check or self.phone_check or self.skater_check)
  for name in ('C','Enter','BackSpace',*NUMBERS):self.keys[name]=key(name)
 def bind(self):
  w=getattr(self,'world',None) or u.find_object(None,'/Game/Maps/TheLoop.TheLoop')
  if not w:return False
  pc=u.GameplayStatics.get_player_controller(w,0)
  if not pc:return False
  pawn=u.GameplayStatics.get_player_pawn(w,0)
  if not pawn:return False
  from loop_walk import Walk
  self.walk=Walk(pawn,self.plan)
  self.world=w;self.pc=pc;self.camera=u.GameplayStatics.get_player_camera_manager(w,0)
  self.speakers=self.plan['scene']['speakers']
  self.pa=u.load_asset('/Game/Loop/UI/PA_Rink')
  self.outputs=[];self.output='Windows default';self.pending=False
  self.output_path=root/'Saved'/'LoopOutput.txt'
  self.preferred=self.output_path.read_text('utf8').strip() if self.output_path.exists() else ''
  self.restore=True;self.notice=''
  self.scan()
  self.panel=Panel(self)
  if not self.skater_check and (check or self.room_check or self.walk_check or self.stall_check or self.arcade_check or self.phone_check):
   self.panel.choose(ROSTER[0])
  self.panel.update()
  log(('HUD ready',self.panel.ui.is_in_viewport(),self.panel.last[:2]))
  from loop_show import Show
  self.show=Show(self,root,log)
  if self.opening:
   self.walk.move_to(236,4320)
   self.pc.set_control_rotation(u.Rotator(0,12,140))
   if self.title_check or self.shared_check:self.volume=.002
   if self.tracks:self.begin()
  from loop_stalls import find_doors
  self.stalls=find_doors(w)
  log(('stall doors',len(self.stalls)))
  if check:
   u.AudioMixerLibrary.start_analyzing_output(w)
   self.max_out=0
  log(('ready',len(self.tracks)))
  return True
 def scan(self):
  try:
   self.devices_cb=u.OnAudioOutputDevicesObtained()
   self.devices_cb.bind_callable(self.devices_ready)
   u.AudioMixerLibrary.get_available_audio_output_devices(self.world,self.devices_cb)
  except Exception:log(traceback.format_exc())
 def devices_ready(self,devices):
  try:
   self.outputs=[(str(d.name),str(d.device_id)) for d in devices]
   self.output=next((str(d.name) for d in devices if d.is_current_device),self.output)
   log(('outputs',[n for n,_ in self.outputs],self.output))
   if self.restore:
    self.restore=False
    self.restore_id=next((d for n,d in self.outputs if n==self.preferred and n!=self.output),None)
  except Exception:log(traceback.format_exc())
 def switch(self,device):
  if self.pending:return
  try:
   self.swap_cb=u.OnCompletedDeviceSwap()
   self.swap_cb.bind_callable(self.swapped)
   self.pending=True;self.notice='Switching output...'
   u.AudioMixerLibrary.swap_audio_output_device(self.world,device,self.swap_cb)
  except Exception:
   self.pending=False
   self.notice='Unable to switch output'
   log(traceback.format_exc())
 def swapped(self,result):
  self.pending=False
  log(('swap',str(result.result)))
  self.output=next((name for name,d in self.outputs if d==result.current_device_id),self.output)
  self.notice='Unable to switch output'
  if result.current_device_id==result.requested_device_id:
   self.notice=''
   if not check:self.output_path.write_text(self.output,'utf8')
  self.scan()
 def adjust(self,delta):
  self.volume=round(clamp(self.volume+delta),3)
  if self.volume==0:self.pause()
 def begin(self):
  if not self.volume:self.volume=.05
  if not self.sound:self.advance()
  elif self.paused:self.pause(False)
 def pause(self,flag=True):
  if not self.sound:return
  self.paused=flag
  for s in self.sources:
   if u.SystemLibrary.is_valid(s):s.set_paused(flag)
 def toggle(self):
  if self.active:self.pause()
  else:self.begin()
 def previous(self):
  if self.past:
   if self.track:self.future.append(self.track)
   self.spin(self.past.pop(),False)
  elif self.track:self.spin(self.track,False)
  else:self.begin()
 def request(self,t,now=False):
  if now or not self.track:
   if t in self.requests:self.requests.remove(t)
   self.future=[];self.spin(t)
  elif self.track!=t and t not in self.requests:self.requests.append(t)
 def advance(self):
  if not self.tracks:return
  if self.requests:return self.spin(self.requests.pop(0))
  if self.future:return self.spin(self.future.pop())
  if not self.queue:
   self.queue=list(self.tracks);random.shuffle(self.queue)
  if len(self.queue)>1 and self.track==self.queue[-1]:self.queue[-1],self.queue[0]=self.queue[0],self.queue[-1]
  self.spin(self.queue.pop())
 def progress(self,sound,pct):
  if not self.paused and 0<pct<1 and sound==self.wave:self.cursor=pct*len(self.meter)/180
 def spin(self,t,remember=True):
  for s in self.sources:
   if u.SystemLibrary.is_valid(s):s.stop()
  self.sources=[];self.sound=None
  if remember and self.track and self.track!=t:self.past=(self.past+[self.track])[-200:]
  self.track=t;self.paused=False;self.cursor=0
  meter=root/'Content'/'Meters'/(t['asset'].split('/')[-1]+'.bands')
  self.meter=meter.read_bytes() if meter.exists() else b''
  self.wave=u.load_asset(t['asset'])
  self.started=self.elapsed
  self.show.reset()
  for x,z,y in self.speakers:
   sound=u.GameplayStatics.spawn_sound_at_location(self.world,self.wave,u.Vector(x*100,y*100,z*100),volume_multiplier=.005 if check else max(.00025,self.volume/8),attenuation_settings=self.pa)
   if sound:
    self.sources.append(sound)
    sound.set_low_pass_filter_enabled(True)
    sound.set_volume_multiplier(.005 if check else max(.00025,self.volume/8))
  if self.sources:
   self.sound=self.sources[0]
   self.sound.on_audio_playback_percent.add_callable(self.progress)
   if not self.volume:self.pause()
   log(('started',t['asset'],len(self.sources)))
 def mix(self,x,y):
  beyond=max(0.,math.hypot(max(5.5-x,0,x-14.75),max(30.25-y,0,y-64.75))-5)
  rest=clamp((5.17-x)/.92) if 5<=y<=14.75 else 0.
  booth=x<5 and 22<y<27.25-.4*x
  gain=(.64 if booth else .29+.71*math.exp(-beyond/7))*(1-.53*rest)
  freq=8500 if booth else 5000+15000*math.exp(-beyond/6)
  freq*=pow(540/freq,rest)
  h=self.camera.get_camera_location().z/100
  weights=[1/(5+(sx-x)**2+(sy-y)**2+(sz-h)**2) for sx,sz,sy in self.speakers]
  total=sum(weights)
  for s,w in zip(self.sources,weights):
   if u.SystemLibrary.is_valid(s):
    s.set_low_pass_filter_frequency(freq)
    # Keep distant speakers above the engine's silent-voice cutoff.
    s.set_volume_multiplier(max(.00025,(.005 if check else self.volume)*gain*w/total))
 def aim(self,x,y,z):
  self.hint='';self.focus=None
  if 0<x<4 and 5<y<14.75:
   v=u.MathLibrary.get_forward_vector(self.camera.get_camera_rotation())
   for door in self.stalls:
    if door.hit(x,y,z,v):
     self.hint='E   '+('Close' if door.open else 'Open')+' stall door'
     self.focus=door.toggle
     break
   return
  if not (0<x<5 and 22<y<27.25-.4*x):return
  self.hint='R   DJ controls and requests'
  v=u.MathLibrary.get_forward_vector(self.camera.get_camera_rotation())
  if v.y<-.01:
   t=(22.46-y)/v.y
   X=x+t*v.x;Z=z+t*v.z
   i=round((X-.59)/.74);j=round((2.116-Z)/.355);idx=i+j*6
   if t>0 and 0<=i<6 and 0<=j<5 and idx<len(self.tracks) and abs(X-.59-i*.74)<.16 and abs(Z-2.116+j*.355)<.16:
    song=self.tracks[idx];self.focus=lambda:self.request(song)
    self.hint=('Playing   ' if song==self.track else 'Queued   ' if song in self.requests else 'Click to request   ')+song['title']
  elif v.y>.01:
   t=(25.176-y-.4*(x-2.61))/(v.y+.4*v.x) if v.y+.4*v.x>.001 else -1
   X=-(x+t*v.x-2.61)*1.077;Z=z+t*v.z
   if t>0 and abs(X)<.42 and 1.215<Z<1.429:
    i=min(3,max(0,int((X+.42)/.21)))
    self.focus=[self.previous,self.begin,self.pause,self.advance][i] if Z>1.32 else self.panel.panel
    self.hint='Click   '+(['Previous','Play','Pause','Next'][i] if Z>1.32 else 'Browse songs')
 def tick(self,dt):
  try:
   if not self.pc and not self.bind():return
   self.elapsed+=min(dt,.1)
   if self.shared_check:
    from shared_check import exercise
    exercise(self,log)
   if self.panel.game:
    self.panel.update()
    return
   if getattr(self,'restore_id',None):
    self.switch(self.restore_id)
    self.restore_id=None
   down={n for n,k in self.keys.items() if self.pc.is_input_key_down(k)}
   if self.stall_check:
    from stall_check import exercise
    exercise(self,down)
   pressed=down-self.held;self.held=down
   if self.skater_check:self.check_skaters()
   if self.title_check:
    from title_check import exercise
    exercise(self,log)
   if self.panel.mode=='pick':
    self.panel.pick_keys(pressed)
    self.panel.update()
    pressed=set()
   elif self.opening:
    self.panel.menu_keys(pressed)
    pressed=set()
   elif 'C' in pressed:
    self.panel.open_picker()
    self.panel.update()
    pressed=set()
   if self.sound is not None and not self.paused and self.elapsed-self.started>.4 and (not u.SystemLibrary.is_valid(self.sound) or
       (self.active and not self.paused and self.elapsed-self.started>.4 and not self.sound.is_playing())):
    self.sound=None
    if self.active:self.advance()
   loc=self.camera.get_camera_location()
   self.walk.update()
   for door in self.stalls:door.tick(min(dt,.1))
   self.aim(loc.x/100,loc.y/100,loc.z/100)
   if 'R' in pressed or 'Tab' in pressed:self.panel.panel()
   if 'O' in pressed:self.panel.audio()
   if 'Six' in pressed:self.jump(0)
   if 'Four' in pressed:self.jump(2)
   if 'Seven' in pressed:self.jump(3)
   if 'Eight' in pressed:self.jump(4)
   if 'Nine' in pressed:self.jump(8)
   if 'Zero' in pressed:self.jump(13)
   if 'Five' in pressed:self.jump(16)
   if 'M' in pressed:self.toggle()
   if 'N' in pressed:self.advance()
   if 'Comma' in pressed:self.previous()
   if 'LeftBracket' in pressed:self.adjust(-.05)
   if 'RightBracket' in pressed:self.adjust(.05)
   if 'B' in pressed:self.dim=not self.dim
   if 'L' in pressed:self.bars=not self.bars
   if 'P' in pressed:self.spot_on=not self.spot_on
   if self.panel.mode in ('bar','') and pressed.intersection(('W','A','S','D','Up','Down','Left','Right')):
    if self.panel.mode:self.panel.change('')
    if not self.track:self.begin()
   if not self.panel.mode and ('LeftMouseButton' in pressed or 'E' in pressed):
    if self.focus:self.focus()
    elif 'LeftMouseButton' in pressed and not self.track:self.begin()
   if self.room_check or self.arcade_check or self.phone_check:self.check_rooms()
   elif self.walk_check:self.check_walk()
   elif check:self.exercise()
   self.panel.update()
   self.active=bool(self.sound and not self.paused and self.sound.is_playing())
   if self.active:
    self.cursor+=dt
    self.mix(loc.x/100,loc.y/100)
   self.show.tick(min(dt,.1))
  except Exception:
   log(traceback.format_exc())
   self.failed=True
   if hasattr(self,'handle'):u.unregister_slate_post_tick_callback(self.handle)
   if (check or self.stall_check or self.walk_check or self.skater_check or self.title_check or self.shared_check) and self.pc:u.SystemLibrary.quit_game(self.world,self.pc,u.QuitPreference.QUIT,False)
 def check_skaters(self):
  if self.elapsed<.5*(self.phase+1):return
  i=self.phase;self.phase+=1
  if i==0:
   assert self.panel.mode=='pick' and not self.walk.skater and self.pc.is_move_input_ignored()
   assert all(self.panel.portraits.values()) and len(self.panel.portraits)==min(len(NUMBERS),len(ROSTER))
   u.SystemLibrary.execute_console_command(self.world,'Shot ShowUI')
  elif i<=2*len(ROSTER) and i%2:
   j=i//2
   assert self.panel.portraits[ROSTER[j]['name']]
   if j%2:self.panel.pick_keys({NUMBERS[j%len(NUMBERS)]})
   else:self.panel.buttons[display_name(ROSTER[j])]()
  elif i<=2*len(ROSTER):
   r=ROSTER[i//2-1]
   assert self.walk.skater==r and not self.pc.is_move_input_ignored()
   self.jump(2)
   speed=self.walk.movement.get_editor_property('max_speed')
   log(('Skater',r['name'],speed,self.walk.profile))
   assert speed==185+62*r['speed']
   self.walk.move_to(2240,6187.5)
   assert self.walk.movement.get_editor_property('max_speed')==210
   if i<2*len(ROSTER):
    self.panel.open_picker()
    if (i//2)%len(NUMBERS)==0:self.panel.pick_keys({'Right'})
  else:
   log('SKATERS COMPLETE')
   u.SystemLibrary.quit_game(self.world,self.pc,u.QuitPreference.QUIT,False)
 def jump(self,index):
  x,y,pitch,yaw=[(204,2356,-12,72),(234,2420,-8,-90),(1012.5,2870,3,86),
    (448,766,-14,178),(451,1250,-14,185),(338,686,-17,-90),
    (319,801,-24,134),(238,690,-33,180),
    (242,1768,-19,-90),(77,1696,-25,-60),(150,1642,-40,-90),
    (219,1693,-22,155),(278,1689,-25,-58),(2262,2169,-25,0),
    (2351,2125,-41,0),(2340,2213,-37,0),
    (2388,1212,-25,-20),(2425,1180,-26,0),(2302,1266,-12,0)][index]
  self.walk.move_to(x,y)
  self.pc.set_control_rotation(u.Rotator(0,pitch,yaw))
  self.panel.change('')
 def check_walk(self):
  if self.elapsed<.6*(self.phase+1):return
  loc=self.camera.get_camera_location()
  log(('WalkCheck',self.phase,loc.x,loc.y,loc.z,self.walk.offset))
  expected=[154.94,175.26,154.94,165.10,175.26,175.26,154.94]
  assert abs(loc.z-expected[self.phase])<.05
  if self.phase==0:self.jump(3)
  if self.phase==1:self.walk.move_to(1900,6187.5)
  if self.phase==2:self.walk.move_to(2096.92,6187.5)
  if self.phase==3:self.walk.move_to(2240,6187.5)
  if self.phase==4:
   self.pc.set_control_rotation(u.Rotator(0,70,0))
   self.walk.pawn.add_movement_input(u.Vector(0,0,1),1.,True)
  if self.phase==5:self.jump(2)
  if self.phase==6:
   log('WALK COMPLETE')
   u.SystemLibrary.quit_game(self.world,self.pc,u.QuitPreference.QUIT,False)
  self.phase+=1
 def check_rooms(self):
  if self.elapsed<.5+1.35*self.phase:return
  if self.phone_check:
   if self.phase==6:u.SystemLibrary.quit_game(self.world,self.pc,u.QuitPreference.QUIT,False)
   elif self.phase%2==0:self.jump(16+self.phase//2)
   else:u.SystemLibrary.execute_console_command(self.world,'Shot')
   self.phase+=1
   return
  if self.arcade_check and self.phase==16:
   self.jump(9)
   self.dim=True
  elif self.phase==(18 if self.arcade_check else 10):
   u.SystemLibrary.quit_game(self.world,self.pc,u.QuitPreference.QUIT,False)
  elif self.phase%2==0:self.jump((8 if self.arcade_check else 3)+self.phase//2)
  else:u.SystemLibrary.execute_console_command(self.world,'Shot')
  self.phase+=1
 def exercise(self):
  if self.elapsed>.5:
   vals=u.AudioMixerLibrary.get_magnitude_for_frequencies(self.world,list(range(50,3000,50)))
   self.max_out=max(self.max_out,max(vals,default=0))
  times=[1,2,5,6,7,8,9,11,12,14,15]
  if self.phase>=len(times) or self.elapsed<times[self.phase]:return
  i=self.phase;self.phase+=1
  log(('mixer peak',self.max_out))
  self.max_out=0
  log(('test',i,self.active,self.cursor,[round(x,2) for x in self.show.level]))
  if i in (0,2,4,9):u.SystemLibrary.execute_console_command(self.world,'Shot ShowUI')
  if i==1:
   # Exercise the same callback used by the visible Play music button.
   self.panel.buttons['M   Play music']()
   if '-DeckCheck' in u.SystemLibrary.get_command_line():self.jump(0)

  if i==3:
   if '-DeckCheck' in u.SystemLibrary.get_command_line():self.jump(1)
   else:self.panel.buttons['R   Requests']()
  if i==5:
   self.request(self.tracks[4] if self.track!=self.tracks[4] else self.tracks[6])
   self.expected=self.requests[0]
  if i==6:
   self.advance()
   assert self.track==self.expected and not self.requests
  if i==7:self.previous()
  if i==8:self.pause();self.panel.change('')
  if i==10:
   log('CHECK COMPLETE')
   u.SystemLibrary.quit_game(self.world,self.pc,u.QuitPreference.QUIT,False)
def start():
 global player
 log('initializing')
 try:
  player=RinkMusic()
  player.handle=u.register_slate_post_tick_callback(player.tick)
 except Exception:log(traceback.format_exc())

def watch_editor():
 # Never modify the editor's design world. Rebind for each Play session.
 current=None
 def update(dt):
  nonlocal current
  try:
   w=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_game_world()
   if not w or not w.get_path_name().startswith('/Game/Maps/UEDPIE_') or not w.get_name().endswith('TheLoop'):
    if current and getattr(current,'panel',None) and current.panel.game:current.panel.game.stop_server()
    current=None
    return
   if current is None or current.world!=w:
    current=RinkMusic()
    current.world=w
   if not getattr(current,'failed',False):current.tick(dt)
  except Exception:
   log(traceback.format_exc())
   u.unregister_slate_post_tick_callback(handle)
 handle=u.register_slate_post_tick_callback(update)



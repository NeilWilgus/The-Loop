"""Unreal viewport controls. Layout uses logical viewport units, independent of DPI."""
import unreal as u
from math import ceil
from loop_skaters import DIRECTORY,ROSTER,NUMBERS,display_name
C=u.LinearColor
ink=C(.011,.009,.021,.97)
wine=C(.045,.034,.072,1)
gold=C(1,.59,.19,1)
mint=C(.26,1,.71,1)
pale=C(.97,.95,1,1)
soft=C(.68,.62,.78,1)
def crop(s,n):return s if len(s)<=n else s[:n-1]+'…'
class Panel:
 def __init__(self,player):
  self.p=player;self.pc=player.pc;self.world=player.world
  self.ui=u.new_object(u.load_class(None,'/Game/Loop/UI/WBP_LoopPlayer.WBP_LoopPlayer_C'),outer=self.pc)
  self.ui.set_owning_player(self.pc);self.ui.add_to_viewport(15)
  self.canvas=self.ui.get_editor_property('LoopCanvas')
  self.tree=self.canvas.get_outer()
  self.page=0;self.mode='';self.last=None;self.refs=[];self.actions=[]
  self.portraits={}
  self.game=None;self.game_error=''
  self.first=0
  self.start_after_pick=False
  if player.opening:
   self.lock()
   self.change('home')
  else:self.open_picker()
 def lock(self):
  self.pc.set_ignore_move_input(True)
  self.pc.set_ignore_look_input(True)
  self.p.walk.movement.stop_movement_immediately()
 def unlock(self):
  self.pc.set_ignore_move_input(False)
  self.pc.set_ignore_look_input(False)
 def play(self,automatic):
  if self.game or not self.p.opening:return
  from loop_shared import SharedGame
  try:
   self.game=SharedGame(self,automatic)
  except (OSError,RuntimeError) as error:
   from loop_music import log
   log(('Shared game unavailable',str(error)))
   self.game_error=str(error)[:70]
   self.last=None
   return
  self.game_error=''
  self.resume_music=bool(self.p.sound and not self.p.paused)
  self.p.pause()
  self.change('shared')
 def leave_game(self):
  if not self.game:return
  self.game.close()
  self.game=None
  self.home()
  if self.resume_music:self.p.begin()
 def start_game(self):
  if not self.p.opening:return
  if not self.p.walk.skater:
   self.start_after_pick=True
   self.open_picker()
   return
  self.p.opening=False
  self.p.show.end_intro()
  self.p.walk.move_to(2900,1430)
  self.pc.set_control_rotation(u.Rotator(0,-3,-132))
  self.unlock()
  self.change('')
 def home(self):
  self.start_after_pick=False
  self.change('home')
 def menu_keys(self,pressed):
  if 'BackSpace' in pressed:
   if self.mode=='audio':self.audio()
   else:self.home()
  elif self.mode=='home':
   if 'Enter' in pressed:self.play(False)
   elif 'C' in pressed:self.open_picker()
   elif 'M' in pressed:self.p.toggle()
   elif 'N' in pressed:self.p.advance()
 def open_picker(self):
  if self.mode=='pick':return
  self.return_mode='bar' if not self.p.walk.skater or self.mode=='bar' else ''
  if not self.p.opening:self.lock()
  self.change('pick')
 def choose(self,entry):
  if self.mode!='pick':return
  self.p.walk.skater=entry
  self.p.walk.update()
  if self.p.opening:
   if self.start_after_pick:self.start_game()
   else:self.home()
   return
  self.unlock()
  self.change(self.return_mode)
 def flip(self,direction):
  self.first=(self.first+direction*4)%(4*ceil(len(ROSTER)/4))
 def pick_keys(self,pressed):
  if self.p.opening and 'BackSpace' in pressed:return self.home()
  if 'Left' in pressed:self.flip(-1)
  if 'Right' in pressed:self.flip(1)
  for i,key in enumerate(NUMBERS):
   if key in pressed and self.first+i<len(ROSTER):
    self.choose(ROSTER[self.first+i])
    break
 def picker(self,W,H):
  scale=min(W/1360,H/820,1.22)
  ox=(W-1280*scale)/2
  oy=(H-760*scale)/2
  def rect(x,y,w,h,c):
   self.box(ox+x*scale,oy+y*scale,w*scale,h*scale,c)
  def label(msg,x,y,w,size,color=pale):
   self.text(msg,ox+x*scale,oy+y*scale,w*scale,max(6,round(size*scale)),color)
  def button(x,y,w,h,msg,fn,c):
   self.btn(ox+x*scale,oy+y*scale,w*scale,h*scale,msg,fn,True,c,round((19 if w>200 else 12)*scale))
  self.box(0,0,W,H,C(.006,.003,.021,.91))
  label('THE LOOP    /    VALPARAISO, IN    /    1988',8,3,820,15,gold)
  label('Choose your skater',6,32,920,38)
  if self.p.opening:button(1110,41,155,46,'Back',self.home,gold)
  else:label('Click a card or press 1 – 4',945,57,340,16,soft)
  for i,r in enumerate(ROSTER[self.first:self.first+4]):
   name=r['name'];x=8+320*i
   c=C(*[(int(r['color'][j:j+2],16)/255)**2.2 for j in (0,2,4)],1)
   rect(x,118,304,558,C(.023,.016,.052,1))
   rect(x,118,304,236,C(c.r*.105,c.g*.105,c.b*.105,1))
   rect(x,118,304,5,c)
   if name not in self.portraits:
    path=DIRECTORY/(name+'.png')
    self.portraits[name]=u.RenderingLibrary.import_file_as_texture2d(self.world,str(path)) if path.exists() else None
   tex=self.portraits[name]
   if tex:
    pic=u.new_object(u.Image,outer=self.tree)
    pic.set_brush_from_texture(tex,False)
    pic.set_visibility(u.SlateVisibility.HIT_TEST_INVISIBLE)
    self.place(pic,ox+(x+37)*scale,oy+124*scale,230*scale,230*scale)
   label('0'+str(i+1),x+15,135,50,16,c)
   label(r['skates'].upper()+' SKATES',x+19,369,225,14,c)
   if self.p.walk.skater==r:label('YOU',x+243,369,58,14,mint)
   for row,k in enumerate(('speed','style','smoothness')):
    y=410+row*56
    label(k.title(),x+19,y,221,15)
    label(str(r[k])+' / 5',x+235,y,69,14,soft)
    for j in range(5):rect(x+20+j*54,y+30,49,8,c if j<r[k] else C(.095,.073,.155,1))
   select=lambda entry=r:self.choose(entry)
   self.btn(ox+x*scale,oy+118*scale,304*scale,558*scale,'',select,False,C(0,0,0,0))
   button(x+18,596,268,58,display_name(r),select,c)
  label('Speed sets your pace.     Style sharpens turns.     Smoothness extends your glide.',8,701,1030,16,soft)
  if len(ROSTER)>4:
   button(1040,694,103,42,'Previous',lambda:self.flip(-1),gold)
   button(1154,694,114,42,'Next',lambda:self.flip(1),gold)
 def change(self,mode):
  self.mode=mode
  self.pc.set_editor_property('show_mouse_cursor',bool(mode))
  if mode:
   u.WidgetLibrary.set_input_mode_game_and_ui_ex(self.pc,None,u.MouseLockMode.DO_NOT_LOCK,False,False)
  else:
   u.WidgetLibrary.set_input_mode_game_only(self.pc)
   u.WidgetLibrary.set_focus_to_game_viewport()
  self.last=None
 def panel(self):
  self.change('library' if self.mode!='library' else '')
 def audio(self):
  if self.mode=='audio':self.change(self.back)
  else:
   self.back=self.mode
   self.p.scan()
   self.change('audio')
 def place(self,obj,x,y,w,h):
  s=self.canvas.add_child_to_canvas(obj)
  s.set_position(u.Vector2D(x,y));s.set_size(u.Vector2D(w,h))
  self.refs.append(obj)
  return obj
 def box(self,x,y,w,h,c):
  b=u.new_object(u.Border,outer=self.tree)
  b.set_brush_color(c)
  b.set_visibility(u.SlateVisibility.HIT_TEST_INVISIBLE)
  return self.place(b,x,y,w,h)
 def text(self,msg,x,y,w,size=14,col=pale,button=None):
  t=u.new_object(u.TextBlock,outer=self.tree)
  t.set_text(str(msg));t.set_font_size(size)
  color=u.SlateColor()
  color.set_editor_property('specified_color',col)
  t.set_color_and_opacity(color)
  t.set_visibility(u.SlateVisibility.HIT_TEST_INVISIBLE)
  if button:button.set_content(t)
  else:self.place(t,x,y,w,size*2+6)
  return t
 def btn(self,x,y,w,h,label,fn,hot=False,color=None,size=13):
  b=u.new_object(u.Button,outer=self.tree)
  b.set_background_color(color if color is not None else gold if hot else C(.17,.12,.26,1))
  b.set_editor_property('is_focusable',False)
  self.text(label,0,0,w,size,ink if hot else pale,b)
  def click():self.actions.append(fn)
  self.refs.append(click)
  if label:self.buttons[label]=click
  b.on_clicked.add_callable(click)
  self.place(b,x,y,w,h)
 def turn(self,by):
  self.page+=by
 def update(self):
  todo,self.actions=self.actions,[]
  for fn in todo:fn()
  p=self.p
  size=u.WidgetLayoutLibrary.get_viewport_size(self.world)
  scale=u.WidgetLayoutLibrary.get_viewport_scale(self.world)
  W,H=round(size.x/scale),round(size.y/scale)
  if W<200 or H<100:return
  if self.game:
   self.game.update(W,H)
   return
  if self.mode=='pick':
   state=(W,H,'pick',self.first)
   if self.last!=state:
    self.canvas.clear_children();self.refs=[];self.buttons={}
    self.picker(W,H)
    self.last=state
   return
  title=p.track['title'] if p.track else str(len(p.tracks))+' tracks on shuffle     /     6   DJ booth     4   Rink'
  state=(W,H,title,p.active,self.mode,self.page,round(p.volume*100),str(p.requests),p.hint,p.bars,p.spot_on,p.dim)
  state+=(p.output,p.notice,tuple(p.outputs))
  if state==self.last:
   if self.mode=='home' and hasattr(p,'show'):
    for j,(slot,x,y,s) in enumerate(self.meters):
     h=(4+19*p.show.level[j])*s
     slot.set_size(u.Vector2D(8*s,h));slot.set_position(u.Vector2D(x,y-h))
   return
  self.last=state;self.canvas.clear_children();self.refs=[];self.buttons={}
  if self.mode in ('bar',''):
   self.box(18,18,224,42,ink)
   self.text(display_name(p.walk.skater)+'     /     C   Skaters',32,26,200,14,mint)
  if self.mode in ('home','settings','about'):
   from loop_title import draw
   draw(self,W,H)
  elif self.mode=='audio':
   w=min(820,W-40);h=210+len(p.outputs)*54;x=(W-w)/2;y=(H-h)/2
   self.box(0,0,W,H,C(.003,.002,.01,.65))
   self.box(x,y,w,h,ink);self.box(x,y,w,4,gold)
   self.text('THE LOOP    /    AUDIO OUTPUT',x+24,y+20,500,18,gold)
   self.btn(x+w-147,y+14,120,40,'O   Back',self.audio)
   self.text(p.notice or 'Playing through   '+p.output,x+24,y+70,w-48,15,mint)
   for i,(name,device) in enumerate(p.outputs):
    self.btn(x+24,y+114+54*i,w-48,46,name,lambda d=device:p.switch(d),name==p.output)
   self.btn(x+24,y+h-72,150,42,'Pause' if p.active else 'Play music',p.toggle,True)
   self.btn(x+186,y+h-72,130,42,'Refresh',p.scan)
   self.volume(x+w-230,y+h-70)
  elif self.mode=='library':
   h=min(H-60,800);w=min(W-60,1000);x=(W-w)/2;y=(H-h)/2
   self.box(0,0,W,H,C(.003,.002,.01,.6))
   self.box(x,y,w,h,ink);self.box(x,y,w,4,gold)
   self.text('THE LOOP    /    DJ BOOTH',x+26,y+17,350,18,gold)
   self.text('6   Visit DJ booth      4   Visit rink',x+368,y+22,340,13,soft)
   self.btn(x+w-170,y+14,145,38,'R   Back to rink',lambda:self.change(''))
   self.text(('Playing   ' if p.active else 'Paused   ' if p.track else '')+crop(title,70),x+26,y+59,w-52,16,mint)
   for i,(label,fn) in enumerate([('Previous',p.previous),('Play',p.begin),('Pause',p.pause),('Next',p.advance)]):
    self.btn(x+26+i*109,y+99,102,39,label,fn,i==1)
   self.volume(x+w-245,y+99)
   self.btn(x+470,y+99,204,39,'O   Audio output',self.audio)
   info='Next request   '+crop(p.requests[0]['title'],52)+'   (+'+str(len(p.requests)-1)+')' if p.requests else 'Request a song to play next, or choose Play now.'
   self.text(info,x+26,y+151,w-55,14,soft)
   count=max(1,int((h-260)/48));pages=ceil(len(p.tracks)/count);self.page%=pages
   for i,t in enumerate(p.tracks[self.page*count:(self.page+1)*count]):
    yy=y+189+i*48
    self.box(x+20,yy,w-40,45,wine if i%2==0 else C(.027,.019,.045,1))
    self.text('%02d'%(self.page*count+i+1),x+32,yy+10,45,13,gold)
    self.text(crop(t['title'],int((w-335)/10)),x+76,yy+9,w-310,14,mint if t==p.track else pale)
    self.btn(x+w-254,yy+4,104,36,'Play now',lambda t=t:p.request(t,True))
    self.btn(x+w-142,yy+4,114,36,'Queued' if t in p.requests else 'Request',lambda t=t:p.request(t))
   self.btn(x+25,y+h-54,90,36,'<  Back',lambda:self.turn(-1))
   self.text(str(self.page+1)+' / '+str(pages),x+133,y+h-47,74)
   self.btn(x+206,y+h-54,90,36,'More  >',lambda:self.turn(1))
   for j,(txt,k) in enumerate([('House','dim'),('Bars','bars'),('Spots','spot_on')]):
    self.btn(x+w-400+j*126,y+h-54,118,36,txt+' '+('dim' if p.dim else 'up') if j==0 else txt+(' on' if getattr(p,k) else ' off'),lambda k=k:setattr(p,k,not getattr(p,k)))
  elif self.mode=='bar':
   w=min(990,W-40);x=(W-w)/2;y=H-142
   self.box(x,y,w,116,ink);self.box(x,y,5,116,gold)
   self.text('THE LOOP',x+24,y+13,160,16,gold)
   self.text(crop(title,int((w-210)/11)),x+174,y+14,w-190,15,mint)
   self.btn(x+w-441,y-52,441,44,'O   Output   /   '+crop(p.notice or p.output,37),self.audio)
   self.btn(x+23,y+56,114,42,'Previous',p.previous)
   self.btn(x+145,y+56,139,42,'M   Pause' if p.active else 'M   Play music',p.toggle,True)
   self.btn(x+292,y+56,98,42,'N   Next',p.advance)
   self.btn(x+398,y+56,146,42,'R   Requests',self.panel)
   if w>910:self.volume(x+563,y+58)
   self.btn(x+w-174,y+56,150,42,'Walk   /   WASD',lambda:self.change(''))
  else:
   w=min(W-32,880);x=(W-w)/2;y=H-65
   self.box(x,y,w,43,ink)
   self.text('M   '+('Pause' if p.active else 'Play')+'      N   Next      R   DJ & requests',x+15,y+9,342,13,gold)
   self.text(crop(title,int((w-375)/9)),x+362,y+9,w-370,13,pale)
   if p.hint:
    self.box(W/2-290,H/2+35,580,42,ink)
    self.text(crop(p.hint,60),W/2-273,H/2+44,556,14,mint)
   self.box(W/2-2,H/2-2,4,4,pale)
 def volume(self,x,y):
  self.btn(x,y,41,38,'-',lambda:self.p.adjust(-.05))
  self.text('Vol  %d%%'%round(self.p.volume*100),x+56,y+7,110,13)
  self.btn(x+159,y,41,38,'+',lambda:self.p.adjust(.05))

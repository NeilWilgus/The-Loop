"""Front desk, before the player steps into the lobby."""
from loop_panel import C,ink,gold,pale,mint,soft,crop
from loop_skaters import display_name
pink=C(1,.058,.36,1)
cyan=C(.08,.82,1,1)
purple=C(.49,.19,1,1)
dark=C(.009,.005,.033,.93)
def draw(ui,W,H):
 p=ui.p
 home=ui.mode=='home'
 s=min(W/1360,H/795,1.65)
 left=.044*W if home else W/2-403*s
 top=H/2-(335 if home else 275)*s
 def box(x,y,w,h,c):ui.box(left+x*s,top+y*s,w*s,h*s,c)
 def label(msg,x,y,w,sz=16,c=pale):ui.text(msg,left+x*s,top+y*s,w*s,round(sz*s),c)
 def button(msg,x,y,w,h,fn,color=None,sz=17):
  ui.btn(left+x*s,top+y*s,w*s,h*s,msg,fn,bool(color),color or C(.14,.082,.25,1),round(sz*s))
 if home:
  for j in range(44):
   ui.box(round(j*W*.011),0,round((j+1)*W*.011)-round(j*W*.011),H,C(.005,.002,.024,.91*(1-j/44)**.7))
  for j,c in enumerate((cyan,purple,pink,gold)):box(2+j*78,17,73,6,c)
  label('THE LOOP',0,31,465,54)
  label('FAMILY SKATING CENTER',4,119,430,19,cyan)
  label('VALPARAISO, IN    /    1988',5,161,430,14,soft)
  button('Free Roam',2,215,208,55,lambda:ui.play(False),cyan,20)
  button('Automatic Mode',222,215,242,55,lambda:ui.play(True),mint,19)
  label('Full game  /  Shared rink',4,280,445,14,soft)
  button('Unreal tour',2,334,208,51,ui.start_game)
  button('Choose Character',222,334,242,51,ui.open_picker)
  button('Settings',2,396,208,47,lambda:ui.change('settings'))
  button('About',222,396,242,47,lambda:ui.change('about'))
  label('Tour as  '+display_name(p.walk.skater) if p.walk.skater else 'Native tour  /  Choose a skater',4,455,450,14,mint if p.walk.skater else soft)
  if ui.game_error:label(ui.game_error,4,495,620,13,gold)
  box(2,543,462,113,dark);box(2,543,5,113,pink)
  label('NOW PLAYING' if p.active else 'PAUSED' if p.track else 'MUSIC',22,555,225,13,pink)
  label(crop(p.track['title'],38) if p.track else 'No tracks available',22,581,435,15)
  label('M   Pause' if p.active else 'M   Play',22,617,125,13,soft)
  label('N   Next song',149,617,180,13,soft)
  ui.meters=[]
  for j in range(6):
   box(367+j*13,562,8,14,[cyan,purple,pink,gold,mint,cyan][j])
   ui.meters.append((ui.refs[-1].slot,left+(367+j*13)*s,top+577*s,s))
  return
 ui.box(0,0,W,H,C(.005,.003,.025,.73))
 box(0,0,806,550,dark)
 for i,c in enumerate((cyan,purple,pink,gold)):box(i*201.5,0,201.5,6,c)
 label('THE LOOP    /    1988',38,38,480,16,cyan)
 button('Back',630,33,138,46,ui.home,cyan)
 if ui.mode=='about':
  label('About The Loop',36,88,690,32)
  for j,(head,body,more) in enumerate([
   ('A Friday night in Valparaiso','This is Neil’s memory of skating with friends in the late ’80s','at The Loop, 601 Wall Street, Valparaiso, Indiana.'),
   ('From memory to a floor plan','Aerial measurements set the scale. Neil sketched the rooms','from memory. Old photos, flyers and passes filled in the details.'),
   ('Building the rink','A browser prototype helped test the layout. Blender shaped the','models. Unreal Engine brings the rink, lights and music to life.')]):
   y=163+j*118
   label(head,40,y,725,18,gold)
   label(body,40,y+35,730,16);label(more,40,y+64,730,16)
 else:
  label('Settings',36,88,600,32)
  label('Music volume',40,175,270,18)
  button('–',495,163,60,50,lambda:p.adjust(-.05))
  label(str(round(100*p.volume))+'%',578,175,116,18,mint)
  button('+',701,163,60,50,lambda:p.adjust(.05))
  button('Pause music' if p.active else 'Play music',40,238,212,52,p.toggle)
  button('Next song',265,238,199,52,p.advance)
  button('Audio output',478,238,283,52,ui.audio)
  label('Rink lighting',40,328,510,18,cyan)
  for j,(name,key) in enumerate([('Light bars','bars'),('Spotlights','spot_on')]):
   on=getattr(p,key)
   button(name+('   ON' if on else '   OFF'),40+365*j,381,355,60,lambda k=key:setattr(p,k,not getattr(p,k)),mint if on else None)
  label('Changes apply for this session.',40,475,720,15,soft)


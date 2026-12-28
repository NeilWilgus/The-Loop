"""Run the shared game in an Unreal viewport, without launching a desktop browser."""
from http.client import HTTPConnection
from pathlib import Path
import errno,socket,sys,threading,time
import unreal as u

root=Path(__file__).resolve().parents[3]

def local_room():
 # Only look on this PC. Never send inputs to an arbitrary discovered LAN device.
 try:
  with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as route:
   route.connect(('192.0.2.1',80))
   host=route.getsockname()[0]
 except OSError:
  return None
 conn=HTTPConnection(host,8080,timeout=.5)
 try:
  conn.request('GET','/')
  response=conn.getresponse()
  if response.status==200 and b'<script src="/rink.js"></script>' in response.read(65536):
   return 'http://'+host+':8080/'
 except (ConnectionRefusedError,TimeoutError):
  return None
 finally:conn.close()
 return None

class SharedGame:
 def __init__(self,panel,automatic):
  self.panel=panel
  self.browser=None
  self.server=None
  self.ready=False
  self.url=None if panel.p.shared_check else local_room()
  if not self.url:
   if not (root/'web-dist'/'index.html').is_file():
    raise RuntimeError('Run Preview The Loop in Unreal.cmd to build the game first.')
   sys.path.insert(0,str(root/'walkthrough-source'))
   try:
    from serve import Page,ThreadingHTTPServer,Rink
   finally:sys.path.pop(0)
   class PrivateRoom(Page):
    rink=Rink()
   port=0 if panel.p.shared_check else 8080
   try:
    self.server=ThreadingHTTPServer(('127.0.0.1',port),PrivateRoom)
   except OSError as error:
    # Windows also reports WSAEACCES for an exclusively bound port.
    if not port or error.errno not in (errno.EADDRINUSE,errno.EACCES):raise
    self.server=ThreadingHTTPServer(('127.0.0.1',0),PrivateRoom)
   threading.Thread(target=self.server.serve_forever,args=(.05,),daemon=True).start()
   self.url='http://127.0.0.1:'+str(self.server.server_port)+'/'
  self.url+='?unreal='+('auto' if automatic else 'free')

 def console(self,message,source,line):
  from loop_music import log
  if message=='Loop:center':
   ui=self.panel
   if self.ready and self.browser and self.browser.has_focused_descendants() and not ui.p.shared_check:
    w,h=self.size
    pos=u.WidgetLayoutLibrary.get_mouse_position_on_viewport(ui.world)
    if 0<=pos.x<w and 38<=pos.y<h:
     scale=u.WidgetLayoutLibrary.get_viewport_scale(ui.world)
     ui.pc.set_mouse_location(round(w*scale/2),round((h+38)*scale/2))
   return
  if message=='Loop:ready' and self.browser:
   self.ready=True
   self.browser.set_keyboard_focus()
  if message.startswith('Loop:') or (not self.ready and 'Program Info Log:' not in message):
   log(('Shared',message[:300],line))

 def update(self,w,h):
  ui=self.panel
  if not self.browser:
   ui.canvas.clear_children();ui.refs=[];ui.buttons={}
   self.browser=u.new_object(u.WebBrowser,outer=ui.tree)
   self.browser.on_console_message.add_callable(self.console)
   self.browser.set_editor_property('InitialURL',self.url)
   ui.place(self.browser,0,38,w,h-38)
   ui.btn(6,3,190,31,'Back to Unreal menu',ui.leave_game,True)
   ui.text('Private rink' if self.server else 'Shared LAN rink',215,7,220,14)
   ui.text('Esc: release mouse   |   Click rink: resume look',450,7,410,14)
   u.WidgetLibrary.set_input_mode_ui_only_ex(ui.pc,self.browser,u.MouseLockMode.DO_NOT_LOCK,True)
   self.rendering=u.GameplayStatics.get_enable_world_rendering(ui.world)
   u.GameplayStatics.set_enable_world_rendering(ui.world,False)
   self.started=time.monotonic()
   self.size=(w,h)
  if self.size!=(w,h):
   self.browser.slot.set_size(u.Vector2D(w,h-38))
   self.size=(w,h)
  if not self.ready and time.monotonic()-self.started>45:
   ui.game_error='Game failed to load. Check Saved/LoopMusic.log.'
   ui.leave_game()

 def stop_server(self):
  if self.server:
   self.server.shutdown()
   self.server.server_close()
   self.server=None

 def close(self):
  if self.browser:
   self.browser.load_url('about:blank')
   self.browser.remove_from_parent()
   u.GameplayStatics.set_enable_world_rendering(self.panel.world,self.rendering)
   self.browser=None
  self.stop_server()

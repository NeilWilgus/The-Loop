"""Discover browser audio inside Music, without following linked folders or files."""
from pathlib import Path
from http.cookies import SimpleCookie, CookieError
import json, os, re, secrets, time, threading
from urllib.parse import urlsplit

folder=Path(__file__).resolve().parents[1]/'Music'
pin=f'{secrets.randbelow(1000000):06d}'
session=secrets.token_urlsafe(32)
lock=threading.Lock()
attempts={}
catalog={}
audio_types={'.mp3':'audio/mpeg','.m4a':'audio/mp4','.aac':'audio/aac',
             '.ogg':'audio/ogg','.wav':'audio/wav','.flac':'audio/flac'}

def inside(path):
    if not path.is_relative_to(folder):return False
    for part in (path,*path.parents):
        if part.is_symlink() or part.is_junction():return False
        if part==folder:return path.resolve().is_relative_to(folder.resolve())
    return False

def files():
    if not folder.is_dir() or not inside(folder):return []
    paths=[]
    for directory,dirs,names in os.walk(folder):
        base=Path(directory)
        dirs[:]=[name for name in dirs if inside(base/name)]
        for name in names:
            f=base/name
            if f.suffix.lower() in audio_types and inside(f) and f.is_file() and f.stat().st_size:
                paths.append(f)
    return sorted(paths,key=lambda p:p.relative_to(folder).as_posix().lower())

def listing():
    with lock:
        paths=files()
        for f in paths:catalog.setdefault(f,secrets.token_urlsafe(18))
        return [{'url':'/music/'+catalog[f],'name':f.name,
                 'category':f.relative_to(folder).parts[0] if f.parent!=folder else ''} for f in paths]

class Library:
    scheme='http'
    def same_origin(self):
        return self.trusted_host() and self.headers.get('Origin')==self.scheme+'://'+self.headers['Host']
    def owns_library(self):
        return self.client_address[0]==self.server.server_address[0]
    def cookie(self,name):
        cookie=SimpleCookie()
        try:cookie.load(self.headers.get('Cookie',''))
        except CookieError:return None
        return cookie[name].value if name in cookie else None
    def paired(self):
        return self.owns_library() or self.cookie('loop_pair')==session
    def trusted_host(self):
        return self.headers.get('Host')=='%s:%s'%self.server.server_address
    def reply(self,status,data,set_cookie=False,*,dj=None):
        b=json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type','application/json')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        flags='; HttpOnly; SameSite=Strict; Path=/'+('; Secure' if self.scheme=='https' else '')
        if set_cookie:self.send_header('Set-Cookie','loop_pair='+session+flags)
        if dj:self.send_header('Set-Cookie','loop_dj='+dj+flags)
        self.send_header('Content-Length',str(len(b)))
        self.end_headers()
        if self.command!='HEAD':self.wfile.write(b)
    def do_POST(self):
        if self.path!='/pair' or not self.same_origin():
            return self.reply(403,{})
        if self.headers.get('Content-Length')!='6':return self.reply(400,{})
        code=self.rfile.read(6)
        ip=self.client_address[0]
        with lock:
            now=time.monotonic()
            attempts[ip]=[t for t in attempts.get(ip,[]) if now-t<60]
            if len(attempts[ip])>=5:return self.reply(429,{})
            if code!=pin.encode():
                attempts[ip].append(now)
                return self.reply(403,{})
        return self.reply(200,{},True)
    def music(self):
        if not self.trusted_host() or self.headers.get('Sec-Fetch-Site','same-origin') not in ('none','same-origin'):
            return self.reply(403,{})
        path=urlsplit(self.path).path
        if not self.paired():return self.reply(403,{'locked':True})
        if path=='/music.json':
            return self.reply(200,{'tracks':listing(),'pin':pin if self.owns_library() else None})
        with lock:
            f=next((p for p,t in catalog.items() if '/music/'+t==path),None)
        return self.stream_file(f)
    def stream_file(self,f):
        if not f or not inside(f):
            return self.reply(404,{})
        try:stream=f.open('rb')
        except OSError:return self.reply(404,{})
        with stream:
            size=stream.seek(0,2)
            start,end=0,size-1
            partial=self.headers.get('Range')
            if partial:
                m=re.fullmatch(r'bytes=(\d{0,18})-(\d{0,18})',partial)
                if m and any(m.groups()):
                    a,b=m.groups()
                    start=int(a) if a else max(0,size-int(b))
                    if a and b:end=min(end,int(b))
                else:start=size
                if start>end:
                    self.send_response(416)
                    self.send_header('Content-Range',f'bytes */{size}')
                    self.end_headers()
                    return
            self.send_response(206 if partial else 200)
            self.send_header('Content-Type',audio_types[f.suffix.lower()])
            self.send_header('Accept-Ranges','bytes')
            self.send_header('Cache-Control','private, no-store')
            self.send_header('Cross-Origin-Resource-Policy','same-origin')
            if partial:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
            remaining=end-start+1
            self.send_header('Content-Length',str(remaining))
            self.end_headers()
            if self.command=='HEAD':return
            stream.seek(start)
            try:
                while remaining>0:
                    chunk=stream.read(min(65536,remaining))
                    if not chunk:break
                    self.wfile.write(chunk)
                    remaining-=len(chunk)
            except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):pass

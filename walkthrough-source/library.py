"""Only direct MP3 files inside the project's Music folder are discoverable."""
from pathlib import Path
from http.cookies import SimpleCookie, CookieError
import json, re, secrets, time, threading
from urllib.parse import urlsplit

folder=Path(__file__).resolve().parents[1]/'Music'
pin=f'{secrets.randbelow(1000000):06d}'
session=secrets.token_urlsafe(32)
lock=threading.Lock()
attempts={}
catalog={}

def files():
    if not folder.is_dir() or folder.is_symlink() or folder.is_junction():return []
    return sorted((f for f in folder.glob('*.mp3') if f.is_file() and not f.is_symlink()
                   and f.resolve().parent==folder.resolve() and f.stat().st_size),key=lambda p:p.name.lower())

def listing():
    with lock:
        paths=files()
        for f in paths:catalog.setdefault(f,secrets.token_urlsafe(18))
        return [{'url':'/music/'+catalog[f],'name':f.name} for f in paths]

class Library:
    def owns_library(self):
        return self.client_address[0]==self.server.server_address[0]
    def paired(self):
        cookie=SimpleCookie()
        try:cookie.load(self.headers.get('Cookie',''))
        except CookieError:return False
        return self.owns_library() or ('loop_pair' in cookie and cookie['loop_pair'].value==session)
    def trusted_host(self):
        return self.headers.get('Host')=='%s:%s'%self.server.server_address
    def reply(self,status,data,set_cookie=False):
        b=json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type','application/json')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        if set_cookie:self.send_header('Set-Cookie','loop_pair='+session+'; HttpOnly; SameSite=Strict; Path=/')
        self.send_header('Content-Length',str(len(b)))
        self.end_headers()
        if self.command!='HEAD':self.wfile.write(b)
    def do_POST(self):
        if self.path!='/pair' or not self.trusted_host() or self.headers.get('Origin')!='http://'+self.headers['Host']:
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
        if not f or f.is_symlink() or folder.is_symlink() or folder.is_junction() or f.resolve().parent!=folder.resolve():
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
            self.send_header('Content-Type','audio/mpeg')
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

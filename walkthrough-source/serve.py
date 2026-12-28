"""Serve the tour on the local network, with paired music playback."""
from library import Library
from rink import Rink
from io import BytesIO
from zipfile import ZipFile
import json
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import IPv4Address,IPv4Network
import socket, subprocess, re, shutil, ssl, threading, os
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent.parent
stop=root/'walkthrough-source'/'stop-server.flag'
def network():
    # Query the local routing table without sending any data.
    with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
        s.connect(('192.0.2.1',80))
        addr=s.getsockname()[0]
    if not any(IPv4Address(addr) in IPv4Network(n) for n in ('192.168.0.0/16','10.0.0.0/8','172.16.0.0/12')):
        raise RuntimeError('Connect this PC to your private Wi-Fi first.')
    import re
    details=subprocess.check_output(['ipconfig'],encoding='oem',errors='replace')
    mask=re.search(r'(?<![\d.])'+re.escape(addr)+r'\s*\r?\n[^\n]*?\b(255\.\d+\.\d+\.\d+)',details)
    if not mask:raise RuntimeError('No local IPv4 subnet mask found.')
    return addr,IPv4Network(addr+'/'+mask.group(1),strict=False)
site=root/'web-dist'
asset=re.compile(r'/(?:data|models|images|audio|css|js)/[a-z0-9-]+-[0-9a-f]{16}\.(?:json|bin|png|jpeg|webp|wav|mp3|css|js)')
mime={'js':'text/javascript','css':'text/css','html':'text/html; charset=utf-8','bin':'application/octet-stream',
      'png':'image/png','jpeg':'image/jpeg','webp':'image/webp','wav':'audio/wav','mp3':'audio/mpeg','json':'application/json'}
arcade_chips={
    'galaga':('gg1_10.4f','gg1_11.4d','gg1_1b.3p','gg1_2b.3m','gg1_3.2m',
              'gg1_4b.2l','gg1_5b.3f','gg1_7b.2c','gg1_9.4l',
              'prom-1.1d','prom-2.5c','prom-3.1c','prom-4.2n','prom-5.5n'),
    'excitebk':tuple('mds-eb4-4 a.'+suffix for suffix in ('6a','6b','6c','6d','8a','8b')),
    'sinistar':tuple(f'sinistar.{i:02}' for i in range(1,12))+('sinistar.snd','speech.ic4','speech.ic5','speech.ic6','speech.ic7'),
    'starwars':tuple('136021.'+str(i) for i in (102,104,105,107,110,111,112,113,203,206,208,214))
}
class Page(Library,BaseHTTPRequestHandler):
    rink=Rink()
    def log_message(self,*args):pass
    def paired(self):
        token=self.cookie('loop_dj')
        return super().paired() or bool(token and self.rink.active_dj(token))
    def do_POST(self):
        if self.path.startswith('/arcade/'):
            if not self.owns_library() or not self.same_origin():return self.reply(403,{})
            game=self.path.removeprefix('/arcade/')
            if game not in arcade_chips:return self.reply(404,{})
            return self.arcade(game)
        if self.path!='/rink':return super().do_POST()
        if not self.same_origin():
            return self.reply(403,{})
        size=self.headers.get('Content-Length','')
        if not re.fullmatch(r'[0-9]{1,5}',size) or int(size)>65536:return self.reply(400,{})
        try:data=json.loads(self.rfile.read(int(size)))
        except (ValueError,RecursionError):return self.reply(400,{})
        status,state=self.rink.exchange(data,self.paired())
        dj=state.pop('dj_cookie',None)
        self.reply(status,state,dj=dj)
    def arcade(self,game):
        folder=root/'arcade-roms'/game
        data=BytesIO()
        try:
            with ZipFile(data,'w') as archive:
                for name in arcade_chips[game]:
                    chip=folder/name
                    if not chip.exists():chip=folder/name.replace('_','-')
                    if chip.resolve().parent!=folder or not chip.is_file():return self.reply(404,{})
                    with chip.open('rb') as stream:part=stream.read(16385)
                    if len(part)>16384:return self.reply(422,{})
                    archive.writestr(name,part)
        except OSError as error:
            print('Cannot read arcade set:',game,error,flush=True)
            return self.reply(500,{})
        self.send_response(200)
        self.send_header('Content-Type','application/zip')
        self.send_header('Content-Length',str(data.tell()))
        self.send_header('Cache-Control','no-store')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        self.end_headers()
        self.wfile.write(data.getvalue())
    def do_GET(self):
        if urlsplit(self.path).path.startswith('/music'):return self.music()
        url=urlsplit(self.path).path
        if url.startswith('/rink-audio/'):
            if not self.trusted_host() or self.headers.get('Sec-Fetch-Site','same-origin') not in ('none','same-origin'):
                return self.reply(403,{})
            return self.stream_file(self.rink.live_track(url))
        if url=='/rink.js':
            script=(root/'walkthrough-source'/'rink.js').read_bytes()
            self.send_response(200)
            self.send_header('Content-Type','text/javascript')
            self.send_header('Content-Length',str(len(script)))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            if self.command!='HEAD':self.wfile.write(script)
            return
        index=url in ('/','/index.html')
        if not index and not asset.fullmatch(url):
            self.send_error(404);return
        file=site/('index.html' if index else url[1:])
        ext=file.suffix[1:]
        zipped=file.with_suffix(file.suffix+'.gz')
        use_gzip=not index and 'gzip' in self.headers.get('Accept-Encoding','') and zipped.is_file()
        if use_gzip:file=zipped
        if not file.resolve().is_relative_to(site.resolve()) or not file.is_file():
            self.send_error(404);return
        with file.open('rb') as stream:
            # Only the LAN server provides a room. Static and offline builds stay single-player.
            extra=b'<script src="/rink.js"></script>' if index else b''
            self.send_response(200)
            self.send_header('Content-Type',mime[ext])
            self.send_header('Content-Length',str(file.stat().st_size+len(extra)))
            self.send_header('Cache-Control','no-store' if index else 'public, max-age=31536000, immutable')
            self.send_header('Vary','Accept-Encoding')
            if use_gzip:self.send_header('Content-Encoding','gzip')
            self.end_headers()
            if self.command=='GET':
                shutil.copyfileobj(stream,self.wfile)
                if extra:self.wfile.write(extra)
    do_HEAD=do_GET
class SecurePage(Page):
    scheme='https'

class LocalServer(ThreadingHTTPServer):
    allow_reuse_address=False
    def verify_request(self, request, client_address):
        return IPv4Address(client_address[0]) in subnet

class SecureServer(LocalServer):
    def __init__(self,address,directory):
        self.context=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        self.context.load_cert_chain(directory/'rink.pem',directory/'rink.key')
        super().__init__(address,SecurePage)
    def finish_request(self,request,client_address):
        # Negotiate TLS on the request thread, after the subnet check.
        request.settimeout(15)
        try:
            with self.context.wrap_socket(request,server_side=True) as connection:
                super().finish_request(connection,client_address)
                connection.shutdown(socket.SHUT_WR)
        except (ssl.SSLError,TimeoutError) as error:
            print('HTTPS connection failed:',error,flush=True)

def certificate_directory(addr):
    return Path(os.environ.get('LOCALAPPDATA',Path.home()))/'The Loop'/'TLS'/addr

if __name__=='__main__':
    if shutil.which('node') or not (site/'index.html').exists():
        subprocess.run(['node',str(root/'walkthrough-source'/'after-hours.cjs'),'--web'],check=True)
    addr,subnet=network()
    with LocalServer((addr,8080),Page) as server:
        directory=certificate_directory(addr)
        secure=None
        if (directory/'rink.pem').exists():
            secure=SecureServer((addr,8443),directory)
            threading.Thread(target=secure.serve_forever,daemon=True).start()
            print('VR: https://'+addr+':8443/',flush=True)
        stop.unlink(missing_ok=True)
        print('The Loop is available at http://'+addr+':8080/ on '+str(subnet),flush=True)
        print('Press Ctrl+C or use Stop Loop Server to stop sharing.',flush=True)
        server.timeout=.5
        try:
            while not stop.exists():server.handle_request()
        except KeyboardInterrupt:pass
        finally:
            if secure:
                secure.shutdown()
                secure.server_close()


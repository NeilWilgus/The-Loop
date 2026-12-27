"""Serve the tour on the local network, with paired music playback."""
from library import Library
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import IPv4Address,IPv4Network
import socket, subprocess, re, shutil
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
asset=re.compile(r'/(?:data|models|images|audio|css|js)/[a-z0-9-]+-[0-9a-f]{16}\.(?:json|bin|png|jpeg|webp|wav|css|js)')
mime={'js':'text/javascript','css':'text/css','html':'text/html; charset=utf-8','bin':'application/octet-stream',
      'png':'image/png','jpeg':'image/jpeg','webp':'image/webp','wav':'audio/wav','json':'application/json'}
class Page(Library,BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if urlsplit(self.path).path.startswith('/music'):return self.music()
        url=urlsplit(self.path).path
        index=url in ('/','/index.html')
        if not index and not asset.fullmatch(url):
            self.send_error(404);return
        file=site/('index.html' if index else url[1:])
        ext=file.suffix[1:]
        zipped=file.with_suffix(file.suffix+'.gz')
        use_gzip='gzip' in self.headers.get('Accept-Encoding','') and zipped.is_file()
        if use_gzip:file=zipped
        if not file.resolve().is_relative_to(site.resolve()) or not file.is_file():
            self.send_error(404);return
        with file.open('rb') as stream:
            self.send_response(200)
            self.send_header('Content-Type',mime[ext])
            self.send_header('Content-Length',str(file.stat().st_size))
            self.send_header('Cache-Control','no-store' if index else 'public, max-age=31536000, immutable')
            self.send_header('Vary','Accept-Encoding')
            if use_gzip:self.send_header('Content-Encoding','gzip')
            self.end_headers()
            if self.command=='GET':shutil.copyfileobj(stream,self.wfile)
    do_HEAD=do_GET
class LocalServer(ThreadingHTTPServer):
    allow_reuse_address=False
    def verify_request(self, request, client_address):
        return IPv4Address(client_address[0]) in subnet
if __name__=='__main__':
    if shutil.which('node') or not (site/'index.html').exists():
        subprocess.run(['node',str(root/'walkthrough-source'/'after-hours.cjs'),'--web'],check=True)
    addr,subnet=network()
    with LocalServer((addr,8080),Page) as server:
        stop.unlink(missing_ok=True)
        print('The Loop is available at http://'+addr+':8080/ on '+str(subnet),flush=True)
        print('Press Ctrl+C or use Stop Loop Server to stop sharing.',flush=True)
        server.timeout=.5
        try:
            while not stop.exists():server.handle_request()
        except KeyboardInterrupt:pass


"""Serve the tour on the local network, with paired music playback."""
from library import Library
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import IPv4Address,IPv4Network
import socket, subprocess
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
class Page(Library,BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if urlsplit(self.path).path.startswith('/music'):return self.music()
        if urlsplit(self.path).path not in ('/','/index.html'):
            self.send_error(404);return
        tour=(root/'The Loop Walkthrough.html').read_text('utf-8-sig')
        controls=(root/'walkthrough-source'/'headset.html').read_text('utf-8-sig')
        tour=tour.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">')
        tour=tour.replace('Math.min(1.4,devicePixelRatio)','Math.min(1,devicePixelRatio,1152/innerWidth)')
        tour=tour.replace('antialias:true','antialias:false')
        body=(tour+controls).encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        if self.command=='GET':self.wfile.write(body)
    do_HEAD=do_GET
class LocalServer(ThreadingHTTPServer):
    allow_reuse_address=False
    def verify_request(self, request, client_address):
        return IPv4Address(client_address[0]) in subnet
if __name__=='__main__':
    addr,subnet=network()
    with LocalServer((addr,8080),Page) as server:
        stop.unlink(missing_ok=True)
        print('The Loop is available at http://'+addr+':8080/ on '+str(subnet),flush=True)
        print('Press Ctrl+C or use Stop Loop Server to stop sharing.',flush=True)
        server.timeout=.5
        try:
            while not stop.exists():server.handle_request()
        except KeyboardInterrupt:pass


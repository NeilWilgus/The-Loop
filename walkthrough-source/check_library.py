"""Exercise the LAN music endpoints against temporary, non-audio byte fixtures."""
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from http.client import HTTPConnection
import json,library
from http.server import ThreadingHTTPServer
from serve import Page
class TestPage(Page):
    local=False
    def owns_library(self):return self.local
with TemporaryDirectory() as d:
    library.folder=Path(d)
    for i in range(12):(Path(d)/f'{i} demo.mp3').write_bytes(bytes(range(100)))
    (Path(d)/'other.txt').write_text('ignore')
    nested=Path(d)/'JAM SKATE'/'Classics'
    nested.mkdir(parents=True)
    (nested/'demo.MP3').write_bytes(bytes(range(100)))
    (nested/'demo.m4a').write_bytes(bytes(range(100)))
    (Path(d)/'SLOW SKATE').mkdir()
    (Path(d)/'empty.mp3').touch()
    (nested/'unsupported.wma').write_bytes(b'ignore')
    with ThreadingHTTPServer(('127.0.0.1',0),TestPage) as s:
        Thread(target=s.serve_forever,daemon=True).start()
        def get(path,headers=None,body=None):
            conn=HTTPConnection(*s.server_address,timeout=3)
            conn.request('POST' if body else 'GET',path,body,headers or {})
            res=conn.getresponse()
            return res.status,res.read(),res.getheader('Set-Cookie')
        assert get('/music.json')[0]==403
        TestPage.local=True
        data=json.loads(get('/music.json')[1]);assert len(data['tracks'])==14
        assert sum(t['category']=='' for t in data['tracks'])==12
        jams=[t for t in data['tracks'] if t['category']=='JAM SKATE']
        assert len(jams)==2
        assert get(jams[0]['url'])[1]==bytes(range(100))
        assert get(jams[1]['url'],{'Range':'bytes=3-12'})[:2]==(206,bytes(range(3,13)))
        path=data['tracks'][0]['url']
        TestPage.local=False
        assert get(path)[0]==403
        code,payload,cookie=get('/pair',{'Origin':'http://%s:%s'%s.server_address},data['pin'])
        assert code==200
        h={'Cookie':cookie.split(';')[0]}
        assert not json.loads(get('/music.json',h)[1])['pin']
        assert get(path,h)[1]==bytes(range(100))
        assert get(path,{**h,'Range':'bytes=3-12'})[:2]==(206,bytes(range(3,13)))
        assert get(path,{**h,'Range':'bytes=-4'})[1]==bytes(range(96,100))
        assert get(path,{**h,'Range':'bytes=105-'})[0]==416
        assert get('/music/other.txt',h)[0]==404
        assert get('/music/../serve.py',h)[0]==404
        s.shutdown()
        print('Music listing, pairing, isolation and byte ranges passed')

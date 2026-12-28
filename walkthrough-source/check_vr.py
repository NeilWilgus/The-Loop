"""Verify TLS and shared room behavior without touching the live room or certificates."""
from http.client import HTTPSConnection
from ipaddress import IPv4Network
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import json,ssl,library,serve
from setup_vr import provision

serve.subnet=IPv4Network('127.0.0.0/8')
with TemporaryDirectory() as tmp:
    directory=Path(tmp)
    provision('127.0.0.1',directory)
    context=ssl.create_default_context(cafile=str(directory/'Loop-VR.crt'))
    with serve.SecureServer(('127.0.0.1',0),directory) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        host='%s:%s'%server.server_address
        try:
            for endpoint,body in [('/rink',json.dumps({'key':'d'*32,'name':'Neil'})),('/pair',library.pin)]:
                for scheme,expected in [('https',200),('http',403)]:
                    conn=HTTPSConnection(host,context=context,timeout=5)
                    conn.request('POST',endpoint,body,{'Origin':scheme+'://'+host})
                    response=conn.getresponse()
                    assert response.status==expected
                    if expected==200 and endpoint=='/pair':
                        assert 'Secure' in response.getheader('Set-Cookie')
                    response.read()
                    conn.close()
            assert serve.Page.rink.exchange({'key':'e'*32,'name':'Neil'},False)[0]==409
        finally:
            server.shutdown()
print('Trusted TLS, origin checks, pairing and shared reservations passed')

"""One-time VR setup on the rink PC: run python setup_vr.py, then restart the server.

Requires the Python cryptography package for setup only. Transfer Loop-VR.crt
over USB and trust it in the headset browser. Never copy rink.key. Choose
Automatic Mode, select a skater and press Enter VR on the printed HTTPS site.
The regular HTTP site stays available to other players in the same room.

If the address changes, run setup again. To renew after a year, move the old
address directory aside, run setup and replace the headset's old certificate.
"""
from datetime import datetime,timedelta,timezone
from ipaddress import IPv4Address
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from serve import certificate_directory,network

def provision(addr,directory):
    directory.mkdir(mode=0o700,parents=True,exist_ok=True)
    root=directory/'Loop-VR.crt'
    key=directory/'rink.key'
    leaf=directory/'rink.pem'
    if not any(p.exists() for p in (root,key,leaf)):
        now=datetime.now(timezone.utc)
        def name(label):
            return x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME,label)])
        issuer=name('The Loop VR '+addr)
        def builder(subject,public,ca):
            return (x509.CertificateBuilder().issuer_name(issuer).subject_name(subject)
                    .serial_number(x509.random_serial_number()).public_key(public)
                    .not_valid_before(now-timedelta(days=1)).not_valid_after(now+timedelta(days=365))
                    .add_extension(x509.BasicConstraints(ca=ca,path_length=0 if ca else None),True)
                    .add_extension(x509.SubjectKeyIdentifier.from_public_key(public),False))
        # Never persist the signing key. This CA can only issue this one server certificate.
        signer=rsa.generate_private_key(public_exponent=65537,key_size=2048)
        ca=(builder(issuer,signer.public_key(),True)
            .add_extension(x509.KeyUsage(False,False,False,False,False,True,True,False,False),True)
            .sign(signer,hashes.SHA256()))
        private=rsa.generate_private_key(public_exponent=65537,key_size=2048)
        cert=(builder(name(addr),private.public_key(),False)
              .add_extension(x509.SubjectAlternativeName([x509.IPAddress(IPv4Address(addr))]),False)
              .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(signer.public_key()),False)
              .add_extension(x509.ExtendedKeyUsage([x509.ExtendedKeyUsageOID.SERVER_AUTH]),False)
              .sign(signer,hashes.SHA256()))
        root.write_bytes(ca.public_bytes(serialization.Encoding.PEM))
        key.write_bytes(private.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,
                                              serialization.NoEncryption()))
        leaf.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    if not all(p.is_file() for p in (root,key,leaf)):
        raise RuntimeError('Incomplete VR certificate set in '+str(directory))
    print('Public certificate for the headset:',root)
    print('Restart the server, then open https://'+addr+':8443/')

if __name__=='__main__':
    addr,_=network()
    provision(addr,certificate_directory(addr))

"""Lance le programme de découverte dans un faux réseau : aucune commande, aucun paquet, tout est simulé ici."""
import json, platform, socket, subprocess, sys

SYSTEME = sys.argv[1]
HOTES = {'192.168.1.1': ('box.lan', [53, 80]), '192.168.1.20': ('', [22]), '192.168.1.30': ('nas.lan', [445, 5000])}
FAUX = {
    'ip -4 route': 'default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0\n',
    'ip -4 -o addr': '1: lo    inet 127.0.0.1/8 scope host lo\n2: eth0    inet 192.168.1.20/24 brd 192.168.1.255 scope global eth0\n',
    'ip link show eth0': '2: eth0: <UP>\n    link/ether 02:11:22:33:44:55 brd ff:ff:ff:ff:ff:ff\n',
    'route -n get default': '   route to: default\n    gateway: 192.168.1.1\n',
    'ifconfig': 'lo0: flags\n\tinet 127.0.0.1 netmask 0xff000000\nen0: flags\n\tether 02:11:22:33:44:55\n\tinet 192.168.1.20 netmask 0xffffff00 broadcast 192.168.1.255\n',
    'scutil --dns': 'resolver #1\n  nameserver[0] : 192.168.1.1\n  nameserver[1] : 9.9.9.9\n',
    'arp -an': '? (192.168.1.1) at 0:7:cb:1:2:3 on en0\n? (192.168.1.30) at 00:11:32:aa:bb:cc on en0\n? (192.168.1.77) at aa:bb:cc:dd:ee:ff on en0\n? (224.0.0.251) at 1:0:5e:0:0:fb on en0\n? (192.168.1.255) at ff:ff:ff:ff:ff:ff on en0\n',
}


class Resultat:
    def __init__(self, sortie='', code=0):
        self.stdout, self.returncode = sortie, code


def lance(c, **k):
    c = list(c)
    if c[0] == 'ping':
        return Resultat(code=0 if c[-1] in HOTES else 1)
    return Resultat(FAUX.get(' '.join(c), ''))


ENVOIS, HEURE = [], [0]
REPONSES = [(b'\x00\x00\x84\x00\x0b_googlecast\x04_tcp\x05local', ('192.168.1.30', 5353)), (b'HTTP/1.1 200 OK\r\nLOCATION: http://192.168.1.1/x\r\nST: urn:schemas-upnp-org:device:InternetGatewayDevice:1\r\n', ('192.168.1.1', 1900))]


class Prise:
    def __init__(self, *a):
        pass

    def connect(self, a):
        pass

    def getsockname(self):
        return ('192.168.1.20', 1)

    def close(self):
        pass

    def bind(self, a):
        pass

    def settimeout(self, s):
        pass

    def sendto(self, x, a):
        ENVOIS.append(a)

    def recvfrom(self, n):
        if REPONSES:
            return REPONSES.pop()
        raise socket.timeout()

    def __enter__(self):
        return self

    def __exit__(self, *a):
        pass


def relie(ap, timeout=None):
    if ap[1] in HOTES.get(ap[0], ('', []))[1]:
        return Prise()
    raise OSError('fermé')


def nomme(a):
    if HOTES.get(a, ('', 0))[0]:
        return (HOTES[a][0], [], [a])
    raise OSError('inconnu')


import shutil, time
shutil.which = lambda c: None


def heure():
    HEURE[0] += 0.2
    return HEURE[0]


time.time = heure
platform.system = lambda: SYSTEME
subprocess.run = lance
socket.socket = Prise
socket.create_connection = relie
socket.gethostbyaddr = nomme
socket.gethostname = lambda: 'mon-pc'
exec(compile(sys.stdin.read(), 'decouverte.py', 'exec'), {'__name__': '__main__'})

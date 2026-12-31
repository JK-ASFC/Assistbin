/* Programmes de découverte du réseau, à lancer par la personne sur son ordinateur : un site web n'a pas le droit de regarder un réseau.
   Ils ne lisent que le réseau local, n'envoient rien à ArchiTor, n'enregistrent rien : le résultat va dans le presse-papiers. Le texte est montré en entier avant l'usage. */
export const PORTS=[22,25,53,80,88,139,443,445,515,554,631,902,1433,1521,1880,1883,3306,3389,5000,5060,5432,6379,8006,8007,8009,8080,8096,8123,8443,9100,9443,27017,32400,62078];
/* services demandés à tous (mDNS) : chaque appareil répond s'il le veut */
export const ANNONCES=['_googlecast._tcp','_airplay._tcp','_raop._tcp','_sonos._tcp','_ipp._tcp','_printer._tcp','_hap._tcp','_hue._tcp','_home-assistant._tcp','_esphomelib._tcp','_shelly._tcp','_smb._tcp','_rtsp._tcp','_androidtvremote2._tcp','_companion-link._tcp','_meshcop._udp','_plexmediasvr._tcp'];
export const WINDOWS=String.raw`& {
  # ArchiTor : decouverte du reseau local. A utiliser seulement sur un reseau qui est le votre ou avec l'accord de son responsable.
  # Rien n'est envoye a ArchiTor, rien n'est enregistre : le resultat est place dans le presse-papiers. Les noms sont demandes au DNS de votre reseau.
  $ErrorActionPreference = 'SilentlyContinue'
  function EnNombre($a) { $b = ([Net.IPAddress]$a).GetAddressBytes(); [long]$b[0] * 16777216 + [long]$b[1] * 65536 + [long]$b[2] * 256 + [long]$b[3] }
  function EnAdresse($n) { '{0}.{1}.{2}.{3}' -f [math]::Floor($n / 16777216), ([math]::Floor($n / 65536) % 256), ([math]::Floor($n / 256) % 256), ($n % 256) }
  $carte = $null
  foreach ($c in [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
    if ($carte -or "$($c.OperationalStatus)" -ne 'Up' -or "$($c.NetworkInterfaceType)" -eq 'Loopback') { continue }
    $p = $c.GetIPProperties()
    $g = @($p.GatewayAddresses | Where-Object { "$($_.Address.AddressFamily)" -eq 'InterNetwork' -and "$($_.Address)" -ne '0.0.0.0' })[0]
    $u = @($p.UnicastAddresses | Where-Object { "$($_.Address.AddressFamily)" -eq 'InterNetwork' })[0]
    if ($g -and $u) { $carte = @{ ip = "$($u.Address)"; masque = "$($u.IPv4Mask)"; passerelle = "$($g.Address)"; mac = "$($c.GetPhysicalAddress())"; domaine = "$($p.DnsSuffix)"; dns = @($p.DnsAddresses | Where-Object { "$($_.AddressFamily)" -eq 'InterNetwork' } | ForEach-Object { "$_" }) } }
  }
  if (-not $carte) { Write-Host 'Aucun reseau avec une passerelle : verifiez le Wi-Fi ou le cable.' -ForegroundColor Yellow; return }
  $m = EnNombre $carte.masque; $prefixe = 0; for ($i = 31; $i -ge 0; $i--) { if ([math]::Floor($m / [math]::Pow(2, $i)) % 2 -eq 1) { $prefixe++ } }
  $large = [math]::Max($prefixe, 22); $taille = [long][math]::Pow(2, 32 - $large); $moi = EnNombre $carte.ip; $debut = [long]([math]::Floor($moi / $taille) * $taille)
  $adresses = @(for ($n = $debut + 1; $n -lt $debut + $taille - 1; $n++) { EnAdresse $n })
  Write-Host ("ArchiTor regarde le reseau {0}/{1} ({2} adresses), une minute environ..." -f (EnAdresse $debut), $large, $adresses.Count) -ForegroundColor Cyan
  $vus = @{}
  for ($k = 0; $k -lt $adresses.Count; $k += 128) {
    $lot = @($adresses[$k..([math]::Min($k + 127, $adresses.Count - 1))])
    $essais = @(foreach ($a in $lot) { @{ a = $a; t = (New-Object Net.NetworkInformation.Ping).SendPingAsync($a, 900) } })
    try { [void][Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]@($essais | ForEach-Object { $_.t }), 2500) } catch { }
    foreach ($e in $essais) { if ("$($e.t.Status)" -eq 'RanToCompletion' -and "$($e.t.Result.Status)" -eq 'Success') { $vus[$e.a] = '' } }
  }
  $vus[$carte.ip] = $carte.mac
  foreach ($ligne in @(arp -a)) {
    if ("$ligne" -match '(\d+\.\d+\.\d+\.\d+)\W+.*?((?:[0-9a-fA-F]{1,2}[-:]){5}[0-9a-fA-F]{1,2})') {
      $a = $Matches[1]; $h = $Matches[2]; $n = EnNombre $a
      if ($a -ne $carte.ip -and $n -gt $debut -and $n -lt $debut + $taille - 1 -and $h -notmatch '^(ff|01.00.5e|00.00.00.00.00.00)') { $vus[$a] = $h }
    }
  }
  $noms = @{}; $demandes = @(foreach ($a in @($vus.Keys)) { @{ a = $a; t = [Net.Dns]::GetHostEntryAsync($a) } })
  try { [void][Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]@($demandes | ForEach-Object { $_.t }), 6000) } catch { }
  foreach ($d in $demandes) { if ("$($d.t.Status)" -eq 'RanToCompletion' -and $d.t.Result.HostName -ne $d.a) { $noms[$d.a] = $d.t.Result.HostName } }
  $noms[$carte.ip] = [Net.Dns]::GetHostName()
  $ouverts = @{}; $portes = @(${PORTS.join(', ')})
  $tout = @(foreach ($a in @($vus.Keys)) { foreach ($p in $portes) { @{ a = $a; p = $p } } })
  for ($k = 0; $k -lt $tout.Count; $k += 256) {
    $lot = @($tout[$k..([math]::Min($k + 255, $tout.Count - 1))])
    foreach ($e in $lot) { $e.c = New-Object Net.Sockets.TcpClient; $e.t = $e.c.ConnectAsync($e.a, $e.p) }
    try { [void][Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]@($lot | ForEach-Object { $_.t }), 700) } catch { }
    foreach ($e in $lot) { if ("$($e.t.Status)" -eq 'RanToCompletion' -and $e.c.Connected) { $ouverts[$e.a] = @($ouverts[$e.a]) + $e.p }; $e.c.Close() }
  }
  $dit = @{}
  try {
    $nl = "$([char]13)$([char]10)"
    $ssdp = [Text.Encoding]::ASCII.GetBytes((@('M-SEARCH * HTTP/1.1', 'HOST: 239.255.255.250:1900', 'MAN: "ssdp:discover"', 'MX: 2', 'ST: ssdp:all', '', '') -join $nl))
    $questions = @(, @('239.255.255.250', 1900, $ssdp))
    foreach ($s in @(${ANNONCES.map(a=>`'${a}'`).join(', ')})) {
      $o = @(0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0); foreach ($x in "$s.local".Split('.')) { $o += $x.Length; $o += [Text.Encoding]::ASCII.GetBytes($x) }; $o += @(0, 0, 12, 128, 1)
      $questions += , @('224.0.0.251', 5353, [byte[]]$o)
    }
    $u = New-Object Net.Sockets.UdpClient((New-Object Net.IPEndPoint([Net.IPAddress]$carte.ip, 0)))
    foreach ($q in $questions) { [void]$u.Send($q[2], $q[2].Length, $q[0], $q[1]) }
    $fin = (Get-Date).AddSeconds(3)
    while ((Get-Date) -lt $fin) {
      if ($u.Available -eq 0) { Start-Sleep -Milliseconds 40; continue }
      $de = New-Object Net.IPEndPoint([Net.IPAddress]::Any, 0); $x = [Text.Encoding]::ASCII.GetString($u.Receive([ref]$de)); $a = "$($de.Address)"
      if ($vus.ContainsKey($a) -and "$($dit[$a])".Length -lt 600) { $dit[$a] = "$($dit[$a]) " + (($x -replace '(?i)(HTTP/1.1 200 OK|CACHE-CONTROL.*|DATE:.*|LOCATION:.*|EXT:.*)', '') -replace '[^\x20-\x7E]+', ' ') }
    }
    $u.Close()
  } catch { }
  $appareils = @(foreach ($a in @($vus.Keys)) { $d = "$($dit[$a])".Trim(); if ($d.Length -gt 600) { $d = $d.Substring(0, 600) }; @{ ip = $a; ann = $d; nom = "$($noms[$a])"; mac = "$($vus[$a])"; ports = @($ouverts[$a] | Where-Object { $_ }); moi = ($a -eq $carte.ip) } })
  $r = @{ architor = 'decouverte'; v = 1; source = 'windows'; reseau = @{ ip = $carte.ip; prefixe = $prefixe; passerelle = $carte.passerelle; dns = @($carte.dns); domaine = $carte.domaine }; appareils = $appareils }
  $texte = ConvertTo-Json $r -Depth 5 -Compress; $texte | Set-Clipboard
  if (-not $?) { $texte }
  Write-Host ("{0} appareils trouves. Revenez sur ArchiTor et touchez Coller le resultat." -f $appareils.Count) -ForegroundColor Green
}
`;
export const PYTHON=String.raw`# ArchiTor : decouverte du reseau local. A utiliser seulement sur un reseau qui est le votre ou avec l'accord de son responsable.
# Rien n'est envoye a ArchiTor, rien n'est enregistre : le resultat est place dans le presse-papiers. Les noms sont demandes au DNS de votre reseau.
import ipaddress, json, platform, re, shutil, socket, struct, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

PORTES = [${PORTS.join(', ')}]
SERVICES = [${ANNONCES.map(a=>`'${a}'`).join(', ')}]
MAC = platform.system() == 'Darwin'


def commande(*c):
    try:
        return subprocess.run(c, capture_output=True, text=True, timeout=8).stdout
    except (OSError, subprocess.SubprocessError):
        return ''


def reseau():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('192.0.2.1', 9))  # aucun paquet n'est envoye : cela donne seulement l'adresse de cet ordinateur
        ip = s.getsockname()[0]
    except OSError:
        sys.exit('Aucun reseau : verifiez le Wi-Fi ou le cable.')
    finally:
        s.close()
    prefixe, passerelle, mac = 24, '', ''
    if MAC:
        m = re.search(r'gateway: (\S+)', commande('route', '-n', 'get', 'default'))
        passerelle = m.group(1) if m else ''
        for bloc in re.split(r'\n(?=\S)', commande('ifconfig')):
            m = re.search(r'inet ' + re.escape(ip) + r' netmask 0x([0-9a-f]{8})', bloc)
            if m:
                prefixe = bin(int(m.group(1), 16)).count('1')
                e = re.search(r'ether (\S+)', bloc)
                mac = e.group(1) if e else ''
    else:
        m = re.search(r'default via (\S+)', commande('ip', '-4', 'route'))
        passerelle = m.group(1) if m else ''
        m = re.search(r'^\d+: (\S+)\s+inet ' + re.escape(ip) + r'/(\d+)', commande('ip', '-4', '-o', 'addr'), re.M)
        if m:
            prefixe = int(m.group(2))
            e = re.search(r'link/ether (\S+)', commande('ip', 'link', 'show', m.group(1).split('@')[0]))
            mac = e.group(1) if e else ''
    source = commande('scutil', '--dns') if MAC else ''
    if not source:
        try:
            with open('/etc/resolv.conf') as f:
                source = f.read()
        except OSError:
            pass
    dns = list(dict.fromkeys(re.findall(r'nameserver\S*\s*:?\s*(\d+\.\d+\.\d+\.\d+)', source)))
    return ip, prefixe, passerelle, mac, dns[:4]


def repond(a):
    try:
        return subprocess.run(['ping', '-c', '1', '-W', '900' if MAC else '1', a], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=3).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def ouverte(ap):
    try:
        with socket.create_connection(ap, timeout=0.7):
            return True
    except OSError:
        return False


def nom(a):
    try:
        return socket.gethostbyaddr(a)[0]
    except OSError:
        return ''


def annonces(ip):
    # une question a tous, comme le font les telephones et les televiseurs ; chacun repond s'il le veut
    dit = {}
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.bind((ip, 0))
            s.settimeout(0.3)
            s.sendto(b'M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 2\r\nST: ssdp:all\r\n\r\n', ('239.255.255.250', 1900))
            for service in SERVICES:
                q = b''.join(bytes([len(x)]) + x.encode() for x in (service + '.local').split('.'))
                s.sendto(struct.pack('>6H', 0, 0, 1, 0, 0, 0) + q + struct.pack('>BHH', 0, 12, 0x8001), ('224.0.0.251', 5353))
            fin = time.time() + 3
            while time.time() < fin:
                try:
                    x, (a, _) = s.recvfrom(9000)
                except socket.timeout:
                    continue
                x = re.sub(r'(?im)^(HTTP/1.1 200 OK|CACHE-CONTROL|DATE|LOCATION|EXT).*$', '', x.decode('ascii', 'replace'))
                dit[a] = (dit.get(a, '') + ' ' + re.sub(r'[^\x20-\x7e]+', ' ', x))[:600]
    except OSError:
        pass
    return dit


ip, prefixe, passerelle, mac, dns = reseau()
plage = ipaddress.ip_network(f'{ip}/{max(prefixe, 22)}', strict=False)
adresses = [str(a) for a in plage.hosts()]
print(f'ArchiTor regarde le reseau {plage} ({len(adresses)} adresses), une minute environ...')
with ThreadPoolExecutor(96) as t:
    vus = {a: '' for a, ok in zip(adresses, t.map(repond, adresses)) if ok}
    vus[ip] = mac
    for a, h in re.findall(r'(\d+\.\d+\.\d+\.\d+)\D.*?((?:[0-9a-fA-F]{1,2}:){5}[0-9a-fA-F]{1,2})', commande('arp', '-an') or commande('ip', 'neigh')):
        if ipaddress.ip_address(a) in plage and a != ip and not re.match('ff|0?1:0?0:5e', h, re.I):
            vus[a] = ':'.join(x.zfill(2) for x in h.split(':'))
    noms = dict(zip(vus, t.map(nom, vus)))
    noms[ip] = socket.gethostname()
    paires = [(a, p) for a in vus for p in PORTES]
    libres = {}
    for (a, p), ok in zip(paires, t.map(ouverte, paires)):
        if ok:
            libres.setdefault(a, []).append(p)
dit = annonces(ip)
texte = json.dumps({'architor': 'decouverte', 'v': 1, 'source': platform.system().lower(),
                    'reseau': {'ip': ip, 'prefixe': prefixe, 'passerelle': passerelle, 'dns': dns},
                    'appareils': [{'ip': a, 'nom': noms.get(a, ''), 'mac': m, 'ann': dit.get(a, '').strip(), 'ports': libres.get(a, []), 'moi': a == ip} for a, m in vus.items()]})
for c in (['pbcopy'], ['wl-copy'], ['xclip', '-selection', 'clipboard'], ['xsel', '-ib']):
    if shutil.which(c[0]) and subprocess.run(c, input=texte, text=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0:
        print(f'{len(vus)} appareils trouves. Revenez sur ArchiTor et touchez Coller le resultat.')
        break
else:
    print(texte)
    print('Copiez la ligne ci-dessus, puis collez-la dans ArchiTor.')
`;
/* le même programme dans un fichier à double-cliquer : une ligne de commande lit la suite du fichier. Aucun réglage de Windows n'est contourné. */
export const WINDOWS_CMD=['@echo off','title ArchiTor, decouverte du reseau','echo A utiliser seulement sur votre reseau, ou avec l\'accord de son responsable.','choice /C ON /M "Lancer la decouverte (O pour oui, N pour non)"','if errorlevel 2 exit /b','set "ARCHITOR=%~f0"','powershell -NoProfile -Command "$t = [IO.File]::ReadAllText($env:ARCHITOR); Invoke-Expression $t.Substring($t.LastIndexOf(\'#PROGRAMME\') + 10)"','pause','exit /b','#PROGRAMME',WINDOWS].join('\r\n').replace(/\r?\n/g,'\r\n');

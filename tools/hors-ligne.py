#!/usr/bin/env python3
"""Met à jour la liste des fichiers gardés hors ligne dans sw.js. À lancer avant chaque publication."""
import glob,hashlib,json,re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
F=sorted(f for p in('js/**/*.js','js/**/*.json','css/*','fonts/*','vendor/*','img/*.*','img/accueil/*')for f in glob.glob(p,recursive=True) if os.path.isfile(f))+['manifest.webmanifest']
h=hashlib.sha256()
for f in F+['index.html']:h.update(f.encode());h.update(open(f,'rb').read())
s=open('sw.js').read()
s=re.sub(r"const V='[^']*',LISTE=\[.*?\];",lambda m:"const V='%s',LISTE=%s;"%(h.hexdigest()[:12],json.dumps(['./']+F,separators=(',',':'))),s,flags=re.S)
open('sw.js','w').write(s);print(len(F)+1,'fichiers,',round(sum(os.path.getsize(f)for f in F)/1e6,1),'Mo')

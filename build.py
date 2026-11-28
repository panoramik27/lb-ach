#!/usr/bin/env python3
"""Assemble LB ACH : src/ + static/ -> docs/ (le dossier servi par GitHub Pages).
Usage : python3 build.py"""
import datetime, hashlib, json, pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent
SRC, STATIC, OUT = ROOT / 'src', ROOT / 'static', ROOT / 'docs'

def read(p): return p.read_text(encoding='utf8')

app = read(SRC / 'app.html').replace('/*CORE*/', read(SRC / 'core.js'), 1)
static_files = sorted(p for p in STATIC.rglob('*') if p.is_file())

# Version : date du jour + empreinte du contenu, pour que chaque changement déclenche la mise à jour sur les téléphones.
h = hashlib.sha1(app.encode('utf8'))
for p in static_files: h.update(p.read_bytes())
today = datetime.date.today()
version = today.strftime('%Y%m%d') + '-' + h.hexdigest()[:7]
app = app.replace('/*VERSION*/', version).replace('/*VERSION_DATE*/', today.strftime('%d/%m/%Y'))

if OUT.exists(): shutil.rmtree(OUT)
shutil.copytree(STATIC, OUT)
(OUT / 'index.html').write_text(read(SRC / 'index.tpl.html').replace('<!--APP-->', app, 1), encoding='utf8')
(OUT / '.nojekyll').write_text('', encoding='utf8')

files = ['./', 'index.html'] + [p.relative_to(STATIC).as_posix() for p in static_files if p.suffix != '.txt']
sw = read(SRC / 'sw.tpl.js').replace('/*VERSION*/', version).replace('/*FILES*/', json.dumps(files, ensure_ascii=False, indent=2))
(OUT / 'sw.js').write_text(sw, encoding='utf8')
print('LB ACH', version, '->', OUT, '(%d fichiers hors connexion)' % len(files))

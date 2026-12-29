"""Build the reviewed, temporary WordPress updater; never publish or touch hosting."""
from pathlib import Path
import hashlib,json,zipfile,shutil
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'wordpress/portfolio/plugin'
OUT=ROOT/'wordpress/portfolio/releases'
OUT.mkdir(exist_ok=True)
def sha(data):return hashlib.sha256(data).hexdigest()
books=json.loads((ROOT/'bordeaux/portfolio-vorschau/books.json').read_text())
(SRC/'books.json').write_text(json.dumps(books,ensure_ascii=False,indent=2)+'\n')
media={};(SRC/'media').mkdir(exist_ok=True)
for b in books:
 for name in [b['cover'],b['audio']]:
  source=ROOT/'bordeaux/portfolio-vorschau/assets'/name
  if not source.exists():source=ROOT/'bordeaux/assets'/name
  data=source.read_bytes();(SRC/'media'/name).write_bytes(data)
  media[name]={'sha256':sha(data),'bytes':len(data),'alt':'Original-Hörbuchcover: '+b['title']+' von '+b['author'] if name==b['cover'] else ''}
base=ROOT/'wordpress/theme/andreas-spricht-bordeaux'
functions=(base/'functions.php').read_text()
functions+='\n// BEGIN Andreas portfolio presentation 1.0.0\nrequire_once __DIR__ . "/portfolio.php";\n// END Andreas portfolio presentation 1.0.0\n'
(SRC/'payload/functions.php').write_text(functions)
files={}
for name in ['portfolio.php','portfolio.css','player.js','functions.php']:
 old=base/name;new=SRC/'payload'/name
 files[name]={'before':sha(old.read_bytes()) if old.exists() else None,'after':sha(new.read_bytes())}
(SRC/'manifest.json').write_text(json.dumps({'version':'1.0.0','files':files,'media':media},ensure_ascii=False,indent=2)+'\n')
path=OUT/'andreas-portfolio-update-1.0.0.zip'
with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z:
 allowed=['andreas-portfolio-update.php','installer.php','content.php','books.json','copy.json','manifest.json']+['payload/'+name for name in files]+['media/'+name for name in media]
 for name in sorted(allowed):
  file=SRC/name
  info=zipfile.ZipInfo('andreas-portfolio-update/'+name,(2026,12,29,0,0,0));info.external_attr=0o100644<<16;info.compress_type=zipfile.ZIP_DEFLATED
  z.writestr(info,file.read_bytes())
with zipfile.ZipFile(path) as z:assert z.testzip() is None
(OUT/'BUILD.json').write_text(json.dumps({'version':'1.0.0','zip':path.name,'sha256':sha(path.read_bytes()),'bytes':path.stat().st_size,'manifest':{'files':files,'media':media}},ensure_ascii=False,indent=2)+'\n')
print(path)

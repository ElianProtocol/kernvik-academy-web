"""Regenerate the offline manifest whenever published assets change."""
from pathlib import Path
from hashlib import sha256
import json
root=Path(__file__).resolve().parents[1]
files=['index.html','watchlist.html','manifest.webmanifest']+sorted(str(p.relative_to(root)) for p in (root/'assets').rglob('*') if p.is_file())
digest=sha256()
for file in files:
 digest.update(file.encode());digest.update((root/file).read_bytes())
source=(root/'tools/sw.template.js').read_text()
digest.update(source.encode())
hashes=[sha256((root/file).read_bytes()).hexdigest() for file in files]
source=source.replace('__HASHES__',json.dumps(hashes))
version=digest.hexdigest()[:16]
(root/'sw.js').write_text(source.replace('__VERSION__',version).replace('__FILES__',json.dumps(files)))
print('Offline version:',version,'files:',len(files))

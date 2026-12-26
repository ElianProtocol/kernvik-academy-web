"""Verify every public offline asset and disallow accidental private payload files."""
from pathlib import Path
import base64, hashlib, json, re, subprocess
root=Path(__file__).resolve().parents[1]
s=(root/'sw.js').read_text()
files,hashes=map(json.loads,re.search(r'const FILES=(\[.*?\]), HASHES=(\[.*?\]);',s).groups())
expected=['index.html','watchlist.html','manifest.webmanifest']+sorted(str(p.relative_to(root)) for p in (root/'assets').rglob('*') if p.is_file())
assert files==expected and len(files)==len(hashes)==len(set(files))
for name,digest in zip(files,hashes):
 p=root/name
 assert hashlib.sha256(p.read_bytes()).hexdigest()==digest, name
 assert not re.search(r'(academy-content\.json|academy-data\.js|\.env|\.sql$)',name),name
 if name.endswith('.js'):subprocess.run(['node','--check',str(p)],check=True)
 data=p.read_bytes()
 assert not re.search(rb'sb_secret_[A-Za-z0-9_-]{20,}',data),name
 # Reject embedded legacy high-privilege Supabase JWTs, without logging the token.
 for token in re.findall(rb'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+',data):
  try:
   part=token.split(b'.')[1]; claims=json.loads(base64.urlsafe_b64decode(part+b'='*((-len(part))%4)))
  except (ValueError,TypeError):
   continue
  assert not isinstance(claims,dict) or claims.get('role') not in ('service_role','supabase_admin'),name
assert hashlib.sha256((root/'index.html').read_bytes()).digest()==hashlib.sha256((root/'watchlist.html').read_bytes()).digest()
assert 'kv-private-content-v1' in (root/'assets/private-cache.js').read_text()
assert 'kernvik:local-video:v1' in (root/'assets/library.js').read_text()
assert 'kv-offline-links-v1' in (root/'assets/library.js').read_text()
before=s
subprocess.run(['python3',str(root/'tools/build_version.py')],check=True)
assert (root/'sw.js').read_text()==before,'Service worker manifest was not deterministic'
print(f'{len(files)} offline assets: hashes, manifest, JavaScript and compatibility checks PASS')

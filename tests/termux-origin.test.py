"""Non-production allowlist and old/new queue compatibility tests."""
import importlib.util
import hmac
import json
import tempfile
import unittest
import threading
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('termux_opener',root/'tools/termux-url-opener.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class Origins(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory()
  self.orig=mod.ORIGINS_FILE
  mod.ORIGINS_FILE=Path(self.tmp.name)/'origins'
 def tearDown(self):
  mod.ORIGINS_FILE=self.orig
  self.tmp.cleanup()
 def test_old_and_exact_new(self):
  old=mod.LEGACY_ORIGIN+'/kernvik-academy-web/#kv1=720.abcdefghijk'
  self.assertEqual(mod.parse(old),('720',['https://www.youtube.com/watch?v=abcdefghijk']))
  new='https://academy.example.pages.dev'
  with self.assertRaises(ValueError):mod.parse(new+'/#kv1=720.abcdefghijk')
  self.assertEqual(mod.allow_origin(new),new)
  self.assertEqual(mod.parse(new+'/#kv1=720.abcdefghijk'),mod.parse(old))
  for invalid in [new+'.evil.example/#kv1=720.abcdefghijk',new+'/foo/#kv1=720.abcdefghijk',new+'/?x=1#kv1=720.abcdefghijk']:
   with self.assertRaises(ValueError):mod.parse(invalid)
 def test_unsafe_origins_rejected(self):
  for url in ['https://*.pages.dev','http://academy.pages.dev','https://user@academy.pages.dev','https://academy.pages.dev:8443','https://academy.pages.dev/path','https://academy.pages.dev#x']:
   with self.assertRaises(ValueError):mod.allow_origin(url)
  self.assertEqual(mod.allowed_origins(),{mod.LEGACY_ORIGIN})
 def test_loopback_cors_replies_only_to_exact_origins(self):
  new='https://academy.example.pages.dev'
  mod.allow_origin(new)
  server=ThreadingHTTPServer((mod.HOST,0),mod.Video)
  port=mod.PORT;mod.PORT=server.server_port
  thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
  try:
   for origin,status in [(mod.LEGACY_ORIGIN,204),(new,204),(new+'.evil.example',403)]:
    conn=HTTPConnection(mod.HOST,mod.PORT,timeout=2)
    try:
     conn.request('OPTIONS','/videos',headers={'Origin':origin})
     response=conn.getresponse();response.read();self.assertEqual(response.status,status)
     self.assertEqual(response.getheader('Access-Control-Allow-Origin'),origin if status==204 else None)
     if status==204:self.assertEqual(response.getheader('Vary'),'Origin')
    finally:conn.close()
  finally:
   server.shutdown();server.server_close();mod.PORT=port
 def test_pair_proof_matches_browser_protocol_without_bearer(self):
  # All state stays in a disposable synthetic root. Never read the installed key or files.
  saved=(mod.KEY,mod.ROOT,mod.REPORT,mod.PORT)
  mod.KEY=Path(self.tmp.name)/'synthetic-key'
  mod.ROOT=Path(self.tmp.name)/'empty-videos';mod.ROOT.mkdir()
  mod.REPORT=Path(self.tmp.name)/'absent-report'
  key='k'*24;mod.KEY.write_text(key)
  server=ThreadingHTTPServer((mod.HOST,0),mod.Video);server.key=key;mod.PORT=server.server_port
  thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
  try:
   def request(path,auth=None):
    conn=HTTPConnection(mod.HOST,mod.PORT,timeout=2)
    try:
     headers={'Origin':mod.LEGACY_ORIGIN}
     if auth:headers['Authorization']='Bearer '+auth
     conn.request('GET',path,headers=headers)
     response=conn.getresponse();return response.status,response.getheader('Content-Length'),response.read()
    finally:conn.close()
   nonce='/pair/'+'0'*32
   status,length,proof=request(nonce)
   self.assertEqual((status,length),(200,'64'))
   self.assertTrue(hmac.compare_digest(proof,hmac.digest(key.encode(),nonce.encode(),'sha256').hex().encode()))
   self.assertEqual(request('/videos')[0],403)
   status,_,inventory=request('/videos',key)
   self.assertEqual(status,200);self.assertEqual(json.loads(inventory)['_metadata'],{})
   second='/pair/'+'1'*32
   self.assertNotEqual(proof,request(second)[2])
  finally:
   server.shutdown();server.server_close()
   mod.KEY,mod.ROOT,mod.REPORT,mod.PORT=saved
if __name__=='__main__':unittest.main()

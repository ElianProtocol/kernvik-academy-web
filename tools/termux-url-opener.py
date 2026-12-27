#!/data/data/com.termux/files/usr/bin/python
"""KERNVIK video queue. Accept a compact share URL or a direct video link."""
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

LEGACY_ORIGIN = 'https://elianprotocol.github.io'
ORIGINS_FILE = Path.home()/'.kernvik-academy-origins'

def exact_origin(text):
    """Explicit HTTPS origin; no wildcard, path, credentials or port."""
    u = urlsplit(text.strip())
    if (u.scheme != 'https' or not u.hostname or not re.fullmatch(r'[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+', u.hostname)
            or u.netloc != u.hostname or u.path not in ('','/') or u.query or u.fragment):
        raise ValueError('Нужен точный HTTPS-адрес без пути, например https://academy.pages.dev')
    return 'https://'+u.hostname

def allowed_origins():
    origins = {LEGACY_ORIGIN}
    try:
        for line in ORIGINS_FILE.read_text().splitlines():
            if line.strip():
                try: origins.add(exact_origin(line))
                except ValueError: pass
    except (OSError, UnicodeError):
        pass
    return origins

def allow_origin(text):
    value = exact_origin(text)
    origins = allowed_origins()
    origins.add(value)
    with tempfile.NamedTemporaryFile(mode='w', dir=ORIGINS_FILE.parent, delete=False) as f:
        f.write('\n'.join(sorted(origins))+'\n')
    os.replace(f.name, ORIGINS_FILE)
    return value

def parse(text):
    text = text.strip()
    u = urlsplit(text)
    origin = u.scheme+'://'+u.netloc
    expected_path = '/kernvik-academy-web/' if origin == LEGACY_ORIGIN else '/'
    if (origin in allowed_origins() and u.path == expected_path and not u.query and u.fragment.startswith('kv1=')):
        height, *ids = u.fragment[4:].split('.')
    else:
        height = '720'
        if u.scheme != 'https':
            raise ValueError
        if u.hostname in ('rutube.ru','www.rutube.ru') and u.path.startswith('/video/'):
            ids = [u.path.strip('/').split('/')[-1]]
        elif u.hostname in ('www.youtube.com','youtube.com','m.youtube.com') and u.path == '/watch':
            ids = [parse_qs(u.query).get('v',[''])[0]]
        elif u.hostname == 'youtu.be':
            ids = [u.path.strip('/')]
        else:
            raise ValueError
    if height not in ('360','480','720','1080') or not 1 <= len(ids) <= 100:
        raise ValueError
    urls = []
    for item in dict.fromkeys(ids):
        if re.fullmatch('[a-fA-F0-9]{32}',item):
            urls.append('https://rutube.ru/video/'+item+'/')
        elif re.fullmatch('[a-zA-Z0-9_-]{11}',item):
            urls.append('https://www.youtube.com/watch?v='+item)
        else:
            raise ValueError
    return height, urls

import os
import json
import secrets
import mimetypes
import hashlib
import time
from http.client import HTTPConnection, HTTPException
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = '127.0.0.1'
PORT = 38671
ORIGIN = LEGACY_ORIGIN
ROOT = Path.home()/'storage/downloads/KERNVIK'
KEY = Path.home()/'.kernvik-video-key'
TICKETS = {}  # opaque capability -> (catalog ID, canonical root, root identity, basename, file identity)
MAX_TICKETS = 10000

def rotate():
    with tempfile.NamedTemporaryFile(mode='w', dir=KEY.parent, delete=False) as f:
        f.write(secrets.token_urlsafe(18))
    os.replace(f.name,KEY)

def secret():
    if not KEY.exists():
        rotate()
    return read_key()

def read_key():
    key = KEY.read_text().strip()
    if not re.fullmatch(r'[a-zA-Z0-9_-]{24}',key):
        raise ValueError('Повреждён ключ KERNVIK')
    return key

import shutil
import threading
import concurrent.futures
import math
import hmac
import fcntl
import stat

REPORT=Path.home()/'.kernvik-last-run.json'
SALT=secrets.token_bytes(32)
INDEX=concurrent.futures.ThreadPoolExecutor(max_workers=1)
LOCK=threading.Lock()
WORK={}
WARN=10*1024**3

def identity(p):
    stat=p.lstat()
    return (p.name,stat.st_ino,stat.st_size,stat.st_mtime_ns)

def filekey(p):
    return 'file-'+hashlib.sha256(os.fsencode(p.name)).hexdigest()

def scan():
    media={}
    for p in sorted(ROOT.iterdir()):
        match=re.search(r'\[([a-fA-F0-9]{32}|[a-zA-Z0-9_-]{11})\]\.[^.]+$',p.name)
        if (p.name.startswith('.') or p.suffix.lower() not in ('.mp4','.mkv','.webm','.mov','.m4v')
                or re.search(r'\.(?:f[0-9][\w-]*|temp|part)\.[^.]+$',p.name) and not match
                or p.is_symlink() or not p.is_file()):
            continue
        try:
            if not p.stat().st_size:
                continue
            k=match[1] if match else filekey(p)
            if k in media:
                if p.stat().st_size>media[k].stat().st_size:
                    media[k],p=p,media[k]
                k=filekey(p)
            media[k]=p
        except FileNotFoundError:
            continue
    return media

def root_identity(st):
    return (st.st_dev, st.st_ino)

def file_identity(st):
    if not stat.S_ISREG(st.st_mode) or st.st_size <= 0:
        raise OSError('Not a regular nonempty media file')
    return (st.st_dev, st.st_ino, st.st_size, st.st_mtime_ns, st.st_ctime_ns)

def root_fd():
    # Termux ~/storage/downloads can itself be an intentional symlink.
    # Pin its resolved directory and verify identity on every range.
    root = ROOT.resolve(strict=True)
    fd = os.open(root, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        st = os.fstat(fd)
        if not stat.S_ISDIR(st.st_mode):
            raise OSError('Not a directory')
        return root, fd, root_identity(st)
    except BaseException:
        os.close(fd)
        raise

def issue_tickets(items, server, key):
    # Avoid an unbounded capability table. Refuse an enormous inventory rather
    # than silently imply omitted files are missing.
    if len(items) > MAX_TICKETS:
        raise OverflowError('Inventory exceeds capability limit')
    root, fd, root_id = root_fd()
    candidates = {}
    paths = {}
    try:
        for i,p in items.items():
            try:
                if p.parent.resolve(strict=True) != root or p.name in ('','.','..'):
                    continue
                sig = file_identity(os.stat(p.name, dir_fd=fd, follow_symlinks=False))
                candidates[i] = (i, root, root_id, p.name, sig)
                paths[i] = root/p.name
            except (OSError,ValueError):
                continue
    finally:
        os.close(fd)
    with LOCK:
        if not secrets.compare_digest(server.key, key):
            raise PermissionError('Key changed')
        old = {entry:ticket for ticket,entry in TICKETS.items()}
        replacement = {}
        result = {}
        for i,entry in candidates.items():
            ticket = old.get(entry) or secrets.token_urlsafe(24)
            replacement[ticket] = entry
            result[i] = ticket
        TICKETS.clear()
        TICKETS.update(replacement)
    return result,paths

def open_ticket(ticket):
    # O(1) lookup; do not rescan the video directory for each Range/HEAD.
    # The token is tied to one immutable file identity and configured root.
    if not re.fullmatch(r'[a-zA-Z0-9_-]{32}',ticket):
        raise KeyError('Invalid ticket')
    with LOCK:
        entry = TICKETS.get(ticket)
    if entry is None:
        raise KeyError('Unknown ticket')
    _,expected_root,expected_root_id,name,expected = entry
    root, rootfd, root_id = root_fd()
    mediafd = None
    try:
        if root != expected_root or root_id != expected_root_id or name in ('','.','..') or Path(name).name != name:
            raise OSError('Root or path changed')
        if file_identity(os.stat(name,dir_fd=rootfd,follow_symlinks=False)) != expected:
            raise OSError('File changed')
        mediafd = os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=rootfd)
        if file_identity(os.fstat(mediafd)) != expected or file_identity(os.stat(name,dir_fd=rootfd,follow_symlinks=False)) != expected:
            raise OSError('File changed after lookup')
        # Check the capability is still current after opening (key rotation or
        # a concurrent new inventory may have invalidated it).
        with LOCK:
            if TICKETS.get(ticket) != entry:
                raise KeyError('Ticket invalidated')
        stream = os.fdopen(mediafd,'rb')
        mediafd = None
        return root/name,stream
    finally:
        if mediafd is not None:
            os.close(mediafd)
        os.close(rootfd)

def inspect_file(p):
    duration=0
    sample=''
    try:
        with open(os.open(p,os.O_RDONLY|os.O_NOFOLLOW),'rb') as f:
            size=os.fstat(f.fileno()).st_size
            digest=hashlib.sha256(str(size).encode())
            for offset in (0,size//2,max(0,size-65536)):
                f.seek(offset)
                digest.update(f.read(65536))
            sample=digest.hexdigest()
        out=subprocess.check_output(['ffprobe','-v','error','-protocol_whitelist','file',
            '-show_entries','format=duration','-of','csv=p=0',str(p)],timeout=15,stderr=subprocess.DEVNULL)
        value=float(out)
        if math.isfinite(value) and value>0:
            duration=round(value,2)
    except (OSError,ValueError,subprocess.SubprocessError):
        pass
    return duration,sample

def capability(sig):
    return hmac.digest(SALT,repr(sig).encode(),'sha256').hex()

def inventory(items):
    meta={}
    live=set()
    with LOCK:
        for i,p in items.items():
            sig=identity(p)
            live.add(sig)
            if sig not in WORK:
                WORK[sig]=INDEX.submit(inspect_file,p)
            job=WORK[sig]
            duration,sample=job.result() if job.done() else (None,'')
            meta[i]=[sig[0],sig[2],duration,sig[3]//1000000,capability(sig),sample]
        for sig in set(WORK)-live:
            WORK.pop(sig).cancel()
    space=shutil.disk_usage(ROOT)
    try:
        report=json.loads(REPORT.read_text())
    except (ValueError,OSError):
        report=None
    return {'_metadata':meta,'_disk':{'free':space.free,'total':space.total,'warn':WARN},'_report':report}

def remove_one(code):
    with LOCK:
        if not re.fullmatch('[a-f0-9]{64}',code):
            return 400
        for p in scan().values():
            sig=identity(p)
            if hmac.compare_digest(code,capability(sig)) and not p.is_symlink() and identity(p)==sig:
                p.unlink()
                return 204
    return 409

class Video(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def reply(self,status,length=0,kind='text/plain',headers=None):
        self.send_response(status)
        self.send_header('Access-Control-Allow-Origin',self.headers.get('Origin'))
        self.send_header('Vary','Origin')
        self.send_header('Access-Control-Allow-Private-Network','true')
        self.send_header('Access-Control-Allow-Headers','Authorization, Range')
        self.send_header('Access-Control-Allow-Methods','GET, HEAD, OPTIONS, DELETE')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(length))
        for name,value in (headers or {}).items():
            self.send_header(name,value)
        self.end_headers()

    def handle_video(self):
        if self.headers.get('Host')!=f'{HOST}:{PORT}' or self.headers.get('Origin') not in allowed_origins():
            return self.send_error(403)
        if self.command=='OPTIONS':
            return self.reply(204)
        try:
            key=read_key()
        except (OSError,ValueError):
            return self.reply(503)
        with LOCK:
            if key!=self.server.key:
                TICKETS.clear()
                self.server.key=key
        if self.command=='GET' and re.fullmatch('/pair/[a-f0-9]{32}',self.path):
            proof=hmac.digest(key.encode(),self.path.encode(),'sha256').hex().encode()
            self.reply(200,len(proof))
            self.wfile.write(proof)
            return
        if self.command=='DELETE':
            if not self.path.startswith('/remove/') or not secrets.compare_digest(self.headers.get('Authorization','').encode(),('Bearer '+key).encode()):
                return self.reply(403)
            try:
                return self.reply(remove_one(self.path[8:]))
            except OSError:
                return self.reply(409)
        if self.path=='/videos':
            if not secrets.compare_digest(self.headers.get('Authorization','').encode(),('Bearer '+key).encode()):
                return self.reply(403)
            try:
                items=scan()
            except OSError:
                return self.reply(503)
            try:
                result,verified_items=issue_tickets(items,self.server,key)
                result.update(inventory(verified_items))
                result['_bridge']=57  # optional; old clients ignore unknown metadata
            except OverflowError:
                return self.reply(413)
            except PermissionError:
                return self.reply(403)
            except OSError:
                return self.reply(503)
            data=json.dumps(result).encode()
            self.reply(200,len(data),'application/json')
            if self.command=='GET':
                self.wfile.write(data)
            return
        if not self.path.startswith('/play/'):
            return self.reply(404)
        try:
            p,stream=open_ticket(self.path[6:])
        except (KeyError,OSError,ValueError):
            return self.reply(404)
        with stream:
            size=os.fstat(stream.fileno()).st_size
            a,b=0,size-1
            r=self.headers.get('Range')
            headers={'Accept-Ranges':'bytes'}
            if r:
                m=re.fullmatch(r'bytes=(\d{0,18})-(\d{0,18})',r)
                if not m or not any(m.groups()):
                    return self.reply(416,headers={'Content-Range':f'bytes */{size}'})
                if m[1]:
                    a=int(m[1])
                    if m[2]:
                        b=min(b,int(m[2]))
                else:
                    a=max(0,size-int(m[2]))
                if a>b:
                    return self.reply(416,headers={'Content-Range':f'bytes */{size}'})
                headers['Content-Range']=f'bytes {a}-{b}/{size}'
            left=b-a+1
            self.reply(206 if r else 200,left,mimetypes.guess_type(str(p))[0] or 'video/mp4',headers)
            if self.command=='HEAD':
                return
            stream.seek(a)
            while left:
                chunk=stream.read(min(left,262144))
                if not chunk:
                    break
                self.wfile.write(chunk)
                left-=len(chunk)

    def do_GET(self):
        try:
            self.handle_video()
        except (BrokenPipeError,ConnectionResetError):
            pass
    do_DELETE=do_HEAD=do_OPTIONS=do_GET

def serve():
    ROOT.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer((HOST,PORT),Video) as server:
        server.key=secret()
        server.serve_forever()

def verify_service(key, origin=ORIGIN):
    client=HTTPConnection(HOST,PORT,timeout=8)
    try:
        # Never pass the key to an unknown listener on the local port.
        path='/pair/'+secrets.token_hex(16)
        client.request('GET',path,headers={'Origin':origin})
        proof=client.getresponse()
        expected=hmac.digest(key.encode(),path.encode(),'sha256').hex().encode()
        if proof.status!=200 or not hmac.compare_digest(proof.read(65),expected):
            raise SystemExit('Старая или другая служба на порту 38671. Перезагрузи планшет и повтори --pair.')
        client.close()
        client.request('GET','/videos',headers={'Origin':origin,'Authorization':'Bearer '+key})
        response=client.getresponse()
        if response.status!=200:
            raise SystemExit(f'HTTP {response.status}. Проверь доступ Termux к папке Download/KERNVIK.')
        data=json.loads(response.read())
        print('HTTP 200 · файлов:',len(data['_metadata']))
    finally:
        client.close()

def start():
    pairing=sys.argv[1:] in (['--pair'],['--rekey'])
    if sys.argv[1:]==['--rekey']:
        rotate()
    key=secret()
    proc=None
    for attempt in range(30):
        try:
            if pairing:
                for origin in sorted(allowed_origins()):
                    verify_service(key, origin)
            else:
                import socket
                with socket.create_connection((HOST,PORT),timeout=1):
                    return
            break
        except ConnectionRefusedError:
            if proc is None:
                proc=subprocess.Popen([sys.executable,str(Path(__file__).resolve()),'--serve'],
                    stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
                if not pairing:
                    return
            if proc.poll() is not None or attempt==29:
                raise SystemExit('Служба не запустилась. Проверь ~/bin/termux-url-opener --serve')
            time.sleep(.15)
        except (OSError,HTTPException,ValueError,KeyError):
            if not pairing:
                return
            raise SystemExit('Не удалось проверить службу. Проверь доступ к папке Download/KERNVIK.')
    if pairing:
        print('Ключ для вкладки Офлайн (не пересылай его):')
        print(key)


def download(url,h,folder):
    item=url.split('v=')[-1] if 'youtube.com' in url else url.rstrip('/').split('/')[-1]
    if item in scan():
        return item,'skip','Уже скачано'
    if shutil.disk_usage(folder).free<WARN:
        print('Внимание: свободно меньше 10 ГиБ')
    args=['yt-dlp','--no-playlist','--js-runtimes','node','--continue','--no-overwrites',
          '--retries','5','--fragment-retries','5','--retry-sleep','exp=1:10',
          '--retry-sleep','fragment:exp=1:10','--abort-on-unavailable-fragments',
          '--no-mtime','--merge-output-format','mp4','-P',str(folder),
          '-o','%(title).110B [%(id)s].%(ext)s']
    formats=f'bv*[height<={h}][ext=mp4]+ba[ext=m4a]/b[height<={h}][ext=mp4]/bv*[height<={h}]+ba/b[height<={h}]'
    reason='Ошибка загрузки'
    for mode in (['-f',formats],['-S',f'res:{h},ext']):
        if mode[0]=='-S':
            print('Нет подходящего формата. Подбираю ближайший, он может быть выше выбранного.')
        proc=subprocess.Popen(args+mode+['--',url],stderr=subprocess.PIPE,text=True,errors='replace')
        fallback=False
        for line in proc.stderr:
            print(line,end='',file=sys.stderr)
            if 'requested format is not available' in line.lower():
                fallback=True
                reason='Нет подходящего формата'
            elif 'sign in' in line.lower():
                reason='Площадка требует вход'
            elif 'no space left' in line.lower():
                reason='Недостаточно места'
            elif 'timed out' in line.lower():
                reason='Тайм-аут сети'
        if proc.wait()==0:
            return item,'ok','Скачано'
        if not fallback:
            break
    return item,'failed',reason

def batch(urls,h,folder):
    results=[]
    for i,url in enumerate(urls,1):
        print(f'[{i}/{len(urls)}]',flush=True)
        try:
            record=download(url,h,folder)
        except OSError as exc:
            record=(url,'failed',str(exc.strerror))
        results.append(record)
        print(record[2])
        tmp=REPORT.with_suffix('.tmp')
        tmp.write_text(json.dumps({'time':int(time.time()),'items':results,'count':len(urls)}))
        tmp.replace(REPORT)
    failed=[x for x in results if x[1]=='failed']
    print(f'Загружено: {sum(x[1]=="ok" for x in results)} · пропущено: {sum(x[1]=="skip" for x in results)} · ошибок: {len(failed)}')
    for item,_,reason in failed:
        print(item,reason)
    print('Отчёт во вкладке Офлайн.')

def main():
    try:
        h, urls = parse(sys.argv[1] if len(sys.argv)>1 else input('Вставь ссылку очереди: '))
    except ValueError:
        print('Нужна ссылка очереди KERNVIK или отдельного ролика RUTUBE / YouTube.')
        return
    folder = Path.home()/'storage/downloads/KERNVIK'
    folder.mkdir(exist_ok=True,parents=True)
    print(f'KERNVIK • {len(urls)} видео • до {h}p')
    if len(urls)>1 and input('Скачать все? [y/N] ').strip().lower() not in ('y','да'):
        return
    with (Path.home()/'.kernvik-queue.lock').open('w') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        batch(urls,h,folder)

if __name__ == '__main__':
    if len(sys.argv)==3 and sys.argv[1]=='--allow-origin':
        try:
            print('Разрешён точный адрес:',allow_origin(sys.argv[2]))
            print('Старая Академия остаётся доступной. Ключ и видео не изменены.')
        except ValueError as exc:
            raise SystemExit(str(exc))
        sys.exit()
    if sys.argv[1:]==['--list-origins']:
        print('\n'.join(sorted(allowed_origins())))
        sys.exit()
    if sys.argv[1:]==['--serve']:
        serve()
        sys.exit()
    start()
    if sys.argv[1:] in (['--pair'],['--rekey']):
        sys.exit()
    main()
    input('Enter для выхода ')

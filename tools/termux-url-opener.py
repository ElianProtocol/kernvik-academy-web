#!/data/data/com.termux/files/usr/bin/python
"""KERNVIK video queue. Accept a compact share URL or a direct video link."""
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

PREFIX = 'https://elianprotocol.github.io/kernvik-academy-web/#kv1='

def parse(text):
    text = text.strip()
    if text.startswith(PREFIX):
        height, *ids = text[len(PREFIX):].split('.')
    else:
        u = urlsplit(text)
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
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = '127.0.0.1'
PORT = 38671
ORIGIN = 'https://elianprotocol.github.io'
ROOT = Path.home()/'storage/downloads/KERNVIK'
KEY = Path.home()/'.kernvik-video-key'
TICKETS = {}

def secret():
    if not KEY.exists():
        with open(os.open(KEY, os.O_CREAT|os.O_EXCL|os.O_WRONLY, 0o600),'w') as f:
            f.write(secrets.token_urlsafe(18))
    key = KEY.read_text().strip()
    if not re.fullmatch(r'[\w-]{24}',key):
        raise ValueError('Повреждён ключ KERNVIK')
    return key

import shutil
import threading
import concurrent.futures
import math
import hmac
import fcntl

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
        self.send_header('Access-Control-Allow-Origin',ORIGIN)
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
        if self.headers.get('Host')!=f'{HOST}:{PORT}' or self.headers.get('Origin')!=ORIGIN:
            return self.send_error(403)
        if self.command=='OPTIONS':
            return self.reply(204)
        if self.command=='DELETE':
            if not self.path.startswith('/remove/') or not secrets.compare_digest(self.headers.get('Authorization','').encode(),('Bearer '+self.server.key).encode()):
                return self.reply(403)
            try:
                return self.reply(remove_one(self.path[8:]))
            except OSError:
                return self.reply(409)
        if self.path=='/videos':
            if not secrets.compare_digest(self.headers.get('Authorization','').encode(),('Bearer '+self.server.key).encode()):
                return self.reply(403)
            try:
                items=scan()
            except OSError:
                return self.reply(503)
            result={i:TICKETS.setdefault(i,secrets.token_urlsafe(24)) for i in items}
            try:
                result.update(inventory(items))
            except OSError:
                return self.reply(503)
            data=json.dumps(result).encode()
            self.reply(200,len(data),'application/json')
            if self.command=='GET':
                self.wfile.write(data)
            return
        item=next((k for k,t in TICKETS.copy().items() if self.path=='/play/'+t),None)
        if not item:
            return self.reply(404)
        try:
            p=scan()[item]
            stream=open(os.open(p,os.O_RDONLY|os.O_NOFOLLOW),'rb')
        except (KeyError,OSError):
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

def start():
    key=secret()
    proc=subprocess.Popen([sys.executable,str(Path(__file__).resolve()),'--serve'],
        stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
    if '--pair' in sys.argv:
        time.sleep(.4)
        print('Ключ для вкладки Офлайн (не пересылай его):')
        print(key)
        print('Если подключение не работает, запусти ~/bin/termux-url-opener --serve')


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
    if sys.argv[1:]==['--serve']:
        serve()
        sys.exit()
    start()
    if sys.argv[1:]==['--pair']:
        sys.exit()
    main()
    input('Enter для выхода ')

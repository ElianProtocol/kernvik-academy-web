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

def scan():
    media = {}
    for p in ROOT.iterdir():
        match = re.search(r'\[([a-fA-F0-9]{32}|[a-zA-Z0-9_-]{11})\]\.(mp4|webm|mkv|mov|m4v)$',p.name,re.I)
        if (p.name.startswith('.') or p.suffix.lower() not in ('.mp4','.mkv','.webm','.mov','.m4v')
                or re.search(r'\.f[0-9][\w-]*\.[^.]+$',p.name) or p.is_symlink() or not p.is_file()):
            continue
        try:
            size = p.stat().st_size
        except FileNotFoundError:
            continue
        if size:
            k = match[1] if match else 'file-'+hashlib.sha256(os.fsencode(p.name)).hexdigest()
            if k not in media or size>media[k][0]:
                media[k] = (size,p)
    return {k:p for k,(_,p) in media.items()}

class Video(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def reply(self,status,length=0,kind='text/plain',headers=None):
        self.send_response(status)
        self.send_header('Access-Control-Allow-Origin',ORIGIN)
        self.send_header('Access-Control-Allow-Private-Network','true')
        self.send_header('Access-Control-Allow-Headers','Authorization, Range')
        self.send_header('Access-Control-Allow-Methods','GET, HEAD, OPTIONS')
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
        if self.path=='/videos':
            if not secrets.compare_digest(self.headers.get('Authorization','').encode(),('Bearer '+self.server.key).encode()):
                return self.reply(403)
            try:
                items=scan()
            except OSError:
                return self.reply(503)
            result={i:TICKETS.setdefault(i,secrets.token_urlsafe(24)) for i in items}
            try:
                result['_metadata']={i:[p.name,p.stat().st_size] for i,p in items.items()}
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
    do_HEAD=do_OPTIONS=do_GET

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
    failed = 0
    for i,url in enumerate(urls,1):
        print(f'[{i}/{len(urls)}]',flush=True)
        result = subprocess.run(['yt-dlp','--no-playlist','--js-runtimes','node',
            '--continue','--no-overwrites','--merge-output-format','mp4',
            '-f',f'bv*[height<={h}][ext=mp4]+ba[ext=m4a]/b[height<={h}][ext=mp4]/bv*[height<={h}]+ba/b[height<={h}]',
            '-P',str(folder),'-o',f'%(title).110B {h}p [%(id)s].%(ext)s','--',url])
        failed += int(result.returncode != 0)
    print(f'Без ошибок: {len(urls)-failed}/{len(urls)}. Открой вкладку Офлайн в академии.')

if __name__ == '__main__':
    if sys.argv[1:]==['--serve']:
        serve()
        sys.exit()
    start()
    if sys.argv[1:]==['--pair']:
        sys.exit()
    main()
    input('Enter для выхода ')

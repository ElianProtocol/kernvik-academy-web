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
    print(f'Без ошибок: {len(urls)-failed}/{len(urls)}. В академии выбери Офлайн → Выбрать файлы.')

if __name__ == '__main__':
    main()
    input('Enter для выхода ')

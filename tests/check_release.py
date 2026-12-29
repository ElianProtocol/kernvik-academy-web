"""Verify offline integrity and the public GitHub Pages release boundary."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
# A tracked file is always checked, including tracked files in these directories.
LOCAL_DIRS = {'.git', 'node_modules', '__pycache__', '.pytest_cache', '.venv'}
PRIVATE_NAME = re.compile(r'(academy-content\.json|academy-data\.js|\.env|\.sql$|\.kvbackup$)', re.I)
PRIVATE_BANK = re.compile(
    r'(?:interview50|portfolio50|workshift50|coreaudit51|foundation51|socskills51|'
    r'vaultaudit52|visual59|visual65|glossary65|real60|train60|simulations47|exam49|academy-content|academy-data)'
    r'[^/]*\.json$', re.I)
SECRET = re.compile(rb'sb_secret_[A-Za-z0-9_-]{20,}')
JWT = re.compile(rb'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+')
PRIVATE_FORMATS = ('kernvik-protected-content', 'KERNVIK-device-migration-v1',
                   'kernvik-encrypted-course-backup')


def public_files(root):
    """Enumerate tracked + prospective unignored release files (not just the SW)."""
    root = Path(root).resolve()

    def git_files(*args):
        data = subprocess.run(
            ['git', '-C', str(root), 'ls-files', '-z', *args],
            check=True, stdout=subprocess.PIPE,
        ).stdout
        return {os.fsdecode(name) for name in data.split(b'\0') if name}

    if (root / '.git').exists():
        tracked = git_files('--cached')
        untracked = git_files('--others', '--exclude-standard')
        paths = tracked | {
            name for name in untracked
            if not LOCAL_DIRS.intersection(Path(name).parts)
        }
        # A tracked file locally deleted from the next release has no content.
        return sorted(name for name in paths
                      if os.path.lexists(root / name))

    # Also support a source archive without Git metadata.
    paths = []
    for directory, dirs, names in os.walk(root, followlinks=False):
        for dirname in list(dirs):
            path = Path(directory) / dirname
            if dirname in LOCAL_DIRS:
                dirs.remove(dirname)
            elif path.is_symlink():
                paths.append(path.relative_to(root).as_posix())
                dirs.remove(dirname)
        paths.extend((Path(directory) / name).relative_to(root).as_posix()
                     for name in names)
    return sorted(paths)


def boundary_error(reason, name):
    # Never include file contents/credentials in diagnostics, even if a token
    # was accidentally included in the filename.
    safe_name = os.fsencode(name)
    safe_name = SECRET.sub(b'[redacted]', safe_name)
    safe_name = JWT.sub(b'[redacted JWT]', safe_name)
    raise AssertionError(f'{reason}: {os.fsdecode(safe_name)!r}')


def check_credentials(data, name):
    if SECRET.search(data):
        boundary_error('Privileged Supabase secret in public release', name)
    for token in JWT.findall(data):
        try:
            part = token.split(b'.')[1]
            claims = json.loads(base64.urlsafe_b64decode(part + b'=' * ((-len(part)) % 4)))
        except (ValueError, TypeError):
            continue
        if isinstance(claims, dict) and claims.get('role') in ('service_role', 'supabase_admin'):
            boundary_error('Privileged Supabase JWT in public release', name)


def check_public_file(root, name):
    path = root / name
    # Do not dereference a release symlink (including a linked parent).
    if path.is_symlink() or any(parent.is_symlink()
                               for parent in path.parents if parent != root):
        boundary_error('Public release contains a symlink', name)
    if not path.is_file():
        boundary_error('Public release contains a non-file', name)
    if PRIVATE_NAME.search(name) or PRIVATE_BANK.search(name):
        boundary_error('Private filename in public release', name)

    check_credentials(os.fsencode(name), name)
    data = path.read_bytes()
    check_credentials(data, name)

    # Catch protected payloads and private backup/migration exports even if renamed.
    if data.lstrip(b'\xef\xbb\xbf \r\n\t').startswith(b'{'):
        try:
            payload = json.loads(data)
        except (ValueError, TypeError, RecursionError):
            pass
        else:
            if isinstance(payload, dict) and payload.get('format') in PRIVATE_FORMATS:
                boundary_error('Private data export in public release', name)
    return data


def check_public_tree(root):
    root = Path(root).resolve()
    names = public_files(root)
    for name in names:
        check_public_file(root, name)
    return len(names)


def check_offline(root):
    s = (root / 'sw.js').read_text()
    files, hashes = map(json.loads, re.search(
        r'const FILES=(\[.*?\]), HASHES=(\[.*?\]);', s).groups())
    expected = ['index.html', 'watchlist.html', 'manifest.webmanifest'] + sorted(
        p.relative_to(root).as_posix() for p in (root / 'assets').rglob('*') if p.is_file())
    assert files == expected and len(files) == len(hashes) == len(set(files))
    for name, digest in zip(files, hashes):
        # Offline assets must also be safe when locally ignored by Git.
        data = check_public_file(root, name)
        assert hashlib.sha256(data).hexdigest() == digest, name
        if name.endswith('.js'):
            subprocess.run(['node', '--check', str(root / name)], check=True)
    assert hashlib.sha256((root / 'index.html').read_bytes()).digest() == hashlib.sha256(
        (root / 'watchlist.html').read_bytes()).digest()
    assert 'kv-private-content-v1' in (root / 'assets/private-cache.js').read_text()
    assert 'kernvik:local-video:v1' in (root / 'assets/library.js').read_text()
    assert 'kv-offline-links-v1' in (root / 'assets/library.js').read_text()
    subprocess.run(['python3', str(root / 'tools/build_version.py')], check=True)
    assert (root / 'sw.js').read_text() == s, 'Service worker manifest was not deterministic'
    return len(files)


if __name__ == '__main__':
    count = check_public_tree(ROOT)
    count_offline = check_offline(ROOT)
    print(f'{count} public release files: private-data and privileged-credential checks PASS')
    print(f'{count_offline} offline assets: hashes, manifest, JavaScript and compatibility checks PASS')

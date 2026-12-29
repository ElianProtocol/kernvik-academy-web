"""Regression cases for the public site boundary, using only synthetic data."""
import base64
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from check_release import check_public_tree


def fake_jwt(role):
    def part(payload):
        return base64.urlsafe_b64encode(json.dumps(payload).encode()).rstrip(b'=')
    return b'.'.join((part({'alg': 'HS256', 'typ': 'JWT'}), part({'role': role}), b'synthetic'))


FAKE_SECRET = b'sb_' + b'secret_' + b'0' * 24


class PublicBoundaryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)

    def put(self, name, data=b'public'):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return path

    def git(self, *args):
        subprocess.run(['git', '-C', str(self.root), *args], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    def reject(self, name, data=b'public', reason='Private filename'):
        path = self.put(name, data)
        try:
            with self.assertRaisesRegex(AssertionError, reason) as caught:
                check_public_tree(self.root)
            self.assertIn(name, str(caught.exception))
            self.assertNotIn(FAKE_SECRET.decode(), str(caught.exception))
        finally:
            path.unlink()

    def test_public_shell_and_ordinary_test_code_allowed(self):
        self.put('index.html', b'<p>Public shell</p>')
        self.put('assets/public.js', b'const publicKey="sb_publishable_SYNTHETIC_0123456789";')
        self.put('docs/README.md', b'Do not commit academy-content.json or a .kvbackup export.')
        self.put('assets/private-cache.js', b"const ARCHIVE='kernvik-encrypted-course-backup';")
        self.put('tests/roles.js', b'const role="service_role";')
        self.put('tests/anon-token.txt', fake_jwt('anon'))
        self.put('.github/workflows/test.yml')
        self.assertEqual(check_public_tree(self.root), 7)

    def test_private_files_outside_offline_manifest_rejected(self):
        for name in ('academy-content.json', 'docs/backup-ACADEMY-CONTENT.JSON',
                     'tests/academy-data.js.bak', 'tools/.env.local', 'private.SQL',
                     'docs/backup-foundation51-v2.json'):
            with self.subTest(name=name):
                self.reject(name)

    def test_credentials_outside_offline_manifest_rejected(self):
        samples = ((FAKE_SECRET, 'Privileged Supabase secret'),
                   (fake_jwt('service_role'), 'Privileged Supabase JWT'),
                   (fake_jwt('supabase_admin'), 'Privileged Supabase JWT'))
        for name in ('root-notes.txt', 'docs/note.txt', 'tests/data.cjs', 'tools/runner.py'):
            for data, reason in samples:
                with self.subTest(name=name, reason=reason):
                    self.reject(name, b'prefix ' + data + b' suffix', reason)

    def test_credential_in_filename_rejected_and_redacted(self):
        for token in (FAKE_SECRET, fake_jwt('service_role')):
            path = self.put(token.decode() + '.txt')
            try:
                with self.assertRaisesRegex(AssertionError, 'Privileged Supabase') as caught:
                    check_public_tree(self.root)
                self.assertNotIn(token.decode(), str(caught.exception))
                self.assertIn('[redacted', str(caught.exception))
            finally:
                path.unlink()

    def test_renamed_private_exports_rejected(self):
        for marker in ('kernvik-protected-content', 'KERNVIK-device-migration-v1'):
            with self.subTest(marker=marker):
                self.reject('docs/renamed.txt', json.dumps({'format': marker}).encode(),
                            'Private data export')

    def test_encrypted_course_backup_rejected_under_any_name(self):
        for name in ('KERNVIK-course-2026-01-01.kvbackup', 'docs/course.KVBACKUP'):
            with self.subTest(name=name):
                self.reject(name)
        backup = json.dumps({
            'format': 'kernvik-encrypted-course-backup', 'revision': 1,
            'owner': 'synthetic-owner', 'created': 1,
            'salt': 'fixture', 'iv': 'fixture', 'cipher': 'fixture',
        }).encode()
        self.reject('docs/renamed-backup.txt', backup, 'Private data export')

    def test_ignored_local_folders_in_git_and_archives(self):
        self.put('node_modules/.env')
        self.put('__pycache__/private.sql')
        self.put('index.html')
        self.assertEqual(check_public_tree(self.root), 1)
        self.git('init', '-q')
        self.put('.gitignore', b'local/\n')
        self.put('local/.env')
        self.assertEqual(check_public_tree(self.root), 2)
        self.git('add', '-f', 'local/.env')
        with self.assertRaisesRegex(AssertionError, 'Private filename.*local/.env'):
            check_public_tree(self.root)

    def test_tracked_dependency_is_never_excluded(self):
        self.git('init', '-q')
        self.put('node_modules/example/private.sql')
        self.git('add', '-f', 'node_modules/example/private.sql')
        with self.assertRaisesRegex(AssertionError, 'Private filename'):
            check_public_tree(self.root)

    def test_symlinks_are_rejected_without_reading_target(self):
        target = self.root / 'not-a-real-target'
        path = self.root / 'linked-file'
        try:
            path.symlink_to(target)
        except (OSError, NotImplementedError):
            self.skipTest('symlinks unavailable')
        with self.assertRaisesRegex(AssertionError, 'symlink'):
            check_public_tree(self.root)
        path.unlink()
        (self.root / 'real-dir').mkdir()
        path.symlink_to(self.root / 'real-dir', target_is_directory=True)
        with self.assertRaisesRegex(AssertionError, 'symlink'):
            check_public_tree(self.root)


if __name__ == '__main__':
    unittest.main()

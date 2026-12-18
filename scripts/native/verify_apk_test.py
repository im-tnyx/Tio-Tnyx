import importlib.util
from pathlib import Path
import struct
import tempfile
import unittest
import zipfile

spec = importlib.util.spec_from_file_location('verify_apk', Path(__file__).with_name('verify-apk.py'))
verifier = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verifier)


def elf(machine=183, alignment=16384):
    data = bytearray(120)
    data[:6] = b'\x7fELF\x02\x01'
    struct.pack_into('<H', data, 18, machine)
    struct.pack_into('<Q', data, 32, 64)
    struct.pack_into('<HH', data, 54, 56, 1)
    struct.pack_into('<IIQQQQQQ', data, 64, 1, 5, 0, 0, 0, 120, 120, alignment)
    return data


class ArchiveTests(unittest.TestCase):
    def test_elf_alignment_and_corruption(self):
        self.assertEqual(verifier.elf_loads(elf()), [16384])
        for data in [elf(alignment=4096), elf(alignment=20000), b'bad', elf()[:80]]:
            with self.assertRaises(ValueError):
                verifier.elf_loads(data)

    def inspect(self, bundle=b'var __DEV__=true;', abis=('arm64-v8a', 'x86_64'), alignment=16384, extra=None):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'fixture.apk'
            with zipfile.ZipFile(path, 'w') as archive:
                archive.writestr('assets/index.android.bundle', bundle)
                for abi in abis:
                    archive.writestr(f'lib/{abi}/libreactnative.so', elf(183 if abi == 'arm64-v8a' else 62, alignment))
                if extra:
                    archive.writestr(extra, b'bad')
            return verifier.inspect_archive(path)

    def test_dual_abi_bundle(self):
        self.assertEqual(self.inspect()['nativeLibraries'], 2)

    def test_rejects_release_and_missing_abis(self):
        for args in [{'bundle': b'var __DEV__=false;'}, {'abis': ('arm64-v8a',)}, {'alignment': 4096}, {'extra': '../escape'}]:
            with self.assertRaises(ValueError):
                self.inspect(**args)


if __name__ == '__main__':
    unittest.main()

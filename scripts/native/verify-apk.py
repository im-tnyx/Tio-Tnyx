"""Inspect the APK without extracting or executing its contents."""
import hashlib
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import sys
import zipfile
import xml.etree.ElementTree as ET


def elf_loads(data):
    if len(data) < 64 or data[:6] != b'\x7fELF\x02\x01':
        raise ValueError('Expected little-endian ELF64')
    offset = struct.unpack_from('<Q', data, 32)[0]
    size, count = struct.unpack_from('<HH', data, 54)
    if size != 56 or not count or offset + size * count > len(data):
        raise ValueError('Invalid ELF program table')
    loads = []
    for i in range(count):
        kind, _, off, _, _, length, _, alignment = struct.unpack_from('<IIQQQQQQ', data, offset + i * size)
        if kind == 1:
            if alignment < 16384 or alignment & (alignment - 1) or off + length > len(data):
                raise ValueError('ELF LOAD alignment is below 16 KiB or invalid')
            loads.append(alignment)
    if not loads:
        raise ValueError('ELF missing LOAD segments')
    return loads


def inspect_archive(apk):
    with zipfile.ZipFile(apk) as archive:
        names = archive.namelist()
        if len(names) != len(set(names)) or len(names) > 100000:
            raise ValueError('Duplicate or excessive ZIP entries')
        if any(x.startswith('/') or '..' in x.split('/') or '\\' in x for x in names):
            raise ValueError('Invalid archive path')
        if sum(x.file_size for x in archive.infolist()) > 2 * 1024**3:
            raise ValueError('Archive exceeds inspection limit')
        bundle = archive.read('assets/index.android.bundle')
        if not re.search(rb'\b__DEV__\s*=\s*true\b', bundle[:4096]) or re.search(rb'\b__DEV__\s*=\s*false\b', bundle[:4096]):
            raise ValueError('Expected embedded development bundle')
        libraries = [x for x in names if x.startswith('lib/') and x.endswith('.so')]
        if not libraries or {x.split('/')[1] for x in libraries} != {'arm64-v8a', 'x86_64'}:
            raise ValueError('Expected exactly two 64-bit ABIs')
        for abi in ('arm64-v8a', 'x86_64'):
            if not any(x.startswith('lib/' + abi + '/') and x.endswith('/libreactnative.so') for x in libraries):
                raise ValueError('React Native library missing')
        for name in libraries:
            data = archive.read(name)
            elf_loads(data)
            machine = struct.unpack_from('<H', data, 18)[0]
            if machine != (183 if name.split('/')[1] == 'arm64-v8a' else 62):
                raise ValueError('ELF architecture mismatch')
        return {'nativeLibraries': len(libraries), 'bundleSha256': hashlib.sha256(bundle).hexdigest()}


def verify(apk):
    tools = Path(os.environ['ANDROID_HOME']) / 'build-tools/37.0.0'
    def tool(name, *args):
        return subprocess.check_output([str(tools / name), *map(str, args)], text=True, stderr=subprocess.STDOUT)
    tool('zipalign', '-c', '-P', '16', '-v', '4', apk)
    report = tool('apksigner', 'verify', '--verbose', '--print-certs', apk)
    certs = re.findall(r'^Signer #\d+ certificate SHA-256 digest: ([a-f0-9]{64})$', report, re.M)
    if len(certs) != 1 or not re.search(r'^Verified using v[23] scheme .*: true$', report, re.M):
        raise ValueError('One modern APK signer required')
    expected = os.environ.get('ANDROID_CERT_SHA256')
    if expected and certs[0] != expected:
        raise ValueError('Signing certificate mismatch')
    badging = tool('aapt', 'dump', 'badging', apk)
    if not re.search(r"^package: name='dev.tnyx.preview' ", badging, re.M) or 'application-debuggable' not in badging:
        raise ValueError('QA application ID/debuggable mismatch')
    analyzer = Path(os.environ['ANDROID_HOME']) / 'cmdline-tools/latest/bin/apkanalyzer'
    xml = subprocess.check_output([str(analyzer), 'manifest', 'print', str(apk)], text=True)
    manifest = ET.fromstring(xml)
    android = '{http://schemas.android.com/apk/res/android}'
    application = manifest.find('application')
    if application is None or application.get(android + 'allowBackup') != 'false':
        raise ValueError('QA backup must be disabled')
    if any(x.get(android + 'name') == 'android.permission.ACCESS_LOCAL_NETWORK' for x in manifest.findall('uses-permission')):
        raise ValueError('Standalone QA must not request Metro local network access')
    metadata = {x.get(android + 'name'): x.get(android + 'value') for x in application.findall('meta-data')}
    if metadata.get('expo.modules.updates.ENABLED') != 'false':
        raise ValueError('QA OTA updates must be disabled')
    return {**inspect_archive(apk), 'certificateSha256': certs[0], 'apkSha256': hashlib.sha256(apk.read_bytes()).hexdigest(),
            'applicationId': 'dev.tnyx.preview', 'sourceSha': os.environ.get('QA_SOURCE_SHA') or os.environ['GITHUB_SHA'],
            'source': os.environ.get('QA_SOURCE', 'main'), 'prNumber': os.environ.get('QA_PR_NUMBER', ''),
            'signing': os.environ.get('QA_SIGNING', 'ephemeral'), 'deviceAccepted': False}


if __name__ == '__main__':
    apk_path = Path(sys.argv[1]).resolve(strict=True)
    result = verify(apk_path)
    if '--inspect-only' not in sys.argv[2:]:
        (apk_path.parent / 'build-info.json').write_text(json.dumps(result, indent=2) + '\n')
        (apk_path.parent / 'SHA256SUMS').write_text(result['apkSha256'] + '  ' + apk_path.name + '\n')
    print('APK signature, identity, embedded JS, dual ABI and 16 KiB alignment verified')

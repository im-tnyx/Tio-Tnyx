import { requireTestSigning } from './signing-policy.mjs';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import {
  run,
  capture,
  cleanEnvironment,
  requireOwnerDispatch,
} from '../mobile/common.mjs';

requireOwnerDispatch();
requireTestSigning(process.env);
const input = resolve('signing-input/TNYX-debug.apk');
const provenance = JSON.parse(
  readFileSync(resolve('signing-input/build-info.json')),
);
if (
  (provenance.source ?? 'main') !== 'main' ||
  provenance.prNumber ||
  provenance.sourceSha !== process.env.GITHUB_SHA ||
  provenance.signing !== 'ephemeral' ||
  provenance.applicationId !== 'dev.tnyx.preview' ||
  provenance.apkSha256 !==
    createHash('sha256').update(readFileSync(input)).digest('hex')
)
  throw new Error('Signing input provenance mismatch');
const temp = mkdtempSync(join(process.env.RUNNER_TEMP, 'tnyx-signing-'));
try {
  const keystore = join(temp, 'test.jks');
  const bytes = Buffer.from(process.env.ANDROID_KEYSTORE_BASE64, 'base64');
  if (!bytes.length || bytes.length > 1024 * 1024)
    throw new Error('Invalid keystore input');
  writeFileSync(keystore, bytes, { mode: 0o600 });
  const tools = join(process.env.ANDROID_HOME, 'build-tools/37.0.0');
  const output = resolve('signed/TNYX-debug.apk');
  const env = cleanEnvironment({
    ANDROID_KEYSTORE_PASSWORD: process.env.ANDROID_KEYSTORE_PASSWORD,
    ANDROID_KEY_PASSWORD: process.env.ANDROID_KEY_PASSWORD,
  });
  run(
    join(tools, 'apksigner'),
    [
      'sign',
      '--ks',
      keystore,
      '--ks-key-alias',
      process.env.ANDROID_KEY_ALIAS,
      '--ks-pass',
      'env:ANDROID_KEYSTORE_PASSWORD',
      '--key-pass',
      'env:ANDROID_KEY_PASSWORD',
      '--v1-signing-enabled',
      'false',
      '--v2-signing-enabled',
      'true',
      '--v3-signing-enabled',
      'true',
      '--v4-signing-enabled',
      'false',
      '--out',
      output,
      input,
    ],
    { env, stdio: 'pipe' },
  );
  const report = capture(
    join(tools, 'apksigner'),
    ['verify', '--print-certs', output],
    { env },
  );
  if (
    !report.includes(
      'certificate SHA-256 digest: ' + process.env.ANDROID_CERT_SHA256,
    )
  )
    throw new Error('Signing certificate mismatch');
} catch {
  // Never print signer diagnostics containing keystore identities or passwords.
  console.error(
    'Persistent test signing failed; verify configured keystore, alias, passwords and certificate fingerprint',
  );
  process.exitCode = 1;
} finally {
  rmSync(temp, { force: true, recursive: true });
}

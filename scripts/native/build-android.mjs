import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { mobile, run, cleanEnvironment } from '../mobile/common.mjs';

const targetRoot = process.argv[2] || process.env.QA_TARGET_ROOT;
const mobileDir = targetRoot ? resolve(targetRoot, 'apps/mobile') : mobile;

// No Expo/GitHub/persistent signing tokens cross into Gradle or config plugins.
const temp = mkdtempSync(join(process.env.RUNNER_TEMP, 'tnyx-ephemeral-'));
try {
  const password = randomBytes(32).toString('hex');
  const env = cleanEnvironment({
    TNYX_QA_PASSWORD: password,
    TNYX_APP_VARIANT: 'qa',
  });
  const keystore = join(mobileDir, 'android/app/debug.keystore');
  rmSync(keystore, { force: true });
  run(
    'keytool',
    [
      '-genkeypair',
      '-keystore',
      keystore,
      '-storetype',
      'JKS',
      '-alias',
      'androiddebugkey',
      '-storepass:env',
      'TNYX_QA_PASSWORD',
      '-keypass:env',
      'TNYX_QA_PASSWORD',
      '-keyalg',
      'RSA',
      '-keysize',
      '3072',
      '-validity',
      '30',
      '-dname',
      'CN=TNYX Ephemeral QA',
    ],
    {
      env,
      stdio: 'pipe',
    },
  );
  // The generated debug signing block uses these well-known debug passwords.
  // Replace only the exact generated defaults, then remove the keystore after assembly.
  const { writeFileSync } = await import('node:fs');
  const gradle = join(mobileDir, 'android/app/build.gradle');
  let text = readFileSync(gradle, 'utf8');
  for (const property of ['storePassword', 'keyPassword']) {
    const pattern = new RegExp(property + ' [\'"]android[\'"]', 'g');
    if ([...text.matchAll(pattern)].length !== 1)
      throw new Error('Unexpected generated signing block');
    text = text.replace(
      pattern,
      property + ' System.getenv("TNYX_QA_PASSWORD")',
    );
  }
  writeFileSync(gradle, text);
  run(
    './gradlew',
    [
      ':app:assembleDebug',
      '--no-daemon',
      '--max-workers=2',
      '-PreactNativeArchitectures=arm64-v8a,x86_64',
      '-Pandroid.ndkVersion=27.1.12297006',
    ],
    {
      cwd: join(mobileDir, 'android'),
      env: { ...env, GRADLE_USER_HOME: join(temp, 'gradle') },
      timeout: 3_600_000,
    },
  );
} finally {
  rmSync(join(mobileDir, 'android/app/debug.keystore'), { force: true });
  rmSync(temp, { force: true, recursive: true });
}

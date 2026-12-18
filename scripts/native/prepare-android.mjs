import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { mobile, run, capture, cleanEnvironment } from '../mobile/common.mjs';
import { patchQaLocalNetworkRequest } from './local-network.mjs';

export function patchHost(text, factory) {
  const anchor = 'ExpoReactHostFactory.getDefaultReactHost(';
  if (
    !text.includes('package dev.tnyx.preview\n') ||
    text.split(anchor).length !== 2 ||
    /\buseDevSupport\s*=/.test(text) ||
    !factory.includes('useDevSupport: Boolean') ||
    !factory.includes('jsBundleAssetPath: String = "index.android.bundle"')
  ) {
    throw new Error('Unrecognized Expo host; review the native template');
  }
  return text.replace(anchor, anchor + '\n      useDevSupport = false,');
}
export function checkBundle(text) {
  const prelude = text.slice(0, 4096);
  if (
    !/\b__DEV__\s*=\s*true\b/.test(prelude) ||
    /\b__DEV__\s*=\s*false\b/.test(prelude)
  ) {
    throw new Error('Embedded development bundle required');
  }
}
export function pinWrapper(text) {
  if (
    !text.includes(
      'distributionUrl=https\\://services.gradle.org/distributions/gradle-9.4.1-bin.zip',
    )
  ) {
    throw new Error('Unexpected Gradle distribution; review SDK compatibility');
  }
  const checksum =
    '2ab2958f2a1e51120c326cad6f385153bb11ee93b3c216c5fccebfdfbb7ec6cb';
  if (/^distributionSha256Sum=/m.test(text)) {
    if (!text.includes('distributionSha256Sum=' + checksum))
      throw new Error('Gradle checksum differs');
    return text;
  }
  return text.trimEnd() + '\ndistributionSha256Sum=' + checksum + '\n';
}

export async function prepare(targetRoot = process.argv[2] || process.env.QA_TARGET_ROOT) {
  const mobileDir = targetRoot ? resolve(targetRoot, 'apps/mobile') : mobile;
  if (!existsSync(join(mobileDir, 'package.json')))
    throw new Error('Target apps/mobile/package.json missing');
  const android = join(mobileDir, 'android');
  if (existsSync(android))
    throw new Error('Fresh checkout without apps/mobile/android required');
  const env = cleanEnvironment({ TNYX_APP_VARIANT: 'qa', EXPO_OFFLINE: '1' });
  const req = createRequire(join(mobileDir, 'package.json'));
  const expoRoot = join(realpathSync(join(mobileDir, 'node_modules/expo')), '..');
  const cli = req.resolve('expo/bin/cli');
  const template = req.resolve('expo/template.tgz');
  run(
    process.execPath,
    [
      cli,
      'prebuild',
      '--platform',
      'android',
      '--no-install',
      '--template',
      template,
    ],
    {
      cwd: mobileDir,
      env,
      timeout: 900_000,
    },
  );
  const host = join(
    android,
    'app/src/main/java/dev/tnyx/preview/MainApplication.kt',
  );
  writeFileSync(
    host,
    patchHost(
      readFileSync(host, 'utf8'),
      readFileSync(
        join(
          expoRoot,
          'expo/android/src/main/java/expo/modules/ExpoReactHostFactory.kt',
        ),
        'utf8',
      ),
    ),
  );
  const localNetwork = join(
    expoRoot,
    'expo/android/src/main/java/expo/modules/LocalNetworkPermission.kt',
  );
  const policy = patchQaLocalNetworkRequest(readFileSync(localNetwork, 'utf8'));
  unlinkSync(localNetwork); // Break any pnpm store hardlink before patching the build copy.
  writeFileSync(localNetwork, policy);
  const expoRequire = createRequire(req.resolve('expo/package.json'));
  const { AndroidConfig } = expoRequire('@expo/config-plugins');
  const manifestPath = join(android, 'app/src/main/AndroidManifest.xml');
  const manifest =
    await AndroidConfig.Manifest.readAndroidManifestAsync(manifestPath);
  manifest.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
  manifest.manifest['uses-permission'] = [
    ...(manifest.manifest['uses-permission'] || []).filter(
      (item) =>
        item.$?.['android:name'] !== 'android.permission.ACCESS_LOCAL_NETWORK',
    ),
    {
      $: {
        'android:name': 'android.permission.ACCESS_LOCAL_NETWORK',
        'tools:node': 'remove',
      },
    },
  ];
  await AndroidConfig.Manifest.writeAndroidManifestAsync(
    manifestPath,
    manifest,
  );
  const wrapper = join(android, 'gradle/wrapper/gradle-wrapper.properties');
  writeFileSync(wrapper, pinWrapper(readFileSync(wrapper, 'utf8')));
  // SDK 58 ships an older wrapper JAR. Use the checksum-pinned official 9.4.1 JAR.
  const response = await fetch(
    'https://raw.githubusercontent.com/gradle/gradle/2d6327017519d23b96af35865dc997fcb544fb40/gradle/wrapper/gradle-wrapper.jar',
    {
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    },
  );
  if (!response.ok) throw new Error('Gradle wrapper download failed');
  const jar = Buffer.from(await response.arrayBuffer());
  if (
    jar.length !== 48966 ||
    createHash('sha256').update(jar).digest('hex') !==
      '55243ef57851f12b070ad14f7f5bb8302daceeebc5bce5ece5fa6edb23e1145c'
  ) {
    throw new Error('Gradle wrapper checksum mismatch');
  }
  writeFileSync(join(android, 'gradle/wrapper/gradle-wrapper.jar'), jar);
  const entry = capture(
    process.execPath,
    [
      '-e',
      "require('expo/scripts/resolveAppEntry')",
      mobileDir,
      'android',
      'absolute',
    ],
    { cwd: mobileDir, env },
  );
  const assets = join(android, 'app/src/main/assets');
  mkdirSync(assets, { recursive: true });
  const bundle = join(assets, 'index.android.bundle');
  run(
    process.execPath,
    [
      cli,
      'export:embed',
      '--platform',
      'android',
      '--entry-file',
      entry,
      '--dev',
      'true',
      '--minify',
      'false',
      '--max-workers',
      '2',
      '--skip-server',
      '--bundle-output',
      bundle,
      '--assets-dest',
      join(android, 'app/src/main/res'),
    ],
    {
      cwd: mobileDir,
      env,
      timeout: 900_000,
    },
  );
  checkBundle(readFileSync(bundle, 'utf8'));
}
if (process.argv[1]?.endsWith('/prepare-android.mjs')) {
  prepare().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

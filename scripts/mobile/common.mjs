import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const mobile = resolve(root, 'apps/mobile');
export const repository = 'im-tnyx/Tnyx';
export function run(bin, args, options = {}) {
  return execFileSync(bin, args, {
    cwd: root,
    stdio: 'inherit',
    timeout: 120_000,
    ...options,
  });
}
export function capture(bin, args, options = {}) {
  return String(
    run(bin, args, { stdio: 'pipe', encoding: 'utf8', ...options }),
  ).trim();
}
export function requireOwnerDispatch(env = process.env) {
  if (
    env.GITHUB_REPOSITORY !== repository ||
    env.GITHUB_REPOSITORY_ID !== '1496080772' ||
    env.GITHUB_REPOSITORY_OWNER_ID !== '271889561' ||
    env.GITHUB_REF !== 'refs/heads/main' ||
    env.GITHUB_EVENT_NAME !== 'workflow_dispatch' ||
    env.GITHUB_ACTOR !== 'im-tnyx' ||
    env.GITHUB_ACTOR_ID !== '271889561' ||
    env.GITHUB_TRIGGERING_ACTOR !== 'im-tnyx' ||
    env.GITHUB_RUN_ATTEMPT !== '1' ||
    !/^[a-f0-9]{40}$/.test(env.GITHUB_SHA ?? '')
  ) {
    throw new Error('Fresh owner dispatch from Tnyx main required');
  }
}
export function requireCurrentMain(env = process.env) {
  requireOwnerDispatch(env);
  const current = capture('gh', [
    'api',
    `repos/${repository}/git/ref/heads/main`,
    '--jq',
    '.object.sha',
  ]);
  if (
    current !== env.GITHUB_SHA ||
    capture('git', ['rev-parse', 'HEAD']) !== current
  ) {
    throw new Error('Main moved or checkout differs; dispatch again');
  }
  return current;
}
export function cleanEnvironment(extra = {}) {
  const allowed = [
    'PATH',
    'HOME',
    'TMPDIR',
    'LANG',
    'JAVA_HOME',
    'ANDROID_HOME',
    'ANDROID_SDK_ROOT',
  ];
  return {
    ...Object.fromEntries(
      allowed
        .filter((key) => process.env[key])
        .map((key) => [key, process.env[key]]),
    ),
    CI: 'true',
    EXPO_NO_TELEMETRY: '1',
    EXPO_NO_DOTENV: '1',
    ...extra,
  };
}
export function projectEnvironment(
  env = process.env,
  read = (name) =>
    capture('gh', [
      'api',
      `repos/${repository}/actions/variables/${name}`,
      '--jq',
      '.value',
    ]),
) {
  const names = ['EXPO_OWNER', 'EXPO_SLUG', 'EAS_PROJECT_ID'];
  const values = Object.fromEntries(
    names.map((name) => [name, env[name] || read(name)]),
  );
  if (
    !/^[a-zA-Z0-9_-]+$/.test(values.EXPO_OWNER) ||
    !/^[a-zA-Z0-9_-]+$/.test(values.EXPO_SLUG) ||
    !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(values.EAS_PROJECT_ID)
  ) {
    throw new Error('Invalid Expo repository variables');
  }
  return values;
}

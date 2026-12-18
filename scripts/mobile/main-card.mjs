import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cleanEnvironment,
  mobile,
  projectEnvironment,
  repository,
  root,
} from './common.mjs';

const sha = /^[0-9a-f]{40}$/;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const cardBranch =
  /^expo-go-preview(?:-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})?$/;

export function verifyMainSource(
  expectedHead,
  execute = execFileSync,
  context = process.env,
) {
  const env = cleanEnvironment({ GIT_TERMINAL_PROMPT: '0' });
  const git = (...args) =>
    String(
      execute('git', args, {
        cwd: root,
        env,
        encoding: 'utf8',
        timeout: 30_000,
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    ).trim();
  const head = git('rev-parse', 'HEAD');
  if (!sha.test(head) || (expectedHead !== undefined && expectedHead !== head)) {
    throw Error('Main card checkout does not match the selected commit.');
  }
  if (
    context.GITHUB_ACTIONS === 'true' &&
    (context.GITHUB_REPOSITORY !== repository ||
      context.GITHUB_EVENT_NAME !== 'push' ||
      context.GITHUB_REF !== 'refs/heads/main' ||
      context.GITHUB_SHA !== head)
  ) {
    throw Error('Automatic card publication requires an exact Tnyx main push.');
  }
  if (git('status', '--porcelain=v1', '--untracked-files=normal')) {
    throw Error('Save local changes before publishing the main Projects card.');
  }
  const origin = git('remote', 'get-url', 'origin').replace(/\.git$/, '');
  if (
    ![
      `https://github.com/${repository}`,
      `git@github.com:${repository}`,
      `ssh://git@github.com/${repository}`,
    ].includes(origin)
  ) {
    throw Error('Unexpected card source repository.');
  }
  const remote = git('ls-remote', '--refs', 'origin', 'refs/heads/main').split(
    /\s+/,
  );
  if (
    remote.length !== 2 ||
    !sha.test(remote[0]) ||
    remote[1] !== 'refs/heads/main'
  ) {
    throw Error('Unable to verify the latest main commit.');
  }
  if (remote[0] !== head) {
    const error = Error(
      'Main moved or this is a PR checkout. Publish the latest clean main commit.',
    );
    error.code = 'STALE_MAIN';
    throw error;
  }
  return head;
}

export function verifyOtaBundle(dir, platform = 'all') {
  let bytes = 0;
  let count = 0;
  const scan = (path) => {
    const stat = lstatSync(path);
    assert(!stat.isSymbolicLink(), 'OTA bundle cannot contain symlinks');
    if (stat.isDirectory()) {
      for (const name of readdirSync(path)) scan(join(path, name));
    } else {
      assert(stat.isFile(), 'Nonregular OTA file');
      bytes += stat.size;
      count++;
    }
    assert(
      bytes <= 536_870_912 && count <= 10_000,
      'OTA bundle exceeds limits',
    );
  };
  scan(dir);
  const metadata = JSON.parse(readFileSync(join(dir, 'metadata.json'), 'utf8'));
  const platforms = platform === 'all' ? ['android', 'ios'] : [platform];
  assert(platforms.every((p) => ['android', 'ios'].includes(p)));
  for (const p of platforms) {
    const files = metadata.fileMetadata?.[p];
    assert(
      files && typeof files.bundle === 'string' && Array.isArray(files.assets),
      'Missing platform export',
    );
    for (const path of [files.bundle, ...files.assets.map((a) => a.path)]) {
      assert(
        typeof path === 'string' &&
          path &&
          !isAbsolute(path) &&
          !path.includes('\\') &&
          path.split('/').every((part) => part && part !== '.' && part !== '..'),
        'Unsafe OTA metadata path',
      );
      assert(lstatSync(join(dir, path)).isFile(), 'Missing OTA asset');
    }
  }
}

export function selectCardBranch(
  branches,
  platform = 'all',
  fresh = () => `expo-go-preview-${randomUUID()}`,
) {
  if (
    !Array.isArray(branches) ||
    branches.some(
      (b) => !b || typeof b.name !== 'string' || !Array.isArray(b.updates),
    )
  ) {
    throw Error('Invalid Expo Go branch inventory.');
  }
  if (!['all', 'android', 'ios'].includes(platform)) {
    throw Error('Invalid Expo Go platform.');
  }
  if (cardBranch.test(branches[0]?.name ?? '')) return branches[0].name;
  if (platform !== 'all') {
    throw Error(
      'Projects card needs a new first branch with --platform all.',
    );
  }
  const branch = fresh();
  if (!cardBranch.test(branch) || branches.some((b) => b.name === branch)) {
    throw Error('Unable to choose a fresh Expo Go preview branch.');
  }
  return branch;
}

export function verifyCardLaunch(
  branches,
  branch,
  platform,
  sdkVersion,
  head,
) {
  if (
    !Array.isArray(branches) ||
    !cardBranch.test(branch) ||
    branches[0]?.name !== branch ||
    !Array.isArray(branches[0]?.updates)
  ) {
    throw Error(
      'Expo Go Projects card does not select the published SDK branch first.',
    );
  }
  const platforms = platform === 'all' ? ['android', 'ios'] : [platform];
  return platforms.map((target) => {
    const update = branches[0].updates.find(
      (u) => String(u?.platform).toLowerCase() === target,
    );
    if (
      !uuid.test(update?.id ?? '') ||
      !uuid.test(update?.group ?? '') ||
      update?.runtime?.version !== `exposdk:${sdkVersion}` ||
      (head !== undefined &&
        (update.gitCommitHash !== head ||
          update.isGitWorkingTreeDirty !== false))
    ) {
      throw Error(
        `First branch lacks a compatible ${target} Expo Go update.`,
      );
    }
    return {
      platform: target,
      id: update.id,
      group: update.group,
      runtime: update.runtime.version,
    };
  });
}

function readExpoPublicConfig(project, execute = execFileSync) {
  const req = createRequire(join(mobile, 'package.json'));
  const cli = req.resolve('expo/bin/cli');
  const env = cleanEnvironment({
    ...project,
    TNYX_APP_VARIANT: 'preview',
    CI: 'false',
  });
  const config = JSON.parse(
    execute(process.execPath, [cli, 'config', '--type', 'public', '--json'], {
      cwd: mobile,
      env,
      encoding: 'utf8',
      timeout: 30_000,
    }),
  );
  if (
    config.owner !== project.EXPO_OWNER ||
    config.slug !== project.EXPO_SLUG ||
    config.extra?.eas?.projectId !== project.EAS_PROJECT_ID ||
    config.updates?.url !== `https://u.expo.dev/${project.EAS_PROJECT_ID}` ||
    config.runtimeVersion?.policy !== 'sdkVersion' ||
    !config.sdkVersion ||
    config.ios?.runtimeVersion ||
    config.android?.runtimeVersion
  ) {
    throw Error(
      'Expo Go preview identity or SDK runtime configuration differs from repository variables.',
    );
  }
  return { cli, config, env };
}

export function recordPreparedCard(
  dir,
  head,
  sdkVersion,
  projectId,
  execute = execFileSync,
) {
  const actual = String(
    execute('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 30_000,
    }),
  ).trim();
  const dirty = String(
    execute('git', ['status', '--porcelain=v1', '--untracked-files=normal'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 30_000,
    }),
  ).trim();
  if (
    !sha.test(head) ||
    actual !== head ||
    dirty ||
    !/^\d+\.\d+\.\d+$/.test(sdkVersion) ||
    !uuid.test(projectId)
  ) {
    throw Error('Prepared card source, SDK or project ID is invalid.');
  }
  verifyOtaBundle(dir, 'all');
  writeFileSync(
    join(dir, 'source.json'),
    JSON.stringify({
      head,
      sdkVersion,
      runtimeVersion: `exposdk:${sdkVersion}`,
      projectId,
    }) + '\n',
  );
}

export function requirePreparedCard(dir, head, sdkVersion, projectId) {
  verifyOtaBundle(dir, 'all');
  const source = JSON.parse(readFileSync(join(dir, 'source.json'), 'utf8'));
  if (
    source.head !== head ||
    source.sdkVersion !== sdkVersion ||
    source.projectId !== projectId ||
    source.runtimeVersion !== `exposdk:${sdkVersion}`
  ) {
    throw Error(
      'Prepared card artifact differs from the selected main source or SDK.',
    );
  }
}

export function prepareMainCard(outputDir, { execute = execFileSync } = {}) {
  const project = projectEnvironment();
  const { cli, config, env } = readExpoPublicConfig(project, execute);
  const head = String(
    execute('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      env: cleanEnvironment({ GIT_TERMINAL_PROMPT: '0' }),
      encoding: 'utf8',
      timeout: 30_000,
    }),
  ).trim();
  mkdirSync(outputDir, { recursive: true });
  execute(
    process.execPath,
    [
      cli,
      'export',
      '--platform',
      'android',
      '--platform',
      'ios',
      '--output-dir',
      outputDir,
    ],
    { cwd: mobile, env, stdio: 'inherit', timeout: 900_000 },
  );
  recordPreparedCard(
    outputDir,
    head,
    config.sdkVersion,
    project.EAS_PROJECT_ID,
    execute,
  );
  return { head, sdkVersion: config.sdkVersion };
}

export function publishMainCard(
  inputDir,
  expectedHead,
  {
    execute = execFileSync,
    spawn = spawnSync,
    cliExists = existsSync,
    freshBranch,
    verifySource = verifyMainSource,
    readConfig = readExpoPublicConfig,
  } = {},
) {
  const project = projectEnvironment();
  const head = verifySource(expectedHead, execute, process.env);
  const { config } = readConfig(project, execute);
  requirePreparedCard(inputDir, head, config.sdkVersion, project.EAS_PROJECT_ID);
  const eas = join(root, '.github/preview-eas-cli/node_modules/.bin/eas');
  if (!cliExists(eas)) {
    throw Error(
      'Install the pinned EAS CLI first: npm ci --prefix .github/preview-eas-cli',
    );
  }
  const easEnv = cleanEnvironment({
    ...project,
    TNYX_APP_VARIANT: 'preview',
    ...(process.env.EXPO_TOKEN ? { EXPO_TOKEN: process.env.EXPO_TOKEN } : {}),
  });
  const list = () => {
    try {
      return JSON.parse(
        execute(
          eas,
          ['branch:list', '--limit', '2', '--json', '--non-interactive'],
          {
            cwd: mobile,
            env: easEnv,
            encoding: 'utf8',
            timeout: 60_000,
            stdio: ['ignore', 'pipe', 'pipe'],
          },
        ),
      );
    } catch {
      throw Error(
        'Unable to read Expo Go branch order. No further publication attempted.',
      );
    }
  };
  const before = list();
  const branch = selectCardBranch(before, 'all', freshBranch);
  let currentUpdates;
  try {
    currentUpdates = verifyCardLaunch(
      before,
      branch,
      'all',
      config.sdkVersion,
      head,
    );
  } catch {
    /* Missing or older update requires publication. */
  }
  verifySource(head, execute, process.env);
  if (currentUpdates) {
    return { head, branch, updates: currentUpdates, unchanged: true };
  }
  const result = spawn(
    eas,
    [
      'update',
      '--branch',
      branch,
      '--platform',
      'all',
      '--skip-bundler',
      '--input-dir',
      inputDir,
      '--environment',
      'preview',
      '--non-interactive',
      '--message',
      `TNYX main ${head} Expo Go`,
    ],
    { cwd: mobile, env: easEnv, stdio: 'inherit', timeout: 300_000 },
  );
  if (result.error || result.status !== 0) {
    throw Error(
      `Publication failed or was partial. Inspect ${branch} before retrying.`,
    );
  }
  const updates = verifyCardLaunch(
    list(),
    branch,
    'all',
    config.sdkVersion,
    head,
  );
  verifySource(head, execute, process.env);
  return { head, branch, updates, unchanged: false };
}

export function formatMainCardSummary({ head, branch, updates, unchanged }) {
  if (
    !sha.test(head) ||
    !cardBranch.test(branch) ||
    !Array.isArray(updates) ||
    updates.length !== 2 ||
    updates
      .map((u) => u.platform)
      .sort()
      .join(',') !== 'android,ios' ||
    updates.some(
      (u) =>
        !uuid.test(u.id) ||
        !uuid.test(u.group) ||
        !/^exposdk:\d+\.\d+\.\d+$/.test(u.runtime),
    )
  ) {
    throw Error('Invalid main card publication summary.');
  }
  return [
    '### TNYX Projects card aligned with main',
    '',
    `Commit: \`${head}\`. Branch: \`${branch}\`. ${unchanged ? 'Already current; no duplicate publication.' : 'SDK preview published.'}`,
    '',
    '| Platform | Runtime | Update ID | Group ID |',
    '| --- | --- | --- | --- |',
    ...updates.map(
      (u) => `| ${u.platform} | ${u.runtime} | ${u.id} | ${u.group} |`,
    ),
    '',
    'Refresh/reopen Expo Go to load the published main preview. Native QA APKs and Codespaces are separate.',
    '',
  ].join('\n');
}

const command = process.argv[2];
const targetDir = process.argv[3];
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    if (command === 'prepare') {
      assert(targetDir, 'Missing output directory');
      prepareMainCard(targetDir);
    } else if (command === 'check-stale') {
      try {
        verifyMainSource(process.env.GITHUB_SHA);
        if (process.env.GITHUB_OUTPUT)
          appendFileSync(process.env.GITHUB_OUTPUT, 'publish=true\n');
      } catch (error) {
        if (error.code !== 'STALE_MAIN') throw error;
        if (process.env.GITHUB_OUTPUT)
          appendFileSync(process.env.GITHUB_OUTPUT, 'publish=false\n');
        if (process.env.GITHUB_STEP_SUMMARY)
          appendFileSync(
            process.env.GITHUB_STEP_SUMMARY,
            'Skipped an obsolete main push; a newer main revision owns the card.\n',
          );
      }
    } else if (command === 'publish') {
      assert(targetDir, 'Missing input directory');
      const summary = publishMainCard(targetDir, process.env.GITHUB_SHA);
      const markdown = formatMainCardSummary(summary);
      if (process.env.GITHUB_STEP_SUMMARY)
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
      else console.log(markdown);
    } else {
      throw Error('Use prepare <dir>, check-stale, or publish <dir>');
    }
  } catch (error) {
    console.error('Expo Go main card: ' + error.message);
    process.exitCode = 1;
  }
}

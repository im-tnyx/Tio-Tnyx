import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  capture,
  cleanEnvironment,
  projectEnvironment,
  repository,
  requireCurrentMain,
  root,
} from '../mobile/common.mjs';
import { verifyOtaBundle } from '../mobile/main-card.mjs';
import { validatePR } from '../codespaces/pull-latest-pr.mjs';

const sha = /^[0-9a-f]{40}$/;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const draftSourcePath =
  /^(?:apps\/mobile\/(?:src|assets|tests)\/.+|docs\/.+|\.ai\/.+|README\.md)$/;

export function draftBranch(number) {
  if (!/^[1-9][0-9]*$/.test(String(number ?? ''))) {
    throw new Error('Positive PR number required for Draft OTA.');
  }
  return `pr-draft-${number}`;
}

export function selectDraftPreview(
  number,
  api,
  expectedHead,
  expectedBase,
) {
  if (!/^[1-9][0-9]*$/.test(String(number ?? ''))) {
    throw new Error('Positive PR number required.');
  }
  const pr = api(`pulls/${number}`);
  const head = validatePR(pr, number);
  if (pr.draft !== true) {
    throw new Error('draft_update requires an open Draft PR.');
  }
  if (
    (expectedHead && head !== expectedHead) ||
    (expectedBase && pr.base.sha !== expectedBase)
  ) {
    throw new Error('Selected Draft PR moved.');
  }
  const compare = api(`compare/${pr.base.sha}...${head}?per_page=100`);
  const current = api(`pulls/${number}`);
  if (
    validatePR(current, number) !== head ||
    current.draft !== true ||
    current.base.sha !== pr.base.sha
  ) {
    throw new Error('Selected Draft PR changed during admission.');
  }
  const files = Array.isArray(compare?.files) ? compare.files : null;
  if (
    !files ||
    !files.length ||
    compare.status !== 'ahead' ||
    (compare.total_commits ?? 0) > files.length * 50 + 50 ||
    files.length >= 100
  ) {
    throw new Error('Draft PR diff exceeds bounded source inspection.');
  }
  const allowedPath = (path) =>
    typeof path === 'string' && draftSourcePath.test(path);
  if (
    files.some(
      (file) =>
        !allowedPath(file?.filename) ||
        (file?.status === 'renamed' && !allowedPath(file.previous_filename)) ||
        (file?.previous_filename !== undefined &&
          !allowedPath(file.previous_filename)),
    )
  ) {
    throw new Error(
      'Draft OTA requires a source/docs-only PR. Merge tooling, dependency, or workflow changes on main first.',
    );
  }
  return { head, base: pr.base.sha };
}

export function assertUnmapped(channels, branch, branchId) {
  assert(Array.isArray(channels), 'Invalid EAS channels response.');
  for (const channel of channels) {
    assert(
      channel && typeof channel.name === 'string',
      'Invalid EAS channel entry.',
    );
    const mapping = JSON.parse(channel.branchMapping || '{}');
    assert.equal(mapping.version, 0, 'Unsupported EAS branch mapping version.');
    assert(Array.isArray(mapping.data), 'Invalid EAS channel mapping data.');
    const names = Array.isArray(channel.updateBranches)
      ? channel.updateBranches.map((b) => b?.name)
      : [];
    const ids = Array.isArray(channel.updateBranches)
      ? channel.updateBranches.map((b) => b?.id)
      : [];
    if (
      names.includes(branch) ||
      (branchId &&
        (ids.includes(branchId) ||
          mapping.data.some((entry) => entry?.branchId === branchId)))
    ) {
      throw new Error(
        `Channel ${channel.name} maps to isolated branch ${branch}.`,
      );
    }
  }
}

export function requireIsolation(
  eas,
  branch,
  phase,
  list = readEasPages,
) {
  if (!/^pr-draft-[1-9][0-9]*$/.test(branch)) {
    throw new Error('Unexpected Draft OTA branch namespace.');
  }
  if (!['before', 'after'].includes(phase)) {
    throw new Error('Unexpected Draft OTA isolation phase.');
  }
  try {
    const matches = list(eas, 'branch:list', 50, (v) => v).filter(
      (b) => b?.name === branch,
    );
    if (matches.length > 1 || (phase === 'after' && matches.length !== 1)) {
      throw new Error('Could not verify a unique Draft OTA branch.');
    }
    const channels = list(eas, 'channel:list', 25, (v) => v?.currentPage);
    assertUnmapped(channels, branch, matches[0]?.id);
  } catch (error) {
    if (phase === 'before') throw error;
    throw new Error(
      `DRAFT_POST_PUBLISH_ISOLATION_FAILED: ${error.message}. Inspect ${branch} in Expo before sharing.`,
    );
  }
}

function readEasPages(eas, command, limit, extract, env, cwd) {
  const result = [];
  for (let offset = 0; offset < 10_000; offset += limit) {
    const raw = JSON.parse(
      execFileSync(
        eas,
        [
          command,
          '--json',
          '--non-interactive',
          '--limit',
          String(limit),
          '--offset',
          String(offset),
        ],
        {
          cwd,
          env,
          encoding: 'utf8',
          timeout: 60_000,
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      ),
    );
    const page = extract(raw);
    assert(Array.isArray(page), `Invalid EAS ${command} payload.`);
    result.push(...page);
    if (page.length < limit) return result;
  }
  throw new Error('EAS pagination exceeded bounded isolation check.');
}

export function prepareDraftBundle(
  worktreeRoot,
  outputDir,
  prNumber,
  head,
  platform = 'all',
  { execute = execFileSync } = {},
) {
  const project = projectEnvironment();
  const mobileDir = join(worktreeRoot, 'apps/mobile');
  const req = createRequire(join(mobileDir, 'package.json'));
  const cli = req.resolve('expo/bin/cli');
  const env = cleanEnvironment({
    ...project,
    TNYX_APP_VARIANT: 'preview',
    CI: 'false',
  });
  const config = JSON.parse(
    execute(process.execPath, [cli, 'config', '--type', 'public', '--json'], {
      cwd: mobileDir,
      env,
      encoding: 'utf8',
      timeout: 30_000,
    }),
  );
  if (
    config.owner !== project.EXPO_OWNER ||
    config.slug !== project.EXPO_SLUG ||
    config.extra?.eas?.projectId !== project.EAS_PROJECT_ID ||
    config.runtimeVersion?.policy !== 'sdkVersion' ||
    !config.sdkVersion
  ) {
    throw new Error('Draft PR Expo config differs from repository identity.');
  }
  const platforms = platform === 'all' ? ['android', 'ios'] : [platform];
  if (platforms.some((p) => !['android', 'ios'].includes(p))) {
    throw new Error('Invalid Draft OTA platform.');
  }
  mkdirSync(outputDir, { recursive: true });
  execute(
    process.execPath,
    [
      cli,
      'export',
      ...platforms.flatMap((p) => ['--platform', p]),
      '--output-dir',
      outputDir,
    ],
    { cwd: mobileDir, env, stdio: 'inherit', timeout: 900_000 },
  );
  verifyOtaBundle(outputDir, platform);
  writeFileSync(
    join(outputDir, 'source.json'),
    JSON.stringify({
      prNumber: String(prNumber),
      head,
      platform,
      sdkVersion: config.sdkVersion,
      runtimeVersion: `exposdk:${config.sdkVersion}`,
      projectId: project.EAS_PROJECT_ID,
    }) + '\n',
  );
  return { sdkVersion: config.sdkVersion };
}

export function requireDraftBundle(
  dir,
  prNumber,
  head,
  platform,
  projectId,
) {
  verifyOtaBundle(dir, platform);
  const source = JSON.parse(readFileSync(join(dir, 'source.json'), 'utf8'));
  if (
    source.prNumber !== String(prNumber) ||
    source.head !== head ||
    source.platform !== platform ||
    source.projectId !== projectId ||
    !/^\d+\.\d+\.\d+$/.test(source.sdkVersion ?? '') ||
    source.runtimeVersion !== `exposdk:${source.sdkVersion}`
  ) {
    throw new Error('Draft OTA artifact does not match selected PR snapshot.');
  }
  return source;
}

export function formatDraftSummary(
  updates,
  number,
  head,
  platform,
  runtime,
  publisherHead,
) {
  const branch = draftBranch(number);
  const required =
    platform === 'all' ? ['android', 'ios'] : [platform];
  if (
    !sha.test(head) ||
    !sha.test(publisherHead ?? '') ||
    !Array.isArray(updates) ||
    updates
      .map((u) => u?.platform)
      .sort()
      .join(',') !== required.join(',') ||
    updates.some(
      (u) =>
        u.branch !== branch ||
        u.gitCommitHash !== publisherHead ||
        u.runtimeVersion !== runtime ||
        !uuid.test(u.id ?? '') ||
        !uuid.test(u.group ?? ''),
    )
  ) {
    throw new Error(
      'Expo reported Draft OTA publication but verification failed.',
    );
  }
  return [
    '### Draft PR OTA published',
    '',
    `PR #${number} · bundle source \`${head}\` · isolated EAS branch \`${branch}\``,
    `Trusted publisher / EAS Git metadata: \`${publisherHead}\`. The artifact source above identifies the PR bundle.`,
    '',
    '| Platform | Runtime | Update ID | Group ID |',
    '| --- | --- | --- | --- |',
    ...updates.map(
      (u) =>
        `| ${u.platform} | \`${u.runtimeVersion}\` | \`${u.id}\` | \`${u.group}\` |`,
    ),
    '',
    'Isolated branch has no channel mapping. Physical device loading remains unverified.',
    '',
  ].join('\n');
}

function ghApi(endpoint) {
  return JSON.parse(
    capture('gh', ['api', `repos/${repository}/${endpoint}`], {
      timeout: 30_000,
    }),
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const [command, ...args] = process.argv.slice(2);
    if (command === 'select') {
      requireCurrentMain();
      const [prNumber, expectedHead, expectedBase] = args;
      const selected = selectDraftPreview(
        prNumber,
        ghApi,
        expectedHead,
        expectedBase,
      );
      if (process.env.GITHUB_OUTPUT) {
        appendFileSync(
          process.env.GITHUB_OUTPUT,
          `head=${selected.head}\nbase=${selected.base}\n`,
        );
      } else {
        console.log(JSON.stringify(selected));
      }
    } else if (command === 'prepare') {
      const [worktreeRoot, outputDir, prNumber, head, platform = 'all'] = args;
      prepareDraftBundle(worktreeRoot, outputDir, prNumber, head, platform);
    } else if (command === 'publish') {
      const publisherHead = requireCurrentMain();
      const [inputDir, prNumber, expectedHead, expectedBase, platform = 'all'] =
        args;
      const { head } = selectDraftPreview(
        prNumber,
        ghApi,
        expectedHead,
        expectedBase,
      );
      const project = projectEnvironment();
      const source = requireDraftBundle(
        inputDir,
        prNumber,
        head,
        platform,
        project.EAS_PROJECT_ID,
      );
      const eas = resolve(
        root,
        '.github/preview-eas-cli/node_modules/.bin/eas',
      );
      if (!existsSync(eas)) {
        throw new Error('Install .github/preview-eas-cli first.');
      }
      const easEnv = cleanEnvironment({
        ...project,
        TNYX_APP_VARIANT: 'preview',
        ...(process.env.EXPO_TOKEN
          ? { EXPO_TOKEN: process.env.EXPO_TOKEN }
          : {}),
      });
      const branch = draftBranch(prNumber);
      const listFn = (bin, cmd, limit, extract) =>
        readEasPages(
          bin,
          cmd,
          limit,
          extract,
          easEnv,
          resolve(root, 'apps/mobile'),
        );
      requireIsolation(eas, branch, 'before', listFn);
      // Inventory calls can take time: recheck both refs before publication.
      if (requireCurrentMain() !== publisherHead)
        throw new Error('Publisher main changed.');
      selectDraftPreview(prNumber, ghApi, head, expectedBase);
      const result = spawnSync(
        eas,
        [
          'update',
          '--branch',
          branch,
          '--platform',
          platform,
          '--skip-bundler',
          '--input-dir',
          inputDir,
          '--environment',
          'preview',
          '--json',
          '--non-interactive',
          '--message',
          `TNYX Draft PR #${prNumber} ${head}`,
        ],
        {
          cwd: resolve(root, 'apps/mobile'),
          env: easEnv,
          encoding: 'utf8',
          timeout: 300_000,
        },
      );
      if (result.error || result.status !== 0) {
        throw new Error(
          `Draft OTA publication failed. Inspect ${branch} in Expo.`,
        );
      }
      requireIsolation(eas, branch, 'after', listFn);
      requireCurrentMain();
      selectDraftPreview(prNumber, ghApi, head, expectedBase);
      const updates = JSON.parse(result.stdout || '[]');
      const summary = formatDraftSummary(
        updates,
        prNumber,
        head,
        platform,
        source.runtimeVersion,
        publisherHead,
      );
      if (process.env.GITHUB_STEP_SUMMARY) {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
      } else {
        console.log(summary);
      }
    } else {
      throw new Error('Use select, prepare, or publish.');
    }
  } catch (error) {
    console.error(`Draft OTA: ${error.message}`);
    process.exitCode = 1;
  }
}

import test from 'node:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  requireTestSigning,
  requireSigningMode,
} from '../../native/signing-policy.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  projectEnvironment,
  requireOwnerDispatch,
  cleanEnvironment,
} from '../common.mjs';
import { validatePR } from '../../codespaces/pull-latest-pr.mjs';
import {
  validateCodespace,
  ensureDedicatedPreviewAvailable,
} from '../../codespaces/wake-preview.mjs';
import {
  patchHost,
  checkBundle,
  pinWrapper,
} from '../../native/prepare-android.mjs';
import {
  patchQaLocalNetworkRequest,
  QA_LOCAL_NETWORK_SOURCE,
} from '../../native/local-network.mjs';
import {
  formatMainCardSummary,
  recordPreparedCard,
  requirePreparedCard,
  selectCardBranch,
  verifyCardLaunch,
  verifyMainSource,
  verifyOtaBundle,
} from '../main-card.mjs';
import { stopDedicatedPreview } from '../../codespaces/stop-preview.mjs';
import {
  assertUnmapped,
  draftBranch,
  formatDraftSummary,
  requireDraftBundle,
  requireIsolation,
  selectDraftPreview,
} from '../draft-preview.mjs';
import { selectQaSource } from '../../native/select-qa-source.mjs';

const require = createRequire(import.meta.url);
test('persistent test signing rejects unset, disabled and malformed credentials', () => {
  assert.doesNotThrow(() => requireSigningMode('ephemeral'));
  assert.doesNotThrow(() => requireSigningMode('persistent-test'));
  for (const mode of ['', undefined, 'false', 'production', 'unexpected']) {
    assert.throws(() => requireSigningMode(mode));
  }
  const settings = {
    MOBILE_SIGNING_ENABLED: 'true',
    ANDROID_CERT_SHA256: 'a'.repeat(64),
    ANDROID_KEYSTORE_BASE64: 'synthetic',
    ANDROID_KEYSTORE_PASSWORD: 'synthetic',
    ANDROID_KEY_ALIAS: 'test-key',
    ANDROID_KEY_PASSWORD: 'synthetic',
  };
  assert.doesNotThrow(() => requireTestSigning(settings));
  for (const name of Object.keys(settings)) {
    for (const value of ['', 'false']) {
      assert.throws(() => requireTestSigning({ ...settings, [name]: value }));
    }
  }
  for (const fingerprint of ['AA:BB', 'A'.repeat(64), 'a'.repeat(63)]) {
    assert.throws(() =>
      requireTestSigning({ ...settings, ANDROID_CERT_SHA256: fingerprint }),
    );
  }
});
const config = require('../../../apps/mobile/app.config.js');
const project = {
  EXPO_OWNER: 'test-owner',
  EXPO_SLUG: 'test-app',
  EAS_PROJECT_ID: '11111111-2222-4333-8444-555555555555',
};
const dispatch = {
  GITHUB_REPOSITORY: 'im-tnyx/Tnyx',
  GITHUB_REPOSITORY_ID: '1496080772',
  GITHUB_REPOSITORY_OWNER_ID: '271889561',
  GITHUB_REF: 'refs/heads/main',
  GITHUB_EVENT_NAME: 'workflow_dispatch',
  GITHUB_ACTOR: 'im-tnyx',
  GITHUB_ACTOR_ID: '271889561',
  GITHUB_TRIGGERING_ACTOR: 'im-tnyx',
  GITHUB_RUN_ATTEMPT: '1',
  GITHUB_SHA: 'a'.repeat(40),
};

test('Expo identity uses supplied variables and preserves unrelated config', () => {
  const previous = { ...process.env };
  try {
    Object.assign(process.env, project);
    for (const [variant, id] of [
      ['preview', 'dev.tnyx.preview'],
      ['production', 'com.tnyx'],
    ]) {
      process.env.TNYX_APP_VARIANT = variant;
      const result = config({
        config: { plugins: ['expo-router'], extra: { preserved: true } },
      });
      assert.equal(result.owner, project.EXPO_OWNER);
      assert.equal(result.slug, project.EXPO_SLUG);
      assert.equal(result.extra.eas.projectId, project.EAS_PROJECT_ID);
      assert.equal(
        result.updates.url,
        `https://u.expo.dev/${project.EAS_PROJECT_ID}`,
      );
      assert.equal(result.android.package, id);
      assert.equal(result.ios.bundleIdentifier, id);
      assert.equal(result.extra.preserved, true);
      assert.deepEqual(result.plugins, ['expo-router']);
    }
    process.env.TNYX_APP_VARIANT = 'preview';
    delete process.env.EXPO_OWNER;
    assert.throws(() => config({ config: {} }), /repository variables/);
    process.env.TNYX_APP_VARIANT = 'qa';
    const qa = config({ config: { slug: 'local-qa' } });
    assert.equal(qa.updates.enabled, false);
    assert.equal(qa.owner, undefined);
    assert.equal(qa.extra.eas, undefined);
    process.env.TNYX_APP_VARIANT = 'invalid';
    assert.throws(() => config({ config: {} }), /Unknown/);
  } finally {
    for (const key of Object.keys(process.env))
      if (!(key in previous)) delete process.env[key];
    Object.assign(process.env, previous);
  }
});

test('public variables support environment and GitHub fallback without defaults', () => {
  assert.deepEqual(
    projectEnvironment(project, () => {
      throw Error('unnecessary read');
    }),
    project,
  );
  assert.deepEqual(
    projectEnvironment({}, (name) => project[name]),
    project,
  );
  assert.throws(() => projectEnvironment({}, () => 'false'), /Invalid/);
  assert.throws(
    () => projectEnvironment({ ...project, EXPO_SLUG: 'bad;command' }),
    /Invalid/,
  );
});

test('owner dispatch rejects forks, changed identities, PR events, reruns and branch refs', () => {
  assert.doesNotThrow(() => requireOwnerDispatch(dispatch));
  for (const key of Object.keys(dispatch)) {
    assert.throws(
      () => requireOwnerDispatch({ ...dispatch, [key]: 'wrong' }),
      /dispatch/,
    );
    const missing = { ...dispatch };
    delete missing[key];
    assert.throws(() => requireOwnerDispatch(missing), /dispatch/);
  }
});

test('build environment excludes credential and Actions output channels', () => {
  const previous = process.env.EXPO_TOKEN;
  process.env.EXPO_TOKEN = 'synthetic-secret';
  try {
    const env = cleanEnvironment({ TNYX_APP_VARIANT: 'qa' });
    for (const key of [
      'GH_TOKEN',
      'GITHUB_TOKEN',
      'EXPO_TOKEN',
      'ACTIONS_RUNTIME_TOKEN',
      'GITHUB_OUTPUT',
    ]) {
      assert.equal(env[key], undefined);
    }
  } finally {
    if (previous === undefined) delete process.env.EXPO_TOKEN;
    else process.env.EXPO_TOKEN = previous;
  }
});

test('PR sync rejects fork, non-owner, closed and stale target metadata', () => {
  const pr = {
    number: 3,
    state: 'open',
    user: { login: 'im-tnyx', id: 271889561 },
    head: { repo: { id: 1496080772 }, ref: 'feature', sha: 'b'.repeat(40) },
    base: { repo: { id: 1496080772 }, ref: 'main' },
  };
  assert.equal(validatePR(pr, '3'), pr.head.sha);
  for (const invalid of [
    { ...pr, state: 'closed' },
    { ...pr, user: { login: 'im-tnyx', id: 1 } },
    { ...pr, head: { ...pr.head, repo: { id: 1 } } },
    { ...pr, base: { ...pr.base, ref: 'feature' } },
    { ...pr, head: { ...pr.head, sha: 'bad' } },
  ])
    assert.throws(() => validatePR(invalid, 3));
  assert.throws(() => validatePR(pr, '3;id'));
});

test('Codespace selection requires immutable repository and owner IDs', () => {
  const space = {
    name: 'example-space',
    id: 123,
    repository: { id: 1496080772, full_name: 'im-tnyx/Tnyx' },
    owner: { login: 'im-tnyx', id: 271889561 },
  };
  assert.doesNotThrow(() => validateCodespace(space, 'example-space', '123'));
  for (const [name, id] of [
    ['false', 'false'],
    ['example-space', '456'],
    ['example-space;id', '123'],
  ]) {
    assert.throws(() => validateCodespace(space, name, id));
  }
  assert.throws(() =>
    validateCodespace(
      { ...space, repository: { id: 1 } },
      'example-space',
      '123',
    ),
  );
});

test('offline host patch and development prelude fail closed on template changes', () => {
  const host =
    'package dev.tnyx.preview\nExpoReactHostFactory.getDefaultReactHost(\napplicationContext)';
  const factory =
    'useDevSupport: Boolean jsBundleAssetPath: String = "index.android.bundle"';
  assert.match(patchHost(host, factory), /useDevSupport = false/);
  assert.throws(() => patchHost(host + host, factory));
  assert.throws(() => patchHost(host, 'changed factory'));
  assert.throws(() => patchQaLocalNetworkRequest('unreviewed source'));
  assert.match(QA_LOCAL_NETWORK_SOURCE, /shouldRequest.*false/);
  assert.doesNotThrow(() => checkBundle('var __DEV__=true;'));
  assert.throws(() => checkBundle('var __DEV__=false;'));
  assert.throws(() => checkBundle(''));
  const wrapper =
    'distributionUrl=https\\://services.gradle.org/distributions/gradle-9.4.1-bin.zip\n';
  assert.match(pinWrapper(wrapper), /distributionSha256Sum=/);
  assert.equal(pinWrapper(pinWrapper(wrapper)), pinWrapper(wrapper));
  assert.throws(() => pinWrapper(wrapper.replace('9.4.1', '9.5.0')));
});

test('main Expo Go card selects first branch, validates OTA bundle, and skips stale main', () => {
  assert.equal(
    selectCardBranch(
      [{ name: 'expo-go-preview', updates: [] }],
      'all',
      () => 'expo-go-preview-11111111-2222-4333-8444-555555555555',
    ),
    'expo-go-preview',
  );
  assert.equal(
    selectCardBranch(
      [{ name: 'other-branch', updates: [] }],
      'all',
      () => 'expo-go-preview-11111111-2222-4333-8444-555555555555',
    ),
    'expo-go-preview-11111111-2222-4333-8444-555555555555',
  );
  assert.throws(
    () => selectCardBranch([{ name: 'other-branch', updates: [] }], 'android'),
    /platform all/,
  );

  const head = 'c'.repeat(40);
  const validUpdates = [
    {
      platform: 'android',
      id: '11111111-2222-4333-8444-555555555551',
      group: '11111111-2222-4333-8444-555555555550',
      runtime: { version: 'exposdk:58.0.0' },
      gitCommitHash: head,
      isGitWorkingTreeDirty: false,
    },
    {
      platform: 'ios',
      id: '11111111-2222-4333-8444-555555555552',
      group: '11111111-2222-4333-8444-555555555550',
      runtime: { version: 'exposdk:58.0.0' },
      gitCommitHash: head,
      isGitWorkingTreeDirty: false,
    },
  ];
  const verified = verifyCardLaunch(
    [{ name: 'expo-go-preview', updates: validUpdates }],
    'expo-go-preview',
    'all',
    '58.0.0',
    head,
  );
  assert.equal(verified.length, 2);
  assert.match(
    formatMainCardSummary({
      head,
      branch: 'expo-go-preview',
      updates: verified,
      unchanged: false,
    }),
    /TNYX Projects card aligned with main/,
  );
  assert.throws(() =>
    verifyCardLaunch(
      [{ name: 'other-branch', updates: validUpdates }],
      'expo-go-preview',
      'all',
      '58.0.0',
      head,
    ),
  );

  const dir = mkdtempSync(join(tmpdir(), 'tnyx-card-'));
  try {
    mkdirSync(join(dir, 'bundles'), { recursive: true });
    writeFileSync(join(dir, 'bundles/android.js'), 'var a=1;');
    writeFileSync(join(dir, 'bundles/ios.js'), 'var i=1;');
    writeFileSync(
      join(dir, 'metadata.json'),
      JSON.stringify({
        fileMetadata: {
          android: { bundle: 'bundles/android.js', assets: [] },
          ios: { bundle: 'bundles/ios.js', assets: [] },
        },
      }),
    );
    verifyOtaBundle(dir, 'all');
    recordPreparedCard(
      dir,
      head,
      '58.0.0',
      project.EAS_PROJECT_ID,
      (_bin, args) => (args[0] === 'rev-parse' ? head : ''),
    );
    requirePreparedCard(dir, head, '58.0.0', project.EAS_PROJECT_ID);
    assert.throws(() =>
      requirePreparedCard(dir, 'd'.repeat(40), '58.0.0', project.EAS_PROJECT_ID),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const gitStub =
    (remoteSha, dirty = '') =>
    (_bin, args) => {
      if (args[0] === 'rev-parse') return head;
      if (args[0] === 'status') return dirty;
      if (args[0] === 'remote') return 'https://github.com/im-tnyx/Tnyx.git';
      if (args[0] === 'ls-remote') return `${remoteSha}\trefs/heads/main`;
      return '';
    };
  assert.equal(verifyMainSource(head, gitStub(head), {}), head);
  assert.throws(
    () => verifyMainSource(head, gitStub('d'.repeat(40)), {}),
    (err) => err.code === 'STALE_MAIN',
  );
  assert.throws(() => verifyMainSource(head, gitStub(head, 'M a.txt'), {}));
});

test('codespaces_stop shuts down only verified dedicated Codespace and reports terminal states', async () => {
  const space = (state) => ({
    name: 'example-space',
    id: 123,
    state,
    repository: { id: 1496080772, full_name: 'im-tnyx/Tnyx' },
    owner: { login: 'im-tnyx', id: 271889561 },
  });
  const noWait = async () => {};

  const already = await stopDedicatedPreview(
    'example-space',
    '123',
    async () => space('Shutdown'),
    noWait,
  );
  assert.equal(already, 'ALREADY_STOPPED');

  const states = ['Available', 'ShuttingDown', 'Shutdown'];
  const calls = [];
  const stopped = await stopDedicatedPreview(
    'example-space',
    '123',
    async (method, path) => {
      calls.push([method, path]);
      if (method === 'POST') return null;
      return space(states.shift());
    },
    noWait,
  );
  assert.equal(stopped, 'STOPPED');
  assert.deepEqual(calls, [
    ['GET', '/user/codespaces/example-space'],
    ['POST', '/user/codespaces/example-space/stop'],
    ['GET', '/user/codespaces/example-space'],
    ['GET', '/user/codespaces/example-space'],
  ]);

  await assert.rejects(
    () => stopDedicatedPreview('false', 'false', async () => space('Available'), noWait),
    /STOP_IDENTITY_DENIED/,
  );
  await assert.rejects(
    () =>
      stopDedicatedPreview(
        'example-space',
        '123',
        async () => ({ ...space('Available'), id: 999 }),
        noWait,
      ),
    /STOP_IDENTITY_DENIED/,
  );
  await assert.rejects(
    () => stopDedicatedPreview('example-space', '123', async () => space('Created'), noWait),
    /STOP_STATE_UNSUPPORTED/,
  );
  await assert.rejects(
    () =>
      stopDedicatedPreview(
        'example-space',
        '123',
        async () => space('Available'),
        noWait,
        2,
      ),
    /STOP_TIMEOUT/,
  );
});

test('draft_update enforces Draft PR admission, source scope, channel isolation, and artifact matching', () => {
  const head = 'a'.repeat(40);
  const base = 'b'.repeat(40);
  const pr = {
    number: 12,
    state: 'open',
    draft: true,
    user: { login: 'im-tnyx', id: 271889561 },
    head: { repo: { id: 1496080772 }, ref: 'feat/demo', sha: head },
    base: { repo: { id: 1496080772 }, ref: 'main', sha: base },
  };
  const compare = (files) => ({
    status: 'ahead',
    total_commits: 1,
    files: files.map((filename) => ({ filename })),
  });
  const stub =
    (prObj, files) =>
    (endpoint) => {
      if (endpoint === 'pulls/12') return prObj;
      if (endpoint === `compare/${base}...${head}?per_page=100`) {
        return compare(files);
      }
      throw new Error(`Unexpected endpoint: ${endpoint}`);
    };

  assert.equal(draftBranch('12'), 'pr-draft-12');
  assert.throws(() => draftBranch('0'));
  assert.deepEqual(
    selectDraftPreview(
      '12',
      stub(pr, ['apps/mobile/src/app/index.tsx', 'docs/development/mobile-builds.md']),
      head,
      base,
    ),
    { head, base },
  );
  assert.throws(
    () => selectDraftPreview('12', stub({ ...pr, draft: false }, ['apps/mobile/src/app/index.tsx'])),
    /Draft PR/,
  );
  assert.throws(
    () =>
      selectDraftPreview(
        '12',
        stub(pr, ['apps/mobile/package.json']),
        head,
        base,
      ),
    /source\/docs-only PR/,
  );
  assert.throws(
    () =>
      selectDraftPreview(
        '12',
        stub(pr, ['.github/workflows/eas-preview.yml']),
        head,
        base,
      ),
    /source\/docs-only PR/,
  );

  const safeChannels = [
    {
      name: 'preview',
      branchMapping: JSON.stringify({
        version: 0,
        data: [{ branchId: 'branch-preview' }],
      }),
      updateBranches: [{ id: 'branch-preview', name: 'tnyx-preview' }],
    },
  ];
  assert.doesNotThrow(() => assertUnmapped(safeChannels, 'pr-draft-12', 'branch-draft-12'));
  assert.throws(
    () =>
      assertUnmapped(
        [
          ...safeChannels,
          {
            name: 'production',
            branchMapping: JSON.stringify({
              version: 0,
              data: [{ branchId: 'branch-draft-12' }],
            }),
            updateBranches: [{ id: 'branch-draft-12', name: 'tnyx-prod' }],
          },
        ],
        'pr-draft-12',
        'branch-draft-12',
      ),
    /maps to isolated branch pr-draft-12/,
  );

  requireIsolation(
    'eas',
    'pr-draft-12',
    'before',
    (_eas, cmd) => (cmd === 'branch:list' ? [] : safeChannels),
  );
  assert.throws(
    () =>
      requireIsolation(
        'eas',
        'pr-draft-12',
        'after',
        (_eas, cmd) => (cmd === 'branch:list' ? [] : safeChannels),
      ),
    /DRAFT_POST_PUBLISH_ISOLATION_FAILED/,
  );

  const dir = mkdtempSync(join(tmpdir(), 'tnyx-draft-'));
  try {
    mkdirSync(join(dir, 'bundles'), { recursive: true });
    writeFileSync(join(dir, 'bundles/android.js'), 'var a=1;');
    writeFileSync(join(dir, 'bundles/ios.js'), 'var i=1;');
    writeFileSync(
      join(dir, 'metadata.json'),
      JSON.stringify({
        fileMetadata: {
          android: { bundle: 'bundles/android.js', assets: [] },
          ios: { bundle: 'bundles/ios.js', assets: [] },
        },
      }),
    );
    writeFileSync(
      join(dir, 'source.json'),
      JSON.stringify({
        prNumber: '12',
        head,
        platform: 'all',
        sdkVersion: '58.0.0',
        runtimeVersion: 'exposdk:58.0.0',
        projectId: '287259f6-edaf-4209-bf57-a851848da063',
      }),
    );
    const source = requireDraftBundle(
      dir,
      '12',
      head,
      'all',
      '287259f6-edaf-4209-bf57-a851848da063',
    );
    assert.equal(source.runtimeVersion, 'exposdk:58.0.0');
    assert.throws(() =>
      requireDraftBundle(
        dir,
        '13',
        head,
        'all',
        '287259f6-edaf-4209-bf57-a851848da063',
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const u = (platform) => ({
    platform,
    branch: 'pr-draft-12',
    gitCommitHash: base,
    runtimeVersion: 'exposdk:58.0.0',
    id: '11111111-2222-4333-8444-555555555555',
    group: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  });
  assert.match(
    formatDraftSummary([u('android'), u('ios')], '12', head, 'all', 'exposdk:58.0.0', base),
    /isolated EAS branch `pr-draft-12`/,
  );
  assert.throws(() =>
    formatDraftSummary([u('android')], '12', head, 'all', 'exposdk:58.0.0', base),
  );
});

test('Android QA APK source selector admits main or non-behind owner PR with ephemeral signing only', () => {
  const mainSha = 'b'.repeat(40);
  const prHead = 'a'.repeat(40);
  const dispatch = {
    GITHUB_REPOSITORY: 'im-tnyx/Tnyx',
    GITHUB_REPOSITORY_ID: '1496080772',
    GITHUB_REPOSITORY_OWNER_ID: '271889561',
    GITHUB_REF: 'refs/heads/main',
    GITHUB_EVENT_NAME: 'workflow_dispatch',
    GITHUB_ACTOR: 'im-tnyx',
    GITHUB_ACTOR_ID: '271889561',
    GITHUB_TRIGGERING_ACTOR: 'im-tnyx',
    GITHUB_RUN_ATTEMPT: '1',
    GITHUB_SHA: mainSha,
  };
  const pr = {
    number: 19,
    state: 'open',
    draft: true,
    user: { login: 'im-tnyx', id: 271889561 },
    head: { repo: { id: 1496080772 }, ref: 'feat/qa-demo', sha: prHead },
    base: { repo: { id: 1496080772 }, ref: 'main', sha: mainSha },
  };
  const api =
    (override = {}) =>
    (endpoint) => {
      if (endpoint === 'git/ref/heads/main') {
        return {
          ref: 'refs/heads/main',
          object: { type: 'commit', sha: override.mainSha ?? mainSha },
        };
      }
      if (endpoint === 'pulls/19') return override.pr ?? pr;
      if (endpoint === `compare/${mainSha}...${prHead}?per_page=1`) {
        return (
          override.compare ?? {
            base_commit: { sha: mainSha },
            merge_base_commit: { sha: mainSha },
            status: 'ahead',
            behind_by: 0,
            ahead_by: 2,
          }
        );
      }
      throw new Error(`Unexpected endpoint: ${endpoint}`);
    };

  assert.deepEqual(
    selectQaSource(
      { ...dispatch, QA_SOURCE: 'main', QA_SIGNING: 'persistent-test' },
      api(),
    ),
    {
      source: 'main',
      signing: 'persistent-test',
      head: mainSha,
      base: mainSha,
      prNumber: '',
    },
  );
  assert.throws(
    () =>
      selectQaSource(
        {
          ...dispatch,
          QA_SOURCE: 'main',
          QA_SIGNING: 'ephemeral',
          QA_PR_NUMBER: '19',
        },
        api(),
      ),
    /pr_number/,
  );
  assert.deepEqual(
    selectQaSource(
      {
        ...dispatch,
        QA_SOURCE: 'pr',
        QA_SIGNING: 'ephemeral',
        QA_PR_NUMBER: '19',
        QA_EXPECTED_SHA: prHead,
      },
      api(),
    ),
    {
      source: 'pr',
      signing: 'ephemeral',
      head: prHead,
      base: mainSha,
      prNumber: '19',
    },
  );
  assert.throws(
    () =>
      selectQaSource(
        {
          ...dispatch,
          QA_SOURCE: 'pr',
          QA_SIGNING: 'persistent-test',
          QA_PR_NUMBER: '19',
        },
        api(),
      ),
    /Persistent test signing is restricted to main/,
  );
  assert.throws(
    () =>
      selectQaSource(
        {
          ...dispatch,
          QA_SOURCE: 'pr',
          QA_SIGNING: 'ephemeral',
          QA_PR_NUMBER: '19',
        },
        api({
          compare: {
            base_commit: { sha: mainSha },
            merge_base_commit: { sha: mainSha },
            status: 'diverged',
            behind_by: 1,
            ahead_by: 1,
          },
        }),
      ),
    /no behind commits/,
  );
  assert.throws(
    () =>
      selectQaSource(
        {
          ...dispatch,
          QA_SOURCE: 'pr',
          QA_SIGNING: 'ephemeral',
          QA_PR_NUMBER: '19',
          QA_EXPECTED_SHA: 'c'.repeat(40),
        },
        api(),
      ),
    /expected_sha/,
  );
});

test('Live verifies target identity and availability before remote execution', async () => {
  const metadata = (state) => ({
    name: 'example-space',
    id: 123,
    state,
    repository: { id: 1496080772, full_name: 'im-tnyx/Tnyx' },
    owner: { login: 'im-tnyx', id: 271889561 },
  });
  const pause = async () => {};
  const calls = [];
  const states = ['Shutdown', 'Starting', 'Available'];
  assert.equal(
    await ensureDedicatedPreviewAvailable(
      'example-space',
      '123',
      async (method, path) => {
        calls.push([method, path]);
        return method === 'GET' ? metadata(states.shift()) : null;
      },
      pause,
    ),
    'AVAILABLE',
  );
  assert.deepEqual(calls, [
    ['GET', '/user/codespaces/example-space'],
    ['POST', '/user/codespaces/example-space/start'],
    ['GET', '/user/codespaces/example-space'],
    ['GET', '/user/codespaces/example-space'],
  ]);
  for (const initial of ['Available', 'Starting']) {
    const seen = [];
    const states = [initial, 'Available'];
    await ensureDedicatedPreviewAvailable(
      'example-space',
      '123',
      async (method) => {
        seen.push(method);
        return metadata(states.shift());
      },
      pause,
    );
    assert(!seen.includes('POST'));
  }
  await assert.rejects(
    () =>
      ensureDedicatedPreviewAvailable(
        'false',
        '123',
        async () => assert.fail('invalid target must not call API'),
        pause,
      ),
    /WAKE_IDENTITY_DENIED/,
  );
  let reads = 0;
  await assert.rejects(
    () =>
      ensureDedicatedPreviewAvailable(
        'example-space',
        '123',
        async (method) => {
          assert.equal(method, 'GET');
          return { ...metadata('Available'), id: 999 };
        },
        pause,
      ),
    /WAKE_IDENTITY_DENIED/,
  );
  await assert.rejects(
    () =>
      ensureDedicatedPreviewAvailable(
        'example-space',
        '123',
        async (method) => {
          assert.equal(method, 'GET');
          reads++;
          return metadata(reads === 1 ? 'Starting' : 'Rebuilding');
        },
        pause,
      ),
    /WAKE_STATE_CHANGED/,
  );
  await assert.rejects(
    () =>
      ensureDedicatedPreviewAvailable(
        'example-space',
        '123',
        async (method) => {
          assert.equal(method, 'GET');
          return metadata('Starting');
        },
        pause,
        2,
      ),
    /WAKE_TIMEOUT/,
  );
  await assert.rejects(
    () =>
      ensureDedicatedPreviewAvailable(
        'example-space',
        '123',
        async (method) => {
          assert.equal(method, 'GET');
          return metadata('ShuttingDown');
        },
        pause,
      ),
    /WAKE_STATE_UNSUPPORTED/,
  );
  await assert.rejects(
    () =>
      ensureDedicatedPreviewAvailable(
        'example-space',
        '123',
        async () => {
          throw Error('API unavailable');
        },
        pause,
      ),
    /API unavailable/,
  );
});


test('Draft admission rejects head races and renames crossing the source boundary', () => {
  const head = 'a'.repeat(40), base = 'b'.repeat(40);
  const pr = (sha = head) => ({
    number: 12, state: 'open', draft: true,
    user: { login: 'im-tnyx', id: 271889561 },
    head: { repo: { id: 1496080772 }, ref: 'feat/demo', sha },
    base: { repo: { id: 1496080772 }, ref: 'main', sha: base },
  });
  const api = (files, moved = false) => {
    let reads = 0;
    return (path) => path === 'pulls/12'
      ? pr(++reads > 1 && moved ? 'c'.repeat(40) : head)
      : { status: 'ahead', total_commits: 1, files };
  };
  const source = 'apps/mobile/src/app/index.tsx';
  assert.throws(() => selectDraftPreview('12', api([{ filename: source }], true), head, base), /changed during admission/);
  for (const previous_filename of ['package.json', 'pnpm-lock.yaml', '.github/workflows/mobile.yml', undefined]) {
    assert.throws(() => selectDraftPreview('12', api([{ status: 'renamed', filename: source, previous_filename }])), /source\/docs-only/);
  }
  assert.deepEqual(selectDraftPreview('12', api([{ status: 'renamed', filename: source, previous_filename: 'apps/mobile/src/app/old.tsx' }])), { head, base });
  assert.throws(() => selectDraftPreview('12', api([{ status: 'removed', filename: 'package.json' }])), /source\/docs-only/);
});

test('Draft OTA reports PR bundle provenance separately from actual publisher Git metadata', () => {
  const head = 'a'.repeat(40), publisher = 'b'.repeat(40);
  const updates = ['android', 'ios'].map((platform, i) => ({
    platform, branch: 'pr-draft-12', gitCommitHash: publisher,
    runtimeVersion: 'exposdk:58.0.0',
    id: `11111111-2222-4333-8444-55555555555${i}`,
    group: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
  }));
  const summary = formatDraftSummary(updates, '12', head, 'all', 'exposdk:58.0.0', publisher);
  assert(summary.includes(`bundle source \`${head}\``));
  assert(summary.includes(`EAS Git metadata: \`${publisher}\``));
  assert.throws(() => formatDraftSummary(updates, '12', head, 'all', 'exposdk:58.0.0'), /verification failed/);
  for (const gitCommitHash of [head, 'c'.repeat(40), null]) {
    assert.throws(() => formatDraftSummary(updates.map(u => ({ ...u, gitCommitHash })), '12', head, 'all', 'exposdk:58.0.0', publisher), /verification failed/);
  }
});

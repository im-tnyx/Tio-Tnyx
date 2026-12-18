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
import { validateCodespace } from '../../codespaces/wake-preview.mjs';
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

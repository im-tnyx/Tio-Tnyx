import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  capture,
  repository,
  requireCurrentMain,
  requireOwnerDispatch,
} from '../mobile/common.mjs';
import { validatePR } from '../codespaces/pull-latest-pr.mjs';
import { requireSigningMode } from './signing-policy.mjs';

const sha = /^[0-9a-f]{40}$/;

function requireSha(value, label) {
  if (typeof value !== 'string' || !sha.test(value)) {
    throw new Error(`${label} must be a 40-character lowercase hex SHA.`);
  }
  return value;
}

export function selectQaSource(env, api) {
  requireOwnerDispatch(env);
  const base = requireSha(env.GITHUB_SHA, 'GITHUB_SHA');
  const source = env.QA_SOURCE || 'main';
  const signing = env.QA_SIGNING || 'ephemeral';
  const prNumber = env.QA_PR_NUMBER ?? '';
  const expected = env.QA_EXPECTED_SHA ?? '';

  if (source !== 'main' && source !== 'pr') {
    throw new Error('QA build source must be main or pr.');
  }
  requireSigningMode(signing);
  if (signing === 'persistent-test' && source !== 'main') {
    throw new Error('Persistent test signing is restricted to main.');
  }

  const mainRef = api('git/ref/heads/main');
  if (
    mainRef?.ref !== 'refs/heads/main' ||
    mainRef?.object?.type !== 'commit' ||
    requireSha(mainRef?.object?.sha, 'main ref SHA') !== base
  ) {
    throw new Error('Main moved; dispatch again from current main.');
  }

  if (source === 'main') {
    if (prNumber !== '') {
      throw new Error('Main source does not accept pr_number.');
    }
    if (expected !== '' && requireSha(expected, 'expected_sha') !== base) {
      throw new Error('expected_sha must match current main SHA.');
    }
    return { source: 'main', signing, head: base, base, prNumber: '' };
  }

  if (
    typeof prNumber !== 'string' ||
    !/^[1-9][0-9]*$/.test(prNumber) ||
    !Number.isSafeInteger(Number(prNumber))
  ) {
    throw new Error('A positive PR number is required when source is pr.');
  }
  const requestedHead =
    expected === '' ? undefined : requireSha(expected, 'expected_sha');
  if (requestedHead === base) {
    throw new Error('PR must contain changes beyond main.');
  }

  const pr = api(`pulls/${prNumber}`);
  const head = validatePR(pr, prNumber);
  if (pr.base?.repo?.id !== 1496080772 || pr.base?.sha !== base) {
    throw new Error('PR must target current main in im-tnyx/Tnyx.');
  }
  if (requestedHead !== undefined && head !== requestedHead) {
    throw new Error('PR HEAD differs from expected_sha; dispatch again.');
  }
  if (head === base) {
    throw new Error('PR must contain changes beyond main.');
  }

  const compare = api(`compare/${base}...${head}?per_page=1`);
  if (
    compare?.base_commit?.sha !== base ||
    compare?.merge_base_commit?.sha !== base ||
    compare?.status !== 'ahead' ||
    compare?.behind_by !== 0 ||
    !Number.isSafeInteger(compare?.ahead_by) ||
    compare.ahead_by < 1
  ) {
    throw new Error(
      'PR must include current main with no behind commits; update the PR branch first.',
    );
  }

  const rechecked = api(`pulls/${prNumber}`);
  if (
    validatePR(rechecked, prNumber) !== head ||
    rechecked.base?.sha !== base
  ) {
    throw new Error('Selected PR changed during admission; dispatch again.');
  }

  return {
    source: 'pr',
    signing,
    head,
    base,
    prNumber: String(prNumber),
  };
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
    requireCurrentMain(process.env);
    const selected = selectQaSource(process.env, ghApi);
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        `source=${selected.source}\nsigning=${selected.signing}\nhead=${selected.head}\nbase=${selected.base}\npr_number=${selected.prNumber}\n`,
      );
    }
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        [
          '## TNYX Android QA APK source admission',
          '',
          `Source: \`${selected.source}${selected.prNumber ? ` #${selected.prNumber}` : ''}\` · Signing: \`${selected.signing}\``,
          '',
          `Commit: \`${selected.head}\` · Main: \`${selected.base}\``,
          '',
        ].join('\n'),
      );
    }
    console.log(
      `Admitted ${selected.source}${selected.prNumber ? ` #${selected.prNumber}` : ''} (${selected.head}) for ${selected.signing} Android QA APK.`,
    );
  } catch (error) {
    console.error(`Mobile QA admission failed: ${error.message}`);
    process.exitCode = 1;
  }
}

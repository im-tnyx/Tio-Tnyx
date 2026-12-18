import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { root, repository, capture, run } from '../mobile/common.mjs';

export function validatePR(pr, number) {
  if (
    !/^[1-9][0-9]*$/.test(String(number)) ||
    !Number.isSafeInteger(Number(number)) ||
    pr.number !== Number(number) ||
    pr.state !== 'open' ||
    pr.user?.login !== 'im-tnyx' ||
    pr.user?.id !== 271889561 ||
    pr.head?.repo?.id !== 1496080772 ||
    pr.base?.repo?.id !== 1496080772 ||
    pr.base?.ref !== 'main' ||
    !/^[a-f0-9]{40}$/.test(pr.head?.sha ?? '') ||
    pr.head?.ref === 'main'
  ) {
    throw new Error('Open same-repository owner PR targeting main required');
  }
  return pr.head.sha;
}
export function pull(number) {
  if (!/^[1-9][0-9]*$/.test(number ?? ''))
    throw new Error('Positive PR number required');
  const git = (...args) => capture('git', args);
  if (existsSync(resolve(root, 'apps/mobile/.expo/runner')))
    throw new Error('Stop Expo runner before syncing');
  if (git('status', '--porcelain'))
    throw new Error('Save local changes before syncing');
  if (
    git('remote', 'get-url', 'origin').replace(/\.git$/, '') !==
    `https://github.com/${repository}`
  ) {
    throw new Error('Unexpected origin; HTTPS Tnyx checkout required');
  }
  const read = () =>
    JSON.parse(capture('gh', ['api', `repos/${repository}/pulls/${number}`]));
  const pr = read();
  const target = validatePR(pr, number);
  const before = git('rev-parse', 'HEAD');
  if (git('branch', '--show-current') !== pr.head.ref)
    throw new Error('Open a Codespace on the selected PR branch');
  run('git', ['fetch', '--no-tags', 'origin', `refs/pull/${number}/head`]);
  if (
    git('rev-parse', 'FETCH_HEAD') !== target ||
    validatePR(read(), number) !== target ||
    git('rev-parse', 'HEAD') !== before ||
    git('status', '--porcelain')
  )
    throw new Error('PR or checkout changed; retry');
  run('git', ['merge-base', '--is-ancestor', before, target]);
  run('git', ['merge', '--ff-only', target]);
  console.log(
    `PR #${number} at ${target}. Start the Expo runner to install locked dependencies.`,
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    pull(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

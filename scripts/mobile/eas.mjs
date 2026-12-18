import { resolve } from 'node:path';
import {
  root,
  mobile,
  run,
  cleanEnvironment,
  projectEnvironment,
} from './common.mjs';

const operation = process.argv[2];
if (!['build', 'update'].includes(operation))
  throw new Error('Use build or update');
const env = cleanEnvironment({
  ...projectEnvironment(),
  ...(process.env.EXPO_TOKEN ? { EXPO_TOKEN: process.env.EXPO_TOKEN } : {}),
});
const cli = resolve(root, '.github/preview-eas-cli/node_modules/.bin/eas');
const args =
  operation === 'build'
    ? [
        'build',
        '--platform',
        'android',
        '--profile',
        'preview',
        '--non-interactive',
        '--no-wait',
      ]
    : [
        'update',
        '--branch',
        'tnyx-preview',
        '--platform',
        'all',
        '--environment',
        'preview',
        '--message',
        `Preview ${process.env.GITHUB_SHA || 'local'}`,
        '--non-interactive',
      ];
run(cli, args, { cwd: mobile, env, timeout: 1_200_000 });

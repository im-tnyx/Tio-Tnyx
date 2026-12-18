import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  root,
  run,
  cleanEnvironment,
  projectEnvironment,
} from '../mobile/common.mjs';

export async function start() {
  const state = resolve(root, 'apps/mobile/.expo/runner');
  mkdirSync(resolve(state, '..'), { recursive: true });
  try {
    mkdirSync(state);
  } catch {
    throw new Error(
      'Runner lock exists. Stop the other runner; remove apps/mobile/.expo/runner only after verifying it stopped.',
    );
  }
  const release = () => rmSync(state, { recursive: true, force: true });
  try {
    writeFileSync(resolve(state, 'pid'), String(process.pid));
    const pkg = JSON.parse(readFileSync(resolve(root, 'package.json')));
    if (pkg.packageManager !== 'pnpm@10.34.10')
      throw new Error('Unexpected pnpm pin');
    run('corepack', ['pnpm', 'install', '--frozen-lockfile'], {
      timeout: 900_000,
      env: cleanEnvironment(),
    });
    const child = spawn(
      'corepack',
      ['pnpm', '--filter', '@tnyx/mobile', 'start:tunnel'],
      {
        cwd: root,
        stdio: 'inherit',
        detached: true,
        env: cleanEnvironment(projectEnvironment()),
      },
    );
    const stop = (signal) => {
      try {
        process.kill(-child.pid, signal);
      } catch (error) {
        if (error.code !== 'ESRCH') throw error;
      }
    };
    const interrupt = () => stop('SIGINT');
    const terminate = () => stop('SIGTERM');
    process.on('SIGINT', interrupt);
    process.on('SIGTERM', terminate);
    const code = await new Promise((done, reject) => {
      child.once('error', reject);
      child.once('exit', (status, signal) => done(status ?? (signal ? 1 : 0)));
    });
    process.removeListener('SIGINT', interrupt);
    process.removeListener('SIGTERM', terminate);
    process.exitCode = code;
  } finally {
    release();
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  start().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

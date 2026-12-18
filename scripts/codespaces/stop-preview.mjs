import { setTimeout as wait } from 'node:timers/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { capture, requireCurrentMain } from '../mobile/common.mjs';
import { validateCodespace } from './wake-preview.mjs';

export async function stopDedicatedPreview(
  name,
  id,
  api,
  pause = wait,
  attempts = 24,
) {
  if (
    typeof name !== 'string' ||
    name.length > 128 ||
    !/^[a-z0-9][a-z0-9-]{2,100}$/.test(name) ||
    name === 'false' ||
    typeof id !== 'string' ||
    !/^[1-9][0-9]*$/.test(id) ||
    !Number.isSafeInteger(Number(id))
  ) {
    throw new Error('STOP_IDENTITY_DENIED');
  }
  const path = `/user/codespaces/${name}`;
  const readState = async () => {
    const metadata = await api('GET', path);
    try {
      validateCodespace(metadata, name, id);
    } catch {
      throw new Error('STOP_IDENTITY_DENIED');
    }
    return metadata.state;
  };
  const initial = await readState();
  if (initial === 'Shutdown') return 'ALREADY_STOPPED';
  if (initial === 'Available') await api('POST', `${path}/stop`);
  else if (initial !== 'ShuttingDown')
    throw new Error('STOP_STATE_UNSUPPORTED');
  for (let i = 0; i < attempts; i++) {
    const current = await readState();
    if (current === 'Shutdown') return 'STOPPED';
    if (!['Available', 'ShuttingDown'].includes(current)) {
      throw new Error('STOP_STATE_CHANGED');
    }
    if (i + 1 < attempts) await pause(5000);
  }
  throw new Error('STOP_TIMEOUT');
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    requireCurrentMain();
    if (!process.env.GH_TOKEN) throw new Error('STOP_CREDENTIAL_MISSING');
    const api = (method, path) => {
      try {
        const out = capture('gh', ['api', '--method', method, path], {
          timeout: 15_000,
        });
        return method === 'GET' ? JSON.parse(out) : null;
      } catch {
        throw new Error('STOP_API_FAILED');
      }
    };
    const result = await stopDedicatedPreview(
      process.env.TANIX_PREVIEW_CODESPACE,
      process.env.TANIX_PREVIEW_CODESPACE_ID,
      api,
    );
    console.log(
      `CODESPACES_${result}: Dedicated preview Codespace shutdown verified.`,
    );
  } catch (error) {
    const code = /^STOP_[A-Z_]+$/.test(error?.message ?? '')
      ? error.message
      : 'STOP_FAILED';
    console.error(`::error::${code}`);
    process.exitCode = 1;
  }
}

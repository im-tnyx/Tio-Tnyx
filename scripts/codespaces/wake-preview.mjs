import { setTimeout as wait } from 'node:timers/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  capture,
  run,
  repository,
  requireCurrentMain,
  projectEnvironment,
} from '../mobile/common.mjs';

export function validateCodespace(space, name, id) {
  if (
    !/^[a-z0-9][a-z0-9-]{2,100}$/.test(name ?? '') ||
    name === 'false' ||
    !/^[1-9][0-9]*$/.test(id ?? '') ||
    space.name !== name ||
    String(space.id) !== id ||
    space.repository?.id !== 1496080772 ||
    space.repository?.full_name !== repository ||
    space.owner?.login !== 'im-tnyx' ||
    space.owner?.id !== 271889561
  ) {
    throw new Error(
      'Set TANIX_PREVIEW_CODESPACE and TANIX_PREVIEW_CODESPACE_ID to a dedicated owner Tnyx Codespace',
    );
  }
}
// Only explicit Owner Live dispatches may wake the verified dedicated target.
export async function ensureDedicatedPreviewAvailable(
  name,
  id,
  api,
  pause = wait,
  attempts = 24,
) {
  if (
    typeof name !== 'string' ||
    !/^[a-z0-9][a-z0-9-]{2,100}$/.test(name) ||
    name === 'false' ||
    typeof id !== 'string' ||
    !/^[1-9][0-9]*$/.test(id) ||
    !Number.isSafeInteger(Number(id)) ||
    !Number.isInteger(attempts) ||
    attempts < 1 ||
    attempts > 120
  )
    throw new Error('WAKE_IDENTITY_DENIED');
  const path = `/user/codespaces/${name}`;
  const readState = async () => {
    const metadata = await api('GET', path);
    try {
      validateCodespace(metadata, name, id);
    } catch {
      throw new Error('WAKE_IDENTITY_DENIED');
    }
    return metadata.state;
  };
  const initial = await readState();
  if (initial === 'Available') return 'ALREADY_AVAILABLE';
  if (initial === 'Shutdown') await api('POST', `${path}/start`);
  else if (initial !== 'Starting') throw new Error('WAKE_STATE_UNSUPPORTED');
  for (let i = 0; i < attempts; i++) {
    const current = await readState();
    if (current === 'Available') return 'AVAILABLE';
    if (!['Starting', 'Shutdown'].includes(current))
      throw new Error('WAKE_STATE_CHANGED');
    if (i + 1 < attempts) await pause(5000);
  }
  throw new Error('WAKE_TIMEOUT');
}

async function wake() {
  const sha = requireCurrentMain();
  const name = process.env.TANIX_PREVIEW_CODESPACE;
  const id = process.env.TANIX_PREVIEW_CODESPACE_ID;
  // Resolve and validate public configuration before any wake mutation.
  const project = projectEnvironment();
  const api = (method, path) => {
    try {
      const out = capture('gh', ['api', '--method', method, path], {
        timeout: 15_000,
      });
      return method === 'GET' ? JSON.parse(out) : null;
    } catch {
      throw new Error('WAKE_API_FAILED');
    }
  };
  await ensureDedicatedPreviewAvailable(name, id, (method, path) => {
    // Never wake for a dispatch whose main SHA has already advanced.
    if (method === 'POST') requireCurrentMain();
    return api(method, path);
  });
  requireCurrentMain();
  const program = `set -eu
cd /workspaces/Tnyx
case "$(git remote get-url origin)" in
  https://github.com/im-tnyx/Tnyx|https://github.com/im-tnyx/Tnyx.git) ;;
  *) echo 'Unexpected remote'; exit 1 ;;
esac
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)"
git fetch --no-tags origin main
test "$(git rev-parse FETCH_HEAD)" = ${sha}
git merge --ff-only ${sha}
test "$(git rev-parse HEAD)" = ${sha}
mkdir -p apps/mobile/.expo
if test -d apps/mobile/.expo/runner; then
  echo 'Runner already active or stale lock; inspect Codespace before retrying'
  exit 1
fi
nohup env EXPO_OWNER=${project.EXPO_OWNER} EXPO_SLUG=${project.EXPO_SLUG} EAS_PROJECT_ID=${project.EAS_PROJECT_ID} node scripts/codespaces/start-codespace-expo.mjs >apps/mobile/.expo/runner.log 2>&1 </dev/null &
echo 'Runner launch requested. Open the Codespace terminal and inspect apps/mobile/.expo/runner.log for the Expo QR and startup result.'
`;
  run(
    'gh',
    [
      'codespace',
      'ssh',
      '--codespace',
      name,
      '--',
      'bash',
      '-c',
      "'" + program.replaceAll("'", "'\\''") + "'",
    ],
    { timeout: 600_000 },
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  wake().catch((error) => {
    const code = /^WAKE_[A-Z_]+$/.test(error?.message ?? '')
      ? error.message
      : 'WAKE_FAILED';
    console.error(`::error::${code}`);
    process.exitCode = 1;
  });
}

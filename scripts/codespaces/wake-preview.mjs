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
if (process.argv[1]?.endsWith('/wake-preview.mjs')) {
  const sha = requireCurrentMain();
  const name = process.env.TANIX_PREVIEW_CODESPACE;
  const id = process.env.TANIX_PREVIEW_CODESPACE_ID;
  // Validate before incorporating the name into an API path.
  if (
    !/^[a-z0-9][a-z0-9-]{2,100}$/.test(name ?? '') ||
    name === 'false' ||
    !/^[1-9][0-9]*$/.test(id ?? '')
  ) {
    throw new Error('Dedicated Codespace variables are not configured');
  }
  validateCodespace(
    JSON.parse(capture('gh', ['api', `user/codespaces/${name}`])),
    name,
    id,
  );
  const project = projectEnvironment();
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

export function requireSigningMode(mode) {
  if (!['ephemeral', 'persistent-test'].includes(mode)) {
    throw new Error('Unknown requested QA signing mode');
  }
}

export function requireTestSigning(env) {
  if (
    env.MOBILE_SIGNING_ENABLED !== 'true' ||
    !/^[a-f0-9]{64}$/.test(env.ANDROID_CERT_SHA256 ?? '')
  ) {
    throw new Error(
      'Enable MOBILE_SIGNING_ENABLED and set lowercase ANDROID_CERT_SHA256 for persistent-test signing',
    );
  }
  for (const name of [
    'ANDROID_KEYSTORE_BASE64',
    'ANDROID_KEYSTORE_PASSWORD',
    'ANDROID_KEY_ALIAS',
    'ANDROID_KEY_PASSWORD',
  ]) {
    if (!env[name] || env[name] === 'false') throw new Error(`Missing ${name}`);
  }
}

const project = require('../../config/expo-project.json');

module.exports = ({ config }) => {
  const variant = process.env.TNYX_APP_VARIANT || 'preview';
  if (!['preview', 'production', 'qa'].includes(variant)) {
    throw new Error('Unknown TNYX_APP_VARIANT');
  }
  const production = variant === 'production';
  const owner = process.env.EXPO_OWNER;
  const slug = process.env.EXPO_SLUG;
  const projectId = process.env.EAS_PROJECT_ID;
  if (
    variant !== 'qa' &&
    (!owner || !slug || !/^[a-f0-9-]{36}$/i.test(projectId || ''))
  ) {
    throw new Error(
      'Set EXPO_OWNER, EXPO_SLUG and EAS_PROJECT_ID from repository variables',
    );
  }
  const identifier = production
    ? project.productionIdentifier
    : project.previewIdentifier;
  const result = {
    ...config,
    name: production ? 'TNYX' : 'TNYX Preview',
    ...(variant === 'qa' ? {} : { owner }),
    slug: slug || config.slug,
    scheme: production ? 'tnyx' : 'tnyx-preview',
    android: { ...config.android, package: identifier, allowBackup: false },
    ios: { ...config.ios, bundleIdentifier: identifier },
    extra: {
      ...config.extra,
      ...(variant === 'qa' ? {} : { eas: { projectId } }),
    },
  };
  // The standalone QA APK uses only its embedded development bundle.
  if (variant === 'qa') {
    delete result.owner;
    delete result.runtimeVersion;
    delete result.extra.eas;
    result.updates = { enabled: false, checkAutomatically: 'NEVER' };
  } else {
    result.runtimeVersion = {
      policy: production ? 'fingerprint' : 'sdkVersion',
    };
    result.updates = {
      ...config.updates,
      url: `https://u.expo.dev/${projectId}`,
    };
  }
  return result;
};

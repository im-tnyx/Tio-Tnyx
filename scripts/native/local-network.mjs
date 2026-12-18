// Adapted from TK-Money standalone QA policy; only the disposable build changes.
const REVIEWED_LOCAL_NETWORK_SOURCE =
  'package expo.modules\n\nimport android.app.Activity\nimport android.content.pm.PackageManager\nimport android.os.Build\nimport com.facebook.react.common.build.ReactBuildConfig\n\n// Android 17 blocks dev server traffic until the app holds the permission React Native\'s debug manifest declares.\ninternal object LocalNetworkPermission {\n  const val PERMISSION = "android.permission.ACCESS_LOCAL_NETWORK"\n  const val REQUEST_CODE = 0x4c4e\n\n  private const val FIRST_ENFORCED_SDK = 37\n\n  fun shouldRequest(activity: Activity): Boolean =\n    ReactBuildConfig.DEBUG &&\n      Build.VERSION.SDK_INT >= FIRST_ENFORCED_SDK &&\n      activity.checkSelfPermission(PERMISSION) != PackageManager.PERMISSION_GRANTED\n}\n';
export const QA_LOCAL_NETWORK_SOURCE =
  'package expo.modules\n\nimport android.app.Activity\n\n// Standalone synthetic QA uses the embedded bundle, never the Metro dev server.\ninternal object LocalNetworkPermission {\n  const val PERMISSION = "android.permission.ACCESS_LOCAL_NETWORK"\n  const val REQUEST_CODE = 0x4c4e\n\n  @Suppress("UNUSED_PARAMETER")\n  fun shouldRequest(activity: Activity): Boolean = false\n}\n';

export function patchQaLocalNetworkRequest(text) {
  if (text === QA_LOCAL_NETWORK_SOURCE) return text;
  if (text !== REVIEWED_LOCAL_NETWORK_SOURCE)
    throw Error('Unreviewed Expo local-network request implementation.');
  return QA_LOCAL_NETWORK_SOURCE;
}

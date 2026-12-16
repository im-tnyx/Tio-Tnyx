import { View } from 'react-native';
import { AppText, Button, Card, ScreenScaffold } from '../components/ui';
import { useTheme } from '../theme/ThemeProvider';
import {
  accents,
  fonts,
  foundation,
  modes,
  surfaces,
  type Preferences,
} from '../theme/model';
function Choices<K extends keyof Preferences>({
  name,
  values,
  label,
}: {
  name: K;
  values: readonly Preferences[K][];
  label: string;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: foundation.space.small }}>
      <AppText variant="label" accessibilityRole="header">
        {label}
      </AppText>
      {values.map((value) => (
        <Button
          key={value}
          title={
            value === 'system' && name === 'font'
              ? 'System Font'
              : value[0]!.toUpperCase() + value.slice(1)
          }
          selected={t.preferences[name] === value}
          onPress={() => t.update({ [name]: value })}
        />
      ))}
    </View>
  );
}
export default function HomeScreen() {
  const t = useTheme();
  return (
    <ScreenScaffold>
      <AppText variant="label">TNYX / DEVELOPMENT PREVIEW</AppText>
      <AppText variant="title" accessibilityRole="header">
        Make room for movement.
      </AppText>
      <AppText>
        Your training, at your pace. No account connection or workout data is
        collected or saved.
      </AppText>
      <Card>
        <AppText variant="title" accessibilityRole="header">
          Appearance
        </AppText>
        <AppText>
          Monochrome at the foundation. These preferences stay on this device.
        </AppText>
        <Choices name="mode" values={modes} label="Theme" />
        <Choices name="accent" values={accents} label="Accent" />
        <Choices name="font" values={fonts} label="Font" />
        <Choices name="surface" values={surfaces} label="Surface" />
        <AppText variant="caption">
          Resolved theme: {t.mode}. Material:{' '}
          {t.material === 'glass' ? 'Liquid Glass' : 'Solid'}
          {t.preferences.surface === 'glass' && t.material === 'solid'
            ? ' (Glass unavailable or reduced transparency)'
            : ''}
          .
        </AppText>
        {t.fontStatus !== 'ready' && (
          <AppText accessibilityLiveRegion="polite">
            {t.fontStatus === 'loading'
              ? 'Font loading. System Font remains readable.'
              : 'Font could not load. Using System Font.'}
          </AppText>
        )}
        {t.fontStatus === 'error' && (
          <Button title="Retry font" onPress={t.retryFont} />
        )}
        <Button
          title="Use System Font"
          onPress={() => t.update({ font: 'system' })}
        />
        <AppText accessibilityLiveRegion="polite">
          {t.error ||
            (t.saving
              ? 'Saving appearance…'
              : 'Appearance saved or unchanged.')}
        </AppText>
        {t.error !== '' && (
          <Button title="Retry saving appearance" onPress={t.retrySave} />
        )}
        <Button title="Reset to Monochrome" onPress={t.reset} />
      </Card>
      <AppText variant="caption">
        Development only. Workouts, accounts and production release remain
        outside this preview.
      </AppText>
    </ScreenScaffold>
  );
}

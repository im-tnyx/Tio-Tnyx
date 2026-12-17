import { useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AppText, Button } from '../components/ui';
import { useTheme } from '../theme/ThemeProvider';
import { foundation } from '../theme/model';

type Destination = 'Signup' | 'Login' | 'Guest quick onboarding';

// Local geometry approved for Welcome only; shared Button defaults stay intact.
function WelcomeAction({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Shows which future flow is not implemented in this preview."
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => ({
        minHeight: foundation.controlMin,
        minWidth: foundation.controlMin,
        width: primary ? '100%' : undefined,
        maxWidth: '100%',
        justifyContent: 'center',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View
        style={{
          minHeight: primary ? 46 : foundation.controlMin,
          justifyContent: 'center',
          paddingHorizontal: foundation.space.medium,
          paddingVertical: foundation.space.small,
          borderRadius: primary ? 999 : foundation.radius.control,
          borderWidth: 2,
          borderColor: focused
            ? primary
              ? t.colors.actionForeground
              : t.colors.focusRing
            : 'transparent',
          backgroundColor: primary ? t.colors.actionPrimary : undefined,
        }}
      >
        <AppText
          variant="label"
          style={{
            color: primary ? t.colors.actionForeground : t.colors.textPrimary,
            textAlign: 'center',
          }}
        >
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

function WelcomePreview() {
  const t = useTheme();
  const [feedback, setFeedback] = useState('');
  function explain(destination: Destination) {
    const message = `${destination} is not implemented yet. This is a development-only Welcome preview; no account or Guest owner was created and no data was saved.`;
    setFeedback(message);
    AccessibilityInfo.announceForAccessibility(message);
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.canvas }}>
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          maxWidth: foundation.contentMax,
          alignSelf: 'center',
          padding: foundation.space.large,
          gap: foundation.space.large,
        }}
      >
        <View style={{ alignItems: 'flex-end' }}>
          <WelcomeAction
            label="Skip for now →"
            onPress={() => explain('Guest quick onboarding')}
          />
        </View>
        <View
          style={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingVertical: foundation.space.section,
            gap: foundation.space.medium,
          }}
        >
          <AppText
            variant="caption"
            style={{ textAlign: 'center', color: t.colors.textSecondary }}
          >
            DEVELOPMENT PREVIEW
          </AppText>
          <AppText
            variant="title"
            accessibilityRole="header"
            style={{ textAlign: 'center' }}
          >
            TNYX
          </AppText>
          <AppText style={{ textAlign: 'center' }}>
            Your fitness. Your progress. Your way.
          </AppText>
        </View>
        <View style={{ gap: foundation.space.small }}>
          <WelcomeAction
            label="Get Started"
            primary
            onPress={() => explain('Signup')}
          />
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText>Already have an account?</AppText>
            <WelcomeAction label="Log In" onPress={() => explain('Login')} />
          </View>
          <AppText
            style={{ textAlign: 'center', color: t.colors.textSecondary }}
          >
            {feedback ||
              'Signup, login and Guest setup are not connected in this preview.'}
          </AppText>
          <Button
            title="Back to Appearance preview"
            onPress={() => router.replace('/')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function WelcomeScreen() {
  return __DEV__ ? <WelcomePreview /> : null;
}

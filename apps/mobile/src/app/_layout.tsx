import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';
import { AppText, ScreenScaffold } from '../components/ui';
function DevelopmentLayout() {
  const t = useTheme();
  return (
    <>
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      {t.hydrated ? (
        <Slot />
      ) : (
        <ScreenScaffold>
          <AppText>Loading appearance…</AppText>
        </ScreenScaffold>
      )}
    </>
  );
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {__DEV__ ? (
        <ThemeProvider>
          <DevelopmentLayout />
        </ThemeProvider>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}>
          <Text accessibilityRole="header">Development preview only</Text>
          <Text>This foundation is not a production application.</Text>
        </View>
      )}
    </SafeAreaProvider>
  );
}

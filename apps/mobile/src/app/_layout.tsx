import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {__DEV__ ? (
        <Slot />
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}>
          <Text accessibilityRole="header">Development preview only</Text>
          <Text>This foundation is not a production application.</Text>
        </View>
      )}
    </SafeAreaProvider>
  );
}

import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassView } from 'expo-glass-effect';
import { useTheme } from '../../theme/ThemeProvider';
import { fontFamily } from '../../theme/fonts';
import { foundation } from '../../theme/model';
export function AppText({
  variant = 'body',
  children,
  ...props
}: TextProps & { variant?: keyof typeof foundation.type }) {
  const t = useTheme();
  const strong = variant === 'title' || variant === 'label';
  return (
    <Text
      {...props}
      style={[
        foundation.type[variant],
        {
          color: t.colors.textPrimary,
          fontFamily: fontFamily(
            t.preferences.font,
            t.fontReady,
            strong,
            Platform.OS,
          ),
          fontWeight: strong ? '600' : '400',
        },
        props.style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  selected,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  selected?: boolean;
}) {
  const t = useTheme();
  const foreground =
    selected === false ? t.colors.textPrimary : t.components.button.foreground;
  const blocked = disabled || loading;
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: blocked, busy: loading, selected }}
      disabled={blocked}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => {
        const activePress = pressed && !blocked;
        const restingBorderWidth = focused ? 3 : selected ? 2 : 1;
        const borderWidth = activePress
          ? focused
            ? 5
            : 4
          : restingBorderWidth;
        return {
          minHeight: t.components.button.minHeight,
          justifyContent: 'center',
          // Grow the inward border without moving the label or resizing on press.
          padding: foundation.space.medium - (borderWidth - restingBorderWidth),
          borderRadius: t.components.button.radius,
          borderWidth,
          borderColor: activePress
            ? foreground
            : focused
              ? selected === false
                ? t.colors.focusRing
                : foreground
              : t.colors.surfaceBorder,
          backgroundColor:
            selected === false
              ? t.colors.surface
              : t.components.button.background,
          opacity: blocked ? 0.55 : 1,
        };
      }}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <AppText
          variant="label"
          style={{
            color:
              selected === false
                ? t.colors.textPrimary
                : t.components.button.foreground,
          }}
        >
          {title}
        </AppText>
      )}
    </Pressable>
  );
}
export function Card({ children, style, ...props }: ViewProps) {
  const t = useTheme();
  const cardStyle = [
    {
      padding: foundation.space.large,
      gap: foundation.space.medium,
      borderRadius: t.components.card.radius,
      borderWidth: 1,
      borderColor: t.components.card.border,
    },
    style,
  ];
  return t.material === 'glass' ? (
    <GlassView {...props} colorScheme={t.mode} style={cardStyle}>
      {children}
    </GlassView>
  ) : (
    <View
      {...props}
      style={[cardStyle, { backgroundColor: t.components.card.background }]}
    >
      {children}
    </View>
  );
}
export function ScreenScaffold({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.canvas }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: '100%',
          maxWidth: foundation.contentMax,
          alignSelf: 'center',
          padding: foundation.space.large,
          gap: foundation.space.section,
        }}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

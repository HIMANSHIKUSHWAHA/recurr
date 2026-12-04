import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';

/** Layout shared by the sign-up / log-in screens: back link, title, body, pinned footer. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  onBack = () => router.back(),
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  onBack?: () => void;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <Pressable onPress={onBack} hitSlop={10} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
            <T style={{ fontWeight: '700', color: Colors.inkSoft }}>← Back</T>
          </Pressable>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <T variant="title">{title}</T>
            {!!subtitle && <T style={{ color: Colors.inkSoft }}>{subtitle}</T>}
            {children}
          </ScrollView>
          {!!footer && <View style={styles.footer}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthField(props: React.ComponentProps<typeof TextInput> & { label: string; error?: string | null }) {
  const { label, error, style, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      <TextInput
        placeholderTextColor={Colors.inkMuted}
        style={[styles.input, !!error && { borderColor: Colors.pass }, style]}
        {...rest}
      />
      {!!error && (
        <T variant="small" style={{ color: Colors.pass }}>
          {error}
        </T>
      )}
    </View>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <View style={styles.demo}>
      <T variant="small" style={{ color: Colors.ink }}>
        {children}
      </T>
    </View>
  );
}

export const authStyles = StyleSheet.create({
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.ink,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  back: { paddingHorizontal: Spacing.four, paddingTop: Spacing.three, alignSelf: 'flex-start' },
  content: { padding: Spacing.four, gap: Spacing.three },
  footer: { padding: Spacing.four, paddingTop: Spacing.two, gap: Spacing.two },
  input: authStyles.input,
  demo: {
    backgroundColor: Colors.tealSoft,
    borderRadius: Radius.md,
    padding: Spacing.three,
  },
});

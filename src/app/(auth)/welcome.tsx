import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Shadow, Spacing } from '@/constants/theme';
import { CATEGORIES } from '@/data/categories';
import { accountId } from '@/lib/auth';
import { useStore } from '@/store/useStore';

type Provider = 'apple' | 'google';

export default function Welcome() {
  const signIn = useStore((s) => s.signIn);
  const [provider, setProvider] = useState<Provider | null>(null);

  // Apple sign-in is an iOS convention (and required by the App Store when Google is offered).
  const showApple = Platform.OS !== 'android';

  const continueWithProvider = (p: Provider) => {
    setProvider(null);
    signIn({
      id: accountId[p](),
      method: p,
      identifier: p === 'apple' ? 'Apple ID (demo)' : 'Google account (demo)',
      createdAt: Date.now(),
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <T style={{ fontSize: 64 }}>🔁</T>
          <T variant="display" style={{ color: Colors.primary }}>
            recurr
          </T>
          <T variant="title" style={{ textAlign: 'center' }}>
            Find your people for the things you do every week.
          </T>
          <T style={{ textAlign: 'center', color: Colors.inkSoft }}>
            Swipe on runners, readers, café hoppers and badminton partners near you. Every match turns into a plan you can
            repeat.
          </T>
          <View style={styles.emojiRow}>
            {CATEGORIES.slice(0, 8).map((c) => (
              <T key={c.id} style={{ fontSize: 28 }}>
                {c.emoji}
              </T>
            ))}
          </View>
        </View>

        <View style={styles.actions}>
          {showApple && (
            <Button
              title="Continue with Apple"
              style={{ backgroundColor: Colors.ink }}
              icon={<Ionicons name="logo-apple" size={20} color={Colors.white} />}
              onPress={() => setProvider('apple')}
            />
          )}
          <Button
            title="Continue with Google"
            variant="secondary"
            icon={<Ionicons name="logo-google" size={18} color={Colors.ink} />}
            onPress={() => setProvider('google')}
          />
          <Button
            title="Continue with phone"
            variant="secondary"
            icon={<Ionicons name="call" size={18} color={Colors.ink} />}
            onPress={() => router.push('/phone')}
          />
          <Button
            title="Continue with email"
            variant="secondary"
            icon={<Ionicons name="mail" size={18} color={Colors.ink} />}
            onPress={() => router.push('/email')}
          />
          <T variant="small" style={{ textAlign: 'center', marginTop: Spacing.two }}>
            New here or coming back, it’s the same button. By continuing you agree to meet in public places and to our
            community guidelines. 18+ only.
          </T>
        </View>
      </View>

      <Modal visible={!!provider} transparent animationType="fade" onRequestClose={() => setProvider(null)}>
        <Pressable style={styles.backdrop} onPress={() => setProvider(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <T variant="subtitle">Continue with {provider === 'apple' ? 'Apple' : 'Google'}</T>
            <T variant="small">
              Demo mode: on a real build this opens {provider === 'apple' ? 'Apple' : 'Google'}’s sign-in window. Here you’ll
              continue as a demo {provider === 'apple' ? 'Apple' : 'Google'} user saved on this device.
            </T>
            <Button title="Continue as demo user" onPress={() => provider && continueWithProvider(provider)} />
            <Button title="Cancel" variant="ghost" onPress={() => setProvider(null)} />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.four,
    justifyContent: 'space-between',
  },
  hero: { alignItems: 'center', gap: Spacing.three, paddingTop: Spacing.five },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: Spacing.two },
  actions: { gap: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(30,27,46,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    padding: Spacing.four,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
    ...Shadow,
  },
});

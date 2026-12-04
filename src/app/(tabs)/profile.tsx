import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Button, Card, Pill, T } from '@/components/ui';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { CATEGORY_BY_ID, INTENT_LABEL, LEVEL_LABEL, SLOT_BY_ID, type CategoryId } from '@/data/categories';
import { METHOD_LABEL } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { useStore } from '@/store/useStore';

export default function ProfileScreen() {
  const me = useStore((s) => s.me)!;
  const matches = useStore((s) => s.matches);
  const account = useStore((s) => s.account);
  const signOut = useStore((s) => s.signOut);
  const deleteAccount = useStore((s) => s.deleteAccount);

  const plans = matches.filter((m) => m.plan?.status === 'confirmed').length;
  const meetups = matches.reduce((n, m) => n + m.streak, 0);
  const bestStreak = matches.reduce((n, m) => Math.max(n, m.streak), 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Avatar profile={me} size={96} />
          <T variant="title">
            {me.name}, {me.age}
          </T>
          <T variant="small">
            📍 {me.city} · {INTENT_LABEL[me.intent]}
          </T>
        </View>

        <View style={styles.stats}>
          <Stat value={matches.length} label="Matches" />
          <Stat value={plans} label="Plans" />
          <Stat value={meetups} label="Meetups" />
          <Stat value={bestStreak ? `🔥${bestStreak}` : '–'} label="Best streak" />
        </View>

        <Card style={{ gap: 6, backgroundColor: Colors.tealSoft, borderColor: Colors.tealSoft }}>
          <T variant="subtitle">Get verified</T>
          <T variant="small">
            Verified profiles get more matches and show people you’re real. ID verification is coming in the next release.
          </T>
        </Card>

        <T variant="label">Your activities</T>
        {(Object.keys(me.activities) as CategoryId[]).map((c) => {
          const a = me.activities[c]!;
          const cat = CATEGORY_BY_ID[c];
          return (
            <Card key={c} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T variant="subtitle">
                  {cat.emoji} {cat.label}
                </T>
                <Pill label={LEVEL_LABEL[a.level]} bg={cat.color + '22'} color={cat.color} />
              </View>
              {!!a.detail && (
                <T variant="small">
                  {cat.detailLabel}: <T style={{ fontWeight: '700', fontSize: 13 }}>{a.detail}</T>
                </T>
              )}
              <T variant="small">Free: {a.slots.map((s) => SLOT_BY_ID[s].short).join(' · ') || 'Not set'}</T>
            </Card>
          );
        })}

        <T variant="label">Prompts</T>
        {me.prompts.map((p) => (
          <Card key={p.q} style={{ gap: 4 }}>
            <T variant="small">{p.q}</T>
            <T variant="subtitle">{p.a}</T>
          </Card>
        ))}

        <Button title="Edit profile" onPress={() => router.push({ pathname: '/onboarding', params: { edit: '1' } })} />
        {account && (
          <Card style={{ gap: 4 }}>
            <T variant="label">Account</T>
            <T variant="subtitle">{account.identifier}</T>
            <T variant="small">Signed in with {METHOD_LABEL[account.method]}. Demo mode: saved on this device only.</T>
          </Card>
        )}
        <Button title="Sign out" variant="secondary" onPress={signOut} />
        <Button
          title="Delete account"
          variant="ghost"
          onPress={() =>
            confirm(
              'Delete your account?',
              'This permanently removes your profile, matches and chats from this device.',
              'Delete',
              deleteAccount,
            )
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={styles.stat}>
      <T variant="title">{value}</T>
      <T variant="small">{label}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.three, gap: Spacing.three, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: 6, paddingVertical: Spacing.three },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
});

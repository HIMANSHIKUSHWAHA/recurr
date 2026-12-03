import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlanEditor } from '@/components/PlanEditor';
import { Avatar, Button, T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { CATEGORY_BY_ID } from '@/data/categories';
import { PROFILE_BY_ID } from '@/data/profiles';
import { overlapSlots, overlapText, suggestPlan } from '@/lib/matching';
import { useStore } from '@/store/useStore';

export default function MatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const me = useStore((s) => s.me);
  const match = useStore((s) => s.matches.find((m) => m.id === id));
  const setPlan = useStore((s) => s.setPlan);

  const them = match ? PROFILE_BY_ID[match.profileId] : undefined;
  const [plan, setLocalPlan] = useState(() => (me && them && match ? suggestPlan(me, them, match.category) : null));

  if (!me || !match || !them || !plan) {
    return (
      <SafeAreaView style={styles.backdrop}>
        <Button title="Close" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const cat = CATEGORY_BY_ID[match.category];
  const shared = overlapSlots(me, them, match.category);
  const overlapLine = overlapText(shared);

  const goToChat = () => {
    router.replace({ pathname: '/chat/[id]', params: { id: match.id } });
  };

  return (
    <View style={styles.backdrop}>
      <SafeAreaView style={{ flex: 1, width: '100%', maxWidth: MaxContentWidth }}>
        <ScrollView contentContainerStyle={styles.content}>
          <T style={styles.kicker}>{cat.emoji} It’s a Recurr!</T>
          <View style={styles.avatars}>
            <Avatar profile={me} size={96} />
            <View style={styles.ring}>
              <T style={{ fontSize: 26 }}>🔁</T>
            </View>
            <Avatar profile={them} size={96} />
          </View>
          <T variant="title" style={{ color: Colors.white, textAlign: 'center' }}>
            You and {them.name} both want a {cat.label.toLowerCase()} partner
          </T>
          {overlapLine && <T style={styles.overlap}>{overlapLine}</T>}

          <View style={styles.planCard}>
            <T variant="subtitle">Lock in your first plan</T>
            <T variant="small">A plan turns a match into a meetup. We picked a slot that works for both of you.</T>
            <PlanEditor category={match.category} plan={plan} sharedSlots={shared} onChange={setLocalPlan} />
            <Button
              title={plan.weekly ? `Propose every ${plan.day}` : `Propose ${plan.day}`}
              onPress={() => {
                setPlan(match.id, plan);
                goToChat();
              }}
            />
            <Button title="Just chat first" variant="secondary" onPress={goToChat} />
          </View>
          <Button title="Keep swiping" variant="ghost" onPress={() => router.back()} style={{ alignSelf: 'center' }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,27,46,0.94)', alignItems: 'center' },
  content: { padding: Spacing.four, gap: Spacing.three, alignItems: 'stretch' },
  kicker: { color: Colors.gold, fontWeight: '900', fontSize: 30, textAlign: 'center', marginTop: Spacing.three },
  avatars: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: Spacing.two },
  ring: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    marginHorizontal: -10,
  },
  overlap: { color: '#9FF0CB', textAlign: 'center', fontWeight: '700' },
  planCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.four, gap: Spacing.three },
});

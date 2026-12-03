import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Pill, T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { CATEGORY_BY_ID, type CategoryId } from '@/data/categories';
import { PROFILE_BY_ID } from '@/data/profiles';
import type { Match } from '@/data/types';
import { planTitle } from '@/lib/matching';
import { useStore } from '@/store/useStore';

export default function MatchesScreen() {
  const matches = useStore((s) => s.matches);
  const withPlans = matches.filter((m) => m.plan);
  const byCategory = matches.reduce<Partial<Record<CategoryId, Match[]>>>((acc, m) => {
    (acc[m.category] ??= []).push(m);
    return acc;
  }, {});

  const open = (id: string) => router.push({ pathname: '/chat/[id]', params: { id } });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <T variant="title">Your people</T>

        {matches.length === 0 && (
          <View style={styles.empty}>
            <T style={{ fontSize: 48 }}>🔁</T>
            <T variant="subtitle">No matches yet</T>
            <T variant="small" style={{ textAlign: 'center' }}>
              Swipe right on people in Discover. When it’s mutual, you’ll plan your first meetup here.
            </T>
          </View>
        )}

        {withPlans.length > 0 && (
          <View style={{ gap: Spacing.two }}>
            <T variant="label">Upcoming plans</T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
              {withPlans.map((m) => {
                const p = PROFILE_BY_ID[m.profileId];
                const cat = CATEGORY_BY_ID[m.category];
                if (!p || !m.plan) return null;
                return (
                  <Pressable key={m.id} onPress={() => open(m.id)} style={[styles.planCard, { borderColor: cat.color }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Avatar profile={p} size={32} />
                      <T variant="subtitle">{p.name}</T>
                    </View>
                    <T style={{ fontWeight: '700' }}>
                      {cat.emoji} {planTitle(m.category, m.plan)}
                    </T>
                    <T variant="small" numberOfLines={1}>
                      📍 {m.plan.spot}
                    </T>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <Pill
                        label={m.plan.status === 'confirmed' ? 'Confirmed' : 'Waiting…'}
                        bg={m.plan.status === 'confirmed' ? '#E3F6EE' : Colors.surfaceAlt}
                        color={m.plan.status === 'confirmed' ? Colors.like : Colors.inkSoft}
                      />
                      {m.streak > 0 && <Pill label={`🔥 ${m.streak}`} bg={Colors.primarySoft} color={Colors.primary} />}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {(Object.keys(byCategory) as CategoryId[]).map((c) => {
          const cat = CATEGORY_BY_ID[c];
          return (
            <View key={c} style={{ gap: Spacing.two }}>
              <T variant="label">
                {cat.emoji} {cat.label}
              </T>
              <View style={styles.list}>
                {byCategory[c]!.map((m, i) => {
                  const p = PROFILE_BY_ID[m.profileId];
                  if (!p) return null;
                  const last = m.messages.at(-1);
                  const unread = last?.from === 'them';
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => open(m.id)}
                      style={({ pressed }) => [styles.row, i > 0 && styles.rowBorder, pressed && { backgroundColor: Colors.surfaceAlt }]}>
                      <Avatar profile={p} size={48} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <T variant="subtitle">{p.name}</T>
                        <T variant="small" numberOfLines={1} style={unread && { color: Colors.ink, fontWeight: '700' }}>
                          {last ? (last.from === 'me' ? `You: ${last.text}` : last.text) : 'Say hi 👋'}
                        </T>
                      </View>
                      {unread && <View style={styles.dot} />}
                      <Ionicons name="chevron-forward" size={18} color={Colors.inkMuted} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.three, gap: Spacing.four, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  empty: { alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.six, paddingHorizontal: Spacing.four },
  planCard: {
    width: 240,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 2,
    padding: Spacing.three,
    gap: 6,
  },
  list: { backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three },
  rowBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
});

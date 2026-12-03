import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SwipeCard, type SwipeCardHandle, type SwipeDirection } from '@/components/SwipeCard';
import { Button, Chip, T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Shadow, Spacing } from '@/constants/theme';
import { CATEGORIES, CATEGORY_BY_ID, type CategoryId } from '@/data/categories';
import { PROFILES } from '@/data/profiles';
import { intentsCompatible, overlapSlots } from '@/lib/matching';
import { swipeKey, useStore } from '@/store/useStore';

export default function DiscoverScreen() {
  const me = useStore((s) => s.me)!;
  const swipes = useStore((s) => s.swipes);
  const matches = useStore((s) => s.matches);
  const blocked = useStore((s) => s.blocked);
  const lastPass = useStore((s) => s.lastPass);
  const activeCategory = useStore((s) => s.activeCategory);
  const setActiveCategory = useStore((s) => s.setActiveCategory);
  const swipe = useStore((s) => s.swipe);
  const undoPass = useStore((s) => s.undoPass);

  const myCats = Object.keys(me.activities) as CategoryId[];
  const category: CategoryId = activeCategory ?? myCats[0] ?? 'walking';
  const cat = CATEGORY_BY_ID[category];
  const otherCats = CATEGORIES.filter((c) => !myCats.includes(c.id));

  const deck = useMemo(() => {
    const matched = new Set(matches.filter((m) => m.category === category).map((m) => m.profileId));
    return PROFILES.filter(
      (p) =>
        p.activities[category] &&
        intentsCompatible(me.intent, p.intent) &&
        !swipes[swipeKey(category, p.id)] &&
        !blocked.includes(p.id) &&
        !matched.has(p.id),
    )
      .map((p) => ({ profile: p, overlap: overlapSlots(me, p, category) }))
      .sort((a, b) => b.overlap.length - a.overlap.length || a.profile.distanceMi - b.profile.distanceMi);
  }, [category, me, swipes, matches, blocked]);

  const topRef = useRef<SwipeCardHandle>(null);
  const [commentFor, setCommentFor] = useState<{ profileId: string; promptIndex: number } | null>(null);
  const [comment, setComment] = useState('');

  const handleSwiped = (profileId: string, dir: SwipeDirection, withComment?: string) => {
    const match = swipe(category, profileId, dir, withComment);
    if (match) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push({ pathname: '/match', params: { id: match.id } });
    }
  };

  const top = deck[0];
  const commentProfile = commentFor ? deck.find((d) => d.profile.id === commentFor.profileId)?.profile : undefined;

  const sendCommentLike = () => {
    if (!commentFor) return;
    const text = comment.trim();
    const id = commentFor.profileId;
    setCommentFor(null);
    setComment('');
    handleSwiped(id, 'like', text || undefined);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <T variant="title" style={{ color: Colors.primary }}>
              recurr
            </T>
            <T variant="small">Find your weekly {cat.label.toLowerCase()} people</T>
          </View>
          <View style={styles.cityPill}>
            <Ionicons name="location" size={14} color={Colors.inkSoft} />
            <T variant="small" style={{ fontWeight: '600' }}>
              {me.city}
            </T>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ flexGrow: 0 }}>
          {myCats.map((id) => (
            <Chip
              key={id}
              label={CATEGORY_BY_ID[id].label}
              emoji={CATEGORY_BY_ID[id].emoji}
              color={CATEGORY_BY_ID[id].color}
              selected={id === category}
              onPress={() => setActiveCategory(id)}
            />
          ))}
          <View style={styles.chipDivider} />
          {otherCats.map((c) => (
            <Chip key={c.id} label={c.label} emoji={c.emoji} color={c.color} selected={c.id === category} onPress={() => setActiveCategory(c.id)} />
          ))}
        </ScrollView>

        <View style={styles.deck}>
          {deck.length === 0 ? (
            <View style={styles.empty}>
              <T style={{ fontSize: 56 }}>{cat.emoji}</T>
              <T variant="subtitle" style={{ textAlign: 'center' }}>
                You’ve seen everyone into {cat.label.toLowerCase()} nearby
              </T>
              <T variant="small" style={{ textAlign: 'center' }}>
                Try another category, or check back tomorrow. New people join every day.
              </T>
              {lastPass?.category === category && <Button title="Undo last pass" variant="secondary" onPress={undoPass} />}
            </View>
          ) : (
            deck
              .slice(0, 2)
              .reverse()
              .map(({ profile, overlap }) => {
                const isTop = profile.id === top?.profile.id;
                return (
                  <SwipeCard
                    key={`${category}:${profile.id}`}
                    ref={isTop ? topRef : undefined}
                    profile={profile}
                    category={category}
                    overlap={overlap}
                    isTop={isTop}
                    onSwiped={(dir) => handleSwiped(profile.id, dir)}
                    onLikePrompt={(promptIndex) => setCommentFor({ profileId: profile.id, promptIndex })}
                  />
                );
              })
          )}
        </View>

        {deck.length > 0 && (
          <View style={styles.actions}>
            <RoundButton
              icon="arrow-undo"
              color={Colors.gold}
              size={48}
              disabled={lastPass?.category !== category}
              label="Undo last pass"
              onPress={undoPass}
            />
            <RoundButton icon="close" color={Colors.pass} size={64} label="Pass" onPress={() => topRef.current?.swipe('pass')} />
            <RoundButton icon="repeat" color={Colors.like} size={64} label="Recurr (like)" onPress={() => topRef.current?.swipe('like')} />
            <RoundButton
              icon="chatbubble-ellipses"
              color={Colors.primary}
              size={48}
              label="Like with a comment"
              onPress={() => top && setCommentFor({ profileId: top.profile.id, promptIndex: 0 })}
            />
          </View>
        )}
      </View>

      <Modal visible={!!commentFor} transparent animationType="slide" onRequestClose={() => setCommentFor(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalWrap}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCommentFor(null)} />
          <View style={styles.sheet}>
            {commentProfile && commentFor && (
              <>
                <T variant="label">Like {commentProfile.name}’s answer</T>
                <View style={styles.quoted}>
                  <T variant="small">{commentProfile.prompts[commentFor.promptIndex]?.q}</T>
                  <T variant="subtitle">{commentProfile.prompts[commentFor.promptIndex]?.a}</T>
                </View>
                <TextInput
                  value={comment}
                  onChangeText={setComment}
                  placeholder="Add a comment so your like stands out"
                  placeholderTextColor={Colors.inkMuted}
                  style={styles.input}
                  multiline
                  autoFocus
                  maxLength={200}
                />
                <View style={styles.quickRow}>
                  {cat.icebreakers.slice(0, 2).map((q) => (
                    <Chip key={q} label={q} small onPress={() => setComment(q)} />
                  ))}
                </View>
                <Button title={comment.trim() ? 'Send like + comment' : 'Send like'} onPress={sendCommentLike} />
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function RoundButton({
  icon,
  color,
  size,
  onPress,
  label,
  disabled,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  size: number;
  onPress: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.round,
        { width: size, height: size, borderRadius: size / 2 },
        disabled && { opacity: 0.35 },
        pressed && { transform: [{ scale: 0.92 }] },
      ]}>
      <Ionicons name={icon} size={size * 0.45} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  header: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chips: { gap: 8, paddingHorizontal: Spacing.three, paddingVertical: Spacing.three, alignItems: 'center' },
  chipDivider: { width: 1, height: 24, backgroundColor: Colors.border, marginHorizontal: 4 },
  deck: { flex: 1, marginHorizontal: Spacing.three },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.three,
  },
  round: { backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', ...Shadow },
  modalWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(30,27,46,0.35)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  quoted: { backgroundColor: Colors.surfaceAlt, borderRadius: Radius.md, padding: Spacing.three, gap: 4 },
  input: {
    minHeight: 80,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.three,
    fontSize: 16,
    color: Colors.ink,
    textAlignVertical: 'top',
  },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { forwardRef, useEffect, useImperativeHandle } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pill, T } from '@/components/ui';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { CATEGORY_BY_ID, INTENT_LABEL, LEVEL_LABEL, SLOT_BY_ID, type CategoryId, type Slot } from '@/data/categories';
import type { Profile } from '@/data/types';
import { overlapText } from '@/lib/matching';

export type SwipeDirection = 'like' | 'pass';
export type SwipeCardHandle = { swipe: (dir: SwipeDirection) => void };

type Props = {
  profile: Profile;
  category: CategoryId;
  overlap: Slot[];
  isTop: boolean;
  onSwiped: (dir: SwipeDirection) => void;
  onLikePrompt: (promptIndex: number) => void;
};

const SWIPE_THRESHOLD = 110;

export const SwipeCard = forwardRef<SwipeCardHandle, Props>(function SwipeCard(
  { profile, category, overlap, isTop, onSwiped, onLikePrompt },
  ref,
) {
  const { width } = useWindowDimensions();
  const offscreen = Math.max(width, 500) * 1.4;
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(isTop ? 1 : 0.95);

  useEffect(() => {
    scale.value = withSpring(isTop ? 1 : 0.95);
  }, [isTop, scale]);

  const finish = (dir: SwipeDirection) => onSwiped(dir);

  const flyOut = (dir: SwipeDirection) => {
    tx.value = withTiming(dir === 'like' ? offscreen : -offscreen, { duration: 260 }, (done) => {
      if (done) scheduleOnRN(finish, dir);
    });
    ty.value = withTiming(-30, { duration: 260 });
  };

  useImperativeHandle(ref, () => ({ swipe: flyOut }));

  const pan = usePanGesture({
    enabled: isTop,
    activeOffsetX: [-12, 12],
    failOffsetY: [-18, 18],
    onUpdate: (e) => {
      'worklet';
      tx.value = e.translationX;
      ty.value = e.translationY * 0.4;
    },
    onDeactivate: (e) => {
      'worklet';
      const goRight = e.translationX > SWIPE_THRESHOLD || e.velocityX > 900;
      const goLeft = e.translationX < -SWIPE_THRESHOLD || e.velocityX < -900;
      if (goRight || goLeft) {
        const dir: SwipeDirection = goRight ? 'like' : 'pass';
        tx.value = withTiming(goRight ? offscreen : -offscreen, { duration: 220 }, (done) => {
          if (done) scheduleOnRN(finish, dir);
        });
      } else {
        tx.value = withSpring(0);
        ty.value = withSpring(0);
      }
    },
  });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${interpolate(tx.value, [-300, 0, 300], [-12, 0, 12], Extrapolation.CLAMP)}deg` },
      { scale: scale.value },
    ],
  }));
  const likeStamp = useAnimatedStyle(() => ({
    opacity: interpolate(tx.value, [20, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));
  const passStamp = useAnimatedStyle(() => ({
    opacity: interpolate(tx.value, [-SWIPE_THRESHOLD, -20], [1, 0], Extrapolation.CLAMP),
  }));

  const cat = CATEGORY_BY_ID[category];
  const activity = profile.activities[category];
  const overlapLine = overlapText(overlap);

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, cardStyle]}>
        <ScrollView
          scrollEnabled={isTop}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Spacing.four }}>
          <LinearGradient colors={profile.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <T style={styles.heroInitial}>{profile.name.slice(0, 1)}</T>
            <View style={styles.heroEmoji}>
              <T style={{ fontSize: 28 }}>{cat.emoji}</T>
            </View>
            <View style={styles.heroFooter}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <T style={styles.heroName}>
                  {profile.name}, {profile.age}
                </T>
                {profile.verified && <Ionicons name="checkmark-circle" size={22} color={Colors.white} />}
              </View>
              <T style={styles.heroMeta}>
                {profile.distanceMi} mi away · {profile.reliability}% show-up rate
              </T>
            </View>
          </LinearGradient>

          <View style={styles.body}>
            <View style={styles.pills}>
              <Pill label={`${cat.emoji} ${activity ? LEVEL_LABEL[activity.level] : ''}`} bg={cat.color + '22'} color={cat.color} />
              <Pill label={INTENT_LABEL[profile.intent]} />
              {profile.verified && <Pill label="ID verified" bg={Colors.tealSoft} color={Colors.teal} />}
            </View>

            {overlapLine ? (
              <View style={styles.overlap}>
                <Ionicons name="calendar" size={16} color={Colors.like} />
                <T variant="small" style={{ color: Colors.like, fontWeight: '700', flex: 1 }}>
                  {overlapLine}
                </T>
              </View>
            ) : null}

            {activity ? (
              <View style={styles.section}>
                <T variant="label">{cat.detailLabel}</T>
                <T variant="subtitle">{activity.detail}</T>
                <T variant="small">Usually free: {activity.slots.map((s) => SLOT_BY_ID[s].short).join(' · ')}</T>
              </View>
            ) : null}

            {profile.prompts.map((p, i) => (
              <View key={p.q} style={styles.prompt}>
                <T variant="small" style={{ fontWeight: '600' }}>
                  {p.q}
                </T>
                <T style={styles.promptAnswer}>{p.a}</T>
                {isTop && (
                  <Pressable
                    accessibilityLabel={`Like this answer and comment`}
                    onPress={() => onLikePrompt(i)}
                    hitSlop={10}
                    style={({ pressed }) => [styles.promptLike, pressed && { transform: [{ scale: 0.92 }] }]}>
                    <Ionicons name="chatbubble-ellipses" size={18} color={Colors.primary} />
                  </Pressable>
                )}
              </View>
            ))}

            {Object.keys(profile.activities).length > 1 && (
              <View style={styles.section}>
                <T variant="label">Also into</T>
                <View style={styles.pills}>
                  {(Object.keys(profile.activities) as CategoryId[])
                    .filter((c) => c !== category)
                    .map((c) => (
                      <Pill key={c} label={`${CATEGORY_BY_ID[c].emoji} ${CATEGORY_BY_ID[c].label}`} />
                    ))}
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        <Animated.View style={[styles.stamp, styles.stampLike, likeStamp]} pointerEvents="none">
          <T style={[styles.stampText, { color: Colors.like }]}>RECURR</T>
        </Animated.View>
        <Animated.View style={[styles.stamp, styles.stampPass, passStamp]} pointerEvents="none">
          <T style={[styles.stampText, { color: Colors.pass }]}>PASS</T>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  card: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow,
    ...(Platform.OS === 'web' ? ({ userSelect: 'none', cursor: 'grab' } as object) : null),
  },
  hero: { height: 300, justifyContent: 'flex-end', padding: Spacing.three },
  heroInitial: {
    position: 'absolute',
    alignSelf: 'center',
    top: 40,
    fontSize: 140,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.35)',
    lineHeight: 160,
  },
  heroEmoji: {
    position: 'absolute',
    top: Spacing.three,
    right: Spacing.three,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: Radius.pill,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFooter: { gap: 2 },
  heroName: { color: Colors.white, fontSize: 30, fontWeight: '800' },
  heroMeta: { color: 'rgba(255,255,255,0.92)', fontSize: 14, fontWeight: '600' },
  body: { padding: Spacing.three, gap: Spacing.three },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  overlap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E3F6EE',
    padding: 10,
    borderRadius: Radius.sm,
  },
  section: { gap: 4 },
  prompt: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.three,
    paddingRight: 56,
    gap: 6,
  },
  promptAnswer: { fontSize: 20, fontWeight: '700', lineHeight: 26 },
  promptLike: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stamp: {
    position: 'absolute',
    top: 40,
    borderWidth: 4,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  stampLike: { left: 24, borderColor: Colors.like, transform: [{ rotate: '-14deg' }] },
  stampPass: { right: 24, borderColor: Colors.pass, transform: [{ rotate: '14deg' }] },
  stampText: { fontSize: 32, fontWeight: '900', letterSpacing: 2 },
});

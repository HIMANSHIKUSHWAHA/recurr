import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlanEditor } from '@/components/PlanEditor';
import { Avatar, Button, Chip, Pill, T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { CATEGORY_BY_ID } from '@/data/categories';
import { PROFILE_BY_ID } from '@/data/profiles';
import type { Plan } from '@/data/types';
import { confirm } from '@/lib/confirm';
import { overlapSlots, planTitle, suggestPlan } from '@/lib/matching';
import { useStore } from '@/store/useStore';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const me = useStore((s) => s.me);
  const match = useStore((s) => s.matches.find((m) => m.id === id));
  const sendMessage = useStore((s) => s.sendMessage);
  const setPlan = useStore((s) => s.setPlan);
  const completeMeetup = useStore((s) => s.completeMeetup);
  const block = useStore((s) => s.block);
  const report = useStore((s) => s.report);

  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Plan | null>(null);
  const [menu, setMenu] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const them = match ? PROFILE_BY_ID[match.profileId] : undefined;
  if (!me || !match || !them) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Chat' }} />
        <T>This conversation is no longer available.</T>
        <Button title="Back to matches" onPress={() => router.back()} />
      </View>
    );
  }

  const cat = CATEGORY_BY_ID[match.category];
  const shared = overlapSlots(me, them, match.category);
  const iHaveSpoken = match.messages.some((m) => m.from === 'me');

  const startEditing = () => {
    setDraft(match.plan ? { ...match.plan, status: 'proposed', proposedBy: 'me' } : suggestPlan(me, them, match.category));
    setEditing(true);
  };

  const sharePlan = async () => {
    setMenu(false);
    if (!match.plan) return;
    await Share.share({
      message: `Heads up: I’m meeting ${them.name} from Recurr for ${cat.label.toLowerCase()}. ${planTitle(match.category, match.plan)} at ${match.plan.spot}.`,
    });
  };

  const send = (t: string) => {
    sendMessage(match.id, t);
    setText('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Avatar profile={them} size={30} />
              <View>
                <T variant="subtitle">{them.name}</T>
                <T variant="small" style={{ fontSize: 11 }}>
                  {cat.emoji} {cat.label}
                </T>
              </View>
            </View>
          ),
          headerRight: () => (
            <Pressable accessibilityLabel="Safety and options" onPress={() => setMenu(true)} hitSlop={10} style={{ paddingHorizontal: 8 }}>
              <Ionicons name="shield-checkmark-outline" size={22} color={Colors.ink} />
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={styles.container}>
          {match.plan ? (
            <View style={[styles.plan, { borderColor: cat.color }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T style={{ fontWeight: '800' }}>
                  {cat.emoji} {planTitle(match.category, match.plan)}
                </T>
                <T variant="small" numberOfLines={1}>
                  📍 {match.plan.spot}
                </T>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                  <Pill
                    label={match.plan.status === 'confirmed' ? 'Confirmed' : 'Waiting for reply'}
                    bg={match.plan.status === 'confirmed' ? '#E3F6EE' : Colors.surfaceAlt}
                    color={match.plan.status === 'confirmed' ? Colors.like : Colors.inkSoft}
                  />
                  {match.streak > 0 && <Pill label={`🔥 ${match.streak}-week streak`} bg={Colors.primarySoft} color={Colors.primary} />}
                </View>
              </View>
              <Pressable onPress={startEditing} style={styles.planEdit}>
                <T variant="small" style={{ fontWeight: '700', color: Colors.primary }}>
                  Change
                </T>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={startEditing} style={[styles.plan, styles.planEmpty]}>
              <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <T style={{ fontWeight: '800' }}>Propose a plan</T>
                <T variant="small">Pick a time and a public spot. Make it weekly if you click.</T>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.inkMuted} />
            </Pressable>
          )}

          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={styles.messages}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
            {match.messages.map((m) =>
              m.from === 'system' ? (
                <T key={m.id} variant="small" style={styles.system}>
                  {m.text}
                </T>
              ) : (
                <View key={m.id} style={[styles.bubble, m.from === 'me' ? styles.mine : styles.theirs]}>
                  <T style={{ color: m.from === 'me' ? Colors.white : Colors.ink }}>{m.text}</T>
                </View>
              ),
            )}
          </ScrollView>

          {!iHaveSpoken && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.icebreakers} style={{ flexGrow: 0 }}>
              {cat.icebreakers.map((q) => (
                <Chip key={q} label={q} small onPress={() => send(q)} />
              ))}
            </ScrollView>
          )}

          <View style={styles.composer}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={`Message ${them.name}…`}
              placeholderTextColor={Colors.inkMuted}
              style={styles.input}
              onSubmitEditing={() => send(text)}
              returnKeyType="send"
            />
            <Pressable
              accessibilityLabel="Send"
              onPress={() => send(text)}
              disabled={!text.trim()}
              style={[styles.send, !text.trim() && { opacity: 0.4 }]}>
              <Ionicons name="arrow-up" size={20} color={Colors.white} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Modal visible={editing} transparent animationType="slide" onRequestClose={() => setEditing(false)}>
        <View style={styles.sheetWrap}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setEditing(false)} />
          <View style={styles.sheet}>
            <T variant="title">Plan with {them.name}</T>
            {draft && <PlanEditor category={match.category} plan={draft} sharedSlots={shared} onChange={setDraft} />}
            <Button
              title="Send plan"
              onPress={() => {
                if (draft) setPlan(match.id, draft);
                setEditing(false);
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <View style={styles.sheetWrap}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(false)} />
          <View style={styles.sheet}>
            <T variant="label">Safety & options</T>
            {match.plan && (
              <MenuItem icon="share-outline" label="Share plan with a friend" onPress={sharePlan} />
            )}
            {match.plan?.status === 'confirmed' && (
              <MenuItem
                icon="checkmark-done-outline"
                label="We met up! Add to streak"
                onPress={() => {
                  completeMeetup(match.id);
                  setMenu(false);
                }}
              />
            )}
            <MenuItem
              icon="flag-outline"
              label={`Report ${them.name}`}
              destructive
              onPress={() => {
                setMenu(false);
                confirm('Report this person?', 'Our safety team reviews every report. They won’t know it was you.', 'Report', () =>
                  report(match.id),
                );
              }}
            />
            <MenuItem
              icon="hand-left-outline"
              label={`Block ${them.name}`}
              destructive
              onPress={() => {
                setMenu(false);
                confirm('Block this person?', 'They won’t be able to see you or message you again.', 'Block', () => {
                  block(them.id);
                  router.back();
                });
              }}
            />
            <T variant="small" style={{ marginTop: Spacing.two }}>
              Tip: always meet in a public place for the first few plans, and tell a friend where you’ll be.
            </T>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  destructive,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const color = destructive ? Colors.pass : Colors.ink;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: Colors.surfaceAlt }]}>
      <Ionicons name={icon} size={20} color={color} />
      <T style={{ color, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  container: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  plan: {
    margin: Spacing.three,
    marginBottom: 0,
    padding: Spacing.three,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  planEmpty: { borderColor: Colors.primary, borderStyle: 'dashed' },
  planEdit: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.pill, backgroundColor: Colors.primarySoft },
  messages: { padding: Spacing.three, gap: Spacing.two },
  system: { textAlign: 'center', marginVertical: Spacing.two, paddingHorizontal: Spacing.four },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  mine: { alignSelf: 'flex-end', backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderBottomLeftRadius: 4 },
  icebreakers: { gap: 6, paddingHorizontal: Spacing.three, paddingBottom: Spacing.two },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    paddingTop: Spacing.two,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.ink,
  },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(30,27,46,0.35)' },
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
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: 12, paddingHorizontal: 8, borderRadius: Radius.sm },
});

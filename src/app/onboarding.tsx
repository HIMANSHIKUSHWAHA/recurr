import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Chip, T } from '@/components/ui';
import { Colors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  INTENTS,
  LEVELS,
  PROMPTS,
  SLOTS,
  type CategoryId,
  type Intent,
} from '@/data/categories';
import type { Activity, Profile } from '@/data/types';
import { useStore } from '@/store/useStore';

const MAX_CATS = 5;
const STEPS = ['welcome', 'basics', 'intent', 'categories', 'details', 'prompts'] as const;

export default function Onboarding() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const existing = useStore((s) => s.me);
  const saveProfile = useStore((s) => s.saveProfile);
  const editing = edit === '1' && !!existing;

  const [step, setStep] = useState(editing ? 1 : 0);
  const [name, setName] = useState(existing?.name ?? '');
  const [age, setAge] = useState(existing ? String(existing.age) : '');
  const [city, setCity] = useState(existing?.city ?? 'Los Angeles');
  const [intent, setIntent] = useState<Intent>(existing?.intent ?? 'friends');
  const [cats, setCats] = useState<CategoryId[]>(existing ? (Object.keys(existing.activities) as CategoryId[]) : []);
  const [activities, setActivities] = useState<Partial<Record<CategoryId, Activity>>>(existing?.activities ?? {});
  const [prompts, setPrompts] = useState(
    existing?.prompts ?? [
      { q: PROMPTS[0], a: '' },
      { q: PROMPTS[3], a: '' },
    ],
  );

  const stepId = STEPS[step];
  const ageNum = parseInt(age, 10);

  const canContinue = (() => {
    switch (stepId) {
      case 'basics':
        return name.trim().length > 0 && ageNum >= 18 && ageNum < 100 && city.trim().length > 0;
      case 'categories':
        return cats.length > 0;
      case 'details':
        return cats.every((c) => (activities[c]?.slots.length ?? 0) > 0);
      case 'prompts':
        return prompts.every((p) => p.a.trim().length > 0);
      default:
        return true;
    }
  })();

  const toggleCat = (c: CategoryId) => {
    setCats((cur) => {
      if (cur.includes(c)) return cur.filter((x) => x !== c);
      if (cur.length >= MAX_CATS) return cur;
      return [...cur, c];
    });
    setActivities((cur) => (cur[c] ? cur : { ...cur, [c]: { level: 'casual', detail: '', slots: [] } }));
  };

  const updateActivity = (c: CategoryId, patch: Partial<Activity>) =>
    setActivities((cur) => ({ ...cur, [c]: { ...(cur[c] ?? { level: 'casual', detail: '', slots: [] }), ...patch } }));

  const finish = () => {
    const chosen: Partial<Record<CategoryId, Activity>> = {};
    for (const c of cats) if (activities[c]) chosen[c] = activities[c];
    const me: Profile = {
      id: 'me',
      name: name.trim(),
      age: ageNum,
      city: city.trim(),
      distanceMi: 0,
      verified: false,
      intent,
      prompts: prompts.map((p) => ({ q: p.q, a: p.a.trim() })),
      activities: chosen,
      gradient: existing?.gradient ?? ['#FF9A8B', '#FF6B4A'],
      reliability: existing?.reliability ?? 100,
    };
    saveProfile(me);
    if (editing) router.back();
    else router.replace('/');
  };

  const next = () => (step === STEPS.length - 1 ? finish() : setStep(step + 1));

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          {step > 0 && (
            <View style={styles.topBar}>
              <Pressable onPress={() => (editing && step === 1 ? router.back() : setStep(step - 1))} hitSlop={10}>
                <T style={{ fontWeight: '700', color: Colors.inkSoft }}>{editing && step === 1 ? 'Cancel' : '← Back'}</T>
              </Pressable>
              <View style={styles.progress}>
                <View style={[styles.progressFill, { width: `${(step / (STEPS.length - 1)) * 100}%` }]} />
              </View>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {stepId === 'welcome' && (
              <View style={styles.welcome}>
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
            )}

            {stepId === 'basics' && (
              <>
                <T variant="title">The basics</T>
                <Field label="First name" value={name} onChangeText={setName} placeholder="e.g. Himanshi" />
                <Field label="Age" value={age} onChangeText={(v) => setAge(v.replace(/[^0-9]/g, ''))} placeholder="18+" keyboardType="number-pad" />
                {age.length > 0 && ageNum < 18 && <T variant="small" style={{ color: Colors.pass }}>Recurr is for adults 18+.</T>}
                <Field label="City" value={city} onChangeText={setCity} placeholder="Your city" />
              </>
            )}

            {stepId === 'intent' && (
              <>
                <T variant="title">What are you looking for?</T>
                <T variant="small">We only show you people looking for the same thing. You can change this anytime.</T>
                {INTENTS.map((i) => (
                  <Pressable
                    key={i.id}
                    onPress={() => setIntent(i.id)}
                    style={[styles.option, intent === i.id && styles.optionSelected]}>
                    <T style={{ fontSize: 28 }}>{i.emoji}</T>
                    <View style={{ flex: 1 }}>
                      <T variant="subtitle">{i.label}</T>
                      <T variant="small">{i.blurb}</T>
                    </View>
                    <View style={[styles.radio, intent === i.id && styles.radioOn]} />
                  </Pressable>
                ))}
              </>
            )}

            {stepId === 'categories' && (
              <>
                <T variant="title">Pick your things</T>
                <T variant="small">
                  Choose up to {MAX_CATS}. Each one gets its own swipe deck. ({cats.length}/{MAX_CATS})
                </T>
                <View style={styles.grid}>
                  {CATEGORIES.map((c) => {
                    const on = cats.includes(c.id);
                    return (
                      <Pressable
                        key={c.id}
                        onPress={() => toggleCat(c.id)}
                        style={[styles.catTile, on && { borderColor: c.color, backgroundColor: c.color + '18' }]}>
                        <T style={{ fontSize: 30 }}>{c.emoji}</T>
                        <T style={{ fontWeight: '700', textAlign: 'center' }}>{c.label}</T>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            {stepId === 'details' && (
              <>
                <T variant="title">Your level & schedule</T>
                <T variant="small">This is how we match you with people at your pace who are free when you are.</T>
                {cats.map((c) => {
                  const cat = CATEGORY_BY_ID[c];
                  const a = activities[c] ?? { level: 'casual', detail: '', slots: [] };
                  return (
                    <View key={c} style={styles.detailCard}>
                      <T variant="subtitle">
                        {cat.emoji} {cat.label}
                      </T>
                      <T variant="label">Level</T>
                      <View style={styles.wrap}>
                        {LEVELS.map((l) => (
                          <Chip key={l.id} small label={l.label} color={cat.color} selected={a.level === l.id} onPress={() => updateActivity(c, { level: l.id })} />
                        ))}
                      </View>
                      <T variant="label">{cat.detailLabel}</T>
                      <TextInput
                        value={a.detail}
                        onChangeText={(detail) => updateActivity(c, { detail })}
                        placeholder={cat.detailPlaceholder}
                        placeholderTextColor={Colors.inkMuted}
                        style={styles.input}
                      />
                      <T variant="label">Usually free</T>
                      <View style={styles.wrap}>
                        {SLOTS.map((s) => (
                          <Chip
                            key={s.id}
                            small
                            label={s.label}
                            color={cat.color}
                            selected={a.slots.includes(s.id)}
                            onPress={() =>
                              updateActivity(c, {
                                slots: a.slots.includes(s.id) ? a.slots.filter((x) => x !== s.id) : [...a.slots, s.id],
                              })
                            }
                          />
                        ))}
                      </View>
                    </View>
                  );
                })}
              </>
            )}

            {stepId === 'prompts' && (
              <>
                <T variant="title">Give people something to reply to</T>
                <T variant="small">People can like a specific answer and leave a comment, which is the easiest way to start a chat.</T>
                {prompts.map((p, idx) => (
                  <View key={idx} style={styles.detailCard}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                      {PROMPTS.map((q) => (
                        <Chip
                          key={q}
                          small
                          label={q}
                          selected={p.q === q}
                          onPress={() => setPrompts((cur) => cur.map((x, i) => (i === idx ? { ...x, q } : x)))}
                        />
                      ))}
                    </ScrollView>
                    <TextInput
                      value={p.a}
                      onChangeText={(a) => setPrompts((cur) => cur.map((x, i) => (i === idx ? { ...x, a } : x)))}
                      placeholder="Your answer"
                      placeholderTextColor={Colors.inkMuted}
                      style={[styles.input, { minHeight: 64 }]}
                      multiline
                      maxLength={150}
                    />
                  </View>
                ))}
              </>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title={stepId === 'welcome' ? 'Get started' : step === STEPS.length - 1 ? (editing ? 'Save' : 'Start swiping') : 'Continue'}
              disabled={!canContinue}
              onPress={next}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      <TextInput placeholderTextColor={Colors.inkMuted} style={styles.input} {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingHorizontal: Spacing.four, paddingTop: Spacing.three },
  progress: { flex: 1, height: 6, borderRadius: 3, backgroundColor: Colors.border, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: Colors.primary },
  content: { padding: Spacing.four, gap: Spacing.three },
  welcome: { alignItems: 'center', gap: Spacing.three, paddingTop: Spacing.six },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: Spacing.three },
  footer: { padding: Spacing.four, paddingTop: Spacing.two },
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
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.border },
  radioOn: { borderColor: Colors.primary, borderWidth: 7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catTile: {
    width: '31%',
    flexGrow: 1,
    aspectRatio: 1.05,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 8,
  },
  detailCard: { backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.three, gap: Spacing.two },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});

import { StyleSheet, Switch, View } from 'react-native';

import { Chip, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { CATEGORY_BY_ID, SLOTS, SLOT_BY_ID, type CategoryId, type Slot } from '@/data/categories';
import type { Plan } from '@/data/types';

type Props = {
  category: CategoryId;
  plan: Plan;
  sharedSlots: Slot[];
  onChange: (plan: Plan) => void;
};

/** Lets the user pick a time slot, a public spot, and whether it repeats weekly. */
export function PlanEditor({ category, plan, sharedSlots, onChange }: Props) {
  const cat = CATEGORY_BY_ID[category];
  return (
    <View style={styles.wrap}>
      <T variant="label">When</T>
      <View style={styles.row}>
        {SLOTS.map((s) => (
          <Chip
            key={s.id}
            small
            label={`${s.day} ${s.time}${sharedSlots.includes(s.id) ? ' ✓' : ''}`}
            selected={plan.slot === s.id}
            color={cat.color}
            onPress={() => onChange({ ...plan, slot: s.id, day: SLOT_BY_ID[s.id].day, time: SLOT_BY_ID[s.id].time })}
          />
        ))}
      </View>
      {sharedSlots.length > 0 && <T variant="small">✓ = you’re both usually free</T>}

      <T variant="label" style={{ marginTop: Spacing.two }}>
        Where (public places only)
      </T>
      <View style={styles.row}>
        {cat.spots.map((spot) => (
          <Chip key={spot} small label={spot} selected={plan.spot === spot} color={cat.color} onPress={() => onChange({ ...plan, spot })} />
        ))}
      </View>

      <View style={styles.weekly}>
        <View style={{ flex: 1 }}>
          <T variant="subtitle">Make it weekly</T>
          <T variant="small">Same time every week. Build a streak together.</T>
        </View>
        <Switch
          value={plan.weekly}
          onValueChange={(weekly) => onChange({ ...plan, weekly })}
          trackColor={{ true: Colors.like, false: Colors.border }}
          thumbColor={Colors.white}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  weekly: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: Colors.surfaceAlt,
    padding: Spacing.three,
    borderRadius: Radius.md,
    marginTop: Spacing.two,
  },
});

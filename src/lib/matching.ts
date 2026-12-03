import { CATEGORY_BY_ID, SLOT_BY_ID, type CategoryId, type Intent, type Slot } from '@/data/categories';
import type { Plan, Profile } from '@/data/types';

/** Small stable hash so demo outcomes are consistent across launches. */
export function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function intentsCompatible(a: Intent, b: Intent) {
  if (a === 'both' || b === 'both') return true;
  return a === b;
}

export function overlapSlots(me: Profile, them: Profile, category: CategoryId): Slot[] {
  const mine = me.activities[category]?.slots ?? [];
  const theirs = them.activities[category]?.slots ?? [];
  return theirs.filter((s) => mine.includes(s));
}

export function overlapText(slots: Slot[]) {
  if (!slots.length) return null;
  const labels = slots.map((s) => SLOT_BY_ID[s].label.toLowerCase());
  return `You’re both free ${labels.length > 1 ? `${labels.slice(0, -1).join(', ')} & ${labels.at(-1)}` : labels[0]}`;
}

/**
 * Demo stand-in for "did they already like you?". A like with a comment gets a
 * higher chance, mirroring Hinge's finding that comment-likes convert ~2× better.
 */
export function likesBack(profileId: string, category: CategoryId, withComment: boolean) {
  const roll = hash(`${profileId}:${category}`) % 10;
  return roll < (withComment ? 8 : 6);
}

export function suggestPlan(me: Profile, them: Profile, category: CategoryId): Plan {
  const shared = overlapSlots(me, them, category);
  const slot = shared[0] ?? them.activities[category]?.slots[0] ?? 'wkendAM';
  const cat = CATEGORY_BY_ID[category];
  const s = SLOT_BY_ID[slot];
  return {
    slot,
    day: s.day,
    time: s.time,
    spot: cat.spots[hash(them.id) % cat.spots.length],
    weekly: true,
    status: 'proposed',
    proposedBy: 'me',
  };
}

export function planTitle(category: CategoryId, plan: Plan) {
  const cat = CATEGORY_BY_ID[category];
  return `${cat.verb} · ${plan.weekly ? `Every ${plan.day}` : plan.day} ${plan.time}`;
}

const REPLIES: Record<string, string[]> = {
  generic: [
    'Haha love that 😄',
    'Yes! Been looking for someone to do this with regularly.',
    'Totally agree. When works for you?',
    'Ooh good question, let me think…',
  ],
};

export function demoReply(seed: string) {
  const list = REPLIES.generic;
  return list[hash(seed) % list.length];
}

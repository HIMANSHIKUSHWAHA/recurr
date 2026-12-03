import type { CategoryId, Intent, Level, Slot } from './categories';

export type Activity = {
  level: Level;
  /** Category-specific detail, e.g. pace for running or current read for books. */
  detail: string;
  slots: Slot[];
};

export type Prompt = { q: string; a: string };

export type Profile = {
  id: string;
  name: string;
  age: number;
  city: string;
  distanceMi: number;
  verified: boolean;
  intent: Intent;
  prompts: Prompt[];
  activities: Partial<Record<CategoryId, Activity>>;
  gradient: [string, string];
  /** % of plans actually shown up to. */
  reliability: number;
};

export type Plan = {
  slot: Slot;
  day: string;
  time: string;
  spot: string;
  weekly: boolean;
  status: 'proposed' | 'confirmed';
  proposedBy: 'me' | 'them';
};

export type Message = {
  id: string;
  from: 'me' | 'them' | 'system';
  text: string;
  at: number;
};

export type Match = {
  id: string;
  profileId: string;
  category: CategoryId;
  createdAt: number;
  plan?: Plan;
  messages: Message[];
  /** Number of completed recurring meetups (streak). */
  streak: number;
};

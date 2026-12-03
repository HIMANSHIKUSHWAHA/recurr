/**
 * Demo profiles for the MVP. These are generated deterministically so the deck
 * looks the same on every launch. Replace with a backend query later.
 */
import { CATEGORIES, PROMPTS, type CategoryId, type Intent, type Level, type Slot } from './categories';
import type { Activity, Profile } from './types';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261201);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const pickSome = <T,>(arr: readonly T[], min: number, max: number) => {
  const n = min + Math.floor(rand() * (max - min + 1));
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
};

const NAMES = [
  'Aanya', 'Leo', 'Maya', 'Noah', 'Priya', 'Sam', 'Zoe', 'Arjun', 'Chloe', 'Diego',
  'Ella', 'Felix', 'Grace', 'Hiro', 'Isla', 'Jonah', 'Kavya', 'Liam', 'Mia', 'Nikhil',
  'Olivia', 'Pablo', 'Quinn', 'Riya', 'Sofia', 'Theo', 'Uma', 'Vikram', 'Willow', 'Xavier',
  'Yara', 'Zain', 'Ava', 'Ben', 'Cleo', 'Dev', 'Emi', 'Finn', 'Gia', 'Hugo',
  'Ishaan', 'Jade', 'Kai', 'Luna', 'Max', 'Nora', 'Omar', 'Pia',
];

const GRADIENTS: [string, string][] = [
  ['#FF9A8B', '#FF6B4A'],
  ['#A18CD1', '#8B6FD6'],
  ['#84FAB0', '#1FA2A6'],
  ['#F6D365', '#E5893A'],
  ['#89F7FE', '#5A6FE0'],
  ['#FBC2EB', '#E08AB4'],
  ['#D4FC79', '#5BAE6A'],
  ['#FDA085', '#D9534F'],
];

const DETAILS: Record<CategoryId, string[]> = {
  walking: ['Lake loop at sunset', 'Neighbourhood wanders, no destination', 'Long podcast walks', 'Beach boardwalk mornings'],
  running: ['~10:00 /mi, chatty pace', '~8:30 /mi, training for a half', '~9:15 /mi, 5Ks for fun', '~7:45 /mi, marathon block'],
  reading: ['The Ministry of Time', 'Piranesi (again)', 'Project Hail Mary', 'Intermezzo', 'Demon Copperhead', 'James'],
  cafe: ['Anywhere with a good cortado', 'Hunting the best almond croissant', 'Pour-over nerd', 'Matcha everything'],
  badminton: ['Doubles, love a long rally', 'Singles, working on my smash', 'Casual hits, any format', 'Club doubles twice a week'],
  hiking: ['Summit views only', 'Waterfall trails', 'Easy 5-milers with a picnic', 'Training for a thru-hike'],
  tennis: ['NTRP 3.0, rallies welcome', 'Pickleball convert', 'NTRP 4.0, match play', 'Learning my backhand'],
  climbing: ['V2–V3 bouldering', 'V5 projecting', 'Top rope 5.10', 'Learning to lead'],
  yoga: ['Vinyasa flow', 'Yin & restorative', 'Hot yoga devotee', 'Power yoga'],
  boardgames: ['Wingspan', 'Catan purist', 'Codenames champion', 'Terraforming Mars'],
  photo: ['35mm film', 'Street photography', 'Golden-hour portraits', 'Phone photography'],
  cooking: ['Homemade dumplings', 'Sourdough everything', 'Thai curries', 'Fresh pasta'],
};

const ANSWERS: Record<string, string[]> = {
  [PROMPTS[0]]: ['Long run, longer brunch, a nap I don’t apologise for.', 'Farmers’ market, new café, a book in the park.', 'Courts at 9, tacos at 12, reading till sunset.'],
  [PROMPTS[1]]: ['The loop by the reservoir. Fight me.', 'The café with the window seats and terrible Wi-Fi.', 'The rec centre courts at 7am, no waiting.'],
  [PROMPTS[2]]: ['Splits on the last mile.', 'Who finishes the book first.', 'Board games. Sorry in advance.'],
  [PROMPTS[3]]: ['You show up when you say you will.', 'You’re down for the same plan every week.', 'You want a buddy, not a coach.'],
  [PROMPTS[4]]: ['Sunrise walk + coffee after.', 'Saturday doubles then dumplings.', 'Silent reading at a café, then swapping notes.'],
  [PROMPTS[5]]: ['Finding the city’s best croissant.', 'My new running shoes.', 'Learning to film-develop at home.'],
};

const LEVELS: Level[] = ['starting', 'casual', 'regular', 'competitive'];
const SLOTS: Slot[] = ['wkdayAM', 'wkdayPM', 'wkendAM', 'wkendPM'];
const INTENTS: Intent[] = ['friends', 'friends', 'both', 'both', 'dating'];

function makeProfile(i: number): Profile {
  const cats = pickSome(CATEGORIES.map((c) => c.id), 2, 4);
  const activities: Partial<Record<CategoryId, Activity>> = {};
  for (const c of cats) {
    activities[c] = {
      level: pick(LEVELS),
      detail: pick(DETAILS[c]),
      slots: pickSome(SLOTS, 1, 3),
    };
  }
  const prompts = pickSome(PROMPTS, 2, 2).map((q) => ({ q, a: pick(ANSWERS[q]) }));
  return {
    id: `p${i}`,
    name: NAMES[i % NAMES.length],
    age: 21 + Math.floor(rand() * 15),
    city: 'Los Angeles',
    distanceMi: Math.round((0.3 + rand() * 7) * 10) / 10,
    verified: rand() > 0.3,
    intent: pick(INTENTS),
    prompts,
    activities,
    gradient: pick(GRADIENTS),
    reliability: 80 + Math.floor(rand() * 21),
  };
}

export const PROFILES: Profile[] = Array.from({ length: 72 }, (_, i) => makeProfile(i));

export const PROFILE_BY_ID = Object.fromEntries(PROFILES.map((p) => [p.id, p])) as Record<string, Profile>;

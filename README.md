# Recurr

Swipe to find your **recurring** people: a Saturday running partner, a Tuesday badminton partner, a Sunday café-hopping crew. You swipe within a niche category, and every match turns into a plan that can repeat weekly.

Market research and product spec: [`docs/RESEARCH.md`](docs/RESEARCH.md)
Do people want it, and how to start: [`docs/DEMAND-AND-LAUNCH.md`](docs/DEMAND-AND-LAUNCH.md)

## Run it

```bash
npm install
npx expo start
```

Then press **i** (iOS simulator), **a** (Android emulator) or **w** (web), or scan the QR code with **Expo Go** on your phone.

## What’s in the MVP

| Screen | File |
|---|---|
| Sign up / log in: Apple, Google, phone code, email code, email + password | `src/app/(auth)/`, `src/lib/auth.ts` |
| Onboarding (name, intent, categories, level, availability, prompts) | `src/app/onboarding.tsx` |
| Discover: one swipe deck per category | `src/app/(tabs)/index.tsx`, `src/components/SwipeCard.tsx` |
| It’s a match → plan your first meetup | `src/app/match.tsx`, `src/components/PlanEditor.tsx` |
| Matches + upcoming plans | `src/app/(tabs)/matches.tsx` |
| Chat with icebreakers, plan card, share plan, report/block | `src/app/chat/[id].tsx` |
| Profile + stats (matches, plans, meetups, streaks), sign out, delete account | `src/app/(tabs)/profile.tsx` |

- **Data:** 72 demo profiles generated in `src/data/profiles.ts`. Categories, levels, time slots and prompts are in `src/data/categories.ts`.
- **State:** Zustand store saved to the device with AsyncStorage (`src/store/useStore.ts`).
- **Matching logic:** availability overlap, intent compatibility, plan suggestions (`src/lib/matching.ts`).
- **Routing:** `Stack.Protected` guards in `src/app/_layout.tsx`. Signed out → sign-in screens. Signed in without a profile → onboarding. Otherwise → the app.
- **Demo sign-in:** accounts are stored on the device only. Phone and email codes are shown on screen instead of being sent. Passwords are stored as a salted SHA-256 hash. Apple/Google buttons sign in a demo user. Each account keeps its own profile, swipes and matches across sign-out.
- **Demo behaviour:** whether someone "likes you back" is decided by a fixed rule, not a real person. Replies and plan acceptances are canned so you can try the whole flow alone. Swap in a backend to make it real.

## Stack

Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router · Reanimated 4 + Gesture Handler 3 (swipe) · Zustand

## Next up

1. Backend (Supabase): replace the demo calls in `src/lib/auth.ts` and the store with real auth, profiles, real-time chat and likes. Real Apple/Google sign-in.
2. Photo upload + ID/photo verification.
3. Location-based distance.
4. Push reminders before plans, plus a "did you meet?" check-in to drive streaks and reliability.
5. Squads: group matching for 3–4 people (friend apps work better as groups).
6. Real app icon and splash screen (still the Expo defaults).

Useful commands: `npm run typecheck` · `npx expo lint` · `npx expo-doctor`

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { CATEGORY_BY_ID, type CategoryId } from '@/data/categories';
import { PROFILE_BY_ID } from '@/data/profiles';
import type { Match, Message, Plan, Profile } from '@/data/types';
import { demoReply, likesBack, planTitle } from '@/lib/matching';

type SwipeDir = 'like' | 'pass';

type State = {
  hydrated: boolean;
  me: Profile | null;
  /** key: `${category}:${profileId}` */
  swipes: Record<string, SwipeDir>;
  matches: Match[];
  blocked: string[];
  lastPass: { category: CategoryId; profileId: string } | null;
  activeCategory: CategoryId | null;

  saveProfile: (me: Profile) => void;
  setActiveCategory: (c: CategoryId) => void;
  swipe: (category: CategoryId, profileId: string, dir: SwipeDir, comment?: string) => Match | null;
  undoPass: () => void;
  sendMessage: (matchId: string, text: string) => void;
  setPlan: (matchId: string, plan: Plan) => void;
  completeMeetup: (matchId: string) => void;
  report: (matchId: string) => void;
  block: (profileId: string) => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const msg = (from: Message['from'], text: string): Message => ({ id: uid(), from, text, at: Date.now() });

export const swipeKey = (category: CategoryId, profileId: string) => `${category}:${profileId}`;

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const updateMatch = (matchId: string, fn: (m: Match) => Match) =>
        set((s) => ({ matches: s.matches.map((m) => (m.id === matchId ? fn(m) : m)) }));

      /** Demo only: the other person replies after a short delay. */
      const scheduleReply = (matchId: string, text: string, delay = 1400) => {
        setTimeout(() => {
          const m = get().matches.find((x) => x.id === matchId);
          if (!m || get().blocked.includes(m.profileId)) return;
          updateMatch(matchId, (x) => ({ ...x, messages: [...x.messages, msg('them', text)] }));
        }, delay);
      };

      return {
        hydrated: false,
        me: null,
        swipes: {},
        matches: [],
        blocked: [],
        lastPass: null,
        activeCategory: null,

        saveProfile: (me) =>
          set((s) => {
            const cats = Object.keys(me.activities) as CategoryId[];
            const active = s.activeCategory && cats.includes(s.activeCategory) ? s.activeCategory : cats[0];
            return { me, activeCategory: active ?? null };
          }),

        setActiveCategory: (c) => set({ activeCategory: c }),

        swipe: (category, profileId, dir, comment) => {
          const key = swipeKey(category, profileId);
          set((s) => ({
            swipes: { ...s.swipes, [key]: dir },
            lastPass: dir === 'pass' ? { category, profileId } : null,
          }));
          if (dir === 'pass') return null;
          if (!likesBack(profileId, category, !!comment)) return null;

          const them = PROFILE_BY_ID[profileId];
          const cat = CATEGORY_BY_ID[category];
          const messages: Message[] = [
            msg('system', `You matched for ${cat.emoji} ${cat.label}. Propose a plan to make it happen.`),
          ];
          if (comment) messages.push(msg('me', comment));
          const match: Match = {
            id: uid(),
            profileId,
            category,
            createdAt: Date.now(),
            messages,
            streak: 0,
          };
          set((s) => ({ matches: [match, ...s.matches] }));
          if (comment && them) scheduleReply(match.id, `Ha, love that you noticed! ${cat.icebreakers[0]}`, 1800);
          return match;
        },

        undoPass: () => {
          const lp = get().lastPass;
          if (!lp) return;
          set((s) => {
            const swipes = { ...s.swipes };
            delete swipes[swipeKey(lp.category, lp.profileId)];
            return { swipes, lastPass: null, activeCategory: lp.category };
          });
        },

        sendMessage: (matchId, text) => {
          const t = text.trim();
          if (!t) return;
          updateMatch(matchId, (m) => ({ ...m, messages: [...m.messages, msg('me', t)] }));
          scheduleReply(matchId, demoReply(matchId + t));
        },

        setPlan: (matchId, plan) => {
          const m = get().matches.find((x) => x.id === matchId);
          if (!m) return;
          updateMatch(matchId, (x) => ({
            ...x,
            plan,
            messages: [...x.messages, msg('system', `📅 Plan proposed: ${planTitle(x.category, plan)} at ${plan.spot}`)],
          }));
          // Demo: the other person accepts.
          setTimeout(() => {
            const cur = get().matches.find((x) => x.id === matchId);
            if (!cur?.plan || get().blocked.includes(cur.profileId)) return;
            updateMatch(matchId, (x) => ({
              ...x,
              plan: x.plan ? { ...x.plan, status: 'confirmed' } : x.plan,
              messages: [
                ...x.messages,
                msg('them', plan.weekly ? 'Locked in! Same time every week works for me 🙌' : 'Works for me, see you there!'),
                msg('system', '✅ Plan confirmed'),
              ],
            }));
          }, 1600);
        },

        completeMeetup: (matchId) =>
          updateMatch(matchId, (m) => ({
            ...m,
            streak: m.streak + 1,
            messages: [...m.messages, msg('system', `🔥 Meetup #${m.streak + 1} done. Keep the streak going!`)],
          })),

        report: (matchId) =>
          updateMatch(matchId, (m) => ({
            ...m,
            messages: [...m.messages, msg('system', '🛡️ Report sent. Thanks for helping keep Recurr safe.')],
          })),

        block: (profileId) =>
          set((s) => ({
            blocked: [...s.blocked, profileId],
            matches: s.matches.filter((m) => m.profileId !== profileId),
          })),

        reset: () =>
          set({ me: null, swipes: {}, matches: [], blocked: [], lastPass: null, activeCategory: null }),
      };
    },
    {
      name: 'recurr-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...rest }) => rest,
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    },
  ),
);

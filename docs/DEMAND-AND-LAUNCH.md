# Do people actually want Recurr? And how to start

_Compiled 3 Dec 2026. Builds on [`RESEARCH.md`](RESEARCH.md). Sources at the bottom._

## Short answer

**People clearly want what Recurr offers: friends through regular activities. Nobody has yet shown they want another app for it.** Demand for meeting people through running, books and sports is strong and growing. But dozens of small apps launched in 2025–26 to meet it, and most have few users. The concept doesn't need proving. What needs proving is whether **Recurr can get enough people into one place to make matches happen, and whether those matches keep meeting.** Test that cheaply before building a backend.

---

## 1. Evidence that people want it

| Signal | Number | Source / caveat |
|---|---|---|
| Gen Z run-club members who joined to meet people | **~72%** | LADbible Group / LADNation survey, 2024. Sample size not published |
| Americans who'd rather meet a partner at a book club than on an app | **44%** (Gen Z 47%) | Talker Research for ThriftBooks, 2025, n=2,000. Sponsored by a bookseller |
| Book-club members who met a romantic interest there | **23%** | Same survey |
| Adults with "activity friends" (sports, hobbies, groups) | **51%** | National survey cited in press. Covers hobbies broadly |
| Gen Z burned out by dating apps | **>75%** | Forbes, 2024 |
| US spending on a dozen local friendship apps | **~$16M**, ~4.3M downloads | Appfigures via TechCrunch (Nov 2026). Article mixes 2025 and 2026 figures |
| Timeleft (weekly dinners with strangers) | 3–4M users, ~€18M ARR, ~half are repeat regulars | See RESEARCH.md |

**Takeaway:** the need is real, people already pay for local friendship apps, and the formats that retain users are the **recurring** ones (Timeleft's weekly dinner, run clubs). That supports Recurr's core idea.

## 2. Evidence to be careful about

1. **The space is crowded with small look-alikes.** A single App Store search turns up *Run with me*, *Movemates*, *Running Mate*, *Runn ("Tinder for runners")*, *Strider*, *MeetMeFit*, *PairFit*, *Workoutbuddi*, *MoveSocial*, *Actively* and more. Most launched in 2025–26 and have few reviews. Copying them won't get noticed.
2. **The big risk is too few people, not the idea.** A swipe deck for "Badminton · weekend mornings · intermediate · near me" is empty unless a city has a lot of users. Recurr splits its users across categories, levels and time slots, so it needs more people per city than a generic friend app.
3. **Matches that never meet.** Pie's 1:1 matching failed because "no one would reach out." Founders on Product Hunt describe networking-app users as "flaky… very little interest in follow-through." Bumble BFF users report being stood up.
4. **Friendships take repeated meetings.** Research puts a casual friendship at roughly **40–60 hours** together. One meetup doesn't get there, and repeated ones do. This is Recurr's strongest argument, and the thing to measure.
5. **No data on what people would pay** for this exact model. Treat pricing as unknown.

## 3. Where Recurr is different

Most competitors cover **one activity** (running) or **one-off events** (Timeleft, Pie, 222). Recurr's angle:

- **Several activities, one profile:** your Saturday run, Tuesday badminton and monthly book swap in one place.
- **Built around repeat meetings:** every match proposes a plan that can repeat weekly, with streaks and a reliability score.

Pitch it as *"find your weekly people"*, not *"Tinder for X"*.

---

## 4. How to start: a 6-week plan

The rule: **prove people meet more than once before spending on a backend.**

### Week 0–1: Narrow it down
- **One place:** your own campus, or one neighbourhood. Not a whole city.
- **Two or three activities** with existing groups to recruit from: e.g. running, badminton, café/study hopping. Leave the rest of the 12 categories hidden for now.
- **One question to answer:** *will pairs matched for an activity meet 3+ times in 4 weeks?*

### Week 1–2: Talk to people, using the demo app
- The app is now fully clickable: sign-up → interests → swipe → match → plan → chat.
- Sit with **10–15 target users** and have them go through it. Ask: Would you use this? Which activity? When are you free? Who would you *not* want to meet? What would stop you from showing up?
- Write down exact quotes. Kill or change anything nobody cares about.

### Week 2–5: Run it by hand
- A one-page signup form (Google Form/Tally): name, activities, level, free slots, contact.
- **Match people yourself** every Sunday night and introduce pairs by text or WhatsApp with a concrete plan ("Sat 8am, 5K loop at the park, you're both ~9:30/mi").
- Recruit through **run clubs, the badminton club, book clubs and student orgs.** Organizers already have the people. Offer them a free tool to pair their members.
- Track it in a spreadsheet.

### Week 6: Decide with numbers
| Metric | Target to keep going |
|---|---|
| Sign-ups from your launch place | 150+ |
| Matches that lead to a first meetup | > 40% |
| Show-up rate for agreed plans | > 70% |
| **Pairs who meet 3+ times in 4 weeks (north star)** | **> 25% of first meetups** |
| People who invite a friend unasked | Any is a strong signal |

**Hit them:** build the real backend (Supabase), ship to TestFlight / Google Play internal testing, and launch in the same place.
**Miss them:** the interview notes and spreadsheet will show whether the problem is too few people (recruit harder, fewer activities), low follow-through (try **squads of 3–4**, which Pie found works better than 1:1), or the activity choice.

### Costs to know about
- Apple Developer Program: **$99/year**. Google Play: **$25 one-time**.
- Supabase and Expo/EAS both have free tiers that cover a pilot.
- SMS codes cost money per message. Start with email + Apple/Google sign-in, and add phone later if fake accounts become a problem.

---

## 5. What's built vs. what's next

**Built (demo mode, runs on one device):** sign-up/log-in with Apple, Google, phone code, email code or email + password → interests onboarding (intent, up to 5 activities, level, schedule, prompts) → swipe decks per activity → match → plan → chat → profile, sign out, delete account. Matches and replies come from 72 demo profiles.

**Next, once week 6 says go:**
1. Supabase: real accounts (replace `src/lib/auth.ts` calls with Supabase Auth), profiles, likes and realtime chat.
2. Real Apple/Google sign-in (`expo-apple-authentication`, Google via Supabase OAuth).
3. Location and distance, photo upload and verification.
4. Push reminders before plans, plus a "did you meet?" check-in that drives streaks and reliability.
5. Squads (3–4 people).

---

## Sources
- TechCrunch — The best apps to make new friends right now (Nov 2026; Appfigures figures): https://techcrunch.com/2026/11/22/as-people-look-for-ways-to-make-new-friends-here-are-the-apps-promising-to-help/
- Yahoo Lifestyle — Hobby-based dating explained (Talker Research/ThriftBooks, LADbible, Forbes figures): https://www.yahoo.com/lifestyle/articles/hobby-based-dating-explained-why-193152675.html
- AOL — The rise of hobby-based dating: https://www.aol.com/articles/rise-hobby-based-dating-why-160600991.html
- Boston 25 News — 8 ways people are making friends without social media in 2026: https://www.boston25news.com/news/8-ways-people-are/JXGZBIY3NI7OBGITBYVOLN6O3U/
- Competitor listings: Run with me https://apps.apple.com/us/app/id6762994283 · Movemates https://apps.apple.com/us/app/movemates-move-together/id6748308903 · Running Mate https://apps.apple.com/us/app/running-mate-safe-social-runs/id1660291882 · Runn https://apps.apple.com/us/app/runn-tinder-for-runners/id6741205714 · Strider https://apps.apple.com/app/id6739614459 · PairFit https://apps.apple.com/gb/app/pairfit/id6443977760 · MoveSocial https://apps.apple.com/app/id6751083907
- Product Hunt — Why friend/networking apps don't take off: https://www.producthunt.com/discussions/what-s-the-reason-why-making-friends-or-networking-apps-don-t-take-off-or-become-popular
- a16z — How to benchmark your social app: https://a16z.com/2023/03/03/how-to-benchmark-your-social-app/
- Pie, Timeleft, Bumble BFF, loneliness data: see [`RESEARCH.md`](RESEARCH.md)

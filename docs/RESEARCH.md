# Recurr — Market research & product spec

_Compiled 1 Dec 2026. Sources at the bottom._

## One-line pitch

**Recurr is a swipe app for finding your *recurring* people: the Saturday running partner, the Tuesday badminton doubles partner, the Sunday café-hopping crew, the monthly book buddy.** You swipe within a niche category, and every match turns into a concrete plan that can repeat weekly.

The name is the product: most friend apps stop at "you matched." Recurr is built around the ritual afterwards.

---

## 1. What the market is telling us

### Demand is real
- **Swipe fatigue is mainstream.** Surveys from Forbes Health, Savanta and DatingNews all show most Gen Z users feel burned out or frustrated by the big dating apps. The complaints: no genuine connection, choice paralysis, false matches.
- **Shared interests are the missing piece.** In one survey, ~45% of Gen Z named finding someone who shares their interests as a main dating challenge. Most say in-person experiences matter more than digital ones.
- **Activity-based meeting is booming.** Strava reported run-club membership up 59% globally (2024 Year in Sport). Book-club event listings are rising too. The press is full of "run clubs are the new dating apps" stories: NYC's Lunge Run Club, Cooldown in 10 US cities, Chicago Run Collective.
- **The incumbents are chasing it.** Tinder × Runna ran "Solemates" singles runs. Bumble partnered with Strava on an event series. Fortune (Sept 2026) reports dating apps betting on IRL events as paying users drop.
- **Loneliness is the macro tailwind.** Gallup: ~20% of US adults feel lonely "a lot of the day." Among US men aged 15–34 it's 25%, uniquely high among wealthy countries. Meta-Gallup: 27% of 19–29-year-olds worldwide feel very or fairly lonely.

### Competitor landscape

| Player | Model | What works | Gap Recurr can fill |
|---|---|---|---|
| **Tinder / Hinge / Bumble Date** | 1:1 swipe/like, romance | Huge liquidity. Hinge prompts: likes with a comment are **2× as likely to lead to a date** | Interests are a profile footnote, not the organizing principle |
| **Bumble BFF** (relaunched Sept 2025 on Geneva) | Friend swiping + groups, chat rooms, calendar | Brand, groups, safety stack | Generic "make friends." No per-activity decks, levels or pace. Users report being stood up |
| **Timeleft** (3–4M users, 250+ cities, ~€18M ARR) | No swiping. Weekly dinner with 5 strangers, matched by personality quiz | Treats the offline flow as the product. Weekly ritual. ~half of users are repeat regulars | New strangers every week, so friendships don't compound. Pay per event. Mostly dinner/drinks |
| **Pie** (~300k users, $24M raised) | Started as 1:1 friend matching, pivoted to group events | Founder's lesson: *"lots of matching… but no one would reach out."* Friendship works better **not one-on-one** | Event directory feel. Weak on specific niche hobbies |
| **Playo / RacketPal / Let's Match / ConnectPlayers / Smatch** | Sports-partner finders with skill-level filters, court booking | Level matching (RacketPal matches same-or-higher level) | Utilitarian lists, not fun. Sports only (no books, cafés, walks). No romance option |
| **Meetup** | Groups & events | Scale, long-standing groups | Top complaints: paywalls, ads, buggy app, empty events |

### The five lessons that shape Recurr
1. **Matches die without a plan.** Pie's 1:1 matching failed because nobody made the first move. → *Every match opens with a proposed plan* (activity + time slot + public spot), built from both people's overlapping availability.
2. **Rituals beat one-offs.** Timeleft's retention comes from a weekly habit. → *Plans can be set to repeat* ("every Sat 8am"), and the app tracks a streak for each partnership.
3. **Specific beats generic.** Hinge's comment-likes double date rates. Sports apps win on skill level. → *Category decks with category-specific details* (pace for running, level for badminton, current read for books, favourite café) and *like-a-prompt with a comment*.
4. **Groups lower the stakes.** → *Squads* (2–4 people) on the roadmap. The MVP lets one plan invite more people.
5. **Safety is table stakes, and no-shows kill trust.** ID/photo verification, Share My Date, block/report and message review are now expected (Tinder, Bumble, Hinge all ship them). → Verified badge, *Share plan* with a friend, block/report on every chat, public-place-only suggestions, and a *show-up reliability* score.

Also: **don't paywall conversation.** It's Meetup's most hated move. Monetize boosts, extra categories and premium filters instead.

---

## 2. MVP scope (what's being built now)

**Platform:** Expo SDK 58 + React Native + TypeScript + Expo Router, for iOS, Android and web preview.
**Data:** local mock profiles and on-device persistence for the MVP. Backend (Supabase/Firebase) is the next milestone.

### Onboarding
1. Welcome → name, age, city.
2. **Intent:** Friends · Dating · Open to both (the deck filters by mutual intent).
3. **Pick your categories** (up to 5): Walking, Running, Book reading, Café hopping, Badminton, Hiking, Tennis & pickleball, Climbing, Yoga, Board games, Photography walks, Cooking.
4. For each category: **level** (Just starting / Casual / Regular / Competitive) and **availability** (weekday mornings/evenings, weekend mornings/afternoons).
5. Two **prompts** ("My ideal Sunday…", "Best café in town is…").

### Discover (swipe)
- Category chips at the top. Each category has its own deck.
- Card: avatar, name, age, distance, verified badge, intent tag, level, category detail (pace, current read…), **availability overlap** ("You're both free Sat mornings"), prompts.
- Swipe right = Recurr, left = pass. Buttons for both. Tap a prompt to like it **with a comment**.
- Undo last pass.

### Match → Plan
- "It's a match!" sheet shows the overlap and a **suggested plan**: activity + first shared slot + a public spot type for that category (park loop, bookshop café, sports centre…).
- Options: Send plan · Make it weekly · Just chat.

### Matches & chat
- Matches grouped by category, with upcoming plans pinned on top.
- Chat with **category icebreakers**, a **plan card** (accept / suggest another time), **Share plan** (native share sheet to a friend), **Report / Block**.

### Profile
- Edit categories, levels, availability, intent, prompts.
- Reliability score (plans kept / plans made) and a streak for each partnership.

### Out of scope for MVP → roadmap
Real accounts & backend · real-time chat · photo upload & verification (via a vendor like Persona or Veriff) · location/distance · push reminders before plans · Squads (group matching) · venue partnerships (courts, cafés) · paid boosts.

---

## 3. Success metrics to watch
- **Match → plan rate** (the Pie failure mode). Target >30% of matches with a plan proposed within 48h.
- **Plan show-up rate** (reliability).
- **Week-4 recurring pairs:** partnerships with 3+ completed plans. This is the north-star metric.
- Category liquidity: active users per category per city.

---

## Sources
- Fortune — Dating apps bet on IRL events as Gen Z swipe fatigue grows (Sept 2026): https://fortune.com/2026/09/20/dating-apps-tinder-bumble-breeze-irl-events-gen-z-swipe-fatigue/
- AOL/Business Insider — 8 ways people make friends in 2026 (Strava +59% run clubs): https://www.aol.com/articles/8-ways-people-making-friends-183017571.html
- Running Magazine — Bumble × Strava, Tinder × Runna: https://runningmagazine.ca/?p=118147
- TechCrunch — Bumble BFF relaunch on Geneva: https://techcrunch.com/2025/09/18/bumble-bffs-revamped-app-is-here-focusing-on-friend-groups-and-community-building
- Timeleft on the App Store: https://apps.apple.com/app/id6466442949
- Timeleft growth (€18M ARR, offline flow as product): https://timfrin.substack.com/p/inside-timelefts-journey-to-connecting
- CBC — Timeleft regulars: https://www.cbc.ca/1.7391333
- Business Insider — Pie pivot from 1:1 matching: https://businessinsider.in/tech/news/bonobos-cofounder-andy-dunn-has-a-new-irl-social-startup-read-the-31-page-pitch-deck-it-used-to-raise-11-5-million-/slidelist/113880593.cms
- TechCrunch — Pie, friendship works better not one-on-one: https://techcrunch.com/2024/11/19/irl-social-app-pie-is-coming-to-sf-to-make-you-less-lonely
- Hinge — Convo Starters (comments 2× more likely to lead to a date): https://hinge.co/newsroom/convo-starters
- AOL — Why Gen Z is leaving dating apps: https://www.aol.com/articles/why-gen-z-leaving-dating-170550511.html
- DatingNews — Gen Z dating app fatigue survey: https://www.datingnews.com/industry-trends/why-gen-z-is-ditching-dating-apps/
- Gallup — Loneliness in America: https://news.gallup.com/poll/651881/loneliness-america-rising-particularly-young-people.aspx
- Gallup — Young US men among loneliest in the West: https://news.gallup.com/poll/690788/younger-men-among-loneliest-west.aspx
- Meta-Gallup global loneliness: https://www.aol.com/nearly-1-4-adults-across-013646156.html
- TechCrunch — Bumble ID verification & Share Date: https://techcrunch.com/2025/03/17/bumble-heightens-safety-measures-with-new-id-verification-feature/
- DatingNews — ID verification became an expectation in 2025: https://www.datingnews.com/industry-trends/proactive-trust-how-dating-apps-shifted-from-policing-harm-to-preventing-it-in-2025/amp/
- RacketPal (level matching): https://www.producthunt.com/products/racketpal
- Playo: https://apps.apple.com/us/app/playo-sports-community-app/id1018786950
- Meetup review analysis: https://kimola.com/reports/explore-what-users-really-think-about-meetup-app-app-store-us-157228
- Daily Dot — Bumble BFF no-shows: https://dailydot.com/bumble-bff-date-gets-stood-up

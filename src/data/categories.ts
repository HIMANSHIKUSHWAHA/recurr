export type CategoryId =
  | 'walking'
  | 'running'
  | 'reading'
  | 'cafe'
  | 'badminton'
  | 'hiking'
  | 'tennis'
  | 'climbing'
  | 'yoga'
  | 'boardgames'
  | 'photo'
  | 'cooking';

export type Level = 'starting' | 'casual' | 'regular' | 'competitive';
export type Slot = 'wkdayAM' | 'wkdayPM' | 'wkendAM' | 'wkendPM';
export type Intent = 'friends' | 'dating' | 'both';

export type Category = {
  id: CategoryId;
  label: string;
  emoji: string;
  color: string;
  /** What the category-specific detail field means, e.g. "Pace" for running. */
  detailLabel: string;
  detailPlaceholder: string;
  /** Public places to suggest for a first plan. */
  spots: string[];
  icebreakers: string[];
  /** Verb used in plan titles: "Run", "Read", "Play"... */
  verb: string;
};

export const CATEGORIES: Category[] = [
  {
    id: 'walking',
    label: 'Walking',
    emoji: '🚶',
    color: '#5BAE6A',
    detailLabel: 'Favourite route',
    detailPlaceholder: 'e.g. Lake loop, sunset strolls',
    spots: ['Park main entrance', 'Waterfront promenade', 'Botanical garden gate'],
    icebreakers: ['What’s your go-to walking route?', 'Podcast walks or chatty walks?', 'Sunrise or sunset walks?'],
    verb: 'Walk',
  },
  {
    id: 'running',
    label: 'Running',
    emoji: '🏃',
    color: '#FF6B4A',
    detailLabel: 'Pace',
    detailPlaceholder: 'e.g. ~9:30 /mi, training for a 10K',
    spots: ['Track at the community college', 'Park loop trailhead', 'Riverside path start'],
    icebreakers: ['Training for anything right now?', 'What’s your comfortable chatting pace?', 'Favourite post-run snack?'],
    verb: 'Run',
  },
  {
    id: 'reading',
    label: 'Book reading',
    emoji: '📚',
    color: '#8B6FD6',
    detailLabel: 'Currently reading',
    detailPlaceholder: 'e.g. Tomorrow, and Tomorrow, and Tomorrow',
    spots: ['Bookshop café', 'Central library reading room', 'Quiet café with big tables'],
    icebreakers: ['What are you reading right now?', 'Last book you couldn’t put down?', 'Silent reading date or book chat?'],
    verb: 'Read',
  },
  {
    id: 'cafe',
    label: 'Café hopping',
    emoji: '☕',
    color: '#B9804B',
    detailLabel: 'Favourite café',
    detailPlaceholder: 'e.g. Anything with a good pour-over',
    spots: ['A café neither of you has tried', 'Local roastery', 'Farmers’ market coffee stand'],
    icebreakers: ['Your coffee order says a lot. What is it?', 'Best café you’ve found this year?', 'Pastry or no pastry?'],
    verb: 'Café hop',
  },
  {
    id: 'badminton',
    label: 'Badminton',
    emoji: '🏸',
    color: '#1FA2A6',
    detailLabel: 'Game style',
    detailPlaceholder: 'e.g. Doubles, love a long rally',
    spots: ['Community sports centre courts', 'YMCA badminton courts', 'University rec centre'],
    icebreakers: ['Singles or doubles?', 'How long have you been playing?', 'Do you have a home court?'],
    verb: 'Play badminton',
  },
  {
    id: 'hiking',
    label: 'Hiking',
    emoji: '🥾',
    color: '#3E8E7E',
    detailLabel: 'Favourite trail',
    detailPlaceholder: 'e.g. Anything with a summit view',
    spots: ['Trailhead parking lot', 'Visitor centre', 'Popular trail entrance'],
    icebreakers: ['Best view you’ve hiked to?', 'Short and steep or long and easy?', 'Bucket-list trail?'],
    verb: 'Hike',
  },
  {
    id: 'tennis',
    label: 'Tennis & pickleball',
    emoji: '🎾',
    color: '#C7B800',
    detailLabel: 'Rating / style',
    detailPlaceholder: 'e.g. NTRP 3.5, pickleball curious',
    spots: ['Public courts at the park', 'Rec centre courts', 'Pickleball courts downtown'],
    icebreakers: ['Tennis, pickleball, or both?', 'Rally or match play?', 'Got a favourite court?'],
    verb: 'Play',
  },
  {
    id: 'climbing',
    label: 'Climbing',
    emoji: '🧗',
    color: '#D9534F',
    detailLabel: 'Grade',
    detailPlaceholder: 'e.g. V3 bouldering, learning to lead',
    spots: ['Bouldering gym', 'Climbing gym front desk', 'Outdoor crag parking'],
    icebreakers: ['Bouldering or ropes?', 'What’s your project right now?', 'Need a belay partner?'],
    verb: 'Climb',
  },
  {
    id: 'yoga',
    label: 'Yoga',
    emoji: '🧘',
    color: '#E08AB4',
    detailLabel: 'Style',
    detailPlaceholder: 'e.g. Vinyasa, slow flow',
    spots: ['Studio drop-in class', 'Yoga in the park', 'Community centre class'],
    icebreakers: ['Favourite style of yoga?', 'Morning or evening practice?', 'Any studio you love?'],
    verb: 'Do yoga',
  },
  {
    id: 'boardgames',
    label: 'Board games',
    emoji: '🎲',
    color: '#5A6FE0',
    detailLabel: 'Favourite game',
    detailPlaceholder: 'e.g. Wingspan, Codenames',
    spots: ['Board game café', 'Brewery game night', 'Library games evening'],
    icebreakers: ['Strategy or party games?', 'Game you always win?', 'Which game do you want to learn?'],
    verb: 'Play games',
  },
  {
    id: 'photo',
    label: 'Photography walks',
    emoji: '📷',
    color: '#4A4A5E',
    detailLabel: 'Gear / style',
    detailPlaceholder: 'e.g. Film, street photography',
    spots: ['Old town square', 'Pier at golden hour', 'Mural district'],
    icebreakers: ['Film or digital?', 'Best spot for golden hour?', 'What do you love shooting?'],
    verb: 'Shoot photos',
  },
  {
    id: 'cooking',
    label: 'Cooking',
    emoji: '🍳',
    color: '#E5893A',
    detailLabel: 'Signature dish',
    detailPlaceholder: 'e.g. Homemade dumplings',
    spots: ['Community cooking class', 'Farmers’ market', 'Food hall'],
    icebreakers: ['What’s your signature dish?', 'Cuisine you want to learn?', 'Farmers’ market haul goals?'],
    verb: 'Cook',
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  Category
>;

export const LEVELS: { id: Level; label: string }[] = [
  { id: 'starting', label: 'Just starting' },
  { id: 'casual', label: 'Casual' },
  { id: 'regular', label: 'Regular' },
  { id: 'competitive', label: 'Competitive' },
];

export const LEVEL_LABEL = Object.fromEntries(LEVELS.map((l) => [l.id, l.label])) as Record<Level, string>;

export const SLOTS: { id: Slot; label: string; short: string; day: string; time: string }[] = [
  { id: 'wkdayAM', label: 'Weekday mornings', short: 'Weekday AM', day: 'Tue', time: '7:00 AM' },
  { id: 'wkdayPM', label: 'Weekday evenings', short: 'Weekday PM', day: 'Thu', time: '6:30 PM' },
  { id: 'wkendAM', label: 'Weekend mornings', short: 'Weekend AM', day: 'Sat', time: '9:00 AM' },
  { id: 'wkendPM', label: 'Weekend afternoons', short: 'Weekend PM', day: 'Sun', time: '3:00 PM' },
];

export const SLOT_BY_ID = Object.fromEntries(SLOTS.map((s) => [s.id, s])) as Record<
  Slot,
  (typeof SLOTS)[number]
>;

export const INTENTS: { id: Intent; label: string; blurb: string; emoji: string }[] = [
  { id: 'friends', label: 'Friends', blurb: 'Activity buddies, nothing more', emoji: '🤝' },
  { id: 'dating', label: 'Dating', blurb: 'Meet someone over a shared hobby', emoji: '💛' },
  { id: 'both', label: 'Open to both', blurb: 'See where it goes', emoji: '✨' },
];

export const INTENT_LABEL = Object.fromEntries(INTENTS.map((i) => [i.id, i.label])) as Record<Intent, string>;

export const PROMPTS = [
  'My ideal Sunday looks like…',
  'Best spot in town for my hobby is…',
  'I’m weirdly competitive about…',
  'You should Recurr with me if…',
  'A plan I’d say yes to instantly…',
  'Currently obsessed with…',
];

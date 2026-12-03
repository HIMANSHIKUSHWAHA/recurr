import '@/global.css';

import { Platform } from 'react-native';

/** Recurr brand palette (light theme for the MVP). */
export const Colors = {
  background: '#FFF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#F6EEE8',
  border: '#EADFD6',
  ink: '#1E1B2E',
  inkSoft: '#5E5A6E',
  inkMuted: '#9A95A8',
  primary: '#FF6B4A',
  primarySoft: '#FFE3DA',
  teal: '#1FA2A6',
  tealSoft: '#D9F2F2',
  like: '#22B07D',
  pass: '#E5484D',
  gold: '#F5B53F',
  white: '#FFFFFF',
} as const;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', rounded: 'ui-rounded' },
  web: { sans: 'var(--font-display)', rounded: 'var(--font-rounded)' },
  default: { sans: 'normal', rounded: 'normal' },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const MaxContentWidth = 520;

export const Shadow = Platform.select({
  web: { boxShadow: '0 8px 24px rgba(30,27,46,0.10)' },
  default: {
    shadowColor: '#1E1B2E',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
}) as object;

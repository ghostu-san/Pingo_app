import { themeColors, radius, spacing, motion } from '@/theme/tokens';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#111111',
    background: '#F5F5F7',
    backgroundElement: '#E5E5EA',
    backgroundSelected: '#D1D1D6',
    textSecondary: '#636366',
  },
  dark: {
    text: themeColors.textPrimary,
    background: themeColors.bg,
    backgroundElement: themeColors.surface,
    backgroundSelected: themeColors.surfaceElevated,
    textSecondary: themeColors.textSecondary,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Roboto',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'system-ui, -apple-system, sans-serif',
    serif: 'serif',
    rounded: 'system-ui, sans-serif',
    mono: 'monospace',
  },
});

export const Spacing = {
  ...spacing,
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = radius;
export const Motion = motion;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 60;
export const MaxContentWidth = 800;

/**
 * Centralized Motion Springs System
 * Physical personalities tailored for playful cartoon UI
 */

export const springConfigs = {
  // Ultra fast response, low overshoot (buttons, toggles, reactions)
  snappy: {
    damping: 18,
    stiffness: 300,
    mass: 0.8,
  },
  // Soft, continuous, low acceleration (cards, background sheets)
  soft: {
    damping: 24,
    stiffness: 160,
    mass: 1,
  },
  // Cartoonish bounce with noticeable overshoot (stickers, unread badges, FAB pop)
  playful: {
    damping: 12,
    stiffness: 240,
    mass: 0.9,
  },
  // Heavy, weighted dampening (bottom modal sheets, large panels)
  heavy: {
    damping: 28,
    stiffness: 200,
    mass: 1.2,
  },
  // Cartoon button spring with slight rubber-band flex
  cartoon: {
    damping: 10,
    stiffness: 280,
    mass: 0.7,
  },
} as const;

export type SpringPersonality = keyof typeof springConfigs;

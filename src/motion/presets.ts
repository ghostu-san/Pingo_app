import {
  withSequence,
  withTiming,
  withSpring,
  withRepeat,
} from 'react-native-reanimated';
import { springConfigs } from './springs';

/**
 * Shake error animation for invalid input or threshold limits (Step 30)
 */
export function shakePreset(value: { value: number }) {
  'worklet';
  value.value = withSequence(
    withTiming(-6, { duration: 40 }),
    withTiming(6, { duration: 40 }),
    withTiming(-4, { duration: 40 }),
    withTiming(4, { duration: 40 }),
    withTiming(0, { duration: 40 })
  );
}

/**
 * Unread badge pop animation: 0 -> 1.15 -> 1 with rotation (-4deg -> 3deg -> 0deg) (Step 14)
 */
export function unreadPopPreset(scale: { value: number }, rotation: { value: number }) {
  'worklet';
  scale.value = withSequence(
    withSpring(1.18, springConfigs.playful),
    withSpring(1, springConfigs.snappy)
  );
  rotation.value = withSequence(
    withTiming(-4, { duration: 60 }),
    withTiming(3, { duration: 60 }),
    withTiming(0, { duration: 60 })
  );
}

/**
 * Reaction pop preset: 0.4 -> 1.25 -> 1 (Step 21)
 */
export function reactionPopPreset(scale: { value: number }, rotation: { value: number }) {
  'worklet';
  scale.value = withSequence(
    withTiming(0.4, { duration: 0 }),
    withSpring(1.25, springConfigs.playful),
    withSpring(1, springConfigs.snappy)
  );
  rotation.value = withSequence(
    withTiming(-8, { duration: 80 }),
    withTiming(5, { duration: 80 }),
    withTiming(0, { duration: 80 })
  );
}

/**
 * Sticker bounce preset: scale 0.5 -> 1.15 -> 1, rotation -5deg -> 4deg -> 0deg (Step 22)
 */
export function stickerBouncePreset(scale: { value: number }, rotation: { value: number }) {
  'worklet';
  scale.value = withSequence(
    withTiming(0.5, { duration: 0 }),
    withSpring(1.15, springConfigs.cartoon),
    withSpring(1, springConfigs.snappy)
  );
  rotation.value = withSequence(
    withTiming(-5, { duration: 90 }),
    withTiming(4, { duration: 90 }),
    withTiming(0, { duration: 90 })
  );
}

/**
 * Subtle floating idle animation for empty state illustrations (Step 31)
 */
export function floatingIdlePreset(translateY: { value: number }) {
  'worklet';
  translateY.value = withRepeat(
    withSequence(
      withTiming(-5, { duration: 1800 }),
      withTiming(0, { duration: 1800 })
    ),
    -1,
    true
  );
}

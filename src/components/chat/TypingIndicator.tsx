import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { springConfigs } from '@/motion/springs';

interface FloatingDotProps {
  delay: number;
}

const FloatingDot: React.FC<FloatingDotProps> = ({ delay }) => {
  const translateY = useSharedValue(0);
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 340, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 340, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      )
    );

    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.25, { duration: 340, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.85, { duration: 340, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      )
    );

    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.0, { duration: 340, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.4, { duration: 340, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      )
    );
  }, [delay, opacity, scale, translateY]);

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return <Animated.View style={[styles.dot, dotAnimatedStyle]} />;
};

export const TypingIndicator: React.FC<{ name?: string }> = () => {
  const containerTranslateY = useSharedValue(0);
  const bubbleScale = useSharedValue(0.7);
  const bubbleOpacity = useSharedValue(0);

  useEffect(() => {
    // Whole bubble entrance
    bubbleScale.value = withSpring(1, springConfigs.playful);
    bubbleOpacity.value = withTiming(1, { duration: 180 });

    // Gentle continuous floating hover animation for the whole bubble
    containerTranslateY.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, [bubbleOpacity, bubbleScale, containerTranslateY]);

  const bubbleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: bubbleOpacity.value,
    transform: [
      { translateY: containerTranslateY.value },
      { scale: bubbleScale.value },
    ],
  }));

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.bubble, bubbleAnimatedStyle]}>
        <FloatingDot delay={0} />
        <FloatingDot delay={140} />
        <FloatingDot delay={280} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.standard,
    marginVertical: spacing.compact,
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themeColors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.bubble,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    gap: 7,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: themeColors.accent.sunYellow,
  },
});

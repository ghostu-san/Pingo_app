import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { themeColors, radius } from '@/theme/tokens';
import { springConfigs } from '@/motion/springs';

interface BadgeProps {
  count?: number;
  label?: string;
  color?: string;
  textColor?: string;
  size?: 'small' | 'medium';
}

export const Badge: React.FC<BadgeProps> = ({
  count,
  label,
  color = themeColors.accent.sunYellow,
  textColor = '#111111',
  size = 'medium',
}) => {
  const scale = useSharedValue(0.7);
  const rotation = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withSpring(1.2, springConfigs.playful),
      withSpring(1, springConfigs.snappy)
    );
    rotation.value = withSequence(
      withTiming(-4, { duration: 60 }),
      withTiming(3, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );
  }, [count, label]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
  }));

  if (count === 0 && !label) return null;

  const displayContent = label || (count && count > 99 ? '99+' : count);
  const isSmall = size === 'small';

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          backgroundColor: color,
          height: isSmall ? 18 : 22,
          minWidth: isSmall ? 18 : 22,
          paddingHorizontal: isSmall ? 4 : 7,
          borderRadius: radius.full,
        },
        animatedStyle,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            fontSize: isSmall ? 10 : 12,
          },
        ]}
      >
        {displayContent}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '800',
    textAlign: 'center',
  },
});

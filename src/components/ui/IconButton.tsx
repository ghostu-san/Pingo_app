import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { themeColors, radius } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from '@/motion/AnimatedPressable';

interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  size?: number;
  color?: string;
  backgroundColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  size = 22,
  color = themeColors.textPrimary,
  backgroundColor = themeColors.surfaceElevated,
  onPress,
  style,
}) => {
  return (
    <AnimatedPressable
      onPress={onPress}
      scaleTo={0.88}
      overshootTo={1.08}
      rotateDeg={-2}
      style={[
        styles.button,
        {
          width: size + 20,
          height: size + 20,
          borderRadius: radius.full,
          backgroundColor,
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={size} color={color} />
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

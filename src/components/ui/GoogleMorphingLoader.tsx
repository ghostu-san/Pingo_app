import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { themeColors, spacing } from '@/theme/tokens';
import { springConfigs } from '@/motion/springs';

const SHAPES = [
  // 1: Circle (Yellow)
  { borderRadius: 32, width: 64, height: 64, rotate: 0, color: '#FFD84D' },
  // 2: Squircle (Blue)
  { borderRadius: 14, width: 56, height: 56, rotate: 90, color: '#4D96FF' },
  // 3: Horizontal Pill (Red)
  { borderRadius: 24, width: 72, height: 44, rotate: 180, color: '#FF5757' },
  // 4: Vertical Capsule (Green)
  { borderRadius: 24, width: 44, height: 72, rotate: 270, color: '#6BCB77' },
  // 5: Diamond Squircle (Purple)
  { borderRadius: 8, width: 60, height: 60, rotate: 360, color: '#AB47BC' },
];

export interface GoogleMorphingLoaderProps {
  label?: string;
  size?: number;
}

export const GoogleMorphingLoader: React.FC<GoogleMorphingLoaderProps> = ({
  label = 'Loading...',
}) => {
  const [shapeIndex, setShapeIndex] = useState(0);

  const borderRadius = useSharedValue(SHAPES[0].borderRadius);
  const width = useSharedValue(SHAPES[0].width);
  const height = useSharedValue(SHAPES[0].height);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  // Pulse aura animation
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.35);

  useEffect(() => {
    // Pulse ring continuously expanding
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.45, { duration: 900, easing: Easing.out(Easing.quad) }),
        withTiming(1.0, { duration: 900, easing: Easing.in(Easing.quad) })
      ),
      -1,
      true
    );

    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.1, { duration: 900 }),
        withTiming(0.4, { duration: 900 })
      ),
      -1,
      true
    );

    // Morph shape every 1 second (1000ms)
    const interval = setInterval(() => {
      setShapeIndex((prev) => (prev + 1) % SHAPES.length);
    }, 1000);

    return () => clearInterval(interval);
  }, [pulseOpacity, pulseScale]);

  useEffect(() => {
    const target = SHAPES[shapeIndex];

    borderRadius.value = withSpring(target.borderRadius, springConfigs.playful);
    width.value = withSpring(target.width, springConfigs.playful);
    height.value = withSpring(target.height, springConfigs.playful);
    rotation.value = withSpring(target.rotate, springConfigs.cartoon);

    // Pop scale effect on morph change
    scale.value = withSequence(
      withTiming(1.15, { duration: 140, easing: Easing.out(Easing.quad) }),
      withSpring(1.0, springConfigs.playful)
    );
  }, [shapeIndex, borderRadius, height, rotation, scale, width]);

  const currentColor = SHAPES[shapeIndex].color;

  const shapeAnimatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
    borderRadius: borderRadius.value,
    backgroundColor: currentColor,
    transform: [
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
    borderColor: currentColor,
  }));

  return (
    <View style={styles.loaderWrapper}>
      <View style={styles.centerContainer}>
        <Animated.View style={[styles.pulseRing, pulseAnimatedStyle]} />
        <Animated.View style={[styles.shape, shapeAnimatedStyle]} />
      </View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
};

export const GoogleLoadingScreen: React.FC<{ label?: string }> = ({ label = 'Loading chats...' }) => {
  return (
    <View style={styles.fullScreenContainer}>
      <GoogleMorphingLoader label={label} />
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: themeColors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
  },
  shape: {
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  label: {
    marginTop: spacing.standard,
    color: themeColors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});

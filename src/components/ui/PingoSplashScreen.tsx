import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { themeColors } from '@/theme/tokens';
import { springConfigs } from '@/motion/springs';

const { width } = Dimensions.get('window');

interface PingoSplashScreenProps {
  onFinish: () => void;
}

const LETTERS = ['p', 'i', 'n', 'g', 'o'];

export const PingoSplashScreen: React.FC<PingoSplashScreenProps> = ({ onFinish }) => {
  // Shared values for Logo animations
  const logoScale = useSharedValue(0);
  const logoRotate = useSharedValue(-15);
  const logoTranslateY = useSharedValue(40);
  
  // Wave ripple animations
  const ring1Scale = useSharedValue(0.5);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(0.5);
  const ring2Opacity = useSharedValue(0);

  // Letter animations
  const letterSharedValues = LETTERS.map(() => ({
    scale: useSharedValue(0),
    translateY: useSharedValue(20),
    rotate: useSharedValue(-20),
  }));

  // Tagline & Container Exit
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(15);
  const containerOpacity = useSharedValue(1);
  const containerScale = useSharedValue(1);

  useEffect(() => {
    // 1. Logo Elastic Pop Up with Squash & Stretch
    logoScale.value = withSequence(
      withDelay(100, withSpring(1.25, { damping: 10, stiffness: 220 })),
      withSpring(0.92, springConfigs.cartoon),
      withSpring(1.0, springConfigs.playful)
    );
    logoTranslateY.value = withDelay(100, withSpring(0, springConfigs.playful));
    logoRotate.value = withDelay(
      100,
      withSequence(
        withTiming(10, { duration: 150 }),
        withTiming(-5, { duration: 120 }),
        withTiming(0, { duration: 100 })
      )
    );

    // 2. Continuous Radar Ping Waves expanding out
    ring1Scale.value = withDelay(
      250,
      withSequence(
        withTiming(1.8, { duration: 800, easing: Easing.out(Easing.quad) }),
        withTiming(2.4, { duration: 600, easing: Easing.out(Easing.quad) })
      )
    );
    ring1Opacity.value = withDelay(
      250,
      withSequence(
        withTiming(0.6, { duration: 300 }),
        withTiming(0, { duration: 1100 })
      )
    );

    ring2Scale.value = withDelay(
      450,
      withSequence(
        withTiming(2.2, { duration: 900, easing: Easing.out(Easing.quad) })
      )
    );
    ring2Opacity.value = withDelay(
      450,
      withSequence(
        withTiming(0.4, { duration: 300 }),
        withTiming(0, { duration: 1000 })
      )
    );

    // 3. Staggered Cartoon Letter Drop-ins
    LETTERS.forEach((_, index) => {
      const delay = 400 + index * 80;
      letterSharedValues[index].scale.value = withDelay(
        delay,
        withSequence(
          withSpring(1.4, { damping: 8, stiffness: 260 }),
          withSpring(1.0, springConfigs.playful)
        )
      );
      letterSharedValues[index].translateY.value = withDelay(
        delay,
        withSpring(0, springConfigs.playful)
      );
      letterSharedValues[index].rotate.value = withDelay(
        delay,
        withSequence(
          withTiming(12, { duration: 100 }),
          withTiming(-6, { duration: 80 }),
          withTiming(0, { duration: 80 })
        )
      );
    });

    // 4. Tagline Fade & Slide Up
    taglineOpacity.value = withDelay(950, withTiming(1, { duration: 300 }));
    taglineTranslateY.value = withDelay(950, withSpring(0, springConfigs.soft));

    // 5. Grand Exit Animation into App
    const exitDelay = 2300;
    containerOpacity.value = withDelay(
      exitDelay,
      withTiming(0, { duration: 350 }, (finished) => {
        if (finished) {
          runOnJS(onFinish)();
        }
      })
    );
    containerScale.value = withDelay(
      exitDelay,
      withTiming(1.08, { duration: 350, easing: Easing.out(Easing.cubic) })
    );
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: logoTranslateY.value },
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` },
    ],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    opacity: ring1Opacity.value,
    transform: [{ scale: ring1Scale.value }],
  }));

  const ring2Style = useAnimatedStyle(() => ({
    opacity: ring2Opacity.value,
    transform: [{ scale: ring2Scale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [{ scale: containerScale.value }],
  }));

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      <View style={styles.centerContent}>
        {/* Animated Radar Pulse Waves */}
        <Animated.View style={[styles.radarRing, ring1Style]} />
        <Animated.View style={[styles.radarRing, ring2Style]} />

        {/* Bouncy Logo */}
        <Animated.View style={[styles.logoWrapper, logoStyle]}>
          <Image
            source={require('@/../assets/images/pingo_logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Staggered P I N G O Typography */}
        <View style={styles.lettersRow}>
          {LETTERS.map((letter, index) => {
            const letterStyle = useAnimatedStyle(() => ({
              opacity: letterSharedValues[index].scale.value > 0 ? 1 : 0,
              transform: [
                { scale: letterSharedValues[index].scale.value },
                { translateY: letterSharedValues[index].translateY.value },
                { rotate: `${letterSharedValues[index].rotate.value}deg` },
              ],
            }));

            return (
              <Animated.Text key={index} style={[styles.letterText, letterStyle]}>
                {letter}
              </Animated.Text>
            );
          })}
        </View>

        {/* Tagline Pill */}
        <Animated.View style={[styles.taglineBox, taglineStyle]}>
          <View style={styles.yellowDot} />
          <Text style={styles.taglineText}>Instant & Playful</Text>
        </Animated.View>
      </View>

      {/* "by Scanicx" Branding Footer */}
      <Animated.View style={[styles.scanicxFooter, taglineStyle]}>
        <Text style={styles.byText}>by </Text>
        <Text style={styles.scanicxText}>Scanicx</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0D0D0E',
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: themeColors.accent.sunYellow,
    backgroundColor: 'rgba(255, 216, 77, 0.08)',
  },
  logoWrapper: {
    width: 120,
    height: 120,
    borderRadius: 30,
    shadowColor: themeColors.accent.sunYellow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
    marginBottom: 24,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  lettersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  letterText: {
    fontSize: 42,
    fontWeight: '900',
    color: themeColors.textPrimary,
    letterSpacing: -1,
  },
  taglineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    gap: 8,
  },
  yellowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: themeColors.accent.sunYellow,
  },
  taglineText: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  scanicxFooter: {
    position: 'absolute',
    bottom: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  byText: {
    color: themeColors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  scanicxText: {
    color: themeColors.accent.sunYellow,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});


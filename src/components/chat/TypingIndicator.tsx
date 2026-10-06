import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { springConfigs } from '@/motion/springs';

const SAMPLE_TEXT = 'typing a message...';

export const TypingIndicator = ({ name }: { name?: string }) => {
  const [displayedText, setDisplayedText] = useState('');
  const caretOpacity = useSharedValue(1);
  const caretTranslateX = useSharedValue(0);

  // Smooth blinking caret animation (MS Word style soft fade)
  useEffect(() => {
    caretOpacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 450, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 450, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, []);

  // MS Word style smooth character typing & continuous sliding caret
  useEffect(() => {
    let charIndex = 0;
    const interval = setInterval(() => {
      charIndex = (charIndex + 1) % (SAMPLE_TEXT.length + 1);
      setDisplayedText(SAMPLE_TEXT.slice(0, charIndex));

      // Smooth caret slide (120ms quad out interpolation like MS Word)
      caretTranslateX.value = withSpring(
        charIndex * 7.5,
        springConfigs.snappy
      );
    }, 140);

    return () => clearInterval(interval);
  }, []);

  const animatedCaretStyle = useAnimatedStyle(() => ({
    opacity: caretOpacity.value,
    transform: [{ translateX: caretTranslateX.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <View style={styles.textTrack}>
          <Text style={styles.typedText}>{displayedText}</Text>
          {/* MS Word Smooth Caret Bar */}
          <Animated.View style={[styles.wordCaretBar, animatedCaretStyle]} />
        </View>
      </View>
      <Text style={styles.nameLabel}>{name ? `${name} is typing` : 'typing'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.standard,
    marginVertical: spacing.tight,
    gap: spacing.compact,
  },
  bubble: {
    backgroundColor: themeColors.surfaceElevated,
    paddingHorizontal: spacing.compact,
    paddingVertical: 8,
    borderRadius: radius.bubble,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    justifyContent: 'center',
    minWidth: 130,
    height: 36,
  },
  textTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  typedText: {
    color: themeColors.textPrimary,
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  wordCaretBar: {
    position: 'absolute',
    left: 0,
    width: 2.5,
    height: 16,
    borderRadius: 1.5,
    backgroundColor: themeColors.accent.sunYellow,
  },
  nameLabel: {
    color: themeColors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontStyle: 'italic',
  },
});

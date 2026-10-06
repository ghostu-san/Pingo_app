import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, LayoutChangeEvent, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useReducedMotion } from '@/motion/useReducedMotion';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface TabConfig {
  name: string;
  label: string;
  iconActive: keyof typeof Ionicons.glyphMap;
  iconInactive: keyof typeof Ionicons.glyphMap;
}

const TABS: TabConfig[] = [
  { name: 'index', label: 'Chats', iconActive: 'chatbubbles', iconInactive: 'chatbubbles-outline' },
  { name: 'calls', label: 'Calls', iconActive: 'call', iconInactive: 'call-outline' },
  { name: 'people', label: 'People', iconActive: 'people', iconInactive: 'people-outline' },
  { name: 'settings', label: 'Settings', iconActive: 'settings', iconInactive: 'settings-outline' },
];

const BUBBLE_WIDTH = 52;
const BUBBLE_HEIGHT = 32;

// Custom tuned spring physics for dock bubble movement
const DOCK_SPRING = {
  damping: 18,
  stiffness: 280,
  mass: 0.8,
};

const DOCK_ICON_SPRING = {
  damping: 14,
  stiffness: 300,
  mass: 0.7,
};

const TabButton = ({
  tab,
  isFocused,
  onPress,
  onLayout,
}: {
  tab: TabConfig;
  isFocused: boolean;
  onPress: () => void;
  onLayout: (e: LayoutChangeEvent) => void;
}) => {
  const reduceMotion = useReducedMotion();

  // Shared values for icon & label
  const iconScale = useSharedValue(isFocused ? 1.0 : 1.0);
  const iconTranslateY = useSharedValue(0);
  const labelOpacity = useSharedValue(isFocused ? 1.0 : 0.6);
  const labelScale = useSharedValue(isFocused ? 1.0 : 0.95);
  const labelTranslateY = useSharedValue(isFocused ? 0 : 2);

  useEffect(() => {
    if (isFocused) {
      if (reduceMotion) {
        iconScale.value = 1.0;
        iconTranslateY.value = 0;
        labelOpacity.value = 1.0;
        labelScale.value = 1.0;
        labelTranslateY.value = 0;
      } else {
        // Icon pop: 0.85 -> 1.12 -> 1.0, translateY: 2 -> -2 -> 0
        iconScale.value = withSequence(
          withSpring(0.85, DOCK_ICON_SPRING),
          withSpring(1.12, DOCK_ICON_SPRING),
          withSpring(1.0, DOCK_ICON_SPRING)
        );
        iconTranslateY.value = withSequence(
          withTiming(2, { duration: 60 }),
          withTiming(-2, { duration: 100 }),
          withTiming(0, { duration: 80 })
        );

        // Label pop
        labelOpacity.value = withTiming(1.0, { duration: 180 });
        labelScale.value = withSpring(1.0, DOCK_ICON_SPRING);
        labelTranslateY.value = withTiming(0, { duration: 160 });
      }
    } else {
      iconScale.value = withSpring(1.0, DOCK_ICON_SPRING);
      iconTranslateY.value = withTiming(0, { duration: 120 });
      labelOpacity.value = withTiming(0.6, { duration: 150 });
      labelScale.value = withTiming(0.95, { duration: 150 });
      labelTranslateY.value = withTiming(2, { duration: 150 });
    }
  }, [isFocused, reduceMotion]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: iconScale.value },
      { translateY: iconTranslateY.value },
    ],
  }));

  const animatedLabelStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
    transform: [
      { scale: labelScale.value },
      { translateY: labelTranslateY.value },
    ],
  }));

  const handlePressIn = () => {
    if (!reduceMotion) {
      iconScale.value = withSpring(0.88, DOCK_ICON_SPRING);
    }
  };

  const handlePressOut = () => {
    if (!reduceMotion) {
      iconScale.value = withSpring(isFocused ? 1.0 : 1.0, DOCK_ICON_SPRING);
    }
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLayout={onLayout}
      style={styles.tabItem}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={`${tab.label}${isFocused ? ', selected' : ''}`}
    >
      <Animated.View style={[styles.iconBox, animatedIconStyle]}>
        <Ionicons
          name={isFocused ? tab.iconActive : tab.iconInactive}
          size={22}
          color={isFocused ? themeColors.accent.sunYellow : themeColors.textMuted}
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.tabLabel,
          {
            color: isFocused ? themeColors.textPrimary : themeColors.textMuted,
            fontWeight: isFocused ? '700' : '500',
          },
          animatedLabelStyle,
        ]}
      >
        {tab.label}
      </Animated.Text>
    </Pressable>
  );
};

export const CustomTabBar: React.FC<any> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [tabLayouts, setTabLayouts] = useState<number[]>([]);

  // Active yellow blob position & squash/stretch values
  const bubbleX = useSharedValue(0);
  const bubbleScaleX = useSharedValue(1);
  const bubbleScaleY = useSharedValue(1);
  const dockScale = useSharedValue(1);

  const activeIndex = state.index;

  // Handle measurement & fluid blob travel on active index change
  useEffect(() => {
    if (tabLayouts.length === TABS.length && tabLayouts[activeIndex] !== undefined) {
      const targetX = tabLayouts[activeIndex];
      const prevX = bubbleX.value;

      if (prevX === 0) {
        // Initial mount position
        bubbleX.value = targetX;
      } else if (prevX !== targetX) {
        const distance = Math.abs(targetX - prevX);

        if (reduceMotion) {
          bubbleX.value = withTiming(targetX, { duration: 180 });
        } else {
          // 1. Physically move yellow bubble to target tab center
          bubbleX.value = withSpring(targetX, DOCK_SPRING);

          // 2. Squash and stretch fluid "blob" effect based on distance
          const stretchFactor = Math.min(1.22, 1 + distance / 320);
          const squashFactor = Math.max(0.86, 1 - distance / 500);

          bubbleScaleX.value = withSequence(
            withTiming(stretchFactor, { duration: 110 }),
            withSpring(1, DOCK_SPRING)
          );
          bubbleScaleY.value = withSequence(
            withTiming(squashFactor, { duration: 110 }),
            withSpring(1, DOCK_SPRING)
          );

          // 3. Subtle dock container breathing feedback
          dockScale.value = withSequence(
            withTiming(0.996, { duration: 80 }),
            withSpring(1, DOCK_SPRING)
          );

          // 4. Soft haptic feedback
          if (Platform.OS !== 'web') {
            Haptics.selectionAsync().catch(() => {});
          }
        }
      }
    }
  }, [activeIndex, tabLayouts, reduceMotion]);

  const animatedBubbleStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: bubbleX.value },
      { scaleX: bubbleScaleX.value },
      { scaleY: bubbleScaleY.value },
    ],
  }));

  const animatedDockContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dockScale.value }],
  }));

  const handleItemLayout = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    const centerX = x + width / 2 - BUBBLE_WIDTH / 2;

    setTabLayouts((prev) => {
      const next = [...prev];
      next[index] = centerX;
      return next;
    });
  };

  const bottomInsetPadding = Math.max(insets.bottom, 10);

  return (
    <View style={[styles.container, { paddingBottom: bottomInsetPadding }]}>
      <Animated.View style={[styles.bar, animatedDockContainerStyle]}>
        {/* Physical Yellow Travelling Active Bubble */}
        {tabLayouts.length === TABS.length && (
          <Animated.View style={[styles.activeBubble, animatedBubbleStyle]} />
        )}

        {TABS.map((tab, idx) => {
          const isFocused = state.index === idx;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: state.routes[idx]?.key || tab.name,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(tab.name);
            }
          };

          return (
            <TabButton
              key={tab.name}
              tab={tab}
              isFocused={isFocused}
              onPress={onPress}
              onLayout={handleItemLayout(idx)}
            />
          );
        })}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: themeColors.bg,
    paddingBottom: spacing.tight,
    paddingTop: 4,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    borderRadius: radius.card,
    paddingVertical: spacing.tight,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    position: 'relative',
    height: 60,
  },
  activeBubble: {
    position: 'absolute',
    top: spacing.tight,
    left: 0,
    width: BUBBLE_WIDTH,
    height: BUBBLE_HEIGHT,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 216, 77, 0.2)',
    borderWidth: 1.5,
    borderColor: themeColors.accent.sunYellow,
    zIndex: 1,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
    zIndex: 2,
  },
  iconBox: {
    width: BUBBLE_WIDTH,
    height: BUBBLE_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
  },
});

import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { CustomTabBar } from '@/components/navigation/CustomTabBar';
import { themeColors } from '@/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_NAMES = ['index', 'calls', 'settings'];

function TabBarProxy({ props, onProps }: { props: any; onProps: (p: any) => void }) {
  React.useEffect(() => {
    onProps(props);
  }, [props, onProps]);
  return null;
}

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const [tabProps, setTabProps] = React.useState<any>(null);

  const getActiveIndex = () => {
    if (pathname.includes('calls')) return 1;
    if (pathname.includes('settings')) return 2;
    return 0;
  };

  const activeIndex = getActiveIndex();
  const activeIndexShared = useSharedValue(activeIndex);

  React.useEffect(() => {
    activeIndexShared.value = activeIndex;
  }, [activeIndex, activeIndexShared]);

  const translateX = useSharedValue(0);

  const navigateToTab = (index: number) => {
    if (index >= 0 && index < TAB_NAMES.length && index !== activeIndexShared.value) {
      router.navigate(TAB_NAMES[index] as any);
    }
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .failOffsetY([-15, 15])
    .onUpdate((event) => {
      'worklet';
      const currentIdx = activeIndexShared.value;
      if ((currentIdx === 0 && event.translationX > 0) || (currentIdx === 2 && event.translationX < 0)) {
        translateX.value = event.translationX * 0.25;
      } else {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      'worklet';
      const currentIdx = activeIndexShared.value;
      const threshold = SCREEN_WIDTH * 0.22;
      const velocity = event.velocityX;

      if ((event.translationX < -threshold || velocity < -400) && currentIdx < 2) {
        // Navigate immediately — new tab renders at once
        runOnJS(navigateToTab)(currentIdx + 1);
        // Snap back instantly so the new screen appears in place
        translateX.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) });
      } else if ((event.translationX > threshold || velocity > 400) && currentIdx > 0) {
        runOnJS(navigateToTab)(currentIdx - 1);
        translateX.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) });
      } else {
        // Cancelled — rubber-band back
        translateX.value = withSpring(0, { damping: 20, stiffness: 300, mass: 0.8 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    flex: 1,
    transform: [{ translateX: translateX.value }],
  }));

  const handleTabProps = React.useCallback((props: any) => {
    setTabProps(props);
  }, []);

  return (
    <Animated.View style={styles.container}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.screenContent, animatedStyle]}>
          <Tabs
            tabBar={(props) => <TabBarProxy props={props} onProps={handleTabProps} />}
            screenOptions={{
              headerShown: false,
              animation: 'none',
            }}
          >
            <Tabs.Screen name="index" options={{ title: 'Chats' }} />
            <Tabs.Screen name="calls" options={{ title: 'Calls' }} />
            <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
            {/* Explicitly hide any stale discovered routes */}
            <Tabs.Screen name="people" options={{ href: null }} />
          </Tabs>
        </Animated.View>
      </GestureDetector>

      {tabProps && <CustomTabBar {...tabProps} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.bg,
  },
  screenContent: {
    flex: 1,
  },
});

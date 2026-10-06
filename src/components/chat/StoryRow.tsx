import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Story, User } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { themeColors, spacing, motion } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface StoryRowProps {
  stories: Story[];
  currentUser: User;
  onAddStory: () => void;
}

const StoryItem = ({
  user,
  hasStory,
  isSeen,
  onPress,
  isAdd = false,
}: {
  user?: User;
  hasStory?: boolean;
  isSeen?: boolean;
  onPress: () => void;
  isAdd?: boolean;
}) => {
  const scale = useSharedValue(1);
  const ringPulse = useSharedValue(1);

  useEffect(() => {
    if (hasStory && !isSeen) {
      ringPulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 1200 }),
          withTiming(1, { duration: 1200 })
        ),
        -1,
        true
      );
    }
  }, [hasStory, isSeen]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * ringPulse.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(0.92, motion.spring.snappy))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring.playful))}
      style={styles.storyContainer}
    >
      <Animated.View style={[styles.avatarWrapper, animStyle]}>
        {isAdd ? (
          <View style={styles.addCard}>
            <Ionicons name="add" size={26} color={themeColors.bg} />
          </View>
        ) : (
          <Avatar
            uri={user?.avatar}
            name={user?.name}
            size={62}
            hasStory={hasStory}
            isStorySeen={isSeen}
            accentColor={user?.accentColor}
          />
        )}
      </Animated.View>
      <Text style={styles.storyName} numberOfLines={1}>
        {isAdd ? 'Your Story' : user?.name.split(' ')[0]}
      </Text>
    </Pressable>
  );
};

export const StoryRow: React.FC<StoryRowProps> = ({
  stories,
  currentUser,
  onAddStory,
}) => {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <StoryItem isAdd onPress={onAddStory} />
        {stories.map((story) => (
          <StoryItem
            key={story.id}
            user={story.user}
            hasStory={true}
            isSeen={story.isSeen}
            onPress={() => router.push(`/story/${story.id}` as const)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.tight,
  },
  scrollContent: {
    paddingHorizontal: spacing.standard,
    gap: spacing.standard,
  },
  storyContainer: {
    alignItems: 'center',
    width: 68,
  },
  avatarWrapper: {
    marginBottom: spacing.micro,
  },
  addCard: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: themeColors.accent.sunYellow,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: themeColors.bg,
  },
  storyName: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});

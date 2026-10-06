import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { useChatStore } from '@/store/chat-store';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

export default function StoryViewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { stories, markStorySeen } = useChatStore();

  const story = stories.find((s) => s.id === id) || stories[0];
  const progress = useSharedValue(0);

  useEffect(() => {
    if (story) {
      markStorySeen(story.id);
      progress.value = withTiming(
        1,
        { duration: (story.duration || 5) * 1000, easing: Easing.linear },
        (finished) => {
          if (finished) {
            runOnJS(handleClose)();
          }
        }
      );
    }
  }, [id]);

  const handleClose = () => {
    router.back();
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  if (!story) return null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Media Background */}
      <Image source={{ uri: story.mediaUrl }} style={styles.mediaImage} />
      <View style={styles.darkOverlay} />

      {/* Top Header */}
      <View style={styles.topHeader}>
        {/* Progress Bar */}
        <View style={styles.progressBarTrack}>
          <Animated.View style={[styles.progressBarFill, progressStyle]} />
        </View>

        <View style={styles.userRow}>
          <View style={styles.userInfo}>
            <Avatar
              uri={story.user.avatar}
              name={story.user.name}
              size={40}
              accentColor={story.user.accentColor}
            />
            <View>
              <Text style={styles.userName}>{story.user.name}</Text>
              <Text style={styles.timestamp}>{story.timestamp}</Text>
            </View>
          </View>

          <IconButton
            icon="close"
            size={22}
            backgroundColor="rgba(0,0,0,0.5)"
            color="#FFFFFF"
            onPress={handleClose}
          />
        </View>
      </View>

      {/* Caption if available */}
      {story.caption && (
        <View style={styles.captionContainer}>
          <Text style={styles.captionText}>{story.caption}</Text>
        </View>
      )}

      {/* Bottom Reply Bar */}
      <View style={styles.bottomBar}>
        <TextInput
          style={styles.replyInput}
          placeholder={`Reply to ${story.user.name.split(' ')[0]}...`}
          placeholderTextColor="rgba(255,255,255,0.6)"
        />
        <Pressable onPress={handleClose} style={styles.heartBtn}>
          <Text style={styles.emojiText}>🔥</Text>
        </Pressable>
        <Pressable onPress={handleClose} style={styles.heartBtn}>
          <Text style={styles.emojiText}>❤️</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  mediaImage: {
    ...StyleSheet.absoluteFill,
    resizeMode: 'cover',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  topHeader: {
    paddingHorizontal: spacing.standard,
    paddingTop: spacing.compact,
  },
  progressBarTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.compact,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: themeColors.accent.sunYellow,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.compact,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  timestamp: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  captionContainer: {
    position: 'absolute',
    bottom: 90,
    left: spacing.standard,
    right: spacing.standard,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: spacing.compact,
    borderRadius: radius.card,
  },
  captionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 30,
    left: spacing.standard,
    right: spacing.standard,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
  },
  replyInput: {
    flex: 1,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.standard,
    color: '#FFFFFF',
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heartBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiText: {
    fontSize: 22,
  },
});

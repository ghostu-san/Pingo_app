import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  withSpring,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Chat } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { themeColors, radius, spacing, motion } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/store/auth-store';
import { getChatDisplayName, getChatAvatar, getOtherParticipant } from '@/lib/chatUtils';


import { springConfigs } from '@/motion/springs';

interface ChatItemProps {
  chat: Chat;
  index: number;
  onPress: () => void;
  animationKey?: number;
}

export const ChatItem: React.FC<ChatItemProps> = ({ chat, index, onPress, animationKey = 0 }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-280);
  const rotate = useSharedValue(index % 2 === 0 ? -6 : 6);
  const scaleX = useSharedValue(0.92);
  const scaleY = useSharedValue(1.14);
  const scale = useSharedValue(1);
  const impactGlow = useSharedValue(0);
  const badgePop = useSharedValue(0);

  useEffect(() => {
    // Reset values for initial drop or animation re-trigger
    opacity.value = 0;
    translateY.value = -180 - Math.min(index, 5) * 30;
    rotate.value = index % 2 === 0 ? -7 : 7;
    scaleX.value = 0.92;
    scaleY.value = 1.14;
    impactGlow.value = 0;
    badgePop.value = 0;

    const staggerDelay = Math.min(index, 10) * 45;

    // Fade in as card drops into frame
    opacity.value = withDelay(
      staggerDelay,
      withTiming(1, { duration: 150, easing: Easing.out(Easing.quad) })
    );

    // Dynamic falling spring — snappy but with overshoot
    translateY.value = withDelay(
      staggerDelay,
      withSpring(0, {
        damping: 13,
        stiffness: 260,
        mass: 0.75,
      })
    );

    // Straighten rotation on arrival
    rotate.value = withDelay(
      staggerDelay,
      withSpring(0, {
        damping: 13,
        stiffness: 230,
      })
    );

    // Squash on impact & bounce back
    scaleX.value = withDelay(
      staggerDelay + 110,
      withSequence(
        withTiming(1.05, { duration: 65 }),
        withSpring(1.0, springConfigs.snappy)
      )
    );

    scaleY.value = withDelay(
      staggerDelay + 110,
      withSequence(
        withTiming(0.91, { duration: 65 }),
        withSpring(1.0, springConfigs.snappy)
      )
    );

    // Impact flash ring highlight
    impactGlow.value = withDelay(
      staggerDelay + 100,
      withSequence(
        withTiming(1, { duration: 120 }),
        withTiming(0, { duration: 450 })
      )
    );

    // Pop badge on landing
    badgePop.value = withDelay(
      staggerDelay + 170,
      withSpring(1, springConfigs.playful)
    );
  }, [index, animationKey]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
      { scale: scale.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: impactGlow.value,
    borderColor: themeColors.accent.sunYellow,
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgePop.value,
    transform: [{ scale: badgePop.value }],
  }));

  const { session } = useAuth();
  const currentUserId = session?.user?.id;

  const otherParticipant = getOtherParticipant(chat, currentUserId);
  const displayName = getChatDisplayName(chat, currentUserId);
  const avatarUri = getChatAvatar(chat, currentUserId);
  const isOnline = chat.type === 'direct' ? (otherParticipant?.isOnline ?? false) : false;
  const accentColor = chat.type === 'direct'
    ? (otherParticipant?.accentColor || themeColors.accent.sunYellow)
    : themeColors.accent.sunYellow;

  const lastMsgText = chat.lastMessage?.text ||
    (chat.lastMessage?.type === 'voice' ? '🎙️ Voice note' :
     chat.lastMessage?.type === 'image' ? '📷 Photo' :
     chat.lastMessage?.type === 'file' ? '📁 Attachment' : 'No messages yet');

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(0.97, motion.spring.snappy))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring.playful))}
    >
      <Animated.View style={[styles.container, animatedStyle]}>
        <Animated.View style={[styles.glowOverlay, glowStyle]} pointerEvents="none" />
        <Avatar
          uri={avatarUri}
          name={displayName}
          size={52}
          isOnline={isOnline}
          accentColor={accentColor}
        />

        <View style={styles.middleContent}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>
              {displayName}
            </Text>
            {chat.isPinned && (
              <Ionicons
                name="pin"
                size={14}
                color={themeColors.accent.sunYellow}
                style={styles.pinIcon}
              />
            )}
            {chat.isMuted && (
              <Ionicons
                name="volume-mute-outline"
                size={14}
                color={themeColors.textMuted}
                style={styles.muteIcon}
              />
            )}
          </View>
          <Text
            style={[
              styles.preview,
              chat.unreadCount > 0 && styles.unreadPreview,
            ]}
            numberOfLines={1}
          >
            {lastMsgText}
          </Text>
        </View>

        <View style={styles.rightContent}>
          <Text style={styles.timestamp}>{chat.updatedAt}</Text>
          {chat.unreadCount > 0 && (
            <Animated.View style={[styles.badgeWrapper, badgeStyle]}>
              <Badge count={chat.unreadCount} color={themeColors.accent.sunYellow} />
            </Animated.View>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.standard,
    paddingVertical: spacing.compact,
    backgroundColor: themeColors.surface,
    borderRadius: radius.card,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    overflow: 'hidden',
  },
  glowOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: themeColors.accent.sunYellow,
    backgroundColor: 'rgba(255, 216, 77, 0.06)',
  },
  middleContent: {
    flex: 1,
    marginLeft: spacing.compact,
    marginRight: spacing.tight,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  name: {
    color: themeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 6,
  },
  pinIcon: {
    marginRight: 4,
  },
  muteIcon: {
    marginRight: 4,
  },
  preview: {
    color: themeColors.textSecondary,
    fontSize: 14,
  },
  unreadPreview: {
    color: themeColors.textPrimary,
    fontWeight: '600',
  },
  rightContent: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
  },
  timestamp: {
    color: themeColors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  badgeWrapper: {
    marginTop: 2,
  },
});

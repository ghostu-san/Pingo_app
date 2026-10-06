import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Chat } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { themeColors, radius, spacing, motion } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface ChatItemProps {
  chat: Chat;
  index: number;
  onPress: () => void;
}

export const ChatItem: React.FC<ChatItemProps> = ({ chat, index, onPress }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);
  const scale = useSharedValue(1);

  useEffect(() => {
    const delay = Math.min(index, 10) * 35;
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: motion.normal, easing: Easing.out(Easing.cubic) })
    );
    translateY.value = withDelay(
      delay,
      withSpring(0, motion.spring.snappy)
    );
  }, [index]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  const participant = chat.participants[0] || {};
  const displayName = chat.name || participant.name || 'Chat';
  const avatarUri = chat.avatar || participant.avatar;
  const isOnline = chat.type === 'direct' ? participant.isOnline : false;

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
        <Avatar
          uri={avatarUri}
          name={displayName}
          size={52}
          isOnline={isOnline}
          accentColor={participant.accentColor || themeColors.accent.sunYellow}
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
            <View style={styles.badgeWrapper}>
              <Badge count={chat.unreadCount} color={themeColors.accent.sunYellow} />
            </View>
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

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Message } from '@/types';
import { themeColors, radius, spacing, motion } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

interface MessageBubbleProps {
  message: Message;
  isOutgoing: boolean;
  onLongPress: (message: Message) => void;
  onReactionPress: (emoji: string) => void;
  onSwipeReply?: (message: Message) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOutgoing,
  onLongPress,
  onReactionPress,
}) => {
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  // Entrance animations
  const entryOpacity = useSharedValue(0);
  const entryScale = useSharedValue(0.96);
  const entryTranslateY = useSharedValue(8);

  // Press animation
  const pressScale = useSharedValue(1);

  useEffect(() => {
    entryOpacity.value = withTiming(1, { duration: motion.fast });
    entryScale.value = withSpring(1, motion.spring.snappy);
    entryTranslateY.value = withSpring(0, motion.spring.snappy);
  }, []);

  const animatedBubbleStyle = useAnimatedStyle(() => ({
    opacity: entryOpacity.value,
    transform: [
      { translateY: entryTranslateY.value },
      { scale: entryScale.value * pressScale.value },
    ],
  }));

  const handlePressIn = () => {
    pressScale.value = withSpring(0.97, motion.spring.snappy);
  };

  const handlePressOut = () => {
    pressScale.value = withSpring(1, motion.spring.playful);
  };

  const renderContent = () => {
    if (message.type === 'sticker') {
      return <Text style={styles.stickerText}>{message.text || '✨'}</Text>;
    }

    if (message.type === 'image' && message.attachment) {
      return (
        <View style={styles.mediaContainer}>
          <Image
            source={{ uri: message.attachment.url }}
            style={styles.mediaImage}
          />
          {message.text && (
            <Text
              style={[
                styles.messageText,
                isOutgoing ? styles.outgoingText : styles.incomingText,
                styles.captionText,
              ]}
            >
              {message.text}
            </Text>
          )}
        </View>
      );
    }

    if (message.type === 'voice' && message.attachment) {
      const waveform = message.attachment.waveform || [30, 60, 90, 45, 70, 85, 40, 65, 35];
      return (
        <View style={styles.voiceContainer}>
          <Pressable
            onPress={() => setIsPlayingVoice(!isPlayingVoice)}
            style={[
              styles.playButton,
              { backgroundColor: isOutgoing ? '#111111' : themeColors.accent.sunYellow },
            ]}
          >
            <Ionicons
              name={isPlayingVoice ? 'pause' : 'play'}
              size={18}
              color={isOutgoing ? '#FFFFFF' : '#111111'}
            />
          </Pressable>

          <View style={styles.waveformWrapper}>
            <View style={styles.waveformBars}>
              {waveform.map((height, i) => (
                <View
                  key={i}
                  style={[
                    styles.waveformBar,
                    {
                      height: (height / 100) * 22,
                      backgroundColor:
                        isPlayingVoice && i < 6
                          ? isOutgoing ? '#111111' : themeColors.accent.sunYellow
                          : isOutgoing ? 'rgba(0, 0, 0, 0.4)' : 'rgba(255, 255, 255, 0.4)',
                    },
                  ]}
                />
              ))}
            </View>
            <Text
              style={[
                styles.voiceDuration,
                isOutgoing ? styles.outgoingText : styles.incomingText,
              ]}
            >
              0:{message.attachment.duration || 12}
            </Text>
          </View>
        </View>
      );
    }

    if (message.type === 'file' && message.attachment) {
      return (
        <View style={styles.fileContainer}>
          <View
            style={[
              styles.fileIconBox,
              { backgroundColor: isOutgoing ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)' },
            ]}
          >
            <Ionicons
              name="document-text"
              size={24}
              color={isOutgoing ? '#111111' : themeColors.accent.sunYellow}
            />
          </View>
          <View style={styles.fileDetails}>
            <Text
              style={[
                styles.fileName,
                isOutgoing ? styles.outgoingText : styles.incomingText,
              ]}
              numberOfLines={1}
            >
              {message.attachment.name || 'Document.pdf'}
            </Text>
            <Text
              style={[
                styles.fileSize,
                isOutgoing ? styles.outgoingMuted : styles.incomingMuted,
              ]}
            >
              {message.attachment.size || '2.4 MB'}
            </Text>
          </View>
        </View>
      );
    }

    return (
      <Text
        style={[
          styles.messageText,
          isOutgoing ? styles.outgoingText : styles.incomingText,
        ]}
      >
        {message.text}
      </Text>
    );
  };

  const isSticker = message.type === 'sticker';

  return (
    <Animated.View
      style={[
        styles.rowWrapper,
        isOutgoing ? styles.outgoingRow : styles.incomingRow,
        animatedBubbleStyle,
      ]}
    >
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={() => onLongPress(message)}
        style={[
          isSticker
            ? styles.stickerContainer
            : isOutgoing
            ? styles.outgoingBubble
            : styles.incomingBubble,
        ]}
      >
        {renderContent()}

        <View style={styles.metaRow}>
          <Text
            style={[
              styles.timestamp,
              isOutgoing ? styles.outgoingMuted : styles.incomingMuted,
            ]}
          >
            {message.timestamp}
          </Text>

          {isOutgoing && (
            <Ionicons
              name={
                message.status === 'read'
                  ? 'checkmark-done'
                  : message.status === 'delivered'
                  ? 'checkmark-done-outline'
                  : 'checkmark'
              }
              size={14}
              color={
                message.status === 'read'
                  ? '#111111'
                  : 'rgba(0, 0, 0, 0.5)'
              }
              style={styles.statusIcon}
            />
          )}
        </View>

        {message.reactions && message.reactions.length > 0 && (
          <View style={styles.reactionsRow}>
            {message.reactions.map((r, i) => (
              <Pressable
                key={i}
                onPress={() => onReactionPress(r.emoji)}
                style={styles.reactionChip}
              >
                <Text style={styles.reactionEmoji}>{r.emoji}</Text>
                {r.count > 1 && (
                  <Text style={styles.reactionCount}>{r.count}</Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  rowWrapper: {
    marginVertical: 4,
    paddingHorizontal: spacing.standard,
    flexDirection: 'row',
  },
  outgoingRow: {
    justifyContent: 'flex-end',
  },
  incomingRow: {
    justifyContent: 'flex-start',
  },
  outgoingBubble: {
    backgroundColor: themeColors.accent.sunYellow,
    borderRadius: radius.bubble,
    borderBottomRightRadius: 6,
    paddingHorizontal: spacing.compact,
    paddingVertical: 10,
    maxWidth: '82%',
  },
  incomingBubble: {
    backgroundColor: themeColors.surfaceElevated,
    borderRadius: radius.bubble,
    borderBottomLeftRadius: 6,
    paddingHorizontal: spacing.compact,
    paddingVertical: 10,
    maxWidth: '82%',
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  stickerContainer: {
    padding: spacing.tight,
  },
  stickerText: {
    fontSize: 54,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
  },
  outgoingText: {
    color: '#111111',
  },
  incomingText: {
    color: themeColors.textPrimary,
  },
  captionText: {
    marginTop: spacing.tight,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  timestamp: {
    fontSize: 11,
    fontWeight: '500',
  },
  outgoingMuted: {
    color: 'rgba(0,0,0,0.6)',
  },
  incomingMuted: {
    color: themeColors.textMuted,
  },
  statusIcon: {
    marginLeft: 2,
  },
  mediaContainer: {
    borderRadius: radius.input,
    overflow: 'hidden',
  },
  mediaImage: {
    width: 240,
    height: 160,
    borderRadius: radius.input,
    resizeMode: 'cover',
  },
  voiceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 200,
    gap: spacing.compact,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformWrapper: {
    flex: 1,
    gap: 4,
  },
  waveformBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 24,
  },
  waveformBar: {
    width: 3,
    borderRadius: 2,
  },
  voiceDuration: {
    fontSize: 11,
    fontWeight: '600',
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.compact,
    width: 200,
  },
  fileIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.input,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
  },
  fileSize: {
    fontSize: 11,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
    gap: 4,
  },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    gap: 3,
  },
  reactionEmoji: {
    fontSize: 12,
  },
  reactionCount: {
    color: themeColors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
});

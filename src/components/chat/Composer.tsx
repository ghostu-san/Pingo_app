import React, { useState, useEffect } from 'react';
import { View, TextInput, StyleSheet, Pressable, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themeColors, radius, spacing, motion } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

interface ComposerProps {
  onSendMessage: (text: string) => void;
  onOpenAttachmentSheet: () => void;
  onSendVoiceNote: () => void;
  onToggleStickers: () => void;
  onChangeText?: (isTyping: boolean) => void;
}

export const Composer: React.FC<ComposerProps> = ({
  onSendMessage,
  onOpenAttachmentSheet,
  onSendVoiceNote,
  onToggleStickers,
  onChangeText,
}) => {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const buttonScale = useSharedValue(1);
  const buttonRotate = useSharedValue(0);
  const recordPulse = useSharedValue(1);

  const hasText = text.trim().length > 0;

  useEffect(() => {
    if (hasText) {
      buttonRotate.value = withTiming(6, { duration: motion.fast });
      buttonScale.value = withSpring(1.05, motion.spring.playful);
    } else {
      buttonRotate.value = withTiming(0, { duration: motion.fast });
      buttonScale.value = withSpring(1, motion.spring.snappy);
    }
  }, [hasText]);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      setRecordSeconds(0);
      recordPulse.value = withRepeat(
        withSequence(
          withTiming(1.3, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1,
        true
      );
      interval = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      recordPulse.value = 1;
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const buttonAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: buttonScale.value },
      { rotate: `${buttonRotate.value}deg` },
    ],
  }));

  const pulseDotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: recordPulse.value }],
  }));

  const handleSendOrMic = () => {
    if (hasText) {
      onSendMessage(text.trim());
      setText('');
      onChangeText?.(false);
    } else if (isRecording) {
      setIsRecording(false);
      onSendVoiceNote();
    } else {
      setIsRecording(true);
    }
  };

  const handleCancelRecord = () => {
    setIsRecording(false);
  };

  const bottomInsetPadding = Math.max(insets.bottom, spacing.compact);

  return (
    <View style={[styles.container, { paddingBottom: bottomInsetPadding }]}>
      {isRecording ? (
        <View style={styles.recordingPanel}>
          <Animated.View style={[styles.recordingDot, pulseDotStyle]} />
          <Text style={styles.recordingTimer}>
            0:{recordSeconds < 10 ? `0${recordSeconds}` : recordSeconds}
          </Text>
          <Text style={styles.recordingHint}>Recording voice note...</Text>

          <Pressable onPress={handleCancelRecord} style={styles.cancelButton}>
            <Ionicons name="trash-outline" size={20} color={themeColors.semantic.error} />
          </Pressable>

          <Pressable onPress={handleSendOrMic} style={styles.recordSendButton}>
            <Ionicons name="checkmark" size={22} color="#111111" />
          </Pressable>
        </View>
      ) : (
        <View style={styles.composerBar}>
          <Pressable onPress={onOpenAttachmentSheet} style={styles.iconButton}>
            <Ionicons name="add" size={24} color={themeColors.accent.sunYellow} />
          </Pressable>

          <Pressable onPress={onToggleStickers} style={styles.iconButton}>
            <Ionicons name="happy-outline" size={22} color={themeColors.textSecondary} />
          </Pressable>

          <TextInput
            style={styles.textInput}
            placeholder="Type a message..."
            placeholderTextColor={themeColors.textMuted}
            value={text}
            onChangeText={(val) => {
              setText(val);
              onChangeText?.(val.trim().length > 0);
            }}
            multiline
          />

          <Pressable onPress={handleSendOrMic}>
            <Animated.View
              style={[
                styles.actionButton,
                {
                  backgroundColor: hasText
                    ? themeColors.accent.sunYellow
                    : themeColors.surfaceElevated,
                },
                buttonAnimStyle,
              ]}
            >
              <Ionicons
                name={hasText ? 'send' : 'mic'}
                size={18}
                color={hasText ? '#111111' : themeColors.textPrimary}
              />
            </Animated.View>
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.standard,
    paddingVertical: spacing.compact,
    backgroundColor: themeColors.surface,
    borderTopWidth: 1,
    borderTopColor: themeColors.surfaceSoft,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
  },
  textInput: {
    flex: 1,
    backgroundColor: themeColors.surfaceElevated,
    color: themeColors.textPrimary,
    borderRadius: radius.input,
    paddingHorizontal: spacing.compact,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
  },
  iconButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surfaceElevated,
    borderRadius: radius.input,
    paddingHorizontal: spacing.compact,
    paddingVertical: 8,
    gap: spacing.compact,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: themeColors.semantic.error,
  },
  recordingTimer: {
    color: themeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  recordingHint: {
    flex: 1,
    color: themeColors.textSecondary,
    fontSize: 13,
  },
  cancelButton: {
    padding: 6,
  },
  recordSendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: themeColors.accent.sunYellow,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

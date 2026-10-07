import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal, TouchableWithoutFeedback } from 'react-native';
import { themeColors, radius, spacing } from '@/theme/tokens';

const EMOJIS = ['❤️', '🔥', '👍', '😂', '😮', '😢', '🎉', '⚡'];

interface ReactionPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: string) => void;
  onPin?: () => void;
  isPinned?: boolean;
}

export const ReactionPicker: React.FC<ReactionPickerProps> = ({
  visible,
  onClose,
  onSelectEmoji,
  onPin,
  isPinned,
}) => {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.pickerContainer}>
              {EMOJIS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    onSelectEmoji(emoji);
                    onClose();
                  }}
                  style={styles.emojiBtn}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    flexDirection: 'row',
    backgroundColor: themeColors.surfaceElevated,
    borderRadius: radius.full,
    paddingHorizontal: spacing.compact,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    gap: 10,
  },
  emojiBtn: {
    padding: 4,
  },
  emojiText: {
    fontSize: 26,
  },
});

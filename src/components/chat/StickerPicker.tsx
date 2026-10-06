import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { STICKER_PACK } from '@/mock/data';
import { themeColors, radius, spacing } from '@/theme/tokens';

interface StickerPickerProps {
  visible: boolean;
  onSelectSticker: (sticker: string) => void;
}

export const StickerPicker: React.FC<StickerPickerProps> = ({
  visible,
  onSelectSticker,
}) => {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Illustrated Stickers</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {STICKER_PACK.map((sticker, idx) => (
          <Pressable
            key={idx}
            onPress={() => onSelectSticker(sticker)}
            style={styles.stickerBtn}
          >
            <Text style={styles.stickerEmoji}>{sticker}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: themeColors.surface,
    paddingVertical: spacing.compact,
    borderTopWidth: 1,
    borderTopColor: themeColors.surfaceSoft,
  },
  headerTitle: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    paddingHorizontal: spacing.standard,
    marginBottom: spacing.tight,
  },
  scrollContent: {
    paddingHorizontal: spacing.standard,
    gap: spacing.tight,
  },
  stickerBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.card,
    backgroundColor: themeColors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  stickerEmoji: {
    fontSize: 28,
  },
});

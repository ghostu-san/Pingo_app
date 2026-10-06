import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, TouchableWithoutFeedback } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { themeColors, radius, spacing, motion } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AttachmentTile {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const ATTACHMENT_TILES: AttachmentTile[] = [
  { id: 'gallery', label: 'Gallery', icon: 'images-outline', color: themeColors.accent.sunYellow },
  { id: 'camera', label: 'Camera', icon: 'camera-outline', color: themeColors.accent.coral },
  { id: 'file', label: 'Document', icon: 'document-text-outline', color: themeColors.accent.lavender },
  { id: 'audio', label: 'Audio', icon: 'musical-notes-outline', color: themeColors.accent.cyan },
  { id: 'location', label: 'Location', icon: 'location-outline', color: themeColors.accent.mint },
  { id: 'contact', label: 'Contact', icon: 'person-outline', color: themeColors.accent.peach },
  { id: 'poll', label: 'Poll', icon: 'bar-chart-outline', color: themeColors.accent.pink },
  { id: 'reminder', label: 'Reminder', icon: 'alarm-outline', color: themeColors.accent.sunYellow },
  { id: 'sticker', label: 'Stickers', icon: 'happy-outline', color: themeColors.accent.lavender },
];

interface AttachmentSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelectOption: (optionId: string) => void;
}

const TileItem = ({
  tile,
  index,
  onPress,
}: {
  tile: AttachmentTile;
  index: number;
  onPress: () => void;
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(16);
  const scale = useSharedValue(0.94);

  useEffect(() => {
    const delay = index * 35;
    opacity.value = withDelay(delay, withTiming(1, { duration: motion.normal }));
    translateY.value = withDelay(delay, withSpring(0, motion.spring.snappy));
    scale.value = withDelay(delay, withSpring(1, motion.spring.playful));
  }, [index]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <Pressable onPress={onPress} style={styles.tileWrapper}>
      <Animated.View style={[styles.tileItem, animStyle]}>
        <View style={[styles.iconContainer, { backgroundColor: tile.color }]}>
          <Ionicons name={tile.icon} size={24} color="#111111" />
        </View>
        <Text style={styles.tileLabel}>{tile.label}</Text>
      </Animated.View>
    </Pressable>
  );
};

export const AttachmentSheet: React.FC<AttachmentSheetProps> = ({
  visible,
  onClose,
  onSelectOption,
}) => {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  const bottomInsetPadding = Math.max(insets.bottom + spacing.standard, spacing.hero);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={[styles.sheetContainer, { paddingBottom: bottomInsetPadding }]}>
              <View style={styles.dragHandle} />
              <Text style={styles.sheetTitle}>Share Content</Text>

              <View style={styles.grid}>
                {ATTACHMENT_TILES.map((tile, i) => (
                  <TileItem
                    key={tile.id}
                    tile={tile}
                    index={i}
                    onPress={() => {
                      onSelectOption(tile.id);
                      onClose();
                    }}
                  />
                ))}
              </View>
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
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: themeColors.surface,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    paddingHorizontal: spacing.standard,
    paddingTop: spacing.compact,
    paddingBottom: spacing.hero,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: themeColors.divider,
    alignSelf: 'center',
    marginBottom: spacing.compact,
  },
  sheetTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.standard,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.standard,
  },
  tileWrapper: {
    width: '30%',
    alignItems: 'center',
    marginBottom: spacing.compact,
  },
  tileItem: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  tileLabel: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Skeleton } from './Skeleton';
import { themeColors, radius, spacing } from '@/theme/tokens';

export const ChatsSkeletonScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Header Skeleton */}
      <View style={styles.header}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <Skeleton width={120} height={32} borderRadius={radius.small} />
        <View style={styles.headerRight}>
          <Skeleton width={40} height={40} borderRadius={20} />
          <Skeleton width={40} height={40} borderRadius={20} />
        </View>
      </View>

      {/* Chat Rows Skeleton */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <View key={item} style={styles.chatRow}>
            <Skeleton width={52} height={52} borderRadius={26} />
            <View style={styles.chatInfo}>
              <Skeleton width="60%" height={16} borderRadius={4} />
              <Skeleton width="90%" height={14} borderRadius={4} style={{ marginTop: 8 }} />
            </View>
            <View style={styles.chatMeta}>
              <Skeleton width={40} height={12} borderRadius={4} />
              <Skeleton width={20} height={20} borderRadius={10} style={{ marginTop: 6 }} />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export const ConversationSkeletonScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Skeleton width={36} height={36} borderRadius={18} />
        <Skeleton width={40} height={40} borderRadius={20} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Skeleton width={120} height={16} borderRadius={4} />
          <Skeleton width={70} height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
        <Skeleton width={36} height={36} borderRadius={18} />
      </View>

      {/* Chat Stream Skeleton Bubbles */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.bubbleWrapper, { alignSelf: 'flex-start' }]}>
          <Skeleton width={220} height={60} borderRadius={radius.bubble} />
        </View>
        <View style={[styles.bubbleWrapper, { alignSelf: 'flex-end' }]}>
          <Skeleton width={180} height={44} borderRadius={radius.bubble} />
        </View>
        <View style={[styles.bubbleWrapper, { alignSelf: 'flex-start' }]}>
          <Skeleton width={240} height={120} borderRadius={radius.card} />
        </View>
        <View style={[styles.bubbleWrapper, { alignSelf: 'flex-end' }]}>
          <Skeleton width={200} height={50} borderRadius={radius.bubble} />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.standard,
    paddingVertical: spacing.tight,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.tight,
  },
  storyRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.standard,
    gap: spacing.standard,
    paddingVertical: spacing.compact,
  },
  storyItem: {
    alignItems: 'center',
  },
  scrollContent: {
    paddingVertical: spacing.compact,
    gap: spacing.tight,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    padding: spacing.compact,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  chatInfo: {
    flex: 1,
    marginLeft: spacing.compact,
  },
  chatMeta: {
    alignItems: 'flex-end',
  },
  bubbleWrapper: {
    marginHorizontal: spacing.standard,
    marginVertical: 4,
  },
});

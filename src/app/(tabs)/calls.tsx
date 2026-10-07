import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatStore } from '@/store/chat-store';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { CallLog } from '@/types';

type FilterTab = 'all' | 'missed' | 'voice' | 'video';

export default function CallsScreen() {
  const { calls } = useChatStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const filteredCalls = calls.filter((c) => {
    if (activeTab === 'missed') return c.direction === 'missed';
    if (activeTab === 'voice') return c.type === 'voice';
    if (activeTab === 'video') return c.type === 'video';
    return true;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calls</Text>
        <IconButton
          icon="call-outline"
          size={22}
          backgroundColor={themeColors.accent.lavender}
          color="#111111"
          onPress={() => Alert.alert("Notice", "the call function is under development this is a demo\nregards ghostu {developer}")}
        />
      </View>

      <View style={styles.tabBar}>
        {(['all', 'missed', 'voice', 'video'] as FilterTab[]).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabChip,
                isActive && { backgroundColor: themeColors.accent.sunYellow },
              ]}
            >
              <Text
                style={[
                  styles.tabChipText,
                  { color: isActive ? '#111111' : themeColors.textSecondary },
                ]}
              >
                {tab.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.sectionTitle}>RECENT CALL HISTORY</Text>
        {filteredCalls.map((call) => (
          <View key={call.id} style={styles.callRow}>
            <Avatar
              uri={call.user.avatar}
              name={call.user.name}
              size={50}
              accentColor={call.user.accentColor}
            />

            <View style={styles.callInfo}>
              <Text style={styles.userName}>{call.user.name}</Text>
              <View style={styles.callMeta}>
                <Ionicons
                  name={
                    call.direction === 'incoming'
                      ? 'arrow-down'
                      : call.direction === 'outgoing'
                      ? 'arrow-up'
                      : 'close-circle'
                  }
                  size={14}
                  color={
                    call.direction === 'missed'
                      ? themeColors.semantic.error
                      : themeColors.semantic.success
                  }
                />
                <Text style={styles.callMetaText}>
                  {call.timestamp} {call.duration ? `• ${call.duration}` : ''}
                </Text>
              </View>
            </View>

            <IconButton
              icon={call.type === 'video' ? 'videocam' : 'call'}
              size={18}
              backgroundColor={themeColors.surfaceSoft}
              color={themeColors.accent.sunYellow}
              onPress={() => Alert.alert("Notice", "the call function is under development this is a demo\nregards ghostu {developer}")}
            />
          </View>
        ))}

        {filteredCalls.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📞</Text>
            <Text style={styles.emptyTitle}>Under Development</Text>
            <Text style={styles.emptySubtitle}>
              the call function is under development and will be available soon
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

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
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.standard,
    gap: spacing.tight,
    marginVertical: spacing.compact,
  },
  tabChip: {
    paddingHorizontal: spacing.compact,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: themeColors.surface,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  tabChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  sectionTitle: {
    color: themeColors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
  },
  callRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
    padding: spacing.compact,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  callInfo: {
    flex: 1,
    marginLeft: spacing.compact,
  },
  userName: {
    color: themeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  callMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  callMetaText: {
    color: themeColors.textSecondary,
    fontSize: 13,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.tight,
  },
  emptyTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: themeColors.textSecondary,
    fontSize: 14,
  },
});

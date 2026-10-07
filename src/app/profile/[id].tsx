import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChatStore } from '@/store/chat-store';
import { MOCK_USERS } from '@/mock/data';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

import { useCreateChat } from '@/hooks/useCreateChat';

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { currentUser } = useChatStore();
  const { createDirectChat } = useCreateChat();

  const user = (id && MOCK_USERS[id]) || currentUser;

  const handleStartChat = async () => {
    if (user?.id) {
      await createDirectChat(user.id);
    }
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <IconButton
          icon="arrow-back"
          size={20}
          backgroundColor="transparent"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Profile</Text>
        <IconButton icon="ellipsis-vertical" size={20} backgroundColor="transparent" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.heroSection}>
          <Avatar uri={user.avatar} name={user.name} size={100} isOnline={user.isOnline} accentColor={user.accentColor} />
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.username}>@{user.username}</Text>
          {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

          {/* Quick Actions */}
          <View style={styles.actionsRow}>
            <Pressable onPress={handleStartChat} style={styles.actionBtn}>
              <Ionicons name="chatbubble" size={20} color="#111111" />
              <Text style={styles.actionText}>Message</Text>
            </Pressable>
            <Pressable style={[styles.actionBtn, styles.secondaryActionBtn]}>
              <Ionicons name="call" size={20} color={themeColors.textPrimary} />
              <Text style={[styles.actionText, styles.secondaryActionText]}>Call</Text>
            </Pressable>
          </View>
        </View>

        {/* Shared Media */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SHARED MEDIA & PHOTOS</Text>
          <View style={styles.mediaGrid}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop' }}
              style={styles.gridMedia}
            />
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=400&auto=format&fit=crop' }}
              style={styles.gridMedia}
            />
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=400&auto=format&fit=crop' }}
              style={styles.gridMedia}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SETTINGS & PRIVACY</Text>
          <View style={styles.cardGroup}>
            <View style={styles.rowItem}>
              <Ionicons name="notifications-outline" size={20} color={themeColors.textPrimary} />
              <Text style={styles.rowText}>Mute Notifications</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.rowItem}>
              <Ionicons name="ban-outline" size={20} color={themeColors.semantic.error} />
              <Text style={[styles.rowText, { color: themeColors.semantic.error }]}>Block Contact</Text>
            </View>
          </View>
        </View>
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
    paddingHorizontal: spacing.compact,
    paddingVertical: spacing.tight,
  },
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  scrollContent: {
    paddingBottom: 60,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: spacing.standard,
    paddingHorizontal: spacing.large,
  },
  name: {
    color: themeColors.textPrimary,
    fontSize: 24,
    fontWeight: '900',
    marginTop: spacing.compact,
  },
  username: {
    color: themeColors.textMuted,
    fontSize: 14,
    marginBottom: spacing.tight,
  },
  bio: {
    color: themeColors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.standard,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.compact,
    width: '100%',
    justifyContent: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themeColors.accent.sunYellow,
    paddingHorizontal: spacing.standard,
    paddingVertical: 12,
    borderRadius: radius.full,
    flex: 1,
    gap: 8,
  },
  actionText: {
    color: '#111111',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryActionBtn: {
    backgroundColor: themeColors.surfaceElevated,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  secondaryActionText: {
    color: themeColors.textPrimary,
  },
  section: {
    marginTop: spacing.standard,
  },
  sectionTitle: {
    color: themeColors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
  },
  mediaGrid: {
    flexDirection: 'row',
    paddingHorizontal: spacing.standard,
    gap: spacing.compact,
  },
  gridMedia: {
    flex: 1,
    height: 100,
    borderRadius: radius.card,
    resizeMode: 'cover',
  },
  cardGroup: {
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    overflow: 'hidden',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.standard,
    paddingVertical: 14,
    gap: spacing.compact,
  },
  rowText: {
    color: themeColors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: themeColors.surfaceSoft,
    marginLeft: spacing.hero,
  },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatStore } from '@/store/chat-store';
import { MOCK_USERS } from '@/mock/data';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useCreateChat } from '@/hooks/useCreateChat';

export default function PeopleScreen() {
  const router = useRouter();
  const { createDirectChat } = useCreateChat();
  const [search, setSearch] = useState('');

  const usersList = Object.values(MOCK_USERS);
  const onlineUsers = usersList.filter((u) => u.isOnline);

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleStartChat = async (userId: string) => {
    await createDirectChat(userId);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>People</Text>
        <IconButton
          icon="person-add-outline"
          size={22}
          backgroundColor={themeColors.accent.cyan}
          color="#111111"
        />
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={themeColors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search people and username..."
          placeholderTextColor={themeColors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {onlineUsers.length > 0 && (
          <View style={styles.onlineSection}>
            <Text style={styles.sectionTitle}>ONLINE NOW ({onlineUsers.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.onlineRow}>
              {onlineUsers.map((user) => (
                <Pressable
                  key={user.id}
                  onPress={() => router.push(`/profile/${user.id}` as const)}
                  style={styles.onlineItem}
                >
                  <Avatar uri={user.avatar} name={user.name} size={58} isOnline accentColor={user.accentColor} />
                  <Text style={styles.onlineName} numberOfLines={1}>
                    {user.name.split(' ')[0]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ALL CONTACTS</Text>
          {filteredUsers.map((user) => (
            <View key={user.id} style={styles.userCard}>
              <Pressable onPress={() => router.push(`/profile/${user.id}` as const)}>
                <Avatar uri={user.avatar} name={user.name} size={50} isOnline={user.isOnline} accentColor={user.accentColor} />
              </Pressable>

              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userHandle}>@{user.username}</Text>
                {user.customStatus && <Text style={styles.userStatus} numberOfLines={1}>{user.customStatus}</Text>}
              </View>

              <IconButton
                icon="chatbubble-ellipses"
                size={18}
                backgroundColor={themeColors.accent.sunYellow}
                color="#111111"
                onPress={() => handleStartChat(user.id)}
              />
            </View>
          ))}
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
    paddingHorizontal: spacing.standard,
    paddingVertical: spacing.tight,
  },
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    marginVertical: spacing.compact,
    borderRadius: radius.input,
    paddingHorizontal: spacing.compact,
    height: 44,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  searchIcon: {
    marginRight: spacing.tight,
  },
  searchInput: {
    flex: 1,
    color: themeColors.textPrimary,
    fontSize: 15,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginTop: spacing.compact,
  },
  onlineSection: {
    marginTop: spacing.compact,
  },
  sectionTitle: {
    color: themeColors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
  },
  onlineRow: {
    paddingHorizontal: spacing.standard,
    gap: spacing.standard,
  },
  onlineItem: {
    alignItems: 'center',
    width: 62,
  },
  onlineName: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  userCard: {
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
  userInfo: {
    flex: 1,
    marginLeft: spacing.compact,
    marginRight: spacing.tight,
  },
  userName: {
    color: themeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  userHandle: {
    color: themeColors.textMuted,
    fontSize: 13,
  },
  userStatus: {
    color: themeColors.accent.sunYellow,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
});

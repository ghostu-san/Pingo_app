import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useChatStore } from '@/store/chat-store';
import { MOCK_USERS } from '@/mock/data';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

export default function NewChatScreen() {
  const router = useRouter();
  const { createNewChat } = useChatStore();
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');

  const usersList = Object.values(MOCK_USERS);

  const toggleSelectUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCreate = () => {
    if (selectedUserIds.length === 0) return;
    const chatId = createNewChat(
      selectedUserIds,
      selectedUserIds.length > 1 ? groupName || 'New Group' : undefined
    );
    router.replace(`/chat/${chatId}` as const);
  };

  const isGroup = selectedUserIds.length > 1;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconButton
          icon="close"
          size={20}
          backgroundColor="transparent"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>New Conversation</Text>
        <Pressable
          onPress={handleCreate}
          disabled={selectedUserIds.length === 0}
          style={[
            styles.createBtn,
            selectedUserIds.length > 0 && { backgroundColor: themeColors.accent.sunYellow },
          ]}
        >
          <Text
            style={[
              styles.createBtnText,
              { color: selectedUserIds.length > 0 ? '#111111' : themeColors.textMuted },
            ]}
          >
            Create
          </Text>
        </Pressable>
      </View>

      {isGroup && (
        <View style={styles.groupInputSection}>
          <Ionicons name="people-outline" size={20} color={themeColors.accent.sunYellow} />
          <TextInput
            style={styles.groupNameInput}
            placeholder="Group Name (e.g. Design Squad)"
            placeholderTextColor={themeColors.textMuted}
            value={groupName}
            onChangeText={setGroupName}
          />
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>SELECT CONTACTS</Text>
        {usersList.map((user) => {
          const isSelected = selectedUserIds.includes(user.id);
          return (
            <Pressable
              key={user.id}
              onPress={() => toggleSelectUser(user.id)}
              style={[styles.userRow, isSelected && styles.userRowSelected]}
            >
              <Avatar
                uri={user.avatar}
                name={user.name}
                size={46}
                accentColor={user.accentColor}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userHandle}>@{user.username}</Text>
              </View>

              <View
                style={[
                  styles.checkbox,
                  isSelected && { backgroundColor: themeColors.accent.sunYellow, borderColor: themeColors.accent.sunYellow },
                ]}
              >
                {isSelected && <Ionicons name="checkmark" size={16} color="#111111" />}
              </View>
            </Pressable>
          );
        })}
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
    borderBottomWidth: 1,
    borderBottomColor: themeColors.surfaceSoft,
  },
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  createBtn: {
    paddingHorizontal: spacing.compact,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: themeColors.surfaceElevated,
  },
  createBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  groupInputSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    marginTop: spacing.compact,
    paddingHorizontal: spacing.compact,
    borderRadius: radius.input,
    height: 46,
    gap: spacing.compact,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  groupNameInput: {
    flex: 1,
    color: themeColors.textPrimary,
    fontSize: 15,
  },
  scrollContent: {
    paddingVertical: spacing.compact,
  },
  sectionTitle: {
    color: themeColors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: spacing.standard,
    marginVertical: spacing.compact,
  },
  userRow: {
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
  userRowSelected: {
    borderColor: themeColors.accent.sunYellow,
  },
  userInfo: {
    flex: 1,
    marginLeft: spacing.compact,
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
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: themeColors.textMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatStore } from '@/store/chat-store';
import { ChatItem } from '@/components/chat/ChatItem';
import { IconButton } from '@/components/ui/IconButton';
import { Avatar } from '@/components/ui/Avatar';
import { GoogleLoadingScreen } from '@/components/ui/GoogleMorphingLoader';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getChatDisplayName } from '@/lib/chatUtils';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { springConfigs } from '@/motion/springs';

export default function ChatsScreen() {
  const router = useRouter();
  const {
    chats,
    currentUser,
    markChatAsRead,
    chatsAnimationKey,
    triggerChatsFallAnimation,
    isSplashFinished,
    refetchChats,
  } = useChatStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  // Always start loading — chats stay hidden until splash explicitly finishes
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (refetchChats) {
        await refetchChats();
      }
    } catch {
      // ignore
    } finally {
      triggerChatsFallAnimation();
      setTimeout(() => setRefreshing(false), 500);
    }
  }, [refetchChats, triggerChatsFallAnimation]);

  // Animated header values
  const headerTranslateY = useSharedValue(-60);
  const headerOpacity = useSharedValue(0);

  React.useEffect(() => {
    if (isSplashFinished) {
      // Show skeleton for 1s after splash, then let chats fall in
      const timer = setTimeout(() => setIsLoading(false), 1000);
      return () => clearTimeout(timer);
    }
    // Safety fallback: if splash never fires, unblock after 5s
    const timer = setTimeout(() => setIsLoading(false), 5000);
    return () => clearTimeout(timer);
  }, [isSplashFinished]);

  React.useEffect(() => {
    if (!isLoading) {
      headerTranslateY.value = -60;
      headerOpacity.value = 0;
      headerTranslateY.value = withSpring(0, springConfigs.cartoon);
      headerOpacity.value = withTiming(1, { duration: 200 });
    }
  }, [isLoading, chatsAnimationKey]);

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  if (isLoading) {
    return <GoogleLoadingScreen label="Loading your chats..." />;
  }

  const filteredChats = chats.filter((c) => {
    const name = getChatDisplayName(c, currentUser?.id);
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const pinnedChats = filteredChats.filter((c) => c.isPinned);
  const recentChats = filteredChats.filter((c) => !c.isPinned);

  const handleOpenChat = (chatId: string) => {
    markChatAsRead(chatId);
    router.push(`/chat/${chatId}` as const);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={[styles.header, animatedHeaderStyle]}>
        <View style={styles.headerLeft}>
          <Pressable onPress={() => router.push('/settings')}>
            <Avatar
              uri={currentUser?.avatar}
              name={currentUser?.name || 'User'}
              size={40}
              accentColor={currentUser?.accentColor}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Chats</Text>
        </View>

        <View style={styles.headerActions}>
          <IconButton
            icon={showSearch ? 'close' : 'search'}
            size={20}
            onPress={() => {
              setShowSearch(!showSearch);
              if (showSearch) setSearchQuery('');
            }}
          />
          <IconButton
            icon="add"
            size={22}
            backgroundColor={themeColors.accent.sunYellow}
            color="#111111"
            onPress={() => router.push('/new-chat')}
          />
        </View>
      </Animated.View>

      {showSearch && (
        <View style={styles.searchBarContainer}>
          <Ionicons
            name="search"
            size={18}
            color={themeColors.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search chats, contacts, messages..."
            placeholderTextColor={themeColors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={themeColors.accent.sunYellow}
            colors={[themeColors.accent.sunYellow]}
            progressBackgroundColor={themeColors.surface}
          />
        }
      >
        {pinnedChats.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PINNED CHATS</Text>
            {pinnedChats.map((chat, index) => (
              <ChatItem
                key={`${chat.id}_${chatsAnimationKey}`}
                chat={chat}
                index={index}
                animationKey={chatsAnimationKey}
                onPress={() => handleOpenChat(chat.id)}
              />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {pinnedChats.length > 0 ? 'RECENT CONVERSATIONS' : 'ALL CHATS'}
          </Text>
          {recentChats.map((chat, index) => (
            <ChatItem
              key={`${chat.id}_${chatsAnimationKey}`}
              chat={chat}
              index={index + pinnedChats.length}
              animationKey={chatsAnimationKey}
              onPress={() => handleOpenChat(chat.id)}
            />
          ))}

          {filteredChats.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>No conversations found</Text>
              <Text style={styles.emptySubtitle}>
                Try searching for a different name or start a new chat.
              </Text>
            </View>
          )}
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.compact,
  },
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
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
  sectionTitle: {
    color: themeColors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: spacing.large,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.tight,
  },
  emptyTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.micro,
  },
  emptySubtitle: {
    color: themeColors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});

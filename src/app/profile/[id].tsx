import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChatStore } from '@/store/chat-store';
import { useProfile } from '@/hooks/useProfile';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { GoogleLoadingScreen } from '@/components/ui/GoogleMorphingLoader';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useCreateChat } from '@/hooks/useCreateChat';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { currentUser } = useChatStore();
  const { profile: targetUser, loading, updateProfile } = useProfile(id);
  const { createDirectChat } = useCreateChat();

  const [isMuted, setIsMuted] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const isOwnProfile = !id || id === currentUser?.id;
  const user = isOwnProfile ? currentUser : targetUser;

  const handleStartChat = async () => {
    if (user?.id && !isStartingChat) {
      setIsStartingChat(true);
      try {
        const chatId = await createDirectChat(user.id);
        if (chatId) {
          router.push(`/chat/${chatId}` as const);
        }
      } catch (err) {
        Alert.alert('Error', 'Could not open chat with user.');
      } finally {
        setIsStartingChat(false);
      }
    }
  };

  const handleChangeAvatar = async () => {
    if (!isOwnProfile) return;
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow access to your photo library.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setIsUploadingAvatar(true);
        try {
          await updateProfile({ avatar: uri });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        } catch {
          Alert.alert('Upload failed', 'Could not update your profile picture.');
        } finally {
          setIsUploadingAvatar(false);
        }
      }
    } catch {
      Alert.alert('Error', 'Something went wrong picking an image.');
    }
  };

  const handleMuteToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setIsMuted(!isMuted);
    Alert.alert(
      isMuted ? 'Unmuted' : 'Muted',
      isMuted
        ? `Notifications for ${user?.name} have been unmuted.`
        : `Notifications for ${user?.name} have been muted.`
    );
  };

  const handleBlockToggle = () => {
    Alert.alert(
      isBlocked ? 'Unblock Contact' : 'Block Contact',
      isBlocked
        ? `Are you sure you want to unblock ${user?.name}?`
        : `Are you sure you want to block ${user?.name}? Blocked contacts will not be able to send you messages or calls.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isBlocked ? 'Unblock' : 'Block',
          style: 'destructive',
          onPress: () => {
            setIsBlocked(!isBlocked);
            Alert.alert(
              isBlocked ? 'Contact Unblocked' : 'Contact Blocked',
              `${user?.name} has been ${isBlocked ? 'unblocked' : 'blocked'}.`
            );
          },
        },
      ]
    );
  };

  if (loading && !user) {
    return <GoogleLoadingScreen label="Loading profile..." />;
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <IconButton icon="arrow-back" size={20} backgroundColor="transparent" onPress={() => router.back()} />
          <Text style={styles.headerTitle}>User Not Found</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>User Profile Unavailable</Text>
          <Text style={styles.emptySubtitle}>The requested profile could not be loaded or does not exist.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <IconButton
          icon="arrow-back"
          size={20}
          backgroundColor="transparent"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>{isOwnProfile ? 'Your Profile' : user.name}</Text>
        <IconButton
          icon="ellipsis-vertical"
          size={20}
          backgroundColor="transparent"
          onPress={() => {
            Alert.alert(user.name, `@${user.username}`);
          }}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card Hero */}
        <View style={styles.heroSection}>
          {/* Avatar with camera badge for own profile */}
          {isOwnProfile ? (
            <Pressable onPress={handleChangeAvatar} style={styles.avatarWrapper}>
              <Avatar
                uri={user.avatar}
                name={user.name}
                size={104}
                isOnline={user.isOnline}
                accentColor={user.accentColor}
              />
              {isUploadingAvatar ? (
                <View style={styles.avatarUploadingOverlay}>
                  <ActivityIndicator size="small" color="#ffffff" />
                </View>
              ) : (
                <View style={styles.cameraBadge}>
                  <Ionicons name="camera" size={14} color="#111111" />
                </View>
              )}
            </Pressable>
          ) : (
            <Avatar
              uri={user.avatar}
              name={user.name}
              size={104}
              isOnline={user.isOnline}
              accentColor={user.accentColor}
            />
          )}
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.username}>@{user.username || 'username'}</Text>

          {/* Status Badge */}
          <View style={styles.statusBadge}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    user.status === 'online' ? '#00E5A3' :
                    user.status === 'away' ? '#FFD84D' :
                    user.status === 'busy' ? '#FF5757' : '#888888',
                },
              ]}
            />
            <Text style={styles.statusText}>
              {user.status ? user.status.charAt(0).toUpperCase() + user.status.slice(1) : (user.isOnline ? 'Online' : 'Offline')}
            </Text>
          </View>

          {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}

          {/* Action Buttons */}
          {!isOwnProfile ? (
            <View style={styles.actionsRow}>
              <Pressable onPress={handleStartChat} style={styles.actionBtn}>
                <Ionicons name="chatbubble" size={18} color="#111111" />
                <Text style={styles.actionText}>Message</Text>
              </Pressable>
              <Pressable onPress={() => Alert.alert("Notice", "the call function is under development this is a demo\nregards ghostu {developer}")} style={[styles.actionBtn, styles.secondaryActionBtn]}>
                <Ionicons name="call" size={18} color={themeColors.textPrimary} />
                <Text style={[styles.actionText, styles.secondaryActionText]}>Call</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => router.push('/settings')} style={[styles.actionBtn, styles.editProfileBtn]}>
              <Ionicons name="create-outline" size={18} color="#111111" />
              <Text style={styles.actionText}>Edit Profile Settings</Text>
            </Pressable>
          )}
        </View>

        {/* SHARED MEDIA */}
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

        {/* PRIVACY & ACTIONS */}
        {!isOwnProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PRIVACY & CONTROLS</Text>
            <View style={styles.cardGroup}>
              <Pressable onPress={handleMuteToggle} style={styles.rowItem}>
                <Ionicons
                  name={isMuted ? 'notifications-off' : 'notifications-outline'}
                  size={20}
                  color={themeColors.textPrimary}
                />
                <Text style={styles.rowText}>{isMuted ? 'Unmute Notifications' : 'Mute Notifications'}</Text>
              </Pressable>
              <View style={styles.divider} />
              <Pressable onPress={handleBlockToggle} style={styles.rowItem}>
                <Ionicons name="ban-outline" size={20} color={themeColors.semantic.error} />
                <Text style={[styles.rowText, { color: themeColors.semantic.error }]}>
                  {isBlocked ? 'Unblock Contact' : 'Block Contact'}
                </Text>
              </Pressable>
            </View>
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
    paddingHorizontal: spacing.compact,
    paddingVertical: spacing.tight,
  },
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.large,
  },
  emptyTitle: {
    color: themeColors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: spacing.micro,
  },
  emptySubtitle: {
    color: themeColors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 60,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: spacing.standard,
    paddingHorizontal: spacing.large,
  },
  avatarWrapper: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: themeColors.accent.sunYellow,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: themeColors.bg,
  },
  avatarUploadingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 52,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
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
    marginBottom: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    gap: 6,
    marginBottom: spacing.compact,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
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
  editProfileBtn: {
    flex: 0,
    paddingHorizontal: spacing.large,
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

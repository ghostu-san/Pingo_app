import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  Platform,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatStore } from '@/store/chat-store';
import { useAuth } from '@/store/auth-store';
import { useProfile } from '@/hooks/useProfile';
import { Avatar } from '@/components/ui/Avatar';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { unregisterPushTokenAsync } from '@/lib/pushNotifications';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { UserStatus } from '@/types';

// ─── Dock-style animated status pill strip ───────────────────────────────────
const STATUSES: UserStatus[] = ['online', 'away', 'busy', 'offline'];
const STATUS_DOT_COLORS: Record<UserStatus, string> = {
  online: '#00E5A3',
  away: '#FFD84D',
  busy: '#FF5757',
  offline: '#888888',
};

const DOCK_SPRING = { damping: 18, stiffness: 280, mass: 0.8 };

function StatusPills({
  current,
  onChange,
}: {
  current?: UserStatus;
  onChange: (s: UserStatus) => void;
}) {
  // pilllayouts[i] = left-center of pill i inside the strip
  const pillLayouts = useRef<number[]>([]);
  const pillWidths = useRef<number[]>([]);

  // Animated bubble values — mirror of CustomTabBar
  const bubbleX = useSharedValue(0);
  const bubbleW = useSharedValue(0);
  const bubbleScaleX = useSharedValue(1);
  const bubbleScaleY = useSharedValue(1);

  const activeIndex = current ? STATUSES.indexOf(current) : -1;

  const moveBubble = (toIdx: number) => {
    if (pillLayouts.current[toIdx] === undefined) return;
    const targetX = pillLayouts.current[toIdx];
    const targetW = pillWidths.current[toIdx] ?? 60;
    const prevX = bubbleX.value;

    const distance = Math.abs(targetX - prevX);
    const stretchFactor = Math.min(1.28, 1 + distance / 240);
    const squashFactor = Math.max(0.82, 1 - distance / 400);

    bubbleW.value = targetW;
    bubbleX.value = withSpring(targetX, DOCK_SPRING);
    bubbleScaleX.value = withSequence(
      withTiming(stretchFactor, { duration: 100 }),
      withSpring(1, DOCK_SPRING)
    );
    bubbleScaleY.value = withSequence(
      withTiming(squashFactor, { duration: 100 }),
      withSpring(1, DOCK_SPRING)
    );
  };

  // Move bubble whenever active status changes
  useEffect(() => {
    if (activeIndex >= 0) moveBubble(activeIndex);
  }, [activeIndex]);

  const animatedBubbleStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: 0,
    left: 0,
    width: bubbleW.value,
    height: '100%',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 216, 77, 0.2)',
    borderWidth: 1.5,
    borderColor: themeColors.accent.sunYellow,
    transform: [
      { translateX: bubbleX.value },
      { scaleX: bubbleScaleX.value },
      { scaleY: bubbleScaleY.value },
    ],
  }));

  const handleLayout = (idx: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    pillLayouts.current[idx] = x;
    pillWidths.current[idx] = width;
    // Snap bubble on first measurement of the active pill
    if (idx === activeIndex && bubbleX.value === 0) {
      bubbleX.value = x;
      bubbleW.value = width;
    }
  };

  return (
    <View style={pillStyles.strip}>
      {/* Travelling yellow bubble — renders under the text */}
      <Animated.View style={animatedBubbleStyle} />

      {STATUSES.map((st, idx) => {
        const isActive = idx === activeIndex;
        return (
          <Pressable
            key={st}
            onLayout={handleLayout(idx)}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.selectionAsync().catch(() => {});
              }
              moveBubble(idx);
              onChange(st);
            }}
            style={pillStyles.pill}
          >
            <View
              style={[
                pillStyles.dot,
                { backgroundColor: STATUS_DOT_COLORS[st] },
              ]}
            />
            <Text
              style={[
                pillStyles.label,
                isActive && pillStyles.labelActive,
              ]}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const pillStyles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    position: 'relative',
    alignItems: 'center',
    height: 32,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
    zIndex: 2,
    height: 32,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  label: { color: themeColors.textMuted, fontSize: 12, fontWeight: '600' },
  labelActive: { color: themeColors.accent.sunYellow, fontWeight: '700' },
});
// ─────────────────────────────────────────────────────────────────────────────

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  subtitle?: string;
  isSwitch?: boolean;
  switchValue?: boolean;
  onToggle?: (val: boolean) => void;
  onPress?: () => void;
  rightText?: string;
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon,
  iconColor,
  title,
  subtitle,
  isSwitch = false,
  switchValue = false,
  onToggle,
  onPress,
  rightText,
}) => (
  <Pressable onPress={onPress} style={styles.settingRow}>
    <View style={[styles.iconBox, { backgroundColor: iconColor }]}>
      <Ionicons name={icon} size={18} color="#111111" />
    </View>

    <View style={styles.settingText}>
      <Text style={styles.settingTitle}>{title}</Text>
      {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
    </View>

    {rightText && <Text style={styles.rightText}>{rightText}</Text>}

    {isSwitch ? (
      <Switch
        value={switchValue}
        onValueChange={(val) => {
          if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          }
          onToggle?.(val);
        }}
        trackColor={{ false: themeColors.surfaceSoft, true: themeColors.accent.sunYellow }}
        thumbColor="#FFFFFF"
      />
    ) : (
      <Ionicons name="chevron-forward" size={18} color={themeColors.textMuted} />
    )}
  </Pressable>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { currentUser } = useChatStore();

  const userProfile = profile || currentUser;

  // Feature Toggles State
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [typingIndicators, setTypingIndicators] = useState(true);
  const [autoDownload, setAutoDownload] = useState(true);
  const [cacheSize, setCacheSize] = useState('14.8 MB');

  // Modal State
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleChangeAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Please allow access to your photo library to change your profile picture.'
        );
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
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          }
        } catch {
          Alert.alert('Upload failed', 'Could not update your profile picture. Please try again.');
        } finally {
          setIsUploadingAvatar(false);
        }
      }
    } catch {
      Alert.alert('Error', 'Something went wrong when picking an image.');
    }
  };

  const openEditModal = () => {
    if (userProfile) {
      setEditName(userProfile.name || '');
      setEditUsername(userProfile.username || '');
      setEditBio(userProfile.bio || '');
      setIsEditModalVisible(true);
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: editName.trim(),
        username: editUsername.trim().toLowerCase(),
        bio: editBio.trim(),
      });
      setIsEditModalVisible(false);
      Alert.alert('Profile updated', 'Your profile changes have been saved.');
    } catch {
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleStatusChange = async (status: UserStatus) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    await updateProfile({ status });
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'Are you sure you want to clear temporary image and media cache?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setCacheSize('0.0 MB');
            Alert.alert('Cache Cleared', 'Temporary media cache has been cleared.');
          },
        },
      ]
    );
  };

  const handleReportFeedback = () => {
    Alert.alert('Send Feedback', 'Thank you for testing Pingo Messenger! You can report issues directly to our GitHub repository.');
  };

  const handleLogOut = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of Pingo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
              if (projectId) {
                const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
                if (token) {
                  await unregisterPushTokenAsync(token);
                }
              }
            } catch {
              // ignore
            }
            await signOut();
            router.replace('/auth');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        {userProfile && (
          <View style={styles.profileCard}>
            <View style={styles.profileHeaderRow}>
              {/* Tappable avatar with camera badge */}
              <Pressable onPress={handleChangeAvatar} style={styles.avatarWrapper}>
                <Avatar
                  uri={userProfile.avatar}
                  name={userProfile.name}
                  size={64}
                  accentColor={userProfile.accentColor}
                />
                {isUploadingAvatar ? (
                  <View style={styles.avatarUploadingOverlay}>
                    <ActivityIndicator size="small" color="#ffffff" />
                  </View>
                ) : (
                  <View style={styles.cameraBadge}>
                    <Ionicons name="camera" size={12} color="#111111" />
                  </View>
                )}
              </Pressable>

              <Pressable onPress={openEditModal} style={styles.profileInfo}>
                <Text style={styles.profileName}>{userProfile.name}</Text>
                <Text style={styles.profileHandle}>@{userProfile.username || 'username'}</Text>
                <Text style={styles.profileEmail}>{session?.user?.email}</Text>
              </Pressable>
              <Pressable onPress={openEditModal}>
                <Ionicons name="create-outline" size={22} color={themeColors.accent.sunYellow} />
              </Pressable>
            </View>

            {/* Status Pills — dock-style animated bubble */}
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>STATUS:</Text>
              <StatusPills
                current={userProfile.status as UserStatus}
                onChange={handleStatusChange}
              />
            </View>
          </View>
        )}

        {/* ACCOUNT */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>ACCOUNT</Text>
          <View style={styles.cardGroup}>
            <SettingRow
              icon="person-outline"
              iconColor={themeColors.accent.sunYellow}
              title="Edit Profile"
              subtitle="Name, username & bio"
              onPress={openEditModal}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="mail-outline"
              iconColor={themeColors.accent.lavender}
              title="Email Address"
              subtitle={session?.user?.email || 'Not connected'}
              rightText="Verified"
            />
          </View>
        </View>

        {/* PREFERENCES */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>PREFERENCES & MESSAGING</Text>
          <View style={styles.cardGroup}>
            <SettingRow
              icon="notifications"
              iconColor={themeColors.accent.sunYellow}
              title="Push Notifications"
              subtitle="Messages, calls & mentions"
              isSwitch
              switchValue={notifications}
              onToggle={setNotifications}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="moon"
              iconColor={themeColors.accent.lavender}
              title="Dark Charcoal Mode"
              subtitle="Editorial OLED dark theme"
              isSwitch
              switchValue={darkMode}
              onToggle={setDarkMode}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="phone-portrait-outline"
              iconColor={themeColors.accent.mint}
              title="Haptic Feedback"
              subtitle="Vibrations on taps & actions"
              isSwitch
              switchValue={hapticsEnabled}
              onToggle={setHapticsEnabled}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="checkmark-done"
              iconColor={themeColors.accent.cyan}
              title="Read Receipts"
              subtitle="Let others know when you read messages"
              isSwitch
              switchValue={readReceipts}
              onToggle={setReadReceipts}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="ellipsis-horizontal"
              iconColor={themeColors.accent.sunYellow}
              title="Typing Indicators"
              subtitle="Broadcast typing status in chats"
              isSwitch
              switchValue={typingIndicators}
              onToggle={setTypingIndicators}
            />
          </View>
        </View>

        {/* DATA & STORAGE */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>DATA & STORAGE</Text>
          <View style={styles.cardGroup}>
            <SettingRow
              icon="trash-bin-outline"
              iconColor={themeColors.accent.coral}
              title="Clear Media Cache"
              subtitle="Free up temporary disk space"
              rightText={cacheSize}
              onPress={handleClearCache}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="wifi-outline"
              iconColor={themeColors.accent.mint}
              title="Auto-Download Media"
              subtitle="Download photos & files automatically"
              isSwitch
              switchValue={autoDownload}
              onToggle={setAutoDownload}
            />
          </View>
        </View>

        {/* HELP & FEEDBACK */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>SUPPORT & ABOUT</Text>
          <View style={styles.cardGroup}>
            <SettingRow
              icon="chatbubble-ellipses-outline"
              iconColor={themeColors.accent.sunYellow}
              title="Send Feedback"
              subtitle="Report bugs or suggest features"
              onPress={handleReportFeedback}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="information-circle-outline"
              iconColor={themeColors.accent.cyan}
              title="Pingo Version"
              subtitle="Expo SDK 54 • Hermes"
              rightText="v1.0.0"
            />
          </View>
        </View>

        {/* LOGOUT */}
        <Pressable onPress={handleLogOut} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={20} color={themeColors.semantic.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={isEditModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable onPress={() => setIsEditModalVisible(false)}>
                <Ionicons name="close" size={24} color={themeColors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>DISPLAY NAME</Text>
              <TextInput
                style={styles.modalInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter display name"
                placeholderTextColor={themeColors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>USERNAME</Text>
              <TextInput
                style={styles.modalInput}
                value={editUsername}
                onChangeText={setEditUsername}
                placeholder="Enter username"
                placeholderTextColor={themeColors.textMuted}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>BIO</Text>
              <TextInput
                style={[styles.modalInput, styles.bioInput]}
                value={editBio}
                onChangeText={setEditBio}
                placeholder="Write a short bio..."
                placeholderTextColor={themeColors.textMuted}
                multiline
                numberOfLines={3}
              />
            </View>

            <Pressable onPress={handleSaveProfile} style={styles.saveBtn} disabled={isSavingProfile}>
              {isSavingProfile ? (
                <ActivityIndicator color="#111111" />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: themeColors.bg },
  header: { paddingHorizontal: spacing.standard, paddingVertical: spacing.tight },
  headerTitle: { color: themeColors.textPrimary, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  scrollContent: { paddingBottom: 100 },
  profileCard: {
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    marginVertical: spacing.compact,
    padding: spacing.standard,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  profileHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { position: 'relative', marginRight: spacing.compact },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: themeColors.accent.sunYellow,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: themeColors.surface,
  },
  avatarUploadingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: { flex: 1 },
  profileName: { color: themeColors.textPrimary, fontSize: 18, fontWeight: '800' },
  profileHandle: { color: themeColors.textMuted, fontSize: 14 },
  profileEmail: { color: themeColors.textSecondary, fontSize: 12, marginTop: 2 },
  statusRow: {
    marginTop: spacing.compact,
    paddingTop: spacing.tight,
    borderTopWidth: 1,
    borderTopColor: themeColors.surfaceSoft,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  statusLabel: { color: themeColors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginRight: 8 },
  section: { marginTop: spacing.compact },
  sectionHeader: { color: themeColors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginHorizontal: spacing.standard, marginBottom: spacing.tight },
  cardGroup: { backgroundColor: themeColors.surface, marginHorizontal: spacing.standard, borderRadius: radius.card, borderWidth: 1, borderColor: themeColors.surfaceSoft, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.standard, paddingVertical: 14 },
  iconBox: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginRight: spacing.compact },
  settingText: { flex: 1 },
  settingTitle: { color: themeColors.textPrimary, fontSize: 15, fontWeight: '600' },
  settingSubtitle: { color: themeColors.textSecondary, fontSize: 12, marginTop: 1 },
  rightText: { color: themeColors.textMuted, fontSize: 13, marginRight: 8, fontWeight: '500' },
  divider: { height: 1, backgroundColor: themeColors.surfaceSoft, marginLeft: 56 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 104, 104, 0.12)', marginHorizontal: spacing.standard, marginTop: spacing.section, paddingVertical: 14, borderRadius: radius.card, gap: spacing.tight },
  logoutText: { color: themeColors.semantic.error, fontSize: 15, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: themeColors.surface, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card, padding: spacing.standard, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.standard },
  modalTitle: { color: themeColors.textPrimary, fontSize: 20, fontWeight: '800' },
  inputGroup: { marginBottom: spacing.compact },
  inputLabel: { color: themeColors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: 6 },
  modalInput: { backgroundColor: themeColors.surfaceElevated, color: themeColors.textPrimary, borderRadius: radius.input, paddingHorizontal: spacing.compact, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: themeColors.surfaceSoft },
  bioInput: { height: 80, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: themeColors.accent.sunYellow, borderRadius: radius.button, paddingVertical: 14, alignItems: 'center', marginTop: spacing.compact },
  saveBtnText: { color: '#111111', fontSize: 16, fontWeight: '800' },
});

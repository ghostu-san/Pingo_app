import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatStore } from '@/store/chat-store';
import { Avatar } from '@/components/ui/Avatar';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  subtitle?: string;
  isSwitch?: boolean;
  switchValue?: boolean;
  onToggle?: (val: boolean) => void;
  onPress?: () => void;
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
}) => (
  <Pressable onPress={onPress} style={styles.settingRow}>
    <View style={[styles.iconBox, { backgroundColor: iconColor }]}>
      <Ionicons name={icon} size={20} color="#111111" />
    </View>

    <View style={styles.settingText}>
      <Text style={styles.settingTitle}>{title}</Text>
      {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
    </View>

    {isSwitch ? (
      <Switch
        value={switchValue}
        onValueChange={onToggle}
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
  const { currentUser } = useChatStore();
  const [notifications, setNotifications] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(true);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <Pressable onPress={() => router.push(`/profile/${currentUser.id}` as const)} style={styles.profileCard}>
          <Avatar
            uri={currentUser.avatar}
            name={currentUser.name}
            size={68}
            accentColor={currentUser.accentColor}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{currentUser.name}</Text>
            <Text style={styles.profileHandle}>@{currentUser.username}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{currentUser.customStatus || 'Online'}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={themeColors.textMuted} />
        </Pressable>

        {/* Section 1: Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>PREFERENCES</Text>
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
          </View>
        </View>

        {/* Section 2: Privacy & Security */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>PRIVACY & SECURITY</Text>
          <View style={styles.cardGroup}>
            <SettingRow
              icon="shield-checkmark"
              iconColor={themeColors.accent.mint}
              title="Privacy"
              subtitle="Last seen, status, read receipts"
            />
            <View style={styles.divider} />
            <SettingRow
              icon="lock-closed"
              iconColor={themeColors.accent.cyan}
              title="Security & Auth"
              subtitle="Supabase RLS & sessions"
            />
            <View style={styles.divider} />
            <SettingRow
              icon="ban"
              iconColor={themeColors.accent.coral}
              title="Blocked Users"
              subtitle="0 blocked contacts"
            />
          </View>
        </View>

        {/* Section 3: Data & Storage */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>DATA & STORAGE</Text>
          <View style={styles.cardGroup}>
            <SettingRow
              icon="folder"
              iconColor={themeColors.accent.peach}
              title="Data Usage"
              subtitle="142 MB cached media"
            />
            <View style={styles.divider} />
            <SettingRow
              icon="help-circle"
              iconColor={themeColors.accent.pink}
              title="Help & Support"
              subtitle="FAQ, design notes & feedback"
            />
          </View>
        </View>

        {/* Log Out */}
        <Pressable onPress={() => router.push('/auth')} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={20} color={themeColors.semantic.error} />
          <Text style={styles.logoutText}>Log Out / Switch Account</Text>
        </Pressable>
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
    paddingHorizontal: spacing.standard,
    paddingVertical: spacing.tight,
  },
  headerTitle: {
    color: themeColors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    marginVertical: spacing.compact,
    padding: spacing.standard,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  profileInfo: {
    flex: 1,
    marginLeft: spacing.compact,
  },
  profileName: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  profileHandle: {
    color: themeColors.textMuted,
    fontSize: 14,
    marginBottom: 4,
  },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 216, 77, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  statusText: {
    color: themeColors.accent.sunYellow,
    fontSize: 11,
    fontWeight: '700',
  },
  section: {
    marginTop: spacing.compact,
  },
  sectionHeader: {
    color: themeColors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: spacing.standard,
    marginBottom: spacing.tight,
  },
  cardGroup: {
    backgroundColor: themeColors.surface,
    marginHorizontal: spacing.standard,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.standard,
    paddingVertical: 14,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.compact,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    color: themeColors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  settingSubtitle: {
    color: themeColors.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: themeColors.surfaceSoft,
    marginLeft: 60,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 104, 104, 0.12)',
    marginHorizontal: spacing.standard,
    marginTop: spacing.section,
    paddingVertical: 14,
    borderRadius: radius.card,
    gap: spacing.tight,
  },
  logoutText: {
    color: themeColors.semantic.error,
    fontSize: 15,
    fontWeight: '700',
  },
});

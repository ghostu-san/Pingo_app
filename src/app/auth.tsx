import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

export default function AuthScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.heroBanner}>
        <View style={styles.logoBadge}>
          <Ionicons name="chatbubbles" size={38} color="#111111" />
        </View>
        <Text style={styles.appTitle}>Messenger</Text>
        <Text style={styles.tagline}>
          Expressive conversations, soft pastel surfaces & playful motion.
        </Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formHeader}>{isSignUp ? 'Create Account' : 'Welcome Back'}</Text>

        <View style={styles.inputBox}>
          <Ionicons name="mail-outline" size={20} color={themeColors.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Email address"
            placeholderTextColor={themeColors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputBox}>
          <Ionicons name="lock-closed-outline" size={20} color={themeColors.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={themeColors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <Pressable onPress={handleAuth} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>
            {isSignUp ? 'Get Started' : 'Log In'}
          </Text>
        </Pressable>

        <Pressable onPress={() => setIsSignUp(!isSignUp)} style={styles.toggleBtn}>
          <Text style={styles.toggleText}>
            {isSignUp
              ? 'Already have an account? Log In'
              : "Don't have an account? Sign Up"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.bg,
    justifyContent: 'center',
    paddingHorizontal: spacing.standard,
  },
  heroBanner: {
    alignItems: 'center',
    marginBottom: spacing.large,
  },
  logoBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: themeColors.accent.sunYellow,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.compact,
  },
  appTitle: {
    color: themeColors.textPrimary,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  tagline: {
    color: themeColors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
    marginTop: 6,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: themeColors.surface,
    padding: spacing.standard,
    borderRadius: radius.panel,
    borderWidth: 1,
    borderColor: themeColors.surfaceSoft,
  },
  formHeader: {
    color: themeColors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: spacing.standard,
    textAlign: 'center',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surfaceElevated,
    borderRadius: radius.input,
    paddingHorizontal: spacing.compact,
    height: 48,
    marginBottom: spacing.compact,
    gap: spacing.tight,
  },
  input: {
    flex: 1,
    color: themeColors.textPrimary,
    fontSize: 15,
  },
  primaryBtn: {
    backgroundColor: themeColors.accent.sunYellow,
    height: 48,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.compact,
  },
  primaryBtnText: {
    color: '#111111',
    fontSize: 16,
    fontWeight: '800',
  },
  toggleBtn: {
    marginTop: spacing.standard,
    alignItems: 'center',
  },
  toggleText: {
    color: themeColors.accent.lavender,
    fontSize: 13,
    fontWeight: '600',
  },
});

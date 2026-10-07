import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { themeColors, radius, spacing } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/store/auth-store';

export default function AuthScreen() {
  const router = useRouter();
  const { signIn, signUp } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAuth = async () => {
    setStatusMessage(null);
    if (!email || !password) {
      setStatusMessage({ type: 'error', text: 'Please enter your email and password.' });
      return;
    }
    if (isSignUp && !displayName) {
      setStatusMessage({ type: 'error', text: 'Please enter your display name.' });
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await signUp(email.trim(), password, displayName.trim());
        if (error) {
          setStatusMessage({ type: 'error', text: error.message });
          Alert.alert('Sign up failed', error.message);
        } else {
          const msg = '🎉 Account created successfully! Please log in to your new account.';
          setStatusMessage({ type: 'success', text: msg });
          setIsSignUp(false);
          Alert.alert(
            'Account Created!',
            'Your account has been created successfully. Please log in with your email and password.',
            [{ text: 'OK' }]
          );
        }
      } else {
        const { error } = await signIn(email.trim(), password);
        if (error) {
          setStatusMessage({ type: 'error', text: error.message });
          Alert.alert('Login failed', error.message);
        } else {
          router.replace('/(tabs)');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={styles.heroBanner}>
            <View style={styles.logoBadge}>
              <Ionicons name="chatbubbles" size={38} color="#111111" />
            </View>
            <Text style={styles.appTitle}>Pingo</Text>
            <Text style={styles.tagline}>
              Expressive conversations, soft pastel surfaces & playful motion.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            <Text style={styles.formHeader}>
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </Text>

            {statusMessage && (
              <View
                style={[
                  styles.statusBanner,
                  statusMessage.type === 'success'
                    ? styles.statusSuccess
                    : styles.statusError,
                ]}
              >
                <Ionicons
                  name={
                    statusMessage.type === 'success'
                      ? 'checkmark-circle-outline'
                      : 'alert-circle-outline'
                  }
                  size={20}
                  color={
                    statusMessage.type === 'success'
                      ? '#10B981'
                      : themeColors.semantic.error
                  }
                />
                <Text
                  style={[
                    styles.statusText,
                    statusMessage.type === 'success'
                      ? styles.statusTextSuccess
                      : styles.statusTextError,
                  ]}
                >
                  {statusMessage.text}
                </Text>
              </View>
            )}

            {isSignUp && (
              <View style={styles.inputBox}>
                <Ionicons name="person-outline" size={20} color={themeColors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Display name"
                  placeholderTextColor={themeColors.textMuted}
                  value={displayName}
                  onChangeText={setDisplayName}
                  autoCapitalize="words"
                />
              </View>
            )}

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
                autoCorrect={false}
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
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={themeColors.textMuted}
                />
              </Pressable>
            </View>

            <Pressable
              onPress={handleAuth}
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#111" />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {isSignUp ? 'Get Started' : 'Log In'}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => {
                setStatusMessage(null);
                setIsSignUp(!isSignUp);
              }}
              style={styles.toggleBtn}
            >
              <Text style={styles.toggleText}>
                {isSignUp
                  ? 'Already have an account? Log In'
                  : "Don't have an account? Sign Up"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.bg,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.standard,
    paddingVertical: spacing.large,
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
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
    padding: spacing.compact,
    borderRadius: radius.card,
    marginBottom: spacing.compact,
    borderWidth: 1,
  },
  statusSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusError: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  statusTextSuccess: {
    color: '#059669',
  },
  statusTextError: {
    color: themeColors.semantic.error,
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

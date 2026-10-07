import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ChatProvider, useChatStore } from '@/store/chat-store';
import { AuthProvider, useAuth } from '@/store/auth-store';
import { themeColors } from '@/theme/tokens';
import { PingoSplashScreen } from '@/components/ui/PingoSplashScreen';
import { setupNotificationListeners, registerForPushNotificationsAsync } from '@/lib/pushNotifications';

SplashScreen.preventAutoHideAsync();

/** Redirects to /auth if no session, to /(tabs) if logged in */
function AuthGate() {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === 'auth';
    if (!session && !inAuthGroup) {
      router.replace('/auth');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, isLoading, segments]);

  return null;
}

function MainContent() {
  const [showSplash, setShowSplash] = useState(true);
  const { setSplashFinished, activeChatId } = useChatStore();
  const { session } = useAuth();

  useEffect(() => {
    if (session) {
      registerForPushNotificationsAsync();
    }
  }, [session]);

  useEffect(() => {
    const cleanup = setupNotificationListeners(activeChatId);
    return cleanup;
  }, [activeChatId]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <AuthGate />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: themeColors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="chat/[id]"
          options={{ headerShown: false, animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="story/[id]"
          options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }}
        />
        <Stack.Screen
          name="new-chat"
          options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="profile/[id]"
          options={{ headerShown: false, animation: 'slide_from_right' }}
        />
        <Stack.Screen name="auth" options={{ headerShown: false, animation: 'fade' }} />
      </Stack>

      {showSplash && (
        <PingoSplashScreen
          onFinish={() => {
            setShowSplash(false);
            setSplashFinished(true);
          }}
        />
      )}
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AuthProvider>
          <ChatProvider>
            <MainContent />
          </ChatProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: themeColors.bg },
  container: { flex: 1, backgroundColor: themeColors.bg },
});

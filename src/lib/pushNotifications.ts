import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FFD700',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) return null;
    
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    
    await supabase.rpc('register_push_token', {
      p_token: token,
      p_platform: Platform.OS,
    });
    
    return token;
  } catch (error) {
    return null;
  }
}

export async function unregisterPushTokenAsync(token: string) {
  try {
    await supabase.rpc('unregister_push_token', { p_token: token });
  } catch {
    // ignore
  }
}

export function setupNotificationListeners(activeChatId: string | null) {
  if (Platform.OS === 'web') return () => {};

  const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
    const data = response.notification.request.content.data;
    if (data?.chatId) {
      router.push(`/chat/${data.chatId}`);
    }
  });

  Notifications.getLastNotificationResponseAsync().then(response => {
    if (response) {
      const data = response.notification.request.content.data;
      if (data?.chatId) {
        router.push(`/chat/${data.chatId}`);
      }
    }
  });

  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const data = notification.request.content.data;
      const isCurrentChat = data?.chatId === activeChatId;
      return {
        shouldShowAlert: !isCurrentChat,
        shouldPlaySound: !isCurrentChat,
        shouldSetBadge: !isCurrentChat,
        shouldShowBanner: !isCurrentChat,
        shouldShowList: !isCurrentChat,
      };
    },
  });

  return () => {
    if (responseListener && typeof responseListener.remove === 'function') {
      responseListener.remove();
    } else if (typeof (Notifications as any).removeNotificationSubscription === 'function') {
      (Notifications as any).removeNotificationSubscription(responseListener);
    }
  };
}

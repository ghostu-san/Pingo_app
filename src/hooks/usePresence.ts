import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/store/auth-store';

export function usePresence() {
  const { session } = useAuth();
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;

    const setOnline = async () => {
      await supabase.from('profiles').update({
        is_online: true,
        status: 'online',
        last_seen: new Date().toISOString(),
      }).eq('id', userId);
    };

    const setOffline = async () => {
      await supabase.from('profiles').update({
        is_online: false,
        status: 'offline',
        last_seen: new Date().toISOString(),
      }).eq('id', userId);
    };

    let intervalId: ReturnType<typeof setInterval>;

    const handleAppState = (state: AppStateStatus) => {
      if (state === 'active') {
        setOnline();
        intervalId = setInterval(setOnline, 60000);
      } else {
        clearInterval(intervalId);
        setOffline();
      }
    };

    const sub = AppState.addEventListener('change', handleAppState);

    // Initial setup if already active
    if (AppState.currentState === 'active') {
      setOnline();
      intervalId = setInterval(setOnline, 60000);
    }

    return () => {
      sub.remove();
      clearInterval(intervalId);
      setOffline();
    };
  }, [userId]);
}

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/store/auth-store';
import { User, UserStatus } from '@/types';
import { Alert } from 'react-native';
import { uploadAvatar } from '@/lib/uploadChatMedia'; // Assuming uploadAvatar uses similar logic or we will create it

interface ProfileRow {
  id: string;
  display_name: string;
  username: string | null;
  avatar_url: string | null;
  status: string | null;
  bio: string | null;
  accent_color: string | null;
  is_online: boolean | null;
  last_seen: string | null;
  created_at: string | null;
}

function mapProfile(p: ProfileRow): User {
  return {
    id: p.id,
    name: p.display_name,
    username: p.username ?? '',
    avatar: p.avatar_url ?? '',
    status: (p.status as UserStatus) ?? 'offline',
    bio: p.bio ?? undefined,
    accentColor: p.accent_color ?? '#FFD700',
    isOnline: p.is_online ?? false,
    lastSeen: p.last_seen ?? undefined,
  };
}

export function useProfile(userId?: string) {
  const { session } = useAuth();
  const currentUserId = session?.user.id;
  const targetId = userId || currentUserId;

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!targetId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', targetId)
        .single();
      if (!error && data) {
        setProfile(mapProfile(data as ProfileRow));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [targetId]);

  useEffect(() => {
    fetchProfile();

    if (targetId) {
      const channel = supabase
        .channel(`public:profiles:${targetId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${targetId}` },
          (payload) => {
            setProfile(mapProfile(payload.new as ProfileRow));
          }
        )
        .subscribe();
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [fetchProfile, targetId]);

  const updateProfile = async (fields: Partial<User>) => {
    if (!currentUserId || targetId !== currentUserId) return;
    
    // Client-side validation
    if (fields.username !== undefined) {
      const uname = fields.username.toLowerCase();
      if (!/^[a-z0-9_]{3,30}$/.test(uname)) {
        Alert.alert('Invalid username', 'Username must be 3-30 lowercase letters, numbers, or underscores.');
        return;
      }
      fields.username = uname;
    }
    if (fields.name !== undefined) {
      if (fields.name.length < 1 || fields.name.length > 50) {
        Alert.alert('Invalid name', 'Display name must be 1-50 characters.');
        return;
      }
    }
    if (fields.bio !== undefined && fields.bio.length > 200) {
      Alert.alert('Invalid bio', 'Bio must be under 200 characters.');
      return;
    }

    const updates: Record<string, unknown> = {};
    if (fields.name !== undefined) updates.display_name = fields.name;
    if (fields.username !== undefined) updates.username = fields.username;
    if (fields.bio !== undefined) updates.bio = fields.bio;
    if (fields.accentColor !== undefined) updates.accent_color = fields.accentColor;
    if (fields.status !== undefined) updates.status = fields.status;

    if (fields.avatar && fields.avatar.startsWith('file://')) {
      try {
        const publicUrl = await uploadAvatar(currentUserId, fields.avatar);
        updates.avatar_url = publicUrl;
      } catch (err) {
        Alert.alert('Upload failed', 'Could not upload avatar image.');
        return;
      }
    } else if (fields.avatar !== undefined) {
      updates.avatar_url = fields.avatar;
    }

    if (Object.keys(updates).length === 0) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', currentUserId);
      
      if (error) {
        if (error.code === '23505') {
          Alert.alert('Username already taken', 'Please choose a different username.');
        } else {
          Alert.alert('Update failed', error.message);
        }
      } else {
        // Optimistic update handled by realtime subscription
      }
    } catch (e) {
      Alert.alert('Update failed', 'An unexpected error occurred.');
    }
  };

  return { profile, loading, updateProfile };
}

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User, UserStatus } from '@/types';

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

export function useUserSearch(query: string) {
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
          .limit(20);
        
        if (!error && data) {
          setResults((data as ProfileRow[]).map(mapProfile));
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return { results, loading };
}

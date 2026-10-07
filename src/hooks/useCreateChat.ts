import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/store/auth-store';

const SERVER_ERROR_MAP: Record<string, string> = {
  'group name required': 'Please enter a group name.',
  'pick at least one other member': 'Please select at least one contact.',
  'user not found': 'That user could not be found.',
  'invalid user': 'One or more selected users are invalid.',
};

function friendlyError(raw: string): string {
  const lower = raw.toLowerCase();
  for (const [key, msg] of Object.entries(SERVER_ERROR_MAP)) {
    if (lower.includes(key)) return msg;
  }
  return raw;
}

export function useCreateChat() {
  const { session } = useAuth();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createDirectChat = useCallback(
    async (otherUserId: string): Promise<string | null> => {
      if (!session) return null;
      setCreating(true);
      setError(null);
      try {
        const { data, error: rpcError } = await supabase.rpc(
          'get_or_create_direct_chat',
          { other_user: otherUserId }
        );
        if (rpcError) {
          setError(friendlyError(rpcError.message));
          return null;
        }
        const chatId = data as string;
        router.replace(`/chat/${chatId}`);
        return chatId;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create chat');
        return null;
      } finally {
        setCreating(false);
      }
    },
    [session, router]
  );

  const createGroupChat = useCallback(
    async (name: string, memberIds: string[]): Promise<string | null> => {
      if (!session) return null;
      if (!name.trim()) {
        setError('Please enter a group name.');
        return null;
      }
      if (memberIds.length === 0) {
        setError('Please select at least one contact.');
        return null;
      }
      setCreating(true);
      setError(null);
      try {
        const { data, error: rpcError } = await supabase.rpc(
          'create_group_chat',
          { p_name: name.trim(), p_member_ids: memberIds }
        );
        if (rpcError) {
          setError(friendlyError(rpcError.message));
          return null;
        }
        const chatId = data as string;
        router.replace(`/chat/${chatId}`);
        return chatId;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create group');
        return null;
      } finally {
        setCreating(false);
      }
    },
    [session, router]
  );

  return { createDirectChat, createGroupChat, creating, error };
}

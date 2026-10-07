import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/store/auth-store';
import { Chat, Message, User, UserStatus } from '@/types';

// ─── Raw DB shapes ────────────────────────────────────────────────────────────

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

interface MessageRow {
  id: string;
  chat_id: string;
  sender_id: string;
  text: string | null;
  type: string;
  status: string;
  attachment: unknown | null;
  reactions: unknown | null;
  reply_to_message_id: string | null;
  is_pinned: boolean | null;
  created_at: string;
}

interface ChatListItem {
  id: string;
  type: 'direct' | 'group';
  name: string | null;
  avatar_url: string | null;
  updated_at: string;
  participants: ProfileRow[];
  last_message: MessageRow | null;
  unread_count: number;
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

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

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function mapMessage(row: MessageRow): Message {
  const reactions = Array.isArray(row.reactions) ? row.reactions as Message['reactions'] : [];
  return {
    id: row.id,
    chatId: row.chat_id,
    senderId: row.sender_id,
    text: row.text ?? undefined,
    type: row.type as Message['type'],
    timestamp: formatTimestamp(row.created_at),
    status: row.status as Message['status'],
    reactions,
    replyToMessageId: row.reply_to_message_id ?? undefined,
    isPinned: row.is_pinned ?? false,
    attachment: row.attachment as Message['attachment'],
  };
}

function isChatListItem(item: unknown): item is ChatListItem {
  return (
    typeof item === 'object' &&
    item !== null &&
    'id' in item &&
    'type' in item &&
    'participants' in item
  );
}

function mapChatListItem(item: ChatListItem): Chat {
  return {
    id: item.id,
    type: item.type,
    name: item.name ?? undefined,
    avatar: item.avatar_url ?? undefined,
    participants: item.participants.map(mapProfile),
    lastMessage: item.last_message ? mapMessage(item.last_message) : undefined,
    unreadCount: item.unread_count,
    updatedAt: formatTimestamp(item.updated_at),
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useChats() {
  const { session } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchChats = useCallback(async () => {
    if (!session) return;
    setError(null);
    try {
      const { data, error: rpcError } = await supabase.rpc('get_chat_list');
      if (rpcError) {
        setError(rpcError.message);
        return;
      }
      if (!Array.isArray(data)) {
        setChats([]);
        return;
      }
      const mapped = (data as unknown[])
        .filter(isChatListItem)
        .map(mapChatListItem);
      setChats(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chats');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    fetchChats();

    // Realtime: refresh on any new message or membership change
    const channel = supabase
      .channel('chats-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => { fetchChats(); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        () => { fetchChats(); }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_members' },
        () => { fetchChats(); }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [session, fetchChats]);

  return { chats, loading, error, refetch: fetchChats };
}

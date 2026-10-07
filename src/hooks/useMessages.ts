import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/store/auth-store';
import { Message, MessageType, MessageStatus, Attachment } from '@/types';

const MAX_TEXT_LENGTH = 4000;

// ─── Raw DB shape ─────────────────────────────────────────────────────────────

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

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function mapMessage(row: MessageRow): Message {
  const reactions = Array.isArray(row.reactions)
    ? (row.reactions as Message['reactions'])
    : [];
  return {
    id: row.id,
    chatId: row.chat_id,
    senderId: row.sender_id,
    text: row.text ?? undefined,
    type: row.type as MessageType,
    timestamp: formatTimestamp(row.created_at),
    status: row.status as MessageStatus,
    reactions,
    replyToMessageId: row.reply_to_message_id ?? undefined,
    isPinned: row.is_pinned ?? false,
    attachment: row.attachment as Message['attachment'],
  };
}

// ─── Typing presence ─────────────────────────────────────────────────────────

interface TypingPresence {
  user_id: string;
  is_typing: boolean;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useMessages(chatId: string) {
  const { session } = useAuth();
  const currentUserId = session?.user.id;

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);

  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch all messages ───────────────────────────────────────────────────

  const fetchMessages = useCallback(async () => {
    if (!session || !chatId) return;
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });

      if (fetchError) {
        setError(fetchError.message);
        return;
      }
      setMessages(((data ?? []) as MessageRow[]).map(mapMessage));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [session, chatId]);

  // ── Mark delivered via RPC ───────────────────────────────────────────────

  const markDelivered = useCallback(async () => {
    if (!session) return;
    try {
      await supabase.rpc('mark_delivered');
    } catch {
      // non-critical — swallow silently
    }
  }, [session]);

  // ── Mark chat read via RPC ───────────────────────────────────────────────

  const markRead = useCallback(async () => {
    if (!session || !chatId) return;
    try {
      await supabase.rpc('mark_chat_read', { p_chat_id: chatId });
    } catch {
      // non-critical
    }
  }, [session, chatId]);

  // ── Realtime subscription ────────────────────────────────────────────────

  useEffect(() => {
    if (!session || !chatId) return;

    fetchMessages();

    const channel = supabase
      .channel(`messages:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`,
        },
        async (payload) => {
          const newRow = payload.new as MessageRow;
          const newMsg = mapMessage(newRow);
          setMessages((prev) => {
            // Replace optimistic message by matching client id
            const optimisticIdx = prev.findIndex((m) => m.id === newMsg.id);
            if (optimisticIdx !== -1) {
              const updated = [...prev];
              updated[optimisticIdx] = newMsg;
              return updated;
            }
            return [...prev, newMsg];
          });
          // Mark delivered for incoming messages from others
          if (newRow.sender_id !== currentUserId) {
            markDelivered();
            markRead();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const updatedRow = payload.new as MessageRow;
          const updatedMsg = mapMessage(updatedRow);
          setMessages((prev) =>
            prev.map((m) => (m.id === updatedMsg.id ? updatedMsg : m))
          );
        }
      )
      .subscribe();

    channelRef.current = channel;

    // AppState: mark delivered when app comes back to foreground
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        markDelivered();
      }
    };
    const appStateSub = AppState.addEventListener('change', handleAppState);

    // Mark read when entering the chat
    markRead();
    markDelivered();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      appStateSub.remove();
    };
  }, [session, chatId, fetchMessages, markRead, markDelivered, currentUserId]);

  // ── Typing indicators via Realtime Presence ───────────────────────────────

  useEffect(() => {
    if (!session || !chatId || !currentUserId) return;

    const typingChannel = supabase.channel(`typing:${chatId}`, {
      config: { presence: { key: currentUserId } },
    });

    typingChannel.on('presence', { event: 'sync' }, () => {
      const state = typingChannel.presenceState<TypingPresence>();
      const typingIds: string[] = [];

      Object.entries(state).forEach(([key, presences]) => {
        if (Array.isArray(presences) && presences.length > 0) {
          const latest = presences[presences.length - 1] as TypingPresence;
          const uid = latest?.user_id || key;
          if (uid !== currentUserId && latest?.is_typing === true) {
            typingIds.push(uid);
          }
        }
      });

      setTypingUserIds(typingIds);
    });

    typingChannel.subscribe();
    typingChannelRef.current = typingChannel;

    return () => {
      if (typingChannelRef.current) {
        supabase.removeChannel(typingChannelRef.current);
        typingChannelRef.current = null;
      }
    };
  }, [session, chatId, currentUserId]);

  // ── Send message ─────────────────────────────────────────────────────────

  const sendMessage = useCallback(
    async (
      text?: string,
      type: MessageType = 'text',
      attachment?: Attachment,
      replyToMessageId?: string
    ): Promise<void> => {
      if (!session || !currentUserId || !chatId) {
        console.error('[sendMessage] Cannot send message: missing session, currentUserId, or chatId', {
          hasSession: !!session,
          currentUserId,
          chatId,
        });
        return;
      }

      if (type === 'text') {
        if (!text || !text.trim()) return;
        if (text.length > MAX_TEXT_LENGTH) return;
      }

      const clientId = `local_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      // No optimistic UI update — do not show message until insert confirms success or fails
      try {
        const payload: Record<string, unknown> = {
          chat_id: chatId,
          sender_id: currentUserId,
          type,
        };
        if (text) payload.text = text;
        if (attachment) payload.attachment = attachment;
        if (replyToMessageId) payload.reply_to_message_id = replyToMessageId;

        console.log('[sendMessage] Inserting message to Supabase messages table:', payload);

        const { data, error: insertError } = await supabase
          .from('messages')
          .insert(payload)
          .select('*')
          .single();

        if (insertError) {
          console.error('[Supabase Insert Error] Message insert failed:', insertError);

          // Insert failed — show message with visible error indicator
          const failedMsg: Message = {
            id: clientId,
            chatId,
            senderId: currentUserId,
            text,
            type,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'error',
            attachment,
            replyToMessageId,
          };
          setMessages((prev) => {
            if (prev.some((m) => m.id === clientId)) return prev;
            return [...prev, failedMsg];
          });
          return;
        }

        console.log('[Supabase Insert Success] Message inserted successfully:', data);

        if (data) {
          const insertedMsg = mapMessage(data as MessageRow);
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === insertedMsg.id);
            if (exists) {
              return prev.map((m) => (m.id === insertedMsg.id ? insertedMsg : m));
            }
            return [...prev, insertedMsg];
          });
        }
      } catch (err) {
        console.error('[sendMessage Exception] Unexpected error during message insert:', err);

        const failedMsg: Message = {
          id: clientId,
          chatId,
          senderId: currentUserId,
          text,
          type,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'error',
          attachment,
          replyToMessageId,
        };
        setMessages((prev) => {
          if (prev.some((m) => m.id === clientId)) return prev;
          return [...prev, failedMsg];
        });
      }
    },
    [session, currentUserId, chatId]
  );

  // ── Toggle reaction via RPC ───────────────────────────────────────────────

  const toggleReaction = useCallback(
    async (messageId: string, emoji: string): Promise<void> => {
      if (!session) return;
      if (!emoji || emoji.length < 1 || emoji.length > 16) return;

      try {
        const { data, error: rpcError } = await supabase.rpc('toggle_reaction', {
          p_message_id: messageId,
          p_emoji: emoji,
        });

        if (rpcError) return;

        // Apply returned reactions array immediately
        if (Array.isArray(data)) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId
                ? { ...m, reactions: data as Message['reactions'] }
                : m
            )
          );
        }
      } catch {
        // swallow — realtime UPDATE will correct state
      }
    },
    [session]
  );

  // ── Pin / unpin ───────────────────────────────────────────────────────────

  const setPinned = useCallback(
    async (messageId: string, pinned: boolean): Promise<void> => {
      if (!session) return;
      try {
        await supabase
          .from('messages')
          .update({ is_pinned: pinned })
          .eq('id', messageId);
      } catch {
        // non-critical
      }
    },
    [session]
  );

  // ── Broadcast typing ──────────────────────────────────────────────────────

  const lastTypingStatusRef = useRef<boolean>(false);

  const sendTyping = useCallback(
    (isTyping: boolean = true) => {
      if (!typingChannelRef.current || !currentUserId) return;

      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);

      if (lastTypingStatusRef.current !== isTyping) {
        typingChannelRef.current.track({ user_id: currentUserId, is_typing: isTyping });
        lastTypingStatusRef.current = isTyping;
      }

      if (isTyping) {
        typingTimerRef.current = setTimeout(() => {
          if (lastTypingStatusRef.current !== false) {
            typingChannelRef.current?.track({ user_id: currentUserId, is_typing: false });
            lastTypingStatusRef.current = false;
          }
        }, 2500);
      }
    },
    [currentUserId]
  );

  return {
    messages,
    loading,
    error,
    typingUserIds,
    sendMessage,
    toggleReaction,
    setPinned,
    sendTyping,
    markRead,
    refetch: fetchMessages,
  };
}

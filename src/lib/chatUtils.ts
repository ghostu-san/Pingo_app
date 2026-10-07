import { Chat, User } from '@/types';

/**
 * Finds the other participant in a direct chat (the one whose ID does not match currentUserId).
 */
export function getOtherParticipant(chat: Chat, currentUserId?: string): User | undefined {
  if (!chat || !chat.participants || chat.participants.length === 0) {
    return undefined;
  }
  return chat.participants.find((p) => p.id !== currentUserId) || chat.participants[0];
}

/**
 * Gets the display name for a chat.
 * For 'direct' chats, returns the other participant's display_name.
 * For 'group' chats, returns the chat's name field.
 */
export function getChatDisplayName(chat: Chat, currentUserId?: string): string {
  if (!chat) return 'Chat';
  if (chat.type === 'direct') {
    const other = getOtherParticipant(chat, currentUserId);
    return other?.name || 'Chat';
  }
  return chat.name || 'Group Chat';
}

/**
 * Gets the avatar URL for a chat.
 * For 'direct' chats, returns the other participant's avatar_url.
 * For 'group' chats, returns the chat's avatar field (falling back to participant avatar if unset).
 */
export function getChatAvatar(chat: Chat, currentUserId?: string): string | undefined {
  if (!chat) return undefined;
  if (chat.type === 'direct') {
    const other = getOtherParticipant(chat, currentUserId);
    return other?.avatar || undefined;
  }
  return chat.avatar || getOtherParticipant(chat, currentUserId)?.avatar || undefined;
}

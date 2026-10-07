export type UserStatus = 'online' | 'offline' | 'away' | 'busy';

export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  status: UserStatus;
  customStatus?: string;
  bio?: string;
  accentColor: string;
  isOnline: boolean;
  lastSeen?: string;
}

export type MessageType = 'text' | 'image' | 'voice' | 'file' | 'location' | 'sticker';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error';

export interface Reaction {
  emoji: string;
  count: number;
  users: string[]; // user IDs
}

export interface Attachment {
  type?: MessageType;
  url?: string;
  path?: string;    // raw storage path for signed URL re-generation
  name?: string;
  size?: string;
  mimeType?: string;
  duration?: number; // for voice/video in seconds
  waveform?: number[];
  width?: number;
  height?: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text?: string;
  type: MessageType;
  timestamp: string;
  status: MessageStatus;
  reactions?: Reaction[];
  replyToMessageId?: string;
  replyToSnippet?: string;
  attachment?: Attachment;
  isPinned?: boolean;
}

export interface Chat {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  avatar?: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  draftText?: string;
  updatedAt: string;
}

export interface Story {
  id: string;
  userId: string;
  user: User;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  duration: number; // in seconds
  timestamp: string;
  isSeen: boolean;
  viewersCount?: number;
}

export type CallType = 'voice' | 'video';
export type CallDirection = 'incoming' | 'outgoing' | 'missed';

export interface CallLog {
  id: string;
  user: User;
  type: CallType;
  direction: CallDirection;
  timestamp: string;
  duration?: string;
}

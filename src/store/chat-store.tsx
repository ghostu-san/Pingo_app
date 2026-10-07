import React, { createContext, useContext, useState, useEffect } from 'react';
import { Chat, User, Story, CallLog } from '@/types';
import { useChats } from '@/hooks/useChats';
import { useProfile } from '@/hooks/useProfile';
import { usePresence } from '@/hooks/usePresence';

interface ChatContextType {
  currentUser: User | null;
  chats: Chat[];
  stories: Story[];
  calls: CallLog[];
  activeChatId: string | null;
  isSplashFinished: boolean;
  chatsAnimationKey: number;
  setSplashFinished: (finished: boolean) => void;
  triggerChatsFallAnimation: () => void;
  setActiveChatId: (id: string | null) => void;
  markChatAsRead: (chatId: string) => void;
  createNewChat: (userIds: string[]) => string;
  markStorySeen: (storyId: string) => void;
  refetchChats: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Real hooks
  const { profile: currentUser } = useProfile();
  const { chats, refetch: refetchChats } = useChats();
  
  usePresence(); // heartbeat

  // Mock data for unused sections for now
  const [stories] = useState<Story[]>([]);
  const [calls] = useState<CallLog[]>([]);

  // State
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isSplashFinished, setIsSplashFinished] = useState<boolean>(false);
  const [chatsAnimationKey, setChatsAnimationKey] = useState<number>(0);

  const setSplashFinished = (finished: boolean) => {
    setIsSplashFinished(finished);
    setChatsAnimationKey((prev) => prev + 1);
  };

  const triggerChatsFallAnimation = () => {
    setChatsAnimationKey((prev) => prev + 1);
  };

  const markChatAsRead = (chatId: string) => {
    // handled by useMessages / RPC in active chat
  };

  const createNewChat = (userIds: string[]) => {
    return userIds[0] || '';
  };

  const markStorySeen = (storyId: string) => {
    // handled when stories feature is connected
  };

  return (
    <ChatContext.Provider
      value={{
        currentUser,
        chats,
        stories,
        calls,
        activeChatId,
        isSplashFinished,
        chatsAnimationKey,
        setSplashFinished,
        triggerChatsFallAnimation,
        setActiveChatId,
        markChatAsRead,
        createNewChat,
        markStorySeen,
        refetchChats,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatStore = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatStore must be used within a ChatProvider');
  }
  return context;
};

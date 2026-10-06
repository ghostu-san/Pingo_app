import React, { createContext, useContext, useState } from 'react';
import { Chat, Message, User, Story, CallLog, MessageType, Attachment } from '@/types';
import { MOCK_CHATS, MOCK_MESSAGES, MOCK_USERS, MOCK_STORIES, MOCK_CALLS, CURRENT_USER } from '@/mock/data';

interface ChatContextType {
  currentUser: User;
  chats: Chat[];
  messages: Record<string, Message[]>;
  stories: Story[];
  calls: CallLog[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  sendMessage: (chatId: string, text?: string, type?: MessageType, attachment?: Attachment) => void;
  toggleReaction: (chatId: string, messageId: string, emoji: string) => void;
  markChatAsRead: (chatId: string) => void;
  createNewChat: (participantUserIds: string[], groupName?: string) => string;
  addStory: (mediaUrl: string, caption?: string) => void;
  markStorySeen: (storyId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser] = useState<User>(CURRENT_USER);
  const [chats, setChats] = useState<Chat[]>(MOCK_CHATS);
  const [messages, setMessages] = useState<Record<string, Message[]>>(MOCK_MESSAGES);
  const [stories, setStories] = useState<Story[]>(MOCK_STORIES);
  const [calls] = useState<CallLog[]>(MOCK_CALLS);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const sendMessage = (chatId: string, text?: string, type: MessageType = 'text', attachment?: Attachment) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      chatId,
      senderId: currentUser.id,
      text,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
      attachment,
    };

    setMessages((prev) => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), newMessage],
    }));

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: newMessage,
              updatedAt: newMessage.timestamp,
            }
          : c
      )
    );
  };

  const toggleReaction = (chatId: string, messageId: string, emoji: string) => {
    setMessages((prev) => {
      const chatMsgs = prev[chatId] || [];
      const updated = chatMsgs.map((msg) => {
        if (msg.id !== messageId) return msg;

        const reactions = msg.reactions ? [...msg.reactions] : [];
        const existingIdx = reactions.findIndex((r) => r.emoji === emoji);

        if (existingIdx >= 0) {
          const userIdx = reactions[existingIdx].users.indexOf(currentUser.id);
          if (userIdx >= 0) {
            reactions[existingIdx].users.splice(userIdx, 1);
            reactions[existingIdx].count -= 1;
            if (reactions[existingIdx].count <= 0) {
              reactions.splice(existingIdx, 1);
            }
          } else {
            reactions[existingIdx].users.push(currentUser.id);
            reactions[existingIdx].count += 1;
          }
        } else {
          reactions.push({ emoji, count: 1, users: [currentUser.id] });
        }

        return { ...msg, reactions };
      });

      return { ...prev, [chatId]: updated };
    });
  };

  const markChatAsRead = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const createNewChat = (participantUserIds: string[], groupName?: string): string => {
    const newId = `chat_${Date.now()}`;
    const participants = participantUserIds.map((id) => MOCK_USERS[id] || CURRENT_USER);
    const newChat: Chat = {
      id: newId,
      type: participantUserIds.length > 1 ? 'group' : 'direct',
      name: groupName,
      participants,
      unreadCount: 0,
      updatedAt: 'Just now',
    };

    setChats((prev) => [newChat, ...prev]);
    setMessages((prev) => ({ ...prev, [newId]: [] }));
    return newId;
  };

  const addStory = (mediaUrl: string, caption?: string) => {
    const newStory: Story = {
      id: `story_${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      mediaUrl,
      mediaType: 'image',
      caption,
      duration: 5,
      timestamp: 'Just now',
      isSeen: true,
    };
    setStories((prev) => [newStory, ...prev]);
  };

  const markStorySeen = (storyId: string) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, isSeen: true } : s))
    );
  };

  return (
    <ChatContext.Provider
      value={{
        currentUser,
        chats,
        messages,
        stories,
        calls,
        activeChatId,
        setActiveChatId,
        sendMessage,
        toggleReaction,
        markChatAsRead,
        createNewChat,
        addStory,
        markStorySeen,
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

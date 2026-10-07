import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChatStore } from '@/store/chat-store';
import { useMessages } from '@/hooks/useMessages';
import { uploadChatMedia } from '@/lib/uploadChatMedia';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { Composer } from '@/components/chat/Composer';
import { AttachmentSheet } from '@/components/chat/AttachmentSheet';
import { ReactionPicker } from '@/components/chat/ReactionPicker';
import { StickerPicker } from '@/components/chat/StickerPicker';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { Message } from '@/types';
import { themeColors, spacing } from '@/theme/tokens';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chatId = id as string;
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);

  const { chats, currentUser, setActiveChatId } = useChatStore();
  const chat = chats.find((c) => c.id === chatId);

  const {
    messages,
    typingUserIds,
    sendMessage,
    toggleReaction,
    setPinned,
    sendTyping
  } = useMessages(chatId);

  useEffect(() => {
    setActiveChatId(chatId);
    return () => setActiveChatId(null);
  }, [chatId, setActiveChatId]);

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showAttachmentSheet, setShowAttachmentSheet] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);

  const participant = chat?.participants.find((p) => p.id !== currentUser?.id) || {
    id: undefined as string | undefined,
    name: 'Conversation',
    avatar: undefined,
    isOnline: false,
    accentColor: themeColors.accent.sunYellow,
  };

  const displayName = chat?.name || participant.name;

  const handleSendText = (text: string) => {
    if (!chatId) return;
    sendMessage(text, 'text');
    sendTyping(); // just for tracking if typing occurs
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleUploadAttachment = async (localUri: string, mimeType: string, type: Message['type'], extra?: any) => {
    if (!chatId || !currentUser) return;
    try {
      const url = await uploadChatMedia(chatId, currentUser.id, localUri, mimeType);
      await sendMessage(undefined, type, { type, url, ...extra });
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e: any) {
      Alert.alert('Upload Failed', e.message);
    }
  };

  // Mocked for attachment selection
  const handleSelectAttachment = (type: string) => {
    if (!chatId) return;
    if (type === 'gallery' || type === 'camera') {
      // In a real app we'd use expo-image-picker here
      sendMessage('Shared photo', 'image', {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=800&auto=format&fit=crop',
      });
    } else if (type === 'file') {
      sendMessage('Shared file', 'file', {
        type: 'file',
        url: 'https://example.com/doc.pdf',
        name: 'Document.pdf',
        size: '1.2 MB',
      });
    } else {
      sendMessage(`Shared ${type} attachment`, 'text');
    }
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleSendVoice = () => {
    // In a real app we'd record audio and upload using handleUploadAttachment
    sendMessage(undefined, 'voice', {
      type: 'voice',
      url: 'mock_audio_url',
      duration: 10,
      waveform: [25, 50, 75, 100, 60, 80, 40, 70, 30, 90, 45],
    });
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleSelectSticker = (sticker: string) => {
    sendMessage(sticker, 'sticker');
    setShowStickerPicker(false);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleReactionSelect = (emoji: string) => {
    if (chatId && selectedMessage) {
      toggleReaction(selectedMessage.id, emoji);
    }
  };

  const handlePin = () => {
    if (selectedMessage) {
      setPinned(selectedMessage.id, !selectedMessage.isPinned);
      setSelectedMessage(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <IconButton
          icon="arrow-back"
          size={20}
          backgroundColor="transparent"
          onPress={() => router.back()}
        />

        <View style={styles.headerTitleContainer}>
          <Avatar
            uri={chat?.avatar || participant.avatar}
            name={displayName}
            size={38}
            isOnline={chat?.type === 'direct' ? participant.isOnline : false}
            accentColor={participant.accentColor}
          />
          <View style={styles.headerText}>
            <Text style={styles.nameText} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.statusText}>
              {chat?.type === 'direct'
                ? participant.isOnline
                  ? 'Online'
                  : 'Offline'
                : `${chat?.participants.length || 0} members`}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <IconButton icon="call-outline" size={20} backgroundColor="transparent" color={themeColors.accent.sunYellow} />
          <IconButton icon="videocam-outline" size={20} backgroundColor="transparent" color={themeColors.accent.sunYellow} />
        </View>
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOutgoing={msg.senderId === currentUser?.id}
              onLongPress={(m) => setSelectedMessage(m)}
              onReactionPress={(emoji) => toggleReaction(msg.id, emoji)}
            />
          ))}
          {chat?.type === 'direct' && participant.id && typingUserIds.includes(participant.id) && (
            <TypingIndicator name={participant.name.split(' ')[0]} />
          )}
        </ScrollView>

        {showStickerPicker && (
          <StickerPicker visible={showStickerPicker} onSelectSticker={handleSelectSticker} />
        )}

        <Composer
          onSendMessage={handleSendText}
          onOpenAttachmentSheet={() => setShowAttachmentSheet(true)}
          onSendVoiceNote={handleSendVoice}
          onToggleStickers={() => setShowStickerPicker(!showStickerPicker)}
          onChangeText={sendTyping}
        />
      </KeyboardAvoidingView>

      <AttachmentSheet
        visible={showAttachmentSheet}
        onClose={() => setShowAttachmentSheet(false)}
        onSelectOption={handleSelectAttachment}
      />

      <ReactionPicker
        visible={!!selectedMessage}
        onClose={() => setSelectedMessage(null)}
        onSelectEmoji={handleReactionSelect}
        onPin={handlePin}
        isPinned={selectedMessage?.isPinned}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: themeColors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.compact, paddingVertical: spacing.tight,
    borderBottomWidth: 1, borderBottomColor: themeColors.surfaceSoft, backgroundColor: themeColors.surface,
  },
  headerTitleContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.tight },
  headerText: { marginLeft: spacing.compact },
  nameText: { color: themeColors.textPrimary, fontSize: 16, fontWeight: '700' },
  statusText: { color: themeColors.semantic.success, fontSize: 12, fontWeight: '500' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  keyboardView: { flex: 1 },
  scrollContent: { paddingVertical: spacing.standard },
});

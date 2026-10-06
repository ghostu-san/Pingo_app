import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChatStore } from '@/store/chat-store';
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
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);

  const { chats, messages, currentUser, sendMessage, toggleReaction } = useChatStore();

  const chat = chats.find((c) => c.id === id);
  const chatMessages = (id && messages[id]) || [];

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showAttachmentSheet, setShowAttachmentSheet] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);

  const participant = chat?.participants[0] || {
    name: 'Conversation',
    avatar: undefined,
    isOnline: false,
    accentColor: themeColors.accent.sunYellow,
  };

  const displayName = chat?.name || participant.name;

  const handleSendText = (text: string) => {
    if (!id) return;
    sendMessage(id, text, 'text');
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSendVoice = () => {
    if (!id) return;
    sendMessage(id, undefined, 'voice', {
      type: 'voice',
      url: 'https://example.com/audio.mp3',
      duration: 12,
      waveform: [25, 50, 75, 100, 60, 80, 40, 70, 30, 90, 45],
    });
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSelectSticker = (sticker: string) => {
    if (!id) return;
    sendMessage(id, sticker, 'sticker');
    setShowStickerPicker(false);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSelectAttachment = (type: string) => {
    if (!id) return;
    if (type === 'gallery' || type === 'camera') {
      sendMessage(id, 'Check out this photo!', 'image', {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=800&auto=format&fit=crop',
      });
    } else if (type === 'file') {
      sendMessage(id, undefined, 'file', {
        type: 'file',
        url: 'https://example.com/doc.pdf',
        name: 'Design_System_Spec.pdf',
        size: '3.8 MB',
      });
    } else {
      sendMessage(id, `Shared ${type} attachment`, 'text');
    }
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleReactionSelect = (emoji: string) => {
    if (id && selectedMessage) {
      toggleReaction(id, selectedMessage.id, emoji);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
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
          <IconButton
            icon="call-outline"
            size={20}
            backgroundColor="transparent"
            color={themeColors.accent.sunYellow}
          />
          <IconButton
            icon="videocam-outline"
            size={20}
            backgroundColor="transparent"
            color={themeColors.accent.sunYellow}
          />
        </View>
      </View>

      {/* Messages Stream */}
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: false })
          }
        >
          {chatMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOutgoing={msg.senderId === currentUser.id}
              onLongPress={(m) => setSelectedMessage(m)}
              onReactionPress={(emoji) => toggleReaction(id!, msg.id, emoji)}
            />
          ))}
          {chat?.type === 'direct' && participant.isOnline && (
            <TypingIndicator name={participant.name.split(' ')[0]} />
          )}
        </ScrollView>

        {showStickerPicker && (
          <StickerPicker
            visible={showStickerPicker}
            onSelectSticker={handleSelectSticker}
          />
        )}

        <Composer
          onSendMessage={handleSendText}
          onOpenAttachmentSheet={() => setShowAttachmentSheet(true)}
          onSendVoiceNote={handleSendVoice}
          onToggleStickers={() => setShowStickerPicker(!showStickerPicker)}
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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.compact,
    paddingVertical: spacing.tight,
    borderBottomWidth: 1,
    borderBottomColor: themeColors.surfaceSoft,
    backgroundColor: themeColors.surface,
  },
  headerTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.tight,
  },
  headerText: {
    marginLeft: spacing.compact,
  },
  nameText: {
    color: themeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  statusText: {
    color: themeColors.semantic.success,
    fontSize: 12,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: spacing.standard,
  },
});

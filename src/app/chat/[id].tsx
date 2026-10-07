import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useChatStore } from '@/store/chat-store';
import { useMessages } from '@/hooks/useMessages';
import { uploadChatMedia, getSignedMediaUrl } from '@/lib/uploadChatMedia';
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
import { getChatDisplayName, getChatAvatar, getOtherParticipant } from '@/lib/chatUtils';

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

  const otherParticipant = chat ? getOtherParticipant(chat, currentUser?.id) : undefined;
  const participant = otherParticipant || {
    id: undefined as string | undefined,
    name: 'Conversation',
    avatar: undefined,
    isOnline: false,
    accentColor: themeColors.accent.sunYellow,
  };

  const displayName = chat ? getChatDisplayName(chat, currentUser?.id) : 'Conversation';
  const avatarUri = chat ? getChatAvatar(chat, currentUser?.id) : undefined;

  const isSomeoneTyping = chat?.type === 'direct'
    ? (participant.id ? typingUserIds.includes(participant.id) : typingUserIds.length > 0)
    : typingUserIds.length > 0;

  useEffect(() => {
    if (isSomeoneTyping) {
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [isSomeoneTyping]);

  const handleSendText = (text: string) => {
    if (!chatId) return;
    sendMessage(text, 'text');
    sendTyping(false);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleUploadAttachment = async (
    localUri: string,
    mimeType: string,
    type: Message['type'],
    meta?: { name?: string; size?: string }
  ) => {
    if (!chatId || !currentUser) return;
    try {
      // 1. Upload to storage → get path
      const path = await uploadChatMedia(
        chatId,
        currentUser.id,
        localUri,
        mimeType,
        meta?.name
      );
      // 2. Get a 1-hour signed URL so the sender can see it immediately
      const signedUrl = await getSignedMediaUrl(path);
      // 3. Insert message — store both signed URL and raw path
      await sendMessage(undefined, type, {
        url: signedUrl,
        path,                       // stored for future re-signing
        name: meta?.name,
        size: meta?.size,
        mimeType,
      });
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e: any) {
      Alert.alert('Upload Failed', e.message);
    }
  };

  const handleSelectAttachment = async (type: string) => {
    if (!chatId) return;
    
    try {
      if (type === 'gallery') {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          await handleUploadAttachment(asset.uri, asset.mimeType || 'image/jpeg', 'image');
        }
      } else if (type === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (permission.status !== 'granted') {
          Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          await handleUploadAttachment(asset.uri, asset.mimeType || 'image/jpeg', 'image');
        }
      } else if (type === 'file' || type === 'audio') {
        const result = await DocumentPicker.getDocumentAsync({
          type: type === 'audio' ? 'audio/*' : '*/*',
          copyToCacheDirectory: true,
        });
        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          const mimeType = asset.mimeType || 'application/octet-stream';
          const msgType = type === 'audio' ? 'voice' : 'file';
          await handleUploadAttachment(asset.uri, mimeType, msgType, {
            name: asset.name,
            size: asset.size ? `${(asset.size / 1024 / 1024).toFixed(2)} MB` : undefined,
          });
        }
      } else {
        sendMessage(`Shared ${type} attachment`, 'text');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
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

        <Pressable
          style={styles.headerTitleContainer}
          onPress={() => {
            if (chat?.type === 'direct' && participant.id) {
              router.push(`/profile/${participant.id}` as const);
            }
          }}
        >
          <Avatar
            uri={avatarUri}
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
        </Pressable>

        <View style={styles.headerActions}>
          <IconButton 
            icon="call-outline" 
            size={20} 
            backgroundColor="transparent" 
            color={themeColors.accent.sunYellow} 
            onPress={() => Alert.alert("Notice", "the call function is under development this is a demo\nregards ghostu {developer}")}
          />
          <IconButton 
            icon="videocam-outline" 
            size={20} 
            backgroundColor="transparent" 
            color={themeColors.accent.sunYellow} 
            onPress={() => Alert.alert("Notice", "the call function is under development this is a demo\nregards ghostu {developer}")}
          />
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
          {isSomeoneTyping && (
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

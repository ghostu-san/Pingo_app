import { supabase } from '@/lib/supabase';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

export async function uploadChatMedia(
  chatId: string,
  userId: string,
  localUri: string,
  mimeType: string
): Promise<string> {
  const allowedMimeTypes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic',
    'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/webm', 'audio/x-m4a',
    'video/mp4', 'video/quicktime',
    'application/pdf', 'text/plain', 'application/zip',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ];

  if (!allowedMimeTypes.includes(mimeType)) {
    throw new Error('Unsupported file type');
  }

  const fileInfo = await FileSystem.getInfoAsync(localUri);
  if (fileInfo.exists && fileInfo.size > 25 * 1024 * 1024) {
    throw new Error('File is too large (max 25MB)');
  }

  const ext = localUri.split('.').pop() || 'bin';
  const randomUuid = Math.random().toString(36).substring(2, 15);
  const path = `${chatId}/${userId}/${randomUuid}.${ext}`;

  const base64 = await FileSystem.readAsStringAsync(localUri, { encoding: FileSystem.EncodingType.Base64 });
  const buffer = decode(base64);

  const { error } = await supabase.storage.from('chat-media').upload(path, buffer, {
    contentType: mimeType,
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  return path;
}

export async function uploadAvatar(userId: string, localUri: string): Promise<string> {
  const ext = localUri.split('.').pop() || 'jpg';
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const base64 = await FileSystem.readAsStringAsync(localUri, { encoding: FileSystem.EncodingType.Base64 });
  const buffer = decode(base64);

  const { data, error } = await supabase.storage.from('avatars').upload(path, buffer, {
    contentType: 'image/jpeg', // Assume jpeg for simplicity or extract from uri
    upsert: true,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(path);
  return publicUrlData.publicUrl;
}

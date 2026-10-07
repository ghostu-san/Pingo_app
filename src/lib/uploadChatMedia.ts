import { supabase } from '@/lib/supabase';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

/**
 * Uploads a file to the chat-media bucket.
 * Path format: {chat_id}/{sender_id}/{timestamp}_{filename}
 * Returns the storage path (NOT a URL) — callers must get a signed URL to display.
 */
export async function uploadChatMedia(
  chatId: string,
  userId: string,
  localUri: string,
  mimeType: string,
  originalFilename?: string
): Promise<string> {
  const cleanMime = (mimeType || 'application/octet-stream').split(';')[0].trim();

  // Size check (25 MB limit)
  const fileInfo = await FileSystem.getInfoAsync(localUri);
  if (fileInfo.exists && (fileInfo as any).size > 25 * 1024 * 1024) {
    throw new Error('File is too large (max 25 MB)');
  }

  // Build filename: {timestamp}_{original_name or uuid.ext}
  const timestamp = Date.now();
  const cleanName = originalFilename
    ? originalFilename.replace(/[^a-zA-Z0-9._-]/g, '_')
    : `${Math.random().toString(36).substring(2, 10)}.${localUri.split('?')[0].split('.').pop() || 'bin'}`;

  const path = `${chatId}/${userId}/${timestamp}_${cleanName}`;

  // Read as base64 → ArrayBuffer (required by Supabase JS client in React Native)
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const buffer = decode(base64);

  const { error } = await supabase.storage.from('chat-media').upload(path, buffer, {
    contentType: cleanMime,
    upsert: false,
  });

  if (error) {
    console.error('[uploadChatMedia] Upload failed:', error);
    throw new Error(`Upload failed: ${error.message}`);
  }

  return path;
}

/**
 * Creates a 1-hour signed URL for a given chat-media storage path.
 */
export async function getSignedMediaUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('chat-media')
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to get signed URL: ${error?.message}`);
  }
  return data.signedUrl;
}

export async function uploadAvatar(userId: string, localUri: string): Promise<string> {
  const rawExt = localUri.split('?')[0].split('.').pop() || 'jpg';
  const ext = rawExt.toLowerCase();
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const buffer = decode(base64);

  const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

  const { error } = await supabase.storage.from('avatars').upload(path, buffer, {
    contentType: mimeType,
    upsert: true,
  });

  if (error) {
    console.error('[uploadAvatar] Upload failed:', error);
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(path);
  return publicUrlData.publicUrl;
}

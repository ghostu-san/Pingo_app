import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const urlCache = new Map<string, { url: string; expiresAt: number }>();

export function useSignedUrl(path?: string) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!path) {
      setUrl(null);
      setLoading(false);
      return;
    }

    const fetchUrl = async () => {
      setLoading(true);
      const now = Date.now();
      const cached = urlCache.get(path);

      if (cached && cached.expiresAt > now + 300000) { // 5 minutes before expiry
        setUrl(cached.url);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase.storage
          .from('chat-media')
          .createSignedUrl(path, 3600);
        
        if (data?.signedUrl) {
          urlCache.set(path, { url: data.signedUrl, expiresAt: now + 3600 * 1000 });
          setUrl(data.signedUrl);
        } else if (error) {
          console.error('Error creating signed URL:', error.message);
        }
      } catch (err) {
        console.error('Failed to create signed URL', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUrl();
  }, [path]);

  return { url, loading };
}

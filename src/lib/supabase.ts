import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://pfbinnomuwfdxsrxunpg.supabase.co';
const SUPABASE_ANON_KEY =
  'sb_publishable_CfVKA7eNCwUv-jJJHF-5FA_n9SzWuAb';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { PREVIEW, SUPABASE_KEY, SUPABASE_URL } from './config';
const server = typeof window === 'undefined'; // static web export renders without storage
export const supabase = PREVIEW ? null : createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { storage: server ? undefined : AsyncStorage, autoRefreshToken: !server, persistSession: !server, detectSessionInUrl: false },
});
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
}

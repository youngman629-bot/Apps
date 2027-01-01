/** Public build-time settings. See .env.example. */
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || 'support@example.com';
export const OPERATOR = 'New You Tattoo';
/** With no backend configured the app runs on sample data stored on the device. Store builds refuse to build this way. */
export const PREVIEW = !SUPABASE_URL || !SUPABASE_KEY;

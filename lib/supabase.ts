import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

export type UserProfile = {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  country_code: string;
};

export type ComplianceSettings = {
  id: string;
  user_id: string;
  system_lockdown: boolean;
  background_persistence: boolean;
  geo_tracking: boolean;
};

export type PanicConfig = {
  id: string;
  user_id: string;
  escalation_timer: number;
  alarm_enabled: boolean;
  primary_contact: string;
  secondary_contact: string;
};

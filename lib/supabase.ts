import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://gixbssqzgpqyxvjkhzrs.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpeGJzc3F6Z3BxeXh2amtoenJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NTU4MzMsImV4cCI6MjA3ODUzMTgzM30.JuP6MdzhRtQFIEtGbeX2zO3b70qcXBXUUYC1OkLQ-OQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

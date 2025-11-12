import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 从环境变量获取 Supabase 配置
// 开发环境会从 .env 文件读取
// 生产环境通过 EAS 构建时注入
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://gixbssqzgpqyxvjkhzrs.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpeGJzc3F6Z3BxeXh2amtoenJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NTU4MzMsImV4cCI6MjA3ODUzMTgzM30.JuP6MdzhRtQFIEtGbeX2zO3b70qcXBXUUYC1OkLQ-OQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

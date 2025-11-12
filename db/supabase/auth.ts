import { supabase } from '@/lib/supabase';

export interface User {
  id?: string;
  email: string;
  password?: string;
  name: string;
  created_at?: string;
}

export const registerUser = async (userData: Omit<User, 'id' | 'created_at'>): Promise<string> => {
  try {
    if (!userData.email || !userData.email.includes('@')) {
      throw new Error('请输入有效的邮箱地址');
    }
    if (!userData.password || userData.password.length < 6) {
      throw new Error('密码长度至少6位');
    }
    if (!userData.name || userData.name.trim() === '') {
      throw new Error('请输入用户名');
    }

    const { data, error } = await supabase.auth.signUp({
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      options: {
        data: {
          name: userData.name.trim(),
        },
      },
    });

    if (error) throw error;
    if (!data.user) throw new Error('注册失败');

    return data.user.id;
  } catch (error) {
    console.error('Failed to register user:', error);
    throw new Error(`注册失败: ${(error as Error).message}`);
  }
};

export const loginUser = async (email: string, password: string): Promise<User | null> => {
  try {
    if (!email || !password) {
      throw new Error('请输入邮箱和密码');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: password,
    });

    if (error) throw error;
    if (!data.user) return null;

    return {
      id: data.user.id,
      email: data.user.email || '',
      name: data.user.user_metadata?.name || '',
      created_at: data.user.created_at,
    };
  } catch (error) {
    console.error('Failed to login user:', error);
    throw new Error(`登录失败: ${(error as Error).message}`);
  }
};

export const getUserById = async (id: string): Promise<User | null> => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;
    if (!data.user) return null;

    return {
      id: data.user.id,
      email: data.user.email || '',
      name: data.user.user_metadata?.name || '',
      created_at: data.user.created_at,
    };
  } catch (error) {
    console.error('Failed to get user:', error);
    throw new Error(`获取用户信息失败: ${(error as Error).message}`);
  }
};

export const updateUserProfile = async (updates: { name?: string; email?: string }): Promise<void> => {
  try {
    if (!updates.name && !updates.email) {
      throw new Error('没有提供更新字段');
    }

    const { error } = await supabase.auth.updateUser({
      ...(updates.email && { email: updates.email }),
      ...(updates.name && { data: { name: updates.name } }),
    });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to update user profile:', error);
    throw new Error(`更新失败: ${(error as Error).message}`);
  }
};

export const signOut = async (): Promise<void> => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('Failed to sign out:', error);
    throw error;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) return null;

    return {
      id: data.user.id,
      email: data.user.email || '',
      name: data.user.user_metadata?.name || '',
      created_at: data.user.created_at,
    };
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
};

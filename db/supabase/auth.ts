import { supabase } from '@/lib/supabase';

export interface User {
  id?: string;
  email: string;
  password?: string;
  name: string;
  created_at?: string;
}

export const registerUser = async (userData: Omit<User, 'id' | 'created_at'>): Promise<{ needsVerification?: boolean; userId?: string }> => {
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

    if (error) {
      // Handle specific error cases with user-friendly messages
      if (error.message.includes('already registered') || error.message.includes('already been registered')) {
        throw new Error('该邮箱已被注册，请使用其他邮箱或直接登录');
      }
      if (error.message.includes('invalid email')) {
        throw new Error('邮箱格式无效，请检查后重试');
      }
      if (error.message.includes('password')) {
        throw new Error('密码不符合要求，请使用至少6位的密码');
      }
      throw error;
    }

    if (!data.user) throw new Error('注册失败');

    // Check if email confirmation is enabled
    const needsVerification = !data.session;
    return {
      needsVerification,
      userId: data.user.id,
    };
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

export const resetPassword = async (email: string): Promise<void> => {
  try {
    if (!email || !email.includes('@')) {
      throw new Error('请输入有效的邮箱地址');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());

    if (error) throw error;
  } catch (error) {
    console.error('Failed to reset password:', error);
    throw new Error(`发送重置邮件失败: ${(error as Error).message}`);
  }
};

export const resendConfirmationEmail = async (email: string): Promise<void> => {
  try {
    if (!email || !email.includes('@')) {
      throw new Error('请输入有效的邮箱地址');
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
    });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to resend confirmation email:', error);
    throw new Error(`发送验证邮件失败: ${(error as Error).message}`);
  }
};

export const updatePassword = async (newPassword: string): Promise<void> => {
  try {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('密码长度至少6位');
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to update password:', error);
    throw new Error(`更新密码失败: ${(error as Error).message}`);
  }
};

export const onAuthStateChange = (
  callback: (user: User | null) => void
) => {
  return supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || '',
          created_at: session.user.created_at,
        });
      } else {
        callback(null);
      }
    } else if (event === 'SIGNED_OUT') {
      callback(null);
    }
  });
};

export const isEmailConfirmed = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return false;
    return !!data.user.email_confirmed_at;
  } catch (error) {
    console.error('Failed to check email confirmation:', error);
    return false;
  }
};

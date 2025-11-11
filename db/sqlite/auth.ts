import * as SQLite from 'expo-sqlite';
import { User, TABLES } from './schema';

const dbPromise = SQLite.openDatabaseAsync('billtracker.db');

const hashPassword = async (password: string): Promise<string> => {
  // Simple hash function (in production, use bcrypt or similar)
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'billtracker-salt-2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const registerUser = async (userData: Omit<User, 'id' | 'created_at'>): Promise<number> => {
  try {
    if (!userData.email || !userData.email.includes('@')) {
      throw new Error('请输入有效的邮箱地址');
    }
    if (userData.password.length < 6) {
      throw new Error('密码长度至少6位');
    }
    if (!userData.name || userData.name.trim() === '') {
      throw new Error('请输入用户名');
    }

    const db = await dbPromise;

    // Check if user already exists
    const existingUser = await db.getFirstAsync(
      `SELECT id FROM ${TABLES.USERS} WHERE email = ?`,
      userData.email.trim().toLowerCase()
    );

    if (existingUser) {
      throw new Error('该邮箱已被注册');
    }

    // Hash password
    const hashedPassword = await hashPassword(userData.password);

    const result = await db.runAsync(
      `INSERT INTO ${TABLES.USERS} (email, password, name) VALUES (?, ?, ?)`,
      userData.email.trim().toLowerCase(),
      hashedPassword,
      userData.name.trim()
    );

    return result.lastInsertRowId as number;
  } catch (error) {
    console.error('Failed to register user:', error);
    throw new Error(`注册失败: ${(error as Error).message}`);
  }
};

export const loginUser = async (email: string, password: string): Promise<User> => {
  try {
    if (!email || !password) {
      throw new Error('请输入邮箱和密码');
    }

    const db = await dbPromise;
    const hashedPassword = await hashPassword(password);

    const user = await db.getFirstAsync(
      `SELECT id, email, password, name, created_at FROM ${TABLES.USERS} WHERE email = ? AND password = ?`,
      email.trim().toLowerCase(),
      hashedPassword
    ) as User | null;

    if (!user) {
      throw new Error('邮箱或密码错误');
    }

    // Don't return password in the result
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  } catch (error) {
    console.error('Failed to login user:', error);
    throw new Error(`登录失败: ${(error as Error).message}`);
  }
};

export const getUserById = async (id: number): Promise<User | null> => {
  try {
    const db = await dbPromise;
    const user = await db.getFirstAsync(
      `SELECT id, email, password, name, created_at FROM ${TABLES.USERS} WHERE id = ?`,
      id
    ) as User | null;

    if (!user) {
      return null;
    }

    // Don't return password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  } catch (error) {
    console.error('Failed to get user:', error);
    throw new Error(`获取用户信息失败: ${(error as Error).message}`);
  }
};

export const updateUserProfile = async (id: number, updates: { name?: string; email?: string }): Promise<void> => {
  try {
    if (!updates.name && !updates.email) {
      throw new Error('没有提供更新字段');
    }

    const db = await dbPromise;

    // Check if email is already taken by another user
    if (updates.email) {
      const existingUser = await db.getFirstAsync(
        `SELECT id FROM ${TABLES.USERS} WHERE email = ? AND id != ?`,
        updates.email.trim().toLowerCase(),
        id
      );

      if (existingUser) {
        throw new Error('该邮箱已被使用');
      }
    }

    const fields = Object.keys(updates)
      .map((key) => `${key} = ?`)
      .join(', ');

    const values = Object.values(updates);

    await db.runAsync(
      `UPDATE ${TABLES.USERS} SET ${fields} WHERE id = ?`,
      ...values,
      id
    );
  } catch (error) {
    console.error('Failed to update user profile:', error);
    throw new Error(`更新失败: ${(error as Error).message}`);
  }
};

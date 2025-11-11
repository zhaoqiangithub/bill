import * as SQLite from 'expo-sqlite';
import { Account, Transaction, TABLES, CREATE_TABLES } from './schema';

const dbPromise = SQLite.openDatabaseAsync('billtracker.db');

export const initDatabase = async (): Promise<void> => {
  try {
    const db = await dbPromise;
    await db.execAsync(CREATE_TABLES);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw new Error(`数据库初始化失败: ${(error as Error).message}`);
  }
};

// Account operations
export const addAccount = async (userId: number, account: Omit<Account, 'id' | 'user_id' | 'created_at'>): Promise<number> => {
  try {
    if (!account.name || account.name.trim() === '') {
      throw new Error('账户名称不能为空');
    }
    if (typeof account.balance !== 'number' || isNaN(account.balance)) {
      throw new Error('账户余额必须是有效数字');
    }

    const db = await dbPromise;
    const result = await db.runAsync(
      `INSERT INTO ${TABLES.ACCOUNTS} (user_id, name, balance, icon) VALUES (?, ?, ?, ?)`,
      userId,
      account.name.trim(),
      account.balance,
      account.icon || '💰'
    );
    return result.lastInsertRowId as number;
  } catch (error) {
    console.error('Failed to add account:', error);
    throw new Error(`添加账户失败: ${(error as Error).message}`);
  }
};

export const getAccounts = async (userId: number): Promise<Account[]> => {
  const db = await dbPromise;
  const result = await db.getAllAsync(
    `SELECT * FROM ${TABLES.ACCOUNTS} WHERE user_id = ? ORDER BY created_at DESC`,
    userId
  );
  return result as Account[];
};

export const updateAccount = async (id: number, updates: Partial<Account>): Promise<void> => {
  const db = await dbPromise;
  const fields = Object.keys(updates)
    .filter((key) => key !== 'id' && key !== 'created_at')
    .map((key) => `${key} = ?`);
  const values = Object.keys(updates)
    .filter((key) => key !== 'id' && key !== 'created_at')
    .map((key) => (updates as any)[key]);

  await db.runAsync(
    `UPDATE ${TABLES.ACCOUNTS} SET ${fields.join(', ')} WHERE id = ?`,
    ...values,
    id
  );
};

export const deleteAccount = async (userId: number, id: number): Promise<void> => {
  try {
    if (!id || id <= 0) {
      throw new Error('无效的账户ID');
    }

    const db = await dbPromise;

    // 检查账户是否属于当前用户
    const account = await db.getFirstAsync(
      `SELECT id FROM ${TABLES.ACCOUNTS} WHERE id = ? AND user_id = ?`,
      id,
      userId
    );

    if (!account) {
      throw new Error('账户不存在');
    }

    // 检查是否有关联的交易记录
    const transactionCount = await db.getFirstAsync(
      `SELECT COUNT(*) as count FROM ${TABLES.TRANSACTIONS} WHERE account_id = ? AND user_id = ?`,
      id,
      userId
    ) as { count: number };

    if (transactionCount.count > 0) {
      throw new Error(`该账户还有 ${transactionCount.count} 条交易记录，无法删除`);
    }

    await db.runAsync(`DELETE FROM ${TABLES.ACCOUNTS} WHERE id = ? AND user_id = ?`, id, userId);
  } catch (error) {
    console.error('Failed to delete account:', error);
    throw new Error(`删除账户失败: ${(error as Error).message}`);
  }
};

// Transaction operations
export const addTransaction = async (userId: number, transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at'>): Promise<number> => {
  try {
    // 验证必填字段
    if (!transaction.type || !['income', 'expense'].includes(transaction.type)) {
      throw new Error('交易类型必须是收入或支出');
    }
    if (typeof transaction.amount !== 'number' || transaction.amount <= 0 || isNaN(transaction.amount)) {
      throw new Error('交易金额必须是大于0的有效数字');
    }
    if (!transaction.category || transaction.category.trim() === '') {
      throw new Error('交易分类不能为空');
    }
    if (!transaction.account_id || transaction.account_id <= 0) {
      throw new Error('必须选择有效的账户');
    }
    if (!transaction.date) {
      throw new Error('交易日期不能为空');
    }

    // 验证账户是否存在且属于当前用户
    const db = await dbPromise;
    const accountExists = await db.getFirstAsync(
      `SELECT id FROM ${TABLES.ACCOUNTS} WHERE id = ? AND user_id = ?`,
      transaction.account_id,
      userId
    );

    if (!accountExists) {
      throw new Error('选择的账户不存在');
    }

    const result = await db.runAsync(
      `INSERT INTO ${TABLES.TRANSACTIONS} (user_id, type, amount, category, account_id, date, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      userId,
      transaction.type,
      transaction.amount,
      transaction.category.trim(),
      transaction.account_id,
      transaction.date,
      transaction.description?.trim() || null
    );

    // 更新账户余额
    const balanceChange = transaction.type === 'income' ? transaction.amount : -transaction.amount;
    await db.runAsync(
      `UPDATE ${TABLES.ACCOUNTS} SET balance = balance + ? WHERE id = ?`,
      balanceChange,
      transaction.account_id
    );

    return result.lastInsertRowId as number;
  } catch (error) {
    console.error('Failed to add transaction:', error);
    throw new Error(`添加交易失败: ${(error as Error).message}`);
  }
};

export const getTransactions = async (userId: number, limit?: number): Promise<Transaction[]> => {
  try {
    const db = await dbPromise;
    const query = limit
      ? `SELECT * FROM ${TABLES.TRANSACTIONS} WHERE user_id = ? ORDER BY date DESC, created_at DESC LIMIT ?`
      : `SELECT * FROM ${TABLES.TRANSACTIONS} WHERE user_id = ? ORDER BY date DESC, created_at DESC`;
    const params = limit ? [userId, limit] : [userId];
    const result = await db.getAllAsync(query, ...params);
    return result as Transaction[];
  } catch (error) {
    console.error('Failed to get transactions:', error);
    throw new Error(`获取交易记录失败: ${(error as Error).message}`);
  }
};

export const searchTransactions = async (userId: number, query: string, limit?: number): Promise<Transaction[]> => {
  try {
    if (!query || query.trim() === '') {
      return getTransactions(userId, limit);
    }

    const db = await dbPromise;
    const searchQuery = limit
      ? `SELECT * FROM ${TABLES.TRANSACTIONS}
         WHERE user_id = ? AND (category LIKE ? OR description LIKE ?)
         ORDER BY date DESC, created_at DESC LIMIT ?`
      : `SELECT * FROM ${TABLES.TRANSACTIONS}
         WHERE user_id = ? AND (category LIKE ? OR description LIKE ?)
         ORDER BY date DESC, created_at DESC`;

    const searchTerm = `%${query.trim()}%`;
    const params = limit ? [userId, searchTerm, searchTerm, limit] : [userId, searchTerm, searchTerm];
    const result = await db.getAllAsync(searchQuery, ...params);
    return result as Transaction[];
  } catch (error) {
    console.error('Failed to search transactions:', error);
    throw new Error(`搜索交易记录失败: ${(error as Error).message}`);
  }
};

export const getTransactionsByAccount = async (userId: number, accountId: number): Promise<Transaction[]> => {
  const db = await dbPromise;
  const result = await db.getAllAsync(
    `SELECT * FROM ${TABLES.TRANSACTIONS} WHERE user_id = ? AND account_id = ? ORDER BY date DESC, created_at DESC`,
    userId,
    accountId
  );
  return result as Transaction[];
};

export const updateTransaction = async (id: number, updates: Partial<Transaction>): Promise<void> => {
  const db = await dbPromise;
  const fields = Object.keys(updates)
    .filter((key) => key !== 'id' && key !== 'created_at')
    .map((key) => `${key} = ?`);
  const values = Object.keys(updates)
    .filter((key) => key !== 'id' && key !== 'created_at')
    .map((key) => (updates as any)[key]);

  await db.runAsync(
    `UPDATE ${TABLES.TRANSACTIONS} SET ${fields.join(', ')} WHERE id = ?`,
    ...values,
    id
  );
};

export const deleteTransaction = async (userId: number, id: number): Promise<void> => {
  try {
    if (!id || id <= 0) {
      throw new Error('无效的交易ID');
    }

    const db = await dbPromise;

    // 先获取交易信息，用于恢复余额
    const transaction = await db.getFirstAsync(
      `SELECT type, amount, account_id FROM ${TABLES.TRANSACTIONS} WHERE id = ? AND user_id = ?`,
      id,
      userId
    ) as { type: string; amount: number; account_id: number } | null;

    if (!transaction) {
      throw new Error('交易记录不存在');
    }

    // 删除交易记录
    await db.runAsync(`DELETE FROM ${TABLES.TRANSACTIONS} WHERE id = ? AND user_id = ?`, id, userId);

    // 恢复账户余额
    const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
    await db.runAsync(
      `UPDATE ${TABLES.ACCOUNTS} SET balance = balance + ? WHERE id = ?`,
      balanceChange,
      transaction.account_id
    );
  } catch (error) {
    console.error('Failed to delete transaction:', error);
    throw new Error(`删除交易失败: ${(error as Error).message}`);
  }
};

// Statistics
export const getTotalBalance = async (userId: number): Promise<number> => {
  const db = await dbPromise;
  const result = await db.getFirstAsync(
    `SELECT COALESCE(SUM(balance), 0) as total FROM ${TABLES.ACCOUNTS} WHERE user_id = ?`,
    userId
  ) as { total: number };
  return result?.total || 0;
};

export const getTotalIncome = async (userId: number): Promise<number> => {
  const db = await dbPromise;
  const result = await db.getFirstAsync(
    `SELECT COALESCE(SUM(amount), 0) as total FROM ${TABLES.TRANSACTIONS} WHERE user_id = ? AND type = 'income'`,
    userId
  ) as { total: number };
  return result?.total || 0;
};

export const getTotalExpenses = async (userId: number): Promise<number> => {
  const db = await dbPromise;
  const result = await db.getFirstAsync(
    `SELECT COALESCE(SUM(amount), 0) as total FROM ${TABLES.TRANSACTIONS} WHERE user_id = ? AND type = 'expense'`,
    userId
  ) as { total: number };
  return result?.total || 0;
};

import * as SQLite from 'expo-sqlite';
import { Account, Transaction, TABLES, CREATE_TABLES } from './schema';

const dbPromise = SQLite.openDatabaseAsync('billtracker.db');

export const initDatabase = async (): Promise<void> => {
  const db = await dbPromise;
  await db.execAsync(CREATE_TABLES);
  console.log('Database initialized successfully');
};

// Account operations
export const addAccount = async (account: Omit<Account, 'id' | 'created_at'>): Promise<number> => {
  const db = await dbPromise;
  const result = await db.runAsync(
    `INSERT INTO ${TABLES.ACCOUNTS} (name, balance, icon) VALUES (?, ?, ?)`,
    account.name,
    account.balance,
    account.icon
  );
  return result.lastInsertRowId as number;
};

export const getAccounts = async (): Promise<Account[]> => {
  const db = await dbPromise;
  const result = await db.getAllAsync(`SELECT * FROM ${TABLES.ACCOUNTS} ORDER BY created_at DESC`);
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

export const deleteAccount = async (id: number): Promise<void> => {
  const db = await dbPromise;
  await db.runAsync(`DELETE FROM ${TABLES.ACCOUNTS} WHERE id = ?`, id);
};

// Transaction operations
export const addTransaction = async (transaction: Omit<Transaction, 'id' | 'created_at'>): Promise<number> => {
  const db = await dbPromise;
  const result = await db.runAsync(
    `INSERT INTO ${TABLES.TRANSACTIONS} (type, amount, category, account_id, date, description)
     VALUES (?, ?, ?, ?, ?, ?)`,
    transaction.type,
    transaction.amount,
    transaction.category,
    transaction.account_id,
    transaction.date,
    transaction.description || null
  );
  return result.lastInsertRowId as number;
};

export const getTransactions = async (limit?: number): Promise<Transaction[]> => {
  const db = await dbPromise;
  const query = limit
    ? `SELECT * FROM ${TABLES.TRANSACTIONS} ORDER BY date DESC, created_at DESC LIMIT ?`
    : `SELECT * FROM ${TABLES.TRANSACTIONS} ORDER BY date DESC, created_at DESC`;
  const params = limit ? [limit] : [];
  const result = await db.getAllAsync(query, ...params);
  return result as Transaction[];
};

export const getTransactionsByAccount = async (accountId: number): Promise<Transaction[]> => {
  const db = await dbPromise;
  const result = await db.getAllAsync(
    `SELECT * FROM ${TABLES.TRANSACTIONS} WHERE account_id = ? ORDER BY date DESC, created_at DESC`,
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

export const deleteTransaction = async (id: number): Promise<void> => {
  const db = await dbPromise;
  await db.runAsync(`DELETE FROM ${TABLES.TRANSACTIONS} WHERE id = ?`, id);
};

// Statistics
export const getTotalBalance = async (): Promise<number> => {
  const db = await dbPromise;
  const result = await db.getFirstAsync(`SELECT COALESCE(SUM(balance), 0) as total FROM ${TABLES.ACCOUNTS}`) as { total: number };
  return result?.total || 0;
};

export const getTotalIncome = async (): Promise<number> => {
  const db = await dbPromise;
  const result = await db.getFirstAsync(`SELECT COALESCE(SUM(amount), 0) as total FROM ${TABLES.TRANSACTIONS} WHERE type = 'income'`) as { total: number };
  return result?.total || 0;
};

export const getTotalExpenses = async (): Promise<number> => {
  const db = await dbPromise;
  const result = await db.getFirstAsync(`SELECT COALESCE(SUM(amount), 0) as total FROM ${TABLES.TRANSACTIONS} WHERE type = 'expense'`) as { total: number };
  return result?.total || 0;
};

export interface User {
  id?: number;
  email: string;
  password: string;
  name: string;
  created_at?: string;
}

export interface Account {
  id?: number;
  user_id: number;
  name: string;
  balance: number;
  icon: string;
  created_at?: string;
}

export interface Transaction {
  id?: number;
  user_id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  account_id: number;
  date: string;
  description?: string;
  created_at?: string;
}

export const TABLES = {
  USERS: 'users',
  ACCOUNTS: 'accounts',
  TRANSACTIONS: 'transactions',
};

export const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS ${TABLES.USERS} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ${TABLES.ACCOUNTS} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    balance REAL NOT NULL DEFAULT 0,
    icon TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES ${TABLES.USERS} (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS ${TABLES.TRANSACTIONS} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    account_id INTEGER NOT NULL,
    date DATETIME NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES ${TABLES.ACCOUNTS} (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES ${TABLES.USERS} (id) ON DELETE CASCADE
  );
`;

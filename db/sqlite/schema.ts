export interface Account {
  id?: number;
  name: string;
  balance: number;
  icon: string;
  created_at?: string;
}

export interface Transaction {
  id?: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  account_id: number;
  date: string;
  description?: string;
  created_at?: string;
}

export const TABLES = {
  ACCOUNTS: 'accounts',
  TRANSACTIONS: 'transactions',
};

export const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS ${TABLES.ACCOUNTS} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    balance REAL NOT NULL DEFAULT 0,
    icon TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ${TABLES.TRANSACTIONS} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    account_id INTEGER NOT NULL,
    date DATETIME NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES ${TABLES.ACCOUNTS} (id) ON DELETE CASCADE
  );
`;

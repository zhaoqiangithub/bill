export interface User {
  id?: string;
  email: string;
  password?: string;
  name: string;
  created_at?: string;
}

export interface Account {
  id?: number;
  user_id: string;
  name: string;
  balance: number;
  icon: string;
  created_at?: string;
}

export interface Transaction {
  id?: number;
  user_id: string;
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

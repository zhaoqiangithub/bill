import { supabase } from '@/lib/supabase';
import { Account, Transaction, TABLES } from './schema';

const getCurrentUserId = async (): Promise<string> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error('用户未登录');
  }
  return user.id;
};

// Account operations
export const addAccount = async (
  userId: string,
  account: Omit<Account, 'id' | 'user_id' | 'created_at'>
): Promise<number> => {
  try {
    if (!account.name || account.name.trim() === '') {
      throw new Error('账户名称不能为空');
    }
    if (typeof account.balance !== 'number' || isNaN(account.balance)) {
      throw new Error('账户余额必须是有效数字');
    }

    const { data, error } = await supabase
      .from(TABLES.ACCOUNTS)
      .insert({
        user_id: userId,
        name: account.name.trim(),
        balance: account.balance,
        icon: account.icon || '💰',
      })
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  } catch (error) {
    console.error('Failed to add account:', error);
    throw new Error(`添加账户失败: ${(error as Error).message}`);
  }
};

export const getAccounts = async (userId: string): Promise<Account[]> => {
  const { data, error } = await supabase
    .from(TABLES.ACCOUNTS)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Account[];
};

export const updateAccount = async (id: number, updates: Partial<Account>): Promise<void> => {
  const { data, error } = await supabase
    .from(TABLES.ACCOUNTS)
    .update(
      Object.fromEntries(
        Object.entries(updates).filter(([key]) => key !== 'id' && key !== 'created_at')
      )
    )
    .eq('id', id);

  if (error) throw error;
};

export const deleteAccount = async (userId: string, id: number): Promise<void> => {
  try {
    if (!id || id <= 0) {
      throw new Error('无效的账户ID');
    }

    // 检查账户是否存在且属于当前用户
    const { data: account, error: checkError } = await supabase
      .from(TABLES.ACCOUNTS)
      .select('id')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (checkError || !account) {
      throw new Error('账户不存在');
    }

    // 检查是否有关联的交易记录
    const { data: transactionCount, error: countError } = await supabase
      .from(TABLES.TRANSACTIONS)
      .select('id', { count: 'exact', head: true })
      .eq('account_id', id)
      .eq('user_id', userId);

    if (countError) throw countError;
    const count = transactionCount?.length || 0;

    if (count > 0) {
      throw new Error(`该账户还有 ${count} 条交易记录，无法删除`);
    }

    const { error } = await supabase
      .from(TABLES.ACCOUNTS)
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Failed to delete account:', error);
    throw new Error(`删除账户失败: ${(error as Error).message}`);
  }
};

// Transaction operations
export const addTransaction = async (
  userId: string,
  transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at'>
): Promise<number> => {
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
    const { data: accountExists, error: accountError } = await supabase
      .from(TABLES.ACCOUNTS)
      .select('id')
      .eq('id', transaction.account_id)
      .eq('user_id', userId)
      .single();

    if (accountError || !accountExists) {
      throw new Error('选择的账户不存在');
    }

    const { data, error } = await supabase
      .from(TABLES.TRANSACTIONS)
      .insert({
        user_id: userId,
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category.trim(),
        account_id: transaction.account_id,
        date: transaction.date,
        description: transaction.description?.trim() || null,
      })
      .select('id')
      .single();

    if (error) throw error;

    // 更新账户余额
    const balanceChange = transaction.type === 'income' ? transaction.amount : -transaction.amount;

    // 获取当前账户余额
    const { data: accountData, error: fetchAccountError } = await supabase
      .from(TABLES.ACCOUNTS)
      .select('balance')
      .eq('id', transaction.account_id)
      .single();

    if (fetchAccountError || !accountData) {
      console.error('Failed to fetch account balance:', fetchAccountError);
      throw new Error('获取账户余额失败');
    }

    const newBalance = (accountData.balance || 0) + balanceChange;

    // 更新账户余额
    const { error: updateError } = await supabase
      .from(TABLES.ACCOUNTS)
      .update({ balance: newBalance })
      .eq('id', transaction.account_id);

    if (updateError) {
      console.error('Failed to update account balance:', updateError);
      throw new Error('更新账户余额失败');
    }

    return data.id;
  } catch (error) {
    console.error('Failed to add transaction:', error);
    throw new Error(`添加交易失败: ${(error as Error).message}`);
  }
};

export const getTransactions = async (userId: string, limit?: number): Promise<Transaction[]> => {
  try {
    let query = supabase
      .from(TABLES.TRANSACTIONS)
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as Transaction[];
  } catch (error) {
    console.error('Failed to get transactions:', error);
    throw new Error(`获取交易记录失败: ${(error as Error).message}`);
  }
};

export const searchTransactions = async (
  userId: string,
  query: string,
  limit?: number
): Promise<Transaction[]> => {
  try {
    if (!query || query.trim() === '') {
      return getTransactions(userId, limit);
    }

    let supabaseQuery = supabase
      .from(TABLES.TRANSACTIONS)
      .select('*')
      .eq('user_id', userId)
      .or(`category.ilike.%${query}%,description.ilike.%${query}%`)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (limit) {
      supabaseQuery = supabaseQuery.limit(limit);
    }

    const { data, error } = await supabaseQuery;
    if (error) throw error;
    return data as Transaction[];
  } catch (error) {
    console.error('Failed to search transactions:', error);
    throw new Error(`搜索交易记录失败: ${(error as Error).message}`);
  }
};

export const getTransactionsByAccount = async (
  userId: string,
  accountId: number
): Promise<Transaction[]> => {
  const { data, error } = await supabase
    .from(TABLES.TRANSACTIONS)
    .select('*')
    .eq('user_id', userId)
    .eq('account_id', accountId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Transaction[];
};

export const updateTransaction = async (id: number, updates: Partial<Transaction>): Promise<void> => {
  const { data, error } = await supabase
    .from(TABLES.TRANSACTIONS)
    .update(
      Object.fromEntries(
        Object.entries(updates).filter(([key]) => key !== 'id' && key !== 'created_at')
      )
    )
    .eq('id', id);

  if (error) throw error;
};

export const deleteTransaction = async (userId: string, id: number): Promise<void> => {
  try {
    if (!id || id <= 0) {
      throw new Error('无效的交易ID');
    }

    // 先获取交易信息，用于恢复余额
    const { data: transaction, error: fetchError } = await supabase
      .from(TABLES.TRANSACTIONS)
      .select('type, amount, account_id')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError || !transaction) {
      throw new Error('交易记录不存在');
    }

    // 删除交易记录
    const { error } = await supabase
      .from(TABLES.TRANSACTIONS)
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    // 恢复账户余额
    const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;

    // 获取当前账户余额
    const { data: accountData, error: fetchAccountError } = await supabase
      .from(TABLES.ACCOUNTS)
      .select('balance')
      .eq('id', transaction.account_id)
      .single();

    if (fetchAccountError || !accountData) {
      console.error('Failed to fetch account balance:', fetchAccountError);
      throw new Error('获取账户余额失败');
    }

    const newBalance = (accountData.balance || 0) + balanceChange;

    // 更新账户余额
    const { error: updateError } = await supabase
      .from(TABLES.ACCOUNTS)
      .update({ balance: newBalance })
      .eq('id', transaction.account_id);

    if (updateError) {
      console.error('Failed to update account balance:', updateError);
      throw new Error('更新账户余额失败');
    }
  } catch (error) {
    console.error('Failed to delete transaction:', error);
    throw new Error(`删除交易失败: ${(error as Error).message}`);
  }
};

// Statistics
export const getTotalBalance = async (userId: string): Promise<number> => {
  const { data, error } = await supabase
    .from(TABLES.ACCOUNTS)
    .select('balance')
    .eq('user_id', userId);

  if (error) throw error;
  return data.reduce((sum, account) => sum + (account.balance || 0), 0);
};

export const getTotalIncome = async (userId: string): Promise<number> => {
  const { data, error } = await supabase
    .from(TABLES.TRANSACTIONS)
    .select('amount')
    .eq('user_id', userId)
    .eq('type', 'income');

  if (error) throw error;
  return data.reduce((sum, transaction) => sum + (transaction.amount || 0), 0);
};

export const getTotalExpenses = async (userId: string): Promise<number> => {
  const { data, error } = await supabase
    .from(TABLES.TRANSACTIONS)
    .select('amount')
    .eq('user_id', userId)
    .eq('type', 'expense');

  if (error) throw error;
  return data.reduce((sum, transaction) => sum + (transaction.amount || 0), 0);
};

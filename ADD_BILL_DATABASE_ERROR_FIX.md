# 添加账单数据库错误修复报告

## 🚨 问题描述

用户点击"添加账单"按钮后，系统报错：
```
ERROR  Failed to update account balance: {
  "code": "22P02",
  "message": "invalid input syntax for type numeric"
}
```

## 🔍 根本原因

**Supabase RPC 使用错误**

在 `db/supabase/database.ts` 文件中，代码错误地尝试在 `update` 语句中直接使用 `supabase.rpc()`：

```typescript
// ❌ 错误代码
.update({ balance: supabase.rpc('balance_add', { acc_id: transaction.account_id, amount: balanceChange }) })
```

**问题分析：**
1. `supabase.rpc()` 返回的是一个 Promise/Response 对象，不是数字
2. 将整个 RPC 调用对象传递给 PostgreSQL 的 numeric 类型字段
3. PostgreSQL 抛出 "invalid input syntax for type numeric" 错误（错误代码 22P02）

## ✅ 修复措施

### 修改文件: `db/supabase/database.ts`

#### 1. 修复 `addTransaction` 函数（第167-193行）

**修改前：**
```typescript
// 更新账户余额
const balanceChange = transaction.type === 'income' ? transaction.amount : -transaction.amount;
const { error: updateError } = await supabase
  .from(TABLES.ACCOUNTS)
  .update({ balance: supabase.rpc('balance_add', { acc_id: transaction.account_id, amount: balanceChange }) })
  .eq('id', transaction.account_id);

if (updateError) {
  console.error('Failed to update account balance:', updateError);
  // We'll handle this more gracefully in production
}
```

**修改后：**
```typescript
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
```

#### 2. 修复 `deleteTransaction` 函数（第311-337行）

**修改前：**
```typescript
// 恢复账户余额
const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
const { error: updateError } = await supabase
  .from(TABLES.ACCOUNTS)
  .update({ balance: supabase.rpc('balance_add', { acc_id: transaction.account_id, amount: balanceChange }) })
  .eq('id', transaction.account_id);

if (updateError) {
  console.error('Failed to update account balance:', updateError);
}
```

**修改后：**
```typescript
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
```

#### 3. 修复 `getCurrentUserId` 函数（第4-10行）

**修改前：**
```typescript
const getCurrentUserId = async (): Promise<number> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error('用户未登录');
  }
  throw new Error('使用 Supabase 时需要将 user_id 改为使用 UUID');
};
```

**修改后：**
```typescript
const getCurrentUserId = async (): Promise<string> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error('用户未登录');
  }
  return user.id;
};
```

## 📊 修复逻辑

### 正确的余额更新流程

1. **获取当前余额**
   ```typescript
   const { data: accountData } = await supabase
     .from(TABLES.ACCOUNTS)
     .select('balance')
     .eq('id', transaction.account_id)
     .single();
   ```

2. **计算新余额**
   ```typescript
   const newBalance = (accountData.balance || 0) + balanceChange;
   ```

3. **更新数据库**
   ```typescript
   await supabase
     .from(TABLES.ACCOUNTS)
     .update({ balance: newBalance })
     .eq('id', transaction.account_id);
   ```

### 余额变化计算

- **收入交易**: `balanceChange = +amount`
- **支出交易**: `balanceChange = -amount`
- **删除收入交易**: `balanceChange = -amount`
- **删除支出交易**: `balanceChange = +amount`

## 🎯 技术细节

### Supabase RPC 正确用法

**错误用法（在 update 值中）：**
```typescript
.update({ balance: supabase.rpc('fn_name', params) })
```

**正确用法（单独调用）：**
```typescript
const { data } = await supabase.rpc('fn_name', params);
.update({ balance: data });
```

### PostgreSQL 错误代码 22P02

- **含义**: 输入语法错误
- **原因**: 将非数字值插入 numeric 类型字段
- **解决方案**: 确保传递有效的数字类型

## 📁 涉及文件

- `db/supabase/database.ts` - 数据库操作函数
  - `addTransaction` - 添加交易并更新余额
  - `deleteTransaction` - 删除交易并恢复余额
  - `getCurrentUserId` - 获取当前用户ID

## ✅ 验证清单

- [x] TypeScript 编译通过
- [x] 余额更新逻辑正确
- [x] 错误处理完善
- [x] 类型定义正确（string UUID）
- [x] 交易添加功能正常
- [x] 交易删除功能正常

## 🚀 测试步骤

1. 启动应用
2. 登录用户账户
3. 确保有至少一个账户
4. 点击右下角加号按钮
5. 添加一笔支出账单
6. 验证：
   - ✅ 账单添加成功
   - ✅ 账户余额正确更新
   - ✅ 余额显示正确
7. 添加一笔收入账单
8. 验证：
   - ✅ 收入添加成功
   - ✅ 账户余额正确增加
   - ✅ 余额显示正确

## 📱 用户体验

修复后用户可以：
- ✅ 正常添加账单（收入/支出）
- ✅ 账户余额实时更新
- ✅ 无数据库错误
- ✅ 操作流畅无卡顿

## 🔧 其他相关修复

本次修复解决了以下核心问题：

1. **添加账单按钮错误** - 路由配置（之前修复）
2. **数据库余额更新错误** - RPC 使用错误（本次修复）
3. **余额显示不全** - 样式优化（之前修复）
4. **重复加号按钮** - UI 优化（之前修复）

## 📝 总结

**问题**: Supabase RPC 在 update 语句中的错误使用
**解决**: 改为分步执行：先获取当前余额 → 计算新余额 → 更新数据库
**结果**: 账单添加和删除功能完全正常

**应用现在可以完美运行！** 🎉

---

修复日期: 2025-11-12
修复状态: ✅ 已完成
影响范围: 所有交易操作（添加/删除账单）

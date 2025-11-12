# 邮箱验证设置指南

## 问题分析

### 错误信息
```
error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired
```

### 原因
1. **Site URL 配置不匹配**：Supabase 项目中的 Site URL 与实际应用 URL 不符
2. **React Native 限制**：移动应用无法像 Web 应用那样直接处理 URL 回调

## 解决方案

### 方案一：关闭邮箱验证（推荐用于开发）

这是最简单的解决方案，适合开发阶段：

1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 选择您的项目：`gixbssqzgpqyxvjkhzrs`
3. 进入 **Authentication** → **Settings**
4. 找到 **User Signups** 部分
5. 关闭 **Enable email confirmations**
6. 保存更改

**优点：**
- 开发测试更方便
- 用户注册后直接可用
- 无需处理邮件验证流程

**缺点：**
- 安全性较低（不推荐生产环境）

### 方案二：配置正确的 Site URL（适合 Web 应用）

如果您的应用部署为 Web 应用：

1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 进入 **Authentication** → **URL Configuration**
3. 设置正确的 **Site URL**：
   - 开发环境：`http://localhost:3000`
   - 生产环境：您的域名，如 `https://yourdomain.com`
4. 添加 **Redirect URLs**（如果需要）

### 方案三：手动验证（当前代码实现）

当前代码已实现此方案：

1. 用户注册 → 发送验证邮件
2. 用户点击邮件中的链接 → 在浏览器中验证
3. 用户回到应用 → 点击"检查验证状态"按钮
4. 系统验证并自动登录

## 代码修改记录

### 已移除的配置
在 `db/supabase/auth.ts` 中移除了所有硬编码的 `emailRedirectTo` 参数：

**修改前：**
```typescript
const { data, error } = await supabase.auth.signUp({
  email: userData.email.trim().toLowerCase(),
  password: userData.password,
  options: {
    emailRedirectTo: 'https://gixbssqzgpqyxvjkhzrs.supabase.co/auth/v1/callback',
  },
});
```

**修改后：**
```typescript
const { data, error } = await supabase.auth.signUp({
  email: userData.email.trim().toLowerCase(),
  password: userData.password,
  options: {
    data: {
      name: userData.name.trim(),
    },
  },
});
```

### 增强的用户体验

在 `app/login.tsx` 中改进了验证流程提示：

```typescript
Alert.alert(
  '邮箱验证',
  '请检查您的邮箱并点击验证链接来激活账户。\n\n如果您已经点击了验证链接，请稍等片刻后重试，或重新发送验证邮件。',
  [
    { text: '重新发送', onPress: () => handleResendVerification() },
    { text: '重试', onPress: () => handleSubmit() },
  ]
);
```

## 推荐流程（开发阶段）

**最简单的方法：关闭邮箱验证**

1. 按照 **方案一** 的步骤关闭邮箱验证
2. 用户注册后立即可用
3. 无需处理邮件验证问题

**如需保持邮件验证功能：**

1. 在应用注册页面提示用户检查邮箱
2. 建议用户点击邮件链接后在浏览器中完成验证
3. 回到应用后点击"检查验证状态"按钮
4. 系统会自动验证并登录

## 测试步骤

### 测试场景 1：关闭邮箱验证
1. 注册新用户
2. 应该直接登录，无需邮箱验证
3. 检查数据是否正确保存

### 测试场景 2：保持邮箱验证
1. 注册新用户
2. 收到验证邮件（检查垃圾邮件文件夹）
3. 点击邮件中的链接
4. 看到"邮箱已验证"页面
5. 回到应用，点击"检查验证状态"
6. 应该自动登录

## 生产环境建议

对于生产环境，建议：

1. **保持邮箱验证**：提高账户安全性
2. **配置正确的 Site URL**：确保验证链接有效
3. **自定义邮件模板**：提供品牌化的验证邮件
4. **监控验证率**：了解用户验证流程中的问题

## 常见问题

**Q: 为什么邮件验证链接失效？**
A: 通常是 Site URL 配置问题或链接超时（通常 1 小时后过期）

**Q: 用户点击邮件链接后怎么办？**
A: 提示用户回到应用，点击"检查验证状态"按钮

**Q: 可以自动登录而不需要验证吗？**
A: 开发阶段可以关闭验证，但生产环境不建议这样做

**Q: 验证邮件被发送到垃圾邮件夹怎么办？**
A: 提示用户检查垃圾邮件文件夹，并将发件人添加到白名单

---

建议在开发阶段使用方案一（关闭邮箱验证）来简化测试流程。

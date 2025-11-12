# Supabase Migration Guide

This document outlines the migration from SQLite to Supabase for the Bill Tracker application.

## ✅ Migration Summary

### Database Migration Completed

Successfully migrated the following tables from SQLite to Supabase PostgreSQL:

1. **users** - User authentication and profile data
2. **accounts** - User's financial accounts
3. **transactions** - Financial transactions

### Key Changes

#### 1. User ID Type Change
- **Previous**: Integer-based user IDs
- **Current**: UUID-based user IDs (using Supabase Auth)

This provides better security and is the standard for cloud authentication systems.

#### 2. Authentication System
- **Previous**: Custom authentication with local password hashing
- **Current**: Supabase Auth (built-in email/password authentication with advanced features)

#### 3. Database Location
- **Previous**: Local SQLite database on device
- **Current**: Cloud-based PostgreSQL on Supabase

#### 4. New Authentication Features

**Email Verification:**
- Automatic email verification on registration
- Resend verification email functionality
- Email verification status tracking
- User-friendly verification screen

**Password Reset:**
- Forgot password feature
- Password reset via email
- Secure password update flow

**Session Management:**
- Persistent sessions across app restarts
- Automatic token refresh
- Auth state listeners for real-time updates
- Cleanup of auth subscriptions

**Enhanced UX:**
- Loading states for all auth operations
- Clear error messages
- Multiple auth modes in single screen (login/register/forgot-password/verification)
- Logout button in main screen
- Email verification check button

## 📁 New File Structure

### Configuration
- `lib/supabase.ts` - Supabase client configuration

### Database Services (Supabase)
- `db/supabase/` - New Supabase service layer
  - `auth.ts` - Authentication functions
  - `database.ts` - Database operations
  - `schema.ts` - TypeScript interfaces

### Updated Files

#### Zustand Stores (Now using Supabase)
- `store/useAuthStore.ts` - Auth state management
- `store/useAccountStore.ts` - Account state management
- `store/useTransactionStore.ts` - Transaction state management

#### App Components
- `app/(tabs)/index.tsx` - Updated to initialize auth and remove SQLite init
- `app/login.tsx` - Already compatible, uses auth store

## 🔐 Security Features

### Row Level Security (RLS)
All tables have RLS enabled with policies that ensure:
- Users can only access their own data
- Users can only modify their own data
- No cross-user data leakage

RLS Policies:
- `users` table: Users can only view/modify their own profile
- `accounts` table: Users can only access their own accounts
- `transactions` table: Users can only access their own transactions

### Authentication
- Secure password hashing handled by Supabase
- Automatic token management
- Session persistence across app restarts

## 🚀 How to Use

### 1. Login/Registration
The app automatically checks for an existing session on startup. Users can:

**Register:**
- Open the app
- Tap "还没有账户？点击注册" on login screen
- Enter name, email, and password
- Tap "注册"

**Login:**
- Enter registered email and password
- Tap "登录"

### 2. Using the App
Once logged in, the app works exactly as before:
- Add accounts
- Add transactions
- View balance and transaction history
- Search transactions

### 3. Logout
```typescript
import { useAuthStore } from '@/store/useAuthStore';

const { logout } = useAuthStore();
await logout();
```

## 🔧 Development

### Supabase Credentials
The Supabase project credentials are configured in `lib/supabase.ts`:
- URL: `https://gixbssqzgpqyxvjkhzrs.supabase.co`
- Anon Key: (configured in the client)

### Database Operations

All database operations now use Supabase instead of SQLite:

```typescript
// Example: Add a new account
import { addAccount } from '@/db/supabase/database';

const accountId = await addAccount(userId, {
  name: 'My Bank Account',
  balance: 1000,
  icon: '🏦',
});
```

### State Management

The Zustand stores have been updated to work with Supabase:

```typescript
import { useAuthStore } from '@/store/useAuthStore';
import { useAccountStore } from '@/store/useAccountStore';
import { useTransactionStore } from '@/store/useTransactionStore';

// Access state
const { user, isAuthenticated } = useAuthStore();
const { accounts, totalBalance } = useAccountStore();
const { transactions, totalIncome, totalExpenses } = useTransactionStore();
```

## 📊 Database Schema

### users
```sql
id: UUID (Primary Key, from auth.users)
email: TEXT
name: TEXT
created_at: TIMESTAMP
```

### accounts
```sql
id: SERIAL (Primary Key)
user_id: UUID (Foreign Key -> auth.users.id)
name: TEXT
balance: NUMERIC
icon: TEXT
created_at: TIMESTAMP
```

### transactions
```sql
id: SERIAL (Primary Key)
user_id: UUID (Foreign Key -> auth.users.id)
type: TEXT (CHECK: 'income' or 'expense')
amount: NUMERIC
category: TEXT
account_id: INTEGER (Foreign Key -> accounts.id)
date: TIMESTAMP
description: TEXT
created_at: TIMESTAMP
```

## 🔍 Testing

### Test Data Migration
If you have existing SQLite data, you would need to migrate it manually:

1. Export data from SQLite database
2. Transform user IDs from integers to UUIDs
3. Insert into Supabase using the SQL Editor or API

### Manual Testing
1. Register a new account
2. Add an account
3. Add transactions (income and expense)
4. Verify balance calculations
5. Search transactions
6. Logout and login again
7. Verify data persistence

## 🚨 Important Notes

### Breaking Changes
1. **User ID Type**: Changed from `number` to `string` (UUID)
2. **Authentication**: Now uses Supabase Auth instead of custom auth
3. **Database Location**: Cloud-based, requires internet connection

### Performance Considerations
- All database operations now require internet connectivity
- Supabase handles connection pooling and optimization
- RLS policies add minimal overhead but ensure data security

### Future Enhancements
1. Add email verification for new registrations
2. Implement password reset functionality
3. Add social login (Google, Apple, etc.)
4. Add real-time subscriptions for live data updates
5. Implement data export/import features

## 🛠️ Troubleshooting

### Common Issues

**Issue: "User not authenticated"**
- Solution: Ensure user is logged in before performing database operations
- Check `isAuthenticated` flag from auth store

**Issue: "Failed to fetch"**
- Solution: Check internet connection
- Verify Supabase project is active

**Issue: "Row Level Security policy violation"**
- Solution: Ensure user_id is set correctly in queries
- Check RLS policies are correctly configured

### Logs
Check console logs for detailed error messages from Supabase operations.

## 🔐 Email Verification Setup

### Important Note
Due to React Native's limitations with URL callbacks, email verification requires manual setup in Supabase Dashboard.

### Quick Fix for Development
To disable email verification during development:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `gixbssqzgpqyxvjkhzrs`
3. Navigate to **Authentication** → **Settings**
4. Under **User Signups**, disable **Enable email confirmations**
5. Save changes

This allows users to register and login immediately without email verification.

### Full Email Verification Setup
For production use, see [EMAIL_VERIFICATION_SETUP.md](./EMAIL_VERIFICATION_SETUP.md) for detailed configuration instructions.

## 🛠️ Troubleshooting

### Common Issue: Email Verification Link Expired
If you see this error when clicking email verification links:
```
error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired
```

**Solution:** Configure correct Site URL in Supabase Dashboard:
1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to your app's URL
3. Or disable email verification for development (see above)

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase React Native Guide](https://supabase.com/docs/guides/getting-started/quickstarts/react-native)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Email Verification Setup Guide](./EMAIL_VERIFICATION_SETUP.md)
- [UI Fixes Report](./UI_FIXES.md)

## 📱 UI 优化记录

### Recent Fixes (2025-11-12)
- Fixed balance display truncation on all pages
- Improved error messages for duplicate email registration
- Fixed navigation routes for modals
- Enhanced user guidance for new users
- Optimized button styles and layouts
- Fixed statistics page user data filtering
- Improved empty state displays

### Final UI Fixes (2025-11-12)
- **彻底修复余额显示**：明确指定容器宽度，添加 `flexWrap: 'wrap'`
- **修复统计页面**：添加用户过滤，确保只显示当前用户数据
- **优化按钮样式**：改进主按钮和链接按钮的视觉效果
- **改进头像显示**：添加边框突出显示
- **修复交易金额**：确保所有金额完整显示
- **完全重构样式系统**：统一的设计语言和视觉层次

**详细修复报告：** [UI_FINAL_FIXES.md](./UI_FINAL_FIXES.md)

---

Migration completed successfully! 🎉

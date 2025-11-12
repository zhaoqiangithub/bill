# 📱 Bill Tracker Claude - 部署指南

## 📋 目录

1. [部署前准备](#部署前准备)
2. [环境配置](#环境配置)
3. [构建应用](#构建应用)
4. [应用商店发布](#应用商店发布)
5. [常见问题](#常见问题)

---

## 🚀 部署前准备

### **必要账户**

#### 1. Apple Developer 账户 ($99/年)
- **注册地址**: [developer.apple.com](https://developer.apple.com)
- **用途**: iOS App Store 发布
- **注册流程**:
  1. 注册 Apple ID (如没有)
  2. 购买 Apple Developer Program 会员
  3. 验证开发者身份
  4. 等待激活 (通常 24-48 小时)

#### 2. Google Play Console ($25 一次性)
- **注册地址**: [play.google.com/console](https://play.google.com/console)
- **用途**: Google Play Store 发布
- **注册流程**:
  1. 使用 Google 账户登录
  2. 支付一次性注册费
  3. 验证身份
  4. 立即可用

#### 3. Expo 账户 (免费)
- **注册地址**: [expo.dev](https://expo.dev)
- **用途**: EAS Build 构建服务
- **注册流程**:
  1. 使用 GitHub/Google 账户登录
  2. 创建组织 (Organization)
  3. 记录组织 ID

---

## ⚙️ 环境配置

### **步骤 1: 登录 EAS CLI**

```bash
# 登录 Expo 账户
eas login

# 查看登录状态
eas whoami
```

### **步骤 2: 初始化项目**

```bash
# 项目已配置以下文件:
# ✅ eas.json - 构建配置
# ✅ app.json - 应用配置
# ✅ .env - 环境变量 (已添加到 .gitignore)
```

### **步骤 3: 配置应用标识符**

在 `app.json` 中更新以下信息:

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourname.billtrackerclaude",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.yourname.billtrackerclaude",
      "versionCode": 1
    }
  }
}
```

**⚠️ 重要**: 将 `com.yourname.billtrackerclaude` 替换为你自己的域名反转，例如:
- 如果你的域名是 `mycompany.com`，则使用 `com.mycompany.billtrackerclaude`
- 确保在 Apple Developer 和 Google Play Console 中注册的 Bundle ID 与此一致

### **步骤 4: 配置环境变量**

编辑 `.env` 文件:

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**生产环境建议**:
- 创建独立的 Supabase 项目用于生产
- 使用不同的数据库实例分离开发和生产数据
- 在 EAS 构建时通过 `--env` 标志注入环境变量

---

## 🏗️ 构建应用

### **构建类型**

项目配置了三种构建类型:

#### 1. Development Build (开发版)
```bash
npm run build:dev
# 或
eas build --platform all --profile development
```
- **用途**: 内部测试，包含开发工具
- **特点**: 支持热更新、调试工具
- **分发**: 仅限内部测试

#### 2. Preview Build (预览版)
```bash
npm run build:preview
# 或
eas build --platform all --profile preview
```
- **用途**: 外部测试，用户验收
- **特点**: 接近生产版本性能
- **分发**: TestFlight (iOS) / Internal Testing (Android)

#### 3. Production Build (生产版)
```bash
npm run build:prod
# 或
eas build --platform all --profile production
```
- **用途**: 应用商店发布
- **特点**: 优化性能，移除调试代码
- **分发**: App Store / Google Play

### **单独构建某个平台**

```bash
# 仅 iOS
eas build --platform ios --profile production

# 仅 Android
eas build --platform android --profile production
```

### **查看构建状态**

```bash
# 查看所有构建记录
eas build:list

# 查看特定构建详情
eas build:view [build-id]
```

### **构建日志**

```bash
# 实时查看构建日志
eas build:view [build-id] --logs
```

---

## 📦 应用商店发布

### **iOS App Store 发布**

#### 步骤 1: 构建并提交到 App Store Connect

```bash
# 构建生产版本 (自动上传到 App Store Connect)
eas build --platform ios --profile production

# 或直接提交 (如果已构建)
eas submit --platform ios
```

#### 步骤 2: 在 App Store Connect 配置应用

1. **访问**: [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. **创建新应用**:
   - 平台: iOS
   - 名称: Bill Tracker Claude
   - 主要语言: 简体中文
   - Bundle ID: 选择你注册的 ID
   - SKU: 自定义唯一标识符

3. **填写应用信息**:
   - **副标题**: 智能账单追踪助手
   - **类别**: 财务
   - **年龄分级**: 4+
   - **关键词**: 账单,记账,财务,支出,收入,管理
   - **描述**: 详见下方模板

#### 步骤 3: 上传应用截图

**iPhone 截图尺寸**:
- 6.7" (iPhone 15 Pro Max): 1290 x 2796
- 6.5" (iPhone 14 Pro Max): 1242 x 2688
- 5.5" (iPhone 8 Plus): 1242 x 2208

**iPad 截图尺寸**:
- 12.9" (iPad Pro): 2048 x 2732

**截图建议**:
- 至少 3 张，最多 10 张
- 展示核心功能: 添加账单、查看统计、账户管理
- 使用真实数据截图
- 包含中文界面

#### 步骤 4: 应用描述模板

```
Bill Tracker Claude - 让记账变得简单

🎯 核心功能
✅ 轻松记录收入和支出
✅ 多账户管理，支持自定义分类
✅ 可视化统计图表，清晰了解财务状况
✅ 云端同步，数据安全不丢失
✅ 支持离线使用，随时随地记账
✅ 智能分类，自动识别账单类型

🔒 隐私安全
- 您的数据仅存储在您的设备或您的云端账户中
- 我们不会收集或出售您的个人财务信息
- 支持生物识别锁，保护隐私

💡 适用场景
- 个人理财规划
- 家庭支出管理
- 学生生活费记录
- 小微企业流水账

🎨 界面特色
- 简洁直观的 Material Design
- 支持明暗主题切换
- 触觉反馈，操作更舒适
- 适配手机和平板

立即下载，开始您的理财之旅！
```

#### 步骤 5: 隐私政策

**必备**: 隐私政策URL (如 https://yourdomain.com/privacy)

**隐私政策模板**:

```markdown
# 隐私政策

最后更新: [日期]

## 我们收集的信息

### 个人身份信息
- 电子邮件地址 (仅在注册时)
- 用户名 (可选)

### 财务数据
- 您添加的收入和支出记录
- 账户余额信息
- 自定义的分类和标签

**注意**: 这些数据仅存储在:
1. 您的设备本地 (SQLite 数据库)
2. 您的 Supabase 云端账户 (如启用同步)

### 技术信息
- 设备类型和操作系统版本
- 应用使用日志 (用于改进体验)
- 崩溃报告

## 我们如何使用信息

- 提供账单记录和统计功能
- 同步数据到云端 (如启用)
- 改进应用性能和用户体验
- 提供客户支持

## 我们不做什么

❌ 不会出售您的个人或财务数据
❌ 不会向第三方分享您的信息 (除非法律要求)
❌ 不会显示广告
❌ 不会跟踪您的其他应用使用情况

## 数据安全

- 所有传输使用 HTTPS 加密
- Supabase 数据库启用行级安全 (RLS)
- 支持生物识别锁定 (如设备支持)

## 您的权利

- 随时删除您的账户和数据
- 导出您的所有数据
- 选择禁用云端同步

## 联系我们

如有问题，请联系: support@yourdomain.com
```

#### 步骤 6: 提交审核

1. 完成所有必填信息
2. 点击"提交审核"
3. 等待审核结果 (通常 24-48 小时)
4. 审核通过后，应用将在 24 小时内上线

**常见审核被拒原因**:
- 权限说明不清楚 → 在 app.json 的 infoPlist 中添加说明
- 缺少隐私政策 → 添加隐私政策URL
- 应用崩溃 → 使用 TestFlight 充分测试
- 描述不准确 → 确保描述与实际功能一致

---

### **Google Play Store 发布**

#### 步骤 1: 构建并生成 AAB

```bash
# 构建 Android 生产版本
eas build --platform android --profile production

# 查看下载链接
eas build:list
```

#### 步骤 2: 在 Play Console 创建应用

1. **访问**: [play.google.com/console](https://play.google.com/console)
2. **创建应用**:
   - 应用名称: Bill Tracker Claude
   - 默认语言: 简体中文
   - 应用或游戏: 应用
   - 免费或付费: 免费

#### 步骤 3: 设置应用详情

**应用信息**:
- **简短描述** (80 字符内): 智能账单追踪，助您轻松管理财务
- **完整描述**: 详见上方 iOS 描述模板

**类别**: 财务

#### 步骤 4: 上传素材

**应用图标**:
- 512 x 512 PNG
- 格式: 图标 + 背景色
- 文件大小: 最大 1024 KB

**功能图片** (Featured Graphic):
- 1024 x 500 PNG 或 JPG
- 展示应用亮点

**手机截图**:
- 至少 2 张 (推荐 8 张)
- 16:9 或 9:16 比例
- PNG 或 JPG 格式
- 尺寸: 320px - 3840px

**平板截图** (可选):
- 至少 1 张

#### 步骤 5: 内容分级

**问卷调查**:
- 目标用户: 成人
- 暴力内容: 无
- 赌博/彩票: 无
- 毒品/烟草: 无
- 成人/性内容: 无
- 危险行为: 无
- 用户生成内容: 无

#### 步骤 6: 发布设置

**目标受众和内容**:
- 主要受众: 成人
- 包含儿童内容: 否

**定价和分发**:
- 定价: 免费
- 国家/地区: 选择要分发的国家

#### 步骤 7: 发布应用

```bash
# 上传 AAB 文件
eas submit --platform android
```

或在 Play Console:
1. 进入"生产版本"
2. 点击"创建新版本"
3. 上传 AAB 文件
4. 填写版本说明
5. 选择发布方式:
   - **全量发布**: 立即对所有用户可见
   - **逐步发布**: 逐步扩大范围 (推荐 5% → 25% → 50% → 100%)
6. 点击"开始发布"

**审核时间**: 通常几分钟到 3 天

---

## 🔧 常见问题

### **Q1: EAS Build 失败**

```bash
# 清除缓存
eas build:clear

# 重新安装依赖
rm -rf node_modules
npm install

# 查看构建日志
eas build:list
# 点击构建ID查看日志
```

**常见错误**:
- **依赖冲突**: 检查 package.json 中的版本兼容性
- **TypeScript 错误**: 运行 `npm run lint` 检查
- **Android 签名错误**: 检查 keystore 配置

### **Q2: App Store 审核被拒**

**权限被拒**:
```json
// 确保 app.json 中有权限说明
{
  "ios": {
    "infoPlist": {
      "NSCameraUsageDescription": "需要相机权限来...",
      "NSPhotoLibraryUsageDescription": "需要相册权限来..."
    }
  }
}
```

**隐私政策缺失**:
- 确保应用商店信息中有隐私政策URL
- 链接必须可访问，内容必须完整

### **Q3: Google Play 签名问题**

```bash
# 生成新密钥库
keytool -genkeypair -v -storetype PKCS12 -keystore upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000

# 配置到 eas.json
{
  "android": {
    "buildType": "apk"
  }
}
```

### **Q4: 环境变量不生效**

```bash
# 确保以 EXPO_PUBLIC_ 开头
# 重新启动开发服务器
npx expo start --clear
```

### **Q5: Supabase 连接失败**

1. 检查 Supabase 项目状态
2. 验证 URL 和 API Key
3. 检查 RLS (行级安全) 策略
4. 查看网络连接

---

## ✅ 部署检查清单

### **部署前检查**
- [ ] 已注册 Apple Developer 账户
- [ ] 已注册 Google Play Console 账户
- [ ] 已登录 Expo 账户 (`eas login`)
- [ ] Bundle ID/Package Name 已确认 (唯一且未使用)
- [ ] 应用图标准备 (1024x1024)
- [ ] 启动画面准备
- [ ] 隐私政策已创建并上线
- [ ] 所有 `console.log` 已移除 (生产版本)

### **构建检查**
- [ ] 预览版构建成功
- [ ] 在真实设备上测试
- [ ] 测试离线功能
- [ ] 测试所有核心功能
- [ ] 检查性能 (无内存泄漏)
- [ ] 审核崩溃日志

### **应用商店检查**
- [ ] 应用描述完整
- [ ] 截图已上传 (iOS: iPhone + iPad, Android: 手机 + 平板)
- [ ] 关键词已设置
- [ ] 年龄分级正确
- [ ] 隐私政策链接有效
- [ ] 应用分类正确

### **发布后**
- [ ] 监控崩溃报告 (Xcode Organizer / Play Console)
- [ ] 收集用户反馈
- [ ] 准备下一次更新

---

## 📞 获取帮助

### **文档资源**
- [Expo 文档](https://docs.expo.dev)
- [EAS Build 指南](https://docs.expo.dev/build/introduction/)
- [App Store 审核指南](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play 政策中心](https://play.google.com/about/developer-content-policy/)

### **社区支持**
- [Expo 社区论坛](https://forums.expo.dev)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/expo)

---

## 📝 更新日志

### v1.0.0 (当前版本)
- ✅ 初始版本发布
- ✅ 基础账单记录功能
- ✅ 账户管理
- ✅ 数据统计
- ✅ Supabase 集成
- ✅ 离线支持

### 计划功能 (v1.1.0)
- [ ] 数据导出功能
- [ ] 更多图表类型
- [ ] 深色模式优化
- [ ] 预算设置和提醒

---

**© 2025 Bill Tracker Claude. 保留所有权利.**

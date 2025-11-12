# 🚀 快速开始 - iOS & Android 部署

> 💡 本指南将帮助你在 30 分钟内完成应用构建和部署

---

## 📋 前置准备 (5分钟)

### **1. 注册必要账户**
- [ ] [Apple Developer](https://developer.apple.com) - $99/年 (iOS 发布)
- [ ] [Google Play Console](https://play.google.com/console) - $25一次性 (Android 发布)
- [ ] [Expo 账户](https://expo.dev) - 免费 (EAS Build)

### **2. 安装工具**
```bash
# 检查 Node.js (需要 18+)
node --version

# EAS CLI 已安装 (在项目中)
npx eas --version
```

### **3. 登录 Expo**
```bash
eas login
```

---

## ⚙️ 项目配置 (5分钟)

### **1. 更新应用标识符**

编辑 `app.json`:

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

**⚠️ 重要**: 将 `com.yourname` 替换为你的域名反转，如 `com.mycompany`

### **2. 配置 Supabase (如需独立生产环境)**

创建新的 Supabase 项目，然后更新 `.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_production_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
```

---

## 🏗️ 构建应用 (10分钟)

### **构建预览版本 (推荐先测试)**

```bash
# 构建所有平台
npm run build:preview

# 或单独构建
eas build --platform ios --profile preview
eas build --platform android --profile preview
```

### **查看构建进度**

```bash
# 查看构建列表
eas build:list

# 查看实时日志
eas build:view [build-id] --logs
```

**预计时间**: 10-15 分钟

### **测试应用**

**iOS**:
- 下载: TestFlight
- 构建完成后会收到邮件邀请

**Android**:
- 下载: Google Play Console Internal Testing
- 在 Play Console 查看下载链接

---

## 📦 发布到应用商店 (10分钟)

### **构建生产版本**

```bash
# 构建并自动提交
npm run build:prod

# 手动提交 (如已构建)
eas submit --platform all
```

### **iOS - App Store Connect**

1. 访问 [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. 创建新应用
3. 填写信息:
   - 名称: Bill Tracker Claude
   - Bundle ID: `com.yourname.billtrackerclaude`
   - SKU: `bill-tracker-claude-001`

4. 上传截图:
   - iPhone: 3-10张 (1290x2796, 1242x2688, 1242x2208)
   - iPad: 3-10张 (2048x2732)

5. 填写描述 (复制下方模板)

```markdown
Bill Tracker Claude - 让记账变得简单

🎯 核心功能
✅ 轻松记录收入和支出
✅ 多账户管理，支持自定义分类
✅ 可视化统计图表，清晰了解财务状况
✅ 云端同步，数据安全不丢失
✅ 支持离线使用，随时随地记账

立即下载，开始您的理财之旅！
```

6. 设置隐私政策: 创建并上传隐私政策
7. 提交审核

**审核时间**: 24-48 小时

### **Android - Google Play Console**

1. 访问 [play.google.com/console](https://play.google.com/console)
2. 创建应用
3. 填写信息:
   - 名称: Bill Tracker Claude
   - 包名: `com.yourname.billtrackerclaude`
   - 默认语言: 简体中文

4. 上传素材:
   - 图标: 512x512 PNG
   - 功能图片: 1024x500 PNG
   - 截图: 2-8张 (手机) + 2-8张 (平板)

5. 内容分级: 回答问卷 (成人，4+)

6. 发布设置:
   - 价格: 免费
   - 国家/地区: 选择分发国家
   - 发布方式: 逐步发布 (推荐)

**审核时间**: 几分钟到 3 天

---

## ✅ 验证清单

### **构建前**
- [ ] Bundle ID/Package 唯一且已注册
- [ ] 版本号已更新
- [ ] 环境变量已配置
- [ ] 无 TypeScript 错误 (`npm run lint`)

### **测试阶段**
- [ ] 预览版本在真机测试通过
- [ ] 所有核心功能正常工作
- [ ] 离线模式正常
- [ ] 云端同步正常 (如启用)

### **发布前**
- [ ] 应用图标 (1024x1024 / 512x512)
- [ ] 启动画面已设置
- [ ] 应用截图 (iOS: iPhone + iPad, Android: 手机)
- [ ] 隐私政策已上线
- [ ] 应用描述已填写

### **发布后**
- [ ] 监控崩溃报告
- [ ] 收集用户反馈
- [ ] 准备更新版本

---

## 🔧 常用命令

```bash
# 登录
eas login

# 查看状态
eas whoami
eas build:list

# 构建
npm run build:dev      # 开发版
npm run build:preview  # 预览版
npm run build:prod     # 生产版

# 提交
eas submit --platform ios
eas submit --platform android
eas submit --platform all

# 查看日志
eas build:view [build-id] --logs

# 清除缓存
eas build:clear
```

---

## 🆘 常见问题

### **Q: 构建失败？**
```bash
# 1. 清除缓存
eas build:clear

# 2. 重新安装依赖
rm -rf node_modules
npm install

# 3. 查看详细日志
eas build:list
# 点击构建ID查看错误信息
```

### **Q: Bundle ID 已存在？**
- 使用更唯一的 Bundle ID
- 如: `com.yourcompanyname.billtrackerclaude.appname`

### **Q: iOS 审核被拒？**
- 检查权限说明 (`app.json` 中的 `infoPlist`)
- 确保隐私政策链接可访问
- 使用 TestFlight 充分测试

### **Q: Android 签名问题？**
```bash
# 生成新密钥
keytool -genkeypair -v -storetype PKCS12 -keystore upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

---

## 📚 完整文档

- [详细部署指南](./DEPLOYMENT.md) - 完整的部署文档
- [应用商店素材指南](./STORE_ASSETS.md) - 图标、截图、文案指南

---

## 🎉 下一步

1. ✅ 完成预览版本构建和测试
2. ✅ 注册开发者账户
3. ✅ 准备应用素材 (图标、截图)
4. ✅ 构建生产版本
5. ✅ 提交到应用商店
6. ✅ 等待审核并上线

**预计总时间**: 2-3 小时 (不含审核时间)

---

**💬 需要帮助？**
- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 详细文档
- 访问 [Expo 文档](https://docs.expo.dev)
- 在 [Expo 社区论坛](https://forums.expo.dev) 寻求帮助

---

**© 2025 Bill Tracker Claude**

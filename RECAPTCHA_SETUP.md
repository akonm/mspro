# reCAPTCHA Enterprise 集成指南

## 🎉 恭喜！reCAPTCHA Enterprise 已集成完成

您的网站现在拥有 Google reCAPTCHA Enterprise 保护，可以有效防止机器人和恶意行为。

## 📋 已集成的功能

### ✅ 前端集成
- ✅ 登录表单 reCAPTCHA 验证
- ✅ 注册表单 reCAPTCHA 验证
- ✅ 管理员登录 reCAPTCHA 验证
- ✅ 下载操作 reCAPTCHA 验证（可选）
- ✅ 自动隐私声明

### ✅ 后端验证
- ✅ Firebase Functions 令牌验证
- ✅ 风险得分评估
- ✅ 活动记录到 Firestore
- ✅ 统计数据收集

### ✅ 新增文件
1. **`recaptcha.js`** - reCAPTCHA 前端模块
2. **`functions/index.js`** - Firebase Functions 后端验证
3. **`functions/package.json`** - Node.js 依赖配置

## 🔧 配置步骤

### 步骤 1：启用 reCAPTCHA Enterprise API

1. **访问 Google Cloud Console**
   ```
   https://console.cloud.google.com/apis/library/recaptchaenterprise.googleapis.com?project=akinktogo
   ```

2. **启用 API**
   - 点击 "启用"
   - 等待 API 启用完成

### 步骤 2：配置 reCAPTCHA 密钥

您的密钥已配置：
- **站点密钥**: `6LcIWg0sAAAAAOXwIWOL2G1zuVUOawv8BXRuU95M`
- **项目 ID**: `akinktogo`

如需创建新密钥：

1. **访问 reCAPTCHA Enterprise 控制台**
   ```
   https://console.cloud.google.com/security/recaptcha?project=akinktogo
   ```

2. **创建密钥**
   - 点击 "创建密钥"
   - 显示名称：mspaint
   - 平台类型：网站
   - 域名：添加您的域名（例如：example.com）
   - 集成类型：Score-based（基于得分）

3. **获取密钥**
   - 复制站点密钥（公钥）
   - 更新 `recaptcha.js` 中的 `siteKey`

### 步骤 3：部署 Firebase Functions

1. **安装 Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **登录 Firebase**
   ```bash
   firebase login
   ```

3. **初始化 Functions（如果还没有）**
   ```bash
   firebase init functions
   ```
   - 选择 JavaScript
   - 选择已存在的项目：akinktogo
   - 安装依赖：Yes

4. **安装依赖**
   ```bash
   cd functions
   npm install
   ```

5. **部署 Functions**
   ```bash
   firebase deploy --only functions
   ```

6. **记录 Function URL**
   部署成功后，您会看到：
   ```
   ✔  functions[verifyRecaptcha(us-central1)]: Successful create operation.
   Function URL: https://us-central1-akinktogo.cloudfunctions.net/verifyRecaptcha
   ```

7. **更新前端 URL**
   编辑 `recaptcha.js` 第 90 行，更新为实际的 Function URL。

### 步骤 4：配置 Firestore 安全规则

在 Firestore 规则中添加：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // reCAPTCHA 日志（仅后端可写）
    match /recaptcha_logs/{logId} {
      allow read: if isAdmin();
      allow write: if false; // 仅 Functions 可写
    }
    
    // 活动记录
    match /activities/{activityId} {
      allow read: if isAdmin();
      allow create: if request.auth != null;
      allow update, delete: if false;
    }
    
    // 检查是否是管理员
    function isAdmin() {
      return request.auth != null && 
             request.auth.token.email in [
               'admin@example.com'
             ];
    }
  }
}
```

### 步骤 5：启用 Firestore（如果还没有）

1. **访问 Firestore 控制台**
   ```
   https://console.firebase.google.com/project/akinktogo/firestore
   ```

2. **创建数据库**
   - 点击 "创建数据库"
   - 选择位置：asia-east1
   - 应用安全规则

## 🎯 使用说明

### 前端使用

#### 1. 登录时自动验证
```javascript
// auth.js 中已集成
async function loginWithEmail() {
    // reCAPTCHA 验证会自动执行
    const recaptchaToken = await verifyRecaptchaForLogin();
    // 继续登录流程...
}
```

#### 2. 注册时自动验证
```javascript
async function registerWithEmail() {
    // reCAPTCHA 验证会自动执行
    const recaptchaToken = await verifyRecaptchaForRegister();
    // 继续注册流程...
}
```

#### 3. 自定义操作验证
```javascript
// 例如：下载脚本时
async function downloadScript() {
    const token = await verifyRecaptchaForDownload();
    // 继续下载流程...
}
```

### 后端验证（可选）

如果需要在后端进一步验证：

```javascript
// 调用 Firebase Function
const response = await fetch('https://us-central1-akinktogo.cloudfunctions.net/verifyRecaptcha', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        token: recaptchaToken,
        action: 'login'
    })
});

const result = await response.json();
if (result.success && result.score >= 0.5) {
    // 验证通过
    console.log('reCAPTCHA 得分:', result.score);
} else {
    // 疑似机器人
    console.log('验证失败');
}
```

## 📊 风险得分说明

reCAPTCHA Enterprise 返回 0.0 到 1.0 的得分：

| 得分范围 | 含义 | 建议操作 |
|---------|------|---------|
| 0.9 - 1.0 | 极高可信度 | 允许操作 |
| 0.7 - 0.9 | 高可信度 | 允许操作 |
| 0.5 - 0.7 | 中等可信度 | 允许操作，可能需要额外验证 |
| 0.3 - 0.5 | 低可信度 | 建议额外验证（如邮箱验证） |
| 0.0 - 0.3 | 疑似机器人 | 阻止操作或要求人工验证 |

**当前阈值**: 0.5（可在 `recaptcha.js` 中调整）

## 🔍 监控和统计

### 查看 reCAPTCHA 统计

访问 Function 端点：
```
https://us-central1-akinktogo.cloudfunctions.net/recaptchaStats
```

返回数据示例：
```json
{
  "total": 100,
  "passed": 85,
  "failed": 15,
  "passRate": "85.00%",
  "averageScore": 0.78,
  "actionStats": {
    "login": { "total": 50, "passed": 45 },
    "register": { "total": 30, "passed": 25 },
    "admin_login": { "total": 20, "passed": 15 }
  }
}
```

### 在 Firestore 中查看日志

1. **访问 Firestore**
   ```
   https://console.firebase.google.com/project/akinktogo/firestore
   ```

2. **查看集合**
   - `recaptcha_logs` - reCAPTCHA 验证日志
   - `activities` - 用户活动记录

## 🛡️ 安全最佳实践

### 1. 保护密钥
- ✅ 站点密钥（公钥）可以公开
- ❌ 永远不要在前端暴露服务器密钥
- ✅ 使用环境变量存储敏感信息

### 2. 验证流程
- ✅ 前端生成令牌
- ✅ 后端验证令牌
- ✅ 检查操作名称匹配
- ✅ 评估风险得分

### 3. 阈值设置
- 根据实际情况调整得分阈值
- 监控误报率和漏报率
- 对不同操作设置不同阈值

### 4. 用户体验
- ✅ reCAPTCHA v3 无需用户交互
- ✅ 自动在后台验证
- ✅ 不影响用户体验

## 🎨 界面集成

### 隐私声明

已自动添加到登录/注册表单底部：
```
本站受 reCAPTCHA 保护，适用 Google 隐私政策和服务条款
```

### reCAPTCHA 徽章

Google 会自动在页面右下角显示徽章：
```
Protected by reCAPTCHA
Privacy - Terms
```

如需隐藏徽章（需要在隐私政策中说明）：
```css
.grecaptcha-badge {
    visibility: hidden;
}
```

## 📈 数据分析

### Firestore 数据结构

#### recaptcha_logs 集合
```javascript
{
  action: 'login',           // 操作类型
  score: 0.85,              // 风险得分
  passed: true,             // 是否通过
  timestamp: Timestamp,     // 时间戳
  ip: '192.168.1.1'        // IP 地址
}
```

#### activities 集合
```javascript
{
  action: 'login',          // 操作类型
  user: 'user@example.com', // 用户邮箱
  recaptchaToken: 'token',  // reCAPTCHA 令牌
  timestamp: Timestamp,     // 时间戳
  userAgent: 'Mozilla/...'  // 用户代理
}
```

## 🔧 高级配置

### 自定义操作

在 `recaptcha.js` 中添加新操作：

```javascript
const RECAPTCHA_CONFIG = {
    actions: {
        login: 'login',
        register: 'register',
        adminLogin: 'admin_login',
        download: 'download',
        comment: 'comment',
        // 添加您的自定义操作
        customAction: 'custom_action'
    }
};

// 创建对应的验证函数
async function verifyRecaptchaForCustomAction() {
    return await executeRecaptcha(RECAPTCHA_CONFIG.actions.customAction);
}
```

### 调整得分阈值

编辑 `recaptcha.js`：
```javascript
const RECAPTCHA_CONFIG = {
    scoreThreshold: 0.5,  // 改为您需要的值（0.0 - 1.0）
};
```

### 不同操作不同阈值

```javascript
function getThresholdForAction(action) {
    const thresholds = {
        'login': 0.3,        // 登录要求较低
        'register': 0.5,     // 注册要求中等
        'admin_login': 0.7,  // 管理员登录要求高
        'download': 0.4      // 下载要求较低
    };
    return thresholds[action] || 0.5;
}
```

## 🐛 故障排除

### 问题 1: reCAPTCHA 未加载

**症状**: 控制台显示 "grecaptcha is not defined"

**解决方案**:
1. 检查网络连接
2. 确认脚本标签正确：
   ```html
   <script src="https://www.google.com/recaptcha/enterprise.js?render=YOUR_SITE_KEY"></script>
   ```
3. 检查站点密钥是否正确

### 问题 2: 令牌验证失败

**症状**: 后端返回 "Invalid token"

**解决方案**:
1. 检查站点密钥和项目 ID 是否匹配
2. 确认域名已添加到 reCAPTCHA 控制台
3. 检查令牌是否过期（令牌有效期 2 分钟）

### 问题 3: Function 部署失败

**症状**: `firebase deploy` 报错

**解决方案**:
1. 确认已安装所有依赖：`npm install`
2. 检查 Node.js 版本（需要 18+）
3. 确认 Firebase 项目已选择：`firebase use akinktogo`

### 问题 4: CORS 错误

**症状**: 浏览器控制台显示 CORS 错误

**解决方案**:
Functions 已配置 CORS，如果仍有问题：
```javascript
res.set('Access-Control-Allow-Origin', 'https://yourdomain.com');
```

## 📞 获取帮助

### 查看日志

**Firebase Functions 日志**:
```bash
firebase functions:log
```

**浏览器控制台**:
按 F12 查看详细错误信息

### 测试 reCAPTCHA

访问测试页面：
```
https://www.google.com/recaptcha/admin/site/YOUR_SITE_KEY/test
```

### 文档链接

- [reCAPTCHA Enterprise 文档](https://cloud.google.com/recaptcha-enterprise/docs)
- [Firebase Functions 文档](https://firebase.google.com/docs/functions)
- [Firestore 安全规则](https://firebase.google.com/docs/firestore/security/get-started)

## ✅ 检查清单

部署前确认：

- [ ] reCAPTCHA Enterprise API 已启用
- [ ] 站点密钥已配置
- [ ] 域名已添加到 reCAPTCHA 控制台
- [ ] Firebase Functions 已部署
- [ ] Firestore 已启用
- [ ] 安全规则已配置
- [ ] 前端脚本已引入
- [ ] 测试登录/注册功能
- [ ] 查看 Firestore 日志
- [ ] 检查统计数据

## 🎉 完成！

您的网站现在拥有企业级的机器人防护！

reCAPTCHA Enterprise 将：
- ✅ 自动检测可疑行为
- ✅ 阻止机器人攻击
- ✅ 保护用户账号安全
- ✅ 提供详细的分析数据
- ✅ 不影响真实用户体验

开始使用吧！🚀

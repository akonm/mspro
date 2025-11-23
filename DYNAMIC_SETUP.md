# 动态网站部署指南

## 📋 架构说明

```
前端 (HTML/CSS/JS)
    ↓
Nginx (反向代理)
    ↓
Node.js + Express (后端服务器)
    ↓
MongoDB (数据库)
```

## 🚀 服务器部署步骤

### 1. 安装MongoDB

```bash
# 添加MongoDB仓库
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] \
  https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# 更新并安装
sudo apt update
sudo apt install -y mongodb-org

# 启动MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# 验证安装
mongosh --version
```

### 2. 安装PM2进程管理器

```bash
sudo npm install -g pm2
```

### 3. 克隆并部署项目

```bash
# 克隆项目
cd ~
git clone https://github.com/akonm/mspro.git
cd mspro

# 安装依赖
npm install

# 启动服务
pm2 start server.js --name mspaint

# 保存PM2配置
pm2 save

# 设置开机自启
pm2 startup
# 执行输出的命令
```

### 4. 配置Nginx反向代理

```bash
# 创建Nginx配置
sudo nano /etc/nginx/sites-available/mspaint
```

粘贴以下内容：

```nginx
server {
    listen 80;
    server_name 18.140.238.39;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # 静态文件缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|mp4|mp3)$ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

启用配置：

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/mspaint /etc/nginx/sites-enabled/

# 删除默认配置
sudo rm /etc/nginx/sites-enabled/default

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

### 5. 使用自动部署脚本（推荐）

```bash
# 给脚本添加执行权限
chmod +x ~/mspro/deploy.sh

# 运行部署脚本
~/mspro/deploy.sh
```

## 🔧 常用命令

### PM2管理

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs mspaint

# 重启服务
pm2 restart mspaint

# 停止服务
pm2 stop mspaint

# 删除服务
pm2 delete mspaint
```

### MongoDB管理

```bash
# 连接MongoDB
mongosh

# 查看数据库
show dbs

# 使用数据库
use mspaint

# 查看集合
show collections

# 查询数据
db.games.find()
db.users.find()
```

### 更新代码

```bash
cd ~/mspro
git pull
npm install
pm2 restart mspaint
```

## 📊 API接口文档

### 游戏相关

#### 获取所有游戏
```
GET /api/games
```

响应：
```json
[
  {
    "_id": "...",
    "name": "游戏名称",
    "description": "游戏描述",
    "image": "图片URL",
    "downloads": 100,
    "views": 500,
    "createdAt": "2024-11-23T..."
  }
]
```

#### 获取单个游戏
```
GET /api/games/:id
```

#### 增加下载量
```
POST /api/games/:id/download
```

响应：
```json
{
  "downloads": 101
}
```

### 用户相关

#### 用户注册
```
POST /api/register
Content-Type: application/json

{
  "username": "用户名",
  "email": "email@example.com",
  "password": "密码"
}
```

#### 用户登录
```
POST /api/login
Content-Type: application/json

{
  "email": "email@example.com",
  "password": "密码"
}
```

响应：
```json
{
  "message": "登录成功",
  "user": {
    "id": "...",
    "username": "用户名",
    "email": "email@example.com"
  }
}
```

### 统计数据

#### 获取统计
```
GET /api/stats
```

响应：
```json
{
  "totalGames": 10,
  "totalDownloads": 1000,
  "totalViews": 5000,
  "totalUsers": 50
}
```

## 🔐 安全建议

### 1. 密码加密

安装bcrypt：
```bash
npm install bcrypt
```

修改`server.js`中的密码处理：
```javascript
const bcrypt = require('bcrypt');

// 注册时加密
const hashedPassword = await bcrypt.hash(password, 10);

// 登录时验证
const isValid = await bcrypt.compare(password, user.password);
```

### 2. JWT认证

安装jsonwebtoken：
```bash
npm install jsonwebtoken
```

### 3. 环境变量

创建`.env`文件：
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/mspaint
JWT_SECRET=your-secret-key
NODE_ENV=production
```

### 4. HTTPS配置

```bash
# 安装Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取SSL证书（需要域名）
sudo certbot --nginx -d your-domain.com
```

## 🐛 故障排查

### 服务无法启动

```bash
# 查看PM2日志
pm2 logs mspaint --lines 100

# 查看MongoDB状态
sudo systemctl status mongod

# 查看Nginx错误日志
sudo tail -f /var/log/nginx/error.log
```

### 端口被占用

```bash
# 查看端口占用
sudo netstat -tulpn | grep 3000

# 或使用lsof
sudo lsof -i :3000
```

### MongoDB连接失败

```bash
# 检查MongoDB状态
sudo systemctl status mongod

# 重启MongoDB
sudo systemctl restart mongod

# 查看MongoDB日志
sudo tail -f /var/log/mongodb/mongod.log
```

## 📈 性能优化

### 1. 启用Gzip压缩

在Nginx配置中添加：
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1000;
```

### 2. MongoDB索引

```javascript
// 在server.js中添加索引
GameSchema.index({ name: 1 });
GameSchema.index({ createdAt: -1 });
UserSchema.index({ email: 1 });
```

### 3. Redis缓存（可选）

```bash
sudo apt install -y redis-server
npm install redis
```

## 🔄 备份策略

### MongoDB备份

```bash
# 创建备份脚本
nano ~/backup-mongodb.sh
```

```bash
#!/bin/bash
BACKUP_DIR=~/backups/mongodb
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
mongodump --out $BACKUP_DIR/$DATE
echo "备份完成: $BACKUP_DIR/$DATE"
```

```bash
chmod +x ~/backup-mongodb.sh

# 添加到crontab（每天凌晨2点备份）
crontab -e
# 添加: 0 2 * * * ~/backup-mongodb.sh
```

## 📞 技术支持

- 查看服务状态: `pm2 status`
- 查看日志: `pm2 logs mspaint`
- 重启服务: `pm2 restart mspaint`
- MongoDB管理: `mongosh`

---

**最后更新**: 2025-11-23

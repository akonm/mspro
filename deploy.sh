#!/bin/bash

# 动态网站部署脚本

echo "🚀 开始部署动态网站..."

# 1. 更新代码
echo "📥 拉取最新代码..."
cd ~/mspro
git pull

# 2. 安装依赖
echo "📦 安装Node.js依赖..."
npm install

# 3. 停止旧服务
echo "⏹️  停止旧服务..."
pm2 stop mspaint 2>/dev/null || true

# 4. 启动新服务
echo "▶️  启动新服务..."
pm2 start server.js --name mspaint

# 5. 保存PM2配置
pm2 save

# 6. 设置开机自启
pm2 startup

# 7. 配置Nginx反向代理
echo "🔧 配置Nginx..."
sudo tee /etc/nginx/sites-available/mspaint > /dev/null <<EOF
server {
    listen 80;
    server_name 18.140.238.39;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }

    # 静态文件缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|mp4|mp3)$ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# 8. 启用配置
sudo ln -sf /etc/nginx/sites-available/mspaint /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# 9. 测试Nginx配置
sudo nginx -t

# 10. 重启Nginx
sudo systemctl restart nginx

# 11. 检查服务状态
echo ""
echo "✅ 部署完成！"
echo ""
echo "📊 服务状态："
pm2 status
echo ""
echo "🌐 访问地址："
echo "   http://18.140.238.39"
echo ""
echo "📝 查看日志："
echo "   pm2 logs mspaint"
echo ""

# Cloudflare Pages 部署指南

## 问题修复

### ✅ 已修复的问题

1. **视频文件大小写问题**
   - 问题：`mp4/001.MP4` (大写) vs `mp4/001.mp4` (小写)
   - 原因：Windows不区分大小写，但Linux服务器严格区分
   - 解决：统一使用小写 `.mp4`

2. **CORS配置**
   - 添加了 `_headers` 文件配置跨域访问
   - 允许视频和音频文件跨域加载

## 部署步骤

### 1. 准备文件

确保以下文件存在且路径正确：
```
├── index.html
├── styles.css
├── script.js
├── auth.js
├── loading.html
├── _headers (Cloudflare配置)
├── mp4/
│   ├── 001.mp4 (注意小写)
│   └── bgm.mp3
├── images/
│   └── games/ (所有游戏图片)
└── games/ (游戏页面)
```

### 2. 文件名检查清单

**重要：确保所有文件名使用正确的大小写**

- ✅ `mp4/001.mp4` (小写)
- ✅ `mp4/bgm.mp3` (小写)
- ✅ 所有图片文件使用小写扩展名 `.jpg`, `.png`

### 3. Cloudflare Pages 部署

#### 方法一：通过Git部署（推荐）

1. 将项目推送到GitHub/GitLab
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
3. 进入 **Pages** → **Create a project**
4. 连接你的Git仓库
5. 配置构建设置：
   - **Build command**: 留空
   - **Build output directory**: `/`
   - **Root directory**: `/`
6. 点击 **Save and Deploy**

#### 方法二：直接上传

1. 登录 Cloudflare Dashboard
2. 进入 **Pages** → **Create a project** → **Upload assets**
3. 将整个项目文件夹拖拽上传
4. 等待部署完成

### 4. 验证部署

部署完成后，访问你的网站并检查：

- ✅ 视频是否正常播放
- ✅ 背景音乐是否加载
- ✅ 游戏图片是否显示
- ✅ 登录功能是否正常
- ✅ 控制台无404错误

### 5. 常见问题

#### 视频不播放

**原因**：
- 文件名大小写不匹配
- 视频文件太大（超过25MB）
- MIME类型配置错误

**解决方案**：
```html
<!-- 确保使用正确的文件名 -->
<video autoplay loop muted playsinline preload="auto">
    <source src="mp4/001.mp4" type="video/mp4">
</video>
```

#### 音频不播放

**原因**：
- 浏览器自动播放策略限制
- 文件路径错误

**解决方案**：
- 添加 `muted` 属性
- 使用用户交互触发播放

#### 图片404错误

**原因**：
- 文件名大小写不匹配
- 文件未上传

**解决方案**：
- 检查 `images/games/` 目录
- 确保所有图片都已生成（运行 `python generate_placeholders.py`）

### 6. 性能优化建议

1. **视频优化**
   ```bash
   # 压缩视频文件
   ffmpeg -i 001.mp4 -vcodec h264 -acodec aac -b:v 1M 001_compressed.mp4
   ```

2. **图片优化**
   - 使用WebP格式
   - 压缩图片大小
   - 使用CDN加速

3. **启用Cloudflare缓存**
   - `_headers` 文件已配置
   - 静态资源缓存1年
   - HTML不缓存，确保更新及时

### 7. 环境变量配置

如果使用Firebase等服务，在Cloudflare Pages中配置环境变量：

1. 进入项目设置
2. **Settings** → **Environment variables**
3. 添加必要的API密钥

### 8. 自定义域名

1. 进入项目设置
2. **Custom domains** → **Set up a custom domain**
3. 添加你的域名
4. 配置DNS记录（Cloudflare会自动配置）

## 部署后检查清单

- [ ] 视频正常播放
- [ ] 音频正常加载
- [ ] 所有图片显示正常
- [ ] 登录功能正常
- [ ] 雪花和鼠标特效正常
- [ ] 移动端显示正常
- [ ] 控制台无错误
- [ ] 页面加载速度正常

## 技术支持

如遇问题，检查：
1. Cloudflare Pages 部署日志
2. 浏览器控制台错误信息
3. 网络请求状态（Network标签）

## 更新部署

### Git方式
```bash
git add .
git commit -m "Update files"
git push
```
Cloudflare会自动重新部署

### 直接上传方式
重新上传整个项目文件夹

---

**最后更新**: 2025-11-16
**状态**: ✅ 视频加载问题已修复

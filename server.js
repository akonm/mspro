const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// MongoDB连接
mongoose.connect('mongodb://localhost:27017/mspaint', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB连接成功'))
.catch(err => console.error('❌ MongoDB连接失败:', err));

// 用户模型
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

// 游戏数据模型
const GameSchema = new mongoose.Schema({
    name: String,
    description: String,
    image: String,
    downloads: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

const Game = mongoose.model('Game', GameSchema);

// API路由

// 获取所有游戏
app.get('/api/games', async (req, res) => {
    try {
        const games = await Game.find().sort({ createdAt: -1 });
        res.json(games);
    } catch (error) {
        res.status(500).json({ error: '获取游戏列表失败' });
    }
});

// 获取单个游戏
app.get('/api/games/:id', async (req, res) => {
    try {
        const game = await Game.findById(req.params.id);
        if (!game) {
            return res.status(404).json({ error: '游戏不存在' });
        }
        // 增加浏览量
        game.views += 1;
        await game.save();
        res.json(game);
    } catch (error) {
        res.status(500).json({ error: '获取游戏详情失败' });
    }
});

// 创建游戏（管理员功能）
app.post('/api/games', async (req, res) => {
    try {
        const game = new Game(req.body);
        await game.save();
        res.status(201).json(game);
    } catch (error) {
        res.status(500).json({ error: '创建游戏失败' });
    }
});

// 增加下载量
app.post('/api/games/:id/download', async (req, res) => {
    try {
        const game = await Game.findById(req.params.id);
        if (!game) {
            return res.status(404).json({ error: '游戏不存在' });
        }
        game.downloads += 1;
        await game.save();
        res.json({ downloads: game.downloads });
    } catch (error) {
        res.status(500).json({ error: '更新下载量失败' });
    }
});

// 用户注册
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // 检查用户是否已存在
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ error: '用户名或邮箱已存在' });
        }
        
        // 创建新用户（实际项目中应该加密密码）
        const user = new User({ username, email, password });
        await user.save();
        
        res.status(201).json({ message: '注册成功', userId: user._id });
    } catch (error) {
        res.status(500).json({ error: '注册失败' });
    }
});

// 用户登录
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }
        
        res.json({ 
            message: '登录成功', 
            user: { 
                id: user._id, 
                username: user.username, 
                email: user.email 
            } 
        });
    } catch (error) {
        res.status(500).json({ error: '登录失败' });
    }
});

// 获取统计数据
app.get('/api/stats', async (req, res) => {
    try {
        const totalGames = await Game.countDocuments();
        const totalDownloads = await Game.aggregate([
            { $group: { _id: null, total: { $sum: '$downloads' } } }
        ]);
        const totalViews = await Game.aggregate([
            { $group: { _id: null, total: { $sum: '$views' } } }
        ]);
        const totalUsers = await User.countDocuments();
        
        res.json({
            totalGames,
            totalDownloads: totalDownloads[0]?.total || 0,
            totalViews: totalViews[0]?.total || 0,
            totalUsers
        });
    } catch (error) {
        res.status(500).json({ error: '获取统计数据失败' });
    }
});

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// 所有其他路由返回index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
});

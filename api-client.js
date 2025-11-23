// API客户端 - 在前端使用

const API_BASE_URL = window.location.origin;

// API工具类
class APIClient {
    // 获取所有游戏
    static async getGames() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/games`);
            return await response.json();
        } catch (error) {
            console.error('获取游戏列表失败:', error);
            throw error;
        }
    }

    // 获取单个游戏
    static async getGame(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/games/${id}`);
            return await response.json();
        } catch (error) {
            console.error('获取游戏详情失败:', error);
            throw error;
        }
    }

    // 增加下载量
    static async incrementDownload(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/games/${id}/download`, {
                method: 'POST'
            });
            return await response.json();
        } catch (error) {
            console.error('更新下载量失败:', error);
            throw error;
        }
    }

    // 用户注册
    static async register(username, email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });
            return await response.json();
        } catch (error) {
            console.error('注册失败:', error);
            throw error;
        }
    }

    // 用户登录
    static async login(email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            return await response.json();
        } catch (error) {
            console.error('登录失败:', error);
            throw error;
        }
    }

    // 获取统计数据
    static async getStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/stats`);
            return await response.json();
        } catch (error) {
            console.error('获取统计数据失败:', error);
            throw error;
        }
    }
}

// 使用示例：

// 1. 加载游戏列表
async function loadGames() {
    try {
        const games = await APIClient.getGames();
        console.log('游戏列表:', games);
        // 在页面上显示游戏
        displayGames(games);
    } catch (error) {
        console.error('加载游戏失败:', error);
    }
}

// 2. 处理下载按钮点击
async function handleDownload(gameId) {
    try {
        const result = await APIClient.incrementDownload(gameId);
        console.log('下载量已更新:', result.downloads);
        // 更新页面上的下载数
        updateDownloadCount(gameId, result.downloads);
    } catch (error) {
        console.error('下载失败:', error);
    }
}

// 3. 处理用户登录
async function handleLogin(email, password) {
    try {
        const result = await APIClient.login(email, password);
        if (result.user) {
            console.log('登录成功:', result.user);
            // 保存用户信息到localStorage
            localStorage.setItem('user', JSON.stringify(result.user));
            // 更新UI
            updateUserUI(result.user);
        }
    } catch (error) {
        console.error('登录失败:', error);
        alert('登录失败，请检查邮箱和密码');
    }
}

// 4. 加载统计数据
async function loadStats() {
    try {
        const stats = await APIClient.getStats();
        console.log('统计数据:', stats);
        // 更新页面上的统计数字
        document.getElementById('total-games').textContent = stats.totalGames;
        document.getElementById('total-downloads').textContent = stats.totalDownloads;
        document.getElementById('total-views').textContent = stats.totalViews;
    } catch (error) {
        console.error('加载统计数据失败:', error);
    }
}

// 辅助函数示例
function displayGames(games) {
    const container = document.getElementById('games-container');
    if (!container) return;
    
    container.innerHTML = games.map(game => `
        <div class="game-card">
            <img src="${game.image}" alt="${game.name}">
            <h3>${game.name}</h3>
            <p>${game.description}</p>
            <div class="stats">
                <span>下载: ${game.downloads}</span>
                <span>浏览: ${game.views}</span>
            </div>
            <button onclick="handleDownload('${game._id}')">下载</button>
        </div>
    `).join('');
}

function updateDownloadCount(gameId, downloads) {
    // 更新特定游戏的下载数
    const element = document.querySelector(`[data-game-id="${gameId}"] .downloads`);
    if (element) {
        element.textContent = downloads;
    }
}

function updateUserUI(user) {
    // 更新用户界面
    const userInfo = document.getElementById('user-info');
    if (userInfo) {
        userInfo.innerHTML = `
            <span>欢迎, ${user.username}</span>
            <button onclick="handleLogout()">退出</button>
        `;
    }
}

function handleLogout() {
    localStorage.removeItem('user');
    location.reload();
}

// 页面加载时执行
document.addEventListener('DOMContentLoaded', () => {
    // 检查用户登录状态
    const user = localStorage.getItem('user');
    if (user) {
        updateUserUI(JSON.parse(user));
    }
    
    // 加载数据
    loadGames();
    loadStats();
});

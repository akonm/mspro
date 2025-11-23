// ==================== reCAPTCHA Enterprise 配置 ====================

const RECAPTCHA_CONFIG = {
    siteKey: '6LcIWg0sAAAAAOXwIWOL2G1zuVUOawv8BXRuU95M',
    projectID: 'akinktogo',
    // 风险得分阈值（0.0 - 1.0，越高越可能是真人）
    scoreThreshold: 0.5,
    // 操作名称
    actions: {
        login: 'login',
        register: 'register',
        adminLogin: 'admin_login',
        download: 'download',
        comment: 'comment'
    }
};

// ==================== 前端 reCAPTCHA 集成 ====================

/**
 * 初始化 reCAPTCHA
 */
function initRecaptcha() {
    // 检查 reCAPTCHA 是否已加载
    if (typeof grecaptcha === 'undefined') {
        console.error('reCAPTCHA 未加载，请确保已引入 reCAPTCHA 脚本');
        return false;
    }
    
    console.log('reCAPTCHA 已初始化');
    return true;
}

/**
 * 执行 reCAPTCHA 验证并获取令牌
 * @param {string} action - 操作名称
 * @returns {Promise<string>} - reCAPTCHA 令牌
 */
async function executeRecaptcha(action) {
    try {
        if (!initRecaptcha()) {
            throw new Error('reCAPTCHA 未初始化');
        }
        
        // 等待 reCAPTCHA 准备就绪
        await grecaptcha.enterprise.ready();
        
        // 执行 reCAPTCHA 并获取令牌
        const token = await grecaptcha.enterprise.execute(RECAPTCHA_CONFIG.siteKey, {
            action: action
        });
        
        console.log(`reCAPTCHA 令牌已生成 (${action})`);
        return token;
        
    } catch (error) {
        console.error('reCAPTCHA 执行失败:', error);
        throw error;
    }
}

/**
 * 在登录时验证 reCAPTCHA
 * @returns {Promise<string>} - reCAPTCHA 令牌
 */
async function verifyRecaptchaForLogin() {
    return await executeRecaptcha(RECAPTCHA_CONFIG.actions.login);
}

/**
 * 在注册时验证 reCAPTCHA
 * @returns {Promise<string>} - reCAPTCHA 令牌
 */
async function verifyRecaptchaForRegister() {
    return await executeRecaptcha(RECAPTCHA_CONFIG.actions.register);
}

/**
 * 在管理员登录时验证 reCAPTCHA
 * @returns {Promise<string>} - reCAPTCHA 令牌
 */
async function verifyRecaptchaForAdminLogin() {
    return await executeRecaptcha(RECAPTCHA_CONFIG.actions.adminLogin);
}

/**
 * 在下载时验证 reCAPTCHA
 * @returns {Promise<string>} - reCAPTCHA 令牌
 */
async function verifyRecaptchaForDownload() {
    return await executeRecaptcha(RECAPTCHA_CONFIG.actions.download);
}

// ==================== 后端验证函数（用于 Firebase Functions）====================

/**
 * 验证 reCAPTCHA 令牌（后端使用）
 * 注意：此函数需要在 Node.js 环境中运行（Firebase Functions）
 * 
 * @param {string} token - 从客户端获取的令牌
 * @param {string} action - 预期的操作名称
 * @returns {Promise<Object>} - 验证结果
 */
async function verifyRecaptchaToken(token, action) {
    // 这个函数应该在后端（Firebase Functions）中实现
    // 前端不应该直接验证令牌
    
    const verificationUrl = 'https://us-central1-akinktogo.cloudfunctions.net/verifyRecaptcha';
    
    try {
        const response = await fetch(verificationUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                token: token,
                action: action
            })
        });
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('令牌验证失败:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * 显示 reCAPTCHA 徽章
 */
function showRecaptchaBadge() {
    const badge = document.querySelector('.grecaptcha-badge');
    if (badge) {
        badge.style.visibility = 'visible';
    }
}

/**
 * 隐藏 reCAPTCHA 徽章
 */
function hideRecaptchaBadge() {
    const badge = document.querySelector('.grecaptcha-badge');
    if (badge) {
        badge.style.visibility = 'hidden';
    }
}

/**
 * 添加 reCAPTCHA 隐私声明
 */
function addRecaptchaNotice() {
    const notice = document.createElement('div');
    notice.className = 'recaptcha-notice';
    notice.innerHTML = `
        <p style="color: var(--text-secondary); font-size: 0.85rem; text-align: center; margin-top: 1rem;">
            本站受 reCAPTCHA 保护，适用 Google 
            <a href="https://policies.google.com/privacy" target="_blank" style="color: var(--accent-color);">隐私政策</a>和
            <a href="https://policies.google.com/terms" target="_blank" style="color: var(--accent-color);">服务条款</a>
        </p>
    `;
    
    // 添加到登录/注册表单底部
    const authForms = document.querySelectorAll('.auth-form, .login-form');
    authForms.forEach(form => {
        if (!form.querySelector('.recaptcha-notice')) {
            form.appendChild(notice.cloneNode(true));
        }
    });
}

// ==================== 工具函数 ====================

/**
 * 检查 reCAPTCHA 得分是否通过
 * @param {number} score - reCAPTCHA 得分 (0.0 - 1.0)
 * @returns {boolean} - 是否通过验证
 */
function isRecaptchaScorePassed(score) {
    return score >= RECAPTCHA_CONFIG.scoreThreshold;
}

/**
 * 获取得分等级描述
 * @param {number} score - reCAPTCHA 得分
 * @returns {string} - 等级描述
 */
function getScoreLevel(score) {
    if (score >= 0.9) return '极高可信度';
    if (score >= 0.7) return '高可信度';
    if (score >= 0.5) return '中等可信度';
    if (score >= 0.3) return '低可信度';
    return '疑似机器人';
}

// ==================== 页面加载时初始化 ====================

// 当页面加载完成时
window.addEventListener('load', () => {
    // 添加隐私声明
    setTimeout(() => {
        addRecaptchaNotice();
    }, 1000);
    
    console.log('reCAPTCHA 模块已加载');
});

// 导出函数（如果使用模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        RECAPTCHA_CONFIG,
        executeRecaptcha,
        verifyRecaptchaForLogin,
        verifyRecaptchaForRegister,
        verifyRecaptchaForAdminLogin,
        verifyRecaptchaForDownload,
        verifyRecaptchaToken,
        isRecaptchaScorePassed,
        getScoreLevel
    };
}

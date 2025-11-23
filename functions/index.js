/**
 * Firebase Functions for reCAPTCHA Enterprise Verification
 * 
 * 部署命令：firebase deploy --only functions
 */

const functions = require('firebase-functions');
const {RecaptchaEnterpriseServiceClient} = require('@google-cloud/recaptcha-enterprise');
const admin = require('firebase-admin');

// 初始化 Firebase Admin
admin.initializeApp();

// reCAPTCHA 配置
const RECAPTCHA_CONFIG = {
    projectID: 'akinktogo',
    siteKey: '6LcIWg0sAAAAAOXwIWOL2G1zuVUOawv8BXRuU95M',
    scoreThreshold: 0.5  // 风险得分阈值
};

/**
 * 验证 reCAPTCHA 令牌
 * 
 * HTTP 端点：POST /verifyRecaptcha
 * 请求体：{ token: string, action: string }
 * 响应：{ success: boolean, score: number, reasons: string[] }
 */
exports.verifyRecaptcha = functions.https.onRequest(async (req, res) => {
    // 设置 CORS
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    
    // 处理 OPTIONS 请求
    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }
    
    // 只接受 POST 请求
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }
    
    try {
        const { token, action } = req.body;
        
        // 验证参数
        if (!token || !action) {
            res.status(400).json({ 
                success: false, 
                error: 'Missing token or action' 
            });
            return;
        }
        
        // 创建评估
        const assessment = await createAssessment({
            projectID: RECAPTCHA_CONFIG.projectID,
            recaptchaKey: RECAPTCHA_CONFIG.siteKey,
            token: token,
            recaptchaAction: action
        });
        
        if (assessment === null) {
            res.status(400).json({ 
                success: false, 
                error: 'Invalid token' 
            });
            return;
        }
        
        // 检查得分
        const passed = assessment >= RECAPTCHA_CONFIG.scoreThreshold;
        
        // 记录到 Firestore
        await admin.firestore().collection('recaptcha_logs').add({
            action: action,
            score: assessment,
            passed: passed,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            ip: req.ip
        });
        
        res.json({
            success: passed,
            score: assessment,
            message: passed ? 'Verification passed' : 'Verification failed - possible bot'
        });
        
    } catch (error) {
        console.error('reCAPTCHA verification error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

/**
 * 创建 reCAPTCHA 评估
 * 
 * @param {Object} params - 参数对象
 * @param {string} params.projectID - Google Cloud 项目 ID
 * @param {string} params.recaptchaKey - reCAPTCHA 站点密钥
 * @param {string} params.token - 客户端生成的令牌
 * @param {string} params.recaptchaAction - 操作名称
 * @returns {Promise<number|null>} - 风险得分或 null
 */
async function createAssessment({
    projectID,
    recaptchaKey,
    token,
    recaptchaAction
}) {
    // 创建 reCAPTCHA 客户端
    const client = new RecaptchaEnterpriseServiceClient();
    const projectPath = client.projectPath(projectID);
    
    // 构建评估请求
    const request = {
        assessment: {
            event: {
                token: token,
                siteKey: recaptchaKey,
            },
        },
        parent: projectPath,
    };
    
    try {
        const [response] = await client.createAssessment(request);
        
        // 检查令牌是否有效
        if (!response.tokenProperties.valid) {
            console.log(`Token invalid: ${response.tokenProperties.invalidReason}`);
            return null;
        }
        
        // 检查操作是否匹配
        if (response.tokenProperties.action !== recaptchaAction) {
            console.log('Action mismatch');
            return null;
        }
        
        // 获取风险得分
        const score = response.riskAnalysis.score;
        console.log(`reCAPTCHA score: ${score}`);
        
        // 记录原因
        if (response.riskAnalysis.reasons) {
            response.riskAnalysis.reasons.forEach((reason) => {
                console.log(`Reason: ${reason}`);
            });
        }
        
        return score;
        
    } catch (error) {
        console.error('Assessment creation failed:', error);
        throw error;
    } finally {
        // 关闭客户端
        client.close();
    }
}

/**
 * 在用户注册时验证 reCAPTCHA
 * 
 * 触发器：onCreate
 */
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
    console.log('New user created:', user.email);
    
    // 可以在这里添加额外的验证逻辑
    // 例如：检查用户的 reCAPTCHA 得分记录
    
    try {
        // 创建用户文档
        await admin.firestore().collection('users').doc(user.uid).set({
            email: user.email,
            displayName: user.displayName || null,
            photoURL: user.photoURL || null,
            role: 'user',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastLogin: admin.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('User document created');
    } catch (error) {
        console.error('Error creating user document:', error);
    }
});

/**
 * 在用户登录时更新最后登录时间
 * 
 * 触发器：onWrite
 */
exports.onActivityCreate = functions.firestore
    .document('activities/{activityId}')
    .onCreate(async (snap, context) => {
        const activity = snap.data();
        
        if (activity.action === 'login' && activity.user) {
            try {
                // 查找用户
                const usersSnapshot = await admin.firestore()
                    .collection('users')
                    .where('email', '==', activity.user)
                    .limit(1)
                    .get();
                
                if (!usersSnapshot.empty) {
                    const userDoc = usersSnapshot.docs[0];
                    await userDoc.ref.update({
                        lastLogin: admin.firestore.FieldValue.serverTimestamp()
                    });
                    console.log('Updated last login for:', activity.user);
                }
            } catch (error) {
                console.error('Error updating last login:', error);
            }
        }
    });

/**
 * 获取 reCAPTCHA 统计信息
 * 
 * HTTP 端点：GET /recaptchaStats
 */
exports.recaptchaStats = functions.https.onRequest(async (req, res) => {
    // 设置 CORS
    res.set('Access-Control-Allow-Origin', '*');
    
    try {
        // 获取最近 100 条记录
        const logsSnapshot = await admin.firestore()
            .collection('recaptcha_logs')
            .orderBy('timestamp', 'desc')
            .limit(100)
            .get();
        
        let total = 0;
        let passed = 0;
        let totalScore = 0;
        const actionStats = {};
        
        logsSnapshot.forEach(doc => {
            const data = doc.data();
            total++;
            if (data.passed) passed++;
            totalScore += data.score || 0;
            
            // 统计各操作
            if (!actionStats[data.action]) {
                actionStats[data.action] = { total: 0, passed: 0 };
            }
            actionStats[data.action].total++;
            if (data.passed) actionStats[data.action].passed++;
        });
        
        res.json({
            total: total,
            passed: passed,
            failed: total - passed,
            passRate: total > 0 ? (passed / total * 100).toFixed(2) + '%' : '0%',
            averageScore: total > 0 ? (totalScore / total).toFixed(2) : 0,
            actionStats: actionStats
        });
        
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: error.message });
    }
});

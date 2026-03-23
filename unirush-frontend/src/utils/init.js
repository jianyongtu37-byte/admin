/**
 * 应用初始化函数
 * 在应用启动时执行，用于初始化各种状态和配置
 */
import { useAuthStore } from '../stores/auth'

export function initializeApp() {
  console.log('正在初始化应用...')
  
  // 初始化认证状态
  const authStore = useAuthStore()
  authStore.initializeAuth()
  
  console.log('应用初始化完成')
  
  // 返回初始化状态
  return {
    authInitialized: true,
    isAuthenticated: authStore.isAuthenticated,
    userInfo: authStore.userInfo,
  }
}

/**
 * 检查 token 是否有效
 * 可以在需要时调用，验证当前 token 是否仍然有效
 */
export async function validateToken() {
  try {
    const authStore = useAuthStore()
    
    if (!authStore.token) {
      return { valid: false, reason: '未找到 token' }
    }
    
    // 这里可以添加 token 验证逻辑
    // 例如：检查 token 是否过期、格式是否正确等
    
    // 简单检查：token 长度至少为 10
    if (authStore.token.length < 10) {
      return { valid: false, reason: 'token 格式无效' }
    }
    
    return { valid: true }
  } catch (error) {
    console.error('验证 token 时出错:', error)
    return { valid: false, reason: error.message }
  }
}

/**
 * 安全地获取 token
 * 如果 token 无效，返回 null
 */
export function getSafeToken() {
  try {
    const authStore = useAuthStore()
    return authStore.token || null
  } catch (error) {
    console.error('获取 token 时出错:', error)
    return null
  }
}
import { defineStore } from 'pinia'
import { login, logout, getAdminInfo } from '../api/auth'
import router from '../router'

export const useAuthStore = defineStore('auth', {
  // 启用持久化，默认使用 localStorage
  persist: true,
  
  state: () => ({
    // 认证 token
    token: null,
    // 用户信息
    userInfo: null,
    // 登录状态
    isLoggedIn: false,
    // 登录加载状态
    loading: false,
  }),
  
  getters: {
    // 获取 token
    getToken: (state) => state.token,
    // 获取用户信息
    getUserInfo: (state) => state.userInfo,
    // 检查是否已登录
    isAuthenticated: (state) => !!state.token && state.isLoggedIn,
  },
  
  actions: {
    /**
     * 用户登录
     * @param {Object} credentials - 登录凭证
     * @param {string} credentials.username - 用户名
     * @param {string} credentials.password - 密码
     * @returns {Promise}
     */
    async login(credentials) {
      try {
        this.loading = true
        const res = await login(credentials)
        
        // 处理登录响应
        const responseData = res.data
        let token = null
        let userInfo = null
        
        if (typeof responseData === 'string') {
          // data 直接是 token 字符串
          token = responseData
        } else if (responseData && typeof responseData === 'object') {
          // data 是对象，尝试获取 token
          token = responseData.token || responseData.accessToken || responseData.access_token
          userInfo = responseData.adminInfo || responseData.admin || responseData.user || responseData
        }
        
        if (!token) {
          throw new Error('登录失败：未获取到有效的 token')
        }
        
        // 更新 store 状态
        this.token = token
        this.userInfo = userInfo
        this.isLoggedIn = true
        
        console.log('登录成功，token 已保存:', token.substring(0, 20) + '...')
        
        // 登录成功后跳转到首页
        await router.push('/admin/home')
        
        return { success: true, data: res.data }
      } catch (error) {
        console.error('登录失败:', error)
        // 清除可能的残留状态
        this.clearAuth()
        throw error
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 用户登出
     */
    async logout() {
      try {
        // 调用后端登出接口
        await logout()
      } catch (error) {
        console.warn('登出接口调用失败:', error)
        // 即使后端登出失败，前端也要清除状态
      } finally {
        // 清除本地认证状态
        this.clearAuth()
        // 跳转到登录页
        router.push('/login')
      }
    },
    
    /**
     * 获取当前用户信息
     */
    async fetchUserInfo() {
      try {
        if (!this.token) {
          throw new Error('未找到 token，无法获取用户信息')
        }
        
        const res = await getAdminInfo()
        this.userInfo = res.data
        return this.userInfo
      } catch (error) {
        console.error('获取用户信息失败:', error)
        // 如果获取用户信息失败，可能是 token 过期，清除认证状态
        if (error.response?.status === 401) {
          this.clearAuth()
          router.push('/login')
        }
        throw error
      }
    },
    
    /**
     * 初始化认证状态
     * 应用启动时调用，检查 localStorage 中是否有 token
     */
    initializeAuth() {
      // 从持久化存储中恢复状态
      // Pinia 的 persist 插件会自动处理
      
      // 如果有 token，设置登录状态
      if (this.token) {
        this.isLoggedIn = true
        console.log('从持久化存储恢复认证状态，token:', this.token ? this.token.substring(0, 20) + '...' : 'null')
        
        // 可以在这里验证 token 是否有效
        // this.validateToken()
      } else {
        console.log('未找到持久化的认证信息')
      }
    },
    
    /**
     * 清除认证信息
     */
    clearAuth() {
      this.token = null
      this.userInfo = null
      this.isLoggedIn = false
      console.log('认证信息已清除')
    },
    
    /**
     * 更新 token
     * @param {string} newToken - 新的 token
     */
    updateToken(newToken) {
      if (!newToken) {
        throw new Error('新 token 不能为空')
      }
      this.token = newToken
      console.log('Token 已更新:', newToken.substring(0, 20) + '...')
    },
  },
})
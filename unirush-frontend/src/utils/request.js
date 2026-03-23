import axios from 'axios'
import router from '../router'
import { useAuthStore } from '../stores/auth'

// Sa-Token 的 token 名称，需要与后端配置一致
// 后端 application.yml 中 sa-token.token-name 的值
const SA_TOKEN_NAME = 'satoken'

// 创建 axios 实例
const request = axios.create({
  // 基础 URL，生产环境可以从环境变量读取
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  // 请求超时时间
  timeout: 15000,
  // 允许跨域携带 Cookie（Sa-Token 可能通过 Cookie 传递 token）
  withCredentials: true,
  // 请求头
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从 auth store 获取 token
    const authStore = useAuthStore()
    const token = authStore.token
    
    // 如果有 token，添加到请求头
    // Sa-Token 支持多种 header 名称，我们同时设置几种常见格式
    if (token) {
      // Sa-Token 默认读取的 header 名称（各种大小写组合）
      config.headers['satoken'] = token
      config.headers['Sa-Token'] = token
      config.headers['token'] = token
      // Authorization header 带 Bearer 前缀
      config.headers['Authorization'] = `Bearer ${token}`
      // Authorization header 不带前缀（某些后端配置需要）
      config.headers['X-Token'] = token
      
      // Sa-Token 支持通过 URL 参数传递 token（作为备用方案）
      // 但建议只使用 header，避免在 URL 中暴露 token
      // 特别是对于上传接口等，URL 中的 token 可能导致缓存、日志泄漏等问题
      
      // 只对 GET 请求添加 URL 参数（可选）
      // 对于 POST/PUT/DELETE 等请求，建议只使用 header
      if (config.method === 'get') {
        config.params = config.params || {}
        config.params.satoken = token
      }
      // 注意：不再为 POST 等请求添加 URL 参数
      
      // 打印调试信息
      console.log('[Request] URL:', config.url, '| Token:', token.substring(0, 10) + '...')
    } else {
      console.warn('[Request] 没有找到 token，请求可能会失败:', config.url)
    }
    
    return config
  },
  (error) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data
    
    // 根据后端的响应结构判断请求是否成功
    // 假设后端返回 { code: 200, msg: 'success', data: {...} }
    if (res.code !== 200) {
      // 处理业务错误
      console.error('业务错误:', res.msg)
      
      // 401: 未授权，需要重新登录
      if (res.code === 401) {
        // 使用 auth store 清除认证信息
        const authStore = useAuthStore()
        authStore.clearAuth()
        // 使用 Vue Router 跳转，避免页面刷新
        router.push('/login')
      }
      
      return Promise.reject(new Error(res.msg || '请求失败'))
    }
    
    // 返回完整响应数据，让调用方自行处理
    return res
  },
  (error) => {
    console.error('响应错误:', error)
    
    // 处理 HTTP 错误状态码
    if (error.response) {
      const status = error.response.status
      
      switch (status) {
        case 401:
          // 未授权，使用 auth store 清除认证信息并跳转
          const authStore = useAuthStore()
          authStore.clearAuth()
          // 使用 Vue Router 跳转，避免页面刷新
          router.push('/login')
          break
        case 403:
          console.error('没有权限访问该资源')
          break
        case 404:
          console.error('请求的资源不存在')
          break
        case 500:
          console.error('服务器内部错误')
          break
        default:
          console.error(`请求错误: ${status}`)
      }
    } else if (error.code === 'ECONNABORTED') {
      console.error('请求超时')
    } else {
      console.error('网络异常，请检查网络连接')
    }
    
    return Promise.reject(error)
  }
)

export default request

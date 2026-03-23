import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // 配置代理，解决开发环境跨域问题
    proxy: {
      '/api': {
        // 修改为你的后端地址
        target: 'http://localhost:8080',
        changeOrigin: true,
        // 如果后端接口不带 /api 前缀，取消下面的注释
        // rewrite: (path) => path.replace(/^\/api/, '')
      },
      // 如果有其他接口前缀，可以继续添加
      '/admin': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // 订单相关接口
      '/order': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})

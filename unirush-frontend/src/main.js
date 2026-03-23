import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import pinia from './stores'
import { initializeApp } from './utils/init'

const app = createApp(App)

// 注册路由
app.use(router)
// 注册 Pinia
app.use(pinia)

// 应用挂载前初始化
app.mount('#app')

// 应用挂载后执行初始化
initializeApp()

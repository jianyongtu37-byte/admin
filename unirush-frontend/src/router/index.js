import { createRouter, createWebHistory } from 'vue-router'

// 导入页面组件
import Login from '../components/Login.vue'
import Home from '../components/Home.vue'
import RunnerPass from '../components/RunnerPass.vue'
import User from '../components/User.vue'

const routes = [
  {
    path: '/',
    redirect: '/login' // 默认重定向到登录页
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录', guest: true }
  },
  {
    path: '/admin/home',
    name: 'AdminHome',
    component: Home,
    meta: { title: '首页', requiresAuth: true }
  },
  {
    path: '/admin/runner-pass',
    name: 'RunnerPass',
    component: RunnerPass,
    meta: { title: '跑腿员审核', requiresAuth: true }
  },
  {
    path: '/admin/user',
    name: 'User',
    component: User,
    meta: { title: '用户管理', requiresAuth: true }
  },
  // 404 页面
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 检查登录状态
router.beforeEach((to, from, next) => {
  // 在路由守卫中不能直接使用 store，因为 Pinia 可能还未初始化
  // 改为检查 localStorage 中是否有 token
  // 注意：pinia-plugin-persistedstate 默认使用 store id 作为 key，即 'auth'
  const authData = localStorage.getItem('auth')
  const token = authData ? JSON.parse(authData).token : null

  // 需要登录的页面
  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  // 已登录用户访问登录页，跳转到首页
  if (to.meta.guest && token) {
    next('/admin/home')
    return
  }

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - Unirush 管理后台`
  }

  next()
})

export default router

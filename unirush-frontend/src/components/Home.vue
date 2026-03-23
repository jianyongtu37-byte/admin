<template>
  <div class="home-page">
    <header class="top-bar">
      <div class="brand">
        <span class="logo-dot"></span>
        <span class="brand-text">Unirush Admin</span>
      </div>
      <div class="user-area" v-if="adminInfo">
        <div class="user-meta">
          <span class="user-name">{{ adminInfo.name || adminInfo.username || '管理员' }}</span>
          <span class="user-role">{{ adminInfo.roleName || '超级管理员' }}</span>
        </div>
        <button class="btn-ghost" @click="logout">退出登录</button>
      </div>
    </header>

    <main class="main-content">
      <section class="welcome-card">
        <h1>欢迎回来，{{ adminInfo?.name || adminInfo?.username || '管理员' }}</h1>
        <p class="welcome-subtitle">
          这是 Unirush 管理后台首页，你可以在这里查看关键数据、快捷进入常用功能。
        </p>

        <div class="quick-stats">
          <div class="stat-item">
            <div class="stat-label">上次登录时间</div>
            <div class="stat-value">{{ lastLoginTime }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">当前角色</div>
            <div class="stat-value">{{ adminInfo?.roleName || '超级管理员' }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">账号状态</div>
            <div class="stat-value status-ok">正常</div>
          </div>
        </div>
      </section>

      <section class="quick-actions">
        <h2>快捷操作</h2>
        <div class="action-grid">
          <div class="action-card" @click="goToUserManagement">
            <h3>用户管理</h3>
            <p>查看并管理平台用户信息。</p>
          </div>
          <div class="action-card" :class="{ active: activeSection === 'orders' }" @click="switchSection('orders')">
            <h3>订单管理</h3>
            <p>跟踪订单状态与运营情况。</p>
          </div>
          <div class="action-card" :class="{ active: activeSection === 'overview' }" @click="switchSection('overview')">
            <h3>数据统计</h3>
            <p>快速浏览关键业务指标。</p>
          </div>
          <div class="action-card" @click="switchSection('runner-apply')">
            <h3>跑腿员审核</h3>
            <p>审核跑腿员申请，管理跑腿员资质。</p>
          </div>
        </div>
      </section>

      <!-- 订单管理面板 -->
      <section v-if="activeSection === 'orders'" class="panel-card">
        <div class="panel-header">
          <h2>订单管理</h2>
        
        </div>

        <div class="order-filters">
          <div class="filter-item">
            <label>订单状态</label>
            <select v-model="orderStatus" @change="loadOrders">
              <option value="">全部</option>
              <option :value="0">待接单</option>
              <option :value="1">已接单</option>
              <option :value="2">配送中</option>
              <option :value="3">已完成</option>
              <option :value="4">已取消</option>
            </select>
          </div>
          <button class="btn-ghost small" @click="loadOrders" :disabled="orderLoading">
            {{ orderLoading ? '刷新中...' : '刷新列表' }}
          </button>
        </div>

        <div class="panel-body">
          <p v-if="orderError" class="error-text">{{ orderError }}</p>

          <table class="order-table" v-if="orders.length">
            <thead>
              <tr>
                <th>ID</th>
                <th>发布用户</th>
                <th>价格</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order.id">
                <td>{{ order.id }}</td>
                <td>{{ order.userId || '-' }}</td>
                <td>{{ order.price }}</td>
                <td>{{ formatOrderStatus(order.status) }}</td>
                <td>{{ order.createTime || '-' }}</td>
                <td class="order-actions">
                  <button
                    class="btn-link"
                    @click="viewOrder(order.id)"
                  >
                    详情
                  </button>
                  <button
                    class="btn-link danger"
                    v-if="order.status === 0"
                    @click="cancelOrder(order.id)"
                  >
                    取消
                  </button>
                </td>
              </tr>
            </tbody>
          </table>

          <p v-else-if="!orderLoading" class="empty-text">暂无订单数据。</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '../utils/request'

const router = useRouter()
const rawAdminInfo = ref(null)
const activeSection = ref('overview') // overview | users | orders

// 订单管理相关状态
const orders = ref([])
const orderStatus = ref('')
const orderLoading = ref(false)
const orderError = ref('')

onMounted(() => {
  try {
    const stored = localStorage.getItem('admin_info')
    if (stored) {
      rawAdminInfo.value = JSON.parse(stored)
    }
  } catch (e) {
    console.error('解析 admin_info 失败', e)
  }

  // 默认加载一次订单列表，便于管理员快速查看
  loadOrders()
})

const adminInfo = computed(() => rawAdminInfo.value || {})

const lastLoginTime = computed(() => {
  // 这里可以改成从后端返回的字段，例如 adminInfo.value.lastLoginTime
  // 目前先简单展示当前时间，做一个占位
  const d = new Date()
  const pad = (n) => (n < 10 ? '0' + n : n)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
})

const logout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_info')
  router.push('/login')
}

const switchSection = (section) => {
  // 如果是跑腿员审核，直接跳转到独立页面
  if (section === 'runner-apply') {
    router.push('/admin/runner-pass')
    return
  }
  
  activeSection.value = section
  if (section === 'orders') {
    loadOrders()
  }
}

const goToUserManagement = () => {
  router.push('/admin/user')
}

const loadOrders = async () => {
  orderError.value = ''
  orderLoading.value = true
  try {
    const res = await request({
      url: '/admin/order/list',
      method: 'get',
      params: {
        current: 1,
        size: 10,
        status: orderStatus.value === '' ? undefined : orderStatus.value,
      },
    })

    // request 拦截器已处理错误，这里直接获取数据
    const page = res.data || {}
    orders.value = page.records || []
  } catch (e) {
    console.error(e)
    orderError.value = e.message || '网络异常，无法获取订单列表'
    orders.value = []
  } finally {
    orderLoading.value = false
  }
}

const formatOrderStatus = (status) => {
  switch (status) {
    case 0:
      return '待接单'
    case 1:
      return '已接单'
    case 2:
      return '配送中'
    case 3:
      return '已完成'
    case 4:
      return '已取消'
    default:
      return '未知'
  }
}

const viewOrder = async (orderId) => {
  // 这里简单使用 alert 展示订单详情，可以根据需要替换为弹窗或详情页面
  try {
    const res = await request({
      url: `/admin/order/detail/${orderId}`,
      method: 'get'
    })
    const order = res.data
    alert(`订单详情：\nID：${order.id}\n价格：${order.price}\n状态：${formatOrderStatus(order.status)}`)
  } catch (e) {
    console.error(e)
    alert(e.message || '网络异常，获取订单详情失败')
  }
}

const cancelOrder = async (orderId) => {
  if (!confirm(`确认取消订单 ${orderId} 吗？`)) return
  try {
    await request({
      url: `/admin/order/cancel/${orderId}`,
      method: 'post'
    })
    alert('取消成功')
    loadOrders()
  } catch (e) {
    console.error(e)
    alert(e.message || '网络异常，取消订单失败')
  }
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: transparent;
  color: #3f3f46;
}

.top-bar {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  background: rgba(255, 255, 255, 0.9);
  border-bottom: 1px solid rgba(248, 113, 181, 0.25);
  backdrop-filter: blur(20px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-dot {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: conic-gradient(from 160deg, #fb7185, #f9a8d4, #fb7185);
  box-shadow: 0 0 18px rgba(244, 114, 182, 0.8);
}

.brand-text {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #be185d;
}

.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

.user-role {
  font-size: 12px;
  color: #a1a1aa;
}

.btn-ghost {
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 181, 0.6);
  background: #fdf2ff;
  color: #db2777;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.btn-ghost:hover {
  background: #fce7f3;
  border-color: #ec4899;
}

.main-content {
  flex: 1;
  padding: 24px 40px 32px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.welcome-card {
  background: linear-gradient(135deg, #fff7fb, #fee2f2);
  border-radius: 18px;
  padding: 20px 20px;
  border: 1px solid rgba(248, 113, 181, 0.35);
  box-shadow: 0 18px 40px rgba(244, 114, 182, 0.25);
}

.welcome-card h1 {
  margin: 0 0 8px;
  font-size: 22px;
  color: #be185d;
}

.welcome-subtitle {
  margin: 0 0 18px;
  font-size: 13px;
  color: #a1a1aa;
}

.quick-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.stat-item {
  background: radial-gradient(circle at top left, rgba(251, 113, 133, 0.18), #ffffff);
  border-radius: 14px;
  padding: 10px 12px;
  border: 1px solid rgba(248, 113, 181, 0.42);
}

.stat-label {
  font-size: 11px;
  color: #a1a1aa;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 14px;
  font-weight: 500;
}

.status-ok {
  color: #16a34a;
}

.quick-actions {
  background: #ffffff;
  border-radius: 18px;
  padding: 18px 18px 20px;
  border: 1px solid rgba(248, 113, 181, 0.25);
}

.quick-actions h2 {
  margin: 0 0 14px;
  font-size: 16px;
  color: #db2777;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.action-card {
  background: radial-gradient(circle at top left, #ffe4f3, #ffffff);
  border-radius: 14px;
  padding: 12px 12px;
  border: 1px solid rgba(251, 113, 133, 0.5);
  cursor: pointer;
  transition: transform 0.08s ease, box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}

.action-card.active {
  box-shadow: 0 16px 34px rgba(244, 114, 182, 0.45);
  border-color: rgba(236, 72, 153, 1);
}

.action-card h3 {
  margin: 0 0 6px;
  font-size: 14px;
  color: #be185d;
}

.action-card p {
  margin: 0;
  font-size: 12px;
  color: #a1a1aa;
}

.action-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 32px rgba(244, 114, 182, 0.4);
  border-color: rgba(236, 72, 153, 0.9);
}

.panel-card {
  margin-top: 4px;
  background: #ffffff;
  border-radius: 18px;
  padding: 18px 18px 20px;
  border: 1px solid rgba(248, 113, 181, 0.25);
}

.panel-header h2 {
  margin: 0 0 6px;
  font-size: 16px;
  color: #db2777;
}

.panel-subtitle {
  margin: 0 0 12px;
  font-size: 12px;
  color: #a1a1aa;
}

.panel-body {
  margin-top: 8px;
}

.panel-body.placeholder {
  color: #a1a1aa;
  font-size: 13px;
  line-height: 1.6;
}

.order-filters {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.filter-item select {
  height: 30px;
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 181, 0.6);
  background: #fff7fb;
  color: #3f3f46;
  padding: 0 10px;
  font-size: 13px;
}

.btn-ghost.small {
  padding: 4px 10px;
  font-size: 12px;
}

.order-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 13px;
}

.order-table th,
.order-table td {
  padding: 8px 10px;
  border-bottom: 1px solid rgba(244, 114, 182, 0.25);
  text-align: left;
}

.order-table th {
  color: #a1a1aa;
  font-weight: 500;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-link {
  border: none;
  background: transparent;
  color: #ec4899;
  cursor: pointer;
  font-size: 12px;
  padding: 0;
}

.btn-link.danger {
  color: #ef4444;
}

.empty-text {
  margin-top: 12px;
  font-size: 13px;
  color: #a1a1aa;
}

@media (max-width: 768px) {
  .main-content {
    padding: 18px 20px 22px;
  }

  .welcome-card {
    padding: 18px 14px;
  }

  .quick-stats {
    grid-template-columns: 1fr;
  }

  .action-grid {
    grid-template-columns: 1fr;
  }
}
</style>


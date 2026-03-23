<template>
  <div class="user-page">
    <header class="top-bar">
      <div class="brand">
        <span class="logo-dot"></span>
        <span class="brand-text">Unirush 用户管理</span>
      </div>
      <div class="user-area" v-if="adminInfo">
        <div class="user-meta">
          <span class="user-name">{{ adminInfo.name || adminInfo.username || '管理员' }}</span>
          <span class="user-role">{{ adminInfo.roleName || '超级管理员' }}</span>
        </div>
        <button class="btn-ghost" @click="goBack">返回首页</button>
      </div>
    </header>

    <main class="main-content">
      <!-- 用户列表卡片 -->
      <section class="panel-card">
        <div class="panel-header">
          <h2>普通用户管理</h2>
          <p class="panel-subtitle">
            查看并管理平台用户信息，支持搜索、筛选和查看详情。
          </p>
        </div>

        <!-- 搜索和筛选区域 -->
        <div class="user-filters">
          <div class="filter-group">
            <div class="filter-item">
              <label>搜索关键词</label>
              <input
                type="text"
                v-model="searchParams.keyword"
                placeholder="昵称/手机号/学号/姓名"
                @keyup.enter="loadUserList"
              />
            </div>
            <div class="filter-item">
              <label>用户状态</label>
              <select v-model="searchParams.status">
                <option :value="null">全部</option>
                <option :value="true">正常</option>
                <option :value="false">禁用</option>
              </select>
            </div>
            <div class="filter-item">
              <label>用户类型</label>
              <select v-model="searchParams.isRunner">
                <option :value="null">全部</option>
                <option :value="true">跑腿员</option>
                <option :value="false">普通用户</option>
              </select>
            </div>
          </div>
          <div class="filter-actions">
            <button class="btn-ghost small" @click="resetFilters">重置</button>
            <button class="btn-primary small" @click="loadUserList" :disabled="loading.list">
              {{ loading.list ? '搜索中...' : '搜索' }}
            </button>
          </div>
        </div>

        <!-- 用户列表表格 -->
        <div class="panel-body">
          <p v-if="listError" class="error-text">{{ listError }}</p>

          <table class="user-table" v-if="userList.length">
            <thead>
              <tr>
                <th>ID</th>
                <th>头像</th>
                <th>昵称</th>
                <th>手机号</th>
                <th>类型</th>
                <th>状态</th>
                <th>注册时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in userList" :key="user.id">
                <td>{{ user.id }}</td>
                <td>
                  <img 
                    :src="getAvatarUrl(user.avatar)" 
                    alt="头像" 
                    class="user-avatar-small"
                    @error="(e) => e.target.src = DEFAULT_AVATAR"
                  />
                </td>
                <td>{{ user.nickname || '-' }}</td>
                <td>{{ user.mobile || '-' }}</td>
                <td>
                  <span :class="user.isRunner ? 'badge-runner' : 'badge-user'">
                    {{ user.isRunner ? '跑腿员' : '普通用户' }}
                  </span>
                </td>
                <td>
                  <span :class="user.status ? 'status-ok' : 'status-error'">
                    {{ user.status ? '正常' : '禁用' }}
                  </span>
                </td>
                <td>{{ formatDate(user.createTime) }}</td>
                <td>
                  <div class="user-actions">
                    <button class="btn-link" @click="viewUserDetail(user.id)">
                      详情
                    </button>
                    <button 
                      class="btn-link danger" 
                      v-if="user.status"
                      @click="toggleUserStatus(user.id, false)"
                    >
                      禁用
                    </button>
                    <button 
                      class="btn-link success" 
                      v-else
                      @click="toggleUserStatus(user.id, true)"
                    >
                      启用
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <p v-else-if="!loading.list" class="empty-text">暂无用户数据。</p>

          <!-- 分页组件 -->
          <div class="pagination" v-if="pagination.total > 0">
            <button 
              class="btn-ghost small" 
              :disabled="pagination.current === 1"
              @click="changePage(pagination.current - 1)"
            >
              上一页
            </button>
            <span class="page-info">
              第 {{ pagination.current }} 页 / 共 {{ pagination.pages }} 页
            </span>
            <button 
              class="btn-ghost small" 
              :disabled="pagination.current >= pagination.pages"
              @click="changePage(pagination.current + 1)"
            >
              下一页
            </button>
            <span class="total-info">
              共 {{ pagination.total }} 条记录
            </span>
          </div>
        </div>
      </section>
    </main>

    <!-- 用户详情模态框 -->
    <div class="modal-overlay" v-if="showDetailModal" @click="showDetailModal = false">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3>用户详情</h3>
          <button class="btn-close" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body" v-if="userDetail">
          <div class="detail-section">
            <h4>基本信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="detail-label">用户ID</span>
                <span class="detail-value">{{ userDetail.id }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">昵称</span>
                <span class="detail-value">{{ userDetail.nickname || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">头像</span>
                <div class="detail-value">
                  <img 
                    :src="getAvatarUrl(userDetail.avatar)" 
                    alt="头像" 
                    class="detail-avatar"
                    @error="(e) => e.target.src = DEFAULT_AVATAR"
                  />
                </div>
              </div>
              <div class="detail-item">
                <span class="detail-label">手机号</span>
                <span class="detail-value">{{ userDetail.mobile || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">真实姓名</span>
                <span class="detail-value">{{ userDetail.realName || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">学号</span>
                <span class="detail-value">{{ userDetail.studentId || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">余额</span>
                <span class="detail-value">¥{{ userDetail.balance || '0.00' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">信誉分</span>
                <span class="detail-value">{{ userDetail.reputation || '100' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">用户类型</span>
                <span :class="userDetail.isRunner ? 'badge-runner' : 'badge-user'">
                  {{ userDetail.isRunner ? '跑腿员' : '普通用户' }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">用户状态</span>
                <span :class="userDetail.status ? 'status-ok' : 'status-error'">
                  {{ userDetail.status ? '正常' : '禁用' }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">注册时间</span>
                <span class="detail-value">{{ formatDate(userDetail.createTime) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">最后登录</span>
                <span class="detail-value">{{ formatDate(userDetail.lastLoginTime) || '-' }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>账户信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="detail-label">OpenID</span>
                <span class="detail-value">{{ userDetail.openid || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">资料完善</span>
                <span :class="userDetail.isProfileComplete ? 'status-ok' : 'status-warning'">
                  {{ userDetail.isProfileComplete ? '已完成' : '待完善' }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showDetailModal = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAdminUserList, getAdminUserDetail } from '../api/user'

const router = useRouter()

// 默认头像
const DEFAULT_AVATAR = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

// 后端静态资源基础 URL
// 注意：图片资源不走 Vite 代理，需要直接访问后端服务器
const IMAGE_BASE_URL = 'http://localhost:8080'

/**
 * 获取完整的头像 URL
 * @param {string} avatar - 头像路径（可能是完整URL、相对路径、或仅文件名）
 * @returns {string} 完整的头像 URL
 */
const getAvatarUrl = (avatar) => {
  // 无头像时使用默认头像
  if (!avatar || typeof avatar !== 'string') {
    return DEFAULT_AVATAR
  }
  
  // 去除首尾空格
  const trimmedAvatar = avatar.trim()
  if (!trimmedAvatar) {
    return DEFAULT_AVATAR
  }
  
  // 如果是微信临时文件路径或其他无效格式，使用默认头像
  // 注意：http://tmp/ 可能是有效的临时 URL，不应该直接过滤
  if (
    trimmedAvatar.startsWith('tmp/') || 
    trimmedAvatar.startsWith('wxfile://') || 
    trimmedAvatar.startsWith('cloud://')
  ) {
    return DEFAULT_AVATAR
  }
  
  // 如果已经是完整的有效 URL，直接返回
  if (/^https?:\/\//i.test(trimmedAvatar)) {
    return trimmedAvatar
  }
  
  // 处理相对路径和文件名
  let imagePath = trimmedAvatar
  
  // 如果是以 /profile/upload/ 开头的完整相对路径
  if (trimmedAvatar.startsWith('/profile/upload/')) {
    imagePath = trimmedAvatar
  }
  // 如果是以 profile/upload/ 开头（无前导斜杠）
  else if (trimmedAvatar.startsWith('profile/upload/')) {
    imagePath = `/${trimmedAvatar}`
  }
  // 如果是以 / 开头的其他路径
  else if (trimmedAvatar.startsWith('/')) {
    imagePath = trimmedAvatar
  }
  // 其他情况：当成上传文件名，拼到 /profile/upload/
  else {
    imagePath = `/profile/upload/${trimmedAvatar}`
  }
  
  return `${IMAGE_BASE_URL}${imagePath}`
}

const adminInfo = ref(null)

// 用户列表相关状态
const userList = ref([])
const listError = ref('')
const loading = ref({
  list: false,
  detail: false
})

// 搜索参数
const searchParams = ref({
  keyword: '',
  status: null,
  isRunner: null,
  current: 1,
  size: 10
})

// 分页信息
const pagination = ref({
  current: 1,
  size: 10,
  total: 0,
  pages: 0
})

// 用户详情相关状态
const showDetailModal = ref(false)
const userDetail = ref(null)

onMounted(() => {
  // 获取管理员信息
  try {
    const stored = localStorage.getItem('admin_info')
    if (stored) {
      adminInfo.value = JSON.parse(stored)
    }
  } catch (e) {
    console.error('解析 admin_info 失败', e)
  }

  // 加载用户列表
  loadUserList()
})

// 加载用户列表
const loadUserList = async () => {
  listError.value = ''
  loading.value.list = true
  
  try {
    // 构建请求参数，过滤掉 null 值
    const params = {
      current: pagination.value.current,
      size: pagination.value.size
    }
    
    // 只有在有值时才添加筛选参数
    if (searchParams.value.keyword) {
      params.keyword = searchParams.value.keyword
    }
    if (searchParams.value.status !== null) {
      params.status = searchParams.value.status
    }
    if (searchParams.value.isRunner !== null) {
      params.isRunner = searchParams.value.isRunner
    }
    
    console.log('请求参数:', params)
    
    const res = await getAdminUserList(params)
    console.log('API 响应:', res)
    
    const page = res.data || {}
    
    console.log('分页数据:', page)
    console.log('用户列表数据:', page.records)
    userList.value = page.records || []
    pagination.value = {
      current: page.current || 1,
      size: page.size || 10,
      total: page.total || 0,
      pages: page.pages || 0
    }
  } catch (e) {
    console.error(e)
    listError.value = e.message || '网络异常，无法获取用户列表'
    userList.value = []
  } finally {
    loading.value.list = false
  }
}

// 重置筛选条件
const resetFilters = () => {
  searchParams.value = {
    keyword: '',
    status: null,
    isRunner: null,
    current: 1,
    size: 10
  }
  pagination.value.current = 1
  loadUserList()
}

// 切换页码
const changePage = (page) => {
  if (page < 1 || page > pagination.value.pages) return
  pagination.value.current = page
  loadUserList()
}

// 查看用户详情
const viewUserDetail = async (userId) => {
  loading.value.detail = true
  try {
    const res = await getAdminUserDetail(userId)
    userDetail.value = res.data || {}
    showDetailModal.value = true
  } catch (e) {
    console.error(e)
    alert(e.message || '获取用户详情失败')
  } finally {
    loading.value.detail = false
  }
}

// 切换用户状态（启用/禁用）
const toggleUserStatus = async (userId, newStatus) => {
  const action = newStatus ? '启用' : '禁用'
  if (!confirm(`确认${action}用户 ${userId} 吗？`)) return
  
  try {
    // 注意：这里需要后端提供状态切换接口
    // 暂时使用模拟操作
    alert(`用户 ${userId} 已${action}（后端接口待实现）`)
    
    // 刷新列表
    loadUserList()
  } catch (e) {
    console.error(e)
    alert(e.message || `${action}用户失败`)
  }
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (e) {
    return dateStr
  }
}

// 返回首页
const goBack = () => {
  router.push('/admin/home')
}
</script>

<style scoped>
.user-page {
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

.btn-ghost.small {
  padding: 4px 10px;
  font-size: 12px;
}

.btn-primary {
  border-radius: 999px;
  border: 1px solid #ec4899;
  background: linear-gradient(135deg, #ec4899, #db2777);
  color: white;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-primary.small {
  padding: 4px 10px;
  font-size: 12px;
}

.btn-secondary {
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 181, 0.6);
  background: #fdf2ff;
  color: #db2777;
  padding: 6px 16px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.btn-secondary:hover {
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

.panel-card {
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

.user-filters {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}

.filter-item label {
  color: #a1a1aa;
  font-size: 12px;
}

.filter-item input,
.filter-item select {
  height: 30px;
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 181, 0.6);
  background: #fff7fb;
  color: #3f3f46;
  padding: 0 10px;
  font-size: 13px;
  min-width: 120px;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-body {
  margin-top: 16px;
}

.error-text {
  color: #ef4444;
  font-size: 13px;
  margin-bottom: 10px;
}

.empty-text {
  color: #a1a1aa;
  font-size: 13px;
  text-align: center;
  padding: 20px;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 13px;
}

.user-table th,
.user-table td {
  padding: 8px 10px;
  border-bottom: 1px solid rgba(244, 114, 182, 0.25);
  text-align: left;
  vertical-align: middle;
}

.user-table th {
  color: #a1a1aa;
  font-weight: 500;
}

.user-avatar-small {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.badge-runner {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 999px;
  background: #f0f9ff;
  color: #0ea5e9;
  font-size: 11px;
  border: 1px solid #bae6fd;
}

.badge-user {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 999px;
  background: #f0fdf4;
  color: #16a34a;
  font-size: 11px;
  border: 1px solid #bbf7d0;
}

.status-ok {
  color: #16a34a;
}

.status-error {
  color: #ef4444;
}

.status-warning {
  color: #f59e0b;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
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

.btn-link.success {
  color: #16a34a;
}

.pagination {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 13px;
}

.page-info {
  color: #a1a1aa;
}

.total-info {
  color: #a1a1aa;
  margin-left: auto;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 18px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  border: 1px solid rgba(248, 113, 181, 0.35);
  box-shadow: 0 18px 40px rgba(244, 114, 182, 0.25);
}

.modal-content.large {
  max-width: 700px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(248, 113, 181, 0.25);
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  color: #db2777;
}

.btn-close {
  border: none;
  background: transparent;
  font-size: 20px;
  color: #a1a1aa;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(248, 113, 181, 0.25);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 12px;
  font-size: 14px;
  color: #db2777;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #a1a1aa;
}

.detail-value {
  font-size: 13px;
  color: #3f3f46;
}

.detail-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

@media (max-width: 768px) {
  .main-content {
    padding: 18px 20px 22px;
  }

  .panel-card {
    padding: 14px 14px 16px;
  }

  .user-filters {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-item input,
  .filter-item select {
    width: 100%;
  }

  .filter-actions {
    justify-content: flex-end;
  }

  .user-table {
    font-size: 12px;
  }

  .user-table th,
  .user-table td {
    padding: 6px 8px;
  }

  .modal-content {
    width: 95%;
    margin: 10px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>

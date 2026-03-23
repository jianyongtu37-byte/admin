<template>
  <div class="runner-pass-page">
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
        <h1>跑腿员审核</h1>
        <p class="welcome-subtitle">
          在这里可以审核跑腿员申请，查看跑腿员信息，管理跑腿员状态。
        </p>
      </section>

      <section class="panel-card">
        <div class="panel-header">
          <h2>跑腿员申请列表</h2>
          <p class="panel-subtitle">共 {{ total }} 条记录，当前第 {{ currentPage }} 页</p>
        </div>

        <div class="runner-filters">
          <div class="filter-item">
            <label>审核状态</label>
            <select v-model="filterStatus" @change="() => loadRunnerApplications()">
              <option value="">全部</option>
              <option :value="0">待审核</option>
              <option :value="1">已通过</option>
              <option :value="2">已拒绝</option>
            </select>
          </div>
          <div class="filter-item">
            <label>每页显示</label>
            <select v-model="pageSize" @change="() => loadRunnerApplications()">
              <option :value="10">10条</option>
              <option :value="20">20条</option>
              <option :value="50">50条</option>
            </select>
          </div>
          <button class="btn-ghost small" @click="() => loadRunnerApplications()" :disabled="loading">
            {{ loading ? '刷新中...' : '刷新列表' }}
          </button>
        </div>

        <div class="panel-body">
          <p v-if="error" class="error-text">{{ error }}</p>

          <!-- 加载状态 -->
          <div v-if="loading" class="loading-container">
            <div class="loading-spinner"></div>
            <p class="loading-text">正在加载跑腿员申请列表...</p>
          </div>

          <!-- 数据表格 -->
          <table class="runner-table" v-else-if="applications.length">
            <thead>
              <tr>
                <th>ID</th>
                <th>申请人</th>
                <th>手机号</th>
                <th>申请时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="app in applications" :key="app.id">
                <td>{{ app.id }}</td>
                <td>{{ app.nickname || app.realName || '-' }}</td>
                <td>{{ app.mobile || '-' }}</td>
                <td>{{ formatTime(app.createTime) }}</td>
                <td>
                  <span :class="['status-badge', getStatusClass(app.status)]">
                    {{ formatStatus(app.status) }}
                  </span>
                </td>
                <td>
                  <div class="runner-actions">
                    <button
                      class="btn-link"
                      @click="viewApplication(app)"
                    >
                      详情
                    </button>
                    <button
                      class="btn-link success"
                      v-if="app.status === 0"
                      @click="showApproveDialog(app)"
                    >
                      通过
                    </button>
                    <button
                      class="btn-link danger"
                      v-if="app.status === 0"
                      @click="showRejectDialog(app)"
                    >
                      拒绝
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- 空状态 -->
          <div v-else class="empty-state">
            <div class="empty-icon">📋</div>
            <p class="empty-text">暂无跑腿员申请数据</p>
            <p class="empty-subtext">当前筛选条件下没有找到跑腿员申请记录</p>
            <button class="btn-ghost small" @click="resetFilters">
              重置筛选条件
            </button>
          </div>

          <!-- 分页组件 -->
          <div class="pagination" v-if="total > 0">
            <button 
              class="pagination-btn" 
              :disabled="currentPage === 1" 
              @click="goToPage(currentPage - 1)"
            >
              上一页
            </button>
            <span class="pagination-info">
              第 {{ currentPage }} 页 / 共 {{ totalPages }} 页
            </span>
            <button 
              class="pagination-btn" 
              :disabled="currentPage === totalPages" 
              @click="goToPage(currentPage + 1)"
            >
              下一页
            </button>
          </div>
        </div>
      </section>
    </main>

    <!-- 详情模态框 -->
    <div class="modal-overlay" v-if="showDetailModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>申请详情</h3>
          <button class="modal-close" @click="showDetailModal = false">×</button>
        </div>
        <div class="modal-body" v-if="selectedApplication">
          <div class="detail-grid">
            <div class="detail-item">
              <label>申请ID：</label>
              <span>{{ selectedApplication.id }}</span>
            </div>
            <div class="detail-item">
              <label>申请人：</label>
              <span>{{ selectedApplication.nickname || selectedApplication.realName || '-' }}</span>
            </div>
            <div class="detail-item">
              <label>真实姓名：</label>
              <span>{{ selectedApplication.realName || '-' }}</span>
            </div>
            <div class="detail-item">
              <label>学号：</label>
              <span>{{ selectedApplication.studentId || '-' }}</span>
            </div>
            <div class="detail-item">
              <label>手机号：</label>
              <span>{{ selectedApplication.mobile || '-' }}</span>
            </div>
            <div class="detail-item">
              <label>申请时间：</label>
              <span>{{ formatTime(selectedApplication.createTime) }}</span>
            </div>
            <div class="detail-item">
              <label>状态：</label>
              <span :class="['status-badge', getStatusClass(selectedApplication.status)]">
                {{ formatStatus(selectedApplication.status) }}
              </span>
            </div>
            <div class="detail-item full-width" v-if="selectedApplication.rejectReason">
              <label>拒绝理由：</label>
              <span>{{ selectedApplication.rejectReason }}</span>
            </div>
            <div class="detail-item full-width" v-if="selectedApplication.auditTime">
              <label>审核时间：</label>
              <span>{{ formatTime(selectedApplication.auditTime) }}</span>
            </div>
            
            <!-- 学生证照片 -->
            <div class="detail-item full-width" v-if="selectedApplication.studentCardFront">
              <label>学生证正面：</label>
              <div class="photo-container">
                <img 
                  :src="getImageUrl(selectedApplication.studentCardFront)" 
                  alt="学生证正面" 
                  class="detail-photo"
                  @click="previewImage(selectedApplication.studentCardFront)"
                  @error="handleImageError"
                />
              </div>
            </div>
            <div class="detail-item full-width" v-if="selectedApplication.studentCardBack">
              <label>学生证背面：</label>
              <div class="photo-container">
                <img 
                  :src="getImageUrl(selectedApplication.studentCardBack)" 
                  alt="学生证背面" 
                  class="detail-photo"
                  @click="previewImage(selectedApplication.studentCardBack)"
                  @error="handleImageError"
                />
              </div>
            </div>
            
            <!-- 如果没有照片显示提示 -->
            <div class="detail-item full-width" v-if="!selectedApplication.studentCardFront && !selectedApplication.studentCardBack">
              <label>证件照片：</label>
              <span class="no-photo-text">暂无上传照片</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-ghost" @click="showDetailModal = false">关闭</button>
        </div>
      </div>
    </div>

    <!-- 拒绝理由模态框 -->
    <div class="modal-overlay" v-if="showRejectModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>拒绝申请</h3>
          <button class="modal-close" @click="showRejectModal = false">×</button>
        </div>
        <div class="modal-body">
          <p>确认拒绝申请 ID: {{ selectedApplication?.id }} 吗？</p>
          <div class="form-group">
            <label for="rejectReason">拒绝理由：</label>
            <textarea 
              id="rejectReason" 
              v-model="rejectReason" 
              placeholder="请输入拒绝理由（可选）"
              rows="3"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-ghost" @click="showRejectModal = false">取消</button>
          <button class="btn-danger" @click="confirmReject">确认拒绝</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import request from '../utils/request'

const router = useRouter()

// 数据状态
const adminInfo = ref(null)
const applications = ref([])
const filterStatus = ref('')
const loading = ref(false)
const error = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 模态框状态
const showDetailModal = ref(false)
const showRejectModal = ref(false)
const selectedApplication = ref(null)
const rejectReason = ref('')

// 计算属性
const totalPages = computed(() => {
  return Math.ceil(total.value / pageSize.value)
})

onMounted(() => {
  try {
    const stored = localStorage.getItem('admin_info')
    if (stored) {
      adminInfo.value = JSON.parse(stored)
    }
  } catch (e) {
    console.error('解析 admin_info 失败', e)
  }

  // 默认加载跑腿员申请列表
  loadRunnerApplications()
})

const logout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_info')
  router.push('/login')
}

const loadRunnerApplications = async (page = 1) => {
  error.value = ''
  loading.value = true
  try {
    const res = await request({
      url: '/admin/runner/list',
      method: 'get',
      params: {
        current: page,
        size: pageSize.value,
        status: filterStatus.value === '' ? undefined : filterStatus.value,
      },
    })

    // request 拦截器已处理错误，这里直接获取数据
    const pageData = res.data || {}
    applications.value = pageData.records || []
    total.value = pageData.total || 0
    currentPage.value = pageData.current || 1
  } catch (e) {
    console.error(e)
    error.value = e.message || '网络异常，无法获取跑腿员申请列表'
    applications.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const goToPage = (page) => {
  if (page < 1 || page > totalPages.value) return
  loadRunnerApplications(page)
}

const formatStatus = (status) => {
  switch (status) {
    case 0:
      return '待审核'
    case 1:
      return '已通过'
    case 2:
      return '已拒绝'
    default:
      return '未知'
  }
}

const getStatusClass = (status) => {
  switch (status) {
    case 0:
      return 'status-pending'
    case 1:
      return 'status-approved'
    case 2:
      return 'status-rejected'
    default:
      return ''
  }
}

const formatTime = (timeStr) => {
  if (!timeStr) return '-'
  try {
    const date = new Date(timeStr)
    return date.toLocaleString('zh-CN')
  } catch (e) {
    return timeStr
  }
}

const viewApplication = (app) => {
  selectedApplication.value = app
  showDetailModal.value = true
}

const showApproveDialog = (app) => {
  if (!confirm(`确认通过跑腿员申请 ${app.id} 吗？`)) return
  approveApplication(app.id)
}

const showRejectDialog = (app) => {
  selectedApplication.value = app
  rejectReason.value = ''
  showRejectModal.value = true
}

const approveApplication = async (applicationId) => {
  try {
    await request({
      url: '/admin/runner/audit',
      method: 'post',
      data: {
        applyId: applicationId,
        status: 1 // 1=通过
      }
    })
    alert('审核通过')
    loadRunnerApplications(currentPage.value)
  } catch (e) {
    console.error(e)
    alert(e.message || '网络异常，审核操作失败')
  }
}

const confirmReject = async () => {
  if (!selectedApplication.value) return
  
  try {
    await request({
      url: '/admin/runner/audit',
      method: 'post',
      data: {
        applyId: selectedApplication.value.id,
        status: 2, // 2=拒绝
        rejectReason: rejectReason.value || undefined
      }
    })
    alert('已拒绝')
    showRejectModal.value = false
    loadRunnerApplications(currentPage.value)
  } catch (e) {
    console.error(e)
    alert(e.message || '网络异常，审核操作失败')
  }
}

const resetFilters = () => {
  filterStatus.value = ''
  pageSize.value = 20
  currentPage.value = 1
  loadRunnerApplications()
}

// 获取图片完整URL
const getImageUrl = (url) => {
  if (!url) return ''
  // 如果已经是完整的 URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 如果是相对路径，拼接后端基础URL
  const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
  // 去掉可能的重复斜杠
  const cleanUrl = url.startsWith('/') ? url : '/' + url
  return baseUrl + cleanUrl
}

// 预览图片（点击放大）
const previewImage = (url) => {
  const fullUrl = getImageUrl(url)
  // 在新窗口打开图片进行预览
  window.open(fullUrl, '_blank')
}

// 处理图片加载错误
const handleImageError = (event) => {
  console.error('图片加载失败:', event.target.src)
  // 可以设置一个默认的占位图
  event.target.style.display = 'none'
  // 在图片后面添加错误提示
  const parent = event.target.parentElement
  if (parent && !parent.querySelector('.photo-error')) {
    const errorDiv = document.createElement('div')
    errorDiv.className = 'photo-error'
    errorDiv.textContent = '图片加载失败'
    parent.appendChild(errorDiv)
  }
}
</script>

<style scoped>
.runner-pass-page {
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

.panel-body {
  margin-top: 8px;
}

.runner-filters {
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

.runner-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 13px;
}

.runner-table th,
.runner-table td {
  padding: 8px 10px;
  border-bottom: 1px solid rgba(244, 114, 182, 0.25);
  text-align: left;
}

.runner-table th {
  color: #a1a1aa;
  font-weight: 500;
}

.runner-actions {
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

.btn-link.success {
  color: #16a34a;
}

.btn-link.danger {
  color: #ef4444;
}

.empty-text {
  margin-top: 12px;
  font-size: 13px;
  color: #a1a1aa;
}

.error-text {
  color: #ef4444;
  font-size: 13px;
  margin-top: 8px;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(248, 113, 181, 0.2);
  border-top-color: #ec4899;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 13px;
  color: #a1a1aa;
}

/* 空状态样式 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
  opacity: 0.6;
}

.empty-text {
  font-size: 14px;
  color: #3f3f46;
  margin-bottom: 4px;
  font-weight: 500;
}

.empty-subtext {
  font-size: 12px;
  color: #a1a1aa;
  margin-bottom: 16px;
}

/* 状态徽章样式 */
.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fbbf24;
}

.status-approved {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #22c55e;
}

.status-rejected {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #ef4444;
}

/* 分页样式 */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(244, 114, 182, 0.25);
}

.pagination-btn {
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 181, 0.6);
  background: #fdf2ff;
  color: #db2777;
  padding: 6px 14px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: #fce7f3;
  border-color: #ec4899;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 13px;
  color: #a1a1aa;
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
  backdrop-filter: blur(4px);
}

.modal-content {
  background: #ffffff;
  border-radius: 18px;
  width: 90%;
  max-width: 500px;
  border: 1px solid rgba(248, 113, 181, 0.35);
  box-shadow: 0 18px 40px rgba(244, 114, 182, 0.25);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(244, 114, 182, 0.25);
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  color: #db2777;
}

.modal-close {
  background: transparent;
  border: none;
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

.modal-close:hover {
  color: #ef4444;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(244, 114, 182, 0.25);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 详情网格样式 */
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-item label {
  font-size: 12px;
  color: #a1a1aa;
  font-weight: 500;
}

.detail-item span {
  font-size: 13px;
  color: #3f3f46;
}

/* 表单组样式 */
.form-group {
  margin-top: 12px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  color: #3f3f46;
  font-weight: 500;
}

.form-group textarea {
  width: 100%;
  border-radius: 12px;
  border: 1px solid rgba(248, 113, 181, 0.6);
  background: #fff7fb;
  color: #3f3f46;
  padding: 10px;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
}

.form-group textarea:focus {
  outline: none;
  border-color: #ec4899;
  box-shadow: 0 0 0 2px rgba(236, 72, 153, 0.1);
}

/* 危险按钮样式 */
.btn-danger {
  border-radius: 999px;
  border: 1px solid #ef4444;
  background: #fee2e2;
  color: #991b1b;
  padding: 6px 14px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.btn-danger:hover {
  background: #fecaca;
  border-color: #dc2626;
}

/* 照片容器样式 */
.photo-container {
  margin-top: 8px;
  position: relative;
}

.detail-photo {
  max-width: 100%;
  max-height: 200px;
  border-radius: 12px;
  border: 1px solid rgba(248, 113, 181, 0.35);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  object-fit: contain;
  background: #fdf2f8;
}

.detail-photo:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 20px rgba(244, 114, 182, 0.25);
}

.no-photo-text {
  color: #a1a1aa;
  font-style: italic;
}

.photo-error {
  padding: 20px;
  background: #fef2f2;
  border: 1px dashed #fca5a5;
  border-radius: 12px;
  color: #dc2626;
  font-size: 13px;
  text-align: center;
}

@media (max-width: 768px) {
  .main-content {
    padding: 18px 20px 22px;
  }

  .welcome-card {
    padding: 18px 14px;
  }

  .runner-filters {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-item {
    justify-content: space-between;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .modal-content {
    width: 95%;
    margin: 0 10px;
  }
}
</style>

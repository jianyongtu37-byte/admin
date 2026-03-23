<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <h1 class="title">Unirush 管理后台</h1>
        <p class="subtitle">请使用管理员账号登录</p>
      </div>

      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="form-item">
          <label for="username">账号</label>
          <input
            id="username"
            v-model.trim="form.username"
            type="text"
            placeholder="请输入管理员账号"
            autocomplete="username"
            :class="{ 'input-error': errors.username }"
          />
          <p v-if="errors.username" class="error-text">{{ errors.username }}</p>
        </div>

        <div class="form-item">
          <label for="password">密码</label>
          <input
            id="password"
            v-model.trim="form.password"
            type="password"
            placeholder="请输入登录密码"
            autocomplete="current-password"
            :class="{ 'input-error': errors.password }"
          />
          <p v-if="errors.password" class="error-text">{{ errors.password }}</p>
        </div>

        <div class="form-footer">
          <button
            class="btn-primary"
            type="submit"
            :disabled="loading"
          >
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </div>

        <p v-if="serverError" class="server-error">{{ serverError }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const form = reactive({
  username: '',
  password: '',
})

const errors = reactive({
  username: '',
  password: '',
})

const loading = ref(false)
const serverError = ref('')

const validate = () => {
  errors.username = ''
  errors.password = ''

  if (!form.username) {
    errors.username = '请输入账号'
  }
  if (!form.password) {
    errors.password = '请输入密码'
  }

  return !errors.username && !errors.password
}

const handleSubmit = async () => {
  serverError.value = ''
  if (!validate()) return

  try {
    loading.value = true
    
    // 使用 auth store 的 login 方法
    await authStore.login({
      username: form.username,
      password: form.password,
    })

    // 登录成功后的处理在 auth store 中已完成
    console.log('登录成功，已跳转到首页')
  } catch (e) {
    // 显示错误信息
    serverError.value = e.message || '网络异常，请稍后重试'
    console.error('登录错误:', e)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  box-sizing: border-box;
}

.login-card {
  width: 100%;
  max-width: 440px;
  background: #ffffff;
  border-radius: 20px;
  padding: 32px 32px 28px;
  box-shadow: 0 20px 60px rgba(244, 114, 182, 0.18);
  border: 1px solid rgba(248, 113, 181, 0.32);
  color: #3f3f46;
}

.login-header {
  text-align: center;
  margin-bottom: 24px;
}

.title {
  font-size: 24px;
  margin: 0 0 8px;
  color: #be185d;
}

.subtitle {
  margin: 0;
  font-size: 13px;
  color: #a1a1aa;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
}

.form-item label {
  font-size: 13px;
  margin-bottom: 6px;
  color: #52525b;
}

.form-item input {
  height: 38px;
  border-radius: 8px;
  border: 1px solid rgba(244, 114, 182, 0.45);
  padding: 0 10px;
  background: #fff7fb;
  color: #3f3f46;
  outline: none;
  font-size: 14px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.form-item input::placeholder {
  color: #d4d4d8;
}

.form-item input:focus {
  border-color: #fb7185;
  box-shadow: 0 0 0 1px rgba(251, 113, 133, 0.35);
  background: #ffffff;
}

.input-error {
  border-color: #f97373 !important;
}

.error-text {
  margin-top: 4px;
  font-size: 12px;
  color: #e11d48;
}

.server-error {
  margin-top: 8px;
  text-align: center;
  font-size: 13px;
  color: #e11d48;
}

.form-footer {
  margin-top: 4px;
}

.btn-primary {
  width: 100%;
  height: 40px;
  border-radius: 999px;
  border: none;
  outline: none;
  cursor: pointer;
  background: linear-gradient(135deg, #fb7185, #ec4899);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 14px 30px rgba(236, 72, 153, 0.5);
  transition: background 0.15s ease, transform 0.08s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #ec4899, #db2777);
  transform: translateY(-1px);
  box-shadow: 0 18px 38px rgba(236, 72, 153, 0.6);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 10px 25px rgba(236, 72, 153, 0.4);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  box-shadow: none;
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px 18px;
  }

  .title {
    font-size: 20px;
  }
}
</style>

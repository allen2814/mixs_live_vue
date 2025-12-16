<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1 class="login-title">欢迎登录</h1>
        <p class="login-subtitle">请选择登录方式</p>
      </div>

      <a-tabs v-model:active-key="activeTab" centered class="login-tabs">
        <a-tab-pane key="password" tab="账号密码">
          <PasswordLogin @login-success="handleLoginSuccess" />
        </a-tab-pane>
        <a-tab-pane key="sms" tab="手机验证码">
          <SmsLogin @login-success="handleLoginSuccess" />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserInfoStore } from '../stores/userInfo'
import PasswordLogin from '../components/Login/PasswordLogin.vue'
import SmsLogin from '../components/Login/SmsLogin.vue'

const router = useRouter()
const userInfoStore = useUserInfoStore()
const activeTab = ref('sms')

const handleLoginSuccess = () => {
  // 登录成功后跳转到首页
  router.push('/')
}

onMounted(() => {
  // 如果已登录，直接跳转到首页
  if (userInfoStore.isLoggedIn) {
    router.push('/')
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-box {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-title {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.login-subtitle {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
}

.login-tabs {
  margin-top: 24px;
}

.login-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 24px;
}

.login-tabs :deep(.ant-tabs-tab) {
  font-size: 16px;
  padding: 12px 24px;
}

.login-tabs :deep(.ant-tabs-tab-active) {
  font-weight: 500;
}

.login-tabs :deep(.ant-form-item-label > label) {
  font-weight: 500;
  color: #1a1a1a;
}

.login-tabs :deep(.ant-input),
.login-tabs :deep(.ant-input-password) {
  border-radius: 8px;
  border: 1px solid #d9d9d9;
  transition: all 0.3s;
}

.login-tabs :deep(.ant-input:hover),
.login-tabs :deep(.ant-input-password:hover) {
  border-color: #667eea;
}

.login-tabs :deep(.ant-input:focus),
.login-tabs :deep(.ant-input-password:focus),
.login-tabs :deep(.ant-input-focused),
.login-tabs :deep(.ant-input-password-focused) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
}

.login-tabs :deep(.ant-btn-primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  height: 44px;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s;
}

.login-tabs :deep(.ant-btn-primary:hover) {
  background: linear-gradient(135deg, #5568d3 0%, #6a3d8f 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.login-tabs :deep(.ant-btn-primary:active) {
  transform: translateY(0);
}
</style>

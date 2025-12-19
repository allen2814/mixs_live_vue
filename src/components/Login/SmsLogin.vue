<template>
  <a-form :model="formData" :rules="rules" layout="vertical" @finish="handleSubmit">
    <a-form-item label="手机号" name="phone">
      <a-input
        v-model:value="formData.phone"
        placeholder="请输入手机号"
        size="large"
        :prefix="h(MobileOutlined)"
        :maxlength="11"
      />
    </a-form-item>

    <a-form-item label="验证码" name="code">
      <div class="code-input-wrapper">
        <a-input
          v-model:value="formData.code"
          placeholder="请输入验证码"
          size="large"
          :prefix="h(SafetyOutlined)"
        />
        <a-button :disabled="countdown > 0" :loading="sendingCode" @click="handleSendCode">
          {{ countdown > 0 ? `${countdown}秒后重试` : '发送验证码' }}
        </a-button>
      </div>
    </a-form-item>

    <a-form-item>
      <a-button type="primary" html-type="submit" size="large" block :loading="loading">
        登录
      </a-button>
    </a-form-item>
  </a-form>
</template>

<script setup lang="ts">
import { ref, h } from 'vue'
import { message } from 'ant-design-vue'
import { MobileOutlined, SafetyOutlined } from '@ant-design/icons-vue'
import { loginBySms, sendSmsCode, type LoginResponse } from '@/api'
import { useUserInfoStore } from '@/stores/userInfo'
import type { Rule } from 'ant-design-vue/es/form'

interface Emits {
  (e: 'login-success'): void
}

const emit = defineEmits<Emits>()
const userInfoStore = useUserInfoStore()

const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const formData = ref({
  phone: '',
  code: '',
})

const validatePhone = (_rule: Rule, value: string) => {
  if (!value) {
    return Promise.reject(new Error('请输入手机号'))
  }
  const phoneReg = /^1[3-9]\d{9}$/
  if (!phoneReg.test(value)) {
    return Promise.reject(new Error('请输入正确的手机号'))
  }
  return Promise.resolve()
}

const rules: Record<string, Rule[]> = {
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
}

// 发送验证码
const handleSendCode = async () => {
  if (!formData.value.phone) {
    message.warning('请先输入手机号')
    return
  }

  const phoneReg = /^1[3-9]\d{9}$/
  if (!phoneReg.test(formData.value.phone)) {
    message.warning('请输入正确的手机号')
    return
  }

  sendingCode.value = true
  try {
    await sendSmsCode({ phone: formData.value.phone })
    message.success('验证码已发送')
    // 开始倒计时
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch {
    // 错误已在拦截器中处理
  } finally {
    sendingCode.value = false
  }
}

const handleSubmit = async () => {
  loading.value = true
  try {
    const response = (await loginBySms({
      phone: formData.value.phone,
      code: formData.value.code,
    })) as unknown as LoginResponse

    if (response && response.data) {
      const { token, userInfo } = response.data
      if (token && userInfo) {
        userInfoStore.setUserInfo({
          ...userInfo,
          token,
        })
        message.success('登录成功')
        emit('login-success')
      }
    }
  } catch {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.code-input-wrapper {
  display: flex;
  gap: 8px;
}

.code-input-wrapper :deep(.ant-input) {
  flex: 1;
}
</style>

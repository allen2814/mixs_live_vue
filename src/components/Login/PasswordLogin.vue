<template>
  <a-form :model="formData" :rules="rules" layout="vertical" @finish="handleSubmit">
    <a-form-item label="账号" name="username">
      <a-input
        v-model:value="formData.username"
        placeholder="请输入账号"
        size="large"
        :prefix="h(UserOutlined)"
      />
    </a-form-item>

    <a-form-item label="密码" name="password">
      <a-input-password
        v-model:value="formData.password"
        placeholder="请输入密码"
        size="large"
        :prefix="h(LockOutlined)"
      />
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
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { loginByPassword, type LoginResponse } from '@/api'
import { useUserInfoStore } from '@/stores/userInfo'
import type { Rule } from 'ant-design-vue/es/form'

interface Emits {
  (e: 'login-success'): void
}

const emit = defineEmits<Emits>()
const userInfoStore = useUserInfoStore()

const loading = ref(false)
const formData = ref({
  username: '',
  password: '',
})

const rules: Record<string, Rule[]> = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const handleSubmit = async () => {
  loading.value = true
  try {
    const response = (await loginByPassword({
      username: formData.value.username,
      password: formData.value.password,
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

<style scoped></style>

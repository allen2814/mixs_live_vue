<template>
  <a-modal
    v-model:open="visible"
    title="测试前置条件"
    :footer="null"
    :width="500"
    @cancel="handleCancel"
  >
    <div class="login-modal-content">
      <a-form :model="formData" layout="vertical" class="login-form">
        <a-form-item label="ID" name="id">
          <a-input v-model:value="formData.id" placeholder="请输入 ID" />
        </a-form-item>

        <a-form-item label="RoomID" name="roomID">
          <a-input v-model:value="formData.roomID" placeholder="请输入 RoomID" />
        </a-form-item>

        <a-form-item label="UserID" name="userID">
          <a-input v-model:value="formData.userID" placeholder="请输入 UserID" />
        </a-form-item>

        <a-form-item label="Token" name="token">
          <a-input v-model:value="formData.token" placeholder="请输入 Token" />
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            block
            :loading="isLogging"
            class="login-btn"
            @click="handleLogin"
          >
            {{ isLoggedIn ? '退出直播间' : '登录直播间' }}
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { message } from 'ant-design-vue'
import { useRoomStore } from '@/stores/room'

interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (
    e: 'login-success',
    data: { roomID: string; userID: string; token: string; userName: string }
  ): void
  (e: 'logout'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const roomStore = useRoomStore()
const visible = ref(props.open)
const isLogging = ref(false)
const isLoggedIn = computed(() => roomStore.isLoggedIn)

const formData = ref({
  id: '',
  roomID: roomStore.roomID || '0033',
  userID: roomStore.userID || '',
  token: roomStore.token || '',
  userName: roomStore.userName || '',
})

// 生成 UserID
const generateUserID = () => {
  const browser = navigator.userAgent.includes('Chrome')
    ? 'Chrome'
    : navigator.userAgent.includes('Firefox')
      ? 'Firefox'
      : navigator.userAgent.includes('Safari')
        ? 'Safari'
        : navigator.userAgent.includes('Edge')
          ? 'Edge'
          : 'Unknown'
  return `${browser}_${Date.now()}`
}

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (newVal) {
      // 从 store 读取已保存的值，如果没有则使用默认值
      if (roomStore.id) {
        formData.value.id = roomStore.id
      }
      if (roomStore.roomId) {
        formData.value.roomID = roomStore.roomID
      }
      if (roomStore.userID) {
        formData.value.userID = roomStore.userID
      } else {
        formData.value.userID = generateUserID()
      }
      if (roomStore.token) {
        formData.value.token = roomStore.token
      }
      if (roomStore.userName) {
        formData.value.userName = roomStore.userName
      }
    }
  }
)

watch(visible, newVal => {
  emit('update:open', newVal)
})

const handleCancel = () => {
  visible.value = false
}

const handleLogin = async () => {
  if (isLoggedIn.value) {
    // 退出登录
    handleLogout()
    return
  }

  if (!formData.value.roomID) {
    message.error('RoomID 不能为空')
    return
  }

  if (!formData.value.userID) {
    message.error('UserID 不能为空')
    return
  }

  isLogging.value = true

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (!zg) {
      message.error('ZEGO 引擎未初始化')
      isLogging.value = false
      return
    }

    // 登录直播间
    const result = await zg.loginRoom(formData.value.roomID, formData.value.token, {
      userID: formData.value.userID,
      userName: formData.value.userID,
    })

    if (result) {
      // 存入 Pinia store
      roomStore.setRoomInfo({
        id: formData.value.id,
        roomId: formData.value.roomID,
        userID: formData.value.userID,
        token: formData.value.token,
        userName: formData.value.userName,
      })
      message.success('登录成功')
      emit('login-success', {
        roomID: formData.value.roomID,
        userID: formData.value.userID,
        token: formData.value.token,
        userName: formData.value.userName,
      })
    } else {
      message.error('登录失败')
    }
  } catch (error) {
    console.error('登录失败:', error)
    message.error('登录失败，请重试')
  } finally {
    isLogging.value = false
  }
}

const handleLogout = async () => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (zg && roomStore.roomId) {
      await zg.logoutRoom(roomStore.roomId)
      // 清空 Pinia store
      roomStore.clearRoomInfo()
      message.success('已退出直播间')
      emit('logout')
    }
  } catch (error) {
    console.error('退出失败:', error)
    message.error('退出失败')
  }
}

onMounted(() => {
  formData.value.userID = generateUserID()
})
</script>

<style scoped lang="css">
.login-modal-content {
  color: #000;
}

.login-form {
  margin-top: 16px;
}

.login-btn {
  margin-top: 8px;
}
</style>

<template>
  <div class="room-list-container">
    <!-- 顶部栏 -->
    <a-layout-header class="list-header">
      <div class="header-content">
        <!-- Logo -->
        <div class="logo-section">
          <div class="logo-box">
            <span class="logo-text">兔</span>
          </div>
          <span class="logo-title">课堂</span>
        </div>

        <!-- 标题 -->
        <div class="header-title">
          <span class="title-text">直播间列表</span>
        </div>

        <!-- 右侧操作区 -->
        <div class="header-actions">
          <a-space>
            <a-button type="text" size="small" class="icon-btn" @click="handleRefresh">
              <template #icon>
                <ReloadOutlined />
              </template>
              <span>刷新列表</span>
            </a-button>

            <!-- 用户信息下拉菜单 -->
            <a-dropdown :trigger="['click']" placement="bottomRight">
              <div class="user-info-trigger">
                <a-avatar :size="32" class="user-avatar">
                  <template #icon>
                    <UserOutlined />
                  </template>
                </a-avatar>
                <span class="username-text">{{
                  userInfoStore.userInfo?.username || '班主任'
                }}</span>
                <DownOutlined class="dropdown-icon" />
              </div>
              <template #overlay>
                <a-menu class="user-dropdown-menu">
                  <!-- <div class="user-info-item">
                    <div class="user-info-content">
                      <a-avatar :size="48" class="user-avatar-large">
                        <template #icon>
                          <UserOutlined />
                        </template>
                      </a-avatar>
                      <div class="user-details">
                        <div class="user-name">
                          {{ userInfoStore.userInfo?.username || '班主任' }}
                        </div>
                        <div class="user-meta">
                          <span v-if="userInfoStore.userInfo?.phone">
                            <MobileOutlined /> {{ userInfoStore.userInfo.phone }}
                          </span>
                          <span v-if="userInfoStore.userInfo?.email">
                            <MailOutlined /> {{ userInfoStore.userInfo.email }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div> -->
                  <!-- <a-menu-divider /> -->
                  <a-menu-item class="logout-item" @click="handleUserLogout">
                    <LogoutOutlined class="logout-icon" />
                    <span class="logout-text">退出登录</span>
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </a-space>
        </div>
      </div>
    </a-layout-header>

    <!-- 主内容区 -->
    <a-layout-content class="list-content">
      <div class="content-wrapper">
        <a-spin :spinning="loading">
          <div v-if="roomList.length === 0 && !loading" class="empty-state">
            <a-empty description="暂无直播间" />
          </div>
          <div v-else class="room-list">
            <div
              v-for="room in roomList"
              :key="room.ID"
              class="room-item"
              :class="{ 'room-item-disabled': room.roomStatus !== 0 }"
              @click="handleRoomClick(room)"
            >
              <div class="room-icon">
                <div class="icon-box">
                  <span class="icon-text">百播</span>
                </div>
              </div>
              <div class="room-info">
                <div class="room-title">[ID:{{ room.roomId }}] {{ room.roomTitle }}</div>
                <div class="room-meta">
                  <a-space size="middle">
                    <span class="meta-item">
                      <ClockCircleOutlined />
                      直播时间: {{ formatTime(room.liveStartTime) }}
                    </span>
                    <span class="meta-item">
                      <EyeOutlined />
                      类型: {{ getRoomTypeText(room.roomType) }}
                    </span>
                    <span class="meta-item">
                      模式: {{ getRoomModeText(room.roomAnchorType) }}
                    </span>
                  </a-space>
                </div>
              </div>
              <div class="room-status">
                <a-tag :color="getStatusColor(room.roomStatus)" class="status-tag">
                  {{ getStatusText(room.roomStatus) }}
                </a-tag>
              </div>
            </div>
          </div>
        </a-spin>
      </div>

      <!-- 分页 -->
      <div v-if="roomList.length > 0" class="pagination-wrapper">
        <a-pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :show-size-changer="false"
          simple
          @change="handlePageChange"
        />
      </div>
    </a-layout-content>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ReloadOutlined,
  UserOutlined,
  DownOutlined,
  LogoutOutlined,
  MobileOutlined,
  MailOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons-vue'
import { useUserInfoStore } from '@/stores/userInfo'
import { useRoomStore } from '@/stores/room'
import {
  getRoomList,
  createRoom,
  type RoomListItem,
  type RoomListResponse,
  type CreateRoomResponse,
} from '@/api'

const router = useRouter()
const userInfoStore = useUserInfoStore()
const roomStore = useRoomStore()

const loading = ref(false)
const roomList = ref<RoomListItem[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 获取直播间列表
const fetchRoomList = async () => {
  loading.value = true
  try {
    const response = (await getRoomList()) as unknown as RoomListResponse
    if (response.code === 0) {
      roomList.value = response.data || []
      total.value = roomList.value.length
    } else {
      message.error(response.msg || '获取列表失败')
    }
  } catch (error) {
    console.error('获取列表失败:', error)
    message.error('获取列表失败，请重试')
  } finally {
    loading.value = false
  }
}

// 刷新列表
const handleRefresh = () => {
  fetchRoomList()
}

// 格式化时间
const formatTime = (timestamp: number) => {
  if (!timestamp) return '-'
  const date = new Date(timestamp * 1000)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 获取房间类型文本
const getRoomTypeText = (type: number) => {
  const typeMap: Record<number, string> = {
    0: '公开',
    1: '私密',
  }
  return typeMap[type] || '未知'
}

// 获取房间模式文本
const getRoomModeText = (mode: number) => {
  const modeMap: Record<number, string> = {
    0: '横屏',
    1: '竖屏',
  }
  return modeMap[mode] || '未知'
}

// 获取状态文本
const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    0: '待开播 >',
    1: '直播中',
    2: '直播已结束',
  }
  return statusMap[status] || '未知'
}

// 获取状态颜色
const getStatusColor = (status: number) => {
  const colorMap: Record<number, string> = {
    0: 'green',
    1: 'blue',
    2: '#919396',
  }
  return colorMap[status] || 'default'
}

// 点击房间
const handleRoomClick = async (room: RoomListItem) => {
  // 只有未开播状态（0）才能点击进入
  if (room.roomStatus !== 0) {
    if (room.roomStatus === 1) {
      message.warning('直播中，无法进入')
    } else if (room.roomStatus === 2) {
      message.warning('直播已结束，无法进入')
    }
    return
  }

  // 显示 loading
  const hide = message.loading('正在进入直播间...', 0)

  try {
    // 调用 create 接口获取 token 和 user 信息
    const response = (await createRoom(room.ID)) as unknown as CreateRoomResponse
    if (response.code === 0) {
      const { token: roomToken, user } = response.data
      // 将返回的 user 存储到 userInfoStore（每次进入直播间都更新）
      if (user) {
        userInfoStore.setUserInfo({
          id: user.userID,
          username: user.userName,
          token: userInfoStore.xToken, // 保持原有的登录 token
        })
      }

      // 设置 roomStore 信息
      roomStore.setRoomInfo({
        id: String(room.ID),
        roomID: String(room.roomId),
        userID: user?.userID || '',
        token: roomToken,
        userName: user?.userName || '',
      })

      // 跳转到直播间（不需要传递参数，直接从 store 读取）
      router.push('/live')
    } else {
      message.error(response.msg || '获取 Token 失败')
    }
  } catch (error) {
    console.error('获取 Token 失败:', error)
    message.error('获取 Token 失败，请重试')
  } finally {
    hide()
  }
}

// 分页变化
const handlePageChange = (page: number) => {
  currentPage.value = page
  // 这里可以根据需要实现分页逻辑
  // 如果后端支持分页，可以传递 page 参数
}

// 退出登录
const handleUserLogout = () => {
  userInfoStore.clearUserInfo()
  message.success('已退出登录')
  router.push('/login')
}

onMounted(() => {
  fetchRoomList()
})
</script>

<style scoped lang="css">
.room-list-container {
  min-height: 90vh;
  background: #0f1419;
  display: flex;
  flex-direction: column;
}

.list-header {
  background: #1a1f2e;
  border-bottom: 1px solid #2a2f3e;
  padding: 0;
  height: 64px;
  line-height: 64px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 100%;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-box {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}

.logo-title {
  color: #fff;
  font-size: 18px;
  font-weight: 500;
}

.header-title {
  flex: 1;
  text-align: center;
}

.title-text {
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
}

.icon-btn {
  color: #fff;
  display: flex;
  align-items: center;
  gap: 4px;
}

.icon-btn:hover {
  color: #1890ff;
}

.user-info-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.3s;
}

.user-info-trigger:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-avatar {
  background: #1890ff;
}

.username-text {
  color: #fff;
  font-size: 14px;
}

.dropdown-icon {
  color: #fff;
  font-size: 12px;
}

.user-dropdown-menu {
  min-width: 280px;
  background: #1a1f2e;
  border: 1px solid #2a2f3e;
  border-radius: 8px;
  padding: 8px 0;
}

.user-dropdown-menu :deep(.ant-menu-item) {
  margin: 0;
  padding: 0;
  height: auto;
  line-height: normal;
}

.user-info-item {
  padding: 16px;
  cursor: default;
  user-select: none;
  pointer-events: none;
}

.user-info-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar-large {
  background: #1890ff;
  flex-shrink: 0;
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-name {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #8c8c8c;
}

.user-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.logout-item {
  padding: 12px 16px !important;
  cursor: pointer;
}

.logout-item:hover {
  background: rgba(255, 77, 79, 0.1) !important;
}

.logout-icon {
  color: #ff4d4f;
  margin-right: 8px;
}

.logout-text {
  color: #ff4d4f;
}

.list-content {
  flex: 1;
  padding: 24px;
  max-height: calc(100vh - 64px);
  overflow-y: auto;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.list-content::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.room-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.room-item {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #1a1f2e;
  border: 1px solid #2a2f3e;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  gap: 16px;
}

.room-item:hover {
  border-color: #1890ff;
  background: #1f2533;
}

.room-item-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.room-item-disabled:hover {
  border-color: #2a2f3e;
  background: #1a1f2e;
}

.room-icon {
  flex-shrink: 0;
}

.icon-box {
  width: 48px;
  height: 48px;
  background: #1890ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-text {
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

.room-info {
  flex: 1;
  min-width: 0;
}

.room-title {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.room-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.meta-item {
  color: #8c8c8c;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.room-status {
  flex-shrink: 0;
}

.status-tag {
  font-size: 14px;
  padding: 4px 12px;
  border-radius: 4px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding: 16px 0;
}

.pagination-wrapper :deep(.ant-pagination-simple) {
  color: #fff;
}

.pagination-wrapper :deep(.ant-pagination-simple .ant-pagination-simple-pager input) {
  background: #1a1f2e;
  border-color: #2a2f3e;
  color: #fff;
}

.pagination-wrapper :deep(.ant-pagination-simple .ant-pagination-simple-pager button) {
  background: #1a1f2e;
  border-color: #2a2f3e;
  color: #fff;
}
</style>

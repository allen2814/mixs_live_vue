<template>
  <div class="live-stream-container">
    <!-- 顶部栏 -->
    <a-layout-header class="live-header">
      <div class="header-content">
        <!-- Logo -->
        <div class="logo-section">
          <div class="logo-box">
            <span class="logo-text">兔</span>
          </div>
          <span class="logo-title">课堂</span>
        </div>

        <!-- ID和分辨率 -->
        <div class="header-info">
          <a-space size="small">
            <span class="info-text">[ID:231731] 1</span>
            <a-button type="text" size="small" class="icon-btn">
              <template #icon>
                <ReloadOutlined />
              </template>
            </a-button>
            <a-tag class="resolution-tag-header">720p</a-tag>
          </a-space>
        </div>

        <!-- 直播时间 -->
        <div class="header-info">
          <a-space size="small">
            <ClockCircleOutlined />
            <span class="info-text">直播时间: {{ currentTime }}</span>
          </a-space>
        </div>

        <!-- 测试前置条件按钮 -->
        <div class="header-info">
          <a-button type="default" size="small" @click="showLoginModal"> 测试前置条件 </a-button>
        </div>
      </div>
    </a-layout-header>

    <!-- 主内容区 -->
    <a-layout class="main-layout">
      <!-- 左侧边栏 -->
      <MaterialSidebar
        @material-added="handleMaterialAdded"
        @material-deleted="handleMaterialDeleted"
        @screen-share-start="handleScreenShare"
      />

      <!-- 中央区域 -->
      <a-layout-content class="center-content">
        <!-- 视频预览画布 -->
        <div class="video-preview">
          <div class="video-placeholder">
            <span>视频预览区域</span>
          </div>
        </div>

        <!-- 场景和功能按钮 -->
        <div class="control-bar">
          <a-space size="middle">
            <a-button type="default" class="control-btn"> 场景 </a-button>
            <a-button type="default" class="control-btn icon-only">
              <template #icon>
                <PlusOutlined />
              </template>
            </a-button>
          </a-space>
          <a-space size="middle">
            <a-button type="default" class="control-btn">
              <div class="flex items-center gap-2">
                <StarOutlined />
                <span>美颜特效</span>
              </div>
            </a-button>
            <a-button
              type="primary"
              :danger="isStreaming"
              class="control-btn stream-btn"
              @click="toggleStreaming"
            >
              {{ isStreaming ? '停止直播' : '开始直播' }}
            </a-button>
          </a-space>
        </div>
      </a-layout-content>

      <!-- 右侧边栏 -->
      <RightSidebar
        :is-streaming="isStreaming"
        :volume="volume"
        :audio-bars="audioBars"
        @update:volume="(val: number) => (volume = val)"
      />
    </a-layout>

    <!-- 底部状态栏 -->
    <a-layout-footer class="status-footer">
      <div class="status-items-wrapper">
        <a-space size="large" class="status-items">
          <a-space size="small">
            <span class="status-label">网络情况:</span>
            <a-tag color="success">优秀</a-tag>
          </a-space>
          <a-space size="small">
            <span class="status-label">丢包率:</span>
            <span>0%</span>
          </a-space>
          <a-space size="small">
            <span class="status-label">分辨率:</span>
            <span>{{ streamStats.resolution || '-' }}</span>
          </a-space>
          <a-space size="small">
            <span class="status-label">帧率:</span>
            <span>{{ streamStats.frameRate || 0 }}</span>
          </a-space>
          <a-space size="small">
            <span class="status-label">码率:</span>
            <span>{{ streamStats.bitrate || '0' }}kbps</span>
          </a-space>
        </a-space>
      </div>
    </a-layout-footer>

    <!-- 登录弹窗 -->
    <LoginModal
      v-model:open="loginModalVisible"
      @login-success="handleLoginSuccess"
      @logout="handleLogout"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import {
  ReloadOutlined,
  ClockCircleOutlined,
  PlusOutlined,
  StarOutlined,
} from '@ant-design/icons-vue'
import { useZegoStore } from '../stores/zego'
import { useRoomStore } from '../stores/room'
import MaterialSidebar from '../components/MaterialSidebar.vue'
import RightSidebar from '../components/RightSidebar.vue'
import LoginModal from '../components/LoginModal.vue'

const zegoStore = useZegoStore()
const roomStore = useRoomStore()
const isStreaming = ref(false)
const volume = ref(50)
const currentTime = ref('')
const loginModalVisible = ref(false)

const streamStats = ref({
  resolution: '',
  frameRate: 0,
  bitrate: '0',
})

const audioBars = ref(['green', 'green', 'yellow', 'yellow', 'red', 'red', 'red'])

// 屏幕共享相关
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const screenStream = ref<any>(null)
const screenStreamID = ref<string>('')
const isScreenSharing = ref(false)

interface Material {
  id: string
  name: string
  type: string
}

const materialList = ref<Material[]>([])

const handleMaterialAdded = (material: Material) => {
  materialList.value.push(material)
}

const handleMaterialDeleted = (id: string) => {
  const index = materialList.value.findIndex(m => m.id === id)
  if (index > -1) {
    materialList.value.splice(index, 1)
  }
}

// 屏幕共享功能
const handleScreenShare = async () => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (!zg) {
      console.error('ZEGO 引擎未初始化')
      return
    }

    if (isScreenSharing.value) {
      // 停止屏幕共享
      if (screenStream.value && screenStreamID.value) {
        zg.stopPublishingStream(screenStreamID.value)
        zg.destroyStream(screenStream.value)
        screenStream.value = null
        screenStreamID.value = ''
      }
      // 清理预览区域
      const videoElement = document.querySelector('.video-preview') as HTMLElement
      if (videoElement) {
        videoElement.innerHTML = '<div class="video-placeholder"><span>视频预览区域</span></div>'
      }
      isScreenSharing.value = false
    } else {
      // 开始屏幕共享
      const config = {
        videoBitrate: {
          bitrate: 3000,
          startBitrate: 'target',
        },
        screen: {
          audio: true,
          video: {
            frameRate: 20,
            width: 1920,
            height: 1080,
            quality: 4,
          },
        },
      }

      // 创建屏幕流
      screenStream.value = await zg.createZegoStream(config)

      // 开始推流
      screenStreamID.value = 'screen_' + Date.now()
      zg.startPublishingStream(screenStreamID.value, screenStream.value, {
        videoCodec: 'VP8',
      })

      // 在预览区域显示屏幕流
      const videoElement = document.querySelector('.video-preview') as HTMLElement
      if (videoElement && screenStream.value) {
        // 清空预览区域
        videoElement.innerHTML = ''
        const videoContainer = document.createElement('div')
        videoContainer.id = 'localVideo'
        videoContainer.style.width = '100%'
        videoContainer.style.height = '100%'
        videoElement.appendChild(videoContainer)

        // 使用 ZEGO SDK 的 playVideo 方法播放屏幕流
        if (screenStream.value.playVideo) {
          screenStream.value.playVideo(videoContainer, {
            mirror: false,
            objectFit: 'contain',
          })
        } else {
          // 降级方案：直接使用 video 元素
          const video = document.createElement('video')
          video.autoplay = true
          video.playsInline = true
          video.style.width = '100%'
          video.style.height = '100%'
          video.style.objectFit = 'contain'
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          video.srcObject = (screenStream.value as any).getMediaStream?.() || screenStream.value
          videoContainer.appendChild(video)
        }
      }

      isScreenSharing.value = true

      // 添加到素材列表
      const newMaterial: Material = {
        id: Date.now().toString(),
        name: '屏幕共享',
        type: 'screen',
      }
      materialList.value.push(newMaterial)
    }
  } catch (error) {
    console.error('屏幕共享失败:', error)
  }
}

// 更新当前时间
const updateTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  currentTime.value = `${year}-${month}-${day} ${hours}:${minutes}`
}

const showLoginModal = () => {
  loginModalVisible.value = true
}

const handleLoginSuccess = () => {
  console.log('登录成功')
  // 初始化房间状态监听
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (zg) {
    // 房间状态监听
    zg.on('roomStateUpdate', (roomId: string, state: string) => {
      console.log('房间状态更新:', roomId, state)
      if (state === 'CONNECTED') {
        console.log('房间连接成功')
      } else if (state === 'DISCONNECTED') {
        console.log('房间断开连接')
        roomStore.clearRoomInfo()
      }
    })
  }
}

const handleLogout = () => {
  // 清理屏幕共享
  if (isScreenSharing.value && screenStream.value) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (zg && screenStreamID.value) {
      zg.stopPublishingStream(screenStreamID.value)
      zg.destroyStream(screenStream.value)
      screenStream.value = null
      screenStreamID.value = ''
      isScreenSharing.value = false
    }
  }
}

const toggleStreaming = async () => {
  if (isStreaming.value) {
    await zegoStore.stopStreaming()
    isStreaming.value = false
    streamStats.value = {
      resolution: '',
      frameRate: 0,
      bitrate: '0',
    }
  } else {
    // 这里需要配置实际的 ZEGO 参数
    // const config = {
    //   appID: YOUR_APP_ID,
    //   server: 'wss://wss-express-zego.im.zego.im/ws',
    //   token: YOUR_TOKEN
    // }
    // await zegoStore.initZego(config)
    // await zegoStore.startStreaming('stream_' + Date.now(), token)
    isStreaming.value = true
    streamStats.value = {
      resolution: '1280x720',
      frameRate: 30,
      bitrate: '2500',
    }
  }
}

let timeInterval: number | null = null

onMounted(() => {
  updateTime()
  timeInterval = window.setInterval(updateTime, 60000) // 每分钟更新一次
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  zegoStore.destroy()
})
</script>

<style scoped lang="css">
.live-stream-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #0f1419;
  color: #fff;
}

/* 顶部栏 */
.live-header {
  height: 64px;
  background: #1a1f2e;
  border-bottom: 1px solid #2a2f3e;
  padding: 0 16px;
  line-height: 64px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 0 16px;
  height: 100%;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-box {
  width: 32px;
  height: 32px;
  background: #f35e45;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  color: #fff;
  font-weight: bold;
  font-size: 16px;
}

.logo-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.header-info {
  color: #8c8c8c;
  font-size: 14px;
}

.info-text {
  color: #fff;
}

.icon-btn {
  color: #8c8c8c;
}

.icon-btn:hover {
  color: #1890ff;
  background: rgba(24, 144, 255, 0.1);
}

.resolution-tag-header {
  background: #252a3a;
  border-color: #2a2f3e;
  color: #fff;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  margin: 0;
}

.header-settings-btn {
  color: #fff;
}

.header-settings-btn:hover {
  color: #1890ff;
  background: rgba(24, 144, 255, 0.1);
}

/* 主布局 */
.main-layout {
  height: calc(100vh - 64px - 48px);
  background: #0f1419;
}

/* 中央区域 */
.center-content {
  padding: 16px;
  background: #0f1419;
  display: flex;
  flex-direction: column;
}

.video-preview {
  flex: 1;
  background: #000;
  border-radius: 8px;
  position: relative;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-placeholder {
  color: #595959;
  font-size: 14px;
}

.control-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.control-btn {
  background: #252a3a;
  border-color: #2a2f3e;
  color: #fff;
}

.control-btn:hover {
  background: #2f3545;
  border-color: #3a3f4e;
  color: #fff;
}

.control-btn.icon-only {
  width: 32px;
  padding: 0;
}

.stream-btn {
  font-weight: 600;
}

/* 底部状态栏 */
.status-footer {
  height: 48px;
  background: #1a1f2e;
  border-top: 1px solid #2a2f3e;
  padding: 0 24px;
  line-height: 48px;
}

.status-items {
  width: 100%;
  justify-content: center;
}

.status-label {
  color: #8c8c8c;
  font-size: 14px;
}

/* Ant Design 组件样式覆盖 */
:deep(.ant-layout-header) {
  padding: 0;
}

:deep(.ant-layout-sider) {
  background: #1a1f2e;
}

:deep(.ant-layout-content) {
  background: #0f1419;
}

:deep(.ant-layout-footer) {
  padding: 0;
  background: #1a1f2e;
}

:deep(.ant-btn-primary) {
  background: #1890ff;
  border-color: #1890ff;
}

:deep(.ant-btn-primary:hover) {
  background: #40a9ff;
  border-color: #40a9ff;
}

:deep(.ant-btn-dangerous) {
  background: #ff4d4f;
  border-color: #ff4d4f;
}

:deep(.ant-btn-dangerous:hover) {
  background: #ff7875;
  border-color: #ff7875;
}

:deep(.ant-empty) {
  color: #8c8c8c;
}

:deep(.ant-tag) {
  background: transparent;
  border: 1px solid #52c41a;
  color: #52c41a;
}
</style>

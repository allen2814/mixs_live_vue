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
      </div>
    </a-layout-header>

    <!-- 主内容区 -->
    <a-layout class="main-layout">
      <!-- 左侧边栏 -->
      <a-layout-sider
        class="left-sider"
        width="256"
        theme="dark"
        :collapsible="false"
        style="display: flex; flex-direction: column"
      >
        <!-- 直播素材添加区域 -->
        <div class="material-section">
          <h3 class="section-title">直播设置</h3>
          <a-row :gutter="[12, 12]">
            <a-col v-for="item in materialButtons" :key="item.key" :span="12">
              <a-button
                type="text"
                block
                class="material-btn"
                @click="handleMaterialClick(item.key)"
              >
                <div class="material-btn-content">
                  <component :is="item.icon" class="material-icon" />
                  <span class="material-label">{{ item.label }}</span>
                </div>
              </a-button>
            </a-col>
          </a-row>
        </div>

        <!-- 素材列表 -->
        <div class="material-list-section">
          <a-menu
            v-model:selectedKeys="selectedMaterialKeys"
            mode="inline"
            theme="dark"
            class="material-menu"
          >
            <a-menu-item-group title="直播素材添加">
              <template v-if="materialList.length === 0">
                <div class="material-empty">
                  <a-empty
                    description="暂无素材"
                    :image-style="{ height: '80px' }"
                    class="material-empty-state"
                  />
                </div>
              </template>
              <template v-else>
                <a-menu-item
                  v-for="material in materialList"
                  :key="material.id"
                  class="material-menu-item"
                >
                  <template #icon>
                    <EyeOutlined />
                  </template>
                  <span class="material-item-label">{{ material.name }}</span>
                  <template #extra>
                    <a-button type="text" size="small" class="material-delete-btn">
                      <template #icon>
                        <DeleteOutlined />
                      </template>
                    </a-button>
                  </template>
                </a-menu-item>
              </template>
            </a-menu-item-group>
          </a-menu>
        </div>
      </a-layout-sider>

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
      <a-layout-sider class="right-sider" width="320" theme="dark" :collapsible="false">
        <!-- 顶部标签和按钮 -->
        <div class="sider-header">
          <a-tabs
            v-model:active-key="activeTab"
            size="small"
            class="preview-tabs"
            :tab-bar-style="{ margin: 0 }"
          >
            <a-tab-pane key="preview" tab="推流预览" />
            <a-tab-pane key="message" tab="房间消息" />
            <a-tab-pane key="audience" tab="观众" />
          </a-tabs>
        </div>

        <!-- 推流预览内容 -->
        <div class="sider-content">
          <a-tabs v-model:active-key="activeTab" :render-tab-bar="() => null" class="hidden-tabs">
            <a-tab-pane key="preview">
              <!-- 当前直播推流画面 -->
              <div class="preview-section">
                <h4 class="section-subtitle">当前直播推流画面</h4>
                <div class="preview-video">
                  <a-empty
                    v-if="!isStreaming"
                    :image="Empty.PRESENTED_IMAGE_SIMPLE"
                    description="未开始直播"
                    :image-style="{ height: '48px' }"
                  />
                  <div v-else class="streaming-placeholder"></div>
                </div>
              </div>

              <!-- 当前直播推流音频 -->
              <div class="preview-section">
                <h4 class="section-subtitle">当前直播推流音频</h4>
                <div class="audio-section">
                  <p class="audio-status">未检测到音频设备</p>
                  <a-button size="small" type="default" class="refresh-btn">刷新</a-button>
                  <!-- 音频电平表 -->
                  <div class="audio-meter">
                    <div
                      v-for="(bar, index) in audioBars"
                      :key="index"
                      :class="['audio-bar', `audio-bar-${bar}`]"
                      :style="{ height: `${(index + 1) * 12}%` }"
                    ></div>
                  </div>
                </div>
              </div>

              <!-- 扬声器 -->
              <div class="preview-section">
                <h4 class="section-subtitle">扬声器</h4>
                <div class="speaker-section">
                  <div class="speaker-header">
                    <a-space>
                      <div class="flex items-center gap-2">
                        <SoundOutlined class="white-icon" />
                        <span class="text-white">扩音器</span>
                      </div>
                    </a-space>
                    <a-button type="text" size="small" class="icon-btn white-icon-btn">
                      <template #icon>
                        <SettingOutlined class="white-icon" />
                      </template>
                    </a-button>
                  </div>
                  <a-slider
                    v-model:value="volume"
                    :min="0"
                    :max="100"
                    :tooltip-formatter="(val: number) => `${val}%`"
                    class="volume-slider"
                  />
                </div>
              </div>
            </a-tab-pane>

            <!-- 房间消息内容 -->
            <a-tab-pane key="message">
              <div class="message-section">
                <a-empty
                  description="暂无消息"
                  :image-style="{ height: '60px' }"
                  class="empty-message"
                />
              </div>
            </a-tab-pane>

            <!-- 观众榜单内容 -->
            <a-tab-pane key="audience">
              <div class="audience-section">
                <div class="audience-header">
                  <h4 class="audience-title">在线观众榜</h4>
                  <a-button type="text" size="small" class="icon-btn">
                    <template #icon>
                      <ReloadOutlined />
                    </template>
                  </a-button>
                </div>
                <div class="audience-content">
                  <p class="audience-placeholder">展示本场观众榜单</p>
                </div>
              </div>
            </a-tab-pane>
          </a-tabs>
        </div>
      </a-layout-sider>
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

    <!-- 媒体文件弹窗 -->
    <MediaFileModal v-model:open="mediaFileModalVisible" @confirm="handleMediaFileConfirm" />

    <!-- 摄像设备弹窗 -->
    <CameraModal
      v-model:open="cameraModalVisible"
      :camera-list="cameraList"
      @confirm="handleCameraConfirm"
    />

    <!-- 文字素材弹窗 -->
    <TextMaterialModal
      v-model:open="textMaterialModalVisible"
      @confirm="handleTextMaterialConfirm"
    />

    <!-- 设置弹窗 -->
    <SettingsModal v-model:open="settingsModalVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import {
  ReloadOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  PlusOutlined,
  ShoppingOutlined,
  StarOutlined,
  SettingOutlined,
  SoundOutlined,
  CameraOutlined,
  DesktopOutlined,
  PlayCircleOutlined,
  PictureOutlined,
  FontSizeOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue'
import { Empty } from 'ant-design-vue'
import { useZegoStore } from '../stores/zego'
import MediaFileModal from '../components/MediaFileModal.vue'
import CameraModal from '../components/CameraModal.vue'
import TextMaterialModal from '../components/TextMaterialModal.vue'
import SettingsModal from '../components/SettingsModal.vue'

const zegoStore = useZegoStore()
const activeTab = ref<'preview' | 'message' | 'audience'>('preview')
const isStreaming = ref(false)
const volume = ref(50)
const currentTime = ref('')

const streamStats = ref({
  resolution: '',
  frameRate: 0,
  bitrate: '0',
})

const audioBars = ref(['green', 'green', 'yellow', 'yellow', 'red', 'red', 'red'])

const materialButtons = [
  { key: 'camera', label: '摄像设备', icon: CameraOutlined },
  { key: 'screen', label: '屏幕共享', icon: DesktopOutlined },
  { key: 'media', label: '媒体文件', icon: PlayCircleOutlined },
  { key: 'image', label: '图片素材', icon: PictureOutlined },
  { key: 'text', label: '文字素材', icon: FontSizeOutlined },
  { key: 'settings', label: '设置', icon: SettingOutlined },
]

const selectedMaterialKeys = ref<string[]>([])
const materialList = ref<Array<{ id: string; name: string; type: string }>>([])

// 摄像设备数据
const cameraList = ref<Array<{ id: string; name: string }>>([
  { id: '1', name: '摄像头 1' },
  { id: '2', name: '摄像头 2' },
])

const showSettingsModal = () => {
  settingsModalVisible.value = true
}

// 弹窗状态
const mediaFileModalVisible = ref(false)
const cameraModalVisible = ref(false)
const textMaterialModalVisible = ref(false)
const settingsModalVisible = ref(false)

const handleMaterialClick = (key: string) => {
  switch (key) {
    case 'media':
      mediaFileModalVisible.value = true
      break
    case 'camera':
      cameraModalVisible.value = true
      break
    case 'image':
      handleImageUpload()
      break
    case 'text':
      textMaterialModalVisible.value = true
      break
    case 'settings':
      showSettingsModal()
      break
    default:
      console.log('点击素材:', key)
  }
}

const handleImageUpload = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e: Event) => {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
      const newMaterial = {
        id: Date.now().toString(),
        name: file.name,
        type: 'image',
      }
      materialList.value.push(newMaterial)
    }
  }
  input.click()
}

const handleMediaFileConfirm = (data: { source: 'local' | 'network'; path: string }) => {
  const newMaterial = {
    id: Date.now().toString(),
    name: data.path,
    type: 'media',
  }
  materialList.value.push(newMaterial)
}

const handleCameraConfirm = (cameraId: string) => {
  const camera = cameraList.value.find(c => c.id === cameraId)
  const newMaterial = {
    id: Date.now().toString(),
    name: camera?.name || '摄像设备',
    type: 'camera',
  }
  materialList.value.push(newMaterial)
}

const handleTextMaterialConfirm = (data: {
  length: number
  fontSize: number
  textColor: string
  bgColor: string
  bgOpacity: number
  content: string
}) => {
  const newMaterial = {
    id: Date.now().toString(),
    name: data.content,
    type: 'text',
  }
  materialList.value.push(newMaterial)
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

/* 左侧边栏 */
.left-sider {
  background: #1a1f2e !important;
  border-right: 1px solid #2a2f3e;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.material-section {
  padding: 16px;
  flex-shrink: 0;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
}

.material-btn {
  height: auto;
  padding: 16px 8px;
  background: #252a3a;
  border: none;
  border-radius: 8px;
}

.material-btn:hover {
  background: #2f3545;
}

.material-btn-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.material-icon {
  font-size: 32px;
  color: #8c8c8c;
}

.material-label {
  font-size: 12px;
  color: #8c8c8c;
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

/* 右侧边栏 */
.right-sider {
  background: #1a1f2e !important;
  border-left: 1px solid #2a2f3e;
}

.sider-header {
  padding: 16px;
  border-bottom: 1px solid #2a2f3e;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-tabs :deep(.ant-tabs-tab) {
  color: #8c8c8c;
  padding: 4px 12px;
}

.preview-tabs :deep(.ant-tabs-tab-active) {
  color: #1890ff;
}

.preview-tabs :deep(.ant-tabs-ink-bar) {
  background: #1890ff;
}

.stream-btn {
  font-weight: 600;
}

.sider-content {
  padding: 16px;
  height: calc(100% - 73px);
  overflow-y: auto;
}

.hidden-tabs :deep(.ant-tabs-nav) {
  display: none;
}

.preview-section {
  margin-bottom: 24px;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
}

.preview-video {
  background: #252a3a;
  border-radius: 8px;
  aspect-ratio: 16/9;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.streaming-placeholder {
  width: 100%;
  height: 100%;
  background: #2f3545;
  border-radius: 8px;
}

.audio-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.audio-status {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
}

.refresh-btn {
  width: fit-content;
  background: #252a3a;
  border-color: #2a2f3e;
  color: #fff;
}

.audio-meter {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 24px;
  margin-top: 8px;
}

.audio-bar {
  width: 4px;
  border-radius: 2px;
  min-height: 4px;
}

.audio-bar-green {
  background: #52c41a;
}

.audio-bar-yellow {
  background: #faad14;
}

.audio-bar-red {
  background: #ff4d4f;
}

.speaker-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.speaker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.white-icon {
  color: #fff !important;
}

.white-icon-btn {
  color: #fff !important;
}

.white-icon-btn:hover {
  color: #1890ff !important;
  background: rgba(24, 144, 255, 0.1);
}

/* 素材列表区域 */
.material-list-section {
  margin-top: 16px;
  border-top: 1px solid #2a2f3e;
  padding-top: 16px;
  flex: 1;
  overflow-y: auto;
}

.material-menu {
  background: transparent;
  border: none;
}

.material-menu :deep(.ant-menu-item-group-title) {
  color: #8c8c8c;
  font-size: 12px;
  padding: 8px 16px;
}

.material-menu-item {
  margin: 4px 0;
}

.material-menu-item :deep(.ant-menu-item) {
  color: #8c8c8c;
  border-radius: 4px;
  margin: 0 8px;
}

.material-menu-item :deep(.ant-menu-item:hover) {
  background: #2f3545;
  color: #fff;
}

.material-menu-item :deep(.ant-menu-item-selected) {
  background: #1890ff;
  color: #fff;
}

.material-item-label {
  flex: 1;
}

.material-delete-btn {
  color: #8c8c8c;
  opacity: 0;
  transition: opacity 0.2s;
}

.material-menu-item:hover .material-delete-btn {
  opacity: 1;
}

.material-delete-btn:hover {
  color: #ff4d4f;
}

.volume-slider {
  margin: 0;
}

.volume-slider :deep(.ant-slider-track) {
  background: #1890ff;
}

.volume-slider :deep(.ant-slider-handle) {
  border-color: #1890ff;
}

.message-section {
  padding: 24px 0;
}

.empty-message :deep(.ant-empty-description) {
  color: #8c8c8c;
}

/* 观众榜单区域 */
.audience-section {
  padding: 16px;
  background: #252a3a;
  border-radius: 8px;
  min-height: 200px;
}

.audience-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.audience-title {
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.audience-content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
}

.audience-placeholder {
  color: #8c8c8c;
  font-size: 14px;
  margin: 0;
  text-align: center;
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

/* 空状态 */
.material-empty {
  padding: 40px 16px;
  text-align: center;
}

.material-empty-state :deep(.ant-empty-description) {
  color: #8c8c8c;
}
</style>

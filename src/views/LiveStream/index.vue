<template>
  <div class="live-stream-container">
    <!-- 初始化 Loading -->
    <div v-if="isInitializing" class="init-loading">
      <div class="loading-content">
        <a-spin size="large" />
        <div class="loading-text">正在进入直播间...</div>
      </div>
    </div>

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
            <span class="info-text">[ 房间ID：{{ roomStore.roomID || '-' }} ]</span>
            <!-- <a-button type="text" size="small" class="icon-btn">
              <template #icon>
                <ReloadOutlined />
              </template>
            </a-button> -->
            <a-tag class="resolution-tag-header">{{ currentResolution }}</a-tag>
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
          <a-button v-if="false" type="default" size="small" @click="showLoginModal">
            测试前置条件
          </a-button>
        </div>

        <!-- 用户信息下拉菜单 -->
        <div class="user-dropdown-wrapper">
          <a-dropdown :trigger="['click']" placement="bottomRight">
            <div class="user-info-trigger">
              <a-avatar :size="32" class="user-avatar">
                <template #icon>
                  <UserOutlined />
                </template>
              </a-avatar>
              <span class="username-text">{{ userInfoStore.userInfo?.username || '班主任' }}</span>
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
        </div>
      </div>
    </a-layout-header>

    <!-- 主内容区 -->
    <a-layout class="main-layout">
      <!-- 左侧边栏 -->
      <MaterialSidebar
        :is-streaming="isStreaming"
        :is-screen-sharing="isScreenSharing"
        @material-added="handleMaterialAdded"
        @material-deleted="handleMaterialDeleted"
        @screen-share-start="handleScreenShare"
        @material-preview="handleMaterialPreview"
        @material-selected="handleMaterialSelected"
      />

      <!-- 中央区域 -->
      <a-layout-content class="center-content">
        <!-- 视频预览画布 -->
        <div class="video-preview">
          <div class="video-placeholder">
            <span>直播预览区域-点击左下角开始直播</span>
          </div>
        </div>

        <!-- 场景和功能按钮 -->
        <div class="control-bar">
          <a-space v-if="false" size="middle">
            <a-button type="default" class="control-btn"> 场景 </a-button>
            <a-button type="default" class="control-btn icon-only">
              <template #icon>
                <PlusOutlined />
              </template>
            </a-button>
          </a-space>
          <a-space size="middle" wrap>
            <div v-if="!isStreaming" class="screen-audio-mode">
              <span class="screen-audio-mode-label">屏幕直播音频</span>
              <a-select
                v-model:value="screenAudioMode"
                class="screen-audio-mode-select"
                :disabled="isStreaming"
                :options="screenAudioModeOptions"
                @change="handleScreenAudioModeChange"
              />
            </div>
            <a-button type="default" class="control-btn" @click="handleLeaveRoom">
              <div class="flex items-center gap-2">
                <span>离开直播间</span>
              </div>
            </a-button>
            <a-button
              type="default"
              :disabled="!isStreaming"
              :class="[
                'control-btn',
                'record-btn',
                { 'record-btn-active': recordStatus === RECORD_STATUS.ON },
              ]"
              @click="handleRecordClick"
            >
              <div class="flex items-center gap-2">
                <CameraOutlined />
                <span>{{ recordStatus === RECORD_STATUS.ON ? '正在录制中' : '直播录制' }}</span>
                <span v-if="recordStatus === RECORD_STATUS.ON" class="record-dot"></span>
              </div>
            </a-button>
            <a-button
              v-if="isScreenSharing"
              type="default"
              class="control-btn"
              @click="handleSwitchScreenShare"
            >
              <div class="flex items-center gap-2">
                <SwapOutlined />
                <span>切换共享画面</span>
              </div>
            </a-button>
            <a-button
              type="default"
              class="control-btn"
              :disabled="isStreaming"
              @click="handleBeautyModalClick"
            >
              <div class="flex items-center gap-2">
                <StarOutlined />
                <span>美颜特效</span>
              </div>
            </a-button>
            <a-button
              type="primary"
              :danger="isStreaming"
              class="control-btn stream-btn"
              :disabled="false"
              @click="toggleStreaming"
            >
              {{ isStreaming ? '暂停直播' : '开始直播' }}
            </a-button>
          </a-space>
        </div>
      </a-layout-content>

      <!-- 右侧边栏 -->
      <RightSidebar
        :is-streaming="isStreaming"
        :volume="volume"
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

    <!-- 美颜特效弹窗 -->
    <BeautyEffectModal v-model:open="beautyModalVisible" @change="handleBeautyEffectChange" />

    <!-- 素材预览弹窗 -->
    <MaterialPreviewModal v-model:open="materialPreviewVisible" :material="previewMaterial" />

    <!-- 设置弹窗 -->
    <SettingsModal v-model:open="settingsModalVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import {
  // ReloadOutlined,
  ClockCircleOutlined,
  PlusOutlined,
  StarOutlined,
  UserOutlined,
  DownOutlined,
  LogoutOutlined,
  CameraOutlined,
  SwapOutlined,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useZegoStore } from '@/stores/zego'
import { useRoomStore } from '@/stores/room'
import { useUserInfoStore } from '@/stores/userInfo'
import MaterialSidebar from '@/components/MaterialSidebar.vue'
import type { Material } from '@/components/MaterialSidebar.vue'
import RightSidebar from '@/components/RightSidebar/index.vue'
import LoginModal from '@/components/LoginModal.vue'
import BeautyEffectModal from '@/components/BeautyEffectModal.vue'
import MaterialPreviewModal from '@/components/MaterialPreviewModal.vue'
import SettingsModal from '@/components/SettingsModal.vue'
import type { RecordResponse } from '@/api'
import {
  DEFAULT_VIDEO_SETTINGS,
  DEFAULT_SCREEN_SETTINGS,
  SCREEN_AUDIO_MODE,
  DEFAULT_SCREEN_AUDIO_MODE,
  RECORD_STATUS,
  type ScreenAudioMode,
  ZEGO_RETRY_CONFIG,
  RESOLUTION_CHECK_INTERVAL,
  TIME_UPDATE_INTERVAL,
  STREAMING_DEBOUNCE_TIME,
} from './const'
import {
  getErrorMessage,
  getZegoErrorMessage,
  formatCurrentTime,
  isMobileDevice,
  parseResolution,
  buildScreenStreamConfig,
  createScreenLiveStream,
  switchScreenCaptureOnStream,
  destroyScreenLiveStreams,
  hasCameraDevice,
  normalizeScreenVideoSettings,
} from './util'
import './index.css'

const router = useRouter()
const zegoStore = useZegoStore()
const roomStore = useRoomStore()
const userInfoStore = useUserInfoStore()
const isStreaming = ref(false)
const volume = ref(50)
const currentTime = ref('')
const recordStatus = ref<'1' | '2'>(RECORD_STATUS.OFF)
const lastStreamingClickTime = ref(0) // 记录上次点击开始直播的时间，用于防抖

console.log(userInfoStore.userInfo, 'userInfoStore.userInfo')

// 监听音量变化，控制播放音量
watch(volume, (newVolume: number) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  try {
    // 设置播放音量（0-100 转换为 0-100）
    if (zg.setPlayVolume) {
      zg.setPlayVolume(newVolume)
    }
  } catch {
    // 静默处理错误
  }
})
const loginModalVisible = ref(false)
const beautyModalVisible = ref(false)
const materialPreviewVisible = ref(false)
const settingsModalVisible = ref(false)
const previewMaterial = ref<Material | null>(null)
const selectedMaterial = ref<Material | null>(null)
const isInitializing = ref(false) // 初始化直播间状态
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let localStream: any = null
let backgroundModuleInitialized = false
let currentStreamID = ''

const streamStats = ref({
  resolution: '',
  frameRate: 0,
  bitrate: '0',
})

// 当前分辨率显示
const currentResolution = ref(DEFAULT_VIDEO_SETTINGS.resolution)

// 屏幕共享相关
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const screenStream = ref<any>(null) // 仅用于未推流时的预览
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const screenStreamAux = ref<any>(null) // startCaptureScreen 附带的辅助屏幕流
const isScreenSharing = ref(false)
/** camera：摄像头流；screen：纯屏幕共享（无摄像头） */
const streamCaptureMode = ref<'camera' | 'screen'>('camera')

const screenAudioMode = ref<ScreenAudioMode>(DEFAULT_SCREEN_AUDIO_MODE)
const screenAudioModeOptions = [
  { label: '仅主播声音', value: SCREEN_AUDIO_MODE.HOST_ONLY },
  { label: '系统声+主播声音', value: SCREEN_AUDIO_MODE.HOST_AND_SYSTEM },
]

const getScreenLiveStreamOptions = () => ({
  captureScreenAudio: screenAudioMode.value === SCREEN_AUDIO_MODE.HOST_AND_SYSTEM,
})

/** 读取并归一化屏幕共享视频参数（与摄像头设置分离存储） */
const getScreenVideoSettings = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = (window as any).currentScreenVideoSettings || (window as any).currentVideoSettings
  const { settings, tips } = normalizeScreenVideoSettings(raw || {}, DEFAULT_SCREEN_SETTINGS)
  return { settings, tips }
}

const showScreenVideoTips = (tips: string[]) => {
  if (tips.length > 0) {
    message.info(tips.join('；'))
  }
}

// Material 类型从 MaterialSidebar 导入，这里不再重复定义

const materialList = ref<Material[]>([])

const handleScreenAudioModeChange = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).screenAudioMode = screenAudioMode.value
  if (isScreenSharing.value && !isStreaming.value) {
    message.info('音频模式已更改，请重新点击「屏幕共享」或「切换共享画面」后生效')
  }
}

/** 当前用于屏幕采集的流对象 */
const getActiveScreenCaptureStream = () => {
  if (isStreaming.value && localStream) {
    return localStream
  }
  if (screenStream.value) {
    return screenStream.value
  }
  return null
}

/** 获取当前辅助屏幕流（用于切换前销毁） */
const getActiveAuxiliaryScreenStream = () => {
  if (screenStreamAux.value) {
    return screenStreamAux.value
  }
  if (
    streamCaptureMode.value === 'camera' &&
    screenStream.value &&
    screenStream.value !== localStream
  ) {
    return screenStream.value
  }
  return null
}

/** 直播/预览中途切换共享的屏幕或浏览器标签页 */
const handleSwitchScreenShare = async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  const stream = getActiveScreenCaptureStream()

  if (!zg) {
    message.error('ZEGO 引擎未初始化')
    return
  }
  if (!stream) {
    message.warning('请先点击左侧「屏幕共享」选择要分享的画面')
    return
  }

  const { settings: screenSettings } = getScreenVideoSettings()
  const screenOptions = getScreenLiveStreamOptions()
  const previousAux = getActiveAuxiliaryScreenStream()

  try {
    const { auxiliaryScreenStream } = await switchScreenCaptureOnStream(
      zg,
      stream,
      screenSettings,
      DEFAULT_SCREEN_SETTINGS,
      screenOptions,
      previousAux
    )

    screenStreamAux.value = auxiliaryScreenStream ?? null
    if (streamCaptureMode.value === 'camera' && auxiliaryScreenStream) {
      screenStream.value = auxiliaryScreenStream
    }

    if (isStreaming.value && currentStreamID) {
      if (zg.updatePublishingStream) {
        await zg.updatePublishingStream(currentStreamID, stream)
      }
      zg.mutePublishVideo?.(currentStreamID, false)
    }

    const previewStream = isStreaming.value ? localStream : screenStream.value
    if (previewStream) {
      renderLocalStreamPreview(previewStream, false)
    }

    isScreenSharing.value = true

    if (screenOptions.captureScreenAudio) {
      message.success('已切换，请在弹窗中选择屏幕/标签页并勾选共享音频')
    } else {
      message.success('已切换，请在弹窗中选择要共享的屏幕或标签页')
    }
  } catch (error) {
    console.error('切换共享画面失败:', error)
    message.error(`切换共享画面失败：${getZegoErrorMessage(error)}`)
  }
}

const destroyScreenPreviewStreams = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  destroyScreenLiveStreams(zg, screenStream.value, screenStreamAux.value)
  screenStream.value = null
  screenStreamAux.value = null
}

const renderLocalStreamPreview = (stream: any, mirror = false) => {
  const videoElement = document.querySelector('.video-preview') as HTMLElement
  if (!videoElement || !stream) {
    return
  }

  videoElement.innerHTML = ''
  const videoContainer = document.createElement('div')
  videoContainer.id = 'localVideo'
  videoContainer.style.width = '100%'
  videoContainer.style.height = '100%'
  videoElement.appendChild(videoContainer)

  if (stream.playVideo) {
    stream.playVideo(videoContainer, { mirror, objectFit: 'contain' })
    return
  }

  const video = document.createElement('video')
  video.autoplay = true
  video.playsInline = true
  video.style.width = '100%'
  video.style.height = '100%'
  video.style.objectFit = 'contain'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  video.srcObject = (stream as any).getMediaStream?.() || stream
  videoContainer.appendChild(video)
}

const handleMaterialAdded = (material: Material) => {
  materialList.value.push(material)
}

const handleMaterialDeleted = (id: string) => {
  const index = materialList.value.findIndex((m: Material) => m.id === id)
  if (index > -1) {
    const material = materialList.value[index]
    if (material) {
      // 清理 URL
      if ('url' in material && 'file' in material && material.url && material.file) {
        URL.revokeObjectURL(material.url)
      }
      materialList.value.splice(index, 1)
      // 如果删除的是当前选中的素材，清除虚拟背景
      if (selectedMaterial.value?.id === id) {
        selectedMaterial.value = null
        clearVirtualBackground()
      }
    }
  }
}

const handleMaterialPreview = (material: Material) => {
  previewMaterial.value = material
  nextTick(() => {
    materialPreviewVisible.value = true
  })
}

const handleMaterialSelected = async (material: Material) => {
  selectedMaterial.value = material

  // 如果是图片素材，应用虚拟背景
  if (material.type === 'image' && 'url' in material && material.url) {
    await applyVirtualBackground(material)
  } else {
    // 如果不是图片，清除虚拟背景
    clearVirtualBackground()
  }
}

// 初始化背景模块
const initBackgroundModule = async () => {
  if (backgroundModuleInitialized) {
    return true
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    console.warn('Zego SDK 未初始化')
    return false
  }

  // 检查是否在移动设备上
  if (isMobileDevice()) {
    console.warn('移动设备不支持背景处理功能')
    return false
  }

  try {
    // 初始化背景模块，需要提供资源路径
    // 注意：这里需要根据实际项目结构调整资源路径
    if (zg.initBackgroundModule) {
      await zg.initBackgroundModule(0, './assets')
      backgroundModuleInitialized = true
      return true
    } else {
      console.warn('Zego SDK 不支持 initBackgroundModule 方法')
      return false
    }
  } catch (error) {
    console.error('初始化背景模块失败:', error)
    return false
  }
}

// 应用虚拟背景
const applyVirtualBackground = async (material: Material) => {
  if (!localStream) {
    message.warning('请先开启摄像头')
    return
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    message.error('Zego SDK 未初始化')
    return
  }

  const imageUrl = ('url' in material && material.url) || ''
  if (!imageUrl) {
    message.error('图片素材URL无效')
    return
  }

  try {
    // 确保背景模块已初始化
    const initSuccess = await initBackgroundModule()
    if (!initSuccess) {
      message.error('背景模块初始化失败，无法应用虚拟背景')
      return
    }

    // 创建图片元素并加载图片
    const img = new Image()
    img.crossOrigin = 'anonymous'

    // 使用 Promise 包装图片加载
    await new Promise<void>((resolve, reject) => {
      img.onload = () => {
        resolve()
      }
      img.onerror = () => {
        reject(new Error('图片加载失败'))
      }
      img.src = imageUrl
    })

    // 图片加载完成后，设置虚拟背景
    try {
      // 设置虚拟背景选项
      if (zg.setVirtualBackgroundOptions) {
        zg.setVirtualBackgroundOptions(localStream, {
          source: img,
          objectFit: 'cover',
        })

        // 启用背景处理
        if (zg.enableBackgroundProcess) {
          await zg.enableBackgroundProcess(localStream, true, 0)
          message.success('虚拟背景已应用')
        } else {
          message.warning('Zego SDK 不支持 enableBackgroundProcess 方法')
        }
      } else {
        message.warning('Zego SDK 不支持 setVirtualBackgroundOptions 方法')
      }
    } catch (error) {
      console.error('应用虚拟背景失败:', error)
      message.error('应用虚拟背景失败: ' + getErrorMessage(error))
    }
  } catch (error) {
    console.error('加载图片失败:', error)
    message.error('加载图片失败: ' + getErrorMessage(error))
  }
}

// 清除虚拟背景
const clearVirtualBackground = async () => {
  if (!localStream) {
    return
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  try {
    // 禁用背景处理
    if (zg.enableBackgroundProcess) {
      await zg.enableBackgroundProcess(localStream, false, 0)
      message.success('虚拟背景已清除')
    }
  } catch (error) {
    console.error('清除虚拟背景失败:', error)
    // 静默处理错误，不清除时不需要提示
  }
}

// 屏幕共享功能
const handleScreenShare = async () => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (!zg) {
      return
    }

    if (isScreenSharing.value) {
      // 屏幕共享直播中/预览中：再次点击左侧「屏幕共享」= 切换画面（不关播）
      if (streamCaptureMode.value === 'screen' || isStreaming.value || screenStream.value) {
        await handleSwitchScreenShare()
        return
      }

      // 停止屏幕共享，切换回摄像头
      if (isStreaming.value && localStream && currentStreamID) {
        try {
          // 停止屏幕视频采集
          if (localStream.stopCaptureScreen) {
            await localStream.stopCaptureScreen()
          }
          // 重新启用摄像头视频采集
          if (localStream.startCaptureCamera) {
            await localStream.startCaptureCamera()
          }
          // 使用 updatePublishingStream 更新推流，确保拉流端能接收到摄像头视频
          if (zg.updatePublishingStream) {
            await zg.updatePublishingStream(currentStreamID, localStream)
          }
          // 确保视频发布开启
          zg.mutePublishVideo(currentStreamID, false)
        } catch (error) {
          const errorMessage = getErrorMessage(error)
          console.error('切换回摄像头失败:', errorMessage)
          message.error('切换回摄像头失败，请重试')
        }
      }

      // 更新预览区域显示摄像头流
      if (isStreaming.value && localStream) {
        const videoElement = document.querySelector('.video-preview') as HTMLElement
        if (videoElement && localStream) {
          videoElement.innerHTML = ''
          const videoContainer = document.createElement('div')
          videoContainer.id = 'localVideo'
          videoContainer.style.width = '100%'
          videoContainer.style.height = '100%'
          videoElement.appendChild(videoContainer)

          if (localStream.playVideo) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const currentVideoSettings = (window as any).currentVideoSettings || {}
            localStream.playVideo(videoContainer, {
              mirror: currentVideoSettings.mirror !== false,
              objectFit: 'contain',
            })
          }
        }
      } else {
        destroyScreenPreviewStreams()
        const videoElement = document.querySelector('.video-preview') as HTMLElement
        if (videoElement) {
          videoElement.innerHTML = '<div class="video-placeholder"><span>直播预览区域</span></div>'
        }
      }

      isScreenSharing.value = false
      message.success('已切换回摄像头')
    } else {
      // 开始屏幕共享
      if (isStreaming.value && localStream && currentStreamID) {
        // 如果正在推流，直接在 localStream 上开始屏幕采集
        try {
          // 先停止摄像头视频采集
          if (localStream.stopCaptureCamera) {
            await localStream.stopCaptureCamera()
          }

          // 在 zegoLocalStream 上调用 startCaptureScreen 开始屏幕采集
          // 此时 zegoLocalStream 有三个流状态：
          // 1. 采集流：屏幕共享流（新）
          // 2. 推流：摄像头流（旧的，需要更新）
          // 3. 加工流：前处理（不涉及）
          if (localStream.startCaptureScreen) {
            // startCaptureScreen 可能需要配置参数，先尝试无参数调用
            try {
              await localStream.startCaptureScreen()
            } catch (screenError) {
              console.error('screenError', screenError)
              // 从设置中读取视频配置
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const { settings: screenSettings } = getScreenVideoSettings()
              const { config: screenConfig } = buildScreenStreamConfig(
                screenSettings,
                DEFAULT_SCREEN_SETTINGS,
                { captureScreenAudio: false }
              )
              const tempScreenStream = await zg.createZegoStream(screenConfig)
              // 使用屏幕流调用 startCaptureScreen
              await localStream.startCaptureScreen(tempScreenStream)
              // 保存屏幕流引用以便后续清理
              screenStream.value = tempScreenStream
            }
          } else {
            throw new Error('startCaptureScreen 方法不可用')
          }

          // 调用 updatePublishingStream 更新推流，把采集流（屏幕共享）更新到推流中
          // 用户画面感知应该是闪一下，摄像头切到屏幕共享了
          if (zg.updatePublishingStream) {
            await zg.updatePublishingStream(localStream, 0)
          } else {
            console.warn('updatePublishingStream 方法不可用，尝试使用其他方法更新推流')
            // 降级方案：先静音再取消静音，触发推流更新
            zg.mutePublishVideo(currentStreamID, true)
            await new Promise(resolve => setTimeout(resolve, 100))
            zg.mutePublishVideo(currentStreamID, false)
          }

          // 确保视频发布开启
          // zg.mutePublishVideo(currentStreamID, false)
          // // 确保音频发布开启（保持当前音频）
          // zg.mutePublishAudio(currentStreamID, false)

          // 更新预览区域显示屏幕流（使用 localStream，因为屏幕采集已经附加到它上面）
          const videoElement = document.querySelector('.video-preview') as HTMLElement
          if (videoElement && localStream) {
            videoElement.innerHTML = ''
            const videoContainer = document.createElement('div')
            videoContainer.id = 'localVideo'
            videoContainer.style.width = '100%'
            videoContainer.style.height = '100%'
            videoElement.appendChild(videoContainer)

            // 使用 ZEGO SDK 的 playVideo 方法播放流（此时已经是屏幕共享流）
            if (localStream.playVideo) {
              localStream.playVideo(videoContainer, {
                mirror: false,
                objectFit: 'contain',
              })
            }
          }

          isScreenSharing.value = true
          message.success('已切换到屏幕共享')
        } catch (error) {
          // 安全地提取错误信息，避免循环引用问题
          console.error('屏幕共享操作失败:', error)
          // 如果失败，尝试恢复摄像头
          try {
            if (localStream && localStream.startCaptureCamera) {
              await localStream.startCaptureCamera()
            }
          } catch (recoverError) {
            const recoverErrorMessage = getErrorMessage(recoverError)
            console.error('恢复摄像头失败:', recoverErrorMessage)
          }
        }
      } else {
        // 如果未在推流，创建屏幕流但不推流（仅预览）
        // 从设置中读取视频配置
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { settings: screenSettings, tips: previewTips } = getScreenVideoSettings()
        showScreenVideoTips(previewTips)
        const screenOptions = getScreenLiveStreamOptions()
        try {
          const previewResult = await createScreenLiveStream(
            zg,
            screenSettings,
            DEFAULT_SCREEN_SETTINGS,
            screenOptions
          )
          screenStream.value = previewResult.localStream
          screenStreamAux.value = previewResult.auxiliaryScreenStream ?? null
          renderLocalStreamPreview(screenStream.value, false)
          isScreenSharing.value = true
          if (screenOptions.captureScreenAudio) {
            message.info('请在共享屏幕弹窗中勾选「共享系统音频」或「共享标签页音频」')
          }
        } catch (screenErr) {
          console.error('屏幕共享失败:', screenErr)
          message.error(`屏幕共享失败：${getZegoErrorMessage(screenErr)}`)
        }
      }
    }
  } catch (error) {
    const errorMessage = getErrorMessage(error)
    console.error('屏幕共享操作失败:', errorMessage)
    message.error('屏幕共享操作失败，请重试')
  }
}

// 更新当前时间
const updateTime = () => {
  currentTime.value = formatCurrentTime()
}

const showLoginModal = () => {
  loginModalVisible.value = true
}

const checkLogin = (): boolean => {
  if (!roomStore.token) {
    message.warning('暂未获取到Token')
    return false
  }
  return true
}

const showBeautyModal = () => {
  beautyModalVisible.value = true
}

const handleBeautyModalClick = () => {
  if (!checkLogin()) {
    return
  }
  if (isStreaming.value) {
    message.warning('请结束直播后设置')
    return
  }
  showBeautyModal()
}

// 处理离开直播间
const handleLeaveRoom = () => {
  Modal.confirm({
    title: '确认离开',
    content: '是否确认退出直播间？退出后无法重新进入此直播间',
    okText: '确定',
    cancelText: '取消',
    async onOk() {
      await cleanupResources()
      router.push('/')
    },
  })
}

// 处理录制按钮点击
const handleRecordClick = async () => {
  if (!checkLogin()) {
    return
  }

  const roomId = roomStore.roomID
  if (!roomId) {
    message.warning('房间ID不存在')
    return
  }

  try {
    // 切换状态：如果当前是关闭(2)，则切换为开启(1)；如果当前是开启(1)，则切换为关闭(2)
    const newStatus: '1' | '2' =
      recordStatus.value === RECORD_STATUS.ON ? RECORD_STATUS.OFF : RECORD_STATUS.ON

    const { controlRecord } = await import('@/api/room')
    const response = (await controlRecord({
      room_id: String(roomId),
      status: newStatus,
      stream_id: currentStreamID,
    })) as unknown as RecordResponse

    if (response.code === 0) {
      recordStatus.value = newStatus
      message.success(newStatus === RECORD_STATUS.ON ? '已开启录制' : '已关闭录制')
    } else {
      message.error(response.msg || '操作失败')
    }
  } catch (error) {
    const errorMessage = getErrorMessage(error)
    console.error('录制操作失败:', errorMessage)
    message.error('操作失败，请重试')
  }
}

// 处理美颜特效变化
const handleBeautyEffectChange = async (
  enabled: boolean,
  config: {
    smoothIntensity: number
    whitenIntensity: number
    rosyIntensity: number
    sharpenIntensity: number
  }
) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  // 如果没有本地流，尝试获取当前推流的流
  if (!localStream && isStreaming.value) {
    return
  }

  try {
    const beautyConfig = {
      smoothIntensity: config.smoothIntensity,
      whitenIntensity: config.whitenIntensity,
      rosyIntensity: config.rosyIntensity,
      sharpenIntensity: config.sharpenIntensity,
    }

    await zg.setEffectsBeauty(localStream, enabled, beautyConfig)
  } catch {
    // 静默处理错误
  }
}

// 初始化房间状态监听
const handleLoginSuccess = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (zg) {
    // 房间状态监听
    zg.on('roomStateUpdate', (_roomId: string, state: string) => {
      if (state === 'DISCONNECTED') {
        roomStore.clearRoomInfo()
      }
    })

    // 推流状态监听
    zg.on(
      'publisherStateUpdate',
      (result: { state: string; streamID: string; errorCode: number }) => {
        if (result.state === 'PUBLISHING' && result.streamID === currentStreamID) {
          // 推流成功，设置 isStreaming 为 true
          isStreaming.value = true
          message.success('推流成功，直播已开始')
        } else if (result.state === 'NO_PUBLISH' && result.streamID === currentStreamID) {
          // 推流失败或停止
          if (isStreaming.value) {
            message.error('推流失败，请重试')
            // 清理资源
            if (localStream) {
              try {
                zg.destroyStream(localStream)
                localStream = null
                currentStreamID = ''
              } catch {
                // 静默处理错误
              }
            }
            isStreaming.value = false
            // 清空统计数据
            streamStats.value = {
              resolution: '',
              frameRate: 0,
              bitrate: '0',
            }
          }
        }
      }
    )

    // 推流质量更新监听
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    zg.on('publisherQualityUpdate', (streamID: string, quality: any) => {
      // 只处理当前推流的统计数据
      if (streamID === currentStreamID && quality) {
        // 从质量数据中提取分辨率、帧率和码率
        const vWidth = quality.vWidth || quality.width || 0
        const vHeight = quality.vHeight || quality.height || 0
        const vFps = quality.vFps || quality.vTransFPS || quality.frameRate || 0
        // 优先使用实际编码码率，如果没有则使用目标码率（需要从bps转换为kbps）
        const vBitrate = quality.VEncBitrate || quality.vBitrate || 0
        const vTargetRate = quality.vTargetRate || 0
        // 如果实际码率为0或很小，使用目标码率（单位是bps，需要转换为kbps）
        const bitrate = vBitrate > 0 ? Math.round(vBitrate) : Math.round(vTargetRate / 1000)

        // 更新统计数据
        if (vWidth > 0 && vHeight > 0) {
          streamStats.value = {
            resolution: `${vWidth}x${vHeight}`,
            frameRate: Math.round(vFps),
            bitrate: String(bitrate),
          }
        }
      }
    })
  }
}

const handleLogout = () => {
  // 清理屏幕共享
  if (isScreenSharing.value) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (zg) {
      if (
        isStreaming.value &&
        localStream &&
        currentStreamID &&
        streamCaptureMode.value === 'camera'
      ) {
        try {
          if (localStream.stopCaptureScreen) {
            localStream.stopCaptureScreen()
          }
          if (localStream.startCaptureCamera) {
            localStream.startCaptureCamera()
          }
          if (zg.updatePublishingStream) {
            zg.updatePublishingStream(currentStreamID, localStream)
          }
        } catch {
          // 静默处理错误
        }
      }
      destroyScreenPreviewStreams()
      isScreenSharing.value = false
      streamCaptureMode.value = 'camera'
    }
  }
}

const toggleStreaming = async () => {
  if (!checkLogin()) {
    return
  }

  // 防抖：如果距离上次点击开始直播不足3秒，则忽略本次点击
  const now = Date.now()
  if (!isStreaming.value && now - lastStreamingClickTime.value < STREAMING_DEBOUNCE_TIME) {
    message.warning('操作过于频繁，请稍后再试')
    return
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  if (isStreaming.value) {
    // 如果正在录制，先停止录制（需要在停止推流之前，因为停止录制需要streamID）
    if (recordStatus.value === RECORD_STATUS.ON) {
      try {
        const roomId = roomStore.roomID
        if (roomId && currentStreamID) {
          const { controlRecord } = await import('@/api/room')
          const response = (await controlRecord({
            room_id: String(roomId),
            status: RECORD_STATUS.OFF, // 关闭录制
            stream_id: currentStreamID,
          })) as unknown as RecordResponse

          if (response.code === 0) {
            recordStatus.value = RECORD_STATUS.OFF
            message.success('录制已自动停止')
          } else {
            console.error('自动停止录制失败:', response.msg)
          }
        }
      } catch (error) {
        const errorMessage = getErrorMessage(error)
        console.error('自动停止录制失败:', errorMessage)
      }
    }

    // 摄像头模式下才需要切回摄像头；纯屏幕模式直接销毁流
    if (
      isScreenSharing.value &&
      localStream &&
      currentStreamID &&
      streamCaptureMode.value === 'camera'
    ) {
      try {
        if (localStream.stopCaptureScreen) {
          await localStream.stopCaptureScreen()
        }
        if (localStream.startCaptureCamera) {
          await localStream.startCaptureCamera()
        }
        if (zg.updatePublishingStream) {
          await zg.updatePublishingStream(currentStreamID, localStream)
        }
      } catch {
        // 静默处理错误
      }
    }
    isScreenSharing.value = false
    streamCaptureMode.value = 'camera'
    destroyScreenPreviewStreams()

    // 停止主推流
    if (localStream) {
      try {
        if (currentStreamID) {
          zg.stopPublishingStream(currentStreamID)
        }
        try {
          await clearVirtualBackground()
        } catch (error: unknown) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const err = error as any
          if (err?.msg?.includes('advanced module')) {
            // 忽略
          }
        }
        destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
        localStream = null
        screenStreamAux.value = null
        currentStreamID = ''
      } catch {
        // 静默处理错误
      }
    }

    // 恢复预览区域占位符
    const videoElement = document.querySelector('.video-preview') as HTMLElement
    if (videoElement) {
      videoElement.innerHTML =
        '<div class="video-placeholder"><span>直播预览区域-点击左下角开始直播</span></div>'
    }

    // 发送结束直播消息
    try {
      const roomID = roomStore.roomID
      if (roomID && zg) {
        const messageJson = {
          event: 'stream_close',
          room_id: String(roomID),
        }
        const messageJsonString = JSON.stringify(messageJson)
        await zg.sendBroadcastMessage(roomID, messageJsonString)
      }
    } catch {
      // 静默处理错误
    }

    isStreaming.value = false
    streamStats.value = {
      resolution: '',
      frameRate: 0,
      bitrate: '0',
    }
  } else {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const currentVideoSettings = (window as any).currentVideoSettings || DEFAULT_VIDEO_SETTINGS
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { settings: screenVideoSettings, tips: screenVideoTips } = getScreenVideoSettings()
      showScreenVideoTips(screenVideoTips)
      const screenLiveOptions = getScreenLiveStreamOptions()

      let reuseScreenPreview = false

      if (isScreenSharing.value && screenStream.value) {
        destroyScreenPreviewStreams()
        const liveResult = await createScreenLiveStream(
          zg,
          screenVideoSettings,
          DEFAULT_SCREEN_SETTINGS,
          screenLiveOptions
        )
        localStream = liveResult.localStream
        screenStreamAux.value = liveResult.auxiliaryScreenStream ?? null
        streamCaptureMode.value = 'screen'
        currentResolution.value = screenVideoSettings.resolution || DEFAULT_SCREEN_SETTINGS.resolution
        reuseScreenPreview = false
      } else {
        const cameraAvailable = await hasCameraDevice(zg)

        if (!cameraAvailable) {
          message.info('未检测到摄像头，将以屏幕共享模式开播')
          const liveResult = await createScreenLiveStream(
            zg,
            screenVideoSettings,
            DEFAULT_SCREEN_SETTINGS,
            screenLiveOptions
          )
          localStream = liveResult.localStream
          screenStreamAux.value = liveResult.auxiliaryScreenStream ?? null
          streamCaptureMode.value = 'screen'
          isScreenSharing.value = true
          currentResolution.value = screenVideoSettings.resolution || DEFAULT_SCREEN_SETTINGS.resolution
        } else {
          const [width, height] = parseResolution(currentVideoSettings.resolution)
          const frameRate =
            Number(currentVideoSettings.frameRate) || Number(DEFAULT_VIDEO_SETTINGS.frameRate)
          const bitrate = currentVideoSettings.bitrate || DEFAULT_VIDEO_SETTINGS.bitrate
          const mirror = currentVideoSettings.mirror !== false

          try {
            localStream = await zg.createZegoStream({
              videoBitrate: bitrate,
              camera: {
                video: {
                  width: width,
                  height: height,
                  frameRate: frameRate,
                  quality: 4,
                },
                audio: {
                  AEC: true,
                  ANS: true,
                  AGC: true,
                },
              },
            })
            streamCaptureMode.value = 'camera'
            currentResolution.value =
              currentVideoSettings.resolution || DEFAULT_VIDEO_SETTINGS.resolution

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ;(window as any).currentVideoSettings = {
              resolution: currentVideoSettings.resolution,
              frameRate: String(frameRate),
              bitrate: bitrate,
              mirror: mirror,
            }
            renderLocalStreamPreview(localStream, mirror)
          } catch {
            message.info('摄像头不可用，将以屏幕共享模式开播')
            const liveResult = await createScreenLiveStream(
              zg,
              screenVideoSettings,
              DEFAULT_SCREEN_SETTINGS,
              screenLiveOptions
            )
            localStream = liveResult.localStream
            screenStreamAux.value = liveResult.auxiliaryScreenStream ?? null
            streamCaptureMode.value = 'screen'
            isScreenSharing.value = true
            currentResolution.value = screenVideoSettings.resolution || DEFAULT_SCREEN_SETTINGS.resolution
          }
        }
      }

      if (!localStream) {
        message.error('未能创建直播流，请重试屏幕共享')
        return
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).localStream = localStream

      if (!reuseScreenPreview && streamCaptureMode.value === 'screen') {
        renderLocalStreamPreview(localStream, false)
      }

      if (
        streamCaptureMode.value === 'screen' &&
        screenLiveOptions.captureScreenAudio
      ) {
        message.info('请在共享屏幕弹窗中勾选「共享系统音频」或「共享标签页音频」')
      }

      // 虚拟背景仅适用于摄像头模式
      if (
        streamCaptureMode.value === 'camera' &&
        selectedMaterial.value?.type === 'image' &&
        'url' in selectedMaterial.value &&
        selectedMaterial.value.url
      ) {
        await applyVirtualBackground(selectedMaterial.value)
      }

      // 更新防抖时间戳
      lastStreamingClickTime.value = now

      // 开始直播后调用 /live/api/stream 接口并发送广播消息
      try {
        const { getStream } = await import('@/api/room')
        // 使用 roomStore 中的 roomID（即 room.roomId），这是直播列表返回的 RoomID
        const roomIdForAPI = roomStore.roomID
        if (roomIdForAPI) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const streamResponse = (await getStream(roomIdForAPI)) as any
          if (streamResponse.code === 0 && streamResponse.data) {
            const {
              message: broadcastMessage,
              sessionID = '',
              streamID,
              // url,
            } = streamResponse.data || {}

            // 使用 sendBroadcastMessage 发送房间广播消息
            if (broadcastMessage && streamID) {
              try {
                await zg.sendBroadcastMessage(roomIdForAPI, broadcastMessage)
                // 保存实际的推流 streamID
                currentStreamID = streamID
                zg.startPublishingStream(currentStreamID, localStream, {
                  videoCodec: 'H264',
                  extraInfo: String(sessionID),
                  publishVideo: true,
                  publishAudio: true,
                })
                // zg.addPublishCdnUrl(currentStreamID, url)
                // 注意：isStreaming.value 将在推流成功回调中设置为 true
              } catch {
                // 静默处理错误
                message.error(streamResponse.msg || '推流失败')
                // 推流失败，清理资源
                if (localStream) {
                  try {
                    zg.destroyStream(localStream)
                    localStream = null
                    currentStreamID = ''
                  } catch {
                    // 静默处理错误
                  }
                }
              }
            }
          }
        }
      } catch {
        // 静默处理错误，不阻塞直播流程
        // 如果接口调用失败，使用备用 streamID 并尝试推流
        try {
          currentStreamID = roomStore.roomID || 'stream_' + Date.now()
          if (localStream) {
            zg.startPublishingStream(currentStreamID, localStream, {
              videoCodec: 'H264',
              publishVideo: true,
              publishAudio: true,
            })
            // 注意：isStreaming.value 将在推流成功回调中设置为 true
          }
        } catch (error) {
          const errorMessage = getErrorMessage(error)
          console.error('备用推流失败:', errorMessage)
          // 推流失败，清理资源
          if (localStream) {
            try {
              zg.destroyStream(localStream)
              localStream = null
              currentStreamID = ''
            } catch {
              // 静默处理错误
            }
          }
        }
      }
    } catch (error) {
      console.error('开始直播失败:', error)
      message.error(`开始直播失败：${getZegoErrorMessage(error)}`)
      destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
      localStream = null
      screenStream.value = null
      screenStreamAux.value = null
      isScreenSharing.value = false
      streamCaptureMode.value = 'camera'
    }
  }
}

let timeInterval: number | null = null

// 退出登录
const handleUserLogout = () => {
  userInfoStore.clearUserInfo()
  message.success('已退出登录')
  router.push('/login')
}

// 清理资源的通用函数
const cleanupResources = async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  const roomID = roomStore.roomID

  if (zg && roomID) {
    try {
      // 停止推流
      if (localStream) {
        if (currentStreamID) {
          zg.stopPublishingStream(currentStreamID)
        }
        // 清除虚拟背景（如果存在）
        try {
          await clearVirtualBackground()
        } catch {
          // 静默处理错误
        }
        destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
        localStream = null
        screenStreamAux.value = null
        currentStreamID = ''
      }

      if (
        isScreenSharing.value &&
        localStream &&
        currentStreamID &&
        streamCaptureMode.value === 'camera'
      ) {
        try {
          if (localStream.stopCaptureScreen) {
            await localStream.stopCaptureScreen()
          }
          if (localStream.startCaptureCamera) {
            await localStream.startCaptureCamera()
          }
          if (zg.updatePublishingStream) {
            await zg.updatePublishingStream(currentStreamID, localStream)
          }
        } catch {
          // 静默处理错误
        }
      }
      destroyScreenPreviewStreams()
      isScreenSharing.value = false
      streamCaptureMode.value = 'camera'

      // 发送离开房间的广播消息
      try {
        const messageJson = {
          event: 'leave_room',
          room_id: String(roomID),
        }
        const messageJsonString = JSON.stringify(messageJson)
        await zg.sendBroadcastMessage(roomID, messageJsonString)
      } catch {
        // 静默处理错误
      }

      // 调用关闭房间接口
      try {
        const { closeRoom } = await import('@/api/room')
        await closeRoom({ room_id: roomID })
      } catch {
        // 静默处理错误
      }

      // 退出直播间
      try {
        await zg.logoutRoom(roomID)
      } catch {
        // 1002002 表示未登录，这是正常的，可以忽略
      }
    } catch {
      // 静默处理错误
    }
  }

  // 清理 roomStore 数据
  roomStore.clearRoomInfo()
}

// 清理推流资源的同步函数（用于页面关闭时）
const cleanupStreamingSync = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  try {
    // 停止主推流
    if (localStream && currentStreamID) {
      zg.stopPublishingStream(currentStreamID)
      destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
      localStream = null
      screenStreamAux.value = null
    }
    if (
      isScreenSharing.value &&
      localStream &&
      currentStreamID &&
      streamCaptureMode.value === 'camera'
    ) {
      try {
        if (localStream.stopCaptureScreen) {
          localStream.stopCaptureScreen()
        }
        if (localStream.startCaptureCamera) {
          localStream.startCaptureCamera()
        }
      } catch {
        // 静默处理错误
      }
    }
    destroyScreenPreviewStreams()
    isScreenSharing.value = false
    streamCaptureMode.value = 'camera'
    // 退出直播间
    const roomID = roomStore.roomID
    if (roomID) {
      zg.logoutRoom(roomID).catch(() => {
        // 忽略错误
      })
    }
  } catch {
    // 静默处理错误
  }
}

// 浏览器刷新/关闭时的处理
const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  // 如果正在推流，立即停止推流并清理资源
  if (isStreaming.value || localStream) {
    cleanupStreamingSync()
  }

  // 如果已经登录直播间，显示确认提示
  if (roomStore.isLoggedIn) {
    // 现代浏览器要求设置 returnValue 来显示确认对话框
    event.preventDefault()
    event.returnValue = '是否确认退出直播间？退出后无法重新进入此直播间'
    return event.returnValue
  }
}

// 页面卸载时的处理（作为备用保障）
const handleUnload = () => {
  // 如果正在推流，立即停止推流并清理资源
  if (isStreaming.value || localStream) {
    cleanupStreamingSync()
  }
}

// 路由离开守卫：显示确认弹窗
onBeforeRouteLeave((_to, _from, next) => {
  // 如果已经登录直播间，显示确认弹窗
  if (roomStore.isLoggedIn) {
    Modal.confirm({
      title: '确认离开',
      content: '是否确认退出直播间？退出后无法重新进入此直播间',
      okText: '确定',
      cancelText: '取消',
      async onOk() {
        await cleanupResources()
        next()
      },
      onCancel() {
        next(false) // 取消导航
      },
    })
  } else {
    next() // 如果没有登录，直接允许离开
  }
})

onMounted(async () => {
  // 恢复用户信息
  userInfoStore.restoreUserInfo()

  // 初始化分辨率显示
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentVideoSettings = (window as any).currentVideoSettings
  if (currentVideoSettings?.resolution) {
    currentResolution.value = currentVideoSettings.resolution
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!(window as any).currentScreenVideoSettings) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).currentScreenVideoSettings = {
      ...(currentVideoSettings || DEFAULT_SCREEN_SETTINGS),
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const savedScreenAudioMode = (window as any).screenAudioMode as ScreenAudioMode | undefined
  if (
    savedScreenAudioMode === SCREEN_AUDIO_MODE.HOST_ONLY ||
    savedScreenAudioMode === SCREEN_AUDIO_MODE.HOST_AND_SYSTEM
  ) {
    screenAudioMode.value = savedScreenAudioMode
  }

  // 从 store 中获取 roomId、userID 和 token
  const roomId = roomStore.roomID
  const userID = roomStore.userID
  const token = roomStore.token
  const userName = roomStore.userName
  if (roomId && userID && token) {
    isInitializing.value = true

    try {
      // 等待 ZEGO 引擎初始化（最多重试 10 次，每次等待 500ms）
      let retryCount = 0
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let zg = (window as any).zg

      while (!zg && retryCount < ZEGO_RETRY_CONFIG.maxRetries) {
        await new Promise(resolve => setTimeout(resolve, ZEGO_RETRY_CONFIG.retryDelay))
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        zg = (window as any).zg
        retryCount++
      }

      // 自动登录直播间
      await autoLoginRoom(roomId, userID, token, userName)
    } catch {
      message.error('初始化失败，请重试')
    } finally {
      isInitializing.value = false
    }
  } else {
    // 如果没有 store 数据，可能是直接访问的，跳转到列表页
    message.warning('请从列表页进入直播间')
    router.push('/')
  }

  updateTime()
  timeInterval = window.setInterval(updateTime, TIME_UPDATE_INTERVAL) // 每分钟更新一次

  // 添加浏览器刷新/关闭时的事件监听
  window.addEventListener('beforeunload', handleBeforeUnload)
  window.addEventListener('unload', handleUnload)

  // 创建一个全局函数，供SettingsModal调用以更新分辨率显示
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).updateResolutionDisplay = (resolution: string) => {
    if (resolution) {
      currentResolution.value = resolution
    }
  }

  // 定期检查分辨率设置变化（用于响应设置弹窗中的修改）
  const resolutionCheckInterval = window.setInterval(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const settings = (window as any).currentVideoSettings
    if (settings?.resolution && settings.resolution !== currentResolution.value) {
      currentResolution.value = settings.resolution
    }
  }, RESOLUTION_CHECK_INTERVAL) // 每200ms检查一次，更及时

  // 保存定时器ID以便清理
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).resolutionCheckInterval = resolutionCheckInterval
})

// 自动登录直播间
const autoLoginRoom = async (roomID: string, userID: string, token: string, userName: string) => {
  // 如果传入的 roomID 为空，尝试从 roomStore 获取
  const actualRoomID = roomID || roomStore.roomID
  const actualUserID = userID || roomStore.userID
  const actualToken = token || roomStore.token

  if (!actualRoomID || !actualUserID || !actualToken) {
    message.error('缺少必要参数，无法登录直播间')
    return
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    message.error('ZEGO 引擎未初始化，请刷新页面重试')
    return
  }

  try {
    // 先尝试退出可能存在的旧连接
    try {
      await zg.logoutRoom(actualRoomID)
    } catch {
      // 1002002 表示未登录，这是正常的，可以忽略
    }

    // 等待一小段时间，确保旧连接完全断开
    await new Promise(resolve => setTimeout(resolve, 500))

    // 登录直播间
    const result = await zg.loginRoom(
      actualRoomID,
      actualToken,
      {
        userID: actualUserID,
        userName: userName,
      },
      {
        userUpdate: true,
      }
    )

    if (result) {
      // 初始化房间状态监听
      handleLoginSuccess()
      message.success('已进入直播间')
    } else {
      message.error('自动登录失败')
    }
  } catch {
    message.error('自动登录失败，请重试')
  }
}

onUnmounted(() => {
  // 移除浏览器刷新/关闭时的事件监听器
  window.removeEventListener('beforeunload', handleBeforeUnload)
  window.removeEventListener('unload', handleUnload)

  if (timeInterval) {
    clearInterval(timeInterval)
  }

  // 清除分辨率检查定时器
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolutionCheckInterval = (window as any).resolutionCheckInterval
  if (resolutionCheckInterval) {
    clearInterval(resolutionCheckInterval)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).resolutionCheckInterval
  }

  // 清理全局更新函数
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((window as any).updateResolutionDisplay) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).updateResolutionDisplay
  }

  // 清理 ZEGO 相关资源
  zegoStore.destroy()

  // 清理本地流
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (zg && localStream) {
    try {
      if (currentStreamID) {
        zg.stopPublishingStream(currentStreamID)
      }
      destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
      localStream = null
      screenStreamAux.value = null
      currentStreamID = ''
    } catch {
      // 静默处理错误
    }
  }

  destroyScreenPreviewStreams()
  isScreenSharing.value = false
  streamCaptureMode.value = 'camera'

  // 退出直播间
  if (zg && roomStore.roomID) {
    try {
      zg.logoutRoom(roomStore.roomID)
    } catch {
      // 静默处理错误
    }
  }
})
</script>

<style scoped lang="css">
/* 样式已移至 index.css */
</style>

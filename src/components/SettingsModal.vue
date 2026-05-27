<template>
  <a-modal
    v-model:open="visible"
    title="设置"
    :footer="null"
    class="settings-modal"
    :width="600"
    @cancel="handleCancel"
  >
    <div class="settings-modal-content">
      <a-layout class="settings-layout">
        <!-- 左侧导航 -->
        <a-layout-sider width="120" class="settings-sider">
          <a-menu
            v-model:selected-keys="selectedKeys"
            mode="vertical"
            class="settings-menu"
            @click="handleMenuClick"
          >
            <a-menu-item key="video">
              <template #icon>
                <PlayCircleOutlined />
              </template>
              视频
            </a-menu-item>
            <a-menu-item key="audio">
              <template #icon>
                <CustomerServiceOutlined />
              </template>
              音频
            </a-menu-item>
          </a-menu>
        </a-layout-sider>

        <!-- 右侧内容 -->
        <a-layout-content class="settings-content">
          <!-- 视频设置 -->
          <div v-if="activeTab === 'video'" class="settings-panel">
            <h3 class="settings-panel-title">视频设置</h3>
            <div class="settings-form">
              <div class="settings-form-item">
                <label class="settings-label">采集分辨率</label>
                <a-select
                  v-model:value="videoSettings.resolution"
                  class="settings-select"
                  style="width: 100%"
                  @change="handleVideoSettingChange('resolution', $event)"
                >
                  <a-select-option value="480x640">480x640</a-select-option>
                  <a-select-option value="720x1280">720x1280</a-select-option>
                  <a-select-option value="1080x1920">1080x1920</a-select-option>
                  <a-select-option value="1280x720">1280x720</a-select-option>
                  <a-select-option value="1920x1080">1920x1080</a-select-option>
                </a-select>
              </div>
              <div class="settings-form-item">
                <label class="settings-label">视频帧率</label>
                <a-select
                  v-model:value="videoSettings.frameRate"
                  class="settings-select"
                  style="width: 100%"
                  @change="handleVideoSettingChange('frameRate', $event)"
                >
                  <a-select-option value="15">15 fps</a-select-option>
                  <a-select-option value="20">20 fps</a-select-option>
                  <a-select-option value="24">24 fps</a-select-option>
                  <a-select-option value="30">30 fps</a-select-option>
                  <a-select-option value="60">60 fps</a-select-option>
                </a-select>
              </div>
              <div class="settings-form-item">
                <label class="settings-label">视频码率 (kbps)</label>
                <a-select
                  v-model:value="videoSettings.bitrate"
                  class="settings-select"
                  style="width: 100%"
                  @change="handleVideoSettingChange('bitrate', $event)"
                >
                  <a-select-option :value="1000">1000</a-select-option>
                  <a-select-option :value="1500">1500</a-select-option>
                  <a-select-option :value="2000">2000</a-select-option>
                  <a-select-option :value="3000">3000</a-select-option>
                  <a-select-option :value="4000">4000</a-select-option>
                  <a-select-option :value="5000">5000</a-select-option>
                  <a-select-option :value="6000">6000</a-select-option>
                </a-select>
              </div>
              <p class="settings-hint">
                屏幕共享建议：1080p 使用 30fps + 3000~4000kbps；60fps 需 5000kbps
                以上，否则易卡顿。开播时将自动优化参数。
              </p>
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">镜像模式</label>
                  <a-switch
                    v-model:checked="videoSettings.mirror"
                    @change="handleVideoSettingChange('mirror', $event)"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 音频设置 -->
          <div v-if="activeTab === 'audio'" class="settings-panel">
            <h3 class="settings-panel-title">音频设置</h3>
            <div class="settings-form">
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">回音消除 (AEC)</label>
                  <a-switch
                    v-model:checked="audioSettings.echoCancellation"
                    @change="handleAudioSettingChange('echoCancellation', $event)"
                  />
                </div>
              </div>
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">噪音抑制 (ANS)</label>
                  <a-switch
                    v-model:checked="audioSettings.noiseSuppression"
                    @change="handleAudioSettingChange('noiseSuppression', $event)"
                  />
                </div>
              </div>
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">自动增益控制 (AGC)</label>
                  <a-switch
                    v-model:checked="audioSettings.autoGainControl"
                    @change="handleAudioSettingChange('autoGainControl', $event)"
                  />
                </div>
              </div>
            </div>
          </div>
        </a-layout-content>
      </a-layout>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { PlayCircleOutlined, CustomerServiceOutlined } from '@ant-design/icons-vue'

interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.open)
const activeTab = ref<'video' | 'audio'>('video')
const selectedKeys = ref<string[]>(['video'])

const videoSettings = ref({
  resolution: '480x640', // 采集分辨率
  frameRate: '15', // 视频帧率
  bitrate: 1000, // 视频码率 (kbps)
  mirror: false, // 镜像模式
})

const audioSettings = ref({
  echoCancellation: true, // AEC - 回音消除
  noiseSuppression: true, // ANS - 噪音抑制
  autoGainControl: true, // AGC - 自动增益控制
})

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (newVal) {
      activeTab.value = 'video'
      selectedKeys.value = ['video']
      // 从 window 对象读取当前视频和音频设置状态（如果有）
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const localStream = (window as any).localStream
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let currentVideoSettings = (window as any).currentVideoSettings

      // 如果不存在设置，初始化默认设置
      if (!currentVideoSettings) {
        currentVideoSettings = {
          resolution: '480x640',
          frameRate: '15',
          bitrate: 1000,
          mirror: false,
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentVideoSettings = currentVideoSettings
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentScreenVideoSettings = { ...currentVideoSettings }

        // 立即更新LiveStream的显示
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updateResolutionDisplay = (window as any).updateResolutionDisplay
        if (updateResolutionDisplay && typeof updateResolutionDisplay === 'function') {
          updateResolutionDisplay(currentVideoSettings.resolution)
        }
      }

      // 同步当前视频设置
      videoSettings.value = {
        resolution: currentVideoSettings.resolution || '480x640',
        frameRate: String(currentVideoSettings.frameRate || 15),
        bitrate: currentVideoSettings.bitrate || 1000,
        mirror: currentVideoSettings.mirror !== false, // 默认 true
      }
      if (localStream) {
        // 如果流对象有方法可以读取当前状态，则同步
        // 否则使用默认值（与创建流时的配置一致）
        audioSettings.value = {
          echoCancellation: true, // 默认开启 AEC
          noiseSuppression: true, // 默认开启 ANS
          autoGainControl: true, // 默认开启 AGC
        }
      }
    }
  }
)

watch(visible, newVal => {
  emit('update:open', newVal)
})

const handleMenuClick = (e: { key: string }) => {
  activeTab.value = e.key as 'video' | 'audio'
}

const handleCancel = () => {
  visible.value = false
}

// 处理视频设置变化
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleVideoSettingChange = (setting: string, value: any) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    console.warn('ZEGO 引擎未初始化')
    return
  }

  try {
    // 获取当前流
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const localStream = (window as any).localStream
    if (!localStream) {
      console.warn('未找到本地流，视频设置将在下次创建流时生效')
      // 即使没有流，也保存设置到 window，供下次创建流时使用
        const nextSettings = {
          ...videoSettings.value,
          [setting]: value,
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentVideoSettings = nextSettings
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentScreenVideoSettings = { ...nextSettings }
      return
    }

    // 根据设置类型应用视频配置
    switch (setting) {
      case 'mirror': {
        // 镜像模式：需要重新设置 playVideo 的 mirror 选项
        const videoContainer = document.getElementById('localVideo')
        if (videoContainer && localStream.playVideo) {
          // 获取当前的 objectFit 设置
          const currentObjectFit = 'cover' // 默认值
          localStream.playVideo(videoContainer, {
            mirror: value,
            objectFit: currentObjectFit,
          })
        }
        // 保存设置到 window
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentVideoSettings = {
          ...videoSettings.value,
          mirror: value,
        }
        break
      }
      case 'resolution':
      case 'frameRate':
      case 'bitrate': {
        // 分辨率、帧率、码率需要重新创建流才能生效
        // 这里只保存设置，实际应用需要在 LiveStream 组件中重新创建流
        // 确保码率是数字类型
        const processedValue = setting === 'bitrate' ? Number(value) : value
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updatedSettings = {
          ...videoSettings.value,
          [setting]: processedValue,
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentVideoSettings = updatedSettings
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).currentScreenVideoSettings = { ...updatedSettings }

        // 如果是分辨率变化，立即更新LiveStream的显示
        if (setting === 'resolution' && value) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const updateResolutionDisplay = (window as any).updateResolutionDisplay
          if (updateResolutionDisplay && typeof updateResolutionDisplay === 'function') {
            updateResolutionDisplay(value)
          }
        }

        console.warn('视频配置已更新，需要重新开始直播才能生效')
        break
      }
    }
  } catch (error) {
    console.error(`设置视频${setting}失败:`, error)
  }
}

// 处理音频设置变化
const handleAudioSettingChange = (setting: string, checked: boolean) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    console.warn('ZEGO 引擎未初始化')
    return
  }

  try {
    // 获取当前流（从 window 对象获取，LiveStream 组件会设置）
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const localStream = (window as any).localStream
    if (!localStream) {
      console.warn('未找到本地流，无法应用音频设置')
      return
    }

    // 根据设置类型应用音频处理
    // 注意：ZEGO SDK 的音频3A处理通常在创建流时配置
    // 如果需要在运行时修改，可能需要重新创建流
    // 这里尝试使用流对象的方法（如果存在）
    switch (setting) {
      case 'echoCancellation':
        // AEC - 回音消除
        if (localStream.enableAEC) {
          localStream.enableAEC(checked)
        } else if (zg.enableAEC) {
          // 如果流对象没有方法，尝试使用引擎的方法
          zg.enableAEC(checked, localStream)
        } else {
          console.warn('AEC API 不可用，需要在创建流时配置')
        }
        break
      case 'noiseSuppression':
        // ANS - 噪音抑制
        if (localStream.enableANS) {
          localStream.enableANS(checked)
        } else if (zg.enableANS) {
          zg.enableANS(checked, localStream)
        } else {
          console.warn('ANS API 不可用，需要在创建流时配置')
        }
        break
      case 'autoGainControl':
        // AGC - 自动增益控制
        if (localStream.enableAGC) {
          localStream.enableAGC(checked)
        } else if (zg.enableAGC) {
          zg.enableAGC(checked, localStream)
        } else {
          console.warn('AGC API 不可用，需要在创建流时配置')
        }
        break
    }
  } catch (error) {
    console.error(`设置音频${setting}失败:`, error)
  }
}
</script>

<style scoped lang="css">
.settings-modal-content {
  color: #000;
}

.settings-layout {
  min-height: 400px;
}

.settings-sider {
  background: #fff !important;
  border-right: 1px solid #f0f0f0;
}

.settings-sider :deep(.ant-layout-sider-children) {
  background: #fff !important;
}

.settings-menu {
  border: none;
  background: #fff !important;
}

.settings-menu :deep(.ant-menu) {
  background: #fff !important;
}

.settings-menu :deep(.ant-menu-root) {
  background: #fff !important;
}

.settings-menu :deep(.ant-menu-item) {
  color: #000;
  margin: 4px 0;
}

.settings-menu :deep(.ant-menu-item-selected) {
  background: #e6f7ff;
  color: #1890ff;
}

.settings-menu :deep(.ant-menu-item:hover) {
  background: #f5f5f5;
}

.settings-content {
  background: #fff;
  padding: 24px;
}

.settings-panel {
  color: #000;
}

.settings-panel-title {
  color: #000;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 24px;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.settings-form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings-label {
  color: #000;
  font-size: 14px;
}

.settings-hint {
  margin: 0;
  color: #8c8c8c;
  font-size: 12px;
  line-height: 1.5;
}

.settings-select {
  color: #000;
}

.settings-switch-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

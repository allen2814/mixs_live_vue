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
            v-model:selectedKeys="selectedKeys"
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
                <label class="settings-label">推流分辨率</label>
                <a-select
                  v-model:value="videoSettings.resolution"
                  class="settings-select"
                  style="width: 100%"
                >
                  <a-select-option value="720x1280">720x1280</a-select-option>
                  <a-select-option value="1080x1920">1080x1920</a-select-option>
                  <a-select-option value="480x640">480x640</a-select-option>
                </a-select>
              </div>
              <div class="settings-form-item">
                <label class="settings-label">推流帧率</label>
                <a-select
                  v-model:value="videoSettings.frameRate"
                  class="settings-select"
                  style="width: 100%"
                >
                  <a-select-option value="15">15</a-select-option>
                  <a-select-option value="30">30</a-select-option>
                  <a-select-option value="60">60</a-select-option>
                </a-select>
              </div>
            </div>
          </div>

          <!-- 音频设置 -->
          <div v-if="activeTab === 'audio'" class="settings-panel">
            <h3 class="settings-panel-title">音频设置</h3>
            <div class="settings-form">
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">回音消除</label>
                  <a-switch v-model:checked="audioSettings.echoCancellation" />
                </div>
              </div>
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">音量增益</label>
                  <a-switch v-model:checked="audioSettings.volumeGain" />
                </div>
              </div>
              <div class="settings-form-item">
                <div class="settings-switch-item">
                  <label class="settings-label">噪音抑制</label>
                  <a-switch v-model:checked="audioSettings.noiseSuppression" />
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
  resolution: '720x1280',
  frameRate: '15',
})

const audioSettings = ref({
  echoCancellation: true,
  volumeGain: true,
  noiseSuppression: true,
})

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (newVal) {
      activeTab.value = 'video'
      selectedKeys.value = ['video']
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

.settings-select {
  color: #000;
}

.settings-switch-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

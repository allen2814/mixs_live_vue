<template>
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
            :disabled="
              (item.key === 'settings' && isStreaming) || ['text', 'media'].includes(item.key)
            "
            @click="handleMaterialClick(item.key)"
          >
            <div class="material-btn-content">
              <component :is="item.icon" class="material-icon" />
              <span class="material-label">{{ getMaterialButtonLabel(item) }}</span>
            </div>
          </a-button>
        </a-col>
      </a-row>
    </div>

    <!-- 素材列表 -->
    <div class="material-list-section">
      <a-menu
        v-model:selected-keys="selectedMaterialKeys"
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
              @click="handleMaterialSelect(material)"
            >
              <template #icon>
                <EyeOutlined
                  class="material-preview-icon"
                  @click.stop="handlePreviewMaterial(material)"
                />
              </template>
              <span class="material-item-label">{{ material.name }}</span>
              <template #extra>
                <a-button
                  type="text"
                  size="small"
                  class="material-delete-btn"
                  @click.stop="handleDeleteMaterial(material.id)"
                >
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

    <!-- 媒体文件弹窗 -->
    <MediaFileModal v-model:open="mediaFileModalVisible" @confirm="handleMediaFileConfirm" />

    <!-- 摄像设备弹窗 -->
    <CameraModal v-model:open="cameraModalVisible" @confirm="handleCameraConfirm" />

    <!-- 文字素材弹窗 -->
    <TextMaterialModal
      v-model:open="textMaterialModalVisible"
      @confirm="handleTextMaterialConfirm"
    />

    <!-- 设置弹窗 -->
    <SettingsModal v-model:open="settingsModalVisible" />
  </a-layout-sider>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  // CameraOutlined,
  DesktopOutlined,
  PlayCircleOutlined,
  PictureOutlined,
  FontSizeOutlined,
  SettingOutlined,
  EyeOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue'
import { useRoomStore } from '@/stores/room'
import MediaFileModal from './MediaFileModal.vue'
import CameraModal from './CameraModal.vue'
import TextMaterialModal from './TextMaterialModal.vue'
import SettingsModal from './SettingsModal.vue'

export interface Material {
  id: string
  name: string
  type: string
  url?: string
  file?: File
}

interface Props {
  isStreaming?: boolean
  isScreenSharing?: boolean
}

interface Emits {
  (e: 'material-added', material: Material): void
  (e: 'material-deleted', id: string): void
  (e: 'screen-share-start'): void
  (e: 'material-preview', material: Material): void
  (e: 'material-selected', material: Material): void
}

const props = withDefaults(defineProps<Props>(), {
  isStreaming: false,
  isScreenSharing: false,
})
const emit = defineEmits<Emits>()

const roomStore = useRoomStore()

const checkLogin = (): boolean => {
  if (!roomStore.token) {
    message.warning('暂未获取到Token')
    return false
  }
  return true
}

type MaterialButton = {
  key: string
  label: string
  icon: typeof DesktopOutlined
  switchLabel?: string
}

const getMaterialButtonLabel = (item: MaterialButton) => {
  if (item.key === 'screen' && props.isScreenSharing && item.switchLabel) {
    return item.switchLabel
  }
  return item.label
}

const materialButtons: MaterialButton[] = [
  // { key: 'camera', label: '摄像设备', icon: CameraOutlined },
  {
    key: 'screen',
    label: '屏幕共享',
    icon: DesktopOutlined,
    switchLabel: '切换画面',
  },
  { key: 'media', label: '媒体文件', icon: PlayCircleOutlined },
  { key: 'image', label: '图片素材', icon: PictureOutlined },
  { key: 'text', label: '文字素材', icon: FontSizeOutlined },
  { key: 'settings', label: '设置', icon: SettingOutlined },
]

const selectedMaterialKeys = ref<string[]>([])
const materialList = ref<Material[]>([])

// 弹窗状态
const mediaFileModalVisible = ref(false)
const cameraModalVisible = ref(false)
const textMaterialModalVisible = ref(false)
const settingsModalVisible = ref(false)

const handleMaterialClick = (key: string) => {
  if (!checkLogin()) {
    return
  }

  if (key === 'settings' && props.isStreaming) {
    message.warning('请结束直播后设置')
    return
  }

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
      settingsModalVisible.value = true
      break
    case 'screen':
      handleScreenShare()
      break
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
      const url = URL.createObjectURL(file)
      const newMaterial: Material = {
        id: Date.now().toString(),
        name: file.name,
        type: 'image',
        url: url,
        file: file,
      }
      materialList.value.push(newMaterial)
      emit('material-added', newMaterial)
    }
  }
  input.click()
}

const handleScreenShare = () => {
  emit('screen-share-start')
}

const handleMediaFileConfirm = (data: {
  source: 'local' | 'network'
  path: string
  file?: File
  url?: string
}) => {
  // 判断是视频还是音频
  let materialType = 'media'
  if (data.path.match(/\.(mp4|avi|mov|webm|flv)$/i)) {
    materialType = 'video'
  } else if (data.path.match(/\.(mp3|wav|aac|ogg)$/i)) {
    materialType = 'audio'
  }

  const newMaterial: Material = {
    id: Date.now().toString(),
    name: data.path.split(/[/\\]/).pop() || data.path,
    type: materialType,
    url: data.url || data.path,
    file: data.file,
  }
  materialList.value.push(newMaterial)
  emit('material-added', newMaterial)
}

const handleCameraConfirm = (cameraId: string) => {
  // 从 ZEGO SDK 获取设备信息以显示名称
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  let cameraName = '摄像设备'

  if (zg) {
    zg.enumDevices()
      .then((deviceInfo: any) => {
        if (deviceInfo && deviceInfo.cameras) {
          const camera = deviceInfo.cameras.find((c: any) => c.deviceID === cameraId)
          if (camera) {
            cameraName = camera.deviceName || `摄像头 ${cameraId}`
          }
        }
      })
      .catch(() => {
        // 如果获取失败，使用默认名称
      })
  }

  const newMaterial: Material = {
    id: Date.now().toString(),
    name: cameraName,
    type: 'camera',
  }
  materialList.value.push(newMaterial)
  emit('material-added', newMaterial)
}

const handleTextMaterialConfirm = (data: {
  length: number
  fontSize: number
  textColor: string
  bgColor: string
  bgOpacity: number
  content: string
}) => {
  const newMaterial: Material = {
    id: Date.now().toString(),
    name: data.content,
    type: 'text',
  }
  materialList.value.push(newMaterial)
  emit('material-added', newMaterial)
}

const handleDeleteMaterial = (id: string) => {
  const index = materialList.value.findIndex(m => m.id === id)
  if (index > -1) {
    const material = materialList.value[index]
    // 清理 URL
    if (material && material.url && material.file) {
      URL.revokeObjectURL(material.url)
    }
    materialList.value.splice(index, 1)
    emit('material-deleted', id)
  }
}

const handlePreviewMaterial = (material: Material) => {
  emit('material-preview', material)
}

const handleMaterialSelect = (material: Material) => {
  selectedMaterialKeys.value = [material.id]
  emit('material-selected', material)
}
</script>

<style scoped lang="css">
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

/* 素材列表区域 */
.material-list-section {
  margin-top: 16px;
  border-top: 1px solid #2a2f3e;
  padding-top: 16px;
  flex: 1;
  overflow-y: auto;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.material-list-section::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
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

.material-menu-item :deep(.ant-menu-item-icon) {
  display: flex;
  align-items: center;
  justify-content: center;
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

.material-preview-icon {
  color: #8c8c8c;
  font-size: 14px;
  cursor: pointer;
  transition: color 0.2s;
  display: inline-block;
}

.material-preview-icon:hover {
  color: #1890ff;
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

/* 空状态 */
.material-empty {
  padding: 40px 16px;
  text-align: center;
}

.material-empty-state :deep(.ant-empty-description) {
  color: #8c8c8c;
}
</style>

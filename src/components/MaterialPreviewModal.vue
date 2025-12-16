<template>
  <a-modal
    v-model:open="visible"
    title="素材预览"
    :footer="null"
    class="material-modal"
    :width="600"
    @cancel="handleCancel"
  >
    <div class="modal-content">
      <div v-if="material" class="preview-container">
        <!-- 图片预览 -->
        <div v-if="material.type === 'image'" class="preview-image">
          <a-image
            v-if="material.url"
            :src="material.url"
            :preview="false"
            :alt="material.name"
            style="max-width: 100%; max-height: 500px"
          />
          <a-empty v-else description="图片加载失败" />
        </div>

        <!-- 视频预览 -->
        <div
          v-else-if="material.type === 'video' || material.type === 'media'"
          class="preview-video"
        >
          <video
            v-if="material.url"
            :src="material.url"
            controls
            style="width: 100%; max-height: 500px"
          ></video>
          <a-empty v-else description="视频加载失败" />
        </div>

        <!-- 音频预览 -->
        <div v-else-if="material.type === 'audio'" class="preview-audio">
          <audio v-if="material.url" :src="material.url" controls style="width: 100%"></audio>
          <a-empty v-else description="音频加载失败" />
        </div>

        <!-- 其他类型 -->
        <div v-else class="preview-other">
          <a-empty :description="`暂不支持预览 ${material.type} 类型的素材`" />
        </div>

        <div class="preview-info">
          <p><strong>素材名称：</strong>{{ material.name }}</p>
          <p><strong>素材类型：</strong>{{ getMaterialTypeName(material.type) }}</p>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { watch, computed } from 'vue'

export interface MaterialPreview {
  id: string
  name: string
  type: string
  url?: string
  file?: File
}

interface Props {
  open: boolean
  material: MaterialPreview | null
}

interface Emits {
  (e: 'update:open', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 使用 computed 直接绑定 props.open，确保响应式
const visible = computed({
  get: () => {
    return props.open
  },
  set: (val: boolean) => {
    emit('update:open', val)
  },
})

// 监听 props.open 的变化，用于清理 URL
watch(
  () => props.open,
  (newVal, oldVal) => {
    // 关闭时清理 URL
    if (!newVal && oldVal && props.material?.url && props.material?.file) {
      URL.revokeObjectURL(props.material.url)
    }
  }
)

// 同时监听 material 的变化
watch(
  () => props.material,
  newVal => {
    if (newVal && newVal.file && !newVal.url) {
      newVal.url = URL.createObjectURL(newVal.file)
    }
  },
  { immediate: true }
)

const getMaterialTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    image: '图片',
    video: '视频',
    audio: '音频',
    media: '媒体文件',
    text: '文字',
    camera: '摄像设备',
    screen: '屏幕共享',
  }
  return typeMap[type] || type
}

const handleCancel = () => {
  visible.value = false
}
</script>

<style scoped lang="css">
.modal-content {
  padding: 0 12px;
  color: #000;
}

.preview-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.preview-image,
.preview-video,
.preview-audio,
.preview-other {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  background: #f5f5f5;
  border-radius: 8px;
  padding: 16px;
}

.preview-info {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}

.preview-info p {
  margin: 8px 0;
  color: #000;
}
</style>

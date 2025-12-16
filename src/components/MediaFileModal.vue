<template>
  <a-modal
    v-model:open="visible"
    title="新增媒体文件"
    :footer="null"
    class="material-modal"
    :width="520"
    @cancel="handleCancel"
  >
    <div class="modal-content">
      <a-radio-group v-model:value="mediaFileSource" class="media-source-group">
        <a-radio value="local" class="media-radio">
          <span>本地媒体文件</span>
        </a-radio>
        <div v-if="mediaFileSource === 'local'" class="media-input-group">
          <a-input
            v-model:value="localMediaPath"
            placeholder="请选择文件"
            class="media-input"
            :readonly="true"
          />
          <a-button @click="handleBrowse" class="browse-btn">浏览</a-button>
        </div>
        <a-radio value="network" class="media-radio">
          <span>网络媒体文件</span>
        </a-radio>
        <div v-if="mediaFileSource === 'network'" class="media-input-group">
          <a-input v-model:value="networkMediaUrl" placeholder="请输入URL" class="media-input" />
        </div>
      </a-radio-group>
      <div class="modal-footer">
        <a-button @click="handleCancel">取消</a-button>
        <a-button type="primary" @click="handleConfirm">确定</a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (
    e: 'confirm',
    data: { source: 'local' | 'network'; path: string; file?: File; url?: string }
  ): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.open)
const mediaFileSource = ref<'local' | 'network'>('local')
const localMediaPath = ref('')
const networkMediaUrl = ref('')
let selectedFile: File | undefined

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (!newVal) {
      // 重置表单
      mediaFileSource.value = 'local'
      localMediaPath.value = ''
      networkMediaUrl.value = ''
      selectedFile = undefined
    }
  }
)

watch(visible, newVal => {
  emit('update:open', newVal)
})

const handleBrowse = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'video/*,audio/*'
  input.onchange = (e: Event) => {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
      selectedFile = file
      localMediaPath.value = file.name
    }
  }
  input.click()
}

const handleConfirm = () => {
  if (mediaFileSource.value === 'local' && localMediaPath.value && selectedFile) {
    const url = URL.createObjectURL(selectedFile)
    emit('confirm', {
      source: 'local' as const,
      path: localMediaPath.value,
      file: selectedFile,
      url: url,
    })
    visible.value = false
    // 重置
    selectedFile = undefined
  } else if (mediaFileSource.value === 'network' && networkMediaUrl.value) {
    emit('confirm', {
      source: 'network' as const,
      path: networkMediaUrl.value,
      url: networkMediaUrl.value,
    })
    visible.value = false
  }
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

.media-source-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.media-radio {
  display: block;
  color: #000;
  margin-bottom: 8px;
}

.media-input-group {
  display: flex;
  gap: 8px;
  margin-left: 24px;
  margin-bottom: 16px;
}

.media-input {
  flex: 1;
}

.media-input :deep(.ant-input) {
  color: #000;
}

.media-input :deep(.ant-input::placeholder) {
  color: #8c8c8c;
}

.browse-btn {
  color: #f0f0f0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}
</style>

<template>
  <a-modal
    v-model:open="visible"
    title="选择摄像设备"
    :footer="null"
    class="material-modal"
    :width="520"
    @cancel="handleCancel"
  >
    <div class="modal-content">
      <div class="camera-list">
        <a-select
          v-model:value="selectedCamera"
          placeholder="请选择摄像设备"
          class="camera-select"
          style="width: 100%"
        >
          <a-select-option v-for="camera in cameraList" :key="camera.id" :value="camera.id">
            {{ camera.name }}
          </a-select-option>
        </a-select>
      </div>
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
  cameraList: Array<{ id: string; name: string }>
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'confirm', cameraId: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.open)
const selectedCamera = ref<string>('')

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (!newVal) {
      selectedCamera.value = ''
    }
  }
)

watch(visible, newVal => {
  emit('update:open', newVal)
})

const handleConfirm = () => {
  if (selectedCamera.value) {
    emit('confirm', selectedCamera.value)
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

.camera-list {
  padding: 16px 0;
}

.camera-select {
  width: 100%;
}

.camera-select :deep(.ant-select-selector) {
  color: #000;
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

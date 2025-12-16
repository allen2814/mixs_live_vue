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
          v-if="isShowList"
          v-model:value="selectedCamera"
          placeholder="请选择摄像设备"
          class="camera-select"
          style="width: 100%"
        >
          <a-select-option v-for="camera in cameraList" :key="camera.id" :value="camera.id">
            {{ camera.name }}
          </a-select-option>
        </a-select>
        <div v-if="isLoading" class="loading-tip">正在检测摄像头设备...</div>
        <div v-if="!isShowList" class="empty-tip">检测不到可用的摄像设备信息</div>
      </div>
      <div class="modal-footer">
        <a-button @click="handleCancel">取消</a-button>
        <a-button type="primary" @click="handleConfirm">确定</a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { message } from 'ant-design-vue'

interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'confirm', cameraId: string): void
}

interface CameraDevice {
  id: string
  name: string
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.open)
const selectedCamera = ref<string>('')
const cameraList = ref<CameraDevice[]>([])
const isLoading = ref(false)

// 获取摄像头设备列表
const enumDevices = async () => {
  try {
    isLoading.value = true
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zg = (window as any).zg
    if (!zg) {
      message.error('ZEGO 引擎未初始化')
      return
    }

    const deviceInfo = await zg.enumDevices()
    console.log('deviceInfo', deviceInfo)

    if (deviceInfo && deviceInfo.cameras && deviceInfo.cameras.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      cameraList.value = deviceInfo.cameras.map((item: any) => {
        return {
          id: item.deviceID || '',
          name: item.deviceName || '',
        }
      })
    } else {
      cameraList.value = []
    }
  } catch (error) {
    console.error('获取摄像头设备失败:', error)
    message.error('获取摄像头设备失败')
    cameraList.value = []
  } finally {
    isLoading.value = false
  }
}

const isShowList = computed(() => {
  return !isLoading.value && cameraList.value[0]?.name
})

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (newVal) {
      // 打开弹窗时获取设备列表
      enumDevices()
    } else {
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
  } else {
    message.warning('请选择摄像设备')
  }
}

const handleCancel = () => {
  visible.value = false
}

onMounted(() => {
  // 组件挂载时也可以尝试获取设备列表
  enumDevices()
})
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

.loading-tip,
.empty-tip {
  margin-top: 8px;
  color: #8c8c8c;
  font-size: 14px;
  text-align: center;
  padding: 16px;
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

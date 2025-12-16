<template>
  <a-drawer
    v-model:open="visible"
    title="美颜特效"
    placement="right"
    :width="400"
    class="beauty-drawer"
    @close="handleCancel"
  >
    <div class="drawer-content">
      <!-- 开启/关闭美颜 -->
      <div class="form-item">
        <label class="form-label">美颜特效</label>
        <a-radio-group v-model:value="isEnabled" class="beauty-radio-group">
          <a-radio-button value="off">关闭</a-radio-button>
          <a-radio-button value="on">开启</a-radio-button>
        </a-radio-group>
      </div>

      <!-- 美颜参数滑动条（开启时显示） -->
      <div v-if="isEnabled === 'on'" class="beauty-params">
        <!-- 磨皮 -->
        <div class="form-item">
          <label class="form-label">磨皮</label>
          <div class="slider-group">
            <a-slider
              v-model:value="beautyConfig.smoothIntensity"
              :min="0"
              :max="100"
              :tooltip-formatter="(val: number) => `${val}`"
              @change="handleSliderChange"
            />
            <div class="slider-labels">
              <span>0</span>
              <span>100</span>
            </div>
          </div>
        </div>

        <!-- 美白 -->
        <div class="form-item">
          <label class="form-label">美白</label>
          <div class="slider-group">
            <a-slider
              v-model:value="beautyConfig.whitenIntensity"
              :min="0"
              :max="100"
              :tooltip-formatter="(val: number) => `${val}`"
              @change="handleSliderChange"
            />
            <div class="slider-labels">
              <span>0</span>
              <span>100</span>
            </div>
          </div>
        </div>

        <!-- 红润 -->
        <div class="form-item">
          <label class="form-label">红润</label>
          <div class="slider-group">
            <a-slider
              v-model:value="beautyConfig.rosyIntensity"
              :min="0"
              :max="100"
              :tooltip-formatter="(val: number) => `${val}`"
              @change="handleSliderChange"
            />
            <div class="slider-labels">
              <span>0</span>
              <span>100</span>
            </div>
          </div>
        </div>

        <!-- 锐化 -->
        <div class="form-item">
          <label class="form-label">锐化</label>
          <div class="slider-group">
            <a-slider
              v-model:value="beautyConfig.sharpenIntensity"
              :min="0"
              :max="100"
              :tooltip-formatter="(val: number) => `${val}`"
              @change="handleSliderChange"
            />
            <div class="slider-labels">
              <span>0</span>
              <span>100</span>
            </div>
          </div>
        </div>
      </div>

      <div class="drawer-footer">
        <a-button @click="handleCancel" style="margin-right: 8px">取消</a-button>
        <a-button type="primary" @click="handleConfirm">确定</a-button>
      </div>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

export interface BeautyConfig {
  smoothIntensity: number // 磨皮
  whitenIntensity: number // 美白
  rosyIntensity: number // 红润
  sharpenIntensity: number // 锐化
}

interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'change', enabled: boolean, config: BeautyConfig): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.open)
const isEnabled = ref<'on' | 'off'>('off')
const beautyConfig = ref<BeautyConfig>({
  smoothIntensity: 50,
  whitenIntensity: 50,
  rosyIntensity: 50,
  sharpenIntensity: 50,
})

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
  }
)

watch(visible, newVal => {
  emit('update:open', newVal)
})

// 监听开启/关闭状态变化
watch(isEnabled, newVal => {
  const enabled = newVal === 'on'
  emit('change', enabled, beautyConfig.value)
})

// 监听滑动条变化
const handleSliderChange = () => {
  if (isEnabled.value === 'on') {
    emit('change', true, beautyConfig.value)
  }
}

const handleCancel = () => {
  visible.value = false
}

const handleConfirm = () => {
  const enabled = isEnabled.value === 'on'
  emit('change', enabled, beautyConfig.value)
  visible.value = false
}
</script>

<style scoped lang="css">
.drawer-content {
  padding: 0;
  color: #000;
}

.form-item {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #000;
}

.beauty-radio-group {
  width: 100%;
}

.beauty-radio-group :deep(.ant-radio-button-wrapper) {
  flex: 1;
  text-align: center;
}

.beauty-params {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.slider-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #8c8c8c;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.beauty-drawer :deep(.ant-drawer-body) {
  padding: 24px;
}
</style>

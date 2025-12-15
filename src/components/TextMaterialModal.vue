<template>
  <a-modal
    v-model:open="visible"
    title="文字素材"
    :footer="null"
    class="material-modal"
    :width="520"
    @cancel="handleCancel"
  >
    <div class="modal-content text-material-content">
      <!-- 素材长度 -->
      <div class="form-item">
        <label class="form-label">素材长度</label>
        <div class="slider-group">
          <a-slider
            v-model:value="formData.length"
            :min="50"
            :max="1080"
            :tooltip-formatter="(val: number) => `${val}px`"
          />
          <div class="slider-labels">
            <span>50px</span>
            <span>1080px</span>
          </div>
        </div>
      </div>

      <!-- 字号 -->
      <div class="form-item">
        <label class="form-label">字号</label>
        <div class="slider-group">
          <a-slider v-model:value="formData.fontSize" :min="10" :max="96" />
          <div class="slider-labels">
            <span>10</span>
            <span>96</span>
          </div>
        </div>
      </div>

      <!-- 文字颜色 -->
      <div class="form-item">
        <label class="form-label">文字颜色</label>
        <div class="color-input-group">
          <input v-model="formData.textColor" type="color" class="color-picker" />
          <a-input v-model:value="formData.textColor" class="color-input" />
        </div>
      </div>

      <!-- 素材底色 -->
      <div class="form-item">
        <label class="form-label">素材底色</label>
        <div class="color-input-group">
          <input v-model="formData.bgColor" type="color" class="color-picker" />
          <a-input v-model:value="formData.bgColor" class="color-input" />
        </div>
      </div>

      <!-- 底色透明度 -->
      <div class="form-item">
        <label class="form-label">底色透明度</label>
        <div class="slider-group">
          <a-slider
            v-model:value="formData.bgOpacity"
            :min="0"
            :max="100"
            :tooltip-formatter="(val: number) => `${val}%`"
          />
          <div class="slider-labels">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      <!-- 文字内容 -->
      <div class="form-item">
        <label class="form-label">文字内容</label>
        <a-textarea
          v-model:value="formData.content"
          placeholder="请输入..."
          :rows="4"
          class="text-content-input"
        />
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

interface TextMaterialData {
  length: number
  fontSize: number
  textColor: string
  bgColor: string
  bgOpacity: number
  content: string
}

interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'confirm', data: TextMaterialData): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.open)
const formData = ref<TextMaterialData>({
  length: 50,
  fontSize: 10,
  textColor: '#000000',
  bgColor: '#ffffff',
  bgOpacity: 0,
  content: '',
})

watch(
  () => props.open,
  newVal => {
    visible.value = newVal
    if (!newVal) {
      // 重置表单
      formData.value = {
        length: 50,
        fontSize: 10,
        textColor: '#000000',
        bgColor: '#ffffff',
        bgOpacity: 0,
        content: '',
      }
    }
  }
)

watch(visible, newVal => {
  emit('update:open', newVal)
})

const handleConfirm = () => {
  if (formData.value.content.trim()) {
    emit('confirm', { ...formData.value })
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

.text-material-content {
  overflow: hidden;
}

.form-item {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  color: #000;
  font-size: 14px;
  margin-bottom: 12px;
}

.slider-group {
  position: relative;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 12px;
  color: #000;
}

.color-input-group {
  display: flex;
  gap: 8px;
  align-items: center;
}

.color-picker {
  width: 40px;
  height: 32px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  background: transparent;
}

.color-input {
  flex: 1;
}

.color-input :deep(.ant-input) {
  color: #000;
}

.text-content-input {
  width: 100%;
}

.text-content-input :deep(.ant-input) {
  color: #000;
}

.text-content-input :deep(.ant-input::placeholder) {
  color: #8c8c8c;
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

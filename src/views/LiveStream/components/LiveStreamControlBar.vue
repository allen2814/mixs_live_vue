<template>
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
          @change="$emit('screen-audio-mode-change')"
        />
      </div>
      <a-button type="default" class="control-btn" @click="$emit('leave-room')">
        <div class="flex items-center gap-2">
          <span>离开直播间</span>
        </div>
      </a-button>
      <a-button
        type="default"
        :disabled="!isStreaming"
        :class="['control-btn', 'record-btn', { 'record-btn-active': recordStatus === recordOn }]"
        @click="$emit('record-click')"
      >
        <div class="flex items-center gap-2">
          <CameraOutlined />
          <span>{{ recordStatus === recordOn ? '正在录制中' : '直播录制' }}</span>
          <span v-if="recordStatus === recordOn" class="record-dot"></span>
        </div>
      </a-button>
      <a-button
        v-if="isScreenSharing"
        type="default"
        class="control-btn"
        @click="$emit('switch-screen-share')"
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
        @click="$emit('beauty-click')"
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
        @click="$emit('toggle-streaming')"
      >
        {{ isStreaming ? '暂停直播' : '开始直播' }}
      </a-button>
    </a-space>
  </div>
</template>

<script setup lang="ts">
import {
  PlusOutlined,
  StarOutlined,
  CameraOutlined,
  SwapOutlined,
} from '@ant-design/icons-vue'
import { RECORD_STATUS, type ScreenAudioMode } from '../const'

const screenAudioMode = defineModel<ScreenAudioMode>('screenAudioMode', {
  required: true,
})

defineProps<{
  isStreaming: boolean
  isScreenSharing: boolean
  screenAudioModeOptions: { label: string; value: ScreenAudioMode }[]
  recordStatus: '1' | '2'
}>()

defineEmits<{
  'screen-audio-mode-change': []
  'leave-room': []
  'record-click': []
  'switch-screen-share': []
  'beauty-click': []
  'toggle-streaming': []
}>()

const recordOn = RECORD_STATUS.ON
</script>

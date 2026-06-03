import { ref } from 'vue'
import type { Material } from '@/components/MaterialSidebar.vue'
import {
  DEFAULT_SCREEN_AUDIO_MODE,
  DEFAULT_VIDEO_SETTINGS,
  RECORD_STATUS,
  getCameraQualityLabel,
  type ScreenAudioMode,
} from '../const'

/** 非响应式 ZEGO 流引用（与原 index.vue 保持一致） */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let localStream: any = null
export let currentStreamID = ''
export let backgroundModuleInitialized = false

export function setLocalStream(stream: typeof localStream) {
  localStream = stream
}

export function setCurrentStreamID(id: string) {
  currentStreamID = id
}

export function setBackgroundModuleInitialized(value: boolean) {
  backgroundModuleInitialized = value
}

export const isStreaming = ref(false)
export const volume = ref(50)
export const currentTime = ref('')
export const recordStatus = ref<'1' | '2'>(RECORD_STATUS.OFF)
export const lastStreamingClickTime = ref(0)

export const loginModalVisible = ref(false)
export const beautyModalVisible = ref(false)
export const materialPreviewVisible = ref(false)
export const settingsModalVisible = ref(false)
export const previewMaterial = ref<Material | null>(null)
export const selectedMaterial = ref<Material | null>(null)
export const isInitializing = ref(false)

export const streamStats = ref({
  resolution: '',
  frameRate: 0,
  bitrate: '0',
})

export const currentResolution = ref(getCameraQualityLabel(DEFAULT_VIDEO_SETTINGS.videoQuality))

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const screenStream = ref<any>(null)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const screenStreamAux = ref<any>(null)
export const isScreenSharing = ref(false)
export const streamCaptureMode = ref<'camera' | 'screen'>('camera')

export const screenAudioMode = ref<ScreenAudioMode>(DEFAULT_SCREEN_AUDIO_MODE)
export const materialList = ref<Material[]>([])

export let timeInterval: number | null = null

export function setTimeInterval(id: number | null) {
  timeInterval = id
}

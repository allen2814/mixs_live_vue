import { message } from 'ant-design-vue'
import { DEFAULT_SCREEN_SETTINGS, SCREEN_AUDIO_MODE } from '../const'
import { getScreenVideoQuality } from '../util'
import { getWindowScreenVideoSettings } from './zego'
import { screenAudioMode } from '../composables/state'

export const screenAudioModeOptions = [
  { label: '仅主播声音', value: SCREEN_AUDIO_MODE.HOST_ONLY },
  { label: '系统声+主播声音', value: SCREEN_AUDIO_MODE.HOST_AND_SYSTEM },
]

export const getScreenLiveStreamOptions = () => ({
  captureScreenAudio: screenAudioMode.value === SCREEN_AUDIO_MODE.HOST_AND_SYSTEM,
})

/** 读取屏幕共享视频预设 */
export const getScreenVideoSettings = () => {
  const raw = getWindowScreenVideoSettings()
  const screenVideoQuality = getScreenVideoQuality(raw || DEFAULT_SCREEN_SETTINGS)
  return { settings: { screenVideoQuality }, tips: [] as string[] }
}

export const showScreenVideoTips = (tips: string[]) => {
  if (tips.length > 0) {
    message.info(tips.join('；'))
  }
}

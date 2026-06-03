/**
 * ZEGO Web SDK 视频质量预设（createZegoStream camera.video.quality / screen.video.quality）
 * 对应 SDK 文档 videoQuality 1 | 2 | 3，4 为自定义（暂不使用）
 */
export const ZEGO_VIDEO_QUALITY = {
  PRESET_LOW: 1,
  PRESET_STANDARD: 2,
  PRESET_HIGH: 3,
} as const

export type ZegoVideoQuality = (typeof ZEGO_VIDEO_QUALITY)[keyof typeof ZEGO_VIDEO_QUALITY]

/** 摄像头预设选项（Web SDK 官方预设值） */
export const CAMERA_VIDEO_QUALITY_OPTIONS = [
  {
    value: ZEGO_VIDEO_QUALITY.PRESET_LOW,
    label: '240P（320×240, 15fps, 300kbps）',
    shortLabel: '240P',
  },
  {
    value: ZEGO_VIDEO_QUALITY.PRESET_STANDARD,
    label: '480P（640×480, 15fps, 800kbps）',
    shortLabel: '480P',
  },
  {
    value: ZEGO_VIDEO_QUALITY.PRESET_HIGH,
    label: '720P（1280×720, 20fps, 1500kbps）',
    shortLabel: '720P',
  },
] as const

/** 屏幕共享预设选项（Web SDK 官方预设值） */
export const SCREEN_VIDEO_QUALITY_OPTIONS = [
  {
    value: ZEGO_VIDEO_QUALITY.PRESET_LOW,
    label: '流畅（20fps, 800kbps）',
    shortLabel: '流畅',
  },
  {
    value: ZEGO_VIDEO_QUALITY.PRESET_STANDARD,
    label: '均衡（15fps, 1500kbps）',
    shortLabel: '均衡',
  },
  {
    value: ZEGO_VIDEO_QUALITY.PRESET_HIGH,
    label: '清晰（5fps, 2000kbps）',
    shortLabel: '清晰',
  },
] as const

export type VideoSettings = {
  /** 摄像头视频质量预设 1 | 2 | 3 */
  videoQuality: ZegoVideoQuality
  /** 屏幕共享视频质量预设 1 | 2 | 3 */
  screenVideoQuality: ZegoVideoQuality
  mirror: boolean
  // resolution: string
  // frameRate: string
  // bitrate: number
}

// 默认视频设置（使用 SDK 预设）
export const DEFAULT_VIDEO_SETTINGS: VideoSettings = {
  videoQuality: ZEGO_VIDEO_QUALITY.PRESET_STANDARD,
  screenVideoQuality: ZEGO_VIDEO_QUALITY.PRESET_STANDARD,
  mirror: true,
}

// 默认屏幕共享设置（使用 SDK 预设）
export const DEFAULT_SCREEN_SETTINGS: Pick<VideoSettings, 'screenVideoQuality'> = {
  screenVideoQuality: ZEGO_VIDEO_QUALITY.PRESET_STANDARD,
}

/** 获取预设显示文案 */
export function getCameraQualityLabel(quality: number): string {
  return (
    CAMERA_VIDEO_QUALITY_OPTIONS.find(item => item.value === quality)?.shortLabel ??
    `预设${quality}`
  )
}

export function getScreenQualityLabel(quality: number): string {
  return (
    SCREEN_VIDEO_QUALITY_OPTIONS.find(item => item.value === quality)?.shortLabel ??
    `预设${quality}`
  )
}

/** 屏幕共享采集帧率上限（再高需显著提高码率，易卡顿） */
export const SCREEN_CAPTURE_MAX_FRAME_RATE = 30

/** 屏幕直播音频模式 */
export const SCREEN_AUDIO_MODE = {
  /** 仅主播麦克风 */
  HOST_ONLY: 'host_only',
  /** 系统声音 + 主播麦克风 */
  HOST_AND_SYSTEM: 'host_and_system',
} as const

export type ScreenAudioMode = (typeof SCREEN_AUDIO_MODE)[keyof typeof SCREEN_AUDIO_MODE]

export const DEFAULT_SCREEN_AUDIO_MODE = SCREEN_AUDIO_MODE.HOST_ONLY

// 录制状态
export const RECORD_STATUS = {
  ON: '1' as const,
  OFF: '2' as const,
}

// ZEGO 重试配置
export const ZEGO_RETRY_CONFIG = {
  maxRetries: 10,
  retryDelay: 500,
}

// 视频设置检查间隔
export const RESOLUTION_CHECK_INTERVAL = 200

// 时间更新间隔
export const TIME_UPDATE_INTERVAL = 60000

// 防抖时间（毫秒）
export const STREAMING_DEBOUNCE_TIME = 1000

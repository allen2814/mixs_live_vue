// 默认视频设置
export const DEFAULT_VIDEO_SETTINGS = {
  resolution: '480x640',
  frameRate: '15',
  bitrate: 1000,
  mirror: true,
}

// 默认屏幕共享设置（偏流畅：30fps + 适中码率）
export const DEFAULT_SCREEN_SETTINGS = {
  resolution: '1920x1080',
  frameRate: '30',
  bitrate: 3000,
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

// 分辨率检查间隔
export const RESOLUTION_CHECK_INTERVAL = 200

// 时间更新间隔
export const TIME_UPDATE_INTERVAL = 60000

// 防抖时间（毫秒）
export const STREAMING_DEBOUNCE_TIME = 1000

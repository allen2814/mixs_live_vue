// 默认视频设置
export const DEFAULT_VIDEO_SETTINGS = {
  resolution: '480x640',
  frameRate: '15',
  bitrate: 1000,
  mirror: true,
}

// 默认屏幕共享设置
export const DEFAULT_SCREEN_SETTINGS = {
  resolution: '1920x1080',
  frameRate: '20',
  bitrate: 1000,
}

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

/**
 * 安全地提取错误信息，避免循环引用问题
 */
export function getErrorMessage(error: unknown): string {
  try {
    if (error instanceof Error) {
      return error.message || error.toString()
    } else if (typeof error === 'string') {
      return error
    } else {
      return String(error)
    }
  } catch {
    return '无法解析错误信息'
  }
}

/** 提取 ZEGO SDK 错误信息 */
export function getZegoErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const e = error as Record<string, unknown>
    if (typeof e.msg === 'string' && e.msg) {
      return e.code !== undefined ? `${e.msg}（${e.code}）` : e.msg
    }
    if (typeof e.message === 'string' && e.message) {
      return e.code !== undefined ? `${e.message}（${e.code}）` : e.message
    }
    if (e.code !== undefined) {
      return `错误码 ${e.code}`
    }
  }
  return getErrorMessage(error)
}

/**
 * 更新当前时间字符串
 */
export function formatCurrentTime(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

/**
 * 检查是否为移动设备
 */
export function isMobileDevice(): boolean {
  return (
    navigator.userAgent.match(/Mobi/i) !== null ||
    navigator.userAgent.match(/Android/i) !== null ||
    navigator.userAgent.match(/iPhone/i) !== null
  )
}

/**
 * 解析分辨率字符串
 */
export function parseResolution(resolution: string): [number, number] {
  const parts = resolution.split('x').map(Number)
  return [parts[0] || 1920, parts[1] || 1080]
}

export type VideoSettingsLike = {
  resolution?: string
  frameRate?: string | number
  bitrate?: number | string
}

/** 根据分辨率与帧率计算屏幕共享推荐最低码率（kbps） */
export function calcRecommendedScreenBitrate(
  width: number,
  height: number,
  frameRate: number
): number {
  const refPixels = 1920 * 1080
  const refBitrate = 2500 // 1080p @ 30fps 参考值
  const pixels = width * height
  const scale = Math.sqrt(pixels / refPixels) * (frameRate / 30)
  return Math.max(1200, Math.ceil(refBitrate * scale))
}

/**
 * 屏幕共享参数归一化：保证码率与分辨率/帧率匹配，避免高帧低码导致卡顿
 */
export function normalizeScreenVideoSettings(
  settings: VideoSettingsLike,
  defaults: VideoSettingsLike
): { settings: Required<Pick<VideoSettingsLike, 'resolution' | 'frameRate' | 'bitrate'>>; tips: string[] } {
  const resolution = settings.resolution || defaults.resolution || '1920x1080'
  const [width, height] = parseResolution(resolution)
  let frameRate = Number(settings.frameRate) || Number(defaults.frameRate) || 30
  let bitrate = Number(settings.bitrate) || Number(defaults.bitrate) || 3000
  const tips: string[] = []

  // 60fps 屏幕共享对码率要求极高，3000kbps@1080p60 必然卡顿
  if (frameRate > 30 && bitrate < calcRecommendedScreenBitrate(width, height, frameRate)) {
    tips.push(
      `屏幕共享 ${frameRate}fps 建议码率 ≥ ${calcRecommendedScreenBitrate(width, height, frameRate)}kbps，已调整为 30fps 以提升流畅度`
    )
    frameRate = 30
  }

  const targetBitrate = calcRecommendedScreenBitrate(width, height, frameRate)
  if (bitrate < targetBitrate) {
    tips.push(`屏幕共享码率已从 ${bitrate} 提升至 ${targetBitrate}kbps，以匹配 ${resolution} @ ${frameRate}fps`)
    bitrate = targetBitrate
  }

  return {
    settings: {
      resolution,
      frameRate: String(frameRate),
      bitrate,
    },
    tips,
  }
}

export type ScreenStreamOptions = {
  /** 采集屏幕系统/标签页声音（浏览器共享时可勾选） */
  captureScreenAudio?: boolean
  /** @deprecated 请使用 captureScreenAudio */
  captureAudio?: boolean
}

/** 构建屏幕共享流配置（屏幕画面 + 麦克风） */
export function buildScreenStreamConfig(
  videoSettings: VideoSettingsLike,
  defaults: VideoSettingsLike,
  options: ScreenStreamOptions = {}
) {
  const normalized = normalizeScreenVideoSettings(videoSettings, defaults)
  const { resolution, frameRate: frameRateStr, bitrate } = normalized.settings
  const [width, height] = parseResolution(resolution)
  const frameRate = Number(frameRateStr)
  const captureScreenAudio = options.captureScreenAudio ?? options.captureAudio ?? false

  const config = {
    videoBitrate: bitrate,
    screen: {
      audio: captureScreenAudio,
      video: {
        quality: 4,
        frameRate,
        width,
        height,
        bitrate,
      },
    },
  }

  return { config, tips: normalized.tips }
}

const MIC_AUDIO_CONFIG = {
  AEC: true,
  ANS: true,
  AGC: true,
}

export type ScreenLiveStreamResult = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  localStream: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  auxiliaryScreenStream?: any
}

export type CreateScreenLiveStreamOptions = {
  /** 是否采集屏幕系统声音（与麦克风叠加） */
  captureScreenAudio?: boolean
}

/**
 * 在已有流上附加/重新选择屏幕采集（会弹出系统选屏窗口）
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function attachScreenToLocalStream(
  zg: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  localStream: any,
  videoSettings: VideoSettingsLike,
  defaults: VideoSettingsLike,
  options: CreateScreenLiveStreamOptions = {}
): Promise<{ auxiliaryScreenStream?: any }> {
  const captureScreenAudio = options.captureScreenAudio ?? false
  let auxiliaryScreenStream: any = undefined

  const attachScreenCapture = async (withScreenAudio: boolean) => {
    const { config: screenConfig } = buildScreenStreamConfig(videoSettings, defaults, {
      captureScreenAudio: withScreenAudio,
    })
    auxiliaryScreenStream = await zg.createZegoStream(screenConfig)
    await localStream.startCaptureScreen(auxiliaryScreenStream)
  }

  if (!localStream?.startCaptureScreen) {
    return { auxiliaryScreenStream }
  }

  if (captureScreenAudio && typeof localStream.startCaptureScreenWithAudio === 'function') {
    try {
      await localStream.startCaptureScreenWithAudio()
      return { auxiliaryScreenStream }
    } catch (withAudioErr) {
      console.warn('startCaptureScreenWithAudio 失败，尝试普通选屏:', withAudioErr)
    }
  }

  try {
    await localStream.startCaptureScreen()
  } catch {
    await attachScreenCapture(false)
  }

  return { auxiliaryScreenStream }
}

/**
 * 直播中途切换共享的屏幕/标签页
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function switchScreenCaptureOnStream(
  zg: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  localStream: any,
  videoSettings: VideoSettingsLike,
  defaults: VideoSettingsLike,
  options: CreateScreenLiveStreamOptions = {},
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  previousAuxiliaryStream?: any
): Promise<{ auxiliaryScreenStream?: any }> {
  if (localStream?.stopCaptureScreen) {
    try {
      await localStream.stopCaptureScreen()
    } catch {
      // 静默处理
    }
  }
  if (previousAuxiliaryStream) {
    try {
      zg.destroyStream(previousAuxiliaryStream)
    } catch {
      // 静默处理
    }
  }
  return attachScreenToLocalStream(zg, localStream, videoSettings, defaults, options)
}

/**
 * 创建屏幕共享直播流（麦克风 + 屏幕，可选系统声）
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createScreenLiveStream(
  zg: any,
  videoSettings: VideoSettingsLike,
  defaults: VideoSettingsLike,
  options: CreateScreenLiveStreamOptions = {}
): Promise<ScreenLiveStreamResult> {
  if (!zg?.createZegoStream) {
    throw new Error('ZEGO SDK 未初始化')
  }

  const localStream = await zg.createZegoStream({
    camera: {
      video: false,
      audio: MIC_AUDIO_CONFIG,
    },
  })

  try {
    const { auxiliaryScreenStream } = await attachScreenToLocalStream(
      zg,
      localStream,
      videoSettings,
      defaults,
      options
    )
    return { localStream, auxiliaryScreenStream }
  } catch (error) {
    destroyScreenLiveStreams(zg, localStream, undefined)
    throw error
  }
}

/** 销毁屏幕直播相关流 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function destroyScreenLiveStreams(
  zg: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  localStream: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  auxiliaryScreenStream?: any
) {
  if (!zg) {
    return
  }
  if (auxiliaryScreenStream) {
    try {
      zg.destroyStream(auxiliaryScreenStream)
    } catch {
      // 静默处理
    }
  }
  if (localStream) {
    try {
      zg.destroyStream(localStream)
    } catch {
      // 静默处理
    }
  }
}

/** 检测是否存在可用摄像头 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function hasCameraDevice(zg: any): Promise<boolean> {
  if (!zg?.enumDevices) {
    return true
  }
  try {
    const deviceInfo = await zg.enumDevices()
    return !!deviceInfo?.cameras?.length
  } catch {
    return true
  }
}

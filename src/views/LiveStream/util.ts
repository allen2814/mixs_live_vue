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

type VideoSettingsLike = {
  resolution?: string
  frameRate?: string | number
  bitrate?: number | string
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
  const [width, height] = parseResolution(
    videoSettings.resolution || defaults.resolution || '1920x1080'
  )
  const frameRate = Number(videoSettings.frameRate) || Number(defaults.frameRate) || 20
  const bitrate = videoSettings.bitrate || defaults.bitrate || 1000

  const captureScreenAudio = options.captureScreenAudio ?? options.captureAudio ?? false

  return {
    videoBitrate: {
      bitrate: bitrate,
      startBitrate: 'target',
    },
    screen: {
      audio: captureScreenAudio,
      video: {
        frameRate: frameRate,
        width: width,
        height: height,
        quality: 4,
      },
    },
  }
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
 * 创建屏幕共享直播流（麦克风 + 屏幕，可选系统声）
 * ZEGO 规定 createZegoStream 只能选 camera / screen / custom 之一，
 * 因此先创建纯麦克风流，再 startCaptureScreen 附加屏幕画面。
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

  const captureScreenAudio = options.captureScreenAudio ?? false

  const localStream = await zg.createZegoStream({
    camera: {
      video: false,
      audio: MIC_AUDIO_CONFIG,
    },
  })

  let auxiliaryScreenStream: any = undefined

  const attachScreenCapture = async () => {
    const screenConfig = buildScreenStreamConfig(videoSettings, defaults, {
      captureScreenAudio,
    })
    auxiliaryScreenStream = await zg.createZegoStream(screenConfig)
    await localStream.startCaptureScreen(auxiliaryScreenStream)
  }

  try {
    if (localStream.startCaptureScreen) {
      if (captureScreenAudio) {
        // 系统声模式：使用带 audio 的屏幕流，浏览器共享弹窗需勾选系统音频
        await attachScreenCapture()
      } else {
        try {
          await localStream.startCaptureScreen()
        } catch {
          await attachScreenCapture()
        }
      }
    }
    return { localStream, auxiliaryScreenStream }
  } catch (error) {
    destroyScreenLiveStreams(zg, localStream, auxiliaryScreenStream)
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

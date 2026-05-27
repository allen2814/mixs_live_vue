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
  /** 采集麦克风（说话），屏幕共享直播默认开启 */
  captureMicrophone?: boolean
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

  const captureScreenAudio =
    options.captureScreenAudio ?? options.captureAudio ?? false
  const captureMicrophone = options.captureMicrophone ?? true

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const config: Record<string, any> = {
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

  // 麦克风单独从 camera.audio 采集；screen.audio 是系统声音，不能替代麦克风
  if (captureMicrophone) {
    config.camera = {
      video: false,
      audio: {
        AEC: true,
        ANS: true,
        AGC: true,
      },
    }
  }

  return config
}

/** 检测是否存在可用摄像头 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function hasCameraDevice(zg: any): Promise<boolean> {
  if (!zg?.enumDevices) {
    return true
  }
  try {
    const deviceInfo = await zg.enumDevices()
    return !!(deviceInfo?.cameras?.length)
  } catch {
    return true
  }
}

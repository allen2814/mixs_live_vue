// eslint-disable-next-line @typescript-eslint/no-explicit-any
let zg: any = null

const appID = 941799955
const server = 'wss://accesshub-wss.zego.im/accesshub'

export async function createZegoExpressEngine() {
  try {
    // 使用动态导入避免构建时的模块解析问题
    const ZEGO = await import('zego-express-engine-webrtc')
    // ZEGO SDK 可能使用 default 导出或命名导出
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ZegoExpressEngine =
      (ZEGO as any).default ||
      (ZEGO as any).ZegoExpressEngine ||
      (ZEGO as any).ZegoExpressWebRTC ||
      ZEGO

    // 确保 ZegoExpressEngine 是一个构造函数
    if (typeof ZegoExpressEngine !== 'function') {
      throw new Error('ZegoExpressEngine 不是一个构造函数')
    }

    zg = new ZegoExpressEngine(appID, server)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).zg = zg
    return zg
  } catch (error) {
    console.error('创建 ZEGO 引擎失败:', error)
    throw error
  }
}

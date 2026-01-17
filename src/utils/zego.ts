import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let zg: any = null

// const appID = 941799955
const appID = 71106815
const server = 'wss://accesshub-wss.zego.im/accesshub'

export function createZegoExpressEngine() {
  // ZEGO SDK 可能使用 default 导出或命名导出
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Zego =
    (ZegoExpressEngine as any).default ||
    (ZegoExpressEngine as any).ZegoExpressEngine ||
    ZegoExpressEngine

  zg = new Zego(appID, server)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).zg = zg
  return zg
}

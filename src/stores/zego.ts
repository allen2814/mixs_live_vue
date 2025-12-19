import { defineStore } from 'pinia'
import * as ZEGO from 'zego-express-engine-webrtc'

export interface ZegoConfig {
  appID: number
  server: string
  token: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ZegoInstance = any

export const useZegoStore = defineStore('zego', {
  state: () => ({
    zego: null as ZegoInstance | null,
    isInitialized: false,
    isStreaming: false,
    streamID: '',
  }),

  actions: {
    async initZego(config: ZegoConfig) {
      if (this.isInitialized) {
        return
      }

      try {
        // ZEGO SDK 可能使用 default 导出或命名导出
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ZegoExpressEngine = (ZEGO as any).default || (ZEGO as any).ZegoExpressEngine || ZEGO
        this.zego = new ZegoExpressEngine(config.appID, config.server)
        this.isInitialized = true
        return true
      } catch (error) {
        console.error('ZEGO初始化失败:', error)
        return false
      }
    },

    async startStreaming(streamID: string, token: string) {
      if (!this.zego || !this.isInitialized) {
        throw new Error('ZEGO未初始化')
      }

      try {
        await this.zego.loginRoom(streamID, token, { userID: 'user_' + Date.now() })
        this.streamID = streamID
        this.isStreaming = true
        return true
      } catch (error) {
        console.error('开始推流失败:', error)
        return false
      }
    },

    async stopStreaming() {
      if (!this.zego) {
        return
      }

      try {
        await this.zego.logoutRoom()
        this.isStreaming = false
        this.streamID = ''
      } catch (error) {
        console.error('停止推流失败:', error)
      }
    },

    destroy() {
      if (this.zego) {
        this.zego.destroyEngine()
        this.zego = null
        this.isInitialized = false
        this.isStreaming = false
        this.streamID = ''
      }
    },
  },
})

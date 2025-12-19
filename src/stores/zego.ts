import { defineStore } from 'pinia'
import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

export interface ZegoConfig {
  appID: number
  server: string
  token: string
}

export const useZegoStore = defineStore('zego', {
  state: () => ({
    zego: null as ZegoExpressEngine | null,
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

import { defineStore } from 'pinia'

export interface UserInfo {
  id: string
  username: string
  phone?: string
  avatar?: string
  email?: string
  token?: string
}

const USER_INFO_KEY = 'userInfo'
const X_TOKEN_KEY = 'xToken'

export const useUserInfoStore = defineStore('userInfo', {
  state: (): { userInfo: UserInfo | null; isLoggedIn: boolean } => ({
    userInfo: null,
    isLoggedIn: false,
  }),

  getters: {
    xToken: () => {
      return localStorage.getItem(X_TOKEN_KEY) || ''
    },
  },

  actions: {
    setUserInfo(userInfo: UserInfo) {
      this.userInfo = userInfo
      this.isLoggedIn = true

      // 将 userInfo 存储到 localStorage
      localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo))

      // 将 token 存储为 xToken
      if (userInfo.token) {
        localStorage.setItem(X_TOKEN_KEY, userInfo.token)
      }
    },

    clearUserInfo() {
      this.userInfo = null
      this.isLoggedIn = false
      localStorage.removeItem(USER_INFO_KEY)
      localStorage.removeItem(X_TOKEN_KEY)
    },

    // 从 localStorage 恢复用户信息
    restoreUserInfo() {
      const userInfoStr = localStorage.getItem(USER_INFO_KEY)
      const xToken = localStorage.getItem(X_TOKEN_KEY)

      if (userInfoStr && xToken) {
        try {
          const userInfo = JSON.parse(userInfoStr) as UserInfo
          this.userInfo = userInfo
          this.isLoggedIn = true
        } catch {
          // 解析失败，清除无效数据
          this.clearUserInfo()
        }
      } else {
        // 如果没有 userInfo 或 xToken，清除状态
        this.userInfo = null
        this.isLoggedIn = false
      }
    },
  },
})

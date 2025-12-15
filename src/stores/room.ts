import { defineStore } from 'pinia'

export interface RoomInfo {
  roomID: string
  userID: string
  token: string
  isLoggedIn: boolean
}

export const useRoomStore = defineStore('room', {
  state: (): RoomInfo => ({
    roomID: '',
    userID: '',
    token: '',
    isLoggedIn: false,
  }),

  actions: {
    setRoomInfo(info: { roomID: string; userID: string; token: string }) {
      this.roomID = info.roomID
      this.userID = info.userID
      this.token = info.token
      this.isLoggedIn = true
    },

    clearRoomInfo() {
      this.roomID = ''
      this.userID = ''
      this.token = ''
      this.isLoggedIn = false
    },
  },
})

import { defineStore } from 'pinia'

export interface RoomInfo {
  id: string
  roomID: string
  userID: string
  token: string
  isLoggedIn: boolean
}

export const useRoomStore = defineStore('room', {
  state: (): RoomInfo => ({
    id: '',
    roomID: '',
    userID: '',
    token: '',
    isLoggedIn: false,
  }),

  actions: {
    setRoomInfo(info: { id?: string; roomID: string; userID: string; token: string }) {
      if (info.id) {
        this.id = info.id
      }
      this.roomID = info.roomID
      this.userID = info.userID
      this.token = info.token
      this.isLoggedIn = true
    },

    clearRoomInfo() {
      this.id = ''
      this.roomID = ''
      this.userID = ''
      this.token = ''
      this.isLoggedIn = false
    },
  },
})

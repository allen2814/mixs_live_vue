import { defineStore } from 'pinia'

export interface RoomInfo {
  id: string
  roomID: string
  userID: string
  token: string
  userName: string
  isLoggedIn: boolean
}

export const useRoomStore = defineStore('room', {
  state: (): RoomInfo => ({
    id: '',
    roomID: '',
    userID: '',
    token: '',
    userName: '',
    isLoggedIn: false,
  }),

  actions: {
    setRoomInfo(info: {
      id?: string
      roomID: string
      userID: string
      token: string
      userName: string
    }) {
      if (info.id) {
        this.id = info.id
      }
      this.roomID = info.roomID
      this.userID = info.userID
      this.token = info.token
      this.userName = info.userName
      this.isLoggedIn = true
    },

    clearRoomInfo() {
      this.id = ''
      this.roomID = ''
      this.userID = ''
      this.token = ''
      this.userName = ''
      this.isLoggedIn = false
    },
  },
})

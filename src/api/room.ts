import request from '../utils/request'

// 直播间列表项
export interface RoomListItem {
  ID: number
  CreatedAt: string
  UpdatedAt: string
  created_by: number
  updated_by: number
  courseId: number
  anchorId: number
  roomId: number
  roomSessionId: number
  roomRid: string
  roomTitle: string
  roomType: number
  roomAnchorType: number
  roomCoverUrl: string
  roomStatus: number
  roomSort: number
  roomViewerCount: number
  roomMessageCount: number
  liveDuration: number
  liveStartTime: number
  liveEndTime: number
}

// 列表响应
export interface RoomListResponse {
  code: number
  data: RoomListItem[]
  msg: string
}

// 创建直播间响应
export interface CreateRoomResponse {
  code: number
  data: {
    roomID: number
    token: string
    user: {
      userID: string
      userName: string
    }
  }
  msg: string
}

// 获取直播间列表
export const getRoomList = () => {
  return request.get<RoomListResponse>('/live/api/list')
}

// 创建直播间（获取 token）
export const createRoom = (id: number) => {
  return request.post<CreateRoomResponse>('/live/api/create', { id })
}

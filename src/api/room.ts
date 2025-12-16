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

// 获取直播间列表
export const getRoomList = () => {
  return request.get<RoomListResponse>('/live/api/list')
}

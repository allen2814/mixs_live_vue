import request from '@/utils/request'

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

// 获取流信息响应
export interface StreamResponse {
  code: number
  data: {
    streamID: string
    message: string
  }
  msg: string
}

// 获取流信息
export const getStream = (room_id: string | number) => {
  return request.post<StreamResponse>('/live/api/stream', { room_id })
}

// 获取用户状态响应
export interface UserStatusResponse {
  code: number
  data: {
    status: string // 1=允许, 2=禁止
  }
  msg: string
}

// 获取用户状态
export const getUserStatus = (params: { room_id: string; event: string; user_id: string }) => {
  return request.get<UserStatusResponse>('/live/api/user/status', { params })
}

// 更新用户状态请求参数
export interface UpdateUserStatusParams {
  room_id: string
  user_id: string
  event: string
  status: string // 1=允许, 2=禁止
}

// 更新用户状态响应
export interface UpdateUserStatusResponse {
  code: number
  data: any
  msg: string
}

// 更新用户状态
export const updateUserStatus = (params: UpdateUserStatusParams) => {
  return request.post<UpdateUserStatusResponse>('/live/api/user/update', params)
}

// 录制请求参数
export interface RecordParams {
  room_id: string
  status: '1' | '2' // 1=开启录制, 2=关闭录制
  stream_id: string
}

// 录制响应
export interface RecordResponse {
  code: number
  data: any
  msg: string
}

// 控制录制
export const controlRecord = (params: RecordParams) => {
  return request.post<RecordResponse>('/live/api/record', params)
}

// 关闭房间请求参数
export interface CloseRoomParams {
  room_id: string | number
}

// 关闭房间响应
export interface CloseRoomResponse {
  code: number
  data: any
  msg: string
}

// 关闭房间
export const closeRoom = (params: CloseRoomParams) => {
  return request.post<CloseRoomResponse>('/live/api/close', params)
}

// 商品项
export interface ProductItem {
  ID: number | string
  CreatedAt?: string
  UpdatedAt?: string
  created_by?: number
  updated_by?: number
  goods_id?: string | number // 兼容旧字段
  goods_name: string
  goods_cover_url?: string
  goods_stock: number
  goods_price: number
  goods_status?: number | string
  goods_remark?: string
  desc?: string
  course_id?: number
  status?: number | string // 兼容旧字段
  [key: string]: any
}

// 商品列表响应
export interface ProductListResponse {
  code: number
  data: ProductItem[]
  msg: string
}

// 红包项
export interface RedPacketItem {
  ID: number
  CreatedAt?: string
  UpdatedAt?: string
  created_by?: number
  updated_by?: number
  goods_id: number
  redpacket_id?: string | number // 兼容旧字段
  redpacket_name: string
  redpacket_cover_url: string
  redpacket_total_amount: number
  redpacket_total_count?: number
  redpacket_status: number | string
  redpacket_sort?: number
  redpacket_remark?: string
  [key: string]: any
}

// 红包列表响应
export interface RedPacketListResponse {
  code: number
  data: RedPacketItem[]
  msg: string
}

// 获取商品列表（根据房间ID）
export const getGoodsList = (roomId: string | number) => {
  return request.get<ProductListResponse>('/live/api/goods/list', {
    params: { room_id: roomId },
  })
}

// 获取红包列表（根据商品ID筛选）
export const getRedPacketListByGoods = (goodsId: string | number) => {
  return request.get<RedPacketListResponse>('/live/api/goods/redpacket/list', {
    params: { goods_id: goodsId },
  })
}

import { timePartsToSeconds, type TimeParts } from './time'

/**
 * 橱窗配置接口
 */
export interface ShowcaseConfig {
  goods_id: string | number | null
  goods_name: string
  goods_stock: number | null
  goods_price: number | null
  status: number | string | null
  goods_cover_url: string | null
  desc: string | null
}

/**
 * 红包配置接口
 */
export interface RedPacketConfig {
  redpacket_id: string | number | null
  redpacket_name: string
  redpacket_cover_url: string
  redpacket_total_amount: number | null
  redpacket_status: number | string | null
  sendingMethod: string | null
  displayDuration: TimeParts
}

/**
 * 构建商品红包消息 JSON
 * @param params 参数对象
 * @returns 消息 JSON 对象
 */
export function buildProductPacketMessage(params: {
  roomId: string | number
  showcaseConfig: ShowcaseConfig
  redPacketConfig: RedPacketConfig
  isOnShelf?: boolean
  isRedPacketSent?: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
}): Record<string, any> {
  const { roomId, showcaseConfig, redPacketConfig, isOnShelf, isRedPacketSent } = params

  // 构建基础消息 JSON
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const messageJson: Record<string, any> = {
    event: 'product_packet',
    room_id: String(roomId),
    // 橱窗配置
    goods_id: showcaseConfig.goods_id,
    goods_name: showcaseConfig.goods_name || '',
    goods_stock: showcaseConfig.goods_stock || 0,
    goods_price:
      showcaseConfig.goods_price != null ? Number(showcaseConfig.goods_price) + 0.0 : 0.0,
    goods_cover_url: showcaseConfig.goods_cover_url || '',
    desc: showcaseConfig.desc || '',
    // 红包配置
    redpacket_id: redPacketConfig.redpacket_id,
    redpacket_name: redPacketConfig.redpacket_name || '',
    redpacket_cover_url: redPacketConfig.redpacket_cover_url || '',
    redpacket_total_amount: redPacketConfig.redpacket_total_amount || 0,
    display_duration: timePartsToSeconds(redPacketConfig.displayDuration),
  }

  // 根据 isOnShelf 判断 status
  if (isOnShelf !== undefined) {
    // handleToggleShelf 场景：上架时传'1'，下架时传'2'
    messageJson.status = isOnShelf ? '2' : '1'
  } else {
    // handleToggleRedPacket 场景：保持原有 status
    messageJson.status = showcaseConfig.status
  }

  // 根据场景判断 redpacket_status
  if (isOnShelf !== undefined) {
    // handleToggleShelf 场景
    if (isOnShelf) {
      // 商品下架，红包也要下架，传'2'
      messageJson.redpacket_status = '2'
    } else {
      // 商品上架
      if (redPacketConfig.sendingMethod === 'immediate') {
        // 自动发送，传'1'
        messageJson.redpacket_status = '1'
      } else {
        // 手动发送，传'2'
        messageJson.redpacket_status = '2'
      }
    }
  } else if (isRedPacketSent !== undefined) {
    // handleToggleRedPacket 场景：发送红包时传'1'，撤销时传'2'
    messageJson.redpacket_status = isRedPacketSent ? '2' : '1'
  }
  console.log(messageJson, 'messageJson')

  return messageJson
}

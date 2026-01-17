<template>
  <a-layout-sider class="right-sider" width="420" theme="dark" :collapsible="false">
    <!-- 顶部标签和按钮 -->
    <div class="sider-header">
      <a-tabs
        v-model:active-key="activeTab"
        size="small"
        class="preview-tabs"
        :tab-bar-style="{ margin: 0 }"
      >
        <a-tab-pane key="message" tab="房间消息" />
        <a-tab-pane key="marketing" tab="营销配置" />
        <a-tab-pane key="audience" tab="观众" />
        <a-tab-pane key="preview" tab="推流预览" />
      </a-tabs>
    </div>

    <!-- 主内容区 -->
    <div class="sider-content">
      <a-tabs v-model:active-key="activeTab" :render-tab-bar="() => null" class="hidden-tabs">
        <!-- 房间消息内容 -->
        <a-tab-pane key="message" class="message-tab-pane">
          <div class="message-section">
            <!-- 消息列表 -->
            <div ref="messageListRef" class="message-list">
              <div
                v-for="(msg, index) in messageList"
                :key="index"
                :class="['message-item', msg.isOwn ? 'message-own' : 'message-other']"
              >
                <div class="message-header">
                  <span class="message-user" :title="msg.userName">
                    {{ formatUserName(msg.userName) }}
                  </span>
                  <span class="message-time">{{ msg.time }}</span>
                </div>
                <div class="message-content">{{ msg.content }}</div>
              </div>
              <div v-if="messageList.length === 0" class="message-empty">
                <a-empty
                  description="暂无消息"
                  :image-style="{ height: '60px' }"
                  class="empty-message"
                />
              </div>
            </div>

            <!-- 发送消息输入框 -->
            <div class="message-input-section">
              <a-input
                v-model:value="messageInput"
                placeholder="输入消息..."
                class="message-input"
                :disabled="!isLoggedIn"
                @press-enter="handleSendMessage"
              />
              <a-button
                type="primary"
                class="message-send-btn"
                :disabled="!isLoggedIn || !messageInput.trim()"
                @click="handleSendMessage"
              >
                发送
              </a-button>
            </div>
          </div>
        </a-tab-pane>

        <!-- 营销配置内容 -->
        <a-tab-pane key="marketing">
          <div class="marketing-section">
            <!-- 橱窗配置和红包配置合并 -->
            <div class="config-module">
              <h4 class="module-title">橱窗配置</h4>
              <div class="config-content">
                <div class="config-item">
                  <label class="config-label">关联商品</label>
                  <a-select
                    :value="showcaseConfig.goods_id ? String(showcaseConfig.goods_id) : null"
                    allow-clear
                    placeholder="请选择商品"
                    class="config-input"
                    :options="productOptions"
                    @change="handleProductChange"
                  />
                </div>
                <div class="config-item">
                  <label class="config-label">商品名称（可修改）</label>
                  <a-input
                    v-model:value="showcaseConfig.goods_name"
                    placeholder="请输入商品名称"
                    class="config-input"
                  />
                </div>
                <div class="config-item">
                  <label class="config-label">库存</label>
                  <a-input-number
                    v-model:value="showcaseConfig.goods_stock"
                    :min="0"
                    placeholder="请输入库存"
                    class="config-input"
                    style="width: 100%"
                    addon-after="个"
                  />
                </div>
              </div>
            </div>

            <!-- 红包配置 -->
            <div class="config-module">
              <h4 class="module-title">红包配置</h4>
              <div class="config-content">
                <div class="config-item">
                  <label class="config-label">关联红包</label>
                  <a-select
                    :value="
                      redPacketConfig.redpacket_id ? String(redPacketConfig.redpacket_id) : null
                    "
                    placeholder="请选择红包"
                    class="config-input"
                    :options="redPacketOptions"
                    allow-clear
                    @change="handleRedPacketChange"
                  />
                </div>
                <div class="config-item">
                  <label class="config-label">发送方式</label>
                  <a-select
                    v-model:value="redPacketConfig.sendingMethod"
                    placeholder="请选择发送方式"
                    class="config-input"
                    :options="sendingMethodOptions"
                  />
                </div>
                <div class="config-item">
                  <label class="config-label">展示时长</label>
                  <a-input-number
                    v-model:value="redPacketConfig.displayDuration"
                    :min="1"
                    placeholder="请输入展示时长（秒）"
                    class="config-input"
                    style="width: 100%"
                    addon-after="秒"
                  />
                </div>
              </div>
            </div>

            <!-- 操作按钮区域 -->
            <div class="config-actions">
              <a-button
                type="primary"
                :danger="isOnShelf"
                class="action-btn"
                @click="handleToggleShelf"
              >
                {{ isOnShelf ? '下架' : '上架' }}
              </a-button>
              <a-button
                v-if="redPacketConfig.sendingMethod === 'manual'"
                type="primary"
                :danger="isRedPacketSent"
                class="action-btn"
                @click="handleToggleRedPacket"
              >
                {{ isRedPacketSent ? '撤销红包' : '红包发送' }}
              </a-button>
            </div>
          </div>
        </a-tab-pane>

        <!-- 观众榜单内容 -->
        <a-tab-pane key="audience">
          <div class="audience-section">
            <div class="audience-header">
              <div class="audience-title-wrapper">
                <h4 class="audience-title">在线观众</h4>
                <span class="audience-count">({{ audienceList.length }})</span>
              </div>
              <a-button type="text" size="small" class="icon-btn" @click="handleRefreshAudience">
                <template #icon>
                  <ReloadOutlined />
                </template>
              </a-button>
            </div>
            <div class="audience-content">
              <div v-if="audienceList.length === 0" class="audience-empty">
                <a-empty
                  description="暂无观众"
                  :image-style="{ height: '60px' }"
                  class="empty-audience"
                />
              </div>
              <div v-else class="audience-list">
                <!-- 表头 -->
                <div class="audience-header-row">
                  <span class="header-label">用户名</span>
                  <span class="header-label">是否禁言</span>
                </div>
                <!-- 用户列表 -->
                <div
                  v-for="(audience, index) in audienceList"
                  :key="audience.userID || index"
                  class="audience-item"
                >
                  <a-avatar :size="32" class="audience-avatar">
                    <template #icon>
                      <UserOutlined />
                    </template>
                  </a-avatar>
                  <span class="audience-name" :title="audience.userName">
                    {{ formatUserName(audience.userName || audience.userID) }}
                  </span>
                  <div class="audience-actions">
                    <a-switch
                      :checked="audience.isBlocked || false"
                      size="small"
                      class="mute-switch"
                      @change="(checked: boolean) => handleBlockToggle(audience.userID, checked)"
                    >
                      <template #checkedChildren>禁言</template>
                      <template #unCheckedChildren>不禁言</template>
                    </a-switch>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-tab-pane>
        <!-- 推流预览内容 -->
        <a-tab-pane key="preview">
          <!-- 当前直播推流画面 -->
          <div v-if="false" class="preview-section">
            <h4 class="section-subtitle">当前直播推流画面</h4>
            <div class="preview-video">
              <a-empty
                v-if="!isStreaming"
                :image="Empty.PRESENTED_IMAGE_SIMPLE"
                description="未开始直播"
                :image-style="{ height: '48px' }"
              />
              <div v-else class="streaming-placeholder"></div>
            </div>
          </div>

          <!-- 当前直播推流音频 -->
          <div class="preview-section">
            <h4 class="section-subtitle">当前直播推流音频</h4>
            <div class="audio-section">
              <div class="audio-header">
                <p class="audio-status">{{ audioStatusText }}</p>
                <a-switch
                  v-model:checked="isSoundLevelMonitoring"
                  size="large"
                  @change="handleSoundLevelToggle"
                >
                  <template #checkedChildren>开启</template>
                  <template #unCheckedChildren>关闭</template>
                </a-switch>
              </div>
              <!-- 音频电平表 -->
              <div class="audio-meter">
                <div
                  v-for="(level, index) in soundLevels"
                  :key="index"
                  class="audio-bar"
                  :class="getBarClass(level)"
                  :style="{ height: `${level}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- 扬声器 -->
          <div class="preview-section">
            <h4 class="section-subtitle">扬声器</h4>
            <div class="speaker-section">
              <div class="speaker-header">
                <a-space>
                  <div class="flex items-center gap-2">
                    <SoundOutlined class="white-icon" />
                    <span class="text-white">扩音器</span>
                  </div>
                </a-space>
              </div>
              <a-slider
                :value="props.volume"
                :min="0"
                :max="100"
                :tooltip-formatter="(val: number) => `${val}%`"
                class="volume-slider"
                @update:value="(val: number) => emit('update:volume', val)"
              />
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </a-layout-sider>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed, onUnmounted } from 'vue'
import { ReloadOutlined, SoundOutlined, UserOutlined } from '@ant-design/icons-vue'
import { Empty, message, Modal } from 'ant-design-vue'
import { useRoomStore } from '@/stores/room'
import {
  getUserStatus,
  updateUserStatus,
  getGoodsList,
  getRedPacketListByGoods,
  type UserStatusResponse,
  type UpdateUserStatusResponse,
  type ProductItem,
  type RedPacketItem,
} from '@/api/room'

interface MessageItem {
  userName: string
  content: string
  time: string
  isOwn: boolean
}

interface AudienceItem {
  userID: string
  userName: string
  avatar?: string
  isBlocked?: boolean
}

interface Props {
  isStreaming: boolean
  volume: number
}

interface Emits {
  (e: 'update:volume', value: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const roomStore = useRoomStore()
const activeTab = ref<'preview' | 'message' | 'audience' | 'marketing'>('message')
const messageList = ref<MessageItem[]>([])
const messageInput = ref('')
const messageListRef = ref<HTMLElement | null>(null)
const audienceList = ref<AudienceItem[]>([])

// 营销配置相关
interface ShowcaseConfig {
  goods_id: string | number | null
  goods_name: string
  goods_stock: number | null
  goods_price: number | null
  status: number | string | null
}

interface RedPacketConfig {
  redpacket_id: string | number | null
  redpacket_name: string
  redpacket_cover_url: string
  redpacket_total_amount: number | null
  redpacket_status: number | string | null
  sendingMethod: string | null
  displayDuration: number | null
}

const showcaseConfig = ref<ShowcaseConfig>({
  goods_id: null,
  goods_name: '',
  goods_stock: null,
  goods_price: null,
  status: null,
})

const redPacketConfig = ref<RedPacketConfig>({
  redpacket_id: null,
  redpacket_name: '',
  redpacket_cover_url: '',
  redpacket_total_amount: null,
  redpacket_status: null,
  sendingMethod: null,
  displayDuration: null,
})

// 选项数据（保存完整数据以便自动填充）
const productOptions = ref<Array<{ label: string; value: string; data: ProductItem }>>([])
const productDataMap = ref<Map<string, ProductItem>>(new Map())

const redPacketOptions = ref<Array<{ label: string; value: string; data: RedPacketItem }>>([])
const redPacketDataMap = ref<Map<string, RedPacketItem>>(new Map())

// 获取商品列表
const fetchProductList = async () => {
  if (!roomStore.roomID) {
    console.error('房间ID不存在')
    return
  }
  try {
    const response = (await getGoodsList(roomStore.roomID)) as unknown as {
      code: number
      data: ProductItem[]
      msg: string
    }
    if (response.code === 0 && response.data) {
      productDataMap.value.clear()
      productOptions.value = response.data.map((item: ProductItem) => {
        const id = String(item.goods_id)
        const name = item.goods_name
        productDataMap.value.set(id, item)
        return {
          label: name,
          value: id,
          data: item,
        }
      })
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
  }
}

// 获取红包列表（根据商品筛选）
const fetchRedPacketList = async (productId: string | number | null) => {
  if (!productId) {
    redPacketOptions.value = []
    redPacketDataMap.value.clear()
    return
  }
  try {
    const response = (await getRedPacketListByGoods(productId)) as unknown as {
      code: number
      data: RedPacketItem[]
      msg: string
    }
    if (response.code === 0 && response.data) {
      redPacketDataMap.value.clear()
      redPacketOptions.value = response.data.map((item: RedPacketItem) => {
        const id = String(item.redpacket_id)
        const name = item.redpacket_name
        redPacketDataMap.value.set(id, item)
        return {
          label: name,
          value: id,
          data: item,
        }
      })
    } else {
      redPacketOptions.value = []
      redPacketDataMap.value.clear()
    }
  } catch (error) {
    console.error('获取红包列表失败:', error)
    redPacketOptions.value = []
    redPacketDataMap.value.clear()
  }
}

// 处理商品选择变化，自动填充商品名称和库存
const handleProductChange = (value: string | null) => {
  if (!value) {
    // 清空商品信息
    showcaseConfig.value.goods_id = null
    showcaseConfig.value.goods_name = ''
    showcaseConfig.value.goods_stock = null
    showcaseConfig.value.goods_price = null
    showcaseConfig.value.status = null
    // 清空红包选项
    redPacketConfig.value.redpacket_id = null
    redPacketConfig.value.redpacket_name = ''
    redPacketConfig.value.redpacket_cover_url = ''
    redPacketConfig.value.redpacket_total_amount = null
    redPacketConfig.value.redpacket_status = null
    fetchRedPacketList(null)
    return
  }

  const product = productDataMap.value.get(value)
  if (product) {
    showcaseConfig.value.goods_id = product.goods_id
    showcaseConfig.value.goods_name = product.goods_name
    showcaseConfig.value.goods_stock = product.goods_stock
    showcaseConfig.value.goods_price = product.goods_price
    showcaseConfig.value.status = product.status
    // 重新获取红包列表
    fetchRedPacketList(product.goods_id)
  }
}

// 处理红包选择变化，自动填充红包信息
const handleRedPacketChange = (value: string | null) => {
  if (!value) {
    // 清空红包信息
    redPacketConfig.value.redpacket_id = null
    redPacketConfig.value.redpacket_name = ''
    redPacketConfig.value.redpacket_cover_url = ''
    redPacketConfig.value.redpacket_total_amount = null
    redPacketConfig.value.redpacket_status = null
    return
  }

  const redPacket = redPacketDataMap.value.get(value)
  if (redPacket) {
    redPacketConfig.value.redpacket_id = redPacket.redpacket_id
    redPacketConfig.value.redpacket_name = redPacket.redpacket_name
    redPacketConfig.value.redpacket_cover_url = redPacket.redpacket_cover_url
    redPacketConfig.value.redpacket_total_amount = redPacket.redpacket_total_amount
    redPacketConfig.value.redpacket_status = redPacket.redpacket_status
  }
}

const sendingMethodOptions = ref<Array<{ label: string; value: string }>>([
  { label: '立即发送', value: 'immediate' },
  { label: '手动发送', value: 'manual' },
])

// 上架/下架状态
const isOnShelf = ref(false)

// 红包发送状态
const isRedPacketSent = ref(false)

// 计算属性：检查是否可以点击上架按钮
// 需要填写：关联商品、红包发送方式、关联红包、展示时长
const canToggleShelf = computed(() => {
  return (
    !!showcaseConfig.value.goods_id &&
    !!redPacketConfig.value.sendingMethod &&
    !!redPacketConfig.value.redpacket_id &&
    !!redPacketConfig.value.displayDuration &&
    redPacketConfig.value.displayDuration > 0
  )
})

// 计算属性：检查是否可以点击红包发送按钮
// 需要填写：关联商品、红包发送方式、关联红包、展示时长
const canSendRedPacket = computed(() => {
  return (
    !!showcaseConfig.value.goods_id &&
    !!redPacketConfig.value.sendingMethod &&
    !!redPacketConfig.value.redpacket_id &&
    !!redPacketConfig.value.displayDuration &&
    redPacketConfig.value.displayDuration > 0
  )
})

// 处理上架/下架切换
const handleToggleShelf = async () => {
  // 检查是否满足条件
  if (!canToggleShelf.value) {
    message.warning('请先填写关联商品、红包发送方式、关联红包和展示时长')
    return
  }

  const action = isOnShelf.value ? '下架' : '上架'
  Modal.confirm({
    title: `确认${action}`,
    content: `确定要${action}吗？`,
    okText: '确定',
    cancelText: '取消',
    async onOk() {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const zg = (window as any).zg
        if (!zg || !currentRoomID.value) {
          message.error('ZEGO 引擎未初始化或房间ID不存在')
          return
        }

        // 构建消息 JSON，包含所有配置字段
        const messageJson = {
          event: isOnShelf.value ? 'product_off_shelf' : 'product_on_shelf',
          room_id: String(currentRoomID.value),
          // 橱窗配置
          goods_id: showcaseConfig.value.goods_id,
          goods_name: showcaseConfig.value.goods_name || '',
          goods_stock: showcaseConfig.value.goods_stock || 0,
          goods_price: showcaseConfig.value.goods_price || 0,
          status: showcaseConfig.value.status,
          // 红包配置
          redpacket_id: redPacketConfig.value.redpacket_id,
          redpacket_name: redPacketConfig.value.redpacket_name || '',
          redpacket_cover_url: redPacketConfig.value.redpacket_cover_url || '',
          redpacket_total_amount: redPacketConfig.value.redpacket_total_amount || 0,
          redpacket_status: redPacketConfig.value.redpacket_status,
          sending_method: redPacketConfig.value.sendingMethod,
          display_duration: redPacketConfig.value.displayDuration,
        }
        const messageJsonString = JSON.stringify(messageJson)

        // 发送广播消息
        await zg.sendBroadcastMessage(currentRoomID.value, messageJsonString)

        isOnShelf.value = !isOnShelf.value
        // 如果选择立即发送且上架，自动发送红包
        if (isOnShelf.value && redPacketConfig.value.sendingMethod === 'immediate') {
          isRedPacketSent.value = true
          message.success(`${action}成功，红包已自动发送`)
        } else {
          message.success(`${action}成功`)
        }
      } catch (error) {
        console.error('上架/下架操作失败:', error)
        message.error(`${action}失败，请重试`)
      }
    },
  })
}

// 处理红包发送/撤销
const handleToggleRedPacket = async () => {
  // 检查是否满足条件
  if (!canSendRedPacket.value) {
    message.warning('请先填写关联商品、红包发送方式、关联红包和展示时长')
    return
  }

  const action = isRedPacketSent.value ? '撤销红包' : '发送红包'
  Modal.confirm({
    title: `确认${action}`,
    content: `确定要${action}吗？`,
    okText: '确定',
    cancelText: '取消',
    async onOk() {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const zg = (window as any).zg
        if (!zg || !currentRoomID.value) {
          message.error('ZEGO 引擎未初始化或房间ID不存在')
          return
        }

        // 构建消息 JSON，包含所有配置字段
        const messageJson = {
          event: isRedPacketSent.value ? 'red_packet_revoke' : 'red_packet_send',
          room_id: String(currentRoomID.value),
          // 橱窗配置
          goods_id: showcaseConfig.value.goods_id,
          goods_name: showcaseConfig.value.goods_name || '',
          goods_stock: showcaseConfig.value.goods_stock || 0,
          goods_price: showcaseConfig.value.goods_price || 0,
          status: showcaseConfig.value.status,
          // 红包配置
          redpacket_id: redPacketConfig.value.redpacket_id,
          redpacket_name: redPacketConfig.value.redpacket_name || '',
          redpacket_cover_url: redPacketConfig.value.redpacket_cover_url || '',
          redpacket_total_amount: redPacketConfig.value.redpacket_total_amount || 0,
          redpacket_status: redPacketConfig.value.redpacket_status,
          sending_method: redPacketConfig.value.sendingMethod,
          display_duration: redPacketConfig.value.displayDuration,
        }
        const messageJsonString = JSON.stringify(messageJson)
        console.log(messageJsonString)

        // 发送广播消息
        await zg.sendBroadcastMessage(currentRoomID.value, messageJsonString)

        isRedPacketSent.value = !isRedPacketSent.value
        message.success(`${action}成功`)
      } catch (error) {
        console.error('红包发送/撤销操作失败:', error)
        message.error(`${action}失败，请重试`)
      }
    },
  })
}

const isLoggedIn = computed(() => roomStore.isLoggedIn)
const currentRoomID = computed(() => roomStore.roomID)
const currentUserID = computed(() => roomStore.userID)

// 从 props 中解构，以便在模板中使用
const { isStreaming } = props

// 声浪监听相关
const isSoundLevelMonitoring = ref(false)
const soundLevels = ref<number[]>(Array(20).fill(0)) // 20 条声浪条
const audioStatusText = ref('未检测到音频设备')
let soundLevelUpdateTimer: number | null = null

// 格式化时间
const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

// 格式化用户名，超过10位显示...
const formatUserName = (userName: string): string => {
  if (!userName) return ''
  if (userName.length > 10) {
    return userName.substring(0, 10) + '...'
  }
  return userName
}

// 添加消息到列表
const addMessage = (message: MessageItem) => {
  messageList.value.push(message)
  // 自动滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// 滚动到底部
const scrollToBottom = () => {
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight
  }
}

// 发送消息
const handleSendMessage = async () => {
  if (!messageInput.value.trim() || !isLoggedIn.value) {
    return
  }

  const message = messageInput.value.trim()
  const messageJson = {
    event: 'user_message',
    message_category: 2,
    room_id: String(currentRoomID.value),
    user_id: String(currentUserID.value),
    user_name: roomStore.userName,
    stream_id: '',
    content: String(message),
    avatar: 'https://oss-api-user.zuidie.net/default-avatar.png',
  }
  const messageJsonString = JSON.stringify(messageJson)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  try {
    // 使用 sendBroadcastMessage 发送广播消息
    const result = await zg.sendBroadcastMessage(currentRoomID.value, messageJsonString)
    if (result.errorCode === 0) {
      // 发送成功后，立即在本地显示消息
      addMessage({
        userName: roomStore.userName,
        content: message,
        time: formatTime(Date.now()),
        isOwn: true,
      })
      messageInput.value = ''
    } else {
      console.error('发送消息失败:', result)
    }
  } catch (error) {
    console.error('发送消息失败:', error)
  }
}

// 解析消息 JSON 字符串
const parseMessageJson = (
  messageStr: string
): {
  content: string
  userName: string
  userID: string
} | null => {
  try {
    const messageJson = JSON.parse(messageStr)
    return {
      content: messageJson.content || '',
      userName: messageJson.user_name || '',
      userID: messageJson.user_id || '',
    }
  } catch {
    // 如果不是 JSON 格式，返回原始消息
    return null
  }
}

// 初始化消息监听
const initMessageListeners = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  // 接收广播消息
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  zg.on('IMRecvBroadcastMessage', (_roomID: string, messageInfo: any[]) => {
    for (let i = 0; i < messageInfo.length; i++) {
      const msg = messageInfo[i]
      const rawMessage = msg.message || ''

      // 尝试解析 JSON 格式的消息
      const parsedMessage = parseMessageJson(rawMessage)

      let messageContent = rawMessage
      let messageUserName = msg.fromUser?.userName || '未知用户'
      let messageUserID = msg.fromUser?.userID || ''

      // 如果解析成功，使用解析后的数据
      if (parsedMessage) {
        messageContent = parsedMessage.content
        messageUserName = parsedMessage.userName || messageUserName
        messageUserID = parsedMessage.userID || messageUserID
      }

      const isOwnMessage =
        messageUserID === currentUserID.value || msg.fromUser?.userID === currentUserID.value

      // 检查是否已存在相同的消息（避免重复添加自己刚发送的消息）
      const existingMsg = messageList.value.find(
        m =>
          m.content === messageContent &&
          m.userName === messageUserName &&
          Math.abs(
            new Date(msg.sendTime || Date.now()).getTime() -
              new Date('2000-01-01 ' + m.time).getTime()
          ) < 5000
      )
      if (!existingMsg) {
        addMessage({
          userName: messageUserName,
          content: messageContent,
          time: formatTime(msg.sendTime || Date.now()),
          isOwn: isOwnMessage,
        })
      }
    }
  })

  // 接收弹幕消息
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  zg.on('IMRecvBarrageMessage', (_roomID: string, chatData: any[]) => {
    for (let i = 0; i < chatData.length; i++) {
      const msg = chatData[i]
      const msgUserID = msg.fromUser?.userID || ''
      const isOwnMessage = msgUserID === currentUserID.value
      // 检查是否已存在相同的消息（避免重复添加自己刚发送的消息）
      const existingMsg = messageList.value.find(
        m =>
          m.content === msg.message &&
          m.userName === (msg.fromUser?.userName || msgUserID) &&
          Math.abs(
            new Date(msg.sendTime || Date.now()).getTime() -
              new Date('2000-01-01 ' + m.time).getTime()
          ) < 5000
      )
      if (!existingMsg) {
        addMessage({
          userName: msg.fromUser?.userName || msgUserID || '未知用户',
          content: msg.message || '',
          time: formatTime(msg.sendTime || Date.now()),
          isOwn: isOwnMessage,
        })
      }
    }
  })
}

// 获取用户状态
const fetchUserStatus = async (userID: string, user: AudienceItem) => {
  if (!currentRoomID.value) {
    return
  }

  try {
    const response = (await getUserStatus({
      room_id: String(currentRoomID.value),
      event: 'user_muted',
      user_id: userID,
    })) as unknown as UserStatusResponse

    if (response.code === 0 && response.data) {
      // status: 1=允许, 2=禁止
      // isBlocked: true=禁止, false=允许
      user.isBlocked = response.data.status === '2'
    }
  } catch (error) {
    console.error('获取用户状态失败:', error)
  }
}

// 处理屏蔽切换
const handleBlockToggle = async (userID: string, blocked: boolean) => {
  const audience = audienceList.value.find(a => a.userID === userID)
  if (!audience || !currentRoomID.value) {
    return
  }

  // status: 1=允许, 2=禁止
  const status = blocked ? '2' : '1'

  try {
    // 调用接口更新用户状态
    const response = (await updateUserStatus({
      room_id: String(currentRoomID.value),
      user_id: userID,
      event: 'user_muted',
      status: status,
    })) as unknown as UpdateUserStatusResponse

    if (response.code === 0) {
      // 更新本地状态
      audience.isBlocked = blocked

      // 发送广播消息
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const zg = (window as any).zg
      if (zg) {
        try {
          const messageJson = {
            event: 'user_muted',
            user_id: userID,
            status: status,
            room_id: String(currentRoomID.value),
          }
          const messageJsonString = JSON.stringify(messageJson)
          const toUserIDList = [userID]
          await zg.sendCustomCommand(currentRoomID.value, messageJsonString, toUserIDList)
        } catch (error) {
          console.error('发送广播消息失败:', error)
        }
      }
    } else {
      // 如果接口调用失败，恢复 switch 状态
      audience.isBlocked = !blocked
      message.error(response.msg || '更新用户状态失败')
    }
  } catch (error) {
    // 如果接口调用失败，恢复 switch 状态
    audience.isBlocked = !blocked
    console.error('更新用户状态失败:', error)
    message.error('更新用户状态失败')
  }
}

// 刷新观众列表
const handleRefreshAudience = async () => {
  // 刷新时，为现有观众列表中的每个用户重新获取状态
  // 用户列表的更新通过 roomUserUpdate 事件来维护
  try {
    // 为每个用户获取状态
    for (const user of audienceList.value) {
      await fetchUserStatus(user.userID, user)
    }
  } catch (error) {
    console.error('刷新观众列表失败:', error)
  }
}

// 初始化观众监听
const initAudienceListeners = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  // 监听房间用户更新（用户进入/离开）
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  zg.on('roomUserUpdate', (_roomID: string, updateType: string, userList: any[]) => {
    try {
      if (!userList || !Array.isArray(userList)) {
        return
      }

      if (updateType === 'ADD') {
        // 用户进入：添加新用户
        for (let i = 0; i < userList.length; i++) {
          const user = userList[i]
          // 排除自己
          if (user.userID !== currentUserID.value) {
            const existingUser = audienceList.value.find(a => a.userID === user.userID)
            if (!existingUser) {
              // 先添加用户，默认状态为 false
              const newUser = {
                userID: user.userID,
                userName: user.userName || user.userID,
                avatar: user.avatar,
                isBlocked: false,
              }
              audienceList.value.push(newUser)

              // 调用接口获取用户状态
              fetchUserStatus(user.userID, newUser)
            }
          }
        }
      } else if (updateType === 'DELETE') {
        // 用户离开：删除用户
        for (let i = 0; i < userList.length; i++) {
          const user = userList[i]
          const index = audienceList.value.findIndex(a => a.userID === user.userID)
          if (index > -1) {
            audienceList.value.splice(index, 1)
          }
        }
      }
    } catch (error) {
      console.error('更新观众列表失败:', error)
    }
  })

  // 初始化时获取当前房间的用户列表
  handleRefreshAudience()
}

// 获取声浪条的颜色类
const getBarClass = (level: number): string => {
  if (level === 0) {
    return 'audio-bar-inactive'
  }
  // 前 40% 为绿色，中间 40% 为黄色，后 20% 为红色
  const maxLevel = 100
  const percentage = (level / maxLevel) * 100
  if (percentage <= 40) {
    return 'audio-bar-green'
  } else if (percentage <= 80) {
    return 'audio-bar-yellow'
  } else {
    return 'audio-bar-red'
  }
}

// 开启/关闭声浪监听
const handleSoundLevelToggle = (checked: boolean) => {
  if (checked) {
    startSoundLevelMonitoring()
  } else {
    stopSoundLevelMonitoring()
  }
}

// 开始声浪监听
const startSoundLevelMonitoring = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    audioStatusText.value = 'ZEGO 引擎未初始化'
    return
  }

  try {
    // 启动音频电平监听（如果 API 存在）
    if (zg.startSoundLevelMonitor) {
      zg.startSoundLevelMonitor(1000) // 每 1000ms 更新一次
    }

    // 监听音频电平更新
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    zg.on('onCapturedSoundLevelUpdate', (soundLevel: any) => {
      // soundLevel 可能是一个数字或对象
      let level = 0
      if (typeof soundLevel === 'number') {
        level = soundLevel
      } else if (soundLevel?.soundLevel !== undefined) {
        level = soundLevel.soundLevel
      }

      // 转换为 0-100 的范围
      level = Math.min(100, Math.max(0, level || 0))

      // 更新所有声浪条的高度
      // 根据声音大小动态调整每个条的高度，形成波浪效果
      const barCount = soundLevels.value.length
      const activeBars = Math.floor((level / 100) * barCount)

      for (let i = 0; i < barCount; i++) {
        if (i < activeBars) {
          // 激活的条：根据位置计算高度（中间高，两边低，形成波浪效果）
          const position = i / barCount // 0 到 1
          const centerDistance = Math.abs(position - 0.5) * 2 // 0 到 1，中心为 0
          const baseHeight = (1 - centerDistance * 0.3) * 100 // 中心最高，两边稍低
          // 根据声音大小和位置计算最终高度
          const height = baseHeight * (1 - ((activeBars - i) / activeBars) * 0.5)
          soundLevels.value[i] = Math.max(15, height) // 最小高度 15%
        } else {
          // 未激活的条
          soundLevels.value[i] = 0
        }
      }

      audioStatusText.value = `声浪监听中 (${Math.round(level)})`
    })

    audioStatusText.value = '声浪监听已开启'
  } catch (error) {
    console.error('启动声浪监听失败:', error)
    audioStatusText.value = '启动声浪监听失败'
  }
}

// 停止声浪监听
const stopSoundLevelMonitoring = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  try {
    // 停止音频电平监听（如果 API 存在）
    if (zg.stopSoundLevelMonitor) {
      zg.stopSoundLevelMonitor()
    }

    // 移除监听
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    zg.off('onCapturedSoundLevelUpdate')

    // 重置所有声浪条
    soundLevels.value = Array(20).fill(0)
    audioStatusText.value = '声浪监听已关闭'
  } catch (error) {
    console.error('停止声浪监听失败:', error)
  }
}

// 监听登录状态，初始化消息监听
watch(
  () => roomStore.isLoggedIn,
  isLoggedIn => {
    if (isLoggedIn) {
      initMessageListeners()
      initAudienceListeners()
      // 获取商品列表
      fetchProductList()
    } else {
      messageList.value = []
      audienceList.value = []
      // 如果未登录，停止声浪监听
      if (isSoundLevelMonitoring.value) {
        stopSoundLevelMonitoring()
        isSoundLevelMonitoring.value = false
      }
      // 清空商品和红包选项
      productOptions.value = []
      redPacketOptions.value = []
    }
  },
  { immediate: true }
)

// 监听发送方式变化
watch(
  () => redPacketConfig.value.sendingMethod,
  (newMethod, oldMethod) => {
    // 如果从手动发送切换到立即发送，且已上架，自动发送红包
    if (oldMethod === 'manual' && newMethod === 'immediate' && isOnShelf.value) {
      isRedPacketSent.value = true
    }
    // 如果从立即发送切换到手动发送，保持当前红包发送状态不变
  }
)

// 监听关联商品变化（已在 handleProductChange 中处理，这里保留以防其他地方需要）
watch(
  () => showcaseConfig.value.goods_id,
  (newProductId, oldProductId) => {
    // 当关联商品变化时，清空当前选择的红包并重新获取红包列表
    if (newProductId !== oldProductId) {
      redPacketConfig.value.redpacket_id = null
      redPacketConfig.value.redpacket_name = ''
      redPacketConfig.value.redpacket_cover_url = ''
      redPacketConfig.value.redpacket_total_amount = null
      redPacketConfig.value.redpacket_status = null
      fetchRedPacketList(newProductId)
    }
  }
)

// 组件卸载时清理
onUnmounted(() => {
  if (isSoundLevelMonitoring.value) {
    stopSoundLevelMonitoring()
  }
  if (soundLevelUpdateTimer) {
    clearInterval(soundLevelUpdateTimer)
    soundLevelUpdateTimer = null
  }
})
</script>

<style scoped lang="css">
.right-sider {
  background: #1a1f2e !important;
  border-left: 1px solid #2a2f3e;
}

.sider-header {
  padding: 16px;
  border-bottom: 1px solid #2a2f3e;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-tabs :deep(.ant-tabs-tab) {
  color: #8c8c8c;
  padding: 4px 12px;
}

.preview-tabs :deep(.ant-tabs-tab-active) {
  color: #1890ff;
}

.preview-tabs :deep(.ant-tabs-ink-bar) {
  background: #1890ff;
}

.sider-content {
  padding: 16px;
  height: calc(100% - 73px);
  overflow-y: auto;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.sider-content::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.hidden-tabs :deep(.ant-tabs-nav) {
  display: none;
}

.hidden-tabs :deep(.ant-tabs-content-holder) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.hidden-tabs :deep(.ant-tabs-content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.hidden-tabs :deep(.ant-tabs-tabpane) {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.message-tab-pane {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.preview-section {
  margin-bottom: 24px;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
}

.preview-video {
  background: #252a3a;
  border-radius: 8px;
  aspect-ratio: 16/9;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.streaming-placeholder {
  width: 100%;
  height: 100%;
  background: #2f3545;
  border-radius: 8px;
}

.audio-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.audio-status {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
}

.refresh-btn {
  width: fit-content;
  background: #252a3a;
  border-color: #2a2f3e;
  color: #fff;
}

.audio-meter {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 24px;
  margin-top: 8px;
}

.audio-bar {
  width: 4px;
  border-radius: 2px;
  min-height: 4px;
}

.audio-bar-inactive {
  background: #2a2f3e;
}

.audio-bar-green {
  background: #52c41a;
  box-shadow: 0 0 4px rgba(82, 196, 26, 0.5);
}

.audio-bar-yellow {
  background: #faad14;
  box-shadow: 0 0 4px rgba(250, 173, 20, 0.5);
}

.audio-bar-red {
  background: #ff4d4f;
  box-shadow: 0 0 4px rgba(255, 77, 79, 0.5);
}

.speaker-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.speaker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.white-icon {
  color: #fff !important;
}

.volume-slider {
  margin: 0;
}

.volume-slider :deep(.ant-slider-track) {
  background: #1890ff;
}

.volume-slider :deep(.ant-slider-handle) {
  border-color: #1890ff;
}

.message-section {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0;
  overflow: hidden;
  margin: -16px;
  min-height: 0;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.message-list::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.message-item {
  padding: 12px;
  border-radius: 8px;
  max-width: 80%;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
}

.message-own {
  background: #03da6b;
  align-self: flex-end;
  margin-left: auto;
}

.message-other {
  background: #1890ff;
  align-self: flex-start;
  margin-right: auto;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
  gap: 8px;
}

.message-user {
  color: #525050;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex-shrink: 0;
}

.message-time {
  color: #525050;
  font-size: 11px;
  flex-shrink: 0;
}

.message-content {
  color: #000;
  font-size: 14px;
  word-break: break-word;
  overflow-wrap: break-word;
  white-space: pre-wrap;
}

.message-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.empty-message :deep(.ant-empty-description) {
  color: #8c8c8c;
}

.message-input-section {
  display: flex;
  gap: 8px;
  padding: 16px;
  border-top: 1px solid #2a2f3e;
  background: #1a1f2e;
  flex-shrink: 0;
}

.message-input {
  flex: 1;
}

.message-input :deep(.ant-input) {
  background: #252a3a;
  border-color: #2a2f3e;
  color: #fff;
}

.message-input :deep(.ant-input::placeholder) {
  color: #8c8c8c;
}

.message-send-btn {
  color: #fff;
  flex-shrink: 0;
}

/* 观众榜单区域 */
.audience-section {
  padding: 16px;
  background: #252a3a;
  border-radius: 8px;
  min-height: 200px;
}

.audience-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.audience-title-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.audience-title {
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.audience-count {
  color: #8c8c8c;
  font-size: 12px;
  font-weight: normal;
}

.audience-content {
  min-height: 150px;
  max-height: 500px;
  overflow-y: auto;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.audience-content::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.audience-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
}

.empty-audience :deep(.ant-empty-description) {
  color: #8c8c8c;
}

.audience-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.audience-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-bottom: 1px solid #2a2f3e;
  margin-bottom: 4px;
}

.header-label {
  color: #8c8c8c;
  font-size: 12px;
  font-weight: 500;
}

.header-label:first-child {
  flex: 1;
  margin-left: 44px; /* 与头像宽度对齐 */
}

.header-label:last-child {
  flex-shrink: 0;
  margin-left: auto;
}

.audience-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.audience-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.audience-avatar {
  flex-shrink: 0;
  background: #1890ff;
}

.audience-name {
  color: #fff;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.audience-actions {
  flex-shrink: 0;
  margin-left: auto;
}

.icon-btn {
  color: #8c8c8c;
}

.icon-btn:hover {
  color: #1890ff;
  background: rgba(24, 144, 255, 0.1);
}

/* 禁言开关样式 */
.mute-switch :deep(.ant-switch-checked) {
  background-color: #ff4d4f;
}

.mute-switch :deep(.ant-switch-checked:hover:not(.ant-switch-disabled)) {
  background-color: #ff7875;
}

.mute-switch :deep(.ant-switch-handle::before) {
  background-color: #fff;
}

.mute-switch :deep(.ant-switch-inner) {
  color: #fff;
  font-size: 12px;
}

/* 营销配置区域 */
.marketing-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.config-module {
  background: #252a3a;
  border-radius: 8px;
  padding: 16px;
}

.module-title {
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #2a2f3e;
}

.config-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-label {
  color: #8c8c8c;
  font-size: 12px;
  font-weight: 500;
}

.config-input {
  width: 100%;
}

.config-input :deep(.ant-input),
.config-input :deep(.ant-select-selector),
.config-input :deep(.ant-input-number) {
  background: #1a1f2e !important;
  border-color: #2a2f3e !important;
  color: #fff !important;
}

.config-input :deep(.ant-input::placeholder),
.config-input :deep(.ant-select-selection-placeholder) {
  color: #8c8c8c !important;
}

.config-input :deep(.ant-select-arrow) {
  color: #8c8c8c;
}

.config-input :deep(.ant-select-selection-item) {
  color: #fff !important;
}

.config-input :deep(.ant-input-number-input) {
  background: #1a1f2e !important;
  color: #fff !important;
}

.config-input :deep(.ant-input-number-handler-wrap) {
  background: #252a3a;
  border-color: #2a2f3e;
}

.config-input :deep(.ant-input-number-handler-up),
.config-input :deep(.ant-input-number-handler-down) {
  color: #8c8c8c;
}

.config-input :deep(.ant-input-number-handler-up:hover),
.config-input :deep(.ant-input-number-handler-down:hover) {
  color: #1890ff;
}

.config-input :deep(.ant-input-number-input-wrap) {
  color: #fff;
}

.config-input :deep(.ant-input-number-input) {
  color: #fff !important;
}

.config-input :deep(.ant-input-number-input::placeholder) {
  color: #8c8c8c !important;
}

.config-input :deep(.ant-input-number-group-addon) {
  background: #1a1f2e !important;
  border-color: #2a2f3e !important;
  color: #fff !important;
}

.config-input:hover :deep(.ant-select-selector),
.config-input:focus :deep(.ant-select-selector),
.config-input :deep(.ant-select-focused .ant-select-selector) {
  border-color: #1890ff !important;
}

.config-input:hover :deep(.ant-input),
.config-input:focus :deep(.ant-input) {
  border-color: #1890ff !important;
}

/* 配置操作按钮区域 */
.config-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #2a2f3e;
}

.action-btn {
  min-width: 80px;
}

.action-btn.ant-btn-dangerous {
  background-color: #ff4d4f;
  border-color: #ff4d4f;
  color: #fff;
}

.action-btn.ant-btn-dangerous:hover {
  background-color: #ff7875;
  border-color: #ff7875;
}
</style>

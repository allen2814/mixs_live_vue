<template>
  <a-layout-sider class="right-sider" width="320" theme="dark" :collapsible="false">
    <!-- 顶部标签和按钮 -->
    <div class="sider-header">
      <a-tabs
        v-model:active-key="activeTab"
        size="small"
        class="preview-tabs"
        :tab-bar-style="{ margin: 0 }"
      >
        <a-tab-pane key="preview" tab="推流预览" />
        <a-tab-pane key="message" tab="房间消息" />
        <a-tab-pane key="audience" tab="观众" />
      </a-tabs>
    </div>

    <!-- 推流预览内容 -->
    <div class="sider-content">
      <a-tabs v-model:active-key="activeTab" :render-tab-bar="() => null" class="hidden-tabs">
        <a-tab-pane key="preview">
          <!-- 当前直播推流画面 -->
          <div class="preview-section">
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
              <p class="audio-status">未检测到音频设备</p>
              <a-button size="small" type="default" class="refresh-btn">刷新</a-button>
              <!-- 音频电平表 -->
              <div class="audio-meter">
                <div
                  v-for="(bar, index) in audioBars"
                  :key="index"
                  :class="['audio-bar', `audio-bar-${bar}`]"
                  :style="{ height: `${(index + 1) * 12}%` }"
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
                <a-button type="text" size="small" class="icon-btn white-icon-btn">
                  <template #icon>
                    <SettingOutlined class="white-icon" />
                  </template>
                </a-button>
              </div>
              <a-slider
                :value="volume"
                :min="0"
                :max="100"
                :tooltip-formatter="(val: number) => `${val}%`"
                class="volume-slider"
                @update:value="(val: number) => emit('update:volume', val)"
              />
            </div>
          </div>
        </a-tab-pane>

        <!-- 房间消息内容 -->
        <a-tab-pane key="message">
          <div class="message-section">
            <!-- 消息列表 -->
            <div ref="messageListRef" class="message-list">
              <div
                v-for="(msg, index) in messageList"
                :key="index"
                :class="['message-item', msg.isOwn ? 'message-own' : 'message-other']"
              >
                <div class="message-header">
                  <span class="message-user">{{ msg.userName }}</span>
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

        <!-- 观众榜单内容 -->
        <a-tab-pane key="audience">
          <div class="audience-section">
            <div class="audience-header">
              <h4 class="audience-title">在线观众榜</h4>
              <a-button type="text" size="small" class="icon-btn">
                <template #icon>
                  <ReloadOutlined />
                </template>
              </a-button>
            </div>
            <div class="audience-content">
              <p class="audience-placeholder">展示本场观众榜单</p>
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </a-layout-sider>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { ReloadOutlined, SoundOutlined, SettingOutlined } from '@ant-design/icons-vue'
import { Empty } from 'ant-design-vue'
import { useRoomStore } from '../stores/room'

interface MessageItem {
  userName: string
  content: string
  time: string
  isOwn: boolean
}

interface Props {
  isStreaming: boolean
  volume: number
  audioBars: string[]
}

interface Emits {
  (e: 'update:volume', value: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const roomStore = useRoomStore()
const activeTab = ref<'preview' | 'message' | 'audience'>('preview')
const messageList = ref<MessageItem[]>([])
const messageInput = ref('')
const messageListRef = ref<HTMLElement | null>(null)

const isLoggedIn = computed(() => roomStore.isLoggedIn)
const currentRoomID = computed(() => roomStore.roomID)
const currentUserID = computed(() => roomStore.userID)

// 从 props 中解构，以便在模板中使用
const { isStreaming, volume, audioBars } = props

// 格式化时间
const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zg = (window as any).zg
  if (!zg) {
    return
  }

  try {
    // 使用 sendBarrageMessage 发送弹幕消息
    const result = await zg.sendBarrageMessage(currentRoomID.value, message)
    if (result.errorCode === 0) {
      // 发送成功后，立即在本地显示消息
      addMessage({
        userName: currentUserID.value,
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
      addMessage({
        userName: msg.fromUser?.userName || msg.fromUser?.userID || '未知用户',
        content: msg.message || '',
        time: formatTime(msg.sendTime || Date.now()),
        isOwn: msg.fromUser?.userID === currentUserID.value,
      })
    }
  })

  // 接收弹幕消息
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  zg.on('IMRecvBarrageMessage', (_roomID: string, chatData: any[]) => {
    console.log('收到弹幕消息:', chatData)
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

// 监听登录状态，初始化消息监听
watch(
  () => roomStore.isLoggedIn,
  isLoggedIn => {
    if (isLoggedIn) {
      initMessageListeners()
    } else {
      messageList.value = []
    }
  },
  { immediate: true }
)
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
}

.hidden-tabs :deep(.ant-tabs-nav) {
  display: none;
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

.audio-bar-green {
  background: #52c41a;
}

.audio-bar-yellow {
  background: #faad14;
}

.audio-bar-red {
  background: #ff4d4f;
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

.white-icon-btn {
  color: #fff !important;
}

.white-icon-btn:hover {
  color: #1890ff !important;
  background: rgba(24, 144, 255, 0.1);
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
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  max-height: calc(100vh - 300px);
}

.message-item {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 8px;
  background: #252a3a;
}

.message-own {
  background: #1890ff;
  margin-left: 20%;
}

.message-other {
  background: #252a3a;
  margin-right: 20%;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

.message-user {
  color: #1890ff;
  font-weight: 600;
}

.message-own .message-user {
  color: #fff;
}

.message-time {
  color: #8c8c8c;
  font-size: 11px;
}

.message-own .message-time {
  color: rgba(255, 255, 255, 0.8);
}

.message-content {
  color: #fff;
  font-size: 14px;
  word-break: break-word;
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

.audience-title {
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.audience-content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
}

.audience-placeholder {
  color: #8c8c8c;
  font-size: 14px;
  margin: 0;
  text-align: center;
}

.icon-btn {
  color: #8c8c8c;
}

.icon-btn:hover {
  color: #1890ff;
  background: rgba(24, 144, 255, 0.1);
}
</style>

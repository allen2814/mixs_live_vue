<template>
  <div class="h-screen w-screen bg-gray-900 text-white flex flex-col overflow-hidden">
    <!-- 顶部栏 -->
    <div class="h-16 bg-gray-800 border-b border-gray-700 flex items-center px-4">
      <div class="flex items-center gap-4 flex-1">
        <!-- Logo -->
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <span class="text-white font-bold">f</span>
          </div>
          <span class="text-lg font-semibold">乐好课</span>
        </div>

        <!-- ID和分辨率 -->
        <div class="flex items-center gap-2 text-sm text-gray-300">
          <span>[ID:231731] 1</span>
          <button class="p-1 hover:bg-gray-700 rounded">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
          <span>720p</span>
        </div>

        <!-- 直播时间 -->
        <div class="flex items-center gap-2 text-sm text-gray-300">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>直播时间: {{ currentTime }}</span>
        </div>

        <!-- 虚拟摄像头 -->
        <div class="flex items-center gap-2 text-sm text-gray-300">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          <span>WebcastMate VirtualCamera</span>
        </div>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧边栏 -->
      <div class="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
        <!-- 直播素材添加 -->
        <div class="p-4 border-b border-gray-700">
          <h3 class="text-sm font-semibold mb-4">直播素材添加</h3>
          <div class="grid grid-cols-2 gap-3">
            <!-- 摄像设备 -->
            <button
              class="flex flex-col items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <span class="text-xs">摄像设备</span>
            </button>
            <!-- 窗口共享 -->
            <button
              class="flex flex-col items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span class="text-xs">窗口共享</span>
            </button>
            <!-- 屏幕共享 -->
            <button
              class="flex flex-col items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span class="text-xs">屏幕共享</span>
            </button>
            <!-- 媒体文件 -->
            <button
              class="flex flex-col items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span class="text-xs">媒体文件</span>
            </button>
            <!-- 图片素材 -->
            <button
              class="flex flex-col items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span class="text-xs">图片素材</span>
            </button>
            <!-- 文字素材 -->
            <button
              class="flex flex-col items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M7 8h10M7 12h10m-7 4h7"
                />
              </svg>
              <span class="text-xs">文字素材</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 中央区域 -->
      <div class="flex-1 flex flex-col bg-gray-900 p-4">
        <!-- 视频预览画布 -->
        <div class="flex-1 bg-black rounded-lg relative mb-4 flex items-center justify-center">
          <div class="w-full h-full flex items-center justify-center">
            <div class="w-2 h-full bg-blue-500 opacity-30"></div>
            <div class="flex-1"></div>
            <div class="w-2 h-full bg-blue-500 opacity-30"></div>
          </div>
          <div class="absolute inset-0 flex items-center justify-center text-gray-500">
            <span>视频预览区域</span>
          </div>
        </div>

        <!-- 场景和功能按钮 -->
        <div class="flex items-center gap-4 mb-4">
          <button class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm">场景</button>
          <button
            class="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center"
          >
            <span class="text-xl">+</span>
          </button>
          <div class="flex-1"></div>
          <button
            class="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            产品设置
          </button>
          <button
            class="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
            美颜特效
          </button>
          <button class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm">
            推流画面
          </button>
        </div>
      </div>

      <!-- 右侧边栏 -->
      <div class="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
        <!-- 顶部标签和按钮 -->
        <div class="p-4 border-b border-gray-700 flex items-center justify-between">
          <div class="flex gap-2">
            <button
              :class="[
                'px-3 py-1 rounded text-sm',
                activeTab === 'preview' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600',
              ]"
              @click="activeTab = 'preview'"
            >
              推流预览
            </button>
            <button
              :class="[
                'px-3 py-1 rounded text-sm',
                activeTab === 'message' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600',
              ]"
              @click="activeTab = 'message'"
            >
              房间消息
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button class="p-2 hover:bg-gray-700 rounded">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
            <button
              class="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold"
              @click="toggleStreaming"
            >
              {{ isStreaming ? '停止直播' : '开始直播' }}
            </button>
          </div>
        </div>

        <!-- 推流预览内容 -->
        <div v-if="activeTab === 'preview'" class="flex-1 overflow-y-auto p-4 space-y-6">
          <!-- 当前直播推流画面 -->
          <div>
            <h4 class="text-sm font-semibold mb-3">当前直播推流画面</h4>
            <div
              class="bg-gray-700 rounded-lg aspect-video flex items-center justify-center relative"
            >
              <div v-if="!isStreaming" class="text-center text-gray-400">
                <svg
                  class="w-12 h-12 mx-auto mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p class="text-xs">未开始直播</p>
              </div>
              <div v-else class="w-full h-full bg-gray-600 rounded-lg"></div>
            </div>
          </div>

          <!-- 当前直播推流音频 -->
          <div>
            <h4 class="text-sm font-semibold mb-3">当前直播推流音频</h4>
            <div class="space-y-2">
              <p class="text-sm text-gray-400">未检测到音频设备</p>
              <button class="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm">刷新</button>
              <!-- 音频电平表 -->
              <div class="flex items-center gap-1 h-6">
                <div
                  v-for="(bar, index) in audioBars"
                  :key="index"
                  :class="[
                    'w-1 rounded',
                    bar === 'green'
                      ? 'bg-green-500'
                      : bar === 'yellow'
                        ? 'bg-yellow-500'
                        : 'bg-red-500',
                  ]"
                  :style="{ height: `${(index + 1) * 8}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- 扬声器 -->
          <div>
            <h4 class="text-sm font-semibold mb-3">扬声器</h4>
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                    />
                  </svg>
                  <span class="text-sm">扩音器</span>
                </div>
                <button class="p-1 hover:bg-gray-700 rounded">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </button>
              </div>
              <!-- 音量滑块 -->
              <div class="relative">
                <input
                  v-model.number="volume"
                  type="range"
                  min="0"
                  max="100"
                  class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div
                  class="absolute top-0 left-0 w-full h-2 bg-gray-700 rounded-lg pointer-events-none"
                >
                  <div class="h-2 bg-blue-600 rounded-lg" :style="{ width: `${volume}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 房间消息内容 -->
        <div v-if="activeTab === 'message'" class="flex-1 overflow-y-auto p-4">
          <p class="text-gray-400 text-sm">暂无消息</p>
        </div>
      </div>
    </div>

    <!-- 底部状态栏 -->
    <div
      class="h-12 bg-gray-800 border-t border-gray-700 flex items-center justify-center gap-6 text-sm"
    >
      <div class="flex items-center gap-2">
        <span class="text-gray-400">网络情况:</span>
        <span class="text-green-500">优秀</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-gray-400">丢包率:</span>
        <span>0%</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-gray-400">分辨率:</span>
        <span>{{ streamStats.resolution || '-' }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-gray-400">帧率:</span>
        <span>{{ streamStats.frameRate || 0 }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-gray-400">码率:</span>
        <span>{{ streamStats.bitrate || '0' }}kbps</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useZegoStore } from '../stores/zego'

const zegoStore = useZegoStore()
const activeTab = ref<'preview' | 'message'>('preview')
const isStreaming = ref(false)
const volume = ref(50)
const currentTime = ref('')

const streamStats = ref({
  resolution: '',
  frameRate: 0,
  bitrate: '0',
})

const audioBars = ref(['green', 'green', 'yellow', 'yellow', 'red', 'red', 'red'])

// 更新当前时间
const updateTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  currentTime.value = `${year}-${month}-${day} ${hours}:${minutes}`
}

const toggleStreaming = async () => {
  if (isStreaming.value) {
    await zegoStore.stopStreaming()
    isStreaming.value = false
    streamStats.value = {
      resolution: '',
      frameRate: 0,
      bitrate: '0',
    }
  } else {
    // 这里需要配置实际的 ZEGO 参数
    // const config = {
    //   appID: YOUR_APP_ID,
    //   server: 'wss://wss-express-zego.im.zego.im/ws',
    //   token: YOUR_TOKEN
    // }
    // await zegoStore.initZego(config)
    // await zegoStore.startStreaming('stream_' + Date.now(), token)
    isStreaming.value = true
    streamStats.value = {
      resolution: '1280x720',
      frameRate: 30,
      bitrate: '2500',
    }
  }
}

let timeInterval: number | null = null

onMounted(() => {
  updateTime()
  timeInterval = window.setInterval(updateTime, 60000) // 每分钟更新一次
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  zegoStore.destroy()
})
</script>

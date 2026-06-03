import { onMounted, onUnmounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import router from '@/router'
import { useZegoStore } from '@/stores/zego'
import { useRoomStore } from '@/stores/room'
import { useUserInfoStore } from '@/stores/userInfo'
import {
  DEFAULT_VIDEO_SETTINGS,
  SCREEN_AUDIO_MODE,
  ZEGO_RETRY_CONFIG,
  RESOLUTION_CHECK_INTERVAL,
  TIME_UPDATE_INTERVAL,
  getCameraQualityLabel,
  type ScreenAudioMode,
} from '../const'
import { destroyScreenLiveStreams } from '../util'
import { getZego, getWindowVideoSettings } from '../helpers/zego'
import { destroyScreenPreviewStreams } from '../helpers/streamPreview'
import {
  currentResolution,
  currentStreamID,
  isInitializing,
  isScreenSharing,
  isStreaming,
  localStream,
  screenAudioMode,
  screenStreamAux,
  streamCaptureMode,
  streamStats,
  setLocalStream,
  setCurrentStreamID,
  setTimeInterval,
  timeInterval,
} from './state'
import { clearVirtualBackground } from './useVirtualBackground'

const zegoStore = useZegoStore()
const roomStore = useRoomStore()
const userInfoStore = useUserInfoStore()

export const handleLoginSuccess = () => {
  const zg = getZego()
  if (zg) {
    zg.on('roomStateUpdate', (_roomId: string, state: string) => {
      if (state === 'DISCONNECTED') {
        roomStore.clearRoomInfo()
      }
    })

    zg.on(
      'publisherStateUpdate',
      (result: { state: string; streamID: string; errorCode: number }) => {
        if (result.state === 'PUBLISHING' && result.streamID === currentStreamID) {
          isStreaming.value = true
          message.success('推流成功，直播已开始')
        } else if (result.state === 'NO_PUBLISH' && result.streamID === currentStreamID) {
          if (isStreaming.value) {
            message.error('推流失败，请重试')
            if (localStream) {
              try {
                zg.destroyStream(localStream)
                setLocalStream(null)
                setCurrentStreamID('')
              } catch {
                // 静默处理错误
              }
            }
            isStreaming.value = false
            streamStats.value = {
              resolution: '',
              frameRate: 0,
              bitrate: '0',
            }
          }
        }
      }
    )

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    zg.on('publisherQualityUpdate', (streamID: string, quality: any) => {
      if (streamID === currentStreamID && quality) {
        const vWidth = quality.vWidth || quality.width || 0
        const vHeight = quality.vHeight || quality.height || 0
        const vFps = quality.vFps || quality.vTransFPS || quality.frameRate || 0
        const vBitrate = quality.VEncBitrate || quality.vBitrate || 0
        const vTargetRate = quality.vTargetRate || 0
        const bitrate = vBitrate > 0 ? Math.round(vBitrate) : Math.round(vTargetRate / 1000)

        if (vWidth > 0 && vHeight > 0) {
          streamStats.value = {
            resolution: `${vWidth}x${vHeight}`,
            frameRate: Math.round(vFps),
            bitrate: String(bitrate),
          }
        }
      }
    })
  }
}

export const handleLogout = () => {
  if (isScreenSharing.value) {
    const zg = getZego()
    if (zg) {
      if (
        isStreaming.value &&
        localStream &&
        currentStreamID &&
        streamCaptureMode.value === 'camera'
      ) {
        try {
          if (localStream.stopCaptureScreen) {
            localStream.stopCaptureScreen()
          }
          if (localStream.startCaptureCamera) {
            localStream.startCaptureCamera()
          }
          if (zg.updatePublishingStream) {
            zg.updatePublishingStream(currentStreamID, localStream)
          }
        } catch {
          // 静默处理错误
        }
      }
      destroyScreenPreviewStreams()
      isScreenSharing.value = false
      streamCaptureMode.value = 'camera'
    }
  }
}

export const autoLoginRoom = async (
  roomID: string,
  userID: string,
  token: string,
  userName: string
) => {
  const actualRoomID = roomID || roomStore.roomID
  const actualUserID = userID || roomStore.userID
  const actualToken = token || roomStore.token

  if (!actualRoomID || !actualUserID || !actualToken) {
    message.error('缺少必要参数，无法登录直播间')
    return
  }

  const zg = getZego()
  if (!zg) {
    message.error('ZEGO 引擎未初始化，请刷新页面重试')
    return
  }

  try {
    try {
      await zg.logoutRoom(actualRoomID)
    } catch {
      // 1002002 表示未登录，这是正常的，可以忽略
    }

    await new Promise(resolve => setTimeout(resolve, 500))

    const result = await zg.loginRoom(
      actualRoomID,
      actualToken,
      {
        userID: actualUserID,
        userName: userName,
      },
      {
        userUpdate: true,
      }
    )

    if (result) {
      handleLoginSuccess()
      message.success('已进入直播间')
    } else {
      message.error('自动登录失败')
    }
  } catch {
    message.error('自动登录失败，请重试')
  }
}

export const handleUserLogout = () => {
  userInfoStore.clearUserInfo()
  message.success('已退出登录')
  router.push('/login')
}

export const cleanupResources = async () => {
  const zg = getZego()
  const roomID = roomStore.roomID

  if (zg && roomID) {
    try {
      if (localStream) {
        if (currentStreamID) {
          zg.stopPublishingStream(currentStreamID)
        }
        try {
          await clearVirtualBackground()
        } catch {
          // 静默处理错误
        }
        destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
        setLocalStream(null)
        screenStreamAux.value = null
        setCurrentStreamID('')
      }

      if (
        isScreenSharing.value &&
        localStream &&
        currentStreamID &&
        streamCaptureMode.value === 'camera'
      ) {
        try {
          if (localStream.stopCaptureScreen) {
            await localStream.stopCaptureScreen()
          }
          if (localStream.startCaptureCamera) {
            await localStream.startCaptureCamera()
          }
          if (zg.updatePublishingStream) {
            await zg.updatePublishingStream(currentStreamID, localStream)
          }
        } catch {
          // 静默处理错误
        }
      }
      destroyScreenPreviewStreams()
      isScreenSharing.value = false
      streamCaptureMode.value = 'camera'

      try {
        const messageJson = {
          event: 'leave_room',
          room_id: String(roomID),
        }
        const messageJsonString = JSON.stringify(messageJson)
        await zg.sendBroadcastMessage(roomID, messageJsonString)
      } catch {
        // 静默处理错误
      }

      try {
        const { closeRoom } = await import('@/api/room')
        await closeRoom({ room_id: roomID })
      } catch {
        // 静默处理错误
      }

      try {
        await zg.logoutRoom(roomID)
      } catch {
        // 1002002 表示未登录，这是正常的，可以忽略
      }
    } catch {
      // 静默处理错误
    }
  }

  roomStore.clearRoomInfo()
}

export const cleanupStreamingSync = () => {
  const zg = getZego()
  if (!zg) {
    return
  }

  try {
    if (localStream && currentStreamID) {
      zg.stopPublishingStream(currentStreamID)
      destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
      setLocalStream(null)
      screenStreamAux.value = null
    }
    if (
      isScreenSharing.value &&
      localStream &&
      currentStreamID &&
      streamCaptureMode.value === 'camera'
    ) {
      try {
        if (localStream.stopCaptureScreen) {
          localStream.stopCaptureScreen()
        }
        if (localStream.startCaptureCamera) {
          localStream.startCaptureCamera()
        }
      } catch {
        // 静默处理错误
      }
    }
    destroyScreenPreviewStreams()
    isScreenSharing.value = false
    streamCaptureMode.value = 'camera'
    const roomID = roomStore.roomID
    if (roomID) {
      zg.logoutRoom(roomID).catch(() => {
        // 忽略错误
      })
    }
  } catch {
    // 静默处理错误
  }
}

export const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  if (isStreaming.value || localStream) {
    cleanupStreamingSync()
  }

  if (roomStore.isLoggedIn) {
    event.preventDefault()
    event.returnValue = '是否确认退出直播间？退出后无法重新进入此直播间'
    return event.returnValue
  }
}

export const handleUnload = () => {
  if (isStreaming.value || localStream) {
    cleanupStreamingSync()
  }
}

export const handleLeaveRoom = () => {
  Modal.confirm({
    title: '确认离开',
    content: '是否确认退出直播间？退出后无法重新进入此直播间',
    okText: '确定',
    cancelText: '取消',
    async onOk() {
      await cleanupResources()
      router.push('/')
    },
  })
}

export const setupRouteLeaveGuard = () => {
  onBeforeRouteLeave((_to, _from, next) => {
    if (roomStore.isLoggedIn) {
      Modal.confirm({
        title: '确认离开',
        content: '是否确认退出直播间？退出后无法重新进入此直播间',
        okText: '确定',
        cancelText: '取消',
        async onOk() {
          await cleanupResources()
          next()
        },
        onCancel() {
          next(false)
        },
      })
    } else {
      next()
    }
  })
}

export const setupLiveStreamLifecycle = (updateTime: () => void) => {
  setupRouteLeaveGuard()

  onMounted(async () => {
    userInfoStore.restoreUserInfo()

    const currentVideoSettings = getWindowVideoSettings()
    if (currentVideoSettings?.videoQuality) {
      currentResolution.value = getCameraQualityLabel(currentVideoSettings.videoQuality)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(window as any).currentScreenVideoSettings) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).currentScreenVideoSettings = {
        ...(currentVideoSettings || DEFAULT_VIDEO_SETTINGS),
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const savedScreenAudioMode = (window as any).screenAudioMode as ScreenAudioMode | undefined
    if (
      savedScreenAudioMode === SCREEN_AUDIO_MODE.HOST_ONLY ||
      savedScreenAudioMode === SCREEN_AUDIO_MODE.HOST_AND_SYSTEM
    ) {
      screenAudioMode.value = savedScreenAudioMode
    }

    const roomId = roomStore.roomID
    const userID = roomStore.userID
    const token = roomStore.token
    const userName = roomStore.userName
    if (roomId && userID && token) {
      isInitializing.value = true

      try {
        let retryCount = 0
        let zg = getZego()

        while (!zg && retryCount < ZEGO_RETRY_CONFIG.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, ZEGO_RETRY_CONFIG.retryDelay))
          zg = getZego()
          retryCount++
        }

        await autoLoginRoom(roomId, userID, token, userName)
      } catch {
        message.error('初始化失败，请重试')
      } finally {
        isInitializing.value = false
      }
    } else {
      message.warning('请从列表页进入直播间')
      router.push('/')
    }

    updateTime()
    setTimeInterval(window.setInterval(updateTime, TIME_UPDATE_INTERVAL))

    window.addEventListener('beforeunload', handleBeforeUnload)
    window.addEventListener('unload', handleUnload)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).updateResolutionDisplay = (resolution: string) => {
      if (resolution) {
        currentResolution.value = resolution
      }
    }

    const resolutionCheckInterval = window.setInterval(() => {
      const settings = getWindowVideoSettings()
      if (settings?.videoQuality) {
        const label = getCameraQualityLabel(settings.videoQuality)
        if (label !== currentResolution.value && streamCaptureMode.value === 'camera') {
          currentResolution.value = label
        }
      }
    }, RESOLUTION_CHECK_INTERVAL)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).resolutionCheckInterval = resolutionCheckInterval
  })

  onUnmounted(() => {
    window.removeEventListener('beforeunload', handleBeforeUnload)
    window.removeEventListener('unload', handleUnload)

    if (timeInterval) {
      clearInterval(timeInterval)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const resolutionCheckInterval = (window as any).resolutionCheckInterval
    if (resolutionCheckInterval) {
      clearInterval(resolutionCheckInterval)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).resolutionCheckInterval
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).updateResolutionDisplay) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).updateResolutionDisplay
    }

    zegoStore.destroy()

    const zg = getZego()
    if (zg && localStream) {
      try {
        if (currentStreamID) {
          zg.stopPublishingStream(currentStreamID)
        }
        destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
        setLocalStream(null)
        screenStreamAux.value = null
        setCurrentStreamID('')
      } catch {
        // 静默处理错误
      }
    }

    destroyScreenPreviewStreams()
    isScreenSharing.value = false
    streamCaptureMode.value = 'camera'

    if (zg && roomStore.roomID) {
      try {
        zg.logoutRoom(roomStore.roomID)
      } catch {
        // 静默处理错误
      }
    }
  })
}

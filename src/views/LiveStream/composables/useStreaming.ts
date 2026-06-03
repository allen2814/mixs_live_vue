import { watch } from 'vue'
import { message } from 'ant-design-vue'
import type { RecordResponse } from '@/api'
import { useRoomStore } from '@/stores/room'
import {
  DEFAULT_VIDEO_SETTINGS,
  DEFAULT_SCREEN_SETTINGS,
  RECORD_STATUS,
  STREAMING_DEBOUNCE_TIME,
  getCameraQualityLabel,
  getScreenQualityLabel,
} from '../const'
import {
  getErrorMessage,
  getZegoErrorMessage,
  formatCurrentTime,
  createScreenLiveStream,
  destroyScreenLiveStreams,
  hasCameraDevice,
  getCameraVideoQuality,
  getScreenVideoQuality,
} from '../util'
import { getZego, getWindowVideoSettings } from '../helpers/zego'
import {
  getScreenLiveStreamOptions,
  getScreenVideoSettings,
  showScreenVideoTips,
} from '../helpers/streamSettings'
import {
  destroyScreenPreviewStreams,
  renderLocalStreamPreview,
  resetPreviewPlaceholder,
} from '../helpers/streamPreview'
import { applyVirtualBackground, clearVirtualBackground } from './useVirtualBackground'
import {
  currentResolution,
  currentStreamID,
  currentTime,
  isScreenSharing,
  isStreaming,
  lastStreamingClickTime,
  localStream,
  recordStatus,
  screenStream,
  screenStreamAux,
  selectedMaterial,
  streamCaptureMode,
  streamStats,
  volume,
  setLocalStream,
  setCurrentStreamID,
} from './state'

const roomStore = useRoomStore()

export const setupVolumeWatch = () => {
  watch(volume, (newVolume: number) => {
    const zg = getZego()
    if (!zg) {
      return
    }
    try {
      if (zg.setPlayVolume) {
        zg.setPlayVolume(newVolume)
      }
    } catch {
      // 静默处理错误
    }
  })
}

export const updateTime = () => {
  currentTime.value = formatCurrentTime()
}

export const checkLogin = (): boolean => {
  if (!roomStore.token) {
    message.warning('暂未获取到Token')
    return false
  }
  return true
}

export const handleBeautyModalClick = (
  showBeautyModal: () => void
) => {
  if (!checkLogin()) {
    return
  }
  if (isStreaming.value) {
    message.warning('请结束直播后设置')
    return
  }
  showBeautyModal()
}

export const handleRecordClick = async () => {
  if (!checkLogin()) {
    return
  }

  const roomId = roomStore.roomID
  if (!roomId) {
    message.warning('房间ID不存在')
    return
  }

  try {
    const newStatus: '1' | '2' =
      recordStatus.value === RECORD_STATUS.ON ? RECORD_STATUS.OFF : RECORD_STATUS.ON

    const { controlRecord } = await import('@/api/room')
    const response = (await controlRecord({
      room_id: String(roomId),
      status: newStatus,
      stream_id: currentStreamID,
    })) as unknown as RecordResponse

    if (response.code === 0) {
      recordStatus.value = newStatus
      message.success(newStatus === RECORD_STATUS.ON ? '已开启录制' : '已关闭录制')
    } else {
      message.error(response.msg || '操作失败')
    }
  } catch (error) {
    const errorMessage = getErrorMessage(error)
    console.error('录制操作失败:', errorMessage)
    message.error('操作失败，请重试')
  }
}

export const handleBeautyEffectChange = async (
  enabled: boolean,
  config: {
    smoothIntensity: number
    whitenIntensity: number
    rosyIntensity: number
    sharpenIntensity: number
  }
) => {
  const zg = getZego()
  if (!zg) {
    return
  }

  if (!localStream && isStreaming.value) {
    return
  }

  try {
    const beautyConfig = {
      smoothIntensity: config.smoothIntensity,
      whitenIntensity: config.whitenIntensity,
      rosyIntensity: config.rosyIntensity,
      sharpenIntensity: config.sharpenIntensity,
    }

    await zg.setEffectsBeauty(localStream, enabled, beautyConfig)
  } catch {
    // 静默处理错误
  }
}

export const toggleStreaming = async () => {
  if (!checkLogin()) {
    return
  }

  const now = Date.now()
  if (!isStreaming.value && now - lastStreamingClickTime.value < STREAMING_DEBOUNCE_TIME) {
    message.warning('操作过于频繁，请稍后再试')
    return
  }

  const zg = getZego()
  if (!zg) {
    return
  }

  if (isStreaming.value) {
    if (recordStatus.value === RECORD_STATUS.ON) {
      try {
        const roomId = roomStore.roomID
        if (roomId && currentStreamID) {
          const { controlRecord } = await import('@/api/room')
          const response = (await controlRecord({
            room_id: String(roomId),
            status: RECORD_STATUS.OFF,
            stream_id: currentStreamID,
          })) as unknown as RecordResponse

          if (response.code === 0) {
            recordStatus.value = RECORD_STATUS.OFF
            message.success('录制已自动停止')
          } else {
            console.error('自动停止录制失败:', response.msg)
          }
        }
      } catch (error) {
        const errorMessage = getErrorMessage(error)
        console.error('自动停止录制失败:', errorMessage)
      }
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
    isScreenSharing.value = false
    streamCaptureMode.value = 'camera'
    destroyScreenPreviewStreams()

    if (localStream) {
      try {
        if (currentStreamID) {
          zg.stopPublishingStream(currentStreamID)
        }
        try {
          await clearVirtualBackground()
        } catch (error: unknown) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const err = error as any
          if (err?.msg?.includes('advanced module')) {
            // 忽略
          }
        }
        destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
        setLocalStream(null)
        screenStreamAux.value = null
        setCurrentStreamID('')
      } catch {
        // 静默处理错误
      }
    }

    resetPreviewPlaceholder()

    try {
      const roomID = roomStore.roomID
      if (roomID && zg) {
        const messageJson = {
          event: 'stream_close',
          room_id: String(roomID),
        }
        const messageJsonString = JSON.stringify(messageJson)
        await zg.sendBroadcastMessage(roomID, messageJsonString)
      }
    } catch {
      // 静默处理错误
    }

    isStreaming.value = false
    streamStats.value = {
      resolution: '',
      frameRate: 0,
      bitrate: '0',
    }
  } else {
    try {
      const currentVideoSettings = getWindowVideoSettings() || DEFAULT_VIDEO_SETTINGS
      const { settings: screenVideoSettings, tips: screenVideoTips } = getScreenVideoSettings()
      showScreenVideoTips(screenVideoTips)
      const screenLiveOptions = getScreenLiveStreamOptions()

      let reuseScreenPreview = false

      if (isScreenSharing.value && screenStream.value) {
        destroyScreenPreviewStreams()
        const liveResult = await createScreenLiveStream(
          zg,
          screenVideoSettings,
          DEFAULT_SCREEN_SETTINGS,
          screenLiveOptions
        )
        setLocalStream(liveResult.localStream)
        screenStreamAux.value = liveResult.auxiliaryScreenStream ?? null
        streamCaptureMode.value = 'screen'
        currentResolution.value = getScreenQualityLabel(screenVideoSettings.screenVideoQuality)
        reuseScreenPreview = false
      } else {
        const cameraAvailable = await hasCameraDevice(zg)

        if (!cameraAvailable) {
          message.info('未检测到摄像头，将以屏幕共享模式开播')
          const liveResult = await createScreenLiveStream(
            zg,
            screenVideoSettings,
            DEFAULT_SCREEN_SETTINGS,
            screenLiveOptions
          )
          setLocalStream(liveResult.localStream)
          screenStreamAux.value = liveResult.auxiliaryScreenStream ?? null
          streamCaptureMode.value = 'screen'
          isScreenSharing.value = true
          currentResolution.value = getScreenQualityLabel(screenVideoSettings.screenVideoQuality)
        } else {
          const videoQuality = getCameraVideoQuality(currentVideoSettings)
          const mirror = currentVideoSettings.mirror !== false

          try {
            const newStream = await zg.createZegoStream({
              camera: {
                video: {
                  quality: videoQuality,
                },
                audio: {
                  AEC: true,
                  ANS: true,
                  AGC: true,
                },
              },
            })
            setLocalStream(newStream)
            streamCaptureMode.value = 'camera'
            currentResolution.value = getCameraQualityLabel(videoQuality)

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ;(window as any).currentVideoSettings = {
              videoQuality,
              screenVideoQuality: getScreenVideoQuality(currentVideoSettings),
              mirror,
            }
            renderLocalStreamPreview(localStream, mirror)
          } catch {
            message.info('摄像头不可用，将以屏幕共享模式开播')
            const liveResult = await createScreenLiveStream(
              zg,
              screenVideoSettings,
              DEFAULT_SCREEN_SETTINGS,
              screenLiveOptions
            )
            setLocalStream(liveResult.localStream)
            screenStreamAux.value = liveResult.auxiliaryScreenStream ?? null
            streamCaptureMode.value = 'screen'
            isScreenSharing.value = true
            currentResolution.value = getScreenQualityLabel(screenVideoSettings.screenVideoQuality)
          }
        }
      }

      if (!localStream) {
        message.error('未能创建直播流，请重试屏幕共享')
        return
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).localStream = localStream

      if (!reuseScreenPreview && streamCaptureMode.value === 'screen') {
        renderLocalStreamPreview(localStream, false)
      }

      if (streamCaptureMode.value === 'screen' && screenLiveOptions.captureScreenAudio) {
        message.info('请在共享屏幕弹窗中勾选「共享系统音频」或「共享标签页音频」')
      }

      if (
        streamCaptureMode.value === 'camera' &&
        selectedMaterial.value?.type === 'image' &&
        'url' in selectedMaterial.value &&
        selectedMaterial.value.url
      ) {
        await applyVirtualBackground(selectedMaterial.value)
      }

      lastStreamingClickTime.value = now

      try {
        const { getStream } = await import('@/api/room')
        const roomIdForAPI = roomStore.roomID
        if (roomIdForAPI) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const streamResponse = (await getStream(roomIdForAPI)) as any
          if (streamResponse.code === 0 && streamResponse.data) {
            const {
              message: broadcastMessage,
              sessionID = '',
              streamID,
            } = streamResponse.data || {}

            if (broadcastMessage && streamID) {
              try {
                await zg.sendBroadcastMessage(roomIdForAPI, broadcastMessage)
                setCurrentStreamID(streamID)
                zg.startPublishingStream(currentStreamID, localStream, {
                  videoCodec: 'H264',
                  extraInfo: String(sessionID),
                  publishVideo: true,
                  publishAudio: true,
                })
              } catch {
                message.error(streamResponse.msg || '推流失败')
                if (localStream) {
                  try {
                    zg.destroyStream(localStream)
                    setLocalStream(null)
                    setCurrentStreamID('')
                  } catch {
                    // 静默处理错误
                  }
                }
              }
            }
          }
        }
      } catch {
        try {
          setCurrentStreamID(roomStore.roomID || 'stream_' + Date.now())
          if (localStream) {
            zg.startPublishingStream(currentStreamID, localStream, {
              videoCodec: 'H264',
              publishVideo: true,
              publishAudio: true,
            })
          }
        } catch (error) {
          const errorMessage = getErrorMessage(error)
          console.error('备用推流失败:', errorMessage)
          if (localStream) {
            try {
              zg.destroyStream(localStream)
              setLocalStream(null)
              setCurrentStreamID('')
            } catch {
              // 静默处理错误
            }
          }
        }
      }
    } catch (error) {
      console.error('开始直播失败:', error)
      message.error(`开始直播失败：${getZegoErrorMessage(error)}`)
      destroyScreenLiveStreams(zg, localStream, screenStreamAux.value)
      setLocalStream(null)
      screenStream.value = null
      screenStreamAux.value = null
      isScreenSharing.value = false
      streamCaptureMode.value = 'camera'
    }
  }
}

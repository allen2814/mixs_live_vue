import { message } from 'ant-design-vue'
import { DEFAULT_SCREEN_SETTINGS } from '../const'
import {
  buildScreenStreamConfig,
  createScreenLiveStream,
  switchScreenCaptureOnStream,
  getErrorMessage,
  getZegoErrorMessage,
} from '../util'
import { getZego } from '../helpers/zego'
import {
  getScreenLiveStreamOptions,
  getScreenVideoSettings,
  showScreenVideoTips,
} from '../helpers/streamSettings'
import {
  destroyScreenPreviewStreams,
  renderLocalStreamPreview,
  renderCameraPreviewOnElement,
  resetPreviewPlaceholder,
  PREVIEW_PLACEHOLDER_SIMPLE_HTML,
} from '../helpers/streamPreview'
import {
  currentStreamID,
  isScreenSharing,
  isStreaming,
  localStream,
  screenAudioMode,
  screenStream,
  screenStreamAux,
  streamCaptureMode,
} from './state'

/** 当前用于屏幕采集的流对象 */
const getActiveScreenCaptureStream = () => {
  if (isStreaming.value && localStream) {
    return localStream
  }
  if (screenStream.value) {
    return screenStream.value
  }
  return null
}

/** 获取当前辅助屏幕流（用于切换前销毁） */
const getActiveAuxiliaryScreenStream = () => {
  if (screenStreamAux.value) {
    return screenStreamAux.value
  }
  if (
    streamCaptureMode.value === 'camera' &&
    screenStream.value &&
    screenStream.value !== localStream
  ) {
    return screenStream.value
  }
  return null
}

/** 直播/预览中途切换共享的屏幕或浏览器标签页 */
export const handleSwitchScreenShare = async () => {
  const zg = getZego()
  const stream = getActiveScreenCaptureStream()

  if (!zg) {
    message.error('ZEGO 引擎未初始化')
    return
  }
  if (!stream) {
    message.warning('请先点击左侧「屏幕共享」选择要分享的画面')
    return
  }

  const { settings: screenSettings } = getScreenVideoSettings()
  const screenOptions = getScreenLiveStreamOptions()
  const previousAux = getActiveAuxiliaryScreenStream()

  try {
    const { auxiliaryScreenStream } = await switchScreenCaptureOnStream(
      zg,
      stream,
      screenSettings,
      DEFAULT_SCREEN_SETTINGS,
      screenOptions,
      previousAux
    )

    screenStreamAux.value = auxiliaryScreenStream ?? null
    if (streamCaptureMode.value === 'camera' && auxiliaryScreenStream) {
      screenStream.value = auxiliaryScreenStream
    }

    if (isStreaming.value && currentStreamID) {
      if (zg.updatePublishingStream) {
        await zg.updatePublishingStream(currentStreamID, stream)
      }
      zg.mutePublishVideo?.(currentStreamID, false)
    }

    const previewStream = isStreaming.value ? localStream : screenStream.value
    if (previewStream) {
      renderLocalStreamPreview(previewStream, false)
    }

    isScreenSharing.value = true

    if (screenOptions.captureScreenAudio) {
      message.success('已切换，请在弹窗中选择屏幕/标签页并勾选共享音频')
    } else {
      message.success('已切换，请在弹窗中选择要共享的屏幕或标签页')
    }
  } catch (error) {
    console.error('切换共享画面失败:', error)
    message.error(`切换共享画面失败：${getZegoErrorMessage(error)}`)
  }
}

export const handleScreenAudioModeChange = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).screenAudioMode = screenAudioMode.value
  if (isScreenSharing.value && !isStreaming.value) {
    message.info('音频模式已更改，请重新点击「屏幕共享」或「切换共享画面」后生效')
  }
}

/** 屏幕共享功能 */
export const handleScreenShare = async () => {
  try {
    const zg = getZego()
    if (!zg) {
      return
    }

    if (isScreenSharing.value) {
      if (streamCaptureMode.value === 'screen' || isStreaming.value || screenStream.value) {
        await handleSwitchScreenShare()
        return
      }

      if (isStreaming.value && localStream && currentStreamID) {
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
          zg.mutePublishVideo(currentStreamID, false)
        } catch (error) {
          const errorMessage = getErrorMessage(error)
          console.error('切换回摄像头失败:', errorMessage)
          message.error('切换回摄像头失败，请重试')
        }
      }

      if (isStreaming.value && localStream) {
        renderCameraPreviewOnElement(localStream)
      } else {
        destroyScreenPreviewStreams()
        resetPreviewPlaceholder(PREVIEW_PLACEHOLDER_SIMPLE_HTML)
      }

      isScreenSharing.value = false
      message.success('已切换回摄像头')
    } else {
      if (isStreaming.value && localStream && currentStreamID) {
        try {
          if (localStream.stopCaptureCamera) {
            await localStream.stopCaptureCamera()
          }

          if (localStream.startCaptureScreen) {
            try {
              await localStream.startCaptureScreen()
            } catch (screenError) {
              console.error('screenError', screenError)
              const { settings: screenSettings } = getScreenVideoSettings()
              const { config: screenConfig } = buildScreenStreamConfig(
                screenSettings,
                DEFAULT_SCREEN_SETTINGS,
                { captureScreenAudio: false }
              )
              const tempScreenStream = await zg.createZegoStream(screenConfig)
              await localStream.startCaptureScreen(tempScreenStream)
              screenStream.value = tempScreenStream
            }
          } else {
            throw new Error('startCaptureScreen 方法不可用')
          }

          if (zg.updatePublishingStream) {
            await zg.updatePublishingStream(localStream, 0)
          } else {
            console.warn('updatePublishingStream 方法不可用，尝试使用其他方法更新推流')
            zg.mutePublishVideo(currentStreamID, true)
            await new Promise(resolve => setTimeout(resolve, 100))
            zg.mutePublishVideo(currentStreamID, false)
          }

          renderLocalStreamPreview(localStream, false)

          isScreenSharing.value = true
          message.success('已切换到屏幕共享')
        } catch (error) {
          console.error('屏幕共享操作失败:', error)
          try {
            if (localStream && localStream.startCaptureCamera) {
              await localStream.startCaptureCamera()
            }
          } catch (recoverError) {
            const recoverErrorMessage = getErrorMessage(recoverError)
            console.error('恢复摄像头失败:', recoverErrorMessage)
          }
        }
      } else {
        const { settings: screenSettings, tips: previewTips } = getScreenVideoSettings()
        showScreenVideoTips(previewTips)
        const screenOptions = getScreenLiveStreamOptions()
        try {
          const previewResult = await createScreenLiveStream(
            zg,
            screenSettings,
            DEFAULT_SCREEN_SETTINGS,
            screenOptions
          )
          screenStream.value = previewResult.localStream
          screenStreamAux.value = previewResult.auxiliaryScreenStream ?? null
          renderLocalStreamPreview(screenStream.value, false)
          isScreenSharing.value = true
          if (screenOptions.captureScreenAudio) {
            message.info('请在共享屏幕弹窗中勾选「共享系统音频」或「共享标签页音频」')
          }
        } catch (screenErr) {
          console.error('屏幕共享失败:', screenErr)
          message.error(`屏幕共享失败：${getZegoErrorMessage(screenErr)}`)
        }
      }
    }
  } catch (error) {
    const errorMessage = getErrorMessage(error)
    console.error('屏幕共享操作失败:', errorMessage)
    message.error('屏幕共享操作失败，请重试')
  }
}

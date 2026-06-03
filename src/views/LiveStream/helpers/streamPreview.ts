import { destroyScreenLiveStreams } from '../util'
import { getZego } from './zego'
import { screenStream, screenStreamAux } from '../composables/state'

export const PREVIEW_PLACEHOLDER_HTML =
  '<div class="video-placeholder"><span>直播预览区域-点击左下角开始直播</span></div>'

export const PREVIEW_PLACEHOLDER_SIMPLE_HTML =
  '<div class="video-placeholder"><span>直播预览区域</span></div>'

export const resetPreviewPlaceholder = (html = PREVIEW_PLACEHOLDER_HTML) => {
  const videoElement = document.querySelector('.video-preview') as HTMLElement
  if (videoElement) {
    videoElement.innerHTML = html
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const renderLocalStreamPreview = (stream: any, mirror = false) => {
  const videoElement = document.querySelector('.video-preview') as HTMLElement
  if (!videoElement || !stream) {
    return
  }

  videoElement.innerHTML = ''
  const videoContainer = document.createElement('div')
  videoContainer.id = 'localVideo'
  videoContainer.style.width = '100%'
  videoContainer.style.height = '100%'
  videoElement.appendChild(videoContainer)

  if (stream.playVideo) {
    stream.playVideo(videoContainer, { mirror, objectFit: 'contain' })
    return
  }

  const video = document.createElement('video')
  video.autoplay = true
  video.playsInline = true
  video.style.width = '100%'
  video.style.height = '100%'
  video.style.objectFit = 'contain'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  video.srcObject = (stream as any).getMediaStream?.() || stream
  videoContainer.appendChild(video)
}

/** 带 mirror 设置的摄像头预览（屏幕共享切回摄像头时使用） */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const renderCameraPreviewOnElement = (localStreamRef: any) => {
  const videoElement = document.querySelector('.video-preview') as HTMLElement
  if (!videoElement || !localStreamRef) {
    return
  }

  videoElement.innerHTML = ''
  const videoContainer = document.createElement('div')
  videoContainer.id = 'localVideo'
  videoContainer.style.width = '100%'
  videoContainer.style.height = '100%'
  videoElement.appendChild(videoContainer)

  if (localStreamRef.playVideo) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentVideoSettings = (window as any).currentVideoSettings || {}
    localStreamRef.playVideo(videoContainer, {
      mirror: currentVideoSettings.mirror !== false,
      objectFit: 'contain',
    })
  }
}

export const destroyScreenPreviewStreams = () => {
  const zg = getZego()
  destroyScreenLiveStreams(zg, screenStream.value, screenStreamAux.value)
  screenStream.value = null
  screenStreamAux.value = null
}

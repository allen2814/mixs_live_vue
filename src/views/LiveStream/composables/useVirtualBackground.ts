import { message } from 'ant-design-vue'
import type { Material } from '@/components/MaterialSidebar.vue'
import { getErrorMessage } from '../util'
import { isMobileDevice } from '../util'
import { getZego } from '../helpers/zego'
import {
  backgroundModuleInitialized,
  localStream,
  setBackgroundModuleInitialized,
} from './state'

export const initBackgroundModule = async () => {
  if (backgroundModuleInitialized) {
    return true
  }

  const zg = getZego()
  if (!zg) {
    console.warn('Zego SDK 未初始化')
    return false
  }

  if (isMobileDevice()) {
    console.warn('移动设备不支持背景处理功能')
    return false
  }

  try {
    if (zg.initBackgroundModule) {
      await zg.initBackgroundModule(0, './assets')
      setBackgroundModuleInitialized(true)
      return true
    }
    console.warn('Zego SDK 不支持 initBackgroundModule 方法')
    return false
  } catch (error) {
    console.error('初始化背景模块失败:', error)
    return false
  }
}

export const applyVirtualBackground = async (material: Material) => {
  if (!localStream) {
    message.warning('请先开启摄像头')
    return
  }

  const zg = getZego()
  if (!zg) {
    message.error('Zego SDK 未初始化')
    return
  }

  const imageUrl = ('url' in material && material.url) || ''
  if (!imageUrl) {
    message.error('图片素材URL无效')
    return
  }

  try {
    const initSuccess = await initBackgroundModule()
    if (!initSuccess) {
      message.error('背景模块初始化失败，无法应用虚拟背景')
      return
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('图片加载失败'))
      img.src = imageUrl
    })

    try {
      if (zg.setVirtualBackgroundOptions) {
        zg.setVirtualBackgroundOptions(localStream, {
          source: img,
          objectFit: 'cover',
        })

        if (zg.enableBackgroundProcess) {
          await zg.enableBackgroundProcess(localStream, true, 0)
          message.success('虚拟背景已应用')
        } else {
          message.warning('Zego SDK 不支持 enableBackgroundProcess 方法')
        }
      } else {
        message.warning('Zego SDK 不支持 setVirtualBackgroundOptions 方法')
      }
    } catch (error) {
      console.error('应用虚拟背景失败:', error)
      message.error('应用虚拟背景失败: ' + getErrorMessage(error))
    }
  } catch (error) {
    console.error('加载图片失败:', error)
    message.error('加载图片失败: ' + getErrorMessage(error))
  }
}

export const clearVirtualBackground = async () => {
  if (!localStream) {
    return
  }

  const zg = getZego()
  if (!zg) {
    return
  }

  try {
    if (zg.enableBackgroundProcess) {
      await zg.enableBackgroundProcess(localStream, false, 0)
      message.success('虚拟背景已清除')
    }
  } catch (error) {
    console.error('清除虚拟背景失败:', error)
  }
}

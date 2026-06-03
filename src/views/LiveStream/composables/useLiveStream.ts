import { beautyModalVisible, loginModalVisible } from './state'
import {
  setupVolumeWatch,
  updateTime,
  handleBeautyModalClick as doBeautyModalClick,
  handleRecordClick,
  handleBeautyEffectChange,
  toggleStreaming,
} from './useStreaming'
import {
  handleMaterialAdded,
  handleMaterialDeleted,
  handleMaterialPreview,
  handleMaterialSelected,
} from './useMaterial'
import {
  handleScreenShare,
  handleSwitchScreenShare,
  handleScreenAudioModeChange,
} from './useScreenShare'
import {
  handleLoginSuccess,
  handleLogout,
  handleUserLogout,
  handleLeaveRoom,
  setupLiveStreamLifecycle,
} from './useRoom'
import { screenAudioModeOptions } from '../helpers/streamSettings'

export function useLiveStream() {
  setupVolumeWatch()
  setupLiveStreamLifecycle(updateTime)

  const showLoginModal = () => {
    loginModalVisible.value = true
  }

  const showBeautyModal = () => {
    beautyModalVisible.value = true
  }

  const handleBeautyModalClick = () => doBeautyModalClick(showBeautyModal)

  return {
    showLoginModal,
    showBeautyModal,
    handleBeautyModalClick,
    handleRecordClick,
    handleBeautyEffectChange,
    toggleStreaming,
    handleMaterialAdded,
    handleMaterialDeleted,
    handleMaterialPreview,
    handleMaterialSelected,
    handleScreenShare,
    handleSwitchScreenShare,
    handleScreenAudioModeChange,
    handleLoginSuccess,
    handleLogout,
    handleUserLogout,
    handleLeaveRoom,
    screenAudioModeOptions,
  }
}

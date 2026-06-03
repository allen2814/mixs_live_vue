<template>
  <div class="live-stream-container">
    <!-- 初始化 Loading -->
    <div v-if="isInitializing" class="init-loading">
      <div class="loading-content">
        <a-spin size="large" />
        <div class="loading-text">正在进入直播间...</div>
      </div>
    </div>

    <LiveStreamHeader
      :room-id="roomStore.roomID"
      :current-resolution="currentResolution"
      :current-time="currentTime"
      :username="userInfoStore.userInfo?.username"
      @logout="handleUserLogout"
      @show-login="showLoginModal"
    />

    <!-- 主内容区 -->
    <a-layout class="main-layout">
      <MaterialSidebar
        :is-streaming="isStreaming"
        :is-screen-sharing="isScreenSharing"
        @material-added="handleMaterialAdded"
        @material-deleted="handleMaterialDeleted"
        @screen-share-start="handleScreenShare"
        @material-preview="handleMaterialPreview"
        @material-selected="handleMaterialSelected"
      />

      <a-layout-content class="center-content">
        <div class="video-preview">
          <div class="video-placeholder">
            <span>直播预览区域-点击左下角开始直播</span>
          </div>
        </div>

        <LiveStreamControlBar
          v-model:screen-audio-mode="screenAudioMode"
          :is-streaming="isStreaming"
          :is-screen-sharing="isScreenSharing"
          :screen-audio-mode-options="screenAudioModeOptions"
          :record-status="recordStatus"
          @screen-audio-mode-change="handleScreenAudioModeChange"
          @leave-room="handleLeaveRoom"
          @record-click="handleRecordClick"
          @switch-screen-share="handleSwitchScreenShare"
          @beauty-click="handleBeautyModalClick"
          @toggle-streaming="toggleStreaming"
        />
      </a-layout-content>

      <RightSidebar
        :is-streaming="isStreaming"
        :volume="volume"
        @update:volume="(val: number) => (volume = val)"
      />
    </a-layout>

    <LiveStreamStatusFooter :stream-stats="streamStats" />

    <LoginModal
      v-model:open="loginModalVisible"
      @login-success="handleLoginSuccess"
      @logout="handleLogout"
    />

    <BeautyEffectModal v-model:open="beautyModalVisible" @change="handleBeautyEffectChange" />

    <MaterialPreviewModal v-model:open="materialPreviewVisible" :material="previewMaterial" />

    <SettingsModal v-model:open="settingsModalVisible" />
  </div>
</template>

<script setup lang="ts">
import { useRoomStore } from '@/stores/room'
import { useUserInfoStore } from '@/stores/userInfo'
import MaterialSidebar from '@/components/MaterialSidebar.vue'
import RightSidebar from '@/components/RightSidebar/index.vue'
import LoginModal from '@/components/LoginModal.vue'
import BeautyEffectModal from '@/components/BeautyEffectModal.vue'
import MaterialPreviewModal from '@/components/MaterialPreviewModal.vue'
import SettingsModal from '@/components/SettingsModal.vue'
import LiveStreamHeader from './components/LiveStreamHeader.vue'
import LiveStreamControlBar from './components/LiveStreamControlBar.vue'
import LiveStreamStatusFooter from './components/LiveStreamStatusFooter.vue'
import { useLiveStream } from './composables/useLiveStream'
import {
  isStreaming,
  volume,
  currentTime,
  recordStatus,
  loginModalVisible,
  beautyModalVisible,
  materialPreviewVisible,
  settingsModalVisible,
  previewMaterial,
  isInitializing,
  streamStats,
  currentResolution,
  isScreenSharing,
  screenAudioMode,
} from './composables/state'
import './index.css'

const roomStore = useRoomStore()
const userInfoStore = useUserInfoStore()

console.log(userInfoStore.userInfo, 'userInfoStore.userInfo')

const {
  showLoginModal,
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
} = useLiveStream()
</script>

<style scoped lang="css">
/* 样式已移至 index.css */
</style>

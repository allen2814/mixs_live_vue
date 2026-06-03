<template>
  <a-layout-header class="live-header">
    <div class="header-content">
      <div class="logo-section">
        <div class="logo-box">
          <span class="logo-text">兔</span>
        </div>
        <span class="logo-title">课堂</span>
      </div>

      <div class="header-info">
        <a-space size="small">
          <span class="info-text">[ 房间ID：{{ roomId || '-' }} ]</span>
          <a-tag class="resolution-tag-header">{{ currentResolution }}</a-tag>
        </a-space>
      </div>

      <div class="header-info">
        <a-space size="small">
          <ClockCircleOutlined />
          <span class="info-text">直播时间: {{ currentTime }}</span>
        </a-space>
      </div>

      <div class="header-info">
        <a-button v-if="false" type="default" size="small" @click="$emit('show-login')">
          测试前置条件
        </a-button>
      </div>

      <div class="user-dropdown-wrapper">
        <a-dropdown :trigger="['click']" placement="bottomRight">
          <div class="user-info-trigger">
            <a-avatar :size="32" class="user-avatar">
              <template #icon>
                <UserOutlined />
              </template>
            </a-avatar>
            <span class="username-text">{{ username || '班主任' }}</span>
            <DownOutlined class="dropdown-icon" />
          </div>
          <template #overlay>
            <a-menu class="user-dropdown-menu">
              <a-menu-item class="logout-item" @click="$emit('logout')">
                <LogoutOutlined class="logout-icon" />
                <span class="logout-text">退出登录</span>
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>
  </a-layout-header>
</template>

<script setup lang="ts">
import {
  ClockCircleOutlined,
  UserOutlined,
  DownOutlined,
  LogoutOutlined,
} from '@ant-design/icons-vue'

defineProps<{
  roomId?: string
  currentResolution: string
  currentTime: string
  username?: string
}>()

defineEmits<{
  logout: []
  'show-login': []
}>()
</script>

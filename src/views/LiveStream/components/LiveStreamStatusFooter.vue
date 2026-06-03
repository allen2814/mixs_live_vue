<template>
  <a-layout-footer class="status-footer">
    <div class="status-items-wrapper">
      <a-space size="large" class="status-items">
        <a-space size="small">
          <span class="status-label">网络情况:</span>
          <a-tag color="success">优秀</a-tag>
        </a-space>
        <a-space size="small">
          <span class="status-label">丢包率:</span>
          <span>0%</span>
        </a-space>
        <a-space size="small">
          <span class="status-label">分辨率:</span>
          <span>{{ streamStats.resolution || '-' }}</span>
        </a-space>
        <a-space size="small">
          <span class="status-label">帧率:</span>
          <span>{{ streamStats.frameRate || 0 }}</span>
        </a-space>
        <a-space size="small">
          <span class="status-label">码率:</span>
          <span>{{ streamStats.bitrate || '0' }}kbps</span>
        </a-space>
      </a-space>
    </div>
  </a-layout-footer>
</template>

<script setup lang="ts">
defineProps<{
  streamStats: {
    resolution: string
    frameRate: number
    bitrate: string
  }
}>()
</script>

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  base: './', // 使用相对路径，支持直接打开 HTML 文件
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    commonjsOptions: {
      // 确保 CommonJS 模块被正确处理
      include: [/zego-express-engine-webrtc/, /node_modules/],
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        // 确保第三方库不被过度压缩
        manualChunks: {
          'zego-sdk': ['zego-express-engine-webrtc'],
        },
      },
    },
  },
  optimizeDeps: {
    // 预构建 zego-express-engine-webrtc
    include: ['zego-express-engine-webrtc'],
  },
  server: {
    host: '0.0.0.0', // 允许外部访问（支持 http 和 https）
    allowedHosts: [
      'rap3hi.easyipx.zuidie.net',
      '.easyipx.zuidie.net', // 允许所有 easyipx.zuidie.net 的子域名
    ],
    proxy: {
      // '/api': {
      //   // target: 'http://devdistapi.mixs.cn',
      //   target: 'http://121.40.198.105:10019',
      //   changeOrigin: true,
      //   rewrite: path => path.replace(/^\/api/, ''),
      // },
      '/api': {
        target: 'http://121.40.198.105:10019',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, ''),
      },
      // 正式
      // '/api': {
      //   target: 'http://121.40.198.105:10020',
      //   changeOrigin: true,
      //   rewrite: path => path.replace(/^\/api/, ''),
      // },
      // '/api': {
      //   target: 'http://api.easyipx.zuidie.net',
      //   changeOrigin: true,
      //   rewrite: path => path.replace(/^\/api/, ''),
      // },
    },
  },
})

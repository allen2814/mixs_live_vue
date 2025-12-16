import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0', // 允许外部访问（支持 http 和 https）
    allowedHosts: [
      'rap3hi.easyipx.zuidie.net',
      '.easyipx.zuidie.net', // 允许所有 easyipx.zuidie.net 的子域名
    ],
    proxy: {
      '/api': {
        target: 'http://api.easyipx.zuidie.net',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, ''),
      },
    },
  },
})

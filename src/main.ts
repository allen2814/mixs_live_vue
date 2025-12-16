import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import router from './router'
import './style.css'
import App from './App.vue'
import { createZegoExpressEngine } from './utils/zego'
import { useUserInfoStore } from './stores/userInfo'

// 初始化 ZEGO 引擎
createZegoExpressEngine()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Antd)

// 恢复用户信息
const userInfoStore = useUserInfoStore()
userInfoStore.restoreUserInfo()

app.mount('#app')

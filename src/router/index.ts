import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'LiveStream',
    component: () => import('../views/LiveStream.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router

import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/room-list',
  },
  {
    path: '/room-list',
    name: 'RoomList',
    component: () => import('@/views/RoomList.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/live',
    name: 'LiveStream',
    component: () => import('@/views/LiveStream/index.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 路由守卫：检查 xToken
router.beforeEach((to, _from, next) => {
  const xToken = localStorage.getItem('xToken')

  // 如果路由需要认证但没有 xToken，跳转到登录页
  if (to.meta.requiresAuth && !xToken) {
    next('/login')
  } else if (to.path === '/login' && xToken) {
    // 如果已登录，访问登录页时跳转到列表页
    next('/')
  } else {
    next()
  }
})

export default router

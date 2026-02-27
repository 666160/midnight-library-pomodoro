import { createRouter, createWebHistory } from 'vue-router'
import { useLibraryStore } from '../stores/library'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/library/student'
    },
    {
      path: '/library/student',
      name: 'StudentLibrary',
      component: () => import('../views/LibraryView.vue'),
      meta: { zone: 'student' }
    },
    {
      path: '/library/pro',
      name: 'ProLibrary',
      component: () => import('../views/LibraryView.vue'),
      meta: { zone: 'pro' }
    },
    {
      path: '/stats',
      name: 'Stats',
      component: () => import('../views/StatsView.vue')
    }
  ]
})

router.beforeEach((to, _from, next) => {
  const zone = to.meta?.zone as 'student' | 'pro' | undefined
  if (zone) useLibraryStore().setZone(zone)
  next()
})

export default router

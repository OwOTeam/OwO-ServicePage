import type { RouteRecordRaw } from 'vue-router'
export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('./pages/HomePage.vue') },
  {
    path: '/products/:id',
    name: 'product',
    component: () => import('./pages/ProductPage.vue'),
    props: true,
  },
  // GitHub 仓库主页填的短地址
  { path: '/agent', redirect: '/products/agent' },
  { path: '/about', name: 'about', component: () => import('./pages/AboutPage.vue') },
  { path: '/legal', name: 'legal', component: () => import('./pages/LegalPage.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./pages/NotFoundPage.vue') },
]

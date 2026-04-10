import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useUserStore } from '../stores/user';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
  },
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/templates',
    name: 'templates',
    component: () => import('../views/TemplateListView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/templates/new',
    name: 'template-new',
    component: () => import('../views/TemplateEditView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/templates/:id/edit',
    name: 'template-edit',
    component: () => import('../views/TemplateEditView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/templates/:id/records',
    name: 'template-records',
    component: () => import('../views/RecordListView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/templates/:id/fill',
    name: 'template-fill',
    component: () => import('../views/FormFillView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/records/:id',
    name: 'record-detail',
    component: () => import('../views/RecordDetailView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/records/:id/edit',
    name: 'record-edit',
    component: () => import('../views/RecordEditView.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  userStore.restoreUser();

  if (to.meta.requiresAuth && !userStore.currentUser) {
    next('/login');
  } else {
    next();
  }
});

export default router;

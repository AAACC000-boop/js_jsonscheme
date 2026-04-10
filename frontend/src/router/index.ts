import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores'
import {
  LoginView,
  LayoutView,
  HomeView,
  TemplateListView,
  TemplateDetailView,
  TemplateEditView,
  FormFillView,
  RecordListView,
  RecordDetailView,
  RecordEditView,
} from '@/views'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { public: true },
    },
    {
      path: '/',
      component: LayoutView,
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
        },
        {
          path: 'templates',
          name: 'templates',
          component: TemplateListView,
        },
        {
          path: 'templates/new',
          name: 'template-new',
          component: TemplateEditView,
        },
        {
          path: 'templates/:id',
          name: 'template-detail',
          component: TemplateDetailView,
        },
        {
          path: 'templates/:id/edit',
          name: 'template-edit',
          component: TemplateEditView,
        },
        {
          path: 'templates/:id/fill',
          name: 'form-fill',
          component: FormFillView,
        },
        {
          path: 'records',
          name: 'records',
          component: RecordListView,
        },
        {
          path: 'records/:id',
          name: 'record-detail',
          component: RecordDetailView,
        },
        {
          path: 'records/:id/edit',
          name: 'record-edit',
          component: RecordEditView,
        },
      ],
    },
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 恢复用户状态
  if (!userStore.isLoggedIn) {
    userStore.restoreUser()
  }
  
  // 检查是否需要登录
  if (!to.meta.public && !userStore.isLoggedIn) {
    next('/login')
  } else if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
  } else {
    next()
  }
})

export default router

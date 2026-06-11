import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import AdminLayout from '@/layouts/AdminLayout.vue'
import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProductsView from '@/views/ProductsView.vue'
import ProductFormView from '@/views/ProductFormView.vue'
import CategoriesView from '@/views/CategoriesView.vue'
import OrdersView from '@/views/OrdersView.vue'
import UsersView from '@/views/UsersView.vue'
import BannersView from '@/views/BannersView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      component: LoginView,
      meta: { public: true }
    },
    {
      path: '/',
      component: AdminLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', component: DashboardView },
        { path: 'products', component: ProductsView },
        { path: 'products/new', component: ProductFormView },
        { path: 'products/:id/edit', component: ProductFormView },
        { path: 'categories', component: CategoriesView },
        { path: 'orders', component: OrdersView },
        { path: 'users', component: UsersView },
        { path: 'banners', component: BannersView },
      ]
    }
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.accessToken) return '/login'
  if (to.path === '/login' && auth.accessToken) return '/dashboard'
})

export default router

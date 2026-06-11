<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useUiStore } from '@/stores/ui.store'
import { Menu, X, LogOut, LayoutDashboard, Package, Tag, ClipboardList, Users, Image } from 'lucide-vue-next'

const auth = useAuthStore()
const ui = useUiStore()
const route = useRoute()

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Mahsulotlar', icon: Package },
  { to: '/categories', label: 'Kategoriyalar', icon: Tag },
  { to: '/orders', label: 'Buyurtmalar', icon: ClipboardList },
  { to: '/users', label: 'Foydalanuvchilar', icon: Users },
  { to: '/banners', label: 'Bannerlar', icon: Image },
]

const isActive = (path: string) =>
  path === '/dashboard'
    ? route.path === '/dashboard'
    : route.path.startsWith(path)

const userFullName = computed(() => auth.user?.name ?? 'Admin')
</script>

<template>
  <!-- Mobile overlay -->
  <div
    v-if="ui.sidebarMobileOpen"
    class="fixed inset-0 bg-black/50 z-20 md:hidden"
    @click="ui.closeMobileSidebar()"
  />

  <div class="flex h-screen bg-gray-50 overflow-hidden">
    <!-- Sidebar -->
    <aside
      class="fixed md:static inset-y-0 left-0 z-30 flex flex-col bg-white border-r border-gray-200 transition-all duration-200 w-64 shadow-lg md:shadow-none"
      :class="{
        '-translate-x-full md:translate-x-0': !ui.sidebarMobileOpen && !ui.sidebarOpen,
        'translate-x-0': ui.sidebarMobileOpen || ui.sidebarOpen,
        'md:w-64': ui.sidebarOpen,
        'md:w-16': !ui.sidebarOpen,
      }"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
        <div class="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold shrink-0">
          M
        </div>
        <span v-if="ui.sidebarOpen" class="font-bold text-gray-800 text-lg truncate">Marketplace</span>
      </div>

      <!-- Nav -->
      <nav class="flex-1 py-4 overflow-y-auto">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-colors group"
          :class="isActive(item.to)
            ? 'bg-primary-50 text-primary-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'"
          @click="ui.closeMobileSidebar()"
        >
          <component :is="item.icon" :size="18" class="shrink-0" />
          <span v-if="ui.sidebarOpen" class="truncate">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <!-- Logout -->
      <div class="p-3 border-t border-gray-100">
        <button
          class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          @click="auth.logout()"
        >
          <LogOut :size="18" class="shrink-0" />
          <span v-if="ui.sidebarOpen">Chiqish</span>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Header -->
      <header class="flex items-center gap-3 bg-white border-b border-gray-200 px-4 py-3 shrink-0">
        <!-- Mobile hamburger -->
        <button
          class="md:hidden p-1.5 rounded-lg hover:bg-gray-100"
          @click="ui.toggleMobileSidebar()"
        >
          <component :is="ui.sidebarMobileOpen ? X : Menu" :size="20" />
        </button>

        <!-- Desktop sidebar toggle -->
        <button
          class="hidden md:flex p-1.5 rounded-lg hover:bg-gray-100"
          @click="ui.toggleSidebar()"
        >
          <Menu :size="20" />
        </button>

        <div class="flex-1" />

        <!-- User info -->
        <div class="flex items-center gap-2 text-sm">
          <div class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center font-semibold text-primary-700">
            {{ userFullName.charAt(0).toUpperCase() }}
          </div>
          <span class="hidden sm:block text-gray-700 font-medium">{{ userFullName }}</span>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto p-4 md:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

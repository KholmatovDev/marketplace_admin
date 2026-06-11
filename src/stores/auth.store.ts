import { ref } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@/api/auth.api'
import router from '@/router'

interface User {
  id: string
  email: string
  name: string
  role: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)

  async function login(email: string, password: string) {
    const data = await authApi.login({ email, password })
    accessToken.value = data.accessToken
    refreshToken.value = data.refreshToken
    user.value = data.user
    localStorage.setItem('accessToken', data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
  }

  function logout() {
    authApi.logout().catch(() => {})
    user.value = null
    accessToken.value = null
    refreshToken.value = null
    localStorage.clear()
    router.push('/login')
  }

  return { user, accessToken, refreshToken, login, logout }
}, { persist: true })

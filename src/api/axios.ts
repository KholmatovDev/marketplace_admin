import axios from 'axios'
import router from '@/router'

const BASE_URL = import.meta.env.VITE_API_URL as string

const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res.data.data,
  async error => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true
      try {
        const rt = localStorage.getItem('refreshToken')
        const res = await axios.post(`${BASE_URL}/auth/refresh`, null, {
          headers: { Authorization: `Bearer ${rt}` }
        })
        const { accessToken, refreshToken } = res.data.data
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', refreshToken)
        error.config.headers.Authorization = `Bearer ${accessToken}`
        return api(error.config)
      } catch {
        localStorage.clear()
        router.push('/login')
      }
    }
    if (!error.response) {
      // Network error yoki CORS
      console.error('Network/CORS error:', error.message, error.config?.url)
      return Promise.reject({ message: `Tarmoq xatosi: ${error.message}` })
    }
    return Promise.reject(error.response.data)
  }
)

export default api

import api from './axios'

export interface LoginPayload {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: {
    id: string
    email: string
    name: string
    role: string
  }
}

export const authApi = {
  login: (data: LoginPayload): Promise<AuthResponse> =>
    api.post('/auth/login', data),

  refresh: (): Promise<{ accessToken: string; refreshToken: string }> =>
    api.post('/auth/refresh', null, {
      headers: { Authorization: `Bearer ${localStorage.getItem('refreshToken')}` }
    }),

  logout: (): Promise<void> =>
    api.post('/auth/logout'),

  me: (): Promise<AuthResponse['user']> =>
    api.get('/auth/me'),
}

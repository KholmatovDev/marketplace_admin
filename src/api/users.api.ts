import api from './axios'

export type UserRole = 'admin' | 'user'
export type UserType = 'regular' | 'guest'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  type: UserType
  createdAt: string
}

export const usersApi = {
  getAll: (): Promise<User[]> =>
    api.get('/admin/users'),

  delete: (id: string): Promise<void> =>
    api.delete(`/admin/users/${id}`),
}

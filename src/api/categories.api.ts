import api from './axios'

export interface Category {
  id: string
  name: string
  slug: string
  imageUrl?: string
  sortOrder: number
  isActive: boolean
}

export interface CategoryPayload {
  name: string
  slug: string
  imageUrl?: string
}

export const categoriesApi = {
  getAll: (): Promise<Category[]> =>
    api.get('/admin/categories'),

  create: (data: CategoryPayload): Promise<Category> =>
    api.post('/admin/categories', data),

  update: (id: string, data: Partial<CategoryPayload>): Promise<Category> =>
    api.patch(`/admin/categories/${id}`, data),

  delete: (id: string): Promise<void> =>
    api.delete(`/admin/categories/${id}`),

  updateSort: (id: string, sortOrder: number): Promise<Category> =>
    api.patch(`/admin/categories/${id}/sort`, { sortOrder }),
}

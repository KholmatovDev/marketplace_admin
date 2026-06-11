import api from './axios'

export interface Banner {
  id: string
  title: string
  imageUrl: string
  link?: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface BannerPayload {
  title: string
  imageUrl: string
  link?: string
  sortOrder: number
}

export const bannersApi = {
  getAll: (): Promise<Banner[]> =>
    api.get('/admin/banners'),

  create: (data: BannerPayload): Promise<Banner> =>
    api.post('/admin/banners', data),

  update: (id: string, data: Partial<BannerPayload & { isActive: boolean }>): Promise<Banner> =>
    api.patch(`/admin/banners/${id}`, data),

  delete: (id: string): Promise<void> =>
    api.delete(`/admin/banners/${id}`),

  uploadImage: async (file: File): Promise<{ urls: string[] }> => {
    const form = new FormData()
    form.append('files', file)
    const token = localStorage.getItem('accessToken')
    const res = await fetch('/uploads/products', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }))
      throw err
    }
    const json = await res.json()
    return json.data ?? json
  },
}

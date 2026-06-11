import api from './axios'

export interface ProductImage {
  id?: string
  url: string
}

export interface Product {
  id: string
  title: string
  description: string
  price: number | string
  discountPrice?: number | string
  stock: number
  isActive: boolean
  categoryId: string
  category?: { id: string; name: string; slug: string }
  images: ProductImage[]
  createdAt: string
  updatedAt: string
}

export interface ProductsListResponse {
  items: Product[]
  total: number
  page: number
  limit: number
}

export interface ProductPayload {
  title: string
  description: string
  price: number
  discountPrice?: number
  stock: number
  categoryId: string
  images: string[]
  isActive?: boolean
}

export interface ProductsParams {
  page?: number
  limit?: number
  search?: string
  category?: string
  isActive?: boolean
}

export const productsApi = {
  getAll: (params?: ProductsParams): Promise<ProductsListResponse> =>
    api.get('/admin/products', { params }),

  getOne: (id: string): Promise<Product> =>
    api.get(`/admin/products/${id}`),

  create: (data: ProductPayload): Promise<Product> =>
    api.post('/admin/products', data),

  update: (id: string, data: Partial<ProductPayload>): Promise<Product> =>
    api.patch(`/admin/products/${id}`, data),

  delete: (id: string): Promise<Product> =>
    api.patch(`/admin/products/${id}`, { isActive: false }),

  updateStock: (id: string, stock: number): Promise<Product> =>
    api.patch(`/admin/products/${id}/stock`, { stock }),

  uploadImages: async (files: File[]): Promise<{ urls: string[] }> => {
    const form = new FormData()
    files.forEach(f => form.append('files', f))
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

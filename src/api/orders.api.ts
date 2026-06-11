import api from './axios'

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  id: string
  productId: string
  productTitle: string
  productImage?: string
  price: number
  quantity: number
}

export interface AddressSnapshot {
  fullName: string
  phone: string
  address: string
  city: string
  country: string
}

export interface Order {
  id: string
  orderNumber: string
  status: OrderStatus
  totalAmount: number
  items: OrderItem[]
  addressSnapshot: AddressSnapshot
  user: { id: string; firstName: string; lastName: string; email: string }
  createdAt: string
  updatedAt: string
}

export interface OrdersListResponse {
  items: Order[]
  total: number
  page: number
  limit: number
}

export interface OrdersParams {
  page?: number
  limit?: number
  status?: OrderStatus
}

export const ordersApi = {
  getAll: (params?: OrdersParams): Promise<OrdersListResponse> =>
    api.get('/admin/orders', { params }),

  getOne: (id: string): Promise<Order> =>
    api.get(`/admin/orders/${id}`),

  updateStatus: (id: string, status: OrderStatus): Promise<Order> =>
    api.patch(`/admin/orders/${id}/status`, { status }),
}

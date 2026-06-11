<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'
import { ordersApi, type Order, type OrderStatus } from '@/api/orders.api'

const BASE_URL = import.meta.env.VITE_API_URL as string
const toast = useToast()

const orders = ref<Order[]>([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const limit = 20
const selectedStatus = ref<OrderStatus | null>(null)

const detailOrder = ref<Order | null>(null)
const detailVisible = ref(false)
const updatingStatus = ref(false)
const newStatus = ref<OrderStatus | null>(null)

const statusOptions: { label: string; value: OrderStatus | null }[] = [
  { label: 'Barchasi', value: null },
  { label: 'Kutilmoqda', value: 'pending' },
  { label: 'Tasdiqlangan', value: 'confirmed' },
  { label: 'Jarayonda', value: 'processing' },
  { label: 'Yuborilgan', value: 'shipped' },
  { label: 'Yetkazilgan', value: 'delivered' },
  { label: 'Bekor qilingan', value: 'cancelled' },
]

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Kutilmoqda',
  confirmed: 'Tasdiqlangan',
  processing: 'Jarayonda',
  shipped: 'Yuborilgan',
  delivered: 'Yetkazilgan',
  cancelled: 'Bekor qilingan',
}

async function fetchOrders() {
  loading.value = true
  try {
    const res = await ordersApi.getAll({
      page: page.value,
      limit,
      status: selectedStatus.value ?? undefined,
    })
    orders.value = res.items
    total.value = res.total
  } catch {
    toast.error('Buyurtmalar yuklanmadi')
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)
watch([page, selectedStatus], fetchOrders)

function openDetail(order: Order) {
  detailOrder.value = order
  newStatus.value = order.status
  detailVisible.value = true
}

function onDetailClose() {
  fetchOrders()
}

async function saveStatus() {
  if (!detailOrder.value || !newStatus.value) return
  updatingStatus.value = true
  try {
    const updated = await ordersApi.updateStatus(detailOrder.value.id, newStatus.value)
    detailOrder.value = updated
    toast.success('Status yangilandi')
  } catch {
    toast.error("Statusni o'zgartirishda xato")
  } finally {
    updatingStatus.value = false
  }
}

function formatDate(d: string) {
  return format(new Date(d), 'dd.MM.yyyy HH:mm')
}

function formatCurrency(n: number | string) {
  return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'USD' }).format(Number(n))
}

function itemImage(url?: string) {
  if (!url) return null
  return url.startsWith('http') ? url : `${BASE_URL}${url}`
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Buyurtmalar</h1>
    </div>

    <!-- Status filter -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="opt in statusOptions"
        :key="String(opt.value)"
        class="px-3 py-1.5 rounded-full text-sm font-medium border transition-colors"
        :class="selectedStatus === opt.value
          ? 'bg-primary-600 text-white border-primary-600'
          : 'bg-white text-gray-600 border-gray-200 hover:border-primary-400'"
        @click="selectedStatus = opt.value; page = 1"
      >
        {{ opt.label }}
      </button>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
            <th class="px-4 py-3">Raqam</th>
            <th class="px-4 py-3 hidden sm:table-cell">Foydalanuvchi</th>
            <th class="px-4 py-3">Summa</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 hidden md:table-cell">Sana</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5" class="text-center py-12 text-gray-400">Yuklanmoqda...</td>
          </tr>
          <tr v-else-if="orders.length === 0">
            <td colspan="5" class="text-center py-12 text-gray-400">Buyurtmalar yo'q</td>
          </tr>
          <tr
            v-for="order in orders"
            :key="order.id"
            class="border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer"
            @click="openDetail(order)"
          >
            <td class="px-4 py-3 font-mono text-xs text-gray-700">{{ order.orderNumber }}</td>
            <td class="px-4 py-3 hidden sm:table-cell text-gray-700">
              {{ order.user?.firstName }} {{ order.user?.lastName }}
            </td>
            <td class="px-4 py-3 font-medium">{{ formatCurrency(order.totalAmount) }}</td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 rounded-full text-xs font-medium" :class="statusColors[order.status]">
                {{ statusLabels[order.status] }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">{{ formatDate(order.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="flex justify-between items-center">
      <span class="text-sm text-gray-500">Jami: {{ total }}</span>
      <Paginator
        :rows="limit"
        :total-records="total"
        :first="(page - 1) * limit"
        @page="e => { page = e.page + 1 }"
        template="PrevPageLink PageLinks NextPageLink"
        class="border-0 p-0"
      />
    </div>

    <!-- Detail modal -->
    <Dialog
      v-model:visible="detailVisible"
      header="Buyurtma tafsilotlari"
      modal
      :style="{ width: '580px' }"
      @hide="onDetailClose"
    >
      <div v-if="detailOrder" class="space-y-5">
        <!-- Order info -->
        <div class="flex flex-wrap gap-4 text-sm">
          <div>
            <span class="text-gray-500">Raqam:</span>
            <span class="ml-2 font-mono font-medium">{{ detailOrder.orderNumber }}</span>
          </div>
          <div>
            <span class="text-gray-500">Sana:</span>
            <span class="ml-2">{{ formatDate(detailOrder.createdAt) }}</span>
          </div>
          <div>
            <span class="text-gray-500">Jami:</span>
            <span class="ml-2 font-semibold">{{ formatCurrency(detailOrder.totalAmount) }}</span>
          </div>
        </div>

        <!-- Items -->
        <div>
          <h3 class="text-sm font-semibold text-gray-700 mb-2">Mahsulotlar</h3>
          <div class="space-y-2">
            <div
              v-for="item in detailOrder.items"
              :key="item.id"
              class="flex items-center gap-3 p-2 rounded-lg bg-gray-50"
            >
              <img
                v-if="itemImage(item.productImage)"
                :src="itemImage(item.productImage)!"
                class="w-10 h-10 rounded object-cover"
              />
              <div v-else class="w-10 h-10 rounded bg-gray-200 flex items-center justify-center text-lg">📦</div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ item.productTitle }}</p>
                <p class="text-xs text-gray-500">{{ item.quantity }} x {{ formatCurrency(item.price) }}</p>
              </div>
              <p class="text-sm font-semibold shrink-0">{{ formatCurrency(item.price * item.quantity) }}</p>
            </div>
          </div>
        </div>

        <!-- Address -->
        <div v-if="detailOrder.addressSnapshot">
          <h3 class="text-sm font-semibold text-gray-700 mb-2">Manzil</h3>
          <div class="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 space-y-0.5">
            <p>{{ detailOrder.addressSnapshot.fullName }} — {{ detailOrder.addressSnapshot.phone }}</p>
            <p>{{ detailOrder.addressSnapshot.address }}, {{ detailOrder.addressSnapshot.city }}</p>
            <p>{{ detailOrder.addressSnapshot.country }}</p>
          </div>
        </div>

        <!-- Status change -->
        <div>
          <h3 class="text-sm font-semibold text-gray-700 mb-2">Statusni o'zgartirish</h3>
          <div class="flex gap-3 items-center">
            <Select
              v-model="newStatus"
              :options="statusOptions.filter(o => o.value !== null)"
              option-label="label"
              option-value="value"
              class="flex-1"
            />
            <Button
              label="Saqlash"
              :loading="updatingStatus"
              :disabled="newStatus === detailOrder.status"
              @click="saveStatus"
            />
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend
} from 'chart.js'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard.vue'
import { productsApi } from '@/api/products.api'
import { ordersApi, type Order } from '@/api/orders.api'
import { usersApi } from '@/api/users.api'
import { categoriesApi } from '@/api/categories.api'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const loading = ref(true)
const totalProducts = ref(0)
const activeProducts = ref(0)
const totalOrders = ref(0)
const totalUsers = ref(0)
const recentOrders = ref<Order[]>([])

interface CategoryCount { name: string; count: number }
const categoryStats = ref<CategoryCount[]>([])

const chartData = computed(() => ({
  labels: categoryStats.value.map(c => c.name),
  datasets: [{
    label: "Mahsulotlar soni",
    data: categoryStats.value.map(c => c.count),
    backgroundColor: '#6366f1',
    borderRadius: 4,
  }]
}))

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

const statusLabels: Record<string, string> = {
  pending: 'Kutilmoqda',
  confirmed: 'Tasdiqlangan',
  processing: 'Jarayonda',
  shipped: 'Yuborilgan',
  delivered: 'Yetkazilgan',
  cancelled: 'Bekor qilingan',
}

onMounted(async () => {
  try {
    const [productsRes, allProductsRes, usersRes, ordersRes, categoriesRes] = await Promise.all([
      productsApi.getAll({ limit: 1 }),
      productsApi.getAll({ limit: 100 }),
      usersApi.getAll(),
      ordersApi.getAll({ limit: 5 }),
      categoriesApi.getAll(),
    ])

    totalProducts.value = productsRes.total
    activeProducts.value = allProductsRes.items.filter(p => p.isActive).length
    totalUsers.value = usersRes.length
    totalOrders.value = ordersRes.total
    recentOrders.value = ordersRes.items

    const catMap = new Map<string, number>()
    allProductsRes.items.forEach(p => {
      const catName = p.category?.name ?? 'Noma\'lum'
      catMap.set(catName, (catMap.get(catName) ?? 0) + 1)
    })
    categoryStats.value = categoriesRes.map(c => ({
      name: c.name,
      count: catMap.get(c.name) ?? 0,
    }))
  } finally {
    loading.value = false
  }
})

function formatCurrency(amount: number | string) {
  return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'USD' }).format(Number(amount))
}

function formatDate(date: string) {
  return format(new Date(date), 'dd.MM.yyyy HH:mm')
}

</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>

    <!-- Stat cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard title="Jami mahsulotlar" :value="totalProducts" icon="📦" color="blue" :loading="loading" />
      <StatCard title="Aktiv mahsulotlar" :value="activeProducts" icon="✅" color="green" :loading="loading" />
      <StatCard title="Jami buyurtmalar" :value="totalOrders" icon="📋" color="yellow" :loading="loading" />
      <StatCard title="Jami foydalanuvchilar" :value="totalUsers" icon="👥" color="purple" :loading="loading" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Bar chart -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 class="text-base font-semibold text-gray-800 mb-4">Kategoriyalar bo'yicha mahsulotlar</h2>
        <div v-if="loading" class="h-48 flex items-center justify-center text-gray-400">Yuklanmoqda...</div>
        <Bar v-else :data="chartData" :options="chartOptions" />
      </div>

      <!-- Recent orders -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 class="text-base font-semibold text-gray-800 mb-4">Oxirgi buyurtmalar</h2>
        <div v-if="loading" class="space-y-3">
          <div v-for="i in 5" :key="i" class="h-10 bg-gray-100 animate-pulse rounded" />
        </div>
        <div v-else-if="recentOrders.length === 0" class="text-gray-400 text-sm py-8 text-center">
          Buyurtmalar yo'q
        </div>
        <table v-else class="w-full text-sm">
          <thead>
            <tr class="text-left text-gray-500 text-xs uppercase tracking-wide border-b border-gray-100">
              <th class="pb-2">Raqam</th>
              <th class="pb-2">Status</th>
              <th class="pb-2 text-right">Summa</th>
              <th class="pb-2 text-right hidden sm:table-cell">Sana</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in recentOrders" :key="order.id" class="border-b border-gray-50 last:border-0">
              <td class="py-2 font-mono text-xs text-gray-700 truncate max-w-[120px]">{{ order.orderNumber }}</td>
              <td class="py-2">
                <span class="px-2 py-0.5 rounded-full text-xs font-medium" :class="statusColors[order.status]">
                  {{ statusLabels[order.status] ?? order.status }}
                </span>
              </td>
              <td class="py-2 text-right font-medium">{{ formatCurrency(order.totalAmount) }}</td>
              <td class="py-2 text-right text-gray-500 text-xs hidden sm:table-cell">{{ formatDate(order.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

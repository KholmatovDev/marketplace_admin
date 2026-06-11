<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { productsApi, type Product } from '@/api/products.api'
import { categoriesApi, type Category } from '@/api/categories.api'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'

const BASE_URL = import.meta.env.VITE_API_URL as string
const router = useRouter()
const toast = useToast()

const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const limit = ref(10)
const search = ref('')
const selectedCategory = ref<string | null>(null)
const selectedStatus = ref<boolean | null>(null)

const confirmRef = ref<InstanceType<typeof ConfirmDialog> | null>(null)
const deletingId = ref<string | null>(null)

let searchTimer: ReturnType<typeof setTimeout>

const statusOptions = [
  { label: 'Barchasi', value: null },
  { label: 'Aktiv', value: true },
  { label: 'Nofaol', value: false },
]

const limitOptions = [
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 },
]

async function fetchProducts() {
  loading.value = true
  try {
    const res = await productsApi.getAll({
      page: page.value,
      limit: limit.value,
      search: search.value || undefined,
      category: selectedCategory.value ?? undefined,
      isActive: selectedStatus.value ?? undefined,
    })
    products.value = res.items
    total.value = res.total
  } catch {
    toast.error('Mahsulotlar yuklanmadi')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const [, cats] = await Promise.all([fetchProducts(), categoriesApi.getAll()])
  categories.value = cats
})

watch([page, limit, selectedCategory, selectedStatus], () => fetchProducts())

function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    fetchProducts()
  }, 400)
}

function productImage(product: Product) {
  const url = product.images[0]?.url
  if (!url) return null
  return url.startsWith('http') ? url : `${BASE_URL}${url}`
}

function stockClass(stock: number) {
  if (stock < 5) return 'text-red-600 font-semibold'
  if (stock < 20) return 'text-yellow-600 font-semibold'
  return 'text-green-600'
}

function confirmDelete(id: string) {
  deletingId.value = id
  confirmRef.value?.open()
}

async function handleDelete() {
  if (!deletingId.value) return
  try {
    await productsApi.delete(deletingId.value)
    toast.success("Mahsulot o'chirildi")
    fetchProducts()
  } catch {
    toast.error("O'chirishda xato")
  }
  deletingId.value = null
}

</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3 justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Mahsulotlar</h1>
      <Button label="+ Mahsulot" @click="router.push('/products/new')" />
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3">
      <div class="relative flex-1 min-w-[200px]">
        <InputText
          v-model="search"
          placeholder="Qidirish..."
          class="w-full pl-9"
          @input="onSearchInput"
        />
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
      </div>
      <Select
        v-model="selectedCategory"
        :options="[{ label: 'Barcha kategoriyalar', value: null }, ...categories.map(c => ({ label: c.name, value: c.slug }))]"
        option-label="label"
        option-value="value"
        placeholder="Kategoriya"
        class="w-48"
        @change="() => { page = 1; fetchProducts() }"
      />
      <Select
        v-model="selectedStatus"
        :options="statusOptions"
        option-label="label"
        option-value="value"
        placeholder="Status"
        class="w-36"
        @change="() => { page = 1; fetchProducts() }"
      />
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
            <th class="px-4 py-3">Rasm</th>
            <th class="px-4 py-3">Nomi</th>
            <th class="px-4 py-3 hidden md:table-cell">Kategoriya</th>
            <th class="px-4 py-3">Narx</th>
            <th class="px-4 py-3">Qoldiq</th>
            <th class="px-4 py-3 hidden sm:table-cell">Status</th>
            <th class="px-4 py-3 text-right">Amallar</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="text-center py-12 text-gray-400">Yuklanmoqda...</td>
          </tr>
          <tr v-else-if="products.length === 0">
            <td colspan="7" class="text-center py-12 text-gray-400">Mahsulotlar topilmadi</td>
          </tr>
          <tr
            v-for="product in products"
            :key="product.id"
            class="border-b border-gray-50 last:border-0 hover:bg-gray-50"
          >
            <td class="px-4 py-3">
              <img
                v-if="productImage(product)"
                :src="productImage(product)!"
                :alt="product.title"
                class="w-10 h-10 rounded-lg object-cover"
              />
              <div v-else class="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
                📦
              </div>
            </td>
            <td class="px-4 py-3 font-medium text-gray-900 max-w-[180px] truncate">{{ product.title }}</td>
            <td class="px-4 py-3 text-gray-600 hidden md:table-cell">{{ product.category?.name ?? '—' }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">${{ Number(product.price).toFixed(2) }}</div>
              <div v-if="product.discountPrice" class="text-xs text-green-600">${{ Number(product.discountPrice).toFixed(2) }}</div>
            </td>
            <td class="px-4 py-3" :class="stockClass(product.stock)">{{ product.stock }}</td>
            <td class="px-4 py-3 hidden sm:table-cell">
              <span
                class="px-2 py-0.5 rounded-full text-xs font-medium"
                :class="product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
              >
                {{ product.isActive ? 'Aktiv' : 'Nofaol' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1 justify-end">
                <Button
                  text
                  rounded
                  size="small"
                  @click="router.push(`/products/${product.id}/edit`)"
                >
                  <template #icon><Pencil :size="14" /></template>
                </Button>
                <Button
                  text
                  rounded
                  size="small"
                  severity="danger"
                  @click="confirmDelete(product.id)"
                >
                  <template #icon><Trash2 :size="14" /></template>
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2 text-sm text-gray-600">
        <span>Sahifada:</span>
        <Select
          v-model="limit"
          :options="limitOptions"
          option-label="label"
          option-value="value"
          class="w-20"
          @change="() => { page = 1 }"
        />
        <span class="ml-2">Jami: {{ total }}</span>
      </div>
      <Paginator
        :rows="limit"
        :total-records="total"
        :first="(page - 1) * limit"
        @page="e => { page = e.page + 1 }"
        template="PrevPageLink PageLinks NextPageLink"
        class="border-0 p-0"
      />
    </div>

    <ConfirmDialog
      ref="confirmRef"
      title="Mahsulotni o'chirish"
      message="Bu mahsulotni nofaol qilishni tasdiqlaysizmi?"
      confirm-label="O'chirish"
      :danger="true"
      @confirm="handleDelete"
    />
  </div>
</template>

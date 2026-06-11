<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { ArrowLeft } from 'lucide-vue-next'
import ProductForm from '@/components/products/ProductForm.vue'
import { productsApi, type Product } from '@/api/products.api'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const productId = computed(() => route.params.id as string | undefined)
const isEdit = computed(() => !!productId.value)
const product = ref<Product | null>(null)
const loading = ref(false)
const saving = ref(false)
const formRef = ref<InstanceType<typeof ProductForm> | null>(null)

onMounted(async () => {
  if (!isEdit.value) return
  loading.value = true
  try {
    product.value = await productsApi.getOne(productId.value!)
  } catch {
    toast.error('Mahsulot topilmadi')
    router.push('/products')
  } finally {
    loading.value = false
  }
})

async function handleSubmit(data: Parameters<typeof productsApi.create>[0]) {
  saving.value = true
  try {
    if (isEdit.value) {
      await productsApi.update(productId.value!, data)
      toast.success('Mahsulot yangilandi')
    } else {
      const { isActive: _omit, ...createData } = data
      await productsApi.create(createData)
      toast.success("Mahsulot qo'shildi")
    }
    router.push('/products')
  } catch (err: unknown) {
    const e = err as { message?: string }
    toast.error(e?.message ?? 'Xato yuz berdi')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-3">
      <Button text rounded @click="router.push('/products')">
        <template #icon><ArrowLeft :size="18" /></template>
      </Button>
      <h1 class="text-2xl font-bold text-gray-900">
        {{ isEdit ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish" }}
      </h1>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 5" :key="i" class="h-10 bg-gray-200 animate-pulse rounded" />
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <ProductForm
        ref="formRef"
        :product="product"
        :is-edit="isEdit"
        @submit="handleSubmit"
      />

      <div class="flex gap-3 justify-end mt-6 pt-5 border-t border-gray-100">
        <Button label="Bekor qilish" severity="secondary" outlined @click="router.push('/products')" />
        <Button
          :label="isEdit ? 'Saqlash' : 'Qo\'shish'"
          :loading="saving"
          @click="formRef?.onSubmit()"
        />
      </div>
    </div>
  </div>
</template>

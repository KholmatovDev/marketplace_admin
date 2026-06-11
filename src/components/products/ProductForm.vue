<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { X } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'
import { categoriesApi, type Category } from '@/api/categories.api'
import { productsApi, type Product } from '@/api/products.api'

const toast = useToast()

const BASE_URL = import.meta.env.VITE_API_URL as string

const props = defineProps<{
  product?: Product | null
  isEdit?: boolean
}>()

const emit = defineEmits<{
  submit: [data: {
    title: string
    description: string
    price: number
    discountPrice?: number
    stock: number
    categoryId: string
    images: string[]
    isActive?: boolean
  }]
}>()

const categories = ref<Category[]>([])
const uploadedImages = ref<string[]>([])
const uploadingImages = ref(false)

const schema = toTypedSchema(z.object({
  title: z.string().min(2, 'Kamida 2 ta belgi'),
  description: z.string().min(10, 'Kamida 10 ta belgi'),
  price: z.number({ invalid_type_error: 'Narx kiritilishi shart' }).positive('0 dan katta bo\'lishi kerak'),
  discountPrice: z.number().positive().optional().or(z.literal(undefined)),
  stock: z.number({ invalid_type_error: 'Qoldiq kiritilishi shart' }).min(0, '0 dan kichik bo\'lmasin'),
  categoryId: z.string().min(1, 'Kategoriya tanlang'),
  isActive: z.boolean().optional(),
}))

const { handleSubmit, defineField, errors, setValues, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: {
    title: '',
    description: '',
    price: undefined,
    discountPrice: undefined,
    stock: undefined,
    categoryId: '',
    isActive: true,
  }
})

watch(() => props.product, product => {
  if (product) {
    setValues({
      title: product.title,
      description: product.description,
      price: Number(product.price),
      discountPrice: product.discountPrice ? Number(product.discountPrice) : undefined,
      stock: product.stock,
      categoryId: product.categoryId,
      isActive: product.isActive,
    })
    uploadedImages.value = product.images.map(img => img.url)
  }
}, { immediate: true })

const [title, titleAttrs] = defineField('title')
const [description, descriptionAttrs] = defineField('description')
const [price] = defineField('price')
const [discountPrice] = defineField('discountPrice')
const [stock] = defineField('stock')
const [categoryId] = defineField('categoryId')
const [isActive] = defineField('isActive')

onMounted(async () => {
  categories.value = await categoriesApi.getAll()
})

async function handleImageUpload(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return
  const files = Array.from(input.files)
  uploadingImages.value = true
  try {
    console.log('Uploading files:', files.map(f => f.name))
    const result = await productsApi.uploadImages(files)
    console.log('Upload result:', result)
    if (result?.urls?.length) {
      uploadedImages.value = [...uploadedImages.value, ...result.urls]
    } else {
      toast.error('Server URL qaytarmadi')
    }
  } catch (err: unknown) {
    console.error('Upload error (raw):', err)
    const e = err as { message?: string; error?: string; statusCode?: number }
    const msg = e?.message ?? e?.error ?? (typeof err === 'string' ? err : 'Noma\'lum xato')
    toast.error('Rasm yuklanmadi: ' + msg)
  } finally {
    uploadingImages.value = false
    input.value = ''
  }
}

function removeImage(index: number) {
  uploadedImages.value.splice(index, 1)
}

function imageUrl(url: string) {
  return url.startsWith('http') ? url : `${BASE_URL}${url}`
}

const onSubmit = handleSubmit(values => {
  emit('submit', {
    ...values,
    price: Number(values.price),
    stock: Number(values.stock),
    discountPrice: values.discountPrice ? Number(values.discountPrice) : undefined,
    images: uploadedImages.value,
  })
})

defineExpose({ onSubmit, isSubmitting })
</script>

<template>
  <form @submit.prevent="onSubmit" class="space-y-5">
    <!-- Title -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">Nomi *</label>
      <InputText v-model="title" v-bind="titleAttrs" class="w-full" :invalid="!!errors.title" />
      <small v-if="errors.title" class="text-red-500 text-xs">{{ errors.title }}</small>
    </div>

    <!-- Description -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">Tavsif *</label>
      <Textarea v-model="description" v-bind="descriptionAttrs" rows="3" class="w-full" :invalid="!!errors.description" />
      <small v-if="errors.description" class="text-red-500 text-xs">{{ errors.description }}</small>
    </div>

    <!-- Price & Discount -->
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Narx ($) *</label>
        <InputNumber v-model="price" mode="decimal" :min-fraction-digits="2" :max-fraction-digits="2" class="w-full" :invalid="!!errors.price" />
        <small v-if="errors.price" class="text-red-500 text-xs">{{ errors.price }}</small>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Chegirma narx ($)</label>
        <InputNumber v-model="discountPrice" mode="decimal" :min-fraction-digits="2" :max-fraction-digits="2" class="w-full" />
      </div>
    </div>

    <!-- Stock & Category -->
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Qoldiq *</label>
        <InputNumber v-model="stock" :min="0" :use-grouping="false" class="w-full" :invalid="!!errors.stock" />
        <small v-if="errors.stock" class="text-red-500 text-xs">{{ errors.stock }}</small>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Kategoriya *</label>
        <Select
          v-model="categoryId"
          :options="categories"
          option-label="name"
          option-value="id"
          placeholder="Tanlang..."
          class="w-full"
          :invalid="!!errors.categoryId"
        />
        <small v-if="errors.categoryId" class="text-red-500 text-xs">{{ errors.categoryId }}</small>
      </div>
    </div>

    <!-- isActive (edit only) -->
    <div v-if="isEdit" class="flex items-center gap-3">
      <ToggleSwitch v-model="isActive" />
      <label class="text-sm font-medium text-gray-700">Aktiv mahsulot</label>
    </div>

    <!-- Images -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Rasmlar</label>

      <div class="flex flex-wrap gap-3 mb-3">
        <div
          v-for="(img, idx) in uploadedImages"
          :key="idx"
          class="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200"
        >
          <img :src="imageUrl(img)" class="w-full h-full object-cover" />
          <button
            type="button"
            class="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
            @click="removeImage(idx)"
          >
            <X :size="10" />
          </button>
        </div>
      </div>

      <label class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-sm text-gray-600">
        <span>{{ uploadingImages ? 'Yuklanmoqda...' : '+ Rasm yuklash' }}</span>
        <input
          type="file"
          accept="image/*"
          multiple
          class="hidden"
          :disabled="uploadingImages"
          @change="handleImageUpload"
        />
      </label>
    </div>
  </form>
</template>

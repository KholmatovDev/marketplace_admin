<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-vue-next'
import { categoriesApi, type Category, type CategoryPayload } from '@/api/categories.api'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'

const toast = useToast()
const categories = ref<Category[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const editingCategory = ref<Category | null>(null)
const saving = ref(false)
const confirmRef = ref<InstanceType<typeof ConfirmDialog> | null>(null)
const deletingId = ref<string | null>(null)

const form = ref<CategoryPayload>({ name: '', slug: '', imageUrl: '' })
const dialogTitle = computed(() => editingCategory.value ? 'Kategoriyani tahrirlash' : "Yangi kategoriya")

function slugify(name: string) {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
}

function onNameInput() {
  if (!editingCategory.value) {
    form.value.slug = slugify(form.value.name)
  }
}

function openCreate() {
  editingCategory.value = null
  form.value = { name: '', slug: '', imageUrl: '' }
  dialogVisible.value = true
}

function openEdit(cat: Category) {
  editingCategory.value = cat
  form.value = { name: cat.name, slug: cat.slug, imageUrl: cat.imageUrl ?? '' }
  dialogVisible.value = true
}

async function fetchCategories() {
  loading.value = true
  try {
    categories.value = await categoriesApi.getAll()
  } finally {
    loading.value = false
  }
}

onMounted(fetchCategories)

async function saveCategory() {
  if (!form.value.name || !form.value.slug) {
    toast.warning('Ism va slug kiritilishi shart')
    return
  }
  saving.value = true
  try {
    const payload = { ...form.value, imageUrl: form.value.imageUrl || undefined }
    if (editingCategory.value) {
      await categoriesApi.update(editingCategory.value.id, payload)
      toast.success('Yangilandi')
    } else {
      await categoriesApi.create(payload)
      toast.success("Qo'shildi")
    }
    dialogVisible.value = false
    fetchCategories()
  } catch (err: unknown) {
    const e = err as { message?: string }
    toast.error(e?.message ?? 'Xato')
  } finally {
    saving.value = false
  }
}

function confirmDelete(id: string) {
  deletingId.value = id
  confirmRef.value?.open()
}

async function handleDelete() {
  if (!deletingId.value) return
  try {
    await categoriesApi.delete(deletingId.value)
    toast.success("O'chirildi")
    fetchCategories()
  } catch {
    toast.error("O'chirishda xato")
  }
  deletingId.value = null
}

async function moveSort(cat: Category, dir: 1 | -1) {
  const newOrder = (cat.sortOrder ?? 0) + dir
  try {
    await categoriesApi.updateSort(cat.id, newOrder)
    fetchCategories()
  } catch {
    toast.error('Tartib o\'zgartirilmadi')
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Kategoriyalar</h1>
      <Button label="+ Kategoriya" @click="openCreate" />
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
            <th class="px-4 py-3">Tartib</th>
            <th class="px-4 py-3">Nomi</th>
            <th class="px-4 py-3 hidden sm:table-cell">Slug</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Amallar</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5" class="text-center py-12 text-gray-400">Yuklanmoqda...</td>
          </tr>
          <tr
            v-for="cat in categories"
            :key="cat.id"
            class="border-b border-gray-50 last:border-0 hover:bg-gray-50"
          >
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button class="p-0.5 hover:text-primary-600" @click="moveSort(cat, -1)">
                  <ChevronUp :size="14" />
                </button>
                <span class="text-xs text-gray-600 w-5 text-center">{{ cat.sortOrder }}</span>
                <button class="p-0.5 hover:text-primary-600" @click="moveSort(cat, 1)">
                  <ChevronDown :size="14" />
                </button>
              </div>
            </td>
            <td class="px-4 py-3 font-medium text-gray-900">{{ cat.name }}</td>
            <td class="px-4 py-3 text-gray-500 font-mono text-xs hidden sm:table-cell">{{ cat.slug }}</td>
            <td class="px-4 py-3">
              <span
                class="px-2 py-0.5 rounded-full text-xs font-medium"
                :class="cat.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
              >
                {{ cat.isActive ? 'Aktiv' : 'Nofaol' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1 justify-end">
                <Button text rounded size="small" @click="openEdit(cat)">
                  <template #icon><Pencil :size="14" /></template>
                </Button>
                <Button text rounded size="small" severity="danger" @click="confirmDelete(cat.id)">
                  <template #icon><Trash2 :size="14" /></template>
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Category form dialog -->
    <Dialog v-model:visible="dialogVisible" :header="dialogTitle" modal :style="{ width: '420px' }">
      <div class="space-y-4 py-2">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Nomi *</label>
          <InputText v-model="form.name" class="w-full" @input="onNameInput" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
          <InputText v-model="form.slug" class="w-full font-mono text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Rasm URL (ixtiyoriy)</label>
          <InputText v-model="form.imageUrl" class="w-full" placeholder="https://..." />
        </div>
      </div>
      <template #footer>
        <div class="flex gap-2 justify-end">
          <Button label="Bekor qilish" severity="secondary" outlined @click="dialogVisible = false" />
          <Button :label="editingCategory ? 'Saqlash' : 'Qo\'shish'" :loading="saving" @click="saveCategory" />
        </div>
      </template>
    </Dialog>

    <ConfirmDialog
      ref="confirmRef"
      title="Kategoriyani o'chirish"
      message="Bu kategoriyani o'chirishni tasdiqlaysizmi?"
      confirm-label="O'chirish"
      :danger="true"
      @confirm="handleDelete"
    />
  </div>
</template>

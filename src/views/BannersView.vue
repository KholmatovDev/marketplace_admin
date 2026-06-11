<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { Pencil, Trash2, X } from 'lucide-vue-next'
import { bannersApi, type Banner, type BannerPayload } from '@/api/banners.api'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'

const BASE_URL = import.meta.env.VITE_API_URL as string
const toast = useToast()

const banners = ref<Banner[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const saving = ref(false)
const editingBanner = ref<Banner | null>(null)
const uploadingImage = ref(false)
const confirmRef = ref<InstanceType<typeof ConfirmDialog> | null>(null)
const deletingId = ref<string | null>(null)

const form = ref<{
  title: string
  imageUrl: string
  link: string
  sortOrder: number | null
  isActive: boolean
}>({
  title: '',
  imageUrl: '',
  link: '',
  sortOrder: 0,
  isActive: true,
})

const formErrors = ref<{ title?: string; imageUrl?: string }>({})

function imageUrl(url: string) {
  if (!url) return ''
  return url.startsWith('http') ? url : `${BASE_URL}${url}`
}

function resetForm() {
  form.value = { title: '', imageUrl: '', link: '', sortOrder: 0, isActive: true }
  formErrors.value = {}
}

function openCreate() {
  editingBanner.value = null
  resetForm()
  dialogVisible.value = true
}

function openEdit(banner: Banner) {
  editingBanner.value = banner
  form.value = {
    title: banner.title,
    imageUrl: banner.imageUrl,
    link: banner.link ?? '',
    sortOrder: banner.sortOrder,
    isActive: banner.isActive,
  }
  formErrors.value = {}
  dialogVisible.value = true
}

async function fetchBanners() {
  loading.value = true
  try {
    banners.value = await bannersApi.getAll()
  } catch {
    toast.error('Bannerlar yuklanmadi')
  } finally {
    loading.value = false
  }
}

onMounted(fetchBanners)

async function handleImageUpload(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files?.[0]) return
  uploadingImage.value = true
  try {
    console.log('Uploading banner image:', input.files[0].name)
    const res = await bannersApi.uploadImage(input.files[0])
    console.log('Upload result:', res)
    if (res?.urls?.[0]) {
      form.value.imageUrl = res.urls[0]
      formErrors.value.imageUrl = undefined
    } else {
      toast.error('Server URL qaytarmadi')
    }
  } catch (err: unknown) {
    console.error('Upload error (raw):', err)
    const e = err as { message?: string; error?: string; statusCode?: number }
    const msg = e?.message ?? e?.error ?? (typeof err === 'string' ? err : 'Noma\'lum xato')
    toast.error('Rasm yuklanmadi: ' + msg)
  } finally {
    uploadingImage.value = false
    input.value = ''
  }
}

function validate() {
  const errs: typeof formErrors.value = {}
  if (!form.value.title.trim()) errs.title = 'Sarlavha kiritilishi shart'
  if (!form.value.imageUrl) errs.imageUrl = 'Rasm yuklanishi shart'
  formErrors.value = errs
  return Object.keys(errs).length === 0
}

async function save() {
  if (!validate()) return
  saving.value = true
  try {
    const payload: BannerPayload = {
      title: form.value.title,
      imageUrl: form.value.imageUrl,
      link: form.value.link || undefined,
      sortOrder: form.value.sortOrder ?? 0,
    }
    if (editingBanner.value) {
      await bannersApi.update(editingBanner.value.id, { ...payload, isActive: form.value.isActive })
      toast.success('Banner yangilandi')
    } else {
      await bannersApi.create(payload)
      toast.success("Banner qo'shildi")
    }
    dialogVisible.value = false
    fetchBanners()
  } catch (err: unknown) {
    const e = err as { message?: string }
    toast.error(e?.message ?? 'Xato yuz berdi')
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
    await bannersApi.delete(deletingId.value)
    toast.success("Banner o'chirildi")
    fetchBanners()
  } catch {
    toast.error("O'chirishda xato")
  }
  deletingId.value = null
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Bannerlar</h1>
      <Button label="+ Banner" @click="openCreate" />
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
            <th class="px-4 py-3">Rasm</th>
            <th class="px-4 py-3">Sarlavha</th>
            <th class="px-4 py-3 hidden md:table-cell">Link</th>
            <th class="px-4 py-3">Tartib</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Amallar</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="6" class="text-center py-12 text-gray-400">Yuklanmoqda...</td>
          </tr>
          <tr v-else-if="banners.length === 0">
            <td colspan="6" class="text-center py-12 text-gray-400">Bannerlar yo'q</td>
          </tr>
          <tr
            v-for="banner in banners"
            :key="banner.id"
            class="border-b border-gray-50 last:border-0 hover:bg-gray-50"
          >
            <td class="px-4 py-3">
              <img
                v-if="banner.imageUrl"
                :src="imageUrl(banner.imageUrl)"
                :alt="banner.title"
                class="w-[50px] h-[50px] rounded-lg object-cover border border-gray-100"
              />
              <div v-else class="w-[50px] h-[50px] rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xl">
                🖼️
              </div>
            </td>
            <td class="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate">
              {{ banner.title }}
            </td>
            <td class="px-4 py-3 text-gray-500 max-w-[180px] truncate hidden md:table-cell">
              <a
                v-if="banner.link"
                :href="banner.link"
                target="_blank"
                class="text-primary-600 hover:underline"
              >{{ banner.link }}</a>
              <span v-else class="text-gray-300">—</span>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ banner.sortOrder }}</td>
            <td class="px-4 py-3">
              <span
                class="px-2 py-0.5 rounded-full text-xs font-medium"
                :class="banner.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
              >
                {{ banner.isActive ? 'Aktiv' : 'Nofaol' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1 justify-end">
                <Button text rounded size="small" @click="openEdit(banner)">
                  <template #icon><Pencil :size="14" /></template>
                </Button>
                <Button text rounded size="small" severity="danger" @click="confirmDelete(banner.id)">
                  <template #icon><Trash2 :size="14" /></template>
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create / Edit Dialog -->
    <Dialog
      v-model:visible="dialogVisible"
      :header="editingBanner ? 'Bannerni tahrirlash' : 'Yangi banner'"
      modal
      :style="{ width: '460px' }"
    >
      <div class="space-y-4 py-2">
        <!-- Title -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Sarlavha *</label>
          <InputText
            v-model="form.title"
            class="w-full"
            :class="formErrors.title ? 'p-invalid' : ''"
            placeholder="Banner sarlavhasi"
          />
          <small v-if="formErrors.title" class="text-red-500 text-xs">{{ formErrors.title }}</small>
        </div>

        <!-- Image upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Rasm *</label>

          <!-- Preview -->
          <div v-if="form.imageUrl" class="relative inline-block mb-3">
            <img
              :src="imageUrl(form.imageUrl)"
              class="h-24 rounded-lg object-cover border border-gray-200"
            />
            <button
              type="button"
              class="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
              @click="form.imageUrl = ''"
            >
              <X :size="10" />
            </button>
          </div>

          <label
            class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-sm text-gray-600"
            :class="uploadingImage ? 'opacity-60 pointer-events-none' : ''"
          >
            <span>{{ uploadingImage ? 'Yuklanmoqda...' : form.imageUrl ? '+ Boshqa rasm' : '+ Rasm yuklash' }}</span>
            <input
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleImageUpload"
            />
          </label>
          <small v-if="formErrors.imageUrl" class="block text-red-500 text-xs mt-1">{{ formErrors.imageUrl }}</small>
        </div>

        <!-- Link -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Link (ixtiyoriy)</label>
          <InputText
            v-model="form.link"
            class="w-full"
            placeholder="https://..."
          />
        </div>

        <!-- Sort order -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Tartib raqami</label>
          <InputNumber
            v-model="form.sortOrder"
            :min="0"
            :use-grouping="false"
            class="w-full"
          />
        </div>

        <!-- isActive (edit only) -->
        <div v-if="editingBanner" class="flex items-center gap-3">
          <ToggleSwitch v-model="form.isActive" />
          <label class="text-sm font-medium text-gray-700">Aktiv</label>
        </div>
      </div>

      <template #footer>
        <div class="flex gap-2 justify-end">
          <Button label="Bekor qilish" severity="secondary" outlined @click="dialogVisible = false" />
          <Button
            :label="editingBanner ? 'Saqlash' : 'Qo\'shish'"
            :loading="saving"
            @click="save"
          />
        </div>
      </template>
    </Dialog>

    <ConfirmDialog
      ref="confirmRef"
      title="Bannerni o'chirish"
      message="Bu bannerni o'chirishni tasdiqlaysizmi?"
      confirm-label="O'chirish"
      :danger="true"
      @confirm="handleDelete"
    />
  </div>
</template>

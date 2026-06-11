<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { Trash2 } from 'lucide-vue-next'
import { usersApi, type User, type UserRole, type UserType } from '@/api/users.api'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'

const toast = useToast()
const allUsers = ref<User[]>([])
const loading = ref(false)
const search = ref('')
const selectedRole = ref<UserRole | null>(null)
const confirmRef = ref<InstanceType<typeof ConfirmDialog> | null>(null)
const deletingId = ref<string | null>(null)

const roleOptions: { label: string; value: UserRole | null }[] = [
  { label: 'Barcha rollar', value: null },
  { label: 'Admin', value: 'admin' },
  { label: 'User', value: 'user' },
]

const roleColors: Record<UserRole, string> = {
  admin: 'bg-purple-100 text-purple-800',
  user: 'bg-blue-100 text-blue-800',
}

const typeColors: Record<UserType, string> = {
  regular: 'bg-gray-100 text-gray-700',
  guest: 'bg-yellow-100 text-yellow-700',
}

const typeLabels: Record<UserType, string> = {
  regular: 'Oddiy',
  guest: 'Mehmon',
}

const filteredUsers = computed(() => {
  let users = allUsers.value
  if (selectedRole.value) users = users.filter(u => u.role === selectedRole.value)
  if (search.value) {
    const q = search.value.toLowerCase()
    users = users.filter(u =>
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    )
  }
  return users
})

async function fetchUsers() {
  loading.value = true
  try {
    allUsers.value = await usersApi.getAll()
  } catch {
    toast.error('Foydalanuvchilar yuklanmadi')
  } finally {
    loading.value = false
  }
}

onMounted(fetchUsers)

function confirmDelete(id: string) {
  deletingId.value = id
  confirmRef.value?.open()
}

async function handleDelete() {
  if (!deletingId.value) return
  try {
    await usersApi.delete(deletingId.value)
    toast.success("Foydalanuvchi o'chirildi")
    fetchUsers()
  } catch {
    toast.error("O'chirishda xato")
  }
  deletingId.value = null
}
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-2xl font-bold text-gray-900">Foydalanuvchilar</h1>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3">
      <div class="relative flex-1 min-w-[200px]">
        <InputText v-model="search" placeholder="Ism yoki email qidirish..." class="w-full pl-9" />
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
      </div>
      <Select
        v-model="selectedRole"
        :options="roleOptions"
        option-label="label"
        option-value="value"
        placeholder="Rol"
        class="w-44"
      />
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
            <th class="px-4 py-3">Ism</th>
            <th class="px-4 py-3">Email</th>
            <th class="px-4 py-3">Rol</th>
            <th class="px-4 py-3 hidden sm:table-cell">Tur</th>
            <th class="px-4 py-3 text-right">Amallar</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5" class="text-center py-12 text-gray-400">Yuklanmoqda...</td>
          </tr>
          <tr v-else-if="filteredUsers.length === 0">
            <td colspan="5" class="text-center py-12 text-gray-400">Foydalanuvchilar topilmadi</td>
          </tr>
          <tr
            v-for="user in filteredUsers"
            :key="user.id"
            class="border-b border-gray-50 last:border-0 hover:bg-gray-50"
          >
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs shrink-0">
                  {{ user.firstName.charAt(0) }}
                </div>
                <span class="font-medium text-gray-900">{{ user.firstName }} {{ user.lastName }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ user.email }}</td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 rounded-full text-xs font-medium" :class="roleColors[user.role]">
                {{ user.role === 'admin' ? 'Admin' : 'User' }}
              </span>
            </td>
            <td class="px-4 py-3 hidden sm:table-cell">
              <span class="px-2 py-0.5 rounded-full text-xs font-medium" :class="typeColors[user.type]">
                {{ typeLabels[user.type] }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex justify-end">
                <Button text rounded size="small" severity="danger" @click="confirmDelete(user.id)">
                  <template #icon><Trash2 :size="14" /></template>
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="text-sm text-gray-500">Jami: {{ filteredUsers.length }} foydalanuvchi</p>

    <ConfirmDialog
      ref="confirmRef"
      title="Foydalanuvchini o'chirish"
      message="Bu foydalanuvchini o'chirishni tasdiqlaysizmi?"
      confirm-label="O'chirish"
      :danger="true"
      @confirm="handleDelete"
    />
  </div>
</template>

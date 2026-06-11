<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/auth.store'
import { Eye, EyeOff } from 'lucide-vue-next'

const auth = useAuthStore()
const router = useRouter()
const showPassword = ref(false)
const serverError = ref('')

const schema = toTypedSchema(z.object({
  email: z.string().email('Email noto\'g\'ri formatda'),
  password: z.string().min(6, 'Parol kamida 6 ta belgi'),
}))

const { handleSubmit, defineField, errors, isSubmitting } = useForm({ validationSchema: schema })

const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async values => {
  serverError.value = ''
  try {
    await auth.login(values.email, values.password)
    router.push('/dashboard')
  } catch (err: unknown) {
    const e = err as { message?: string }
    serverError.value = e?.message ?? 'Login yoki parol noto\'g\'ri'
  }
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
    <div class="w-full max-w-sm bg-white rounded-2xl shadow-xl p-8">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <span class="text-white text-2xl font-bold">M</span>
        </div>
        <h1 class="text-2xl font-bold text-gray-900">Admin Panel</h1>
        <p class="text-gray-500 text-sm mt-1">Marketplace boshqaruv tizimi</p>
      </div>

      <form @submit.prevent="onSubmit" class="space-y-4">
        <!-- Email -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <InputText
            v-model="email"
            v-bind="emailAttrs"
            type="email"
            placeholder="admin@example.com"
            class="w-full"
            :invalid="!!errors.email"
            autocomplete="email"
          />
          <small v-if="errors.email" class="text-red-500 text-xs mt-1">{{ errors.email }}</small>
        </div>

        <!-- Password -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Parol</label>
          <div class="relative">
            <InputText
              v-model="password"
              v-bind="passwordAttrs"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full pr-10"
              :invalid="!!errors.password"
              autocomplete="current-password"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              @click="showPassword = !showPassword"
            >
              <component :is="showPassword ? EyeOff : Eye" :size="18" />
            </button>
          </div>
          <small v-if="errors.password" class="text-red-500 text-xs mt-1">{{ errors.password }}</small>
        </div>

        <!-- Server error -->
        <div v-if="serverError" class="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {{ serverError }}
        </div>

        <!-- Submit -->
        <Button
          type="submit"
          label="Kirish"
          class="w-full"
          :loading="isSubmitting"
        />
      </form>
    </div>
  </div>
</template>

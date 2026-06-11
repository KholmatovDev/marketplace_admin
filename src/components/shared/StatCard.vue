<script setup lang="ts">
defineProps<{
  title: string
  value: string | number
  icon: string
  color?: 'blue' | 'green' | 'yellow' | 'purple'
  loading?: boolean
}>()
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
    <div
      class="w-12 h-12 rounded-lg flex items-center justify-center text-2xl shrink-0"
      :class="{
        'bg-blue-50': !color || color === 'blue',
        'bg-green-50': color === 'green',
        'bg-yellow-50': color === 'yellow',
        'bg-purple-50': color === 'purple',
      }"
    >
      {{ icon }}
    </div>
    <div class="min-w-0">
      <p class="text-sm text-gray-500 truncate">{{ title }}</p>
      <div v-if="loading" class="h-7 w-16 bg-gray-200 animate-pulse rounded mt-1" />
      <p v-else class="text-2xl font-bold text-gray-800">{{ value }}</p>
    </div>
  </div>
</template>

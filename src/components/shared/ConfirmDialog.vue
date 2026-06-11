<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  title?: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Tasdiqlash',
  message: "Bu amalni bajarishni tasdiqlaysizmi?",
  confirmLabel: 'Ha',
  cancelLabel: "Bekor qilish",
  danger: false,
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)

function open() { visible.value = true }
function close() {
  visible.value = false
  emit('cancel')
}
function confirm() {
  visible.value = false
  emit('confirm')
}

defineExpose({ open })
</script>

<template>
  <Dialog v-model:visible="visible" :header="props.title" modal :style="{ width: '400px' }">
    <p class="text-gray-600">{{ props.message }}</p>
    <template #footer>
      <div class="flex gap-2 justify-end">
        <Button :label="props.cancelLabel" severity="secondary" outlined @click="close" />
        <Button
          :label="props.confirmLabel"
          :severity="props.danger ? 'danger' : 'primary'"
          @click="confirm"
        />
      </div>
    </template>
  </Dialog>
</template>

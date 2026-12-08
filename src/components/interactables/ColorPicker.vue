<script setup lang="ts">
import type { Category } from '../../types'

const props = defineProps<{
  id: Category
  label: string
  color: string
}>()

const emit = defineEmits<{
  color: [id: Category, color: string]
}>()
</script>

<template>
  <div class="color-picker">
    <input
      :value="props.color"
      type="color"
      :aria-label="`${props.label} color`"
      :title="`Change ${props.label} color`"
      @input="emit('color', props.id, ($event.target as HTMLInputElement).value)"
    >
  </div>
</template>